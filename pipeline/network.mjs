// Streets, bridges, rail, parks, squares and the Nile.

import { area, ringOf, runs, simplify, simplifyRing } from "./geo.mjs"
import { Bit } from "./raster.mjs"
import { riverRings } from "./river.mjs"
import { names } from "./buildings.mjs"
import { onewayOf, streetInfo } from "./street.mjs"

// OSM highway -> [class, half width in metres].
const ROAD = {
    motorway: ["motorway", 12], trunk: ["trunk", 11], primary: ["primary", 9.5], secondary: ["secondary", 7.5],
    tertiary: ["tertiary", 6.5], unclassified: ["unclassified", 5], residential: ["residential", 4.5],
    living_street: ["living_street", 3.5], pedestrian: ["pedestrian", 3.5], service: ["service", 3],
    motorway_link: ["motorway", 6], trunk_link: ["trunk", 6], primary_link: ["primary", 6], secondary_link: ["secondary", 5],
    tertiary_link: ["tertiary", 5], footway: ["footway", 1.2], path: ["footway", 1], steps: ["footway", 1.5],
}
const ref = e => `${e.type[0]}${e.id}`

export function buildWater(osm, ctx) {
    const { project, rect, grid } = ctx
    const nile = riverRings(osm.nile, project, rect)
    const water = nile.rings.map(pts => ({ type: "water", pts: simplifyRing(pts, 0.8), osm: null, name: "Nile", nameAr: "النيل" }))
    const nileWays = new Set(osm.nile.map(e => e.id))
    for (const e of osm.areas) {
        const t = e.tags ?? {}
        if (t.natural !== "water" || nileWays.has(e.id) || t.water === "river") continue
        const ring = ringOf(e, project)
        if (ring && Math.abs(area(ring)) > 200) water.push({ type: "water", pts: simplifyRing(ring, 0.8), osm: ref(e), ...names(t) })
    }
    for (const w of water) grid.fill([w.pts], Bit.water)
    const banks = nile.banks.map(b => ({ type: "bank", line: true, pts: simplify(b, 1.2), osm: null })).filter(b => b.pts.length > 1)
    return { water, banks }
}

export function buildAreas(osm, ctx) {
    const { project, grid } = ctx
    const out = []
    for (const e of osm.areas) {
        const t = e.tags ?? {}
        let type = null
        if (["park", "garden", "golf_course", "playground"].includes(t.leisure)) type = "park"
        else if (["grass", "recreation_ground", "meadow"].includes(t.landuse) || t.natural === "grassland") type = "grass"
        else if (["pitch", "stadium", "sports_centre"].includes(t.leisure)) type = "pitch"
        else if (t.landuse === "cemetery") type = "cemetery"
        else if (t.natural === "wood" || t.natural === "scrub" || t.landuse === "forest") type = "wood"
        else if (t.railway || t.landuse === "railway") type = "rail"
        else if (t.place === "square" || t["area:highway"] || (t.highway === "pedestrian" && t.area === "yes")) type = "square"
        if (!type) continue
        if (type === "rail" && e.type === "way" && t.railway) {
            for (const r of runs(e.geometry, project)) if (r.length > 1) out.push({ type, line: true, pts: simplify(r, 1), osm: ref(e), ...names(t) })
            continue
        }
        const ring = ringOf(e, project)
        if (!ring || Math.abs(area(ring)) < 150) continue
        out.push({ type, pts: simplifyRing(ring, 1), osm: ref(e), ...names(t) })
        grid.fill([ring], Bit.open)
    }
    return out
}

export function buildRoads(osm, ctx) {
    const { project, grid } = ctx
    const roads = [], poles = []
    const wet = (x, z) => grid.get(x, z) & Bit.water
    for (const e of osm.roads) {
        const t = e.tags ?? {}
        const spec = ROAD[t.highway]
        if (!spec || (t.tunnel && t.tunnel !== "no") || t.area === "yes") continue
        const bridge = Boolean(t.bridge && t.bridge !== "no")
        const link = String(t.highway).endsWith("_link")
        for (const r of runs(e.geometry, project)) {
            if (r.length < 2) continue
            const pts = simplify(r, 0.8)
            const overWater = bridge && pts.some(([x, z]) => wet(x, z))
            // Ramps of the elevated roads are drawn on the ground; their decks over the city and the river ride high.
            const deck = bridge && !(link && !overWater) && spec[1] >= 3 ? (overWater ? 10.5 : 10) : 0
            // What the street's own tags say (width, lanes, surface, sidewalks, access) replaces the class default.
            const { half: tagged, info } = streetInfo(t, spec[0])
            const half = tagged ?? spec[1], way = onewayOf(t, spec[0])
            const road = { cls: spec[0], half, flags: (deck ? 1 : 0) | (way ? 2 : 0), deck, pts: way < 0 ? pts.slice().reverse() : pts, osm: ref(e), ...(info ? { info } : {}), ...names(t) }
            roads.push(road)
            if (!deck) grid.stroke(pts, half + (half < 5 ? 0.5 : 1.5), Bit.road)
            // A model that replaces a bridge brings its own lamps and piers (models.json, `replaces`); the deck ribbon stays as its road.
            else if (ctx.corr?.features.get(road.osm)?.hide === "yes") ctx.corr.used.add(road.osm)
            else addBridgeFurniture(road, overWater, poles)
        }
    }
    return { roads, poles }
}

/** Lamp posts along both rails of a deck, and piers under it (over the river only where OSM-mapped bridges stand on them). */
function addBridgeFurniture(road, overWater, poles) {
    const { pts, half, deck } = road
    for (let i = 0; i + 1 < pts.length; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[i + 1]
        const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz)
        if (l < 2) continue
        const nx = -dz / l, nz = dx / l
        const n = Math.floor(l / 32)
        for (let k = 0; k <= n; k++) {
            const f = n ? k / n : 0.5
            for (const s of [-1, 1]) poles.push({ kind: "lamp", x: ax + dx * f + nx * s * (half + 0.6), z: az + dz * f + nz * s * (half + 0.6), r: 0.3, y0: deck, y1: deck + 9 })
        }
        if (overWater) continue
        const m = Math.max(1, Math.floor(l / 36))
        for (let k = 0; k < m; k++) {
            const f = (k + 0.5) / m
            poles.push({ kind: "pier", x: ax + dx * f, z: az + dz * f, r: 1.3, y0: 0, y1: deck - 1.6 })
        }
    }
}
