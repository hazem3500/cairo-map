// Landmarks from corrections/landmarks.json, found in the OSM places layer. (The Cairo Tower's old pole and the Citadel's
// hand-made hill are gone: hand-built models and the ground layer stand in for them.)

export function buildLandmarks(osm, roads, ctx) {
    const { project, unproject, corr } = ctx
    const byName = []
    for (const e of osm.places) {
        const t = e.tags ?? {}
        const c = e.center ?? (e.lat !== undefined ? { lat: e.lat, lon: e.lon } : null)
        if (c) byName.push({ ref: `${e.type[0]}${e.id}`, names: [t["name:en"], t.name, t["name:ar"]].filter(Boolean), at: project(c.lat, c.lon) })
    }
    const landmarks = []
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
    }
    return { landmarks }
}
