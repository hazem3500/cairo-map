// Turns a hand-made model (a parts file, see docs/FORMAT.md "Models") into triangles. No dependencies, so the loader,
// the check script and the tests all use the same code. Local axes: x right, y up, z toward the qibla; the model's
// origin sits on the floor at the middle of the prayer hall.
//
// Every shape is a "skin": a list of rings (closed outlines of 3D points, all with the same count) joined by quads.
// A box, a cylinder, a dome, a minaret's balcony and an arch are the same code with different rings. Rings go clockwise
// seen from above and bottom to top; each part is checked for inside-out winding afterwards and flipped if it is.

const RAD = Math.PI / 180
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
const len = v => Math.hypot(...v)

/** Collects triangles with per-vertex normals and box-projected UVs (4 m to a texture repeat). */
export class Soup {
    constructor() { this.pos = []; this.nor = []; this.uv = [] }
    get triangles() { return this.pos.length / 9 }
    tri(a, b, c, na, nb = na, nc = na) {
        for (const [p, n] of [[a, na], [b, nb], [c, nc]]) {
            this.pos.push(p[0], p[1], p[2])
            this.nor.push(n[0], n[1], n[2])
            const [ax, ay, az] = [Math.abs(n[0]), Math.abs(n[1]), Math.abs(n[2])]
            this.uv.push(...(ay >= ax && ay >= az ? [p[0] / 4, p[2] / 4] : ax >= az ? [p[2] / 4, p[1] / 4] : [p[0] / 4, p[1] / 4]))
        }
    }
    /** Positive when the triangles wind outward around a closed shape. */
    volume() {
        let v = 0
        for (let i = 0; i < this.pos.length; i += 9) {
            const p = this.pos
            v += (p[i] * (p[i + 4] * p[i + 8] - p[i + 5] * p[i + 7]) - p[i + 1] * (p[i + 3] * p[i + 8] - p[i + 5] * p[i + 6]) + p[i + 2] * (p[i + 3] * p[i + 7] - p[i + 4] * p[i + 6])) / 6
        }
        return v
    }
    flip() {
        for (let i = 0; i < this.pos.length; i += 9) for (let k = 0; k < 3; k++) [this.pos[i + 3 + k], this.pos[i + 6 + k]] = [this.pos[i + 6 + k], this.pos[i + 3 + k]]
        for (let i = 0; i < this.nor.length; i += 9) for (let k = 0; k < 3; k++) {
            ;[this.nor[i + 3 + k], this.nor[i + 6 + k]] = [this.nor[i + 6 + k], this.nor[i + 3 + k]]
        }
        this.nor = this.nor.map(v => -v)
    }
}

/**
 * Joins consecutive rings with quads. `smooth`: false (every quad flat), "around" (normals shared around a ring, not
 * between rings: shafts, drums) or true (shared both ways: domes). `closed` joins a ring's last point to its first.
 */
export function skin(soup, rings, { smooth = false, closed = true } = {}) {
    const n = rings[0].length, segs = closed ? n : n - 1
    const quadNormal = (r, i) => {
        const [a, b, d] = [rings[r][i], rings[r][(i + 1) % n], rings[r + 1][i]]
        return unit(cross(sub(d, a), sub(b, a)))
    }
    for (let r = 0; r + 1 < rings.length; r++) {
        for (let i = 0; i < segs; i++) {
            const j = (i + 1) % n, [q0, q1, q2, q3] = [rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i]]
            const flat = quadNormal(r, i)
            const at = (rr, ii) => {
                if (!smooth) return flat
                const prev = (ii + n - 1) % n, rows = smooth === true ? [rr - 1, rr] : [r]
                const sum = [0, 0, 0]
                for (const row of rows) if (row >= 0 && row + 1 < rings.length) {
                    for (const k of closed || ii > 0 ? [prev] : []) { const q = quadNormal(row, k); for (let c = 0; c < 3; c++) sum[c] += q[c] }
                    if (closed || ii < n - 1) { const q = quadNormal(row, ii); for (let c = 0; c < 3; c++) sum[c] += q[c] }
                }
                return len(sum) ? unit(sum) : flat
            }
            const [n0, n1, n2, n3] = [at(r, i), at(r, j), at(r + 1, j), at(r + 1, i)]
            if (len(sub(q0, q3)) + len(sub(q1, q2)) < 1e-7) continue
            if (len(sub(q0, q3)) > 1e-6 || len(sub(q0, q1)) > 1e-6) soup.tri(q0, q3, q1, n0, n3, n1)
            if (len(sub(q2, q3)) > 1e-6 || len(sub(q2, q1)) > 1e-6) soup.tri(q3, q2, q1, n3, n2, n1)
        }
    }
}

/** Fills a ring with a fan from its middle, facing up or down. Right for rings that are convex or star-shaped. */
export function cap(soup, ring, up = true) {
    const c = [0, 0, 0]
    for (const p of ring) for (let k = 0; k < 3; k++) c[k] += p[k] / ring.length
    const nrm = [0, up ? 1 : -1, 0]
    for (let i = 0; i < ring.length; i++) {
        const [a, b] = [ring[i], ring[(i + 1) % ring.length]]
        if (len(sub(a, b)) < 1e-6) continue
        if (up) soup.tri(c, b, a, nrm)
        else soup.tri(c, a, b, nrm)
    }
}

/** Ear clipping for a simple polygon in x, z: triangles as index triples. */
export function earClip(pts) {
    const area = pts.reduce((s, [x, z], i) => s + x * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * z, 0)
    const idx = pts.map((_, i) => i)
    if (area < 0) idx.reverse()
    const out = [], c = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
    let guard = 0
    while (idx.length > 3 && guard++ < 10000) {
        let clipped = false
        for (let k = 0; k < idx.length; k++) {
            const [a, b, d] = [idx[(k + idx.length - 1) % idx.length], idx[k], idx[(k + 1) % idx.length]]
            if (c(pts[a], pts[b], pts[d]) <= 1e-9) continue
            if (idx.some(o => o !== a && o !== b && o !== d && c(pts[a], pts[b], pts[o]) >= 0 && c(pts[b], pts[d], pts[o]) >= 0 && c(pts[d], pts[a], pts[o]) >= 0)) continue
            out.push([a, b, d])
            idx.splice(k, 1)
            clipped = true
            break
        }
        if (!clipped) break
    }
    if (idx.length === 3) out.push([idx[0], idx[1], idx[2]])
    return out
}

/** A rectangle's outline, corners cut by `b`, clockwise from above. */
export const chamfered = (w, d, b) => {
    const [x, z] = [w / 2, d / 2]
    return b <= 0 ? [[-x, -z], [x, -z], [x, z], [-x, z]] : [[-x + b, -z], [x - b, -z], [x, -z + b], [x, z - b], [x - b, z], [-x + b, z], [-x, z - b], [-x, -z + b]]
}
/** Points on a circle, clockwise from above starting toward -z. A partial sweep (degrees) starts at the centre. */
export const circle = (r, seg, a0 = 0, a1 = 360) => {
    const full = a1 - a0 >= 360
    const arc = Array.from({ length: full ? seg : seg + 1 }, (_, i) => [r * Math.sin((a0 + ((a1 - a0) * i) / seg) * RAD), -r * Math.cos((a0 + ((a1 - a0) * i) / seg) * RAD)])
    return full ? arc : [[0, 0], ...arc]
}
const lift = (pts, y) => pts.map(([x, z]) => [x, y, z])

// ---------------------------------------------------------------------------------------------------------------
// Kinds. Each returns { rings, smooth, caps } in the part's own frame (origin: the middle of its bottom). `caps` lists
// the rings to fill: [index, up].

const boxRings = ({ size: [w, h, d], bevel = 0 }) => {
    const b = Math.min(bevel, w / 2 - 1e-3, d / 2 - 1e-3, h / 2 - 1e-3)
    if (b <= 0) return { rings: [lift(chamfered(w, d, 0), 0), lift(chamfered(w, d, 0), h)], smooth: false, caps: [[0, false], [1, true]] }
    const full = chamfered(w, d, 0), inner = chamfered(w - 2 * b, d - 2 * b, 0)
    return { rings: [lift(inner, 0), lift(full, b), lift(full, h - b), lift(inner, h)], smooth: false, caps: [[0, false], [3, true]] }
}

/** Ribs: the radius swells by `depth` (a fraction of it) in `ribs` evenly spaced ridges around a full turn. */
const ribbed = (pts, ribs, depth) => (ribs ? pts.map(([x, z]) => { const k = 1 + depth * (0.5 + 0.5 * Math.cos(ribs * Math.atan2(x, -z))); return [x * k, z * k] }) : pts)

/** A rectangle narrowing to a smaller one: pyramids, with their missing capstone. `top` is [w, d] at the height `h`. */
const frustumRings = ({ size: [w, d], top: [tw, td], h }) => ({ rings: [lift(chamfered(w, d, 0), 0), lift(chamfered(tw, td, 0), h)], smooth: false, caps: [[0, false], [1, true]] })

const latheRings = ({ profile, seg = 16, sweep = [0, 360], smooth = "around", ribs = 0, ribDepth = 0.02 }) => ({
    rings: profile.map(([r, y]) => lift(ribbed(circle(r, seg, ...sweep), ribs, ribDepth), y)),
    smooth,
    caps: [...(profile[0][0] > 0 ? [[0, false]] : []), ...(profile.at(-1)[0] > 0 ? [[profile.length - 1, true]] : [])],
})

/** Points of an arch curve of radius offset `grow` from the intrados, left to right. `pointed` 0 is a round arch; the apex is at span/2 * sqrt(1 + 2 * pointed). */
const archCurve = ({ span, pointed = 0, seg = 10 }, grow = 0) => {
    const a = span / 2, c = a * pointed, R = a + c + grow, tApex = Math.acos(-c / (a + c)), tRight = Math.acos(c / (a + c))
    const arc = (cx, t0, t1) => Array.from({ length: seg + 1 }, (_, i) => { const t = t0 + ((t1 - t0) * i) / seg; return [cx + R * Math.cos(t), R * Math.sin(t)] })
    return [...arc(c, Math.PI, tApex), ...arc(-c, tRight, 0)]
}

const archwallRings = p => {
    const ins = archCurve(p), d = p.depth
    return { rings: ins.map(([x, y]) => [[x, y, -d / 2], [x, p.h, -d / 2], [x, p.h, d / 2], [x, y, d / 2]]), smooth: false, caps: [] }
}

const archRings = ({ span, thick, depth, pointed = 0, seg = 10 }) => {
    const ins = archCurve({ span, pointed, seg }), outs = archCurve({ span, pointed, seg }, thick)
    return { rings: ins.map(([x, y], i) => [[x, y, -depth / 2], [outs[i][0], outs[i][1], -depth / 2], [outs[i][0], outs[i][1], depth / 2], [x, y, depth / 2]]), smooth: false, caps: [] }
}

const KINDS = {
    box: boxRings,
    frustum: frustumRings,
    cyl: ({ r, rTop = r, h, seg = 16, sweep }) => latheRings({ profile: [[r, 0], [rTop, h]], seg, sweep }),
    lathe: latheRings,
    dome: ({ r, rise, seg = 24, steps = 8, sweep, ribs, ribDepth }) =>
        latheRings({ profile: Array.from({ length: steps + 1 }, (_, i) => [r * Math.cos(((90 * i) / steps) * RAD), rise * Math.sin(((90 * i) / steps) * RAD)]), seg, sweep, smooth: true, ribs, ribDepth }),
    arch: archRings,
    archwall: archwallRings,
}

/** Prisms and polygons use ear clipping, so they are built by hand. */
function prism(soup, { outline, pts = outline, h }) {
    const [lo, hi] = [lift(pts, 0), lift(pts, h)]
    skin(soup, [lo, hi])
    for (const [a, b, c] of earClip(pts)) {
        soup.tri(hi[a], hi[c], hi[b], [0, 1, 0])
        soup.tri(lo[a], lo[b], lo[c], [0, -1, 0])
    }
}

/** Appends the triangles of `src` to `dst`. */
const append = (dst, src) => { dst.pos.push(...src.pos); dst.nor.push(...src.nor); dst.uv.push(...src.uv) }

/**
 * Bars winding around a shape of revolution, like the diamond lattice of the Cairo Tower. `profile` is [[radius, y]...]
 * (the outer surface, bottom to top), `turns` how often each bar goes round (negative winds the other way), `starts`
 * how many bars run side by side, `w` a bar's width along the surface, `t` how far it stands out, `seg` steps per turn.
 * Two parts with opposite `turns` make a lattice of diamonds.
 */
function helix(soup, { profile, turns, starts = 1, w, t, seg = 24, phase = 0 }) {
    const [y0, y1] = [profile[0][1], profile.at(-1)[1]]
    const radiusAt = y => {
        let i = 0
        while (i + 2 < profile.length && y > profile[i + 1][1]) i++
        const [[ra, ya], [rb, yb]] = [profile[i], profile[i + 1]]
        return ra + ((rb - ra) * (y - ya)) / (yb - ya || 1)
    }
    const n = Math.max(2, Math.ceil(Math.abs(turns) * seg))
    for (let s = 0; s < starts; s++) {
        const centre = i => {
            const u = i / n, y = y0 + (y1 - y0) * u, a = (phase / 360 + s / starts + turns * u) * 2 * Math.PI, r = radiusAt(y)
            return { p: [r * Math.sin(a), y, -r * Math.cos(a)], out: [Math.sin(a), 0, -Math.cos(a)] }
        }
        const pts = Array.from({ length: n + 1 }, (_, i) => centre(i)), rings = []
        pts.forEach((c, i) => {
            const d = unit(sub(pts[Math.min(i + 1, n)].p, pts[Math.max(i - 1, 0)].p)), side = unit(cross(d, c.out))
            const at = (k, o) => c.p.map((v, j) => v + c.out[j] * k + side[j] * o)
            rings.push([at(-t, -w / 2), at(-t, w / 2), at(0, w / 2), at(0, -w / 2)])
        })
        const bar = new Soup()
        const probe = (() => { const [a, b, d] = [rings[0][2], rings[0][3], rings[1][2]]; return cross(sub(d, a), sub(b, a)) })()
        if (probe[0] * pts[0].out[0] + probe[2] * pts[0].out[2] < 0) rings.forEach(r => r.reverse())
        skin(bar, rings)
        // End caps, wound so that they face away from the bar.
        for (const [ring, outward] of [[rings[0], sub(pts[0].p, pts[1].p)], [rings.at(-1), sub(pts[n].p, pts[n - 1].p)]]) {
            const [a, b, c, d] = ring, flat = unit(cross(sub(b, a), sub(c, a)))
            const faces = flat[0] * outward[0] + flat[1] * outward[1] + flat[2] * outward[2] > 0
            const nrm = faces ? flat : flat.map(v => -v)
            if (faces) { bar.tri(a, b, d, nrm); bar.tri(b, c, d, nrm) } else { bar.tri(a, d, b, nrm); bar.tri(b, d, c, nrm) }
        }
        if (bar.volume() < 0) bar.flip()
        append(soup, bar)
    }
}

const skinKind = (soup, kind, p) => {
    const { rings, smooth, caps } = KINDS[kind](p)
    skin(soup, rings, { smooth })
    for (const [i, up] of caps) cap(soup, rings[i], up)
}

// Ground-following kinds work in model coordinates and read the terrain: a wall hugging a spur, merlons along it.
const pathFrames = (path, closed) => {
    const n = path.length, out = []
    const dir = i => {
        const [a, b] = [path[i], path[(i + 1) % n]]
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
        return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    }
    for (let i = 0; i < n; i++) {
        const next = closed || i < n - 1 ? dir(i) : dir(i - 1), prev = closed || i > 0 ? dir((i + n - 1) % n) : next
        const right = [[-prev[1], prev[0]], [-next[1], next[0]]]
        const m = unit([right[0][0] + right[1][0], 0, right[0][1] + right[1][1]])
        const k = 1 / Math.max(0.4, m[0] * right[1][0] + m[2] * right[1][1])
        out.push({ p: path[i], n: [m[0] * k, m[2] * k], t: next })
    }
    return out
}
const pathSide = path => path.reduce((s, [x, z], i) => s + x * path[(i + 1) % path.length][1] - path[(i + 1) % path.length][0] * z, 0) > 0 ? 1 : -1

/**
 * A section swept along a path; offset > 0 is the outside of a closed path. Each point is [offset, height] with the
 * height above the ground at the path itself, or [offset, height, 1] above the ground at the point's own place (a foot
 * that follows a slope down).
 */
function sweep(soup, { path, section, closed = true }, terrain) {
    const side = closed ? pathSide(path) : 1, frames = pathFrames(path, closed)
    const ring = f => section.map(([o, h, own]) => { const x = f.p[0] + f.n[0] * o * side, z = f.p[1] + f.n[1] * o * side; return [x, (own ? terrain(x, z) : terrain(f.p[0], f.p[1])) + h, z] })
    skin(soup, frames.concat(closed ? [frames[0]] : []).map(ring), { closed: true })
}

/** Boxes spaced along a path (merlons), their bottoms `lift` above the ground at their own place. */
function crenels(soup, { path, closed = true, pitch, size: [w, h, d], offset = 0, lift: up = 0 }, terrain) {
    const side = closed ? pathSide(path) : 1, pts = closed ? path.concat([path[0]]) : path
    let carry = pitch / 2
    for (let i = 0; i + 1 < pts.length; i++) {
        const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
        for (let s = carry; s < l; s += pitch) {
            const cx = a[0] + t[0] * s + -t[1] * offset * side, cz = a[1] + t[1] * s + t[0] * offset * side, yaw = Math.atan2(t[0], t[1])
            const y = terrain(a[0] + t[0] * s, a[1] + t[1] * s) + up, [cs, sn] = [Math.cos(yaw), Math.sin(yaw)]
            const rot = ([x, z]) => [cx + x * cs + z * sn, cz - x * sn + z * cs]
            const [lo, hi] = [chamfered(d, w, 0).map(rot).map(([x, z]) => [x, y, z]), chamfered(d, w, 0).map(rot).map(([x, z]) => [x, y + h, z])]
            skin(soup, [lo, hi])
            cap(soup, hi, true)
        }
        carry = (carry + Math.ceil((l - carry) / pitch) * pitch) - l
    }
}

// ---------------------------------------------------------------------------------------------------------------

/** Expands `places`, `repeat` and `mirror` into one entry per copy, ids `name.0`, `name.1` ... */
export function expand(parts) {
    const out = []
    for (const src of parts) {
        let copies = (src.places ?? [null]).map((pl, i) => ({ ...src, at: pl ? [pl[0], pl.length > 2 ? pl[1] : src.at?.[1] ?? null, pl.at(-1)] : src.at, ...(pl && src.places ? { id: `${src.id}.${i}` } : {}) }))
        if (src.repeat) copies = copies.flatMap(c => Array.from({ length: src.repeat.n }, (_, i) => ({ ...c, at: c.at.map((v, k) => (v === null ? v : v + i * src.repeat.step[k])), id: `${c.id}.${i}`, ...(c.on ? { on: c.on.replaceAll("{i}", i) } : {}) })))
        if (src.mirror) copies = copies.flatMap(c => [c, { ...c, id: `${c.id}~`, at: [src.mirror.includes("x") ? -c.at[0] : c.at[0], c.at[1], src.mirror.includes("z") ? -c.at[2] : c.at[2]], yaw: -(c.yaw ?? 0) }])
        for (const c of copies) { delete c.places; delete c.repeat; delete c.mirror; out.push(c) }
    }
    return out
}

const rotate = (x, z, yaw) => [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)]

/**
 * The model's triangles, one entry per part: { id, kind, material, group, on, env, embed, soup, tris, y0, y1, obb }.
 * `terrain(x, z)` is the ground's height in model coordinates relative to the floor (0 on a flat plateau).
 */
export function buildGeometry(spec, { terrain = () => 0 } = {}) {
    const parts = [], byId = new Map()
    for (const src of expand(spec.parts)) {
        const soup = new Soup(), world = ["sweep", "crenel"].includes(src.kind)
        if (src.kind === "sweep") sweep(soup, src, terrain)
        else if (src.kind === "crenel") crenels(soup, src, terrain)
        else if (src.kind === "prism") prism(soup, src)
        else if (src.kind === "helix") helix(soup, src)
        else if (KINDS[src.kind]) skinKind(soup, src.kind, src)
        else throw new Error(`part ${src.id}: unknown kind "${src.kind}"`)
        if (soup.volume() < 0) soup.flip()
        let [x, y, z] = world ? [0, 0, 0] : src.at
        if (y === null || y === undefined) {
            const base = src.on === "ground" ? terrain(x, z) : byId.get(src.on)?.y1
            if (base === undefined) throw new Error(`part ${src.id}: "on" must name a part that comes earlier, or "ground"`)
            y = base + (src.dy ?? 0)
        }
        const yaw = (src.yaw ?? 0) * RAD
        const pos = soup.pos, nor = soup.nor
        let [x0, x1, z0, z1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity]
        for (let i = 0; i < pos.length; i += 3) {
            if (!world) {
                [x0, x1, z0, z1] = [Math.min(x0, pos[i]), Math.max(x1, pos[i]), Math.min(z0, pos[i + 2]), Math.max(z1, pos[i + 2])]
                const [rx, rz] = rotate(pos[i], pos[i + 2], yaw)
                ;[pos[i], pos[i + 1], pos[i + 2]] = [rx + x, pos[i + 1] + y, rz + z]
                const [nx, nz] = rotate(nor[i], nor[i + 2], yaw)
                ;[nor[i], nor[i + 2]] = [nx, nz]
            } else {
                [x0, x1, z0, z1] = [Math.min(x0, pos[i]), Math.max(x1, pos[i]), Math.min(z0, pos[i + 2]), Math.max(z1, pos[i + 2])]
            }
            y0 = Math.min(y0, pos[i + 1])
            y1 = Math.max(y1, pos[i + 1])
        }
        const [cx, cz] = world ? [(x0 + x1) / 2, (z0 + z1) / 2] : (([mx, mz]) => [x + mx, z + mz])(rotate((x0 + x1) / 2, (z0 + z1) / 2, yaw))
        const part = { id: src.id, kind: src.kind, material: src.material, group: src.group ?? src.id.split(".")[0], on: src.on, env: !!src.env || world, embed: src.embed ?? [], sink: src.sink ?? 0, soup, tris: soup.triangles, y0, y1, obb: { cx, cz, yaw: world ? 0 : yaw, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2 } }
        if (byId.has(part.id)) throw new Error(`two parts are called ${part.id}`)
        byId.set(part.id, part)
        parts.push(part)
    }
    return { parts, triangles: parts.reduce((s, p) => s + p.tris, 0) }
}
