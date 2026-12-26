// Turns decoded tiles into three.js geometry: one merged, non-indexed mesh per layer with vertex colours, so a tile is
// a handful of draw calls. Ground plane: x east, y up, z south (as in the tiles).

import * as THREE from "three"

export class Mesher {
    /** With `kinds`, every vertex also gets the surface kind in `this.kind` (see surface.js), as the attribute aKind. */
    constructor(kinds = false) {
        this.p = []
        this.c = []
        this.kinds = kinds
        this.kind = 0
        this.k = []
        this.fv = [] // facade records (see walls): [first vertex, face, wall, length] for each wall quad
    }
    get triangles() { return this.p.length / 9 }
    tri(a, b, c, col) {
        this.p.push(...a, ...b, ...c)
        for (let i = 0; i < 3; i++) this.c.push(col[0], col[1], col[2])
        if (this.kinds) this.k.push(this.kind, this.kind, this.kind)
    }
    /** Two triangles; `shade` darkens the bottom edge (a, b) a little, like light under a street wall. */
    quad(a, b, c, d, col, shade = 1) {
        const low = [col[0] * shade, col[1] * shade, col[2] * shade]
        this.p.push(...a, ...b, ...c, ...a, ...c, ...d)
        for (const k of [low, low, col, low, col, col]) this.c.push(k[0], k[1], k[2])
        if (this.kinds) for (let i = 0; i < 6; i++) this.k.push(this.kind)
    }
    /**
     * A polygon at height y, facing up. `ring` is a flat [x0, z0, x1, z1, ...] array or a list of [x, z]. With `g`
     * (a function of x and z), it follows the ground: y is then above the ground, and triangles longer than 15 m (the ground's cell) are
     * cut up so the polygon stays on the surface between its corners.
     */
    cap(ring, y, col, g = null) {
        const pts = toVec2(ring)
        if (pts.length < 3) return
        for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(pts, [])) {
            const a = pts[i], b = pts[j], c = pts[k]
            const up = (b.y - a.y) * (c.x - a.x) - (b.x - a.x) * (c.y - a.y) > 0
            const [p, q] = up ? [b, c] : [c, b]
            if (g) this.#onGround([a.x, a.y], [p.x, p.y], [q.x, q.y], y, col, g)
            else this.tri([a.x, y, a.y], [p.x, y, p.y], [q.x, y, q.y], col)
        }
    }
    #onGround(a, b, c, y, col, g) {
        const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
        if (Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(b[0] - c[0], b[1] - c[1]), Math.hypot(c[0] - a[0], c[1] - a[1])) > 15) {
            const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a)
            for (const t of [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]]) this.#onGround(...t, y, col, g)
        } else this.tri([a[0], y + g(a[0], a[1]), a[1]], [b[0], y + g(b[0], b[1]), b[1]], [c[0], y + g(c[0], c[1]), c[1]], col)
    }
    /**
     * Walls around a ring from y0 to y1, facing out whichever way the ring winds. `face(a, b, length)` may return
     * { face: [style, floor height, base y, top y], shop, seed } for a wall, which the facade shader reads (see facade.js).
     */
    walls(ring, y0, y1, col, shade = 0.72, face = null) {
        const pts = outward(toVec2(ring))
        for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length]
            const at = this.p.length / 3
            this.quad([a.x, y0, a.y], [b.x, y0, b.y], [b.x, y1, b.y], [a.x, y1, a.y], col, shade)
            const len = Math.hypot(b.x - a.x, b.y - a.y), f = face?.(a, b, len)
            if (f) this.fv.push(at, f, len)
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
    /**
     * A strip along a polyline, `half` metres to each side, at height y. With `g` (a function of x and z) it lies on
     * the ground at y above it, in pieces of at most 12 m.
     */
    ribbon(pts, half, y, col, g = null) {
        for (let i = 0; i + 3 < pts.length; i += 2) {
            const ax = pts[i], az = pts[i + 1], bx = pts[i + 2], bz = pts[i + 3]
            const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz)
            if (l < 0.01) continue
            // A little overlap hides the cracks at bends (only at the ends of the whole segment).
            const nx = (-dz / l) * half, nz = (dx / l) * half, ex = (dx / l) * half * 0.5, ez = (dz / l) * half * 0.5
            const n = g ? Math.ceil(l / 12) : 1
            for (let s = 0; s < n; s++) {
                const [fa, fb] = [s / n, (s + 1) / n]
                const [pax, paz, pbx, pbz] = [ax + dx * fa, az + dz * fa, ax + dx * fb, az + dz * fb]
                const [ya, yb] = g ? [y + g(pax, paz), y + g(pbx, pbz)] : [y, y]
                const [sa, sb] = [s === 0 ? 1 : 0, s === n - 1 ? 1 : 0]
                const a0 = [pax - ex * sa + nx, ya, paz - ez * sa + nz], a1 = [pax - ex * sa - nx, ya, paz - ez * sa - nz]
                const b0 = [pbx + ex * sb + nx, yb, pbz + ez * sb + nz], b1 = [pbx + ex * sb - nx, yb, pbz + ez * sb - nz]
                this.p.push(...a1, ...a0, ...b0, ...a1, ...b0, ...b1)
                for (let k = 0; k < 6; k++) this.c.push(col[0], col[1], col[2])
                if (this.kinds) for (let k = 0; k < 6; k++) this.k.push(this.kind)
            }
        }
    }
    /** The vertical face of a kerb along a line (a flat [x, z, ...] array) from y0 up to y1, plus a light strip on top; `side` is -1 or 1 for which way the pavement lies. */
    kerb(pts, y0, y1, side, col, g = null) {
        for (let i = 0; i + 3 < pts.length; i += 2) {
            const [ax, az, bx, bz] = [pts[i], pts[i + 1], pts[i + 2], pts[i + 3]]
            const [ya, yb] = g ? [g(ax, az), g(bx, bz)] : [0, 0]
            const a0 = [ax, y0 + ya, az], b0 = [bx, y0 + yb, bz], b1 = [bx, y1 + yb, bz], a1 = [ax, y1 + ya, az]
            this.quad(a0, b0, b1, a1, col, 0.8)
            this.quad(a1, b1, b0, a0, col, 0.8)
        }
        this.ribbon(pts, 0.1, y1 + 0.02, col.map(v => Math.min(1, v * 1.1)), g)
    }
    geometry() {
        const g = new THREE.BufferGeometry()
        g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3))
        g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3))
        g.computeVertexNormals()
        g.computeBoundingSphere()
        if (this.kinds) g.setAttribute("aKind", new THREE.Uint8BufferAttribute(this.k, 1))
        if (this.fv.length) {
            // Per vertex, in 16 bits: [style, floor height cm, base y, top y (cm, +200 m)] and [along the wall cm, wall length cm, shop, seed per mille].
            const n = this.p.length / 3, face = new Uint16Array(n * 4), wall = new Uint16Array(n * 4)
            const along = [0, 1, 1, 0, 1, 0]
            for (let r = 0; r < this.fv.length; r += 3) {
                const at = this.fv[r], f = this.fv[r + 1], len = this.fv[r + 2]
                for (let k = 0; k < 6; k++) {
                    face.set([f.face[0], Math.round(f.face[1] * 100), Math.round((f.face[2] + 200) * 100), Math.round((f.face[3] + 200) * 100)], (at + k) * 4)
                    wall.set([Math.round(along[k] * len * 100), Math.round(len * 100), f.shop, Math.round(f.seed * 999)], (at + k) * 4)
                }
            }
            g.setAttribute("aFace", new THREE.BufferAttribute(face, 4))
            g.setAttribute("aWall", new THREE.BufferAttribute(wall, 4))
        }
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
