#!/usr/bin/env node
// Builds the map in data/ from the pinned OpenStreetMap layers in .cache/osm (run pipeline/fetch.mjs first, or
// `npm run map` for both) and the hand corrections in corrections/.
//
// Map data © OpenStreetMap contributors, ODbL 1.0. The output is a derived database under the same licence.

import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { projection } from "./geo.mjs"
import { Bit, Grid } from "./raster.mjs"
import { loadCorrections } from "./corrections.mjs"
import { buildBuildings } from "./buildings.mjs"
import { buildAreas, buildRoads, buildWater } from "./network.mjs"
import { buildDistricts } from "./districts.mjs"
import { buildFiller } from "./fill.mjs"
import { buildOpenBuildings, readFootprints } from "./open-buildings.mjs"
import { buildLandmarks } from "./places.mjs"
import { updateReadme, writeData } from "./write.mjs"
import { writeGaps } from "./gaps.mjs"
import { gaps } from "./buildings.mjs"
import { applyHeights, readGrid } from "./heights.mjs"
import { utm } from "./utm.mjs"
import { checkHeights, writeHeightCheck } from "./height-check.mjs"
import { buildGround, readDsm, CELL } from "./ground.mjs"
import { buildEntrances, buildLamps, buildMarks, buildPois, buildTrees } from "./street.mjs"
import { buildFar, buildModels, clearRing } from "./models.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, "..")
const area = JSON.parse(fs.readFileSync(path.join(here, "area.json"), "utf8"))
const lock = JSON.parse(fs.readFileSync(path.join(here, "osm.lock.json"), "utf8"))
const cache = process.env.CAIRO_MAP_CACHE || path.join(root, ".cache", "osm")

// Exactly the pinned data, or nothing.
const osm = {}
for (const [name, { sha256 }] of Object.entries(lock.layers)) {
    const file = path.join(cache, `${name}.json`)
    if (!fs.existsSync(file)) {
        console.error(`missing ${path.relative(root, file)}: run npm run fetch first`)
        process.exit(1)
    }
    const bytes = fs.readFileSync(file)
    if (crypto.createHash("sha256").update(bytes).digest("hex") !== sha256) {
        console.error(`${name}.json is not the pinned data (checksum differs from pipeline/osm.lock.json)`)
        process.exit(1)
    }
    osm[name] = JSON.parse(bytes).elements
}

const { project, unproject, kx, kz } = projection(area.origin)
const [x0, z1] = project(area.bbox.south, area.bbox.west)
const [x1, z0] = project(area.bbox.north, area.bbox.east)
const rect = { x0: +x0.toFixed(1), z0: +z0.toFixed(1), x1: +x1.toFixed(1), z1: +z1.toFixed(1) }
// The parts (rectangles in map metres) are the real shape of the map; `rect` is the box that holds them all.
const rectOf = b => {
    const [x0, z1] = project(b.south, b.west), [x1, z0] = project(b.north, b.east)
    return { x0: +x0.toFixed(1), z0: +z0.toFixed(1), x1: +x1.toFixed(1), z1: +z1.toFixed(1) }
}
const parts = (area.parts ?? [{ id: "all", name: area.name, bbox: area.bbox }]).map(p => ({ id: p.id, name: p.name, ...rectOf(p.bbox), apron: { west: 0, east: 0, north: 0, south: 0, ...p.apron } }))
const corr = loadCorrections(path.join(root, "corrections"))

// Districts: real borders (pipeline/districts.mjs).
const { districts, districtAt, report: districtReport } = buildDistricts(corr.districts, osm.districts, project)

const ctx = { project, unproject, rect, corr, districtAt, grid: new Grid(rect, 2), gaps: { noMinaret: [], landmarks: [] } }
const { water, banks } = buildWater(osm, ctx)
const areas = buildAreas(osm, ctx)
const net = buildRoads(osm, ctx)
const bld = buildBuildings(osm, ctx)
const obLock = JSON.parse(fs.readFileSync(path.join(here, "open-buildings.lock.json"), "utf8"))
ctx.clear = corr.models.map(m => clearRing(m, project)).filter(Boolean)
const open = buildOpenBuildings(readFootprints(root, obLock), bld.buildings, net.roads, ctx)
console.log(`Open Buildings: ${open.stat.kept} footprints added of ${open.stat.read} (${open.stat.onOsm} on OSM buildings, ${open.stat.onWater} in water, ${open.stat.inPark} in parks, ${open.stat.slivers} slivers dropped, ${open.stat.cutBack} cut back from buildings or streets)`)
for (const ring of ctx.clear) ctx.grid.fill([ring], Bit.building) // nothing invented under a hand-built model
const filler = buildFiller(net.roads, ctx)
const places = buildLandmarks(osm, net.roads, ctx)

const real = [...bld.buildings, ...open.buildings]
// Street level: mapped lamps replace the invented rhythm along bridge decks, trees, places, entrances and marks come from OSM.
const lit = buildLamps(osm, ctx, net.roads, net.poles)
const planted = buildTrees(osm, ctx)
const pois = buildPois(osm, ctx)
const marks = buildMarks(osm, ctx, net.roads)
const entrances = buildEntrances(osm, ctx, real)
const poles = [...lit.poles, ...lit.lamps, ...planted.trees, ...bld.poles]
const count = (list, f) => list.reduce((m, x) => ((m[f(x)] = (m[f(x)] ?? 0) + 1), m), {})
const street = {
    trees: planted.trees.length, palms: planted.stat.palms, treeRows: planted.stat.rows, treesFromRows: planted.stat.inRows, lamps: lit.lamps.length, inventedLampsDropped: lit.dropped,
    pois: pois.length, poisByKind: count(pois, p => p.kind), entrances: entrances.length, entrancesOnBuildings: entrances.filter(e => e.building).length,
    marks: marks.length, marksByKind: count(marks, m => m.kind), streetsWithDetails: net.roads.filter(r => r.info).length,
    withWidth: net.roads.filter(r => r.info?.width).length, withLanes: net.roads.filter(r => r.info?.lanes).length, withSurface: net.roads.filter(r => r.info?.surface).length,
    withSidewalk: net.roads.filter(r => r.info?.sidewalk && r.info.sidewalk !== "no").length, oneWay: net.roads.filter(r => r.flags & 2).length, streets: net.roads.length,
}
console.log(`Street level: ${street.trees} trees (${street.palms} palms, ${street.treesFromRows} along ${street.treeRows} rows), ${street.lamps} lamps (${street.inventedLampsDropped} invented ones dropped), ${street.pois} places, ${street.entrances} entrances (${street.entrancesOnBuildings} on a building), ${street.marks} street marks, ${street.streetsWithDetails} streets with details`)
const grid = readGrid(root, JSON.parse(fs.readFileSync(path.join(here, "heights.lock.json"), "utf8")))
const toUtm = (x, z) => utm(...unproject(x, z))
const check = checkHeights(real, grid, { toUtm, districts })
const raised = applyHeights(real, grid, toUtm)
console.log(`Open Buildings heights: ${raised.set} of ${raised.tried} guessed heights read from the raster (${raised.noSignal} with no building seen, ${raised.saturated} at its cap)`)
const buildings = [...real, ...filler]
for (const d of districts) {
    const mine = buildings.filter(b => b.district === d.index)
    console.log(`District ${d.id}: ${d.border.source === "none" ? "no border (the rest)" : `border from ${d.border.source === "osm" ? `${d.parts.length} OSM polygons` : "a hand-drawn ring"}`}, ${mine.length} buildings (${mine.filter(b => b.outline === "filler").length} invented)`)
}
// One ground over every part and its apron, on the lattice of the first part, so each part's file is a piece of the same grid.
const reach = { x0: Math.min(...parts.map(p => p.x0 - p.apron.west)), z0: Math.min(...parts.map(p => p.z0 - p.apron.north)), x1: Math.max(...parts.map(p => p.x1 + p.apron.east)), z1: Math.max(...parts.map(p => p.z1 + p.apron.south)) }
const groundRect = { ...reach, x0: parts[0].x0 - CELL * Math.ceil((parts[0].x0 - reach.x0) / CELL), z0: parts[0].z0 - CELL * Math.ceil((parts[0].z0 - reach.z0) / CELL) }
const ground = buildGround(readDsm(root, JSON.parse(fs.readFileSync(path.join(here, "ground.lock.json"), "utf8"))), { rect: groundRect, unproject, river: water.filter(w => !w.osm).map(w => w.pts), origin: project(area.origin.lat, area.origin.lon), plateaus: corr.plateaus.map(p => ({ ...p, ring: p.ring.map(q => project(...q)) })) })
ground.waterLevel = Math.round(ground.waterLevel * 100) / 100
ground.bankLevel = Math.round(ground.bankLevel * 100) / 100
const gs = ground.stats
for (const p of gs.plateaus) console.log(`Plateau ${p.id}: level ${p.level.toFixed(1)} m above Tahrir over ${p.inside} nodes (${p.nodes} touched), raised by up to ${p.raised.toFixed(1)} m and lowered by up to ${p.lowered.toFixed(1)} m`)
console.log(`Ground: ${gs.min.toFixed(1)} to ${gs.max.toFixed(1)} m around Tahrir (${gs.originAboveSea.toFixed(1)} m above the geoid), the Nile at ${ground.waterLevel} m, its banks at ${ground.bankLevel} m`)

if (gaps.slips.length) console.warn(`  ${gaps.slips.length} OSM buildings have min_height at or above height; read as the part's own height (listed in docs/osm-gaps.md)`)
for (const id of corr.features.keys()) if (!corr.used.has(id)) console.warn(`  correction for ${id} matched nothing in this area`)
const models = buildModels(corr.models, { root, dir: path.join(root, "data"), project: (lat, lon) => project(lat, lon), groundData: ground })
const far = buildFar(corr.far, { root, dir: path.join(root, "data"), project: (lat, lon) => project(lat, lon), groundData: ground, floorY: corr.farGround.y })
const map = { buildings, roads: net.roads, areas, water, banks, poles, pois, marks, entrances, landmarks: places.landmarks }
writeHeightCheck(path.join(root, "docs", "height-check.md"), check, area.osmDate, real)
const { manifest, stats } = writeData(path.join(root, "data"), map, { street, area, rect, parts, kx, kz, districts, heightCheck: check.stats, ground, models, far, farGround: corr.farGround, version: JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version })
updateReadme(path.join(root, "README.md"), stats, area.osmDate)
writeGaps(path.join(root, "docs", "osm-gaps.md"), map, { ...ctx.gaps, ...gaps, districts, districtAt, date: area.osmDate })

const kb = manifest.tiles.reduce((a, t) => a + t.bytes, manifest.base.bytes) / 1024
console.log(`${stats.total} buildings: ${stats.realOutlines} real outlines, ${stats.realHeights} real heights, ${stats.invented} invented`)
console.log(`${net.roads.length} streets, ${areas.length} areas, ${water.length} water, ${poles.length} poles, ${places.landmarks.length} landmarks`)
console.log(`${manifest.tiles.length} tiles, ${kb.toFixed(0)} KB in data/`)
