// Street level from what OpenStreetMap already tags (format 1.4): what a street is made of, shops and other places,
// trees, street lamps, metro entrances, entrances of buildings, speed bumps and crossings. Nothing here is invented
// except the spacing of trees along a mapped tree row; everything else is one mapped node.

import { centroid, clamp, num } from "./geo.mjs"
import { Bit } from "./raster.mjs"
import { names } from "./buildings.mjs"

const SURFACE = {
    asphalt: "asphalt", concrete: "concrete", "concrete:plates": "concrete", "concrete:lanes": "concrete", paving_stones: "paving", paving: "paving",
    sett: "cobble", cobblestone: "cobble", unhewn_cobblestone: "cobble", "cobblestone:flattened": "cobble", paved: "paved", wood: "wood",
    dirt: "unpaved", ground: "unpaved", earth: "unpaved", sand: "unpaved", gravel: "unpaved", fine_gravel: "unpaved", compacted: "unpaved", unpaved: "unpaved", grass: "unpaved",
}
const ACCESS = { yes: "public", permissive: "public", destination: "destination", delivery: "destination", customers: "customers", private: "private", no: "no" }

/** What a street's tags say: its drawn half width (or null) and the details the tile carries (or null if it has none). */
export function streetInfo(t, cls) {
    const side = k => t[`sidewalk:${k}`] ?? t[`sidewalk:both`]
    let sidewalk = ""
    const s = t.sidewalk ?? ""
    const left = ["yes", "separate"].includes(side("left")) || ["left", "both"].includes(s), right = ["yes", "separate"].includes(side("right")) || ["right", "both"].includes(s)
    if (left && right) sidewalk = "both"
    else if (left) sidewalk = "left"
    else if (right) sidewalk = "right"
    else if (s === "no" || side("both") === "no" || (side("left") === "no" && side("right") === "no")) sidewalk = "no"
    else if (s === "separate") sidewalk = "separate"
    const w = num(t.width), lanes = num(t.lanes)
    const vehicle = ACCESS[t.motor_vehicle] ?? ACCESS[t.vehicle] ?? ACCESS[t.access] ?? ""
    const foot = ["yes", "designated"].includes(t.foot)
    const info = {
        width: Number.isFinite(w) && w >= 1 && w <= 60 ? w : 0,
        lanes: Number.isFinite(lanes) && lanes >= 1 && lanes <= 12 ? lanes : 0,
        surface: SURFACE[t.surface] ?? "",
        access: cls === "pedestrian" || (foot && vehicle === "no") ? "pedestrian" : vehicle === "public" ? "" : vehicle,
        sidewalk,
        lit: t.lit === "yes" || t.lit === "24/7",
        sidewalkWay: t.footway === "sidewalk",
        crossing: t.footway === "crossing" || t.highway === "crossing",
    }
    const any = info.width || info.lanes || info.surface || info.access || info.sidewalk || info.lit || info.sidewalkWay || info.crossing
    // A tagged width wins; else lanes of 3.2 m plus a kerbside strip. Footways keep their own sizes.
    const half = info.width ? clamp(info.width / 2, 0.6, 20) : info.lanes && cls !== "footway" && cls !== "rail" ? clamp(info.lanes * 1.6 + 1.2, 2.5, 20) : null
    return { half, info: any ? info : null }
}

/** oneway=yes/1/true, a roundabout or a motorway are one way along the line; oneway=-1 is one way against it. */
export function onewayOf(t, cls) {
    const o = t.oneway
    if (o === "-1" || o === "reverse") return -1
    if (o === "yes" || o === "1" || o === "true") return 1
    if (o === "no") return 0
    return t.junction === "roundabout" || t.junction === "circular" || cls === "motorway" ? 1 : 0
}

const LATIN = /[a-z]/i
const KOSHARY = /كشري|كشرى|koshary|koshari|kushari|kosheri/i
/** [kind, subtype] for an element's tags, or null when it is not a place the map shows. */
export function placeOf(t) {
    const nm = `${t.name ?? ""} ${t["name:en"] ?? ""} ${t["name:ar"] ?? ""}`
    if (t.railway === "subway_entrance") return ["metro_entrance", ""]
    if (t.station === "subway" || (t.railway === "station" && t.subway === "yes") || (t.public_transport === "station" && t.subway === "yes")) return ["metro", ""]
    const a = t.amenity, s = t.shop
    if (a === "place_of_worship") return t.religion === "muslim" ? ["mosque", ""] : t.religion === "christian" ? ["church", ""] : null
    if (s === "bakery" || t.craft === "bakery") return ["bakery", "bakery"]
    if (s === "kiosk" || a === "kiosk") return ["kiosk", "kiosk"]
    if (a === "pharmacy" || s === "chemist") return ["pharmacy", a ?? s]
    if (a === "cafe" || a === "ice_cream" || a === "bar" || a === "pub") return ["cafe", a]
    if (a === "restaurant" || a === "fast_food" || a === "food_court") return [KOSHARY.test(nm) || /kosh|kush/i.test(t.cuisine ?? "") ? "koshary" : a === "restaurant" ? "restaurant" : "fast_food", t.cuisine ?? a]
    if (a === "bank" || a === "atm") return ["bank", a]
    if (a === "marketplace") return ["market", a]
    if (["clinic", "hospital", "doctors", "dentist"].includes(a)) return ["health", a]
    if (a === "fuel") return ["fuel", a]
    if (["school", "university", "library"].includes(a)) return ["education", a]
    if (["post_office", "police"].includes(a)) return ["civic", a]
    if (a === "cinema" || a === "theatre") return ["culture", a]
    if (s) return ["shop", s]
    return null
}

const at = (e, project) => {
    const p = e.center ?? (e.lat !== undefined ? e : e.geometry?.find(Boolean))
    return p ? project(p.lat, p.lon) : null
}
const inRect = ([x, z], r) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1

/** Shops, cafés, mosques, metro stations and entrances and the rest: one record each, with both names. */
export function buildPois(osm, ctx) {
    const out = [], seen = new Set()
    for (const e of [...osm.pois, ...osm.metro]) {
        const t = e.tags ?? {}, key = `${e.type}${e.id}`
        const kind = placeOf(t)
        const pos = at(e, ctx.project)
        if (!kind || !pos || !inRect(pos, ctx.rect) || seen.has(key)) continue
        seen.add(key)
        out.push({ kind: kind[0], sub: kind[1], x: pos[0], z: pos[1], osm: `${e.type[0]}${e.id}`, ...names(t) })
    }
    return out
}

/** Trees are one mapped node each; a tree row gets a tree every 7 m along its line. Palms are marked in OSM by leaf_type. */
export function buildTrees(osm, ctx) {
    const { project, rect, grid } = ctx
    const out = [], stat = { nodes: 0, rows: 0, inRows: 0, palms: 0 }
    const add = (x, z, t) => {
        if (!inRect([x, z], rect) || grid.get(x, z) & Bit.water) return
        const palm = t.leaf_type === "palm" || /palm/i.test(t.species ?? t.genus ?? "")
        const h = num(t.height)
        out.push({ kind: palm ? "palm" : "tree", x, z, y0: 0, y1: Number.isFinite(h) && h >= 2 && h <= 40 ? h : palm ? 9 : 7, r: palm ? 0.18 : 0.22 })
        if (palm) stat.palms++
    }
    for (const e of osm.trees) {
        const t = e.tags ?? {}
        if (e.type === "node") {
            const [x, z] = project(e.lat, e.lon)
            add(x, z, t)
            stat.nodes++
        } else {
            let along = 0
            const line = (e.geometry ?? []).filter(Boolean).map(p => project(p.lat, p.lon))
            stat.rows++
            for (let i = 0; i + 1 < line.length; i++) {
                const [ax, az] = line[i], [bx, bz] = line[i + 1]
                const l = Math.hypot(bx - ax, bz - az)
                for (; along < l; along += 7) {
                    add(ax + ((bx - ax) * along) / l, az + ((bz - az) * along) / l, t)
                    stat.inRows++
                }
                along -= l
            }
        }
    }
    return { trees: out, stat }
}

/** Street segments, indexed in 40 m cells, to find the nearest one to a point. */
export class SegmentIndex {
    constructor(roads, keep = () => true) {
        this.cells = new Map()
        for (const r of roads) {
            if (!keep(r)) continue
            for (let i = 0; i + 1 < r.pts.length; i++) {
                const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1]
                const seg = { road: r, ax, az, bx, bz }
                for (let cx = Math.floor((Math.min(ax, bx) - 1) / 40); cx <= Math.floor((Math.max(ax, bx) + 1) / 40); cx++)
                    for (let cz = Math.floor((Math.min(az, bz) - 1) / 40); cz <= Math.floor((Math.max(az, bz) + 1) / 40); cz++) {
                        const k = `${cx},${cz}`
                        if (!this.cells.has(k)) this.cells.set(k, [])
                        this.cells.get(k).push(seg)
                    }
            }
        }
    }
    /** { road, d, angle, t } of the nearest segment within `max` metres, or null. */
    nearest(x, z, max = 25) {
        let best = null
        for (let cx = Math.floor((x - max) / 40); cx <= Math.floor((x + max) / 40); cx++)
            for (let cz = Math.floor((z - max) / 40); cz <= Math.floor((z + max) / 40); cz++)
                for (const s of this.cells.get(`${cx},${cz}`) ?? []) {
                    const dx = s.bx - s.ax, dz = s.bz - s.az, l2 = dx * dx + dz * dz || 1e-9
                    const t = clamp(((x - s.ax) * dx + (z - s.az) * dz) / l2, 0, 1)
                    const d = Math.hypot(x - (s.ax + dx * t), z - (s.az + dz * t))
                    if (d <= max && (!best || d < best.d)) best = { road: s.road, d, angle: Math.atan2(dz, dx), t }
                }
        return best
    }
}

/**
 * Street lamps (one mapped node each; on a bridge deck they stand on the deck) and the speed bumps, humps and crossings
 * with the direction of the street they lie on. The invented lamp rhythm along bridge decks stays only where no mapped
 * lamp lights that stretch (within 25 m).
 */
export function buildLamps(osm, ctx, roads, invented) {
    const index = new SegmentIndex(roads, r => r.deck > 0)
    const real = []
    for (const e of osm.lamps) {
        const [x, z] = ctx.project(e.lat, e.lon)
        if (!inRect([x, z], ctx.rect)) continue
        const onDeck = index.nearest(x, z, 3 + 0)
        const h = num(e.tags?.height)
        const y0 = onDeck ? onDeck.road.deck : 0
        real.push({ kind: "lamp", x, z, y0, y1: y0 + (Number.isFinite(h) && h >= 2 && h <= 20 ? h : 6.5), r: 0.09 })
    }
    const cell = 25, key = (x, z) => `${Math.floor(x / cell)},${Math.floor(z / cell)}`
    const grid = new Map()
    for (const l of real) grid.set(key(l.x, l.z), (grid.get(key(l.x, l.z)) ?? []).concat(l))
    const lit = (x, z) => {
        for (let cx = Math.floor(x / cell) - 1; cx <= Math.floor(x / cell) + 1; cx++)
            for (let cz = Math.floor(z / cell) - 1; cz <= Math.floor(z / cell) + 1; cz++)
                if ((grid.get(`${cx},${cz}`) ?? []).some(l => Math.hypot(l.x - x, l.z - z) < cell)) return true
        return false
    }
    const kept = invented.filter(p => p.kind !== "lamp" || !lit(p.x, p.z))
    return { lamps: real, poles: kept, dropped: invented.length - kept.length }
}

const MARK = { bump: "bump", hump: "hump", table: "table", cushion: "cushion", island: "island", choker: "island", chicane: "chicane", rumble_strip: "rumble" }
export function buildMarks(osm, ctx, roads) {
    const cars = new SegmentIndex(roads, r => !["footway", "rail", "pedestrian"].includes(r.cls) && !r.deck)
    const out = []
    for (const e of osm.calming) {
        const t = e.tags ?? {}, pos = at(e, ctx.project)
        const kind = t.traffic_calming ? MARK[t.traffic_calming] ?? "bump" : t.highway === "crossing" ? "crossing" : t.kerb ? "kerb" : null
        if (!kind || !pos || !inRect(pos, ctx.rect)) continue
        const near = cars.nearest(pos[0], pos[1], 25)
        out.push({ kind, x: pos[0], z: pos[1], angle: near ? near.angle : 0 })
    }
    return out
}

/** Each mapped entrance goes to the building whose outline is nearest, within 3 m (the tile of that building holds it). */
export function buildEntrances(osm, ctx, buildings) {
    const cell = 40, grid = new Map()
    for (const b of buildings) {
        if (b.flags & 1) continue
        const xs = b.pts.map(p => p[0]), zs = b.pts.map(p => p[1])
        for (let cx = Math.floor((Math.min(...xs) - 3) / cell); cx <= Math.floor((Math.max(...xs) + 3) / cell); cx++)
            for (let cz = Math.floor((Math.min(...zs) - 3) / cell); cz <= Math.floor((Math.max(...zs) + 3) / cell); cz++) {
                const k = `${cx},${cz}`
                if (!grid.has(k)) grid.set(k, [])
                grid.get(k).push(b)
            }
    }
    const out = []
    for (const e of osm.entrances) {
        const [x, z] = ctx.project(e.lat, e.lon)
        if (!inRect([x, z], ctx.rect)) continue
        let best = null
        for (const b of grid.get(`${Math.floor(x / cell)},${Math.floor(z / cell)}`) ?? []) {
            for (let i = 0; i < b.pts.length; i++) {
                const [ax, az] = b.pts[i], [bx, bz] = b.pts[(i + 1) % b.pts.length]
                const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-9
                const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1)
                const d = Math.hypot(x - (ax + dx * t), z - (az + dz * t))
                if (d < 3 && (!best || d < best.d)) best = { b, d }
            }
        }
        const v = e.tags?.entrance
        out.push({ x, z, kind: ["main", "secondary", "service", "exit", "emergency", "home"].includes(v) ? v : "yes", building: best?.b ?? null })
    }
    return out
}
