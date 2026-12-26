import assert from "node:assert/strict"
import crypto from "node:crypto"
import fs from "node:fs"
import test from "node:test"
import { CREDIT, decodeGround, encodeGround } from "../loader/ground.js"
import { blurLand, buildGround, lowValue, sampleDsm } from "../pipeline/ground.mjs"

test("the ground survives a write and a read, to the centimetre, and is sampled between its nodes", () => {
    const heights = Float32Array.of(0, 2, 4, 6, 1, 3, 5, 7)
    const g = decodeGround(encodeGround({ cols: 4, rows: 2, cell: 10, x0: 100, z0: -50, waterLevel: -9.3, bankLevel: -3.4, heights }))
    assert.equal(g.waterLevel, -9.3)
    assert.equal(g.sample(100, -50), 0)
    assert.equal(g.sample(115, -50), 3) // half way between the nodes 2 and 4
    assert.equal(g.sample(105, -45), 1.5) // the middle of a cell: the mean of 0, 2, 1 and 3
    assert.equal(g.sample(-1e6, 1e6), 1) // outside, the nearest edge
})

test("a bridge deck never rests lower than the river's banks", () => {
    const g = decodeGround(encodeGround({ cols: 2, rows: 2, cell: 10, x0: 0, z0: 0, waterLevel: -9, bankLevel: -3, heights: Float32Array.of(-9, -9, 5, 5) }))
    assert.equal(g.deck(5, 0), -3) // over the water
    assert.equal(g.deck(5, 10), 5) // on the bank, the ground itself
})

test("the credit names Copernicus WorldDEM-30 with the notice its licence asks for", () => {
    assert.match(CREDIT, /Produced using Copernicus WorldDEM-30 © DLR e\.V\. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved/)
})

// A 40 x 40 node plane at 20 m with a 14 m "building" (6 x 6 nodes, 120 m) on it and a river across the south, as a
// surface model sees them. (A building much wider than the smoothing reach stays: nothing nearby shows what is under it.)
const [W, H] = [40, 40]
const surface = Float32Array.from({ length: W * H }, (_, k) => (k % W >= 17 && k % W < 23 && Math.floor(k / W) >= 17 && Math.floor(k / W) < 23 ? 34 : 20))
const wet = Uint8Array.from({ length: W * H }, (_, k) => (Math.floor(k / W) >= 32 ? 1 : 0))

test("buildings on the surface are taken out of it: the low value is the street, not the roof", () => {
    const low = lowValue(surface, wet, W, H, 4, 0.2)
    assert.equal(surface[19 * W + 19], 34)
    assert.equal(low[19 * W + 19], 20) // the middle of the block
    assert.equal(low[5 * W + 5], 20)
})

test("blurring takes steps out but stays on land: the river's values never leak in", () => {
    const ramp = Float32Array.from({ length: W * H }, (_, k) => (k % W < 20 ? 0 : 10))
    const soft = blurLand(ramp, wet, W, H, 3)
    assert.ok(soft[5 * W + 19] > 0 && soft[5 * W + 19] < 10)
    assert.ok(soft[5 * W + 20] > soft[5 * W + 19])
    const poisoned = Float32Array.from(ramp, (v, k) => (wet[k] ? 1000 : v))
    assert.deepEqual([...blurLand(poisoned, wet, W, H, 3).subarray(0, 30 * W)], [...soft.subarray(0, 30 * W)])
})

test("the ground has the river at one level, land above it, and zero at the origin", () => {
    // 20 m cells over 800 x 800 m, surface as above but sampled by longitude and latitude on a 1 degree grid
    const dsm = { width: 2, height: 2, step: 1, west: 0, north: 1, values: Float32Array.of(0, 0, 0, 0) }
    assert.equal(sampleDsm(dsm, 0.5, 0.5), 0)
    const rect = { x0: 0, z0: 0, x1: 780, z1: 780 }
    const grid = { width: 40, height: 40, step: 20 / 111000, west: 0, north: 40 * 20 / 111000, values: Float32Array.from(surface) }
    // surface row 0 is the north edge; unproject maps (x, z) to the same lon/lat the grid was laid out on
    const unproject = (x, z) => [grid.north - (z / 20) * grid.step, (x / 20) * grid.step]
    const river = [[[-50, 640], [900, 640], [900, 900], [-50, 900]]]
    const g = buildGround(grid, { rect, unproject, river, origin: [60, 60], cell: 20 })
    const at = (x, z) => g.heights[Math.round(z / 20) * g.cols + Math.round(x / 20)]
    assert.ok(Math.abs(at(60, 60)) < 1e-4, "zero where building heights are measured from")
    assert.ok(Math.abs(at(400, 400)) < 0.5, "a roof is not ground") // under the 14 m block
    assert.equal(at(400, 700), g.waterLevel)
    assert.ok(g.waterLevel < at(400, 600) && g.bankLevel > g.waterLevel)
})

test("the built map's ground is pinned to the manifest and puts the Citadel well above Tahrir", () => {
    const m = JSON.parse(fs.readFileSync(new URL("../data/manifest.json", import.meta.url)))
    const bytes = fs.readFileSync(new URL(`../data/${m.ground.file}`, import.meta.url))
    assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), m.ground.sha256)
    assert.match(m.format, /^cairo-map\/1\.5$/)
    const g = decodeGround(new Uint8Array(bytes))
    const citadel = m.landmarks.find(l => l.id === "citadel")
    assert.ok(Math.abs(g.sample(0, 0)) < 1, "Tahrir is the zero")
    assert.ok(g.sample(citadel.x, citadel.z) > 30, `the Citadel stands on Muqattam's slope, ${g.sample(citadel.x, citadel.z)} m up`)
    assert.ok(g.waterLevel < -3 && g.waterLevel < g.bankLevel && g.bankLevel < 0, "the Nile lies below its banks, which lie below the square")
    for (const h of g.heights) assert.ok(Number.isFinite(h) && h >= g.waterLevel - 0.01)
    assert.equal(m.credit, CREDIT)
})
