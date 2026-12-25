// Small polygon operations for placing Open Buildings footprints: rings are arrays of [x, z] metres, no repeated
// last point. Subtracting a concave shape is done by cutting it into convex triangles first.

import { area } from "./geo.mjs"

/** Keeps the part of a ring on the side where a*x + b*z + c >= 0 (Sutherland-Hodgman, fine for concave rings too). */
export function clipHalfPlane(ring, a, b, c) {
    const out = []
    for (let i = 0; i < ring.length; i++) {
        const p = ring[i], q = ring[(i + 1) % ring.length]
        const dp = a * p[0] + b * p[1] + c, dq = a * q[0] + b * q[1] + c
        if (dp >= 0) out.push(p)
        if (dp >= 0 !== dq >= 0) {
            const t = dp / (dp - dq)
            out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])
        }
    }
    return out
}

/** The half-planes [a, b, c] (inside is >= 0) of a convex ring, whatever its winding. */
export function halfPlanes(convex) {
    const sign = area(convex) >= 0 ? 1 : -1
    return convex.map((p, i) => {
        const q = convex[(i + 1) % convex.length]
        const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1
        // Left of p->q in x/z has the cross product dx*(z-pz) - dz*(x-px) >= 0 when the ring runs one way.
        const a = (sign * -dz) / l, b = (sign * dx) / l
        return [a, b, -(a * p[0] + b * p[1])]
    })
}

/** The rings that remain of `ring` once the convex shape is cut out of it (zero, one or several). */
export function subtractConvex(ring, convex) {
    const pieces = []
    let rest = ring
    for (const [a, b, c] of halfPlanes(convex)) {
        const outside = clipHalfPlane(rest, -a, -b, -c)
        if (outside.length >= 3) pieces.push(outside)
        rest = clipHalfPlane(rest, a, b, c)
        if (rest.length < 3) break
    }
    return pieces
}

/** Cuts a simple ring into triangles by ear clipping. */
export function triangulate(ring) {
    const idx = ring.map((_, i) => i)
    if (area(ring) < 0) idx.reverse()
    const tris = []
    const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    // An ear is a convex corner with no other vertex inside it. Rings with spikes and touching points have no ear by
    // the strict rule, so a second pass lets vertices that only touch the triangle's edge through.
    const ear = (k, slack) => {
        const a = ring[idx[(k + idx.length - 1) % idx.length]], b = ring[idx[k]], c = ring[idx[(k + 1) % idx.length]]
        if (cross(a, b, c) <= 1e-9) return null
        const hit = j => {
            const p = ring[j]
            if (p === a || p === b || p === c || (p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1]) || (p[0] === c[0] && p[1] === c[1])) return false
            return cross(a, b, p) >= slack && cross(b, c, p) >= slack && cross(c, a, p) >= slack
        }
        return idx.some(hit) ? null : [a, b, c]
    }
    while (idx.length > 3) {
        let cut = -1, tri = null
        for (const slack of [0, 1e-6]) {
            for (let k = 0; k < idx.length && !tri; k++) if ((tri = ear(k, slack))) cut = k
            if (tri) break
        }
        if (!tri) idx.splice(0, 1) // a self-crossing ring: drop a point rather than loop
        else {
            tris.push(tri)
            idx.splice(cut, 1)
        }
    }
    if (idx.length === 3) tris.push(idx.map(j => ring[j]))
    return tris
}

export function ringArea(ring) {
    return Math.abs(area(ring))
}
/** The area-weighted centre of a ring. */
export function areaCentroid(ring) {
    let a = 0, x = 0, z = 0
    for (let i = 0; i < ring.length; i++) {
        const [x0, z0] = ring[i], [x1, z1] = ring[(i + 1) % ring.length]
        const w = x0 * z1 - x1 * z0
        a += w
        x += (x0 + x1) * w
        z += (z0 + z1) * w
    }
    return Math.abs(a) < 1e-9 ? ring[0] : [x / (3 * a), z / (3 * a)]
}
export function perimeter(ring) {
    let p = 0
    for (let i = 0; i < ring.length; i++) p += Math.hypot(ring[i][0] - ring[(i + 1) % ring.length][0], ring[i][1] - ring[(i + 1) % ring.length][1])
    return p
}
export const bounds = ring => ring.reduce((b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)], [Infinity, Infinity, -Infinity, -Infinity])
