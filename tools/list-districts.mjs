#!/usr/bin/env node
// Lists the neighbourhood and island polygons of the pinned `districts` layer (id, kind, names, centre, and the districts.json
// district that already uses it), to choose which belong together. Usage: node tools/list-districts.mjs
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const cache = process.env.CAIRO_MAP_CACHE || path.join(root, ".cache", "osm")
const layer = JSON.parse(fs.readFileSync(path.join(cache, "districts.json"), "utf8")).elements
const defs = JSON.parse(fs.readFileSync(path.join(root, "corrections", "districts.json"), "utf8")).districts
const used = new Map()
for (const d of defs) for (const id of d.border.ways ?? []) used.set(id, d.id)
for (const e of layer.sort((a, b) => a.id - b.id)) {
    const g = (e.geometry ?? []).filter(Boolean)
    if (!g.length) continue
    const lat = g.reduce((a, p) => a + p.lat, 0) / g.length, lon = g.reduce((a, p) => a + p.lon, 0) / g.length
    const t = e.tags ?? {}
    console.log([e.id, e.type, t.place ?? (t.landuse && "landuse"), t["name:en"] ?? t.name ?? "", t["name:ar"] ?? "", lat.toFixed(4), lon.toFixed(4), used.get(e.id) ?? "-"].join("\t"))
}
