#!/usr/bin/env node
// Lists the Open Buildings 2.5D Temporal GeoTIFFs of the 2023 Cairo folder that overlap the area (read from each file's
// 64 KB head, nothing more) so pipeline/fetch-heights.mjs knows which ones to read. Prints the url list to paste there.
//
//   node pipeline/find-height-tiles.mjs

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { openTiff } from "./geotiff.mjs"
import { utm } from "./utm.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const area = JSON.parse(fs.readFileSync(path.join(here, "area.json"), "utf8"))
const FOLDER = "geotiffs/14584_2023_06_30/"
const BUCKET = "https://storage.googleapis.com/open-buildings-temporal-data/v1"
const API = "https://storage.googleapis.com/storage/v1/b/open-buildings-temporal-data/o"

const { south, west, north, east } = area.bbox
const pts = []
for (const lat of [south, north]) for (const lon of [west, east]) pts.push(utm(lat, lon))
const w = { x0: Math.min(...pts.map(p => p[0])), x1: Math.max(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), y1: Math.max(...pts.map(p => p[1])) }
const names = []
for (let token = ""; ; ) {
    const res = await fetch(`${API}?prefix=v1/${FOLDER}&fields=items(name),nextPageToken${token ? `&pageToken=${token}` : ""}`)
    const j = await res.json()
    for (const i of j.items ?? []) names.push(i.name.slice(3))
    if (!j.nextPageToken) break
    token = j.nextPageToken
}
console.log(`${names.length} files in ${FOLDER}`)
const hits = []
for (const n of names) {
    const t = await openTiff(`${BUCKET}/${n}`)
    const x1 = t.originX + t.width * t.pixel, y0 = t.originY - t.height * t.pixel
    if (t.originX < w.x1 && x1 > w.x0 && y0 < w.y1 && t.originY > w.y0) hits.push(n)
}
console.log(JSON.stringify(hits.sort(), null, 1))
