import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"
import { unpredict } from "../pipeline/geotiff.mjs"
import { cellsInside, rasterHeight, SATURATED } from "../pipeline/heights.mjs"
import { utm } from "../pipeline/utm.mjs"
import { decodeTile } from "../loader/format.js"

test("UTM: the central meridian on the equator is the false easting, and Cairo lands inside its zone", () => {
    assert.deepEqual(utm(0, 33), [500000, 0])
    const [x, y] = utm(30.0444, 31.2357)
    assert.ok(x > 328000 && x < 332000 && y > 3324000 && y < 3327000, `${x} ${y}`)
})

test("the floating-point predictor is undone: byte planes, high byte first, delta coded along the row", () => {
    const values = Float32Array.of(1.5, 20, 20, 0, 97.5, 3.25)
    const [w, h] = [3, 2]
    const bytes = Buffer.from(values.buffer) // little-endian floats
    const planes = Buffer.alloc(w * h * 4)
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) planes[y * w * 4 + k * w + x] = bytes[(y * w + x) * 4 + (3 - k)]
    const coded = Buffer.from(planes)
    for (let y = 0; y < h; y++) for (let i = w * 4 - 1; i > 0; i--) coded[y * w * 4 + i] = (planes[y * w * 4 + i] - planes[y * w * 4 + i - 1]) & 255
    assert.deepEqual([...unpredict(coded, w, h)], [...values])
})

// A raster of 2 m cells, 20 x 20, west edge 1000, north edge 2000: a 12 x 12 m block of 20 m, a bare patch, a 96 m tower.
const grid = (() => {
    const [width, height] = [20, 20]
    const h = new Uint8Array(width * height), p = new Uint8Array(width * height)
    const put = (x0, y0, x1, y1, metres, presence = 90) => {
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) [h[y * width + x], p[y * width + x]] = [metres * 2, presence]
    }
    put(2, 2, 8, 8, 20)
    put(12, 2, 18, 8, 96)
    put(2, 12, 8, 18, 15, 10) // height without a building seen
    return { width, height, cell: 2, west: 1000, north: 2000, h, p }
})()
const square = (x, y, s) => [[x, y], [x + s, y], [x + s, y - s], [x, y - s]]

test("cells are read by their centres inside the outline", () => {
    assert.equal(cellsInside(grid, square(1004, 1996, 12)).length, 36)
    assert.deepEqual(cellsInside(grid, square(1004, 1996, 12))[0], [20, 0.9])
})

test("a building takes the middle height of its cells; a bare patch and a cap-high tower read as nothing to trust", () => {
    const through = pts => rasterHeight(grid, pts, (x, y) => [x, y]) // the test outlines are already in UTM
    assert.equal(through(square(1004, 1996, 12)).value, 20)
    assert.equal(through(square(1004, 1976, 12)), null)
    const tower = through(square(1024, 1996, 12))
    assert.ok(tower.value >= SATURATED && tower.saturated)
})

test("the tiles: open-buildings heights are only where the raster saw a building, in half metres, below the cap", () => {
    const m = JSON.parse(fs.readFileSync(new URL("../data/manifest.json", import.meta.url)))
    const all = m.tiles.flatMap(t => decodeTile(fs.readFileSync(new URL(`../data/${t.file}`, import.meta.url))).buildings)
    const raised = all.filter(b => b.heightFrom === "open-buildings")
    assert.equal(raised.length, m.stats.height["open-buildings"])
    assert.ok(raised.length > 30000)
    assert.ok(raised.every(b => b.outline === "osm" || b.outline === "open-buildings"), "never on filler or a hand outline")
    assert.ok(raised.filter(b => !(b.flags & 4)).every(b => (b.height * 2) % 1 === 0 && b.height >= 2.5 && b.height < SATURATED), "half metres, from 2.5 m, short of the cap")
    assert.ok(all.filter(b => b.outline === "filler").every(b => b.heightFrom === "guessed"))
    const s = m.stats.height
    assert.equal(s["osm-height"] + s["osm-levels"] + s["by-hand"], 859, "mapped and hand heights are untouched (the 859 buildings docs/height-check.md counts; 310 on the first, smaller area)")
})

test("our own error is published with its sample size", () => {
    const m = JSON.parse(fs.readFileSync(new URL("../data/manifest.json", import.meta.url)))
    const e = m.stats.heightCheck.raster
    assert.ok(e.n >= 30)
    assert.ok(e.mae > 0 && e.median > 0 && e.mae < 15)
    assert.ok(m.stats.heightCheck.districtGuess.mae > e.mae, "the raster beats the district guess")
    const doc = fs.readFileSync(new URL("../docs/height-check.md", import.meta.url), "utf8")
    assert.ok(doc.includes(`${e.n} could be compared`) && doc.includes(`${e.mae.toFixed(1)} m`))
})
