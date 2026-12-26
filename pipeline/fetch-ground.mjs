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
// 1 degree squares, north one first: 30 to 31 N and 29 to 30 N, both 31 to 32 E. Together they cover the area and its margin.
const SQUARES = ["Copernicus_DSM_COG_10_N30_00_E031_00_DEM", "Copernicus_DSM_COG_10_N29_00_E031_00_DEM"]
const urlOf = sq => `${BUCKET}/${sq}/${sq}.tif`
const MARGIN = 0.05 // degrees (about 5.5 km) around the bbox: the smoothing needs data beyond the edge, and the Giza part carries 5 km of desert beyond its west and south edges
const sha = buf => crypto.createHash("sha256").update(buf).digest("hex")
const file = path.join(cache, "dsm.bin")

async function head(url) {
    const res = await fetch(url, { method: "HEAD" })
    if (!res.ok) throw new Error(`${url} answered ${res.status}`)
    const h = n => res.headers.get(n)
    return { url: url.slice(BUCKET.length + 1), bytes: Number(h("content-length")), etag: h("etag"), modified: new Date(h("last-modified")).toISOString().slice(0, 10) }
}

async function build() {
    const tiffs = []
    for (const sq of SQUARES) tiffs.push(await openTiff(urlOf(sq), COPERNICUS_DEM))
    const [first] = tiffs
    const step = first.pixel
    const i0 = Math.floor((area.bbox.west - MARGIN - first.originX) / step), i1 = Math.ceil((area.bbox.east + MARGIN - first.originX) / step)
    const j0 = Math.floor((first.originY - area.bbox.north - MARGIN) / step), j1 = Math.ceil((first.originY - area.bbox.south + MARGIN) / step)
    const width = i1 - i0 + 1, height = j1 - j0 + 1
    const values = new Float32Array(width * height)
    const T = first.tile
    for (const tiff of tiffs) {
        if (tiff.pixel !== step || tiff.tile !== T) throw new Error(`${tiff.url}: not on the same grid as the first square`)
        // where this square's first pixel lies on the first square's grid (a whole number of pixels, or the squares don't line up)
        const di = Math.round((tiff.originX - first.originX) / step), dj = Math.round((first.originY - tiff.originY) / step)
        if (Math.abs(di * step - (tiff.originX - first.originX)) > 1e-9 || Math.abs(dj * step - (first.originY - tiff.originY)) > 1e-9) throw new Error(`${tiff.url}: not aligned with the first square`)
        const [a0, a1, b0, b1] = [Math.max(i0, di), Math.min(i1, di + tiff.width - 1), Math.max(j0, dj), Math.min(j1, dj + tiff.height - 1)]
        if (a0 > a1 || b0 > b1) continue
        for (let ty = Math.floor((b0 - dj) / T); ty <= Math.floor((b1 - dj) / T); ty++)
            for (let tx = Math.floor((a0 - di) / T); tx <= Math.floor((a1 - di) / T); tx++) {
                const block = await readTile(tiff, 0, tx, ty)
                for (let y = Math.max(b0, dj + ty * T); y <= Math.min(b1, dj + ty * T + T - 1, dj + tiff.height - 1); y++)
                    for (let x = Math.max(a0, di + tx * T); x <= Math.min(a1, di + tx * T + T - 1, di + tiff.width - 1); x++)
                        values[(y - j0) * width + (x - i0)] = block[(y - dj - ty * T) * T + (x - di - tx * T)]
            }
    }
    const head32 = Buffer.alloc(32)
    head32.write("CDM1", 0, "latin1")
    head32.writeUInt32LE(width, 4)
    head32.writeUInt32LE(height, 8)
    head32.writeFloatLE(step, 12)
    head32.writeDoubleLE(first.originX + i0 * step, 16)
    head32.writeDoubleLE(first.originY - j0 * step, 24)
    return { body: Buffer.concat([head32, Buffer.from(values.buffer)]), width, height, west: first.originX + i0 * step, north: first.originY - j0 * step, step }
}

const lock = !update && fs.existsSync(lockFile) ? JSON.parse(fs.readFileSync(lockFile, "utf8")) : null
fs.mkdirSync(cache, { recursive: true })
if (update || !fs.existsSync(file)) {
    const sources = []
    for (const sq of SQUARES) sources.push(await head(urlOf(sq)))
    for (const source of sources) {
        const pinned = lock?.sources.find(s => s.url === source.url)
        if (lock && (!pinned || source.etag !== pinned.etag || source.bytes !== pinned.bytes)) {
            console.error(`${source.url} is not the pinned file (size or ETag differs from pipeline/ground.lock.json); run with --update to re-pin.`)
            process.exit(1)
        }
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
        sources,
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
