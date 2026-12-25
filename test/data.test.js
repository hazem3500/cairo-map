import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"
import { decodeTile } from "../loader/format.js"

const m = JSON.parse(fs.readFileSync(new URL("../data/manifest.json", import.meta.url)))

test("the manifest lists every tile and they all decode", () => {
    let buildings = 0
    for (const t of m.tiles) {
        const tile = decodeTile(fs.readFileSync(new URL(`../data/${t.file}`, import.meta.url)))
        assert.equal(tile.buildings.length, t.buildings)
        buildings += t.buildings
        for (const b of tile.buildings) assert.ok(b.height > b.base, `${b.osm} is taller than its base`)
    }
    assert.ok(buildings > 10000)
    assert.match(m.credit, /^© OpenStreetMap contributors · Open Buildings by Google · Produced using Copernicus WorldDEM-30/)
})

test("the counts add up", () => {
    const s = m.stats
    assert.equal(s.realOutlines + s.invented, s.total)
    assert.equal(Object.values(s.height).reduce((a, b) => a + b, 0), s.total)
})
