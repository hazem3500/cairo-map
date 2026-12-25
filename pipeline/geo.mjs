// Geometry helpers shared by the pipeline. Positions are metres on a flat plane around the area's origin:
// x grows east, z grows south (three.js's ground plane seen from above with north up).

export function projection(origin) {
    const kx = Math.cos((origin.lat * Math.PI) / 180) * 111320
    const kz = 110540
    return {
        kx, kz,
        project: (lat, lon) => [(lon - origin.lon) * kx, -(lat - origin.lat) * kz],
        unproject: (x, z) => [origin.lat - z / kz, origin.lon + x / kx],
    }
}

export function hash(n) {
    let x = (n | 0) ^ 0x9e3779b9
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b)
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35)
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}
/** A small seeded random generator (mulberry32), so every build makes the same city. */
export function rng(seed) {
    let a = seed >>> 0 || 1
    return () => {
        a = (a + 0x6d2b79f5) >>> 0
        let t = a
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
/** The first number in an OSM tag value ("12 m", "4;5"), or NaN. */
export const num = v => {
    if (v === undefined || v === null) return NaN
    const m = String(v).match(/-?\d+(\.\d+)?/)
    return m ? Number(m[0]) : NaN
}

export function area(pts) {
    let a = 0
    for (let i = 0; i < pts.length; i++) {
        const [x0, z0] = pts[i]
        const [x1, z1] = pts[(i + 1) % pts.length]
        a += x0 * z1 - x1 * z0
    }
    return a / 2
}
export function centroid(pts) {
    let x = 0, z = 0
    for (const p of pts) {
        x += p[0]
        z += p[1]
    }
    return [x / pts.length, z / pts.length]
}
export function inside(pts, x, z) {
    let c = false
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, zi] = pts[i], [xj, zj] = pts[j]
        if (zi > z !== zj > z && x < xi + ((z - zi) * (xj - xi)) / (zj - zi)) c = !c
    }
    return c
}

/** Douglas-Peucker on an open polyline. */
export function simplify(pts, eps) {
    if (pts.length <= 3) return pts
    const keep = new Uint8Array(pts.length)
    keep[0] = keep[pts.length - 1] = 1
    const stack = [[0, pts.length - 1]]
    while (stack.length) {
        const [a, b] = stack.pop()
        const [ax, az] = pts[a], [bx, bz] = pts[b]
        const dx = bx - ax, dz = bz - az
        const l = Math.hypot(dx, dz) || 1e-9
        let best = -1, bi = -1
        for (let i = a + 1; i < b; i++) {
            const d = Math.abs((pts[i][0] - ax) * dz - (pts[i][1] - az) * dx) / l
            if (d > best) {
                best = d
                bi = i
            }
        }
        if (best > eps) {
            keep[bi] = 1
            stack.push([a, bi], [bi, b])
        }
    }
    return pts.filter((_, i) => keep[i])
}
/** Douglas-Peucker on a closed ring (no repeated first point): split at the far point so both halves are open. */
export function simplifyRing(ring, eps) {
    if (ring.length <= 4) return ring
    let far = 1, fd = -1
    for (let i = 1; i < ring.length; i++) {
        const d = Math.hypot(ring[i][0] - ring[0][0], ring[i][1] - ring[0][1])
        if (d > fd) {
            fd = d
            far = i
        }
    }
    const a = simplify(ring.slice(0, far + 1), eps)
    const b = simplify(ring.slice(far).concat([ring[0]]), eps)
    return a.concat(b.slice(1, -1))
}

/** Runs of non-null points of an Overpass geometry, projected (null marks a point outside the clip box). */
export function runs(geometry, project) {
    const out = []
    let cur = []
    for (const p of geometry ?? []) {
        if (!p) {
            if (cur.length) out.push(cur)
            cur = []
            continue
        }
        cur.push(project(p.lat, p.lon))
    }
    if (cur.length) out.push(cur)
    return out
}
/** The outer ring of a closed way or multipolygon (its longest outer member), or null if it was clipped. */
export function ringOf(element, project) {
    let g = element.geometry
    if (!g && element.members) {
        let best = null
        for (const m of element.members) if ((m.role === "outer" || !m.role) && m.geometry && (!best || m.geometry.length > best.length)) best = m.geometry
        g = best
    }
    if (!g) return null
    const r = runs(g, project)
    if (r.length !== 1) return null
    let pts = r[0]
    const [f, l] = [pts[0], pts[pts.length - 1]]
    if (pts.length > 2 && f[0] === l[0] && f[1] === l[1]) pts = pts.slice(0, -1)
    return pts.length < 3 ? null : pts
}
