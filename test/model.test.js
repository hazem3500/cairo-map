import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"
import { buildGeometry, expand } from "../loader/model-geometry.js"
import { checkModel } from "../loader/model-check.js"
import { applyPlateaus } from "../pipeline/ground.mjs"

const mat = { stone: { color: "#cccccc", roughness: 0.8 } }
const box = (id, at, size, extra = {}) => ({ id, kind: "box", material: "stone", at, size, ...extra })
const model = parts => ({ format: "cairo-map-model/1", name: "t", units: "m", budget: { triangles: 1000 }, materials: mat, parts })

test("repeat, places and mirror expand to one part each, with their own ids", () => {
    const out = expand([{ id: "c", kind: "box", repeat: { n: 3, step: [2, 0, 0] }, at: [0, 0, 0], mirror: "z" }])
    assert.equal(out.length, 6)
    assert.equal(new Set(out.map(p => p.id)).size, 6)
})

test("a plain box is a few triangles", () => {
    const g = buildGeometry(model([box("a", [0, 0, 0], [2, 3, 4], { bevel: 0 })]))
    assert.ok(g.parts[0].tris > 0 && g.parts[0].tris <= 24)
})

test("the check finds a part floating above the one it stands on, and a cut through another", () => {
    const base = box("base", [0, 0, 0], [4, 1, 4], { on: "ground" })
    const fine = model([base, box("top", [0, null, 0], [1, 1, 1], { on: "base" })])
    assert.deepEqual(checkModel(fine, buildGeometry(fine)).problems, [])
    const floating = model([base, box("top", [0, null, 0], [1, 1, 1], { on: "base", dy: 1 })])
    assert.ok(checkModel(floating, buildGeometry(floating)).problems.length > 0)
    const cut = model([base, box("other", [0.5, 0, 0], [4, 1, 4], { group: "b", on: "ground" })])
    assert.ok(checkModel(cut, buildGeometry(cut)).problems.length > 0)
})

test("a model over its triangle budget fails the check", () => {
    const m = model([box("a", [0, 0, 0], [1, 1, 1], { on: "ground" })])
    m.budget.triangles = 5
    assert.ok(checkModel(m, buildGeometry(m)).problems.some(p => /triangle/i.test(p)))
})

test("the Citadel model passes its own check, inside its budget", () => {
    const spec = JSON.parse(fs.readFileSync(new URL("../models/citadel/parts.json", import.meta.url), "utf8"))
    const r = checkModel(spec, buildGeometry(spec))
    assert.deepEqual(r.problems, [])
    assert.ok(r.triangles <= r.budget)
})

test("the Cairo Tower model passes its own check, inside its budget, and stands 187 m tall", () => {
    const spec = JSON.parse(fs.readFileSync(new URL("../models/cairo-tower/parts.json", import.meta.url), "utf8"))
    const g = buildGeometry(spec)
    const r = checkModel(spec, g)
    assert.deepEqual(r.problems, [])
    assert.ok(r.triangles <= r.budget)
    assert.ok(Math.abs(Math.max(...g.parts.map(p => p.y1)) - 187) < 0.1)
})

test("the Egyptian Museum and the two mosques pass their own checks, inside their budgets", () => {
    for (const name of ["egyptian-museum", "sultan-hassan"]) {
        const spec = JSON.parse(fs.readFileSync(new URL(`../models/${name}/parts.json`, import.meta.url), "utf8"))
        const r = checkModel(spec, buildGeometry(spec))
        assert.deepEqual(r.problems, [], name)
        assert.ok(r.triangles <= r.budget, name)
    }
})

test("a helix makes bars that wind round a shape, and a straight one when it has no turns", () => {
    const m = model([{ id: "h", kind: "helix", material: "stone", on: "ground", at: [0, 0, 0], profile: [[5, 0], [4, 20]], turns: 1, starts: 3, w: 1, t: 1, sink: 1 }])
    const g = buildGeometry(m)
    assert.deepEqual(checkModel(m, g).problems, [])
    assert.ok(g.parts[0].soup.volume() > 0)
    const straight = buildGeometry(model([{ id: "s", kind: "helix", material: "stone", on: "ground", at: [0, 0, 0], profile: [[5, 0], [5, 10]], turns: 0, starts: 4, w: 1, t: 1 }]))
    assert.ok(Math.abs(straight.parts[0].y1 - 10) < 1e-6)
})

test("the Giza model passes its own check, inside its budget, and the far landmark sits where the pyramids really are", () => {
    const spec = JSON.parse(fs.readFileSync(new URL("../models/giza/parts.json", import.meta.url), "utf8"))
    const r = checkModel(spec, buildGeometry(spec))
    assert.deepEqual(r.problems, [])
    assert.ok(r.triangles <= r.budget)
    const manifest = JSON.parse(fs.readFileSync(new URL("../data/manifest.json", import.meta.url), "utf8"))
    const giza = manifest.far.find(m => m.id === "giza")
    const km = Math.hypot(giza.x, giza.z) / 1000
    assert.ok(km > 12.0 && km < 12.3, `${km} km from Tahrir`) // 12.17 km on the globe
    assert.ok(giza.x < 0 && giza.z > 0) // south-west
    assert.ok(manifest.farGround.y < manifest.stats.ground.waterLevel) // below the Nile, so it never shows in the tiles
})

test("far landmarks fade in with distance and never past their maximum", async () => {
    const { hazeAt } = await import("../loader/haze.js")
    assert.equal(hazeAt(0), 0)
    assert.ok(hazeAt(12000) > hazeAt(3000))
    assert.ok(hazeAt(1e9, { range: 16000, max: 0.7 }) <= 0.7 + 1e-9)
})

test("a plateau levels the ground inside its ring and blends back over its skirt", () => {
    const cols = 20, rows = 20, heights = new Float32Array(cols * rows)
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) heights[j * cols + i] = i // a slope
    const ring = [[100, 100], [200, 100], [200, 200], [100, 200]]
    const [r] = applyPlateaus(heights, { cols, rows, cell: 10, x0: 0, z0: 0 }, [{ id: "p", ring, levelQuantile: 1, skirt: 50 }])
    assert.equal(heights[15 * cols + 15], r.level) // inside: one level
    assert.equal(heights[15 * cols + 12], r.level)
    assert.equal(heights[0], 0) // far outside: unchanged
    assert.ok(heights[15 * cols + 8] > 8 && heights[15 * cols + 8] < r.level) // on the skirt: between
})
