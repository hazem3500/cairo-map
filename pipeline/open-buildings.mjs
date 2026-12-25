// Footprints from Google Open Buildings v3 (pinned by pipeline/open-buildings.lock.json) wherever OpenStreetMap has no
// building. OSM wins: an Open Buildings polygon is dropped when more than a fifth of it lies on an OSM building or its
// centre does, and what remains is cut back from every OSM building and street so nothing overlaps or sits on a road.
// Their heights start as the district guess; pipeline/heights.mjs replaces it where the height raster saw the building.
//
// Open Buildings © Google, ODbL 1.0 (one of its two offered licences; see data/LICENSE.md).

import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { area, inside, simplifyRing } from "./geo.mjs"
import { guessHeight } from "./buildings.mjs"
import { districtRoof } from "./districts.mjs"
import { Bit } from "./raster.mjs"
import { areaCentroid, bounds, halfPlanes, clipHalfPlane, perimeter, ringArea, subtractConvex, triangulate } from "./clip.mjs"

const KERB = 0.6 // metres kept clear beside a street's drawn width
const MIN_AREA = 12 // m², the same floor as OSM outlines
const MIN_CUT = 25 // m²: a scrap left when a street or neighbour took the rest
const MIN_THICKNESS = 1.3 // m: 2 * area / perimeter below this is a sliver
const MAX_OVERLAP = 0.2
const CELL = 40

class Index {
    constructor() {
        this.cells = new Map()
    }
    add(item, [x0, z0, x1, z1]) {
        for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++)
            for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) {
                const k = `${i}_${j}`
                if (!this.cells.has(k)) this.cells.set(k, [])
                this.cells.get(k).push(item)
            }
    }
    near([x0, z0, x1, z1]) {
        const out = new Set()
        for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++)
            for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) for (const it of this.cells.get(`${i}_${j}`) ?? []) out.add(it)
        return [...out]
    }
}
const grow = (b, m) => [b[0] - m, b[1] - m, b[2] + m, b[3] + m]
const touches = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1]

/** The rectangle a street segment takes up: its drawn width plus a kerb, a little long at both ends. */
function strip([ax, az], [bx, bz], half) {
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1
    const ux = dx / l, uz = dz / l, nx = -uz * half, nz = ux * half, e = half * 0.5
    const [sx, sz, tx, tz] = [ax - ux * e, az - uz * e, bx + ux * e, bz + uz * e]
    return [[sx + nx, sz + nz], [tx + nx, tz + nz], [tx - nx, tz - nz], [sx - nx, sz - nz]]
}

/** Reads the kept footprints and checks them against the lock. */
export function readFootprints(root, lock) {
    const file = path.join(process.env.CAIRO_MAP_OB_CACHE || path.join(root, ".cache", "open-buildings"), lock.kept.file)
    if (!fs.existsSync(file)) {
        console.error(`missing ${file}: run npm run fetch first`)
        process.exit(1)
    }
    const bytes = fs.readFileSync(file)
    if (crypto.createHash("sha256").update(bytes).digest("hex") !== lock.kept.sha256) {
        console.error("The Open Buildings footprints are not the pinned data (checksum differs from pipeline/open-buildings.lock.json)")
        process.exit(1)
    }
    return bytes.toString("utf8").split("\n").filter(Boolean).map(l => JSON.parse(l))
}

export function buildOpenBuildings(rows, osmBuildings, roads, ctx) {
    const { project, districtAt, grid } = ctx
    const osm = new Index()
    for (const b of osmBuildings) {
        if (b.flags & 1) continue
        const item = { pts: b.pts, box: bounds(b.pts), tris: null }
        osm.add(item, item.box)
    }
    const streets = new Index()
    for (const r of roads) {
        if (r.deck || r.cls === "footway") continue
        for (let i = 0; i + 1 < r.pts.length; i++) {
            const ring = strip(r.pts[i], r.pts[i + 1], r.half + KERB)
            const item = { ring, planes: halfPlanes(ring), box: bounds(ring) }
            streets.add(item, item.box)
        }
    }
    const stat = { read: rows.length, onOsm: 0, onWater: 0, inPark: 0, slivers: 0, cutBack: 0, kept: 0 }
    const out = []
    rows.forEach(([, , , lonlat], n) => {
        const ring0 = lonlat.map(([lon, lat]) => project(lat, lon))
        const ring = ring0.length > 4 ? simplifyRing(ring0, 0.3) : ring0
        const a0 = ringArea(ring)
        if (ring.length < 3 || a0 < MIN_AREA) return void stat.slivers++
        const box = bounds(ring)
        const [cx, cz] = areaCentroid(ring)
        if (grid.get(cx, cz) & Bit.water) return void stat.onWater++
        // Parks, gardens and squares hold kiosks and shelters, not the blocks a district guess would raise there.
        if (grid.get(cx, cz) & Bit.open) return void stat.inPark++
        if (ctx.clear?.some(r => inside(r, cx, cz))) return void stat.onOsm++ // under a hand-built model
        const others = osm.near(box).filter(o => touches(o.box, box))
        if (others.some(o => inside(o.pts, cx, cz))) return void stat.onOsm++
        // Share of the footprint lying on OSM buildings, by sampling it every metre or so.
        let total = 0, covered = 0
        const step = Math.min(1.5, Math.max(0.4, Math.sqrt(a0) / 10))
        for (let x = box[0] + step / 2; x < box[2]; x += step)
            for (let z = box[1] + step / 2; z < box[3]; z += step) {
                if (!inside(ring, x, z)) continue
                total++
                if (others.some(o => o.box[0] <= x && x <= o.box[2] && o.box[1] <= z && z <= o.box[3] && inside(o.pts, x, z))) covered++
            }
        if (total && covered / total > MAX_OVERLAP) return void stat.onOsm++

        let pieces = [ring]
        const cut = convex => {
            const next = []
            for (const p of pieces) {
                if (!touches(bounds(p), bounds(convex))) next.push(p)
                else {
                    let hit = p
                    for (const [a, b, c] of halfPlanes(convex)) if (hit.length >= 3) hit = clipHalfPlane(hit, a, b, c)
                    if (hit.length < 3 || ringArea(hit) < 0.01) next.push(p)
                    else next.push(...subtractConvex(p, convex))
                }
            }
            pieces = next
        }
        for (const o of others) {
            o.tris ??= triangulate(o.pts)
            for (const t of o.tris) cut(t)
        }
        for (const s of streets.near(box).filter(s => touches(s.box, box))) cut(s.ring)
        if (pieces.length !== 1 || ringArea(pieces[0]) < a0 - 0.05) stat.cutBack++
        pieces.forEach((p0, k) => {
            const p = p0.length > 4 ? simplifyRing(p0, 0.25) : p0
            const a = ringArea(p)
            if (p.length < 3 || a < MIN_AREA || (2 * a) / perimeter(p) < MIN_THICKNESS || (a < MIN_CUT && a < a0 * 0.9)) return void stat.slivers++
            const d = districtAt(...areaCentroid(p))
            out.push({ pts: p, height: guessHeight({}, "building", d, a, n * 8 + k + 1), base: 0, levels: 0, roof: districtRoof(d, n * 8 + k + 1, a, "building"), use: "building", outline: "open-buildings", heightFrom: "guessed", district: d.index, flags: 0, osm: null, name: null, nameAr: null })
            grid.fill([p], Bit.building)
            stat.kept++
        })
    })
    return { buildings: out, stat }
}
