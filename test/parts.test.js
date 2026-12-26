import assert from "node:assert/strict"
import crypto from "node:crypto"
import fs from "node:fs"
import test from "node:test"
import { Ground, decodeGround, encodeGround } from "../loader/ground.js"
import { sliceGround } from "../pipeline/ground.mjs"

const manifest = JSON.parse(fs.readFileSync(new URL("../data/manifest.json", import.meta.url)))
const read = file => new Uint8Array(fs.readFileSync(new URL(`../data/${file}`, import.meta.url)))

test("two pieces cut from one grid agree where they overlap, and a Ground reads whichever holds the point", () => {
    const [cols, rows] = [30, 20], heights = new Float32Array(cols * rows)
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) heights[j * cols + i] = Math.round((Math.sin(i / 3) * 7 + j * 0.9) * 100) / 100
    const whole = { cols, rows, cell: 15, x0: -300, z0: 40, waterLevel: -7, bankLevel: -2, heights }
    const east = sliceGround(whole, { x0: -75, z0: 40, x1: 135, z1: 325 }), west = sliceGround(whole, { x0: -300, z0: 40, x1: -60, z1: 325 })
    assert.equal(east.x0, -75)
    assert.ok(west.x0 + (west.cols - 1) * 15 >= -60 && west.x0 + (west.cols - 1) * 15 > east.x0, "the pieces overlap")
    const g = new Ground(east)
    g.attach(new Ground(west))
    for (const [x, z] of [[-200, 100], [-80, 200], [-70, 60], [100, 300], [-60.5, 77]]) assert.ok(Math.abs(g.sample(x, z) - new Ground(whole).sample(x, z)) < 1e-9, `${x},${z}`)
    assert.equal(g.sample(-1e5, 100), g.sample(-300, 100), "far outside, the nearest edge of the nearest piece")
})

test("a map in parts: every tile touches a part, the parts hold the Giza block, and each part's ground is pinned", () => {
    assert.ok(manifest.parts.length >= 2)
    const [first, ...others] = manifest.parts
    const size = manifest.tileSize
    for (const t of manifest.tiles) assert.ok(manifest.parts.some(p => t.col * size < p.rect.x1 && (t.col + 1) * size > p.rect.x0 && t.row * size < p.rect.z1 && (t.row + 1) * size > p.rect.z0), `tile ${t.id} lies in a part`)
    assert.equal(manifest.ground.parts.length, others.length)
    for (const part of manifest.ground.parts) {
        const bytes = read(part.file)
        assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), part.sha256)
        assert.equal(bytes.length, part.bytes)
        const g = decodeGround(bytes), p = manifest.parts.find(p => p.id === part.id).rect
        assert.ok(g.x0 <= p.x0 && g.x0 + (g.cols - 1) * g.cell >= p.x1 && g.z0 <= p.z0 && g.z0 + (g.rows - 1) * g.cell >= p.z1, "its ground covers its part")
        assert.ok(g.x0 + (g.cols - 1) * g.cell >= first.rect.x0, "and reaches the first part, so there is no gap")
    }
})

test("the Giza pyramids stand on the ground layer of the Giza part, and the far landmark stands as high", () => {
    const part = manifest.ground.parts.find(p => p.id === "giza")
    const main = decodeGround(read(manifest.ground.file)), g = decodeGround(read(part.file))
    main.attach(g)
    const model = manifest.models.find(m => m.id === "giza"), far = manifest.far.find(m => m.id === "giza")
    assert.equal(model.part, "giza")
    assert.equal(far.replacedBy, "giza")
    assert.ok(Math.abs(main.sample(model.x, model.z) - far.y) < 0.2, "the far landmark's height is the ground's")
    assert.ok(far.y > 25 && far.y < 60, `the plateau stands ${far.y} m above Tahrir`)
})
