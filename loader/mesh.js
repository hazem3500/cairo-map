// Turns decoded tiles into three.js geometry: one merged, non-indexed mesh per layer with vertex colours, so a tile is
// a handful of draw calls. Ground plane: x east, y up, z south (as in the tiles).

import * as THREE from "three"

export class Mesher {
    constructor() {
        this.p = []
        this.c = []
    }
    get triangles() { return this.p.length / 9 }
    tri(a, b, c, col) {
        this.p.push(...a, ...b, ...c)
        for (let i = 0; i < 3; i++) this.c.push(col[0], col[1], col[2])
    }
    /** Two triangles; `shade` darkens the bottom edge (a, b) a little, like light under a street wall. */
    quad(a, b, c, d, col, shade = 1) {
        const low = [col[0] * shade, col[1] * shade, col[2] * shade]
        this.p.push(...a, ...b, ...c, ...a, ...c, ...d)
        for (const k of [low, low, col, low, col, col]) this.c.push(k[0], k[1], k[2])
    }
    /** A flat polygon at height y, facing up. `ring` is a flat [x0, z0, x1, z1, ...] array or a list of [x, z]. */
    cap(ring, y, col) {
        const pts = toVec2(ring)
        if (pts.length < 3) return
        for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(pts, [])) {
            const a = pts[i], b = pts[j], c = pts[k]
            const up = (b.y - a.y) * (c.x - a.x) - (b.x - a.x) * (c.y - a.y) > 0
            const [p, q] = up ? [b, c] : [c, b]
            this.tri([a.x, y, a.y], [p.x, y, p.y], [q.x, y, q.y], col)
        }
    }
    /** Walls around a ring from y0 to y1, facing out whichever way the ring winds. */
    walls(ring, y0, y1, col, shade = 0.72) {
        const pts = outward(toVec2(ring))
        for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length]
            this.quad([a.x, y0, a.y], [b.x, y0, b.y], [b.x, y1, b.y], [a.x, y1, a.y], col, shade)
        }
    }
    /**
     * A roof built by shrinking the ring toward its centre in steps: `steps` is a list of [scale, rise] from the eaves
     * (1, 0) up; a last scale of 0 closes it to a point.
     */
    shrinkRoof(ring, y, steps, col) {
        const pts = outward(toVec2(ring))
        let cx = 0, cz = 0
        for (const p of pts) { cx += p.x; cz += p.y }
        cx /= pts.length
        cz /= pts.length
        const at = (p, s) => [cx + (p.x - cx) * s, cz + (p.y - cz) * s]
        let prev = [1, 0]
        for (const step of steps) {
            const [s0, r0] = prev, [s1, r1] = step
            for (let i = 0; i < pts.length; i++) {
                const a = pts[i], b = pts[(i + 1) % pts.length]
                const [ax0, az0] = at(a, s0), [bx0, bz0] = at(b, s0), [ax1, az1] = at(a, s1), [bx1, bz1] = at(b, s1)
                if (s1 === 0) this.tri([ax0, y + r0, az0], [bx0, y + r0, bz0], [cx, y + r1, cz], col)
                else this.quad([ax0, y + r0, az0], [bx0, y + r0, bz0], [bx1, y + r1, bz1], [ax1, y + r1, az1], col)
            }
            prev = step
        }
        if (prev[0] > 0) this.cap(pts.map(p => at(p, prev[0])), y + prev[1], col)
    }
    /** An upright cylinder or cone (r1 = 0) with `seg` sides. */
    cylinder(x, z, r0, r1, y0, y1, col, seg = 8, shade = 0.8) {
        for (let i = 0; i < seg; i++) {
            const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2
            const [c0, s0, c1, s1] = [Math.cos(a0), Math.sin(a0), Math.cos(a1), Math.sin(a1)]
            this.quad([x + c1 * r0, y0, z + s1 * r0], [x + c0 * r0, y0, z + s0 * r0], [x + c0 * r1, y1, z + s0 * r1], [x + c1 * r1, y1, z + s1 * r1], col, shade)
        }
    }
    /** A flat strip along a polyline, `half` metres to each side, at height y. */
    ribbon(pts, half, y, col) {
        for (let i = 0; i + 3 < pts.length; i += 2) {
            const ax = pts[i], az = pts[i + 1], bx = pts[i + 2], bz = pts[i + 3]
            const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz)
            if (l < 0.01) continue
            // A little overlap hides the cracks at bends.
            const nx = (-dz / l) * half, nz = (dx / l) * half, ex = (dx / l) * half * 0.5, ez = (dz / l) * half * 0.5
            const a0 = [ax - ex + nx, y, az - ez + nz], a1 = [ax - ex - nx, y, az - ez - nz]
            const b0 = [bx + ex + nx, y, bz + ez + nz], b1 = [bx + ex - nx, y, bz + ez - nz]
            this.p.push(...a1, ...a0, ...b0, ...a1, ...b0, ...b1)
            for (let k = 0; k < 6; k++) this.c.push(col[0], col[1], col[2])
        }
    }
    geometry() {
        const g = new THREE.BufferGeometry()
        g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3))
        g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3))
        g.computeVertexNormals()
        g.computeBoundingSphere()
        return g
    }
}

function toVec2(ring) {
    if (ring.length && typeof ring[0] === "number") {
        const out = []
        for (let i = 0; i + 1 < ring.length; i += 2) out.push(new THREE.Vector2(ring[i], ring[i + 1]))
        return out
    }
    return ring.map(p => (p.isVector2 ? p : new THREE.Vector2(p[0], p[1])))
}

/** The ring wound so that wall quads built edge by edge face away from the inside (negative shoelace area). */
function outward(pts) {
    let a = 0
    for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length]
        a += p.x * q.y - q.x * p.y
    }
    return a > 0 ? pts.slice().reverse() : pts
}

export function footprintArea(flat) {
    let a = 0
    const n = flat.length / 2
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n
        a += flat[i * 2] * flat[j * 2 + 1] - flat[j * 2] * flat[i * 2 + 1]
    }
    return Math.abs(a / 2)
}
