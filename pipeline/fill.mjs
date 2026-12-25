// Filler: plain blocks along real streets where OSM has no building outlines yet, so the street wall reads as a city
// instead of gaps. Every one is marked outline "filler" and height "guessed"; ROADMAP item 2 replaces them with real
// footprints. The street fronts come from OSM; the blocks themselves are invented.

import { rng } from "./geo.mjs"
import { districtRoof } from "./districts.mjs"
import { Bit } from "./raster.mjs"

const FILL = new Set(["primary", "secondary", "tertiary", "unclassified", "residential", "living_street", "pedestrian"])
const ORDER = [...FILL]

export function buildFiller(roads, ctx) {
    const { grid, districtAt } = ctx
    const free = (x, z) => grid.free(x, z)
    // u runs along the street; v = (-u.z, u.x) points into the block.
    const quadFree = (cx, cz, ux, uz, w, d) => {
        const vx = -uz, vz = ux
        for (let a = -w / 2 + 0.6; a <= w / 2 - 0.6; a += 1.6)
            for (let b = 0.6; b <= d - 0.6; b += 1.6) if (!free(cx + ux * a + vx * b, cz + uz * a + vz * b)) return false
        return true
    }
    const out = []
    const order = roads.filter(r => FILL.has(r.cls) && !r.deck).sort((a, b) => ORDER.indexOf(a.cls) - ORDER.indexOf(b.cls))
    for (const road of order) {
        for (let i = 0; i + 1 < road.pts.length; i++) {
            const [ax, az] = road.pts[i], [bx, bz] = road.pts[i + 1]
            const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz)
            if (L < 8) continue
            const ux = dx / L, uz = dz / L
            for (const side of [-1, 1]) {
                const rnd = rng(Math.floor(ax * 13 + az * 7 + side * 101 + i))
                for (let t = 3; t < L - 3; ) {
                    const d = districtAt(ax + ux * t, az + uz * t)
                    const w = d.id === "islamic" ? 6 + rnd() * 8 : 9 + rnd() * 10
                    const mid = t + w / 2
                    if (mid > L - 2) break
                    t += w
                    if (rnd() > d.fill) continue
                    const tight = !!d.tight
                    const front = road.half + (road.half < 5 ? 0.6 : 1.6)
                    const qx = side > 0 ? ux : -ux, qz = side > 0 ? uz : -uz
                    const px = -qz, pz = qx
                    for (let row = 0; row < d.rows; row++) {
                        const depths = row === 0 ? (tight ? [10 + rnd() * 6, 8, 6] : [14 + rnd() * 8, 10, 7]) : tight ? [9 + rnd() * 4, 6] : [11 + rnd() * 6, 8]
                        const start = row === 0 ? front : front + 16.4
                        const cx = ax + ux * mid - uz * side * start, cz = az + uz * mid + ux * side * start
                        const depth = depths.find(dep => quadFree(cx, cz, qx, qz, w - 0.4, dep))
                        if (!depth) break
                        const hw = (w - 0.4) / 2
                        const pts = [
                            [cx - qx * hw, cz - qz * hw],
                            [cx + qx * hw, cz + qz * hw],
                            [cx + qx * hw + px * depth, cz + qz * hw + pz * depth],
                            [cx - qx * hw + px * depth, cz - qz * hw + pz * depth],
                        ]
                        grid.fill([pts], Bit.building)
                        const [lo, hi] = d.height
                        let h = lo + (hi - lo) * rnd()
                        if (row === 1) h *= 0.85
                        out.push({ pts, height: h, base: 0, levels: 0, roof: districtRoof(d, cx * 7 + cz, w * depth, "building"), use: "building", outline: "filler", heightFrom: "guessed", district: d.index, flags: 0, osm: null, name: null, nameAr: null, street: road })
                    }
                }
            }
        }
    }
    return out
}
