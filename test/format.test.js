import assert from "node:assert/strict"
import test from "node:test"
import { decodeTile, encodeTile } from "../loader/format.js"
import { parseCsv } from "../pipeline/corrections.mjs"

test("a tile survives a write and a read", () => {
    const tile = {
        col: -1, row: 2,
        buildings: [{ pts: [[0, 0], [10.25, 0], [10.25, -8.5]], height: 23.4, base: 0, levels: 6, roof: "dome", use: "worship", outline: "osm", heightFrom: "osm-levels", district: 3, flags: 2, osm: "w1234567890", name: "Al-Azhar Mosque", nameAr: "الجامع الأزهر" }],
        roads: [{ pts: [[-500, 20], [-400, 21.5]], cls: "primary", half: 9.5, flags: 1, deck: 10.5, osm: "w42", name: "Qasr al-Nil Bridge", nameAr: null }],
        areas: [{ pts: [[0, 0], [5, 0], [5, 5]], type: "park", line: false, osm: "r7", name: null, nameAr: null }],
        poles: [{ kind: "minaret", x: 1.25, z: -2.5, y0: 0, y1: 42.3, r: 2.2 }],
    }
    const back = decodeTile(encodeTile(tile))
    const b = back.buildings[0]
    assert.equal(back.col, -1)
    assert.deepEqual([...b.pts], [0, 0, 10.25, 0, 10.25, -8.5])
    assert.equal(b.height, 23.4)
    assert.equal(b.roof, "dome")
    assert.equal(b.heightFrom, "osm-levels")
    assert.equal(b.osm, "w1234567890")
    assert.equal(b.nameAr, "الجامع الأزهر")
    assert.equal(back.roads[0].deck, 10.5)
    assert.equal(back.roads[0].nameAr, null)
    assert.equal(back.areas[0].osm, "r7")
    assert.deepEqual(back.poles[0], { kind: "minaret", x: 1.25, z: -2.5, y0: 0, y1: 42.3, r: 2.2 })
})

test("corrections CSV handles quotes and empty cells", () => {
    const rows = parseCsv('osm,height,note\nw1,30,"measured, by eye"\nw2,,"said ""tall"""\n')
    assert.deepEqual(rows, [{ osm: "w1", height: "30", note: "measured, by eye" }, { osm: "w2", height: "", note: 'said "tall"' }])
})

test("rings are written open even when the source closes them", () => {
    const ring = [[0, 0], [10, 0], [10, 10], [0.05, 0.02]]
    const tile = { col: 0, row: 0, buildings: [{ pts: ring, height: 10, base: 0, roof: "flat", use: "building", outline: "open-buildings", heightFrom: "guessed", district: 0, osm: null }], roads: [], areas: [{ pts: [[0, 0], [5, 0], [5, 5], [0, 0]], type: "park" }], poles: [] }
    const back = decodeTile(encodeTile(tile))
    assert.equal(back.buildings[0].pts.length, 6)
    assert.equal(back.areas[0].pts.length, 6)
})

test("street level (1.4): details, places, entrances and marks survive a write and a read", () => {
    const tile = {
        col: 0, row: 0,
        buildings: [{ pts: [[0, 0], [10, 0], [10, -8]], height: 12, base: 0, roof: "flat", use: "building", outline: "osm", heightFrom: "osm-levels", district: 0, osm: "w1" }],
        roads: [
            { pts: [[0, 10], [50, 10]], cls: "tertiary", half: 5, flags: 2, osm: "w2", info: { width: 11.5, lanes: 3, surface: "cobble", access: "pedestrian", sidewalk: "both", lit: true, sidewalkWay: false, crossing: false } },
            { pts: [[0, 20], [50, 20]], cls: "residential", half: 4, flags: 0, osm: "w3" },
        ],
        areas: [],
        poles: [{ kind: "palm", x: 3, z: 4, y0: 0, y1: 9, r: 0.2 }],
        pois: [{ kind: "koshary", x: 12.5, z: 7.25, sub: "fast_food", name: "Abou Tarek", nameAr: "أبو طارق", osm: "n9" }],
        entrances: [{ x: 5, z: 0, building: 0, kind: "main" }, { x: 30, z: 30, building: null, kind: "yes" }],
        marks: [{ x: 20, z: 10, kind: "bump", angle: Math.PI / 2 }],
    }
    const back = decodeTile(encodeTile(tile))
    assert.deepEqual(back.roads[0].info, { width: 11.5, lanes: 3, surface: "cobble", access: "pedestrian", sidewalk: "both", lit: true, sidewalkWay: false, crossing: false })
    assert.equal(back.roads[1].info, undefined)
    assert.equal(back.poles[0].kind, "palm")
    assert.deepEqual(back.pois[0], tile.pois[0])
    assert.equal(back.entrances.length, 2)
    assert.equal(back.entrances[1].building, null)
    assert.deepEqual(back.buildings[0].entrances, [back.entrances[0]])
    assert.equal(back.marks[0].kind, "bump")
    assert.ok(Math.abs(back.marks[0].angle - Math.PI / 2) < 0.01)
})

test("a tile written before 1.4 still reads, with empty street-level lists", () => {
    const back = decodeTile(encodeTile({ col: 0, row: 0, buildings: [], roads: [], areas: [], poles: [] }))
    assert.deepEqual([back.pois, back.entrances, back.marks], [[], [], []])
})
