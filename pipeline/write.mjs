// Cuts the features into square tiles and writes data/: tiles, base.bin (river, banks), ground.bin, manifest.json,
// stats.json, and the numbers block in the README.

import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { centroid } from "./geo.mjs"
import { encodeTile, FORMAT, OutlineSource, HeightSource } from "../loader/format.js"
import { encodeGround } from "../loader/ground.js"
import { sliceGround } from "./ground.mjs"
import { CREDIT, GROUND_NOTICE } from "../loader/ground.js"

const sha = bytes => crypto.createHash("sha256").update(bytes).digest("hex")

/** Splits a polyline into runs that each stay in one tile (by segment midpoint); runs share their joining point. */
function splitByTile(pts, keyOf) {
    const out = []
    let cur = null
    for (let i = 0; i + 1 < pts.length; i++) {
        const k = keyOf((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
        if (!cur || cur.k !== k) {
            cur = { k, pts: [pts[i]] }
            out.push(cur)
        }
        cur.pts.push(pts[i + 1])
    }
    return out
}

/** The tile square (col, row) touches one of the parts, which are rectangles in map metres. */
const touches = (parts, size, col, row) => parts.some(r => col * size < r.x1 && (col + 1) * size > r.x0 && row * size < r.z1 && (row + 1) * size > r.z0)

export function writeData(dir, map, meta) {
    const size = meta.area.tileSize
    // The map is the parts, not the box that holds them: anything in a tile that touches no part (a street running on into
    // the gap, say) is left out, and so is every count of it.
    const live = (x, z) => touches(meta.parts, size, Math.floor(x / size), Math.floor(z / size))
    map = {
        ...map,
        buildings: map.buildings.filter(b => live(...centroid(b.pts))),
        areas: map.areas.filter(a => a.line || live(...centroid(a.pts))),
        poles: map.poles.filter(p => live(p.x, p.z)),
        pois: (map.pois ?? []).filter(p => live(p.x, p.z)),
        marks: (map.marks ?? []).filter(m => live(m.x, m.z)),
        entrances: (map.entrances ?? []).filter(e => live(e.x, e.z)),
    }
    const keyOf = (x, z) => `${Math.floor(x / size)}_${Math.floor(z / size)}`
    const tiles = new Map()
    const tile = k => {
        if (!tiles.has(k)) {
            const [col, row] = k.split("_").map(Number)
            tiles.set(k, { col, row, buildings: [], roads: [], areas: [], poles: [], pois: [], entrances: [], marks: [] })
        }
        return tiles.get(k)
    }
    for (const b of map.buildings) tile(keyOf(...centroid(b.pts))).buildings.push(b)
    for (const a of map.areas) {
        if (a.line) for (const run of splitByTile(a.pts, keyOf)) { if (live(...run.pts[0])) tile(run.k).areas.push({ ...a, pts: run.pts }) }
        else tile(keyOf(...centroid(a.pts))).areas.push(a)
    }
    for (const r of map.roads) for (const run of splitByTile(r.pts, keyOf)) if (live(...run.pts[0])) tile(run.k).roads.push({ ...r, pts: run.pts })
    for (const p of map.poles) tile(keyOf(p.x, p.z)).poles.push(p)
    for (const p of map.pois ?? []) tile(keyOf(p.x, p.z)).pois.push(p)
    for (const m of map.marks ?? []) tile(keyOf(m.x, m.z)).marks.push(m)
    // An entrance lives in the tile of its building and names it by its place in that tile.
    for (const e of map.entrances ?? []) {
        if (!e.building) tile(keyOf(e.x, e.z)).entrances.push({ ...e, building: null })
        else {
            const t = tile(keyOf(...centroid(e.building.pts)))
            t.entrances.push({ ...e, building: t.buildings.indexOf(e.building) })
        }
    }

    fs.rmSync(path.join(dir, "tiles"), { recursive: true, force: true })
    fs.mkdirSync(path.join(dir, "tiles"), { recursive: true })
    const list = []
    for (const [k, t] of [...tiles].sort(([a], [b]) => (a < b ? -1 : 1))) {
        if (!touches(meta.parts, size, t.col, t.row)) continue // a run of street that starts in a part and ends outside it
        const bytes = encodeTile(t)
        fs.writeFileSync(path.join(dir, "tiles", `${k}.bin`), bytes)
        list.push({ id: k, col: t.col, row: t.row, file: `tiles/${k}.bin`, bytes: bytes.length, sha256: sha(bytes), buildings: t.buildings.length })
    }
    const base = encodeTile({ col: null, row: null, buildings: [], roads: [], areas: [...map.water, ...map.banks], poles: [] })
    fs.writeFileSync(path.join(dir, "base.bin"), base)
    // The ground: the first part's own grid in ground.bin (as before the map had a second part); every other part in a file of its
    // own, cut from the same grid with some desert beyond its outer edge, and loaded only when the camera comes near.
    const main = sliceGround(meta.ground, meta.parts[0])
    const ground = encodeGround({ ...main, heights: main.heights })
    fs.writeFileSync(path.join(dir, "ground.bin"), ground)
    for (const f of fs.readdirSync(dir)) if (/^ground-.*\.bin$/.test(f)) fs.rmSync(path.join(dir, f))
    const groundParts = meta.parts.slice(1).map(p => {
        const g = sliceGround(meta.ground, { x0: p.x0 - p.apron.west, z0: p.z0 - p.apron.north, x1: p.x1 + meta.ground.cell + p.apron.east, z1: p.z1 + p.apron.south })
        const bytes = encodeGround({ ...g, heights: g.heights })
        fs.writeFileSync(path.join(dir, `ground-${p.id}.bin`), bytes)
        return { id: p.id, file: `ground-${p.id}.bin`, bytes: bytes.length, sha256: sha(bytes), rect: { x0: g.x0, z0: g.z0, x1: g.x0 + (g.cols - 1) * g.cell, z1: g.z0 + (g.rows - 1) * g.cell } }
    })

    const gs = meta.ground.stats
    const stats = { ...countSources(map.buildings), street: meta.street, heightCheck: meta.heightCheck, ground: { min: +gs.min.toFixed(1), max: +gs.max.toFixed(1), waterLevel: meta.ground.waterLevel, bankLevel: meta.ground.bankLevel, cell: meta.ground.cell } }
    const manifest = {
        format: FORMAT,
        version: meta.version,
        name: meta.area.name,
        about: meta.area.about,
        credit: CREDIT,
        licence: { data: "ODbL-1.0", url: "https://www.openstreetmap.org/copyright", code: "MIT" },
        osmDate: meta.area.osmDate,
        origin: meta.area.origin,
        projection: { kind: "local-equirectangular", metresPerDegreeLon: +meta.kx.toFixed(3), metresPerDegreeLat: meta.kz, note: "x = (lon - origin.lon) * metresPerDegreeLon, z = -(lat - origin.lat) * metresPerDegreeLat" },
        bbox: meta.area.bbox,
        rect: meta.rect,
        tileSize: size,
        base: { file: "base.bin", bytes: base.length, sha256: sha(base) },
        ground: {
            file: "ground.bin", bytes: ground.length, sha256: sha(ground), cell: meta.ground.cell, source: "Copernicus DEM GLO-30, smoothed to bare ground",
            licence: "Copernicus WorldDEM-30 licence (not the ODbL): see LICENSE.md", notice: GROUND_NOTICE,
            rect: { x0: main.x0, z0: main.z0, x1: main.x0 + (main.cols - 1) * main.cell, z1: main.z0 + (main.rows - 1) * main.cell },
            parts: groundParts,
        },
        parts: meta.parts.map(({ id, name, x0, z0, x1, z1 }) => ({ id, name, rect: { x0, z0, x1, z1 } })),
        models: meta.models,
        far: meta.far,
        farGround: meta.farGround,
        tiles: list,
        districts: meta.districts.map(({ id, name, ar, style, height, era, about, walls, roof, material, sources, border }) => ({
            id, name, ar, style, height, era, about, walls, roof, material, border: { source: border.source, note: border.note ?? null }, sources: sources.map(s => s.url),
        })),
        landmarks: map.landmarks,
        stats,
    }
    fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(manifest, null, 1) + "\n")
    fs.writeFileSync(path.join(dir, "stats.json"), JSON.stringify(stats, null, 2) + "\n")
    return { manifest, stats }
}

export function countSources(buildings) {
    const outline = Object.fromEntries(OutlineSource.map(s => [s, 0]))
    const height = Object.fromEntries(HeightSource.map(s => [s, 0]))
    for (const b of buildings) {
        if (b.flags & 1) continue // parts of a building are counted with it
        outline[b.outline]++
        height[b.heightFrom]++
    }
    const total = Object.values(outline).reduce((a, b) => a + b, 0)
    const real = total - outline.filler
    const realHeight = total - height.guessed
    return { total, realOutlines: real, realHeights: realHeight, invented: outline.filler, outline, height }
}

const pct = (n, d) => `${((100 * n) / d).toFixed(1)}%`
export function updateReadme(file, stats, date) {
    if (!fs.existsSync(file)) return
    const s = stats, e = s.heightCheck.raster
    const block = [
        "<!-- stats:start (written by npm run build, don't edit by hand) -->",
        `| Of ${s.total.toLocaleString("en")} buildings | Count | Share |`,
        "| --- | ---: | ---: |",
        `| Real outlines (OpenStreetMap, Open Buildings or added by hand) | ${s.realOutlines.toLocaleString("en")} | ${pct(s.realOutlines, s.total)} |`,
        `| Real heights (mapped in OpenStreetMap, set by hand, or read from Open Buildings' height raster) | ${s.realHeights.toLocaleString("en")} | ${pct(s.realHeights, s.total)} |`,
        `| Invented (filler blocks along real streets) | ${s.invented.toLocaleString("en")} | ${pct(s.invented, s.total)} |`,
        "",
        `Of the real heights, ${(s.height["osm-height"] + s.height["osm-levels"] + s.height["by-hand"]).toLocaleString("en")} are mapped or set by hand and ${s.height["open-buildings"].toLocaleString("en")} are read from the raster. **Checked against ${e.n} Cairo buildings with a mapped height or floor count, the raster's heights are off by ${e.mae.toFixed(1)} m on average (median ${e.median.toFixed(1)} m, bias ${e.bias < 0 ? "−" : "+"}${Math.abs(e.bias).toFixed(1)} m); the district guess they replace was off by ${s.heightCheck.districtGuess.mae.toFixed(1)} m.** Those mapped buildings lean toward big landmarks and offices, so small houses may do worse: see [docs/height-check.md](docs/height-check.md).`,
        "",
        `OpenStreetMap as of ${date.slice(0, 10)}, Open Buildings v3 (outlines) and 2.5D Temporal 2023 (heights). Every building in the tiles says where its outline and its height came from.`,
        "",
        `**The ground** is the Copernicus DEM GLO-30 smoothed to bare ground on a ${s.ground.cell} m grid: from the Nile, ${Math.abs(s.ground.min).toFixed(1)} m below Tahrir Square (its banks ${(s.ground.bankLevel - s.ground.waterLevel).toFixed(1)} m above the water), to ${s.ground.max.toFixed(0)} m above it at the Muqattam edge of the map. See [docs/FORMAT.md](docs/FORMAT.md#the-ground).`,
        "",
        `**Street level** (format 1.4, from what OSM already tags): ${s.street.trees.toLocaleString("en")} trees (${s.street.treesFromRows} spaced along ${s.street.treeRows} mapped tree rows), ${s.street.lamps} street lamps, ${s.street.pois.toLocaleString("en")} places (${s.street.poisByKind.mosque} mosques, ${s.street.poisByKind.cafe} cafés, ${s.street.poisByKind.bakery} bakeries, ${s.street.poisByKind.pharmacy} pharmacies, ${s.street.poisByKind.koshary} koshary shops, ${s.street.poisByKind.shop} shops, ${s.street.poisByKind.metro} metro stations and ${s.street.poisByKind.metro_entrance} entrances), ${s.street.entrances} building entrances, ${s.street.marks} zebra crossings and speed bumps. Of ${s.street.streets.toLocaleString("en")} street pieces, ${s.street.withWidth} say their width, ${s.street.withLanes} their lanes, ${s.street.withSurface} their surface and ${s.street.withSidewalk} their sidewalks: the rest take the class default. What is missing is listed in [docs/osm-gaps.md](docs/osm-gaps.md#street-level).`,
        "<!-- stats:end -->",
    ].join("\n")
    const text = fs.readFileSync(file, "utf8")
    fs.writeFileSync(file, text.replace(/<!-- stats:start[\s\S]*?<!-- stats:end -->/, block))
}
