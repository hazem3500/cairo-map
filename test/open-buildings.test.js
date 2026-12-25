import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"
import { subtractConvex, triangulate, ringArea } from "../pipeline/clip.mjs"
import { decodeTile } from "../loader/format.js"
import { inside } from "../pipeline/geo.mjs"

const square = (x, z, s) => [[x, z], [x + s, z], [x + s, z + s], [x, z + s]]

test("cutting a strip out of a footprint leaves the two sides", () => {
    const pieces = subtractConvex(square(0, 0, 10), square(4, -1, 2).map(([x, z]) => [x, z * 20])) // a 2 m wide street through it
    assert.equal(pieces.length, 2)
    assert.ok(Math.abs(pieces.reduce((a, p) => a + ringArea(p), 0) - 80) < 1e-6)
})

test("ear clipping covers a concave ring exactly", () => {
    const l = [[0, 0], [10, 0], [10, 4], [4, 4], [4, 10], [0, 10]]
    assert.ok(Math.abs(triangulate(l).reduce((a, t) => a + ringArea(t), 0) - ringArea(l)) < 1e-9)
})

test("ear clipping copes with a ring that has a spike touching itself", () => {
    const spiky = [[0, 0], [12, 0], [12, 6], [8, 6], [8, 3], [8, 6], [4, 6], [4, 4], [0, 4]]
    assert.ok(Math.abs(triangulate(spiky).reduce((a, t) => a + ringArea(t), 0) - ringArea(spiky)) < 1e-9)
})

// The map's own tiles: an Open Buildings footprint never stands on an OSM building or on a street.
const m = JSON.parse(fs.readFileSync(new URL("../data/manifest.json", import.meta.url)))
const tiles = m.tiles.map(t => decodeTile(fs.readFileSync(new URL(`../data/${t.file}`, import.meta.url))))
const ring = b => Array.from({ length: b.pts.length / 2 }, (_, i) => [b.pts[2 * i], b.pts[2 * i + 1]])
const segDist = (x, z, ax, az, bx, bz) => {
    const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1e-9)))
    return Math.hypot(x - ax - dx * t, z - az - dz * t)
}
const edgeDist = (r, x, z) => Math.min(...r.map((p, i) => segDist(x, z, p[0], p[1], r[(i + 1) % r.length][0], r[(i + 1) % r.length][1])))
/** Points inside a ring every two thirds of a metre or so. Tiles keep a quarter metre, so edges cut along
 *  an OSM wall or a street's kerb may read a few centimetres over it: the tests allow 0.3 m. */
const probes = r => {
    const xs = r.map(p => p[0]), zs = r.map(p => p[1]), out = []
    const step = 0.7
    for (let x = Math.min(...xs) + step / 2; x < Math.max(...xs); x += step)
        for (let z = Math.min(...zs) + step / 2; z < Math.max(...zs); z += step) if (inside(r, x, z)) out.push([x, z])
    return out
}
const TOL = 0.3

test("Open Buildings footprints are in the tiles and marked as such", () => {
    const ob = tiles.flatMap(t => t.buildings).filter(b => b.outline === "open-buildings")
    assert.ok(ob.length > 20000)
    assert.ok(ob.every(b => (b.heightFrom === "guessed" || b.heightFrom === "open-buildings") && b.osm === null))
    assert.equal(m.stats.outline["open-buildings"], ob.length)
})

test("no Open Buildings footprint overlaps an OSM building or sits on a street", () => {
    const all = tiles.flatMap(t => t.buildings)
    const osm = all.filter(b => (b.outline === "osm" || b.outline === "by-hand") && !(b.flags & 1)).map(b => ({ r: ring(b), box: null }))
    for (const o of osm) o.box = [Math.min(...o.r.map(p => p[0])), Math.min(...o.r.map(p => p[1])), Math.max(...o.r.map(p => p[0])), Math.max(...o.r.map(p => p[1]))]
    const hash = new Map()
    osm.forEach((o, i) => {
        for (let x = Math.floor(o.box[0] / 50); x <= Math.floor(o.box[2] / 50); x++)
            for (let z = Math.floor(o.box[1] / 50); z <= Math.floor(o.box[3] / 50); z++) hash.set(`${x}_${z}`, [...(hash.get(`${x}_${z}`) ?? []), i])
    })
    const roads = tiles.flatMap(t => t.roads).filter(r => !r.deck && r.cls !== "footway")
    const road = new Map()
    for (const r of roads) {
        const p = r.pts
        for (let i = 0; i + 3 < p.length; i += 2) {
            const k = `${Math.floor((p[i] + p[i + 2]) / 100)}_${Math.floor((p[i + 1] + p[i + 3]) / 100)}`
            road.set(k, [...(road.get(k) ?? []), [p[i], p[i + 1], p[i + 2], p[i + 3], r.half]])
        }
    }
    let checked = 0
    for (const b of all.filter(b => b.outline === "open-buildings")) {
        for (const [x, z] of probes(ring(b))) {
            for (const i of hash.get(`${Math.floor(x / 50)}_${Math.floor(z / 50)}`) ?? []) assert.ok(!inside(osm[i].r, x, z) || edgeDist(osm[i].r, x, z) < TOL, `an Open Buildings footprint at ${x.toFixed(1)}, ${z.toFixed(1)} overlaps an OSM building`)
            for (let kx = -1; kx <= 1; kx++)
                for (let kz = -1; kz <= 1; kz++)
                    for (const [ax, az, bx, bz, half] of road.get(`${Math.floor(x / 100) + kx}_${Math.floor(z / 100) + kz}`) ?? []) {
                        assert.ok(segDist(x, z, ax, az, bx, bz) > half - TOL, `an Open Buildings footprint at ${x.toFixed(1)}, ${z.toFixed(1)} sits on a street`)
                    }
        }
        checked++
    }
    assert.ok(checked > 20000)
})
