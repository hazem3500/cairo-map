// The ground layer: Copernicus DEM GLO-30 (a surface model: rooftops and treetops included) smoothed down to the bare
// ground, with the Nile clamped to its water level. Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
// © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights
// reserved. Its own licence, not the ODbL: the result is written to its own file (data/ground.bin).
//
// How the surface becomes ground, in order:
//   1. The 30 m grid is resampled (bilinear) onto the map's own grid, CELL metres apart.
//   2. Every land node takes a low value (the LOW-th quantile) of the land nodes within REACH metres: streets and
//      open ground are the lowest things around, and buildings and trees only ever add height.
//   3. A Gaussian blur (SIGMA metres, land only) takes the steps out and keeps buildings sitting on a smooth surface.
//   4. The river (OSM's Nile polygons, plus half a cell of shore) is set to one water level, the median of the DEM's own flattened river, and
//      land is never lower than WATER_CLEARANCE above it.
//   5. Everything is moved so the ground at the origin (Tahrir Square, where building heights are measured from) is 0.
//   6. Plateaus from corrections/ground.json (the Citadel's spur): inside a ring the ground is one level, read from the
//      top of the smoothed ground inside it (the smoothing only wears a plateau down), and outside it blends back to
//      the smoothed ground over a skirt, so the scarp stays steep.

import fs from "node:fs"
import crypto from "node:crypto"
import path from "node:path"
import { Bit, Grid } from "./raster.mjs"

export const CELL = 15 // metres between ground nodes
export const REACH = 150 // metres: the window the low value is taken over (wide enough to reach the streets in a packed block)
export const LOW = 0.05 // the quantile taken: 0 would be the lowest cell, which is where the DEM has noise
export const SIGMA = 75 // metres: the blur
export const WATER_CLEARANCE = 0.4 // metres: land stays at least this far above the river

/** Reads the cached DEM crop and checks it against the lock. */
export function readDsm(root, lock) {
    const file = path.join(process.env.CAIRO_MAP_DEM_CACHE || path.join(root, ".cache", "dem"), lock.grid.file)
    if (!fs.existsSync(file)) {
        console.error(`missing ${file}: run npm run fetch first`)
        process.exit(1)
    }
    const bytes = fs.readFileSync(file)
    if (crypto.createHash("sha256").update(bytes).digest("hex") !== lock.grid.sha256) {
        console.error("The DEM grid is not the pinned data (checksum differs from pipeline/ground.lock.json)")
        process.exit(1)
    }
    const width = bytes.readUInt32LE(4), height = bytes.readUInt32LE(8)
    const values = new Float32Array(width * height)
    for (let i = 0; i < values.length; i++) values[i] = bytes.readFloatLE(32 + i * 4)
    return { width, height, step: bytes.readFloatLE(12), west: bytes.readDoubleLE(16), north: bytes.readDoubleLE(24), values }
}

/** Bilinear value of a lat/lon grid at a longitude and latitude (clamped to its edge). */
export function sampleDsm(dsm, lon, lat) {
    const fx = Math.min(dsm.width - 1.001, Math.max(0, (lon - dsm.west) / dsm.step)), fy = Math.min(dsm.height - 1.001, Math.max(0, (dsm.north - lat) / dsm.step))
    const i = Math.floor(fx), j = Math.floor(fy), tx = fx - i, ty = fy - j, k = j * dsm.width + i, v = dsm.values
    return (v[k] * (1 - tx) + v[k + 1] * tx) * (1 - ty) + (v[k + dsm.width] * (1 - tx) + v[k + dsm.width + 1] * tx) * ty
}

/** A low value of the land values around every land node: `surface` and `wet` are cols x rows arrays. */
export function lowValue(surface, wet, cols, rows, reach, q) {
    const out = new Float32Array(surface.length), around = []
    for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
            const k = j * cols + i
            if (wet[k]) continue
            around.length = 0
            for (let y = Math.max(0, j - reach); y <= Math.min(rows - 1, j + reach); y++)
                for (let x = Math.max(0, i - reach); x <= Math.min(cols - 1, i + reach); x++)
                    if (!wet[y * cols + x] && (x - i) ** 2 + (y - j) ** 2 <= reach * reach) around.push(surface[y * cols + x])
            around.sort((a, b) => a - b)
            out[k] = around[Math.floor(q * (around.length - 1))]
        }
    return out
}

/** Gaussian blur over land nodes only (water nodes neither contribute nor change), sigma in nodes. */
export function blurLand(values, wet, cols, rows, sigma) {
    const r = Math.ceil(sigma * 3), w = Array.from({ length: 2 * r + 1 }, (_, d) => Math.exp(-((d - r) ** 2) / (2 * sigma * sigma)))
    let src = values
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const out = new Float32Array(values.length)
        for (let j = 0; j < rows; j++)
            for (let i = 0; i < cols; i++) {
                const k = j * cols + i
                if (wet[k]) continue
                let sum = 0, weight = 0
                for (let d = -r; d <= r; d++) {
                    const x = i + d * dx, y = j + d * dy
                    if (x < 0 || y < 0 || x >= cols || y >= rows || wet[y * cols + x]) continue
                    sum += src[y * cols + x] * w[d + r]
                    weight += w[d + r]
                }
                out[k] = sum / weight
            }
        src = out
    }
    return src
}

/**
 * The ground under `rect`: { cols, rows, cell, x0, z0, waterLevel, bankLevel, heights, stats }.
 * `unproject(x, z)` gives [lat, lon]; `river` is a list of rings in map metres; `origin` is [x, z] of the zero point.
 */
export function buildGround(dsm, { rect, unproject, river, origin = [0, 0], cell = CELL, reach = REACH, low = LOW, sigma = SIGMA, plateaus = [] }) {
    const cols = Math.ceil((rect.x1 - rect.x0) / cell) + 1, rows = Math.ceil((rect.z1 - rect.z0) / cell) + 1
    // The river is laid on a 3 m grid and a node counts as river when any of the nine points within half a cell of it
    // is water, so the ground under the water reaches a little past the shore and the shoreline is the polygon's.
    const grid = new Grid(rect, 3)
    grid.fill(river, Bit.water)
    const isWet = (x, z) => [-cell / 2, 0, cell / 2].some(dx => [-cell / 2, 0, cell / 2].some(dz => grid.get(x + dx, z + dz) & Bit.water))
    const surface = new Float32Array(cols * rows), wet = new Uint8Array(cols * rows)
    for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
            const x = rect.x0 + i * cell, z = rect.z0 + j * cell, [lat, lon] = unproject(x, z)
            surface[j * cols + i] = sampleDsm(dsm, lon, lat)
            wet[j * cols + i] = isWet(x, z) ? 1 : 0
        }
    const wetValues = [...surface].filter((_, k) => wet[k]).sort((a, b) => a - b)
    const waterLevel = wetValues.length ? wetValues[wetValues.length >> 1] : -Infinity
    const ground = blurLand(lowValue(surface, wet, cols, rows, Math.round(reach / cell), low), wet, cols, rows, sigma / cell)
    const bank = []
    for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
            const k = j * cols + i
            if (wet[k]) ground[k] = waterLevel
            else {
                ground[k] = Math.max(ground[k], waterLevel + WATER_CLEARANCE)
                for (let d = 1; d <= 2; d++) if (wet[k - d] || wet[k + d] || wet[k - d * cols] || wet[k + d * cols]) { bank.push(ground[k]); break }
            }
        }
    bank.sort((a, b) => a - b)
    const bankLevel = bank.length ? bank[bank.length >> 1] : waterLevel
    // Zero is the ground at the origin.
    const oi = (origin[0] - rect.x0) / cell, oj = (origin[1] - rect.z0) / cell
    const [i, j] = [Math.floor(oi), Math.floor(oj)], [tx, tz] = [oi - i, oj - j], k = j * cols + i
    const zero = (ground[k] * (1 - tx) + ground[k + 1] * tx) * (1 - tz) + (ground[k + cols] * (1 - tx) + ground[k + cols + 1] * tx) * tz
    const heights = ground.map(v => v - zero)
    const laid = applyPlateaus(heights, { cols, rows, cell, x0: rect.x0, z0: rect.z0 }, plateaus)
    let min = Infinity, max = -Infinity
    for (const v of heights) [min, max] = [Math.min(min, v), Math.max(max, v)]
    const stats = { min, max, waterLevel: waterLevel - zero, bankLevel: bankLevel - zero, originAboveSea: zero, wetNodes: wet.reduce((a, b) => a + b, 0), cols, rows, plateaus: laid }
    return { cols, rows, cell, x0: rect.x0, z0: rect.z0, waterLevel: waterLevel - zero, bankLevel: bankLevel - zero, heights, stats }
}

const inRing = (ring, x, z) => {
    let inside = false
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, zi] = ring[i], [xj, zj] = ring[j]
        if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside
    }
    return inside
}
const distToRing = (ring, x, z) => {
    let best = Infinity
    for (let i = 0; i < ring.length; i++) {
        const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length]
        const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
        best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz))
    }
    return best
}

/**
 * Lays each plateau (`{ id, ring: [[x, z]...] in map metres, levelQuantile, skirt }`) into `heights` (cols x rows, metres).
 * Returns what it did, per plateau, for the build log.
 */
export function applyPlateaus(heights, { cols, rows, cell, x0, z0 }, plateaus) {
    return plateaus.map(p => {
        const [xs, zs] = [p.ring.map(q => q[0]), p.ring.map(q => q[1])]
        const [i0, i1] = [Math.max(0, Math.floor((Math.min(...xs) - p.skirt - x0) / cell)), Math.min(cols - 1, Math.ceil((Math.max(...xs) + p.skirt - x0) / cell))]
        const [j0, j1] = [Math.max(0, Math.floor((Math.min(...zs) - p.skirt - z0) / cell)), Math.min(rows - 1, Math.ceil((Math.max(...zs) + p.skirt - z0) / cell))]
        const near = []
        for (let j = j0; j <= j1; j++)
            for (let i = i0; i <= i1; i++) {
                const x = x0 + i * cell, z = z0 + j * cell, inside = inRing(p.ring, x, z), d = distToRing(p.ring, x, z)
                if (inside || d < p.skirt) near.push({ k: j * cols + i, x, z, out: inside ? -d : d })
            }
        const inside = near.filter(n => n.out <= 0).map(n => heights[n.k]).sort((a, b) => a - b)
        if (!inside.length) throw new Error(`plateau ${p.id} covers no ground node`)
        const level = inside[Math.floor((p.levelQuantile ?? 0.9) * (inside.length - 1))]
        let raised = 0, lowered = 0
        for (const n of near) {
            const t = n.out <= 0 ? 1 : 1 - n.out / p.skirt, w = t * t * (3 - 2 * t)
            const h = heights[n.k] + (level - heights[n.k]) * w
            raised = Math.max(raised, h - heights[n.k])
            lowered = Math.max(lowered, heights[n.k] - h)
            heights[n.k] = h
        }
        return { id: p.id, nodes: near.length, inside: inside.length, level, raised, lowered }
    })
}

/**
 * A piece of a ground grid as a ground of its own: the nodes that cover `rect` (map metres), on the same lattice, so where two
 * pieces overlap their nodes are the same numbers and the seam cannot show.
 */
export function sliceGround(g, rect) {
    const e = 1e-6, i0 = Math.max(0, Math.floor((rect.x0 - g.x0) / g.cell + e)), i1 = Math.min(g.cols - 1, Math.ceil((rect.x1 - g.x0) / g.cell - e))
    const j0 = Math.max(0, Math.floor((rect.z0 - g.z0) / g.cell + e)), j1 = Math.min(g.rows - 1, Math.ceil((rect.z1 - g.z0) / g.cell - e))
    const cols = i1 - i0 + 1, rows = j1 - j0 + 1, heights = new Float32Array(cols * rows)
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) heights[j * cols + i] = g.heights[(j0 + j) * g.cols + i0 + i]
    return { cols, rows, cell: g.cell, x0: g.x0 + i0 * g.cell, z0: g.z0 + j0 * g.cell, waterLevel: g.waterLevel, bankLevel: g.bankLevel, heights }
}
