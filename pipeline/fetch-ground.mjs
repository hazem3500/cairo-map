#!/usr/bin/env node
// Fetches the Copernicus DEM GLO-30 heights over the area into $CAIRO_MAP_DEM_CACHE (default .cache/dem).
//
//   node pipeline/fetch-ground.mjs            fetch if missing, check against pipeline/ground.lock.json
//   node pipeline/fetch-ground.mjs --update   fetch again and rewrite the lock
//
// GLO-30 is a Digital Surface Model on a 1 arc-second grid (about 31 by 27 m here), one 1 x 1 degree Cloud Optimized
// GeoTIFF per square, from the public bucket of the AWS Open Data programme. Only the 1024 px block over area.bbox
// (and a margin for the smoothing to work with) is read, by range requests, and stored as 32-bit floats, metres above
// the EGM2008 geoid, pinned by checksum together with the size and ETag of the source file.
//
// Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided
// under COPERNICUS by the European Union and ESA; all rights reserved. Its own licence, not the ODbL: see data/LICENSE.md.

import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { COPERNICUS_DEM, openTiff, readTile } from "./geotiff.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, "..")
const area = JSON.parse(fs.readFileSync(path.join(here, "area.json"), "utf8"))
const cache = process.env.CAIRO_MAP_DEM_CACHE || path.join(root, ".cache", "dem")
const lockFile = path.join(here, "ground.lock.json")
const update = process.argv.includes("--update")

const BUCKET = "https://copernicus-dem-30m.s3.amazonaws.com"
const SQUARE = "Copernicus_DSM_COG_10_N30_00_E031_00_DEM" // 30 to 31 N, 31 to 32 E: covers the whole area
const URL_ = `${BUCKET}/${SQUARE}/${SQUARE}.tif`
const MARGIN = 0.012 // degrees (about 1.3 km) around the bbox, so the smoothing has data beyond the edge
const sha = buf => crypto.createHash("sha256").update(buf).digest("hex")
const file = path.join(cache, "dsm.bin")

async function head() {
    const res = await fetch(URL_, { method: "HEAD" })
    if (!res.ok) throw new Error(`${URL_} answered ${res.status}`)
    const h = n => res.headers.get(n)
    return { url: URL_.slice(BUCKET.length + 1), bytes: Number(h("content-length")), etag: h("etag"), modified: new Date(h("last-modified")).toISOString().slice(0, 10) }
}

async function build() {
    const tiff = await openTiff(URL_, COPERNICUS_DEM)
    const step = tiff.pixel
    // The file's pixels are points: pixel (i, j) sits at lon = originX + i * step, lat = originY - j * step.
    const i0 = Math.floor((area.bbox.west - MARGIN - tiff.originX) / step), i1 = Math.ceil((area.bbox.east + MARGIN - tiff.originX) / step)
    const j0 = Math.floor((tiff.originY - area.bbox.north - MARGIN) / step), j1 = Math.ceil((tiff.originY - area.bbox.south + MARGIN) / step)
    const width = i1 - i0 + 1, height = j1 - j0 + 1
    const values = new Float32Array(width * height)
    const T = tiff.tile
    for (let ty = Math.floor(j0 / T); ty <= Math.floor(j1 / T); ty++)
        for (let tx = Math.floor(i0 / T); tx <= Math.floor(i1 / T); tx++) {
            const block = await readTile(tiff, 0, tx, ty)
            for (let y = Math.max(j0, ty * T); y <= Math.min(j1, ty * T + T - 1); y++)
                for (let x = Math.max(i0, tx * T); x <= Math.min(i1, tx * T + T - 1); x++)
                    values[(y - j0) * width + (x - i0)] = block[(y - ty * T) * T + (x - tx * T)]
        }
    const head32 = Buffer.alloc(32)
    head32.write("CDM1", 0, "latin1")
    head32.writeUInt32LE(width, 4)
    head32.writeUInt32LE(height, 8)
    head32.writeFloatLE(step, 12)
    head32.writeDoubleLE(tiff.originX + i0 * step, 16)
    head32.writeDoubleLE(tiff.originY - j0 * step, 24)
    return { body: Buffer.concat([head32, Buffer.from(values.buffer)]), width, height, west: tiff.originX + i0 * step, north: tiff.originY - j0 * step, step }
}

const lock = !update && fs.existsSync(lockFile) ? JSON.parse(fs.readFileSync(lockFile, "utf8")) : null
fs.mkdirSync(cache, { recursive: true })
if (update || !fs.existsSync(file)) {
    const source = await head()
    if (lock && (source.etag !== lock.source.etag || source.bytes !== lock.source.bytes)) {
        console.error(`${source.url} is not the pinned file (size or ETag differs from pipeline/ground.lock.json); run with --update to re-pin.`)
        process.exit(1)
    }
    console.log("reading the Copernicus DEM over the area")
    const r = await build()
    fs.writeFileSync(file, r.body)
    const next = {
        dataset: "Copernicus DEM GLO-30 Public (COP-DEM_GLO-30-DGED, 2021 release), Digital Surface Model, metres above EGM2008",
        licence: "Copernicus WorldDEM-30 licence (free, open; credit and no-liability notice required): see data/LICENSE.md",
        fetched: new Date().toISOString().slice(0, 10),
        bbox: area.bbox,
        crs: "EPSG:4326, pixels are points",
        source,
        grid: { file: path.basename(file), step: r.step, width: r.width, height: r.height, west: r.west, north: r.north, format: "float32 metres, rows from the north", sha256: sha(r.body) },
    }
    if (update || !lock) fs.writeFileSync(lockFile, JSON.stringify(next, null, 2) + "\n")
    else if (lock.grid.sha256 !== next.grid.sha256) {
        console.error("The DEM grid differs from the lock.")
        process.exit(1)
    }
}
const want = JSON.parse(fs.readFileSync(lockFile, "utf8")).grid.sha256
if (sha(fs.readFileSync(file)) !== want) {
    console.error("The cached DEM grid is not the pinned data. Delete the cache and fetch again, or run with --update.")
    process.exit(1)
}
console.log(`DEM grid is in ${path.relative(root, file)} and matches the lock.`)
