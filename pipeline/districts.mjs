// Districts from real borders. Each district in corrections/districts.json lists OSM neighbourhood or island polygons
// (the pinned `districts` layer) or, where OSM has none, a hand-drawn ring. A point takes the first district whose
// border holds it; a point outside every border takes the district with the nearest border within NEAR metres, else
// the district with border source "none".

import { hash, inside } from "./geo.mjs"

const NEAR = 300
const CELL = 8

/** The ring of a closed way. Polygons cut by the area's box have gaps (null points): the points that remain are joined. */
export function ringOfWay(e, project) {
    const g = (e.geometry ?? []).filter(Boolean)
    if (g.length > 1 && g[0].lat === g[g.length - 1].lat && g[0].lon === g[g.length - 1].lon) g.pop()
    return g.length < 3 ? null : g.map(p => project(p.lat, p.lon))
}

const edgeDistance = (x, z, ring) => {
    let best = Infinity
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [ax, az] = ring[j], [bx, bz] = ring[i]
        const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz
        const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)) : 0
        best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz))
    }
    return best
}

/**
 * @param defs corr.districts
 * @param elements the pinned OSM `districts` layer
 * @returns { districts, districtAt, report } where each district has `index`, `parts` and the character fields
 */
export function buildDistricts(defs, elements, project) {
    const ways = new Map(elements.map(e => [e.id, e]))
    const report = []
    const districts = defs.map((d, index) => {
        const parts = []
        const b = d.border
        const add = (ring, limits = {}) => {
            const xs = ring.map(p => p[0]), zs = ring.map(p => p[1])
            parts.push({ ring, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), ...limits })
        }
        // `north` / `south` are latitudes that cut a polygon where a district ends inside it (as Gezira ends in Zamalek's island).
        const limits = { zMin: b.north != null ? project(b.north, 0)[1] : -Infinity, zMax: b.south != null ? project(b.south, 0)[1] : Infinity }
        if (b.source === "osm") for (const id of b.ways) {
            const ring = ways.has(id) ? ringOfWay(ways.get(id), project) : null
            if (!ring) throw new Error(`districts.json: ${d.id} names OSM way ${id}, which is not in the pinned districts layer`)
            add(ring, limits)
        }
        if (b.source === "hand") for (const r of b.rings) add(r.map(([lat, lon]) => project(lat, lon)), limits)
        report.push({ id: d.id, source: b.source, parts: parts.length })
        return { ...d, index, parts }
    })
    const rest = districts.find(d => d.border.source === "none") ?? districts[districts.length - 1]
    const bordered = districts.filter(d => d.parts.length)
    const cache = new Map()
    const find = (x, z) => {
        for (const d of bordered)
            for (const p of d.parts) if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1 && z >= p.zMin && z <= p.zMax && inside(p.ring, x, z)) return d
        let best = rest, bd = NEAR
        for (const d of bordered)
            for (const p of d.parts) {
                if (x < p.x0 - NEAR || x > p.x1 + NEAR || z < p.z0 - NEAR || z > p.z1 + NEAR) continue
                const dd = edgeDistance(x, z, p.ring)
                if (dd < bd) [bd, best] = [dd, d]
            }
        return best
    }
    const districtAt = (x, z) => {
        const key = Math.floor(x / CELL) * 100003 + Math.floor(z / CELL)
        let d = cache.get(key)
        if (!d) cache.set(key, (d = find((Math.floor(x / CELL) + 0.5) * CELL, (Math.floor(z / CELL) + 0.5) * CELL)))
        return d
    }
    return { districts, districtAt, report }
}

/** The roof an untagged small building gets in its district (a pitched roof only on small footprints; big ones stay flat). */
export function districtRoof(d, id, area, use) {
    if (use !== "building" || area > 350 || area < 25) return "flat"
    const r = hash(Math.floor(id) * 7 + 3)
    let acc = 0
    for (const [shape, w] of Object.entries(d.roofs ?? {})) if (r < (acc += w)) return shape
    return "flat"
}
