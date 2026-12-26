import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"
import { decodeTile, encodeTile } from "../loader/format.js"
import { buildDistricts, districtRoof } from "../pipeline/districts.mjs"
import { clearRing } from "../pipeline/models.mjs"
import { colourOf, materialOf, paintOf } from "../pipeline/paint.mjs"
import { inside } from "../pipeline/geo.mjs"

const read = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url)))
const manifest = read("data/manifest.json")
const project = (lat, lon) => [(lon - manifest.origin.lon) * manifest.projection.metresPerDegreeLon, -(lat - manifest.origin.lat) * manifest.projection.metresPerDegreeLat]

test("paint (colour, roof colour, material) survives a write and a read, and only where there is some", () => {
    const b = { pts: [[0, 0], [10, 0], [10, 8]], height: 12, base: 0, roof: "flat", use: "building", outline: "osm", heightFrom: "guessed", district: 1, osm: "w1" }
    const tile = { col: 0, row: 0, buildings: [b, { ...b, paint: { wall: 0xc2b280, roof: -1, material: 2 } }], roads: [], areas: [], poles: [] }
    const back = decodeTile(encodeTile(tile)).buildings
    assert.equal(back[0].paint, undefined)
    assert.deepEqual(back[1].paint, { wall: 0xc2b280, roof: -1, material: "stone" })
})

test("OSM colour and material tags are read, and anything odd is ignored", () => {
    assert.equal(colourOf("#C2B280"), 0xc2b280)
    assert.equal(colourOf("#fa0"), 0xffaa00)
    assert.equal(colourOf("Brown"), 0x8a6044)
    assert.equal(colourOf("rainbow"), -1)
    assert.equal(materialOf("sandstone"), 2)
    assert.equal(materialOf("clay"), 0)
    assert.equal(paintOf({ building: "yes" }), null)
    assert.deepEqual(paintOf({ "building:material": "brick", "roof:colour": "red" }), { wall: -1, roof: 0xb5503c, material: 1 })
})

test("a point takes the first district whose border holds it, else the nearest border within 300 m, else the rest", () => {
    const sq = (lat, lon, d) => [[lat, lon], [lat, lon + d], [lat - d, lon + d], [lat - d, lon]].map(([a, o]) => ({ lat: a, lon: o }))
    const els = [{ id: 1, geometry: sq(30.05, 31.23, 0.01) }, { id: 2, geometry: sq(30.05, 31.23, 0.01) }]
    const def = (id, border) => ({ id, border, sources: [] })
    const { districtAt } = buildDistricts([def("south", { source: "osm", ways: [1], north: 30.045 }), def("whole", { source: "osm", ways: [2] }), def("rest", { source: "none" })], els, project)
    assert.equal(districtAt(...project(30.047, 31.235)).id, "whole") // north of the cut: the first district does not reach it
    assert.equal(districtAt(...project(30.041, 31.235)).id, "south")
    assert.equal(districtAt(...project(30.0405, 31.2301)).id, "south") // inside
    assert.equal(districtAt(...project(30.0385, 31.235)).id, "south") // about 150 m outside, nearest border
    assert.equal(districtAt(...project(30.02, 31.235)).id, "rest")
    const hand = buildDistricts([def("drawn", { source: "hand", rings: [[[30.05, 31.23], [30.05, 31.24], [30.04, 31.24]]] })], [], project)
    assert.equal(hand.districtAt(...project(30.0485, 31.2385)).id, "drawn")
})

test("district roofs are only for small untagged buildings and follow the district's shares", () => {
    const d = { roofs: { flat: 0.5, hipped: 0.5 } }
    assert.equal(districtRoof(d, 5, 900, "building"), "flat")
    assert.equal(districtRoof(d, 5, 100, "worship"), "flat")
    const shapes = new Set(Array.from({ length: 200 }, (_, i) => districtRoof(d, i, 100, "building")))
    assert.deepEqual([...shapes].sort(), ["flat", "hipped"])
})

test("the manifest describes every district: its border source, its era, a palette and what it was read from", () => {
    assert.equal(manifest.format, "cairo-map/1.5")
    for (const d of manifest.districts) {
        assert.ok(["osm", "hand", "none"].includes(d.border.source), d.id)
        assert.ok(d.era && d.about && d.walls.length && /^#[0-9a-f]{6}$/.test(d.roof), d.id)
        if (d.border.source !== "none") assert.ok(d.sources.every(u => u.startsWith("https://en.wikipedia.org/wiki/")) && d.sources.length, `${d.id} cites its sources`)
    }
})

const tiles = manifest.tiles.map(t => decodeTile(fs.readFileSync(new URL(`../data/${t.file}`, import.meta.url))))
const all = tiles.flatMap(t => t.buildings)
const ring = b => Array.from({ length: b.pts.length / 2 }, (_, i) => [b.pts[i * 2], b.pts[i * 2 + 1]])
const centre = b => ring(b).reduce((a, [x, z]) => [a[0] + x / b.pts.length * 2, a[1] + z / b.pts.length * 2], [0, 0])

test("the real borders put known places in their districts", () => {
    const at = (lat, lon) => {
        const [x, z] = project(lat, lon)
        const near = all.filter(b => Math.hypot(centre(b)[0] - x, centre(b)[1] - z) < 60)
        const count = {}
        for (const b of near) count[manifest.districts[b.district].id] = (count[manifest.districts[b.district].id] ?? 0) + 1
        return Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0]
    }
    assert.equal(at(30.0472, 31.2349), "downtown") // Al Ismalia, by Talaat Harb
    assert.equal(at(30.0365, 31.2307), "garden-city")
    assert.equal(at(30.0617, 31.2200), "zamalek")
    assert.equal(at(30.0425, 31.2243), "gezira") // the Opera grounds
    assert.equal(at(30.0492, 31.2614), "islamic") // Khan El Khalili
    assert.equal(at(30.0287, 31.2599), "islamic") // the Citadel's foot
    assert.equal(at(30.0514, 31.2129), "dokki") // Agouza
})

test("the filler never fills a hand-built model's footprint", () => {
    const rings = read("corrections/models.json").models.map(m => clearRing(m, project)).filter(Boolean)
    assert.ok(rings.length >= 4)
    const bad = all.filter(b => b.outline === "filler" && rings.some(r => ring(b).some(([x, z]) => inside(r, x, z)) || inside(ring(b), ...r[0]) || inside(r, ...centre(b))))
    assert.deepEqual(bad.map(b => centre(b).map(Math.round)), [])
})
