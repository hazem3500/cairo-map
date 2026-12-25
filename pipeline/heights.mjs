// Real heights from Google Open Buildings 2.5D Temporal (the 2023 raster, pinned by pipeline/heights.lock.json) for the
// buildings whose height is only guessed. Open Buildings is © Google, ODbL 1.0 (one of its two offered licences; see
// data/LICENSE.md).
//
// A building's height is a high value of the raster inside its outline, never a value at the raster's 100 m cap, and
// only where the raster actually saw a building there. Heights from OSM and by hand always win; filler stays guessed.

import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { centroid, inside } from "./geo.mjs"

export const PERCENTILE = 0.5 // the median of the cells: against Cairo's mapped buildings it reads closest (docs/height-check.md)
export const PRESENCE_MIN = 0.5 // the raster's own building confidence; its values rank, they are not probabilities
export const HEIGHT_MIN = 2.5 // metres: below this the raster saw a wall-less patch, not a building
export const CAP = 100 // the raster stops at 100 m, and reads towers well below their height on the way to it
export const SATURATED = 90 // metres: a value this high is the cap's doing, so the building stays with OSM or by hand
export const MIN_CELLS = 3 // cells (2 m squares) inside an outline before it is read on its own

/** Reads the cached height grid and checks it against the lock. */
export function readGrid(root, lock) {
    const file = path.join(process.env.CAIRO_MAP_HEIGHTS_CACHE || path.join(root, ".cache", "heights"), lock.grid.file)
    if (!fs.existsSync(file)) {
        console.error(`missing ${file}: run npm run fetch first`)
        process.exit(1)
    }
    const bytes = fs.readFileSync(file)
    if (crypto.createHash("sha256").update(bytes).digest("hex") !== lock.grid.sha256) {
        console.error("The height grid is not the pinned data (checksum differs from pipeline/heights.lock.json)")
        process.exit(1)
    }
    const width = bytes.readUInt32LE(4), height = bytes.readUInt32LE(8), cell = bytes.readUInt32LE(12)
    const n = width * height
    return { width, height, cell, west: bytes.readDoubleLE(16), north: bytes.readDoubleLE(24), h: bytes.subarray(32, 32 + n), p: bytes.subarray(32 + n, 32 + 2 * n) }
}

/** Raster cells, as [height m, presence], whose centres lie inside a ring given in UTM metres. */
export function cellsInside(grid, ring) {
    const { width, height, cell, west, north } = grid
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
    for (const [x, y] of ring) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x)
        y0 = Math.min(y0, y); y1 = Math.max(y1, y)
    }
    const out = []
    for (let gy = Math.max(0, Math.floor((north - y1) / cell)); gy <= Math.min(height - 1, Math.floor((north - y0) / cell)); gy++)
        for (let gx = Math.max(0, Math.floor((x0 - west) / cell)); gx <= Math.min(width - 1, Math.floor((x1 - west) / cell)); gx++) {
            if (!inside(ring, west + (gx + 0.5) * cell, north - (gy + 0.5) * cell)) continue
            const k = gy * width + gx
            out.push([grid.h[k] / 2, grid.p[k] / 100])
        }
    return out
}

/** The four cells around a point: what a footprint too small to hold cells of its own is read from. */
export function cellsAround(grid, [x, y]) {
    const { width, height, cell, west, north } = grid
    const fx = (x - west) / cell - 0.5, fy = (north - y) / cell - 0.5
    const out = []
    for (const gy of [Math.floor(fy), Math.floor(fy) + 1]) for (const gx of [Math.floor(fx), Math.floor(fx) + 1])
        if (gx >= 0 && gx < width && gy >= 0 && gy < height) out.push([grid.h[gy * width + gx] / 2, grid.p[gy * width + gx] / 100])
    return out
}

export const quantile = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]

/** The raster's height for an outline in local metres (`toUtm` converts a point to UTM), or null when it saw no building there. */
export function rasterHeight(grid, ring, toUtm, q = PERCENTILE) {
    const utmRing = ring.map(([x, z]) => toUtm(x, z))
    let cells = cellsInside(grid, utmRing)
    const small = cells.length < MIN_CELLS
    if (small) cells = cellsAround(grid, toUtm(...centroid(ring)))
    const seen = cells.filter(([h, p]) => p >= PRESENCE_MIN && h >= HEIGHT_MIN).map(([h]) => h).sort((a, b) => a - b)
    if (!seen.length || (!small && seen.length < Math.min(MIN_CELLS, cells.length))) return null
    const value = quantile(seen, q)
    return { value, cells: cells.length, seen: seen.length, small, saturated: value >= SATURATED }
}

/** Gives every building whose height is only guessed the raster's height for its outline, where there is one. */
export function applyHeights(buildings, grid, toUtm) {
    const stat = { tried: 0, set: 0, noSignal: 0, saturated: 0 }
    for (const b of buildings) {
        if (b.heightFrom !== "guessed" || b.outline === "filler" || b.flags & 1) continue
        stat.tried++
        const r = rasterHeight(grid, b.pts, toUtm)
        if (!r) stat.noSignal++
        else if (r.saturated) stat.saturated++
        else {
            b.height = Math.max(HEIGHT_MIN, Math.round(r.value * 2) / 2)
            b.heightFrom = "open-buildings"
            stat.set++
        }
    }
    return stat
}
