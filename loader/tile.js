// Layers are a few centimetres to decimetres apart so they don't flicker; use a renderer with
// logarithmicDepthBuffer when the camera sees kilometres. Builds the three.js objects for one decoded tile or the base layer, with a default warm-afternoon palette.

import * as THREE from "three"
import { PoiKind as PoiKinds } from "./format.js"
import { Mesher, footprintArea } from "./mesh.js"
import { Surface, surfaceMaterial } from "./surface.js"
import { FacadeStyle, facadeMaterial, facadeStyle, floorsOf } from "./facade.js"
import { doors, laneMarks, metroSigns, pins, roadColour, sidewalks, streetMarks, trees } from "./street.js"

const rgb = hex => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255]

export const defaultPalette = {
    style: {
        khedivial: 0xe6d3b1, brick: 0xb9704f, plaster: 0xd8b98c, modern: 0xa9b4b8, villa: 0xefe5d2,
        stone: 0xd9c29a, deco: 0xe8cfb8, museum: 0xc96f4a,
    },
    /** What OSM says a building is made of (building:material), when it says. */
    material: { brick: 0xb9704f, stone: 0xd9c29a, concrete: 0xb4b3aa, plaster: 0xe0cfae, glass: 0x9db2b8, wood: 0x9a7650, metal: 0x9a9fa3 },
    /** Colours for colourByDistrict: one per district, in manifest order. */
    district: [0xe6a23c, 0x6fb06a, 0x4f9fb8, 0xd05a5a, 0x9a7fd0, 0xd0a05a, 0x5a7fd0, 0xb85a9a, 0x8aa84a, 0x4aa89a, 0xa8794a, 0x888888],
    use: { worship: 0xeadbc0, historic: 0xd3b98d, museum: 0xc96f4a, tower: 0x9fb0b8 },
    roof: 0xc9b597,
    dome: 0xb7a27f,
    road: { motorway: 0x5a5753, trunk: 0x5f5b56, primary: 0x67625c, secondary: 0x6c6760, footway: 0x9a8c78, rail: 0x6e6155, other: 0x74706a },
    deck: 0x8f8679,
    area: { grass: 0x9aa86a, park: 0x7f9a55, pitch: 0x8fa45f, cemetery: 0xb4a585, rail: 0x8d7e6c, wood: 0x6f8a4b, square: 0xcab79a, water: 0x3f7f8f, hill: 0xc6a77a, bank: 0x8d7f63 },
    pole: { minaret: 0xefe3cc, lamp: 0x4a4744, pier: 0x9b8f80, tower: 0xd9cdb5, mast: 0x777777, tree: 0x5e7a3c },
    /** Street level (1.4): what OSM says a street is made of, its sidewalks, zebra stripes, speed bumps, doors, metro signs and the pins for places. */
    surface: { cobble: 0x8e8579, paving: 0xa89d8a, unpaved: 0xb5a07c, concrete: 0x8b8883, wood: 0x8d7455 },
    sidewalk: 0xb8ad9b, kerb: 0xc9c2b4, stripe: 0xe9e4d8, bump: 0xd9aa28, metro: 0xcc2f2a,
    door: { main: 0x4a3a2c, other: 0x5a4a3a },
    poi: { shop: 0xd9822b, cafe: 0x8a5a3a, restaurant: 0xc9483a, fast_food: 0xe0a33a, koshary: 0xb83a52, bakery: 0xd8b25a, pharmacy: 0x3aa86a, bank: 0x3a6fb0, market: 0x7aa83a, health: 0x2a9fb0, mosque: 0x2e8a6a, church: 0x7a5ab0, kiosk: 0xc07a3a, fuel: 0x777777, education: 0x5a7ad0, civic: 0x6a6a8a, culture: 0xb05a9a, other: 0x888888 },
    ground: 0xd2bf9c,
    slope: 0xb9a37c, // the ground where it is steep (Muqattam), blended in by slope
    /** Colours when showing where heights came from. */
    source: { real: 0x5ba870, guessed: 0xe0a33a, filler: 0xd2553f },
}

const vary = (col, t, amount = 0.08) => col.map(v => Math.min(1, v * (1 - amount + 2 * amount * t)))
/**
 * A colour OSM tags on a wall or roof, taken through the same palette and weathering as everything else: sun and dust fade
 * it toward grey, it is nudged toward the district's sand, and it is a little darker than the paint on the tin. Without it
 * a tag such as roof:colour=#f69b3c draws a glowing orange block among sandstone.
 */
const weathered = (col, sand) => {
    const lum = 0.3 * col[0] + 0.59 * col[1] + 0.11 * col[2]
    return col.map((v, i) => Math.min(1, (lum + (v - lum) * 0.55) * 0.75 * 0.9 + sand[i] * 0.25 * 0.9))
}
const hash = n => {
    let x = (n | 0) ^ 0x9e3779b9
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b)
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35)
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

function roofSteps(shape, rise) {
    switch (shape) {
        case "pyramidal": return [[0, rise]]
        case "hipped": case "gabled": return [[0.35, rise * 0.9], [0, rise]]
        case "dome": case "round": return [0.38, 0.71, 0.92, 1].map(f => [Math.cos(Math.asin(f)), rise * f]).concat([[0, rise]])
        case "onion": return [[1.12, rise * 0.18], [1.08, rise * 0.4], [0.75, rise * 0.65], [0.3, rise * 0.85], [0, rise]]
        default: return null
    }
}

/**
 * `shops(building)`: a function (a, b) -> 0, or 1 + the kind of the place (shop, café, bank, ...) whose nearest wall is the one from a to b.
 * A place counts for the wall nearest to it within 8 m; most are mapped as a point just inside the shop's front.
 */
function shopIndex(pois) {
    const shop = new Set(["shop", "cafe", "restaurant", "fast_food", "koshary", "bakery", "pharmacy", "bank", "market", "kiosk"])
    const list = (pois ?? []).filter(p => shop.has(p.kind))
    const cell = 24, grid = new Map()
    for (const p of list) {
        const k = `${Math.floor(p.x / cell)},${Math.floor(p.z / cell)}`
        if (!grid.has(k)) grid.set(k, [])
        grid.get(k).push(p)
    }
    const key = (a, b) => (a.x < b.x || (a.x === b.x && a.y < b.y) ? `${a.x},${a.y},${b.x},${b.y}` : `${b.x},${b.y},${a.x},${a.y}`)
    return b => {
        if (!list.length) return () => 0
        const n = b.pts.length / 2, p = b.pts, found = new Map()
        let [x0, z0, x1, z1] = [Infinity, Infinity, -Infinity, -Infinity]
        for (let i = 0; i < n; i++) [x0, z0, x1, z1] = [Math.min(x0, p[i * 2]), Math.min(z0, p[i * 2 + 1]), Math.max(x1, p[i * 2]), Math.max(z1, p[i * 2 + 1])]
        for (let gx = Math.floor((x0 - 8) / cell); gx <= Math.floor((x1 + 8) / cell); gx++)
            for (let gz = Math.floor((z0 - 8) / cell); gz <= Math.floor((z1 + 8) / cell); gz++)
                for (const q of grid.get(`${gx},${gz}`) ?? []) {
                    let best = null, bestD = 8
                    for (let i = 0; i < n; i++) {
                        const j = (i + 1) % n, ax = p[i * 2], az = p[i * 2 + 1], dx = p[j * 2] - ax, dz = p[j * 2 + 1] - az, l2 = dx * dx + dz * dz || 1e-9
                        const t = Math.max(0, Math.min(1, ((q.x - ax) * dx + (q.z - az) * dz) / l2)), d = Math.hypot(q.x - (ax + dx * t), q.z - (az + dz * t))
                        if (d < bestD && l2 > 12) [best, bestD] = [[i, j], d]
                    }
                    if (best) found.set(key({ x: p[best[0] * 2], y: p[best[0] * 2 + 1] }, { x: p[best[1] * 2], y: p[best[1] * 2 + 1] }), 1 + PoiKinds.indexOf(q.kind))
                }
        return found.size ? (a, c) => found.get(key(a, c)) ?? 0 : () => 0
    }
}

const hexOf = s => parseInt(String(s).slice(1), 16)
/** A district's character from the manifest (1.3): its wall palette and roof colour, as numbers. */
const characters = new WeakMap()
function characterOf(manifest) {
    if (!characters.has(manifest)) characters.set(manifest, manifest.districts.map(d => ({ walls: (d.walls ?? []).map(hexOf), roof: d.roof ? hexOf(d.roof) : null })))
    return characters.get(manifest)
}

/**
 * @param tile decoded tile (see format.js)
 * @param manifest the map's manifest (for district styles)
 * @param opts { palette, showFiller, colourBySource, colourByDistrict, showPois, ground } where `ground` is a Ground (see ground.js); without
 *   one everything stands on the flat plane, as in format 1.0
 */
export function buildTile(tile, manifest, opts = {}) {
    const pal = opts.palette ? { ...defaultPalette, ...opts.palette } : defaultPalette
    const G = opts.ground ?? null
    const onGround = G ? (x, z) => G.sample(x, z) : null
    const onDeck = G ? (x, z) => G.deck(x, z) : null
    const group = new THREE.Group()
    group.name = `tile ${tile.col}_${tile.row}`
    const walls = new Mesher(), ground = new Mesher(true), poles = new Mesher()
    const ranges = []

    for (const a of tile.areas) {
        const col = rgb(pal.area[a.type] ?? pal.area.square)
        ground.kind = { square: Surface.paving, grass: Surface.grass, park: Surface.grass, pitch: Surface.grass, wood: Surface.grass, cemetery: Surface.sand }[a.type] ?? Surface.plain
        if (a.line) ground.ribbon(a.pts, a.type === "rail" ? 2.2 : 0.8, 0.12, col, onGround)
        else if (G && a.type === "water") ground.cap(a.pts, Math.min(...Array.from({ length: a.pts.length / 2 }, (_, i) => G.sample(a.pts[i * 2], a.pts[i * 2 + 1]))) + 0.05, col)
        else ground.cap(a.pts, a.type === "square" ? 0.1 : 0.05, col, onGround)
    }
    for (const r of tile.roads) {
        const col = rgb(pal.road[r.cls] ?? pal.road.other)
        const sf = r.info?.surface
        ground.kind = r.cls === "footway" || r.cls === "pedestrian" || r.info?.access === "pedestrian" || sf === "paving" ? Surface.paving : sf === "cobble" ? Surface.cobble : sf === "unpaved" ? Surface.sand : Surface.asphalt
        if (r.deck) {
            ground.ribbon(r.pts, r.half + 1, r.deck, rgb(pal.deck), onDeck)
            ground.ribbon(r.pts, r.half, r.deck + 0.05, col, onDeck)
        } else {
            ground.ribbon(r.pts, r.half, r.cls === "footway" ? 0.16 : 0.2 + r.half * 0.01, rgb(roadColour(r, pal)), onGround)
            sidewalks(ground, r, pal, onGround)
            ground.kind = Surface.plain
            laneMarks(ground, r, pal, onGround)
        }
    }
    ground.kind = Surface.plain
    streetMarks(ground, tile, pal, onGround)

    const character = characterOf(manifest)
    const shopsOf = shopIndex(tile.pois)
    const sourceCol = b => rgb(b.outline === "filler" ? pal.source.filler : b.heightFrom === "guessed" ? pal.source.guessed : pal.source.real)
    for (const b of tile.buildings) {
        if (b.outline === "filler" && opts.showFiller === false) continue
        const start = walls.triangles
        const style = manifest.districts[b.district]?.style ?? "plaster"
        const t = hash((b.osm ? Number(b.osm.slice(1)) : 0) ^ Math.round(b.pts[0] * 10))
        // Walls: what OSM tags (colour, then material) beats the use (a mosque, a museum), which beats the district's palette.
        const steps = roofSteps(b.roof, 0)
        const dc = character[b.district]
        const swatch = dc?.walls.length ? dc.walls[Math.floor(hash(Math.round(b.pts[0] * 10) ^ 0x55aa) * dc.walls.length)] : null
        const tagged = b.paint && b.paint.wall >= 0 ? b.paint.wall : b.paint?.material ? pal.material[b.paint.material] : null
        const sand = rgb(swatch ?? pal.style[style] ?? pal.style.plaster)
        const base = opts.colourBySource ? sourceCol(b) : opts.colourByDistrict ? rgb(pal.district[b.district % pal.district.length]) : b.paint?.wall >= 0 ? weathered(rgb(tagged), sand) : rgb(tagged ?? pal.use[b.use] ?? swatch ?? pal.style[style] ?? pal.style.plaster)
        const col = vary(base, t)
        // A pitched roof takes the district's roof colour; a flat one (most of Cairo) is the wall's colour a little darker, like weathered concrete.
        const tagRoof = b.paint && b.paint.roof >= 0 ? weathered(rgb(b.paint.roof), sand) : null
        const pitched = steps && b.roof !== "dome" && b.roof !== "onion"
        const roofBase = opts.colourByDistrict ? base : tagRoof ?? (pitched ? rgb(dc?.roof ?? pal.roof) : dc?.walls.length && !opts.colourBySource ? base.map(v => v * 0.86) : rgb(pal.roof))
        let top = b.height
        let rise = 0
        if (steps) {
            const r = Math.sqrt(footprintArea(b.pts) / Math.PI)
            rise = Math.min(b.roof === "dome" || b.roof === "onion" || b.roof === "round" ? r : r * 0.5, (b.height - b.base) * 0.6)
            top = b.height - rise
        }
        // On a slope the walls start at the lowest ground under the outline and the roof sits its height above the highest.
        let [low, high] = [0, 0]
        if (G) {
            low = Infinity
            high = -Infinity
            for (let i = 0; i < b.pts.length; i += 2) {
                const h = G.sample(b.pts[i], b.pts[i + 1])
                low = Math.min(low, h)
                high = Math.max(high, h)
            }
        }
        top += high
        const y0 = b.base > 0 ? b.base + high : low - 0.6
        // Facade (see facade.js): floors from the wall's height, a style from the district, a shopfront where a place is within 6 m of a wall.
        const fstyle = opts.facades === false || b.flags & 2 ? 0 : facadeStyle(style, b.paint?.material, b.use)
        const ground = b.base > 0 ? y0 : y0 + 0.6
        const fl = fstyle && top - ground > 3.5 ? floorsOf(fstyle, top - ground, b.levels) : null
        const shops = fl && shopsOf(b)
        const seed = hash(Math.round(b.pts[1] * 10) ^ 0x1234)
        walls.walls(b.pts, y0, top, col, b.base > 0 ? 0.9 : 0.72, fl && ((a, c, len) => ({ face: [fstyle, fl.height, ground, top], shop: shops(a, c), seed })))
        if (steps) walls.shrinkRoof(b.pts, top, roofSteps(b.roof, rise), vary(b.roof === "dome" || b.roof === "onion" ? rgb(pal.dome) : roofBase, t))
        else walls.cap(b.pts, top, vary(opts.colourBySource ? base : roofBase, t, 0.06))
        ranges.push({ end: walls.triangles, building: b, start })
        if (b.entrances) doors(poles, b, onGround, pal)
    }

    for (const pole of tile.poles) {
        if (pole.kind === "tree" || pole.kind === "palm") continue // drawn instanced, below
        // Poles stand on the ground; the lamps and piers of a bridge deck stand on the deck.
        const onDeckPole = G && (pole.kind === "pier" || (pole.kind === "lamp" && pole.y0 > 0))
        const [lift, bottom] = G ? [onDeckPole ? G.deck(pole.x, pole.z) : G.sample(pole.x, pole.z), pole.kind === "pier" ? G.sample(pole.x, pole.z) - 1 : null] : [0, null]
        const p = G ? { ...pole, y0: bottom ?? pole.y0 + lift, y1: pole.y1 + lift } : pole
        const col = rgb(pal.pole[p.kind] ?? pal.pole.mast)
        if (p.kind === "minaret") {
            const shaft = p.y1 - p.y0
            poles.cylinder(p.x, p.z, p.r, p.r * 0.8, p.y0, p.y0 + shaft * 0.62, col, 8)
            poles.cylinder(p.x, p.z, p.r * 1.25, p.r * 1.25, p.y0 + shaft * 0.62, p.y0 + shaft * 0.66, col, 8, 0.9)
            poles.cylinder(p.x, p.z, p.r * 0.7, p.r * 0.55, p.y0 + shaft * 0.66, p.y0 + shaft * 0.9, col, 8)
            poles.cylinder(p.x, p.z, p.r * 0.6, 0, p.y0 + shaft * 0.9, p.y1, col, 8, 0.95)
        } else if (p.kind === "tower") {
            // The Cairo Tower: a lattice shaft that narrows, the lotus crown, and its mast.
            const h = p.y1 - p.y0
            poles.cylinder(p.x, p.z, p.r * 1.5, p.r, p.y0, p.y0 + h * 0.08, col, 16)
            poles.cylinder(p.x, p.z, p.r, p.r * 0.72, p.y0 + h * 0.08, p.y0 + h * 0.78, col, 16)
            poles.cylinder(p.x, p.z, p.r * 0.72, p.r * 1.6, p.y0 + h * 0.78, p.y0 + h * 0.86, col, 16, 0.95)
            poles.cylinder(p.x, p.z, p.r * 1.6, p.r * 1.3, p.y0 + h * 0.86, p.y0 + h * 0.91, col, 16, 0.95)
            poles.cylinder(p.x, p.z, 0.8, 0.3, p.y0 + h * 0.91, p.y1 + 12, rgb(pal.pole.mast), 6, 1)
        } else if (p.kind === "lamp") {
            // A lamp post with a head: a thin shaft and a wider lantern at the top.
            poles.cylinder(p.x, p.z, p.r, p.r, p.y0, p.y1 - 0.25, col, 4)
            poles.cylinder(p.x, p.z, p.r * 3.2, p.r * 2, p.y1 - 0.3, p.y1, rgb(0xe7d9a8), 6, 0.9)
        } else poles.cylinder(p.x, p.z, p.r, p.r, p.y0, p.y1, col, 8)
    }
    metroSigns(poles, tile.pois, onGround, pal)

    const mat = new THREE.MeshLambertMaterial({ vertexColors: true })
    const add = (m, name, cast) => {
        if (!m.triangles) return null
        const mesh = new THREE.Mesh(m.geometry(), name === "buildings" ? facadeMaterial() : name === "ground" ? surfaceMaterial() : mat)
        mesh.name = name
        mesh.castShadow = cast
        mesh.receiveShadow = true
        group.add(mesh)
        return mesh
    }
    add(ground, "ground", false)
    const bm = add(walls, "buildings", true)
    if (bm) bm.userData.ranges = ranges
    add(poles, "poles", true)
    trees(group, tile.poles, onGround)
    if (opts.showPois) pins(group, tile, onGround, pal)
    return group
}

/**
 * The ground as one indexed mesh, 0.6 m under the surface the streets and areas lie on. Steeper ground blends toward
 * the palette's slope colour, so Muqattam reads as rock and the plain as sand.
 */
function groundMesh(G, pal) {
    const { cols, rows, cell, x0, z0, heights } = G
    const pos = new Float32Array(cols * rows * 3), colours = new Float32Array(cols * rows * 3)
    const flat = rgb(pal.ground), steep = rgb(pal.slope ?? pal.ground)
    for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
            const k = j * cols + i
            pos.set([x0 + i * cell, heights[k] - 0.6, z0 + j * cell], k * 3)
            const dx = (heights[j * cols + Math.min(cols - 1, i + 1)] - heights[j * cols + Math.max(0, i - 1)]) / (2 * cell)
            const dz = (heights[Math.min(rows - 1, j + 1) * cols + i] - heights[Math.max(0, j - 1) * cols + i]) / (2 * cell)
            const t = Math.min(1, Math.max(0, (Math.hypot(dx, dz) - 0.06) / 0.25))
            for (let c = 0; c < 3; c++) colours[k * 3 + c] = flat[c] + (steep[c] - flat[c]) * t
        }
    const index = new Uint32Array((cols - 1) * (rows - 1) * 6)
    let n = 0
    for (let j = 0; j + 1 < rows; j++)
        for (let i = 0; i + 1 < cols; i++) {
            const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1
            index.set([a, c, b, b, c, d], n)
            n += 6
        }
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3))
    g.setAttribute("color", new THREE.BufferAttribute(colours, 3))
    g.setIndex(new THREE.BufferAttribute(index, 1))
    g.setAttribute("aKind", new THREE.Uint8BufferAttribute(new Uint8Array(cols * rows).fill(Surface.sand), 1))
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
}

/** The base layer: the land, the Nile, its banks and the hills. With `opts.ground` the land follows the ground. */
export function buildBase(base, manifest, opts = {}) {
    const pal = opts.palette ?? defaultPalette
    const G = opts.ground ?? null
    const m = new Mesher()
    const { x0, z0, x1, z1 } = manifest.rect
    if (!G) m.cap([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], -0.6, rgb(pal.ground))
    for (const a of base.areas) {
        // The river lies at one level; a pond (one with an OSM id) lies at the top of the ground around it.
        const level = ring => (a.osm ? Math.max(...Array.from({ length: ring.length / 2 }, (_, i) => G.sample(ring[i * 2], ring[i * 2 + 1]))) : G.waterLevel)
        if (a.type === "water") m.cap(a.pts, (G ? level(a.pts) : 0) - 0.3, rgb(pal.area.water))
        else if (a.type === "bank") m.ribbon(a.pts, 1.5, -0.1, rgb(pal.area.bank), G ? (x, z) => G.sample(x, z) : null)
        else if (a.type === "hill") {
            m.walls(a.pts, -0.6, a.height, rgb(pal.area.hill), 0.8)
            m.cap(a.pts, a.height, rgb(pal.area.hill))
        }
    }
    const group = new THREE.Group()
    group.name = "base"
    const add = (geometry, name) => {
        const mesh = new THREE.Mesh(geometry, name === "ground" ? surfaceMaterial() : new THREE.MeshLambertMaterial({ vertexColors: true }))
        mesh.name = name
        mesh.receiveShadow = true
        group.add(mesh)
    }
    if (G) add(groundMesh(G, pal), "ground")
    add(m.geometry(), "base")
    return group
}

/** The ground of a part that loads on its own (docs/FORMAT.md, "Parts"): the same ground mesh as the base's, for that file's grid. */
export function buildGroundPart(G, opts = {}) {
    const mesh = new THREE.Mesh(groundMesh(G, opts.palette ?? defaultPalette), surfaceMaterial())
    mesh.name = "ground"
    mesh.receiveShadow = true
    const group = new THREE.Group()
    group.name = "ground part"
    group.add(mesh)
    return group
}
