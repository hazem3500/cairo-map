#!/usr/bin/env node
// Builds the height grid for the area from Google Open Buildings 2.5D Temporal (the 2023 raster) into
// $CAIRO_MAP_HEIGHTS_CACHE (default .cache/heights).
//
//   node pipeline/fetch-heights.mjs            fetch if missing, check against pipeline/heights.lock.json
//   node pipeline/fetch-heights.mjs --update   fetch again and rewrite the lock
//
// The rasters are 12.5 km GeoTIFF tiles at 0.5 m (1.3 to 1.5 GB each, UTM zone 36N, three bands: building_fractional_count,
// building_height, building_presence). Only the 512 px blocks over area.bbox are read, by HTTP range requests, from
// the two tiles that cover it, and every fourth pixel is kept: a 2 m grid (the data's own resolution is about 4 m).
// The grid is stored as bytes (height in half metres, presence in hundredths) and pinned by checksum, together with
// the generation, size and checksums of the two source files.
//
// Open Buildings 2.5D Temporal © Google, offered under CC BY 4.0 or ODbL 1.0; this map takes ODbL 1.0. It contains
// Copernicus Sentinel data (2016-2023) processed by the European Space Agency.

import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { openTiff, readTile } from "./geotiff.mjs"
import { utm } from "./utm.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, "..")
const area = JSON.parse(fs.readFileSync(path.join(here, "area.json"), "utf8"))
const cache = process.env.CAIRO_MAP_HEIGHTS_CACHE || path.join(root, ".cache", "heights")
const lockFile = path.join(here, "heights.lock.json")
const update = process.argv.includes("--update")

const BUCKET = "https://storage.googleapis.com/open-buildings-temporal-data/v1"
const YEAR = "2023_06_30"
// The six tiles of the 2023 raster (S2 cell 15, EPSG:32636, listed in manifests/15_EPSG_32636_2023_06_30.json) that
// cover the bbox (`node pipeline/find-height-tiles.mjs` lists them): three columns, 307412..319912, 319912..332412 and
// 332412..344912 east, by two rows, 3308968..3321468 and 3321468..3333968 north. Only the blocks inside the area are read.
const TILES = [
    "geotiffs/14584_2023_06_30/tile_j4OvIkwqrm8.tif",
    "geotiffs/14584_2023_06_30/tile_MBuNW8Pr9PQ.tif",
    "geotiffs/14584_2023_06_30/tile_03ZZZsijq48.tif",
    "geotiffs/14584_2023_06_30/tile_6FL8Lbra8o8.tif",
    "geotiffs/14584_2023_06_30/tile_7QuhONIiSY4.tif",
    "geotiffs/14584_2023_06_30/tile_ZEIX66sm0PA.tif",
]
const STEP = 4 // pixels per grid cell: 4 x 0.5 m = 2 m
const MARGIN = 30 // metres around the bbox
const CONCURRENCY = 8
const sha = buf => crypto.createHash("sha256").update(buf).digest("hex")
const file = path.join(cache, "heights.bin")

/** The rectangle in UTM metres that holds the bbox (its four corners and the middle of each side). */
function window() {
    const { south, west, north, east } = area.bbox
    const pts = []
    for (const lat of [south, (south + north) / 2, north]) for (const lon of [west, (west + east) / 2, east]) pts.push(utm(lat, lon))
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
    return { x0: Math.min(...xs) - MARGIN, x1: Math.max(...xs) + MARGIN, y0: Math.min(...ys) - MARGIN, y1: Math.max(...ys) + MARGIN }
}

async function head(url) {
    const res = await fetch(url, { method: "HEAD" })
    if (!res.ok) throw new Error(`${url} answered ${res.status}`)
    const h = n => res.headers.get(n)
    return { url: url.slice(BUCKET.length + 1), bytes: Number(h("content-length")), generation: h("x-goog-generation"), modified: new Date(h("last-modified")).toISOString().slice(0, 10), hash: h("x-goog-hash") }
}

async function build() {
    const w = window()
    const sources = []
    const tiffs = []
    for (const t of TILES) {
        sources.push(await head(`${BUCKET}/${t}`))
        tiffs.push(await openTiff(`${BUCKET}/${t}`))
    }
    // The grid: 2 m cells from the north-west corner, aligned with the files' 0.5 m pixels.
    const { originX, originY } = tiffs[0]
    const gx0 = originX + 2 * Math.floor((w.x0 - originX) / 2), gy0 = originY - 2 * Math.floor((originY - w.y1) / 2)
    const width = Math.ceil((w.x1 - gx0) / 2), height = Math.ceil((gy0 - w.y0) / 2)
    const heights = new Uint8Array(width * height), presence = new Uint8Array(width * height)
    const jobs = []
    for (const t of tiffs) {
        const size = t.tile * t.pixel
        for (let ty = 0; ty < t.down; ty++)
            for (let tx = 0; tx < t.across; tx++) {
                const [tx0, ty1] = [t.originX + tx * size, t.originY - ty * size]
                if (tx0 + size < gx0 || tx0 > gx0 + width * 2 || ty1 - size > gy0 || ty1 < gy0 - height * 2) continue
                jobs.push({ t, tx, ty, tx0, ty1 })
            }
    }
    console.log(`reading ${jobs.length} blocks of 2 bands`)
    let next = 0
    await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
        while (next < jobs.length) {
            const { t, tx, ty, tx0, ty1 } = jobs[next++]
            const [hh, pp] = [await readTile(t, 1, tx, ty), await readTile(t, 2, tx, ty)]
            for (let py = 0; py < t.tile; py += STEP)
                for (let px = 0; px < t.tile; px += STEP) {
                    // The cell the pixel at the middle of this 2 m square falls in.
                    const x = tx0 + (px + STEP / 2) * t.pixel, y = ty1 - (py + STEP / 2) * t.pixel
                    const gx = Math.floor((x - gx0) / 2), gy = Math.floor((gy0 - y) / 2)
                    if (gx < 0 || gx >= width || gy < 0 || gy >= height) continue
                    const i = (py + 2) * t.tile + px + 2, k = gy * width + gx
                    heights[k] = Math.min(255, Math.round(hh[i] * 2))
                    presence[k] = Math.round(pp[i] * 100)
                }
        }
    }))
    const head32 = Buffer.alloc(32)
    head32.write("OBH1", 0, "latin1")
    head32.writeUInt32LE(width, 4)
    head32.writeUInt32LE(height, 8)
    head32.writeUInt32LE(2, 12)
    head32.writeDoubleLE(gx0, 16)
    head32.writeDoubleLE(gy0, 24)
    return { body: Buffer.concat([head32, heights, presence]), sources, width, height, gx0, gy0 }
}

const lock = !update && fs.existsSync(lockFile) ? JSON.parse(fs.readFileSync(lockFile, "utf8")) : null
fs.mkdirSync(cache, { recursive: true })
if (update || !fs.existsSync(file)) {
    if (lock) for (const s of lock.sources) {
        const now = await head(`${BUCKET}/${s.url}`)
        if (now.generation !== s.generation || now.hash !== s.hash) {
            console.error(`${s.url} is not the pinned file (generation or checksum differs from pipeline/heights.lock.json); run with --update to re-pin.`)
            process.exit(1)
        }
    }
    console.log("reading the 2023 height raster over the area")
    const r = await build()
    fs.writeFileSync(file, r.body)
    const next = {
        dataset: "Google Open Buildings 2.5D Temporal v1 (2023 raster)",
        licence: "ODbL-1.0 (offered as CC-BY-4.0 or ODbL-1.0; ODbL chosen)",
        fetched: new Date().toISOString().slice(0, 10),
        imageryYear: 2023,
        bbox: area.bbox,
        crs: "EPSG:32636",
        sources: r.sources,
        grid: { file: path.basename(file), cell: 2, width: r.width, height: r.height, west: r.gx0, north: r.gy0, bands: "height in half metres, then presence in hundredths", sha256: sha(r.body) },
    }
    if (update || !lock) fs.writeFileSync(lockFile, JSON.stringify(next, null, 2) + "\n")
    else if (lock.grid.sha256 !== next.grid.sha256) {
        console.error("The height grid differs from the lock.")
        process.exit(1)
    }
}
const want = JSON.parse(fs.readFileSync(lockFile, "utf8")).grid.sha256
if (sha(fs.readFileSync(file)) !== want) {
    console.error("The cached height grid is not the pinned data. Delete the cache and fetch again, or run with --update.")
    process.exit(1)
}
console.log(`Height grid is in ${path.relative(root, file)} and matches the lock.`)
