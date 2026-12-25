// What a picture hides: parts that should touch but don't, parts that cut through each other, things floating or
// sunk into the ground, and the triangle count. Used by tools/check-model.mjs and the tests. No dependencies.

const axes = o => [[Math.cos(o.yaw), -Math.sin(o.yaw)], [Math.sin(o.yaw), Math.cos(o.yaw)]]
const radius = (o, [nx, nz]) => axes(o).reduce((s, [ux, uz], i) => s + (i ? o.hz : o.hx) * Math.abs(nx * ux + nz * uz), 0)

/** How two parts sit: `gap` (0 when they touch or overlap) and `pen` (how deep they overlap, 0 when apart). */
export function relate(a, b) {
    const d = [b.obb.cx - a.obb.cx, b.obb.cz - a.obb.cz]
    let gap = 0, pen = Infinity
    for (const n of [...axes(a.obb), ...axes(b.obb)]) {
        const over = radius(a.obb, n) + radius(b.obb, n) - Math.abs(d[0] * n[0] + d[1] * n[1])
        gap = Math.max(gap, -over)
        pen = Math.min(pen, over)
    }
    const vOver = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)
    gap = Math.max(gap, -vOver)
    pen = Math.min(pen, vOver)
    return { gap, pen: gap > 0 ? 0 : pen }
}

/**
 * @param geometry the result of buildGeometry
 * @param spec the parts file
 * @param opts { terrain, touch: metres two parts may be apart and still touch, cut: metres they may overlap }
 */
export function checkModel(spec, geometry, { terrain = () => 0, touch = 0.06, cut = 0.3 } = {}) {
    const problems = [], { parts } = geometry, byId = new Map(parts.map(p => [p.id, p]))
    const budget = spec.budget?.triangles ?? Infinity
    if (geometry.triangles > budget) problems.push(`${geometry.triangles} triangles is over the budget of ${budget}`)
    for (const p of parts) {
        if (!(p.material in (spec.materials ?? {}))) problems.push(`${p.id}: material "${p.material}" is not in the file`)
        if (p.tris === 0 || !Number.isFinite(p.y0) || !Number.isFinite(p.y1)) problems.push(`${p.id}: has no triangles`)
        if (p.env) continue
        if (!p.on) problems.push(`${p.id}: says nothing about what it rests on (on)`)
        else if (p.on === "ground") {
            const g = terrain(p.obb.cx, p.obb.cz)
            if (p.y0 > g + touch) problems.push(`${p.id}: floats ${(p.y0 - g).toFixed(2)} m above the ground`)
            if (p.y0 < g - touch - p.sink) problems.push(`${p.id}: sinks ${(g - p.y0).toFixed(2)} m into the ground (allow it with sink)`)
        } else {
            const { gap } = relate(p, byId.get(p.on))
            if (gap > touch) problems.push(`${p.id}: ${gap.toFixed(2)} m away from ${p.on}, which it should rest on`)
        }
    }
    const solid = parts.filter(p => !p.env)
    for (let i = 0; i < solid.length; i++)
        for (let j = i + 1; j < solid.length; j++) {
            const [a, b] = [solid[i], solid[j]]
            if (a.group === b.group || a.on === b.id || b.on === a.id) continue
            if ([...a.embed, ...b.embed].some(e => [a.id, a.group, b.id, b.group].includes(e))) continue
            const { pen } = relate(a, b)
            if (pen > cut) problems.push(`${a.id} cuts ${pen.toFixed(2)} m into ${b.id}`)
        }
    return { problems, triangles: geometry.triangles, parts: parts.length, budget }
}
