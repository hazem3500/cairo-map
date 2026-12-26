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

test("street level (1.4): the tiles carry what the manifest counts", () => {
    assert.equal(m.format, "cairo-map/1.5")
    const s = m.stats.street
    const sum = { pois: 0, entrances: 0, marks: 0, trees: 0, lamps: 0, details: 0 }
    for (const t of m.tiles) {
        const tile = decodeTile(fs.readFileSync(new URL(`../data/${t.file}`, import.meta.url)))
        sum.pois += tile.pois.length
        sum.entrances += tile.entrances.length
        sum.marks += tile.marks.length
        sum.trees += tile.poles.filter(p => p.kind === "tree" || p.kind === "palm").length
        sum.lamps += tile.poles.filter(p => p.kind === "lamp" && !p.y0).length
        sum.details += tile.roads.filter(r => r.info).length
        for (const e of tile.entrances) if (e.building !== null) assert.ok(tile.buildings[e.building], "an entrance names a building of its own tile")
        for (const p of tile.pois) assert.ok(p.x > m.rect.x0 - 1000 && p.x < m.rect.x1 + 1000 && p.z > m.rect.z0 - 1000 && p.z < m.rect.z1 + 1000, "a place lies in or near the area")
    }
    assert.equal(sum.pois, s.pois)
    assert.equal(sum.entrances, s.entrances)
    assert.equal(sum.marks, s.marks)
    assert.equal(sum.trees, s.trees)
    assert.ok(s.trees > 1000 && s.pois > 1000 && s.lamps > 200 && s.entrances > 80)
})

test("what OSM says about a street shows in its details", () => {
    let talaat = null, places = []
    for (const t of m.tiles) {
        const tile = decodeTile(fs.readFileSync(new URL(`../data/${t.file}`, import.meta.url)))
        if (t.col >= -5) talaat ??= tile.roads.find(r => r.name === "Talaat Harb Street") // downtown, not a namesake in Giza
        places.push(...tile.pois)
    }
    assert.ok(talaat && talaat.flags & 2, "Talaat Harb Street is one way")
    assert.equal(talaat.info.lit, true)
    assert.ok(places.some(p => p.kind === "metro_entrance"))
    assert.ok(places.some(p => p.kind === "mosque" && p.nameAr), "mosques carry Arabic names")
    assert.ok(places.every(p => p.kind !== "koshary" || /كش|kosh|kush/i.test(`${p.name} ${p.nameAr} ${p.sub}`)))
})
