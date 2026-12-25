// Landmarks from corrections/landmarks.json, found in the OSM places layer, plus the extras some need: the Cairo
// Tower's shaft and the Citadel's hill.

import { centroid } from "./geo.mjs"

export function buildLandmarks(osm, roads, ctx) {
    const { project, unproject, corr } = ctx
    const byName = []
    for (const e of osm.places) {
        const t = e.tags ?? {}
        const c = e.center ?? (e.lat !== undefined ? { lat: e.lat, lon: e.lon } : null)
        if (c) byName.push({ ref: `${e.type[0]}${e.id}`, names: [t["name:en"], t.name, t["name:ar"]].filter(Boolean), at: project(c.lat, c.lon) })
    }
    const landmarks = [], poles = [], hills = []
    for (const l of corr.landmarks) {
        let at = null, osm = null
        if (l.at) at = project(...l.at)
        else if (l.osm) ({ at, ref: osm } = byName.find(p => p.ref === l.osm) ?? {})
        else if (l.match) {
            const re = new RegExp(l.match, "i")
            const hit = byName.find(p => p.names.some(n => re.test(n)))
            if (hit) [at, osm] = [hit.at, hit.ref]
        } else if (l.road) {
            const re = new RegExp(l.road, "i")
            const r = roads.find(r => r.deck && re.test(r.name ?? ""))
            if (r) [at, osm] = [r.pts[Math.floor(r.pts.length / 2)], r.osm]
        }
        if (!at) {
            console.warn(`  landmark not found in OSM: ${l.name} (fix its match in corrections/landmarks.json)`)
            ctx.gaps.landmarks.push(l)
            continue
        }
        const [lat, lon] = unproject(...at)
        landmarks.push({ id: l.id, name: l.name, ar: l.ar, osm, lat: +lat.toFixed(6), lon: +lon.toFixed(6), x: +at[0].toFixed(1), z: +at[1].toFixed(1) })
        if (l.tower) poles.push({ kind: "tower", x: at[0], z: at[1], r: l.tower.radius, y0: 0, y1: l.tower.height })
        if (l.hill) {
            const [hx, hz] = project(...l.hill.at)
            const pts = []
            for (let i = 0; i < 32; i++) {
                const a = (i / 32) * Math.PI * 2
                const wob = 1 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.cos(a * 5)
                pts.push([hx + Math.cos(a) * l.hill.rx * wob, hz + Math.sin(a) * l.hill.rz * wob])
            }
            hills.push({ type: "hill", height: l.hill.height, pts, osm: null, name: l.name, nameAr: l.ar, x: hx, z: hz, rx: l.hill.rx, rz: l.hill.rz })
        }
    }
    return { landmarks, poles, hills }
}

/** Raises everything standing on a hill; filler blocks there are dropped (the Citadel's walls are real outlines). */
export function liftOntoHills(hills, buildings, poles) {
    const on = (x, z) => hills.find(h => ((x - h.x) / h.rx) ** 2 + ((z - h.z) / h.rz) ** 2 < 1)
    const kept = []
    for (const b of buildings) {
        const h = on(...centroid(b.pts))
        if (h && b.outline === "filler") continue
        if (h) {
            b.base += h.height
            b.height += h.height
            b.flags |= 4
        }
        kept.push(b)
    }
    for (const p of poles) {
        const h = on(p.x, p.z)
        if (h) {
            p.y0 += h.height
            p.y1 += h.height
        }
    }
    return kept
}
