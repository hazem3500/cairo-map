#!/usr/bin/env node
// Downloads the Google Open Buildings v3 polygons for the area into $CAIRO_MAP_OB_CACHE (default .cache/open-buildings).
//
//   node pipeline/fetch-open-buildings.mjs            fetch if missing, check against pipeline/open-buildings.lock.json
//   node pipeline/fetch-open-buildings.mjs --update   fetch again and rewrite the lock
//
// The set is published as one gzipped CSV per S2 level-4 cell. The cell covering this area is streamed through gunzip
// and only the footprints inside a part of the area (area.parts) with confidence >= MIN_CONFIDENCE are kept (a few MB); the raw download is
// never stored. The lock records the source file's size and checksum and the checksum of what was kept.
//
// Open Buildings © Google, offered under CC BY 4.0 or ODbL 1.0; this map takes ODbL 1.0.

import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import zlib from "node:zlib"
import { Readable } from "node:stream"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, "..")
const area = JSON.parse(fs.readFileSync(path.join(here, "area.json"), "utf8"))
const cache = process.env.CAIRO_MAP_OB_CACHE || path.join(root, ".cache", "open-buildings")
const lockFile = path.join(here, "open-buildings.lock.json")
const update = process.argv.includes("--update")

const BASE = "https://storage.googleapis.com/open-buildings-data/v3/polygons_s2_level_4_gzip"
// The one S2 level-4 cell that holds the whole area (checked: all four corners of the box that holds every part fall in it).
const CELL = "145"
export const MIN_CONFIDENCE = 0.7
const url = `${BASE}/${CELL}_buildings.csv.gz`
const kept = path.join(cache, `${CELL}.filtered.jsonl`)
const sha = buf => crypto.createHash("sha256").update(buf).digest("hex")

const lock = !update && fs.existsSync(lockFile) ? JSON.parse(fs.readFileSync(lockFile, "utf8")) : null
fs.mkdirSync(cache, { recursive: true })

/** "POLYGON((lon lat, lon lat, ...))" to [[lon, lat], ...] without the repeated last point; null for anything else. */
function ringOfWkt(wkt) {
    const m = /^POLYGON\s*\(\((.*?)\)(?:,|\))/.exec(wkt)
    if (!m) return null
    const pts = m[1].split(",").map(p => p.trim().split(/\s+/).map(Number))
    if (pts.length > 1 && pts[0][0] === pts.at(-1)[0] && pts[0][1] === pts.at(-1)[1]) pts.pop()
    return pts.length >= 3 && pts.every(p => p.length === 2 && p.every(Number.isFinite)) ? pts : null
}

/** Splits CSV text lines; the geometry column is quoted but holds no newlines. */
function fields(line) {
    const out = []
    let i = 0
    while (i <= line.length) {
        if (line[i] === '"') {
            const j = line.indexOf('"', i + 1)
            out.push(line.slice(i + 1, j))
            i = j + 2
        } else {
            const j = line.indexOf(",", i)
            out.push(line.slice(i, j < 0 ? line.length : j))
            i = j < 0 ? line.length + 1 : j + 1
        }
    }
    return out
}

async function download() {
    const parts = (area.parts ?? [{ bbox: area.bbox }]).map(p => p.bbox)
    const inside = (lat, lon) => parts.some(b => lat >= b.south && lat <= b.north && lon >= b.west && lon <= b.east)
    const res = await fetch(url, { headers: { "user-agent": "cairo-map-pipeline/0.1 (+https://github.com/hazem3500/cairo-map)" } })
    if (!res.ok) throw new Error(`${url} answered ${res.status}`)
    const size = Number(res.headers.get("content-length"))
    const raw = crypto.createHash("sha256")
    let got = 0
    const source = Readable.fromWeb(res.body)
    source.on("data", c => {
        raw.update(c)
        got += c.length
    })
    const text = source.pipe(zlib.createGunzip()).setEncoding("utf8")
    const rows = []
    let head = null, tail = "", seen = 0, nextNote = 1e7
    const take = line => {
        if (!line) return
        const f = fields(line)
        if (!head) {
            head = Object.fromEntries(f.map((n, i) => [n, i]))
            for (const n of ["latitude", "longitude", "area_in_meters", "confidence", "geometry"]) if (!(n in head)) throw new Error(`column ${n} missing from ${url}`)
            return
        }
        seen++
        if (seen >= nextNote) {
            console.log(`  ${(seen / 1e6).toFixed(0)} M rows read, ${(got / 1e6).toFixed(0)} of ${(size / 1e6).toFixed(0)} MB`)
            nextNote += 1e7
        }
        const lat = Number(f[head.latitude]), lon = Number(f[head.longitude]), conf = Number(f[head.confidence])
        if (!(conf >= MIN_CONFIDENCE) || !inside(lat, lon)) return
        const ring = ringOfWkt(f[head.geometry])
        // keep the finished line, not the parsed ring: the area is big enough now for the arrays to fill the heap
        // The plus code is copied out of the line: a slice would keep the whole 64 KB chunk it came from alive for every kept row.
        const plus = Buffer.from(f[head.full_plus_code] ?? "").toString()
        if (ring) rows.push({ plus, a: ring[0][0], b: ring[0][1], line: JSON.stringify([conf, Number(f[head.area_in_meters]), plus, ring]) })
    }
    for await (const chunk of text) {
        const lines = (tail + chunk).split("\n")
        tail = lines.pop()
        for (const l of lines) take(l.replace(/\r$/, ""))
    }
    take(tail)
    if (got !== size) throw new Error(`download ended at ${got} of ${size} bytes`)
    // A fixed order, so the same source always gives the same bytes.
    rows.sort((a, b) => a.plus.localeCompare(b.plus) || a.a - b.a || a.b - b.b)
    const body = rows.map(r => r.line).join("\n") + "\n"
    return { body, source: { url, bytes: size, published: new Date(res.headers.get("last-modified")).toISOString().slice(0, 10), sha256: raw.digest("hex"), rows: seen }, kept: rows.length }
}

if (update || !fs.existsSync(kept)) {
    console.log(`streaming ${url}`)
    let r
    for (let attempt = 1; ; attempt++) {
        try {
            r = await download()
            break
        } catch (e) {
            if (attempt >= 3) throw e
            console.log(`  ${e.message}; trying again`)
        }
    }
    if (lock && !update && lock.source.sha256 !== r.source.sha256) {
        console.error("The source file is not the pinned one (checksum differs from pipeline/open-buildings.lock.json); run with --update to re-pin.")
        process.exit(1)
    }
    fs.writeFileSync(kept, r.body)
    const next = {
        dataset: "Google Open Buildings v3 (polygons)",
        licence: "ODbL-1.0 (offered as CC-BY-4.0 or ODbL-1.0; ODbL chosen)",
        fetched: new Date().toISOString().slice(0, 10),
        cell: CELL,
        bbox: area.bbox,
        parts: area.parts,
        minConfidence: MIN_CONFIDENCE,
        source: r.source,
        kept: { file: path.basename(kept), rows: r.kept, sha256: sha(fs.readFileSync(kept)) },
    }
    if (update || !lock) fs.writeFileSync(lockFile, JSON.stringify(next, null, 2) + "\n")
    else if (lock.kept.sha256 !== next.kept.sha256) {
        console.error("The filtered footprints differ from the lock.")
        process.exit(1)
    }
    console.log(`kept ${r.kept} of ${r.source.rows} footprints in the bbox at confidence >= ${MIN_CONFIDENCE}`)
}
const want = JSON.parse(fs.readFileSync(lockFile, "utf8")).kept.sha256
if (sha(fs.readFileSync(kept)) !== want) {
    console.error("Cached Open Buildings footprints are not the pinned data. Delete the cache and fetch again, or run with --update.")
    process.exit(1)
}
console.log(`Open Buildings footprints are in ${path.relative(root, kept)} and match the lock.`)
