// Buildings from OSM outlines and parts, with every height and outline marked with where it came from, then the
// hand corrections on top.

import { districtRoof } from "./districts.mjs"
import { paintOf } from "./paint.mjs"
import { area, centroid, clamp, hash, num, ringOf, simplifyRing } from "./geo.mjs"

const ROOF = { flat: "flat", gabled: "gabled", hipped: "hipped", "half-hipped": "hipped", gambrel: "hipped", mansard: "hipped", pyramidal: "pyramidal", dome: "dome", onion: "onion", skillion: "skillion", round: "round" }
const SKIP = new Set(["roof", "demolished", "construction", "ship", "tent", "ruins", "collapsed"])
const levelsHeight = levels => levels * 3.3 + 1.8
const arabic = s => /[\u0600-\u06ff]/.test(s ?? "")
export const names = t => ({
    name: t["name:en"] || (t.name && !arabic(t.name) ? t.name : null),
    nameAr: t["name:ar"] || (arabic(t.name) ? t.name : null),
})
const ref = e => `${e.type[0]}${e.id}`
/** A min_height at or above the height is a tagging slip in OSM; most often the height was meant as the part's own. */
export const gaps = { slips: [] }
export const sane = b => {
    if (b.base >= b.height) {
        b.height += b.base
        gaps.slips.push(b.osm)
    }
    return b.height > 0
}

function useOf(t) {
    if (t.building === "mosque" || t.building === "church" || t.amenity === "place_of_worship" || t.religion) return "worship"
    if (t.building === "museum" || t.tourism === "museum") return "museum"
    if (t.building === "skyscraper" || t.building === "hotel" || t.tourism === "hotel" || t.building === "office") return "tower"
    if (t.historic) return "historic"
    if (["university", "public", "hospital", "government", "school", "civic"].includes(t.building)) return "civic"
    if (t.building === "kiosk") return "kiosk"
    return "building"
}

/** Height from OSM tags: [metres, source] or [NaN, null]. */
function taggedHeight(t) {
    const h = num(t.height)
    if (Number.isFinite(h) && h > 0) return [h, "osm-height"]
    const l = num(t["building:levels"])
    if (Number.isFinite(l) && l > 0) return [levelsHeight(l) + (num(t["roof:levels"]) || 0) * 3, "osm-levels"]
    return [NaN, null]
}

/** The district guess for a footprint that OSM has no height for. */
export function guessHeight(t, use, d, a, id) {
    const r = hash(id)
    if (use === "worship") return 11 + r * 7
    if (use === "museum") return 16 + r * 6
    if (use === "tower") return 45 + r * 50
    if (use === "civic" || use === "historic") return 12 + r * 10
    if (use === "kiosk") return 3 + r
    const [lo, hi] = d.height
    let h = lo + (hi - lo) * r
    // Tiny footprints are kiosks and sheds; huge ones are institutions, a little lower.
    if (a < 60) h = Math.min(h, 4 + r * 5)
    else if (a < 150) h = Math.min(h, lo + 4)
    if (a > 4000) h = Math.min(h, 14 + r * 8)
    return h
}

export function buildBuildings(osm, ctx) {
    const { project, districtAt, corr, grid } = ctx
    const out = [], poles = [], minarets = []
    const apply = (b, e) => {
        const c = corr.features.get(b.osm)
        if (!c) return true
        corr.used.add(b.osm)
        if (c.hide === "yes") return false
        if (c.height) [b.height, b.heightFrom] = [Number(c.height), "by-hand"]
        else if (c.levels) [b.height, b.heightFrom] = [levelsHeight(Number(c.levels)), "by-hand"]
        if (c.min_height) b.base = Number(c.min_height)
        if (c.levels) b.levels = Number(c.levels)
        if (c.roof) b.roof = c.roof
        if (c.use) b.use = c.use
        if (c.name_en) b.name = c.name_en
        if (c.name_ar) b.nameAr = c.name_ar
        return true
    }

    // Parts: domes, minaret shafts and the stepped masses of the big monuments. Small tall parts become minarets.
    for (const e of osm.parts) {
        const t = e.tags ?? {}
        if (corr.features.get(`${e.type[0]}${e.id}`)?.hide === "yes") { corr.used.add(`${e.type[0]}${e.id}`); continue } // replaced by a model
        if (e.type === "node") {
            const [x, z] = project(e.lat, e.lon)
            const h = num(t.height)
            poles.push({ kind: "minaret", x, z, r: 2.2, y0: 0, y1: Number.isFinite(h) ? h : 42 })
            minarets.push([x, z])
            continue
        }
        const ring = ringOf(e, project)
        if (!ring) continue
        const [height, heightFrom] = taggedHeight(t)
        if (!Number.isFinite(height)) continue
        const a = Math.abs(area(ring)), [cx, cz] = centroid(ring)
        if ((t["tower:type"] === "minaret" || height > 24) && a < 140 && height < 120) {
            poles.push({ kind: "minaret", x: cx, z: cz, r: Math.max(1.6, Math.sqrt(a / Math.PI)), y0: num(t.min_height) || 0, y1: height })
            minarets.push([cx, cz])
            continue
        }
        const b = { pts: ring, height, base: num(t.min_height) || 0, levels: num(t["building:levels"]) || 0, roof: ROOF[t["roof:shape"]] ?? "flat", use: useOf(t), outline: "osm", heightFrom, district: districtAt(cx, cz).index, flags: 1, osm: ref(e), paint: paintOf(t), ...names(t) }
        if (apply(b, e) && sane(b)) out.push(b)
    }

    for (const e of osm.buildings) {
        const t = e.tags ?? {}
        if (SKIP.has(t.building)) continue
        const ring0 = ringOf(e, project)
        if (!ring0) continue
        const ring = simplifyRing(ring0, 0.35)
        const a = Math.abs(area(ring))
        if (ring.length < 3 || a < 12) continue
        const [cx, cz] = centroid(ring)
        const d = districtAt(cx, cz)
        const use = useOf(t)
        let [height, heightFrom] = taggedHeight(t)
        if (!Number.isFinite(height)) [height, heightFrom] = [guessHeight(t, use, d, a, e.id), "guessed"]
        const b = { pts: ring, height, base: num(t.min_height) || 0, levels: num(t["building:levels"]) || 0, roof: ROOF[t["roof:shape"]] ?? districtRoof(d, e.id, a, use), use, outline: "osm", heightFrom, district: d.index, flags: 0, osm: ref(e), paint: paintOf(t), ...names(t) }
        if (!apply(b, e)) {
            // A building a model replaces keeps its footprint, so nothing is invented where the model stands.
            if (corr.features.get(b.osm)?.note?.startsWith("replaced by the model")) grid.fill([ring], 1)
            continue
        }
        b.height = clamp(b.height, 2.5, 250)
        if (!sane(b)) continue
        out.push(b)
        grid.fill([ring], 1)
    }

    for (const f of corr.added) {
        const ring = f.geometry.coordinates[0].map(([lon, lat]) => project(lat, lon)).slice(0, -1)
        const p = f.properties, [cx, cz] = centroid(ring)
        out.push({ pts: ring, height: Number(p.height), base: Number(p.min_height) || 0, levels: Number(p.levels) || 0, roof: p.roof || "flat", use: p.use || "building", outline: "by-hand", heightFrom: "by-hand", district: districtAt(cx, cz).index, flags: 0, osm: null, name: p.name_en || null, nameAr: p.name_ar || null })
        grid.fill([ring], 1)
    }

    // Mosques without a mapped minaret get one near a corner, at a height Cairo's neighbourhood mosques have.
    for (const b of out) {
        if (b.use !== "worship" || b.flags & 1 || Math.abs(area(b.pts)) < 120) continue
        const [cx, cz] = centroid(b.pts)
        if (minarets.some(([x, z]) => Math.hypot(x - cx, z - cz) < 45)) continue
        const r = hash(Number(b.osm?.slice(1)) || 1)
        const [px, pz] = b.pts[Math.floor(r * b.pts.length)]
        poles.push({ kind: "minaret", x: px + (cx - px) * 0.12, z: pz + (cz - pz) * 0.12, r: 1.9, y0: 0, y1: b.height + 18 + r * 16, guessed: true })
        b.flags |= 2
        ctx.gaps.noMinaret.push(b)
    }
    return { buildings: out, poles }
}
