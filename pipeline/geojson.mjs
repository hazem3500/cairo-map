#!/usr/bin/env node
// Exports the built map in data/ as one GeoJSON file in longitude/latitude, for QGIS, geojson.io and other tools.
//   node pipeline/geojson.mjs [out/cairo-map.geojson]
// Map data © OpenStreetMap contributors, ODbL 1.0.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { decodeTile } from "../loader/format.js"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const out = process.argv[2] ?? path.join(root, "out", "cairo-map.geojson")
const data = path.join(root, "data")
const m = JSON.parse(fs.readFileSync(path.join(data, "manifest.json"), "utf8"))
const { origin, projection: pr } = m
const ll = (x, z) => [+(origin.lon + x / pr.metresPerDegreeLon).toFixed(7), +(origin.lat - z / pr.metresPerDegreeLat).toFixed(7)]
const line = pts => Array.from({ length: pts.length / 2 }, (_, i) => ll(pts[i * 2], pts[i * 2 + 1]))
const ring = pts => {
    const r = line(pts)
    return [...r, r[0]]
}
const features = []
const props = ({ pts, ...rest }) => Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== null && v !== undefined))
const add = t => {
    for (const b of t.buildings) features.push({ type: "Feature", properties: { layer: "building", ...props(b), district: m.districts[b.district]?.id }, geometry: { type: "Polygon", coordinates: [ring(b.pts)] } })
    for (const r of t.roads) features.push({ type: "Feature", properties: { layer: "road", ...props(r) }, geometry: { type: "LineString", coordinates: line(r.pts) } })
    for (const a of t.areas) features.push({ type: "Feature", properties: { layer: "area", ...props(a) }, geometry: a.line ? { type: "LineString", coordinates: line(a.pts) } : { type: "Polygon", coordinates: [ring(a.pts)] } })
    for (const p of t.poles) features.push({ type: "Feature", properties: { layer: "pole", kind: p.kind, base: p.y0, top: p.y1, radius: p.r }, geometry: { type: "Point", coordinates: ll(p.x, p.z) } })
}
add(decodeTile(fs.readFileSync(path.join(data, m.base.file))))
for (const t of m.tiles) add(decodeTile(fs.readFileSync(path.join(data, t.file))))
for (const l of m.landmarks) features.push({ type: "Feature", properties: { layer: "landmark", id: l.id, name: l.name, name_ar: l.ar, osm: l.osm }, geometry: { type: "Point", coordinates: [l.lon, l.lat] } })
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify({ type: "FeatureCollection", attribution: m.credit, license: "ODbL-1.0", features }))
console.log(`${features.length} features -> ${path.relative(root, out)}`)
