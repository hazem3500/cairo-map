#!/usr/bin/env node
// Downloads the raw OpenStreetMap layers for the area into .cache/osm/, one JSON file per layer.
//
//   node pipeline/fetch.mjs            fetch what is missing, check everything against pipeline/osm.lock.json
//   node pipeline/fetch.mjs --update   fetch everything again and rewrite the lock (after changing area.osmDate)
//
// Only the elements are kept (not Overpass's run timestamp), so a fetch at the same date gives the same bytes and the
// lock's checksums prove the build used exactly the pinned data. Map data © OpenStreetMap contributors, ODbL 1.0.

import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { queries } from "./queries.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, "..")
const area = JSON.parse(fs.readFileSync(path.join(here, "area.json"), "utf8"))
const cache = process.env.CAIRO_MAP_CACHE || path.join(root, ".cache", "osm")
const lockFile = path.join(here, "osm.lock.json")
const update = process.argv.includes("--update")
const lock = !update && fs.existsSync(lockFile) ? JSON.parse(fs.readFileSync(lockFile, "utf8")) : { osmDate: area.osmDate, bbox: area.bbox, parts: area.parts, layers: {} }

if (lock.osmDate !== area.osmDate) {
    console.error(`area.json asks for ${area.osmDate} but the lock is for ${lock.osmDate}: run with --update`)
    process.exit(1)
}
fs.mkdirSync(cache, { recursive: true })
const sha = buf => crypto.createHash("sha256").update(buf).digest("hex")
const sleep = ms => new Promise(r => setTimeout(r, ms))

async function overpass(ql) {
    for (let attempt = 1; ; attempt++) {
        const res = await fetch(area.overpass, {
            method: "POST",
            headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "cairo-map-pipeline/0.1 (+https://github.com/hazem3500/cairo-map)" },
            body: new URLSearchParams({ data: ql }),
        })
        if (res.ok) return res.json()
        if (attempt >= 5 || ![429, 502, 503, 504].includes(res.status)) throw new Error(`Overpass answered ${res.status}: ${(await res.text()).slice(0, 300)}`)
        console.log(`  Overpass is busy (${res.status}), waiting ${attempt * 20} s`)
        await sleep(attempt * 20000)
    }
}

let bad = 0
for (const [name, ql] of Object.entries(queries(area))) {
    const file = path.join(cache, `${name}.json`)
    if (update || !fs.existsSync(file)) {
        process.stdout.write(`fetching ${name} ... `)
        const json = await overpass(ql)
        if (json.remark) console.warn(`\n  remark: ${json.remark}`)
        const elements = json.elements.sort((a, b) => (a.type < b.type ? -1 : a.type > b.type ? 1 : a.id - b.id))
        fs.writeFileSync(file, JSON.stringify({ elements }))
        console.log(`${elements.length} elements`)
        await sleep(2000)
    }
    const digest = sha(fs.readFileSync(file))
    const want = lock.layers[name]?.sha256
    if (update || !want) lock.layers[name] = { sha256: digest, query: ql }
    else if (want !== digest) {
        console.error(`${name}: checksum differs from the lock (${digest.slice(0, 12)} vs ${want.slice(0, 12)})`)
        bad++
    }
}
fs.writeFileSync(lockFile, JSON.stringify(lock, null, 2) + "\n")
if (bad) {
    console.error("The cached data is not the pinned data. Delete .cache/osm and fetch again, or run with --update.")
    process.exit(1)
}
console.log(`OSM layers at ${area.osmDate} are in .cache/osm and match the lock.`)
