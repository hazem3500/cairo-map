// cairo-map's three.js loader. No framework; three is the only dependency.
//
//   import { CairoMap } from "cairo-map"
//   const city = await CairoMap.load("https://hazem3500.github.io/cairo-map/data/")
//   scene.add(city)
//   // every frame (or when the camera moves):
//   city.update(camera)
//
// Map data © OpenStreetMap contributors and Open Buildings by Google, both under ODbL 1.0: show that credit wherever
// the map is seen.

import * as THREE from "three"
import { decodeTile } from "./format.js"
import { buildBase, buildTile, defaultPalette } from "./tile.js"
import { decodeGround } from "./ground.js"
import { buildModel } from "./model.js"
import { buildFarLandmarks } from "./far.js"

export { decodeTile, encodeTile, FORMAT, PoiKind, Surface } from "./format.js"
export { buildTile, buildBase, defaultPalette } from "./tile.js"
export { buildModel } from "./model.js"
export { buildFarLandmarks } from "./far.js"
export { hazeAt } from "./haze.js"
export { buildGeometry } from "./model-geometry.js"
export { checkModel } from "./model-check.js"
export { CREDIT, GROUND_NOTICE, Ground, decodeGround, encodeGround } from "./ground.js"

// Shared geometries (trees, pins) outlive a tile; everything else is the tile's own.
const dispose = o => o.geometry && !o.geometry.userData.shared && o.geometry.dispose()

export class CairoMap extends THREE.Group {
    /**
     * @param {string} url the data folder (with manifest.json), ending in a slash
     * @param {object} [opts] radius: metres around the camera to keep loaded (default 2200 ahead of the camera, 60% of that behind it: the map is 9 km across, so what is kept is a window on it, nearest tiles first); showFiller: draw the
     *   invented filler blocks (default true); showPois: a pin over each shop, café, mosque and other place (default false; `pois()` works either way); colourBySource: colour buildings by where their height came from; colourByDistrict: one flat colour per district (see `districtColours`);
     *   palette: colours (see defaultPalette); ground: false to ignore the ground layer and lie everything flat;
     *   models: false to skip the hand-built models (the Citadel; what they replace stays out of the tiles either way);
     *   far: false to skip the far landmarks (the Giza pyramids); haze: the sky colour they fade into (default 0xe9d9bd);
     *   fetch: a fetch function
     */
    static async load(url, opts = {}) {
        const f = opts.fetch ?? fetch
        const manifest = await (await f(new URL("manifest.json", url))).json()
        if (!String(manifest.format).startsWith("cairo-map/1")) throw new Error(`unknown map format ${manifest.format}`)
        const map = new CairoMap(url, manifest, opts)
        const base = decodeTile(new Uint8Array(await (await f(new URL(manifest.base.file, url))).arrayBuffer()))
        map.base = base
        if (manifest.ground && opts.ground !== false) {
            map.ground = decodeGround(new Uint8Array(await (await f(new URL(manifest.ground.file, url))).arrayBuffer()))
            map.opts.ground = map.ground
        }
        map.add(buildBase(base, manifest, map.opts))
        if (opts.models !== false) await map.#loadModels(f)
        if (opts.far !== false) await map.#loadFar(f)
        return map
    }

    constructor(url, manifest, opts) {
        super()
        this.name = "cairo-map"
        this.url = url
        this.manifest = manifest
        this.opts = { radius: 2200, showFiller: true, colourBySource: false, colourByDistrict: false, palette: defaultPalette, ...opts, ground: typeof opts.ground === "object" ? opts.ground : null }
        this.tiles = new Map() // key -> { state, group, data }
        this.landmarks = manifest.landmarks
        this.models = new Map() // id -> THREE.Group
    }

    /** Loads tiles near the camera and drops far ones. Cheap to call every frame. */
    update(camera) {
        const { tileSize: size } = this.manifest
        const world = camera.getWorldPosition(new THREE.Vector3())
        const p = this.worldToLocal(world.clone())
        // Look a little ahead of the camera, and further when it flies high.
        const reach = this.opts.radius + Math.max(0, p.y) * 1.5
        // Which way it looks (on the ground): tiles behind the camera are kept to 60% of the reach, the ones in front to all of it.
        const ahead = this.worldToLocal(world.clone().add(camera.getWorldDirection(new THREE.Vector3())))
        let fx = ahead.x - p.x, fz = ahead.z - p.z
        const fl = Math.hypot(fx, fz) || 1
        fx /= fl
        fz /= fl
        const wanted = []
        for (const t of this.manifest.tiles) {
            const key = `${t.col}_${t.row}`
            const cx = (t.col + 0.5) * size, cz = (t.row + 0.5) * size
            const dist = Math.hypot(cx - p.x, cz - p.z)
            const d = Math.max(0, dist - size * 0.71)
            const front = dist ? ((cx - p.x) * fx + (cz - p.z) * fz) / dist : 1 // 1 straight ahead, -1 straight behind
            const have = this.tiles.get(key)
            if (d < reach * (0.6 + 0.2 * (front + 1)) && !have) wanted.push([d, key, t])
            else if (d > reach * 1.4 && have?.group) this.#drop(key)
        }
        // The nearest tiles are asked for first, so the first view fills in from under the camera outwards.
        for (const [, key, t] of wanted.sort((a, b) => a[0] - b[0])) this.#load(key, t)
    }

    /** Resolves when every tile within reach of the camera has loaded. */
    async ready(camera) {
        this.update(camera)
        await Promise.all([...this.tiles.values()].map(t => t.promise))
    }

    /** The hand-built models in manifest.models, each standing on the ground at its own place. */
    async #loadModels(f) {
        const G = this.ground
        await Promise.all((this.manifest.models ?? []).map(async m => {
            const spec = await (await f(new URL(m.file, this.url))).json()
            const yaw = ((180 - m.heading) * Math.PI) / 180, y = G ? G.sample(m.x, m.z) : 0
            const terrain = (lx, lz) => (G ? G.sample(m.x + lx * Math.cos(yaw) + lz * Math.sin(yaw), m.z - lx * Math.sin(yaw) + lz * Math.cos(yaw)) - y : 0)
            const group = buildModel(spec, { terrain })
            group.name = `model ${m.id}`
            group.position.set(m.x, y, m.z)
            group.rotation.y = yaw
            this.add(group)
            this.models.set(m.id, group)
        }))
    }

    /** The far landmarks in manifest.far (outside the tiles), hazed toward the sky colour the further the camera is. */
    async #loadFar(f) {
        const far = await buildFarLandmarks(this.manifest, async file => (await f(new URL(file, this.url))).json(), this.opts.haze ?? 0xe9d9bd)
        if (!far) return
        this.far = far
        this.add(far.group)
    }

    async #load(key, t) {
        const entry = { state: "loading", group: null, data: null }
        this.tiles.set(key, entry)
        entry.promise = (async () => {
            try {
                const res = await (this.opts.fetch ?? fetch)(new URL(t.file, this.url))
                entry.data = decodeTile(new Uint8Array(await res.arrayBuffer()))
                if (this.tiles.get(key) !== entry) return
                entry.group = buildTile(entry.data, this.manifest, this.opts)
                this.add(entry.group)
                entry.state = "ready"
                this.dispatchEvent({ type: "tile", key, tile: entry.data })
            } catch (err) {
                entry.state = "failed"
                console.warn(`cairo-map: tile ${key} failed`, err)
            }
        })()
    }

    #drop(key) {
        const e = this.tiles.get(key)
        this.tiles.delete(key)
        if (!e?.group) return
        this.remove(e.group)
        e.group.traverse(dispose)
    }

    /** Rebuilds the loaded tiles with new options (e.g. { colourBySource: true }). */
    restyle(opts) {
        Object.assign(this.opts, opts)
        for (const e of this.tiles.values()) {
            if (!e.group) continue
            this.remove(e.group)
            e.group.traverse(dispose)
            e.group = buildTile(e.data, this.manifest, this.opts)
            this.add(e.group)
        }
    }

    /** The building under a raycast, with its district: { building, district, point } or null. */
    pick(raycaster) {
        const meshes = []
        this.traverse(o => o.name === "buildings" && meshes.push(o))
        const hit = raycaster.intersectObjects(meshes, false)[0]
        if (!hit) return null
        const ranges = hit.object.userData.ranges
        let lo = 0, hi = ranges.length - 1
        while (lo < hi) {
            const mid = (lo + hi) >> 1
            if (ranges[mid].end <= hit.faceIndex) lo = mid + 1
            else hi = mid
        }
        const b = ranges[lo].building
        return { building: b, district: this.manifest.districts[b.district], point: hit.point }
    }

    /**
     * The places (shops, cafés, mosques, metro stations and entrances, ...) within `radius` metres of a point, nearest first,
     * from the tiles that are loaded now (`await city.ready(camera)` first). `near` is anything with x and z (a Vector3, a camera
     * position, `{ x, z }`). Each is { kind, sub, name, nameAr, x, y, z, osm, distance }; `opts.kinds` keeps only some kinds
     * (see PoiKind in format.js). Nothing is drawn for them unless `showPois` is set: this is for games and labels.
     */
    pois(near, radius = 100, opts = {}) {
        const out = []
        const { x, z } = near.position ?? near
        const kinds = opts.kinds ? new Set(opts.kinds) : null
        for (const e of this.tiles.values())
            for (const p of e.data?.pois ?? []) {
                const d = Math.hypot(p.x - x, p.z - z)
                if (d <= radius && (!kinds || kinds.has(p.kind))) out.push({ ...p, y: this.ground?.sample(p.x, p.z) ?? 0, distance: d })
            }
        return out.sort((a, b) => a.distance - b.distance)
    }

    /** The street nearest a point in the loaded tiles: { name, nameAr, cls, half, width, lanes, surface, access, sidewalk, oneway, distance } or null. */
    streetAt(near, max = 30) {
        const { x, z } = near.position ?? near
        let best = null
        for (const e of this.tiles.values())
            for (const r of e.data?.roads ?? []) {
                if (r.deck || r.cls === "rail") continue
                for (let i = 0; i + 3 < r.pts.length; i += 2) {
                    const dx = r.pts[i + 2] - r.pts[i], dz = r.pts[i + 3] - r.pts[i + 1], l2 = dx * dx + dz * dz || 1e-9
                    const t = Math.max(0, Math.min(1, ((x - r.pts[i]) * dx + (z - r.pts[i + 1]) * dz) / l2))
                    const d = Math.hypot(x - (r.pts[i] + dx * t), z - (r.pts[i + 1] + dz * t))
                    if (d <= max && (!best || d < best.distance)) best = { road: r, distance: d }
                }
            }
        if (!best) return null
        const r = best.road, i = r.info ?? {}
        return { name: r.name, nameAr: r.nameAr, cls: r.cls, half: r.half, width: i.width ?? r.half * 2, lanes: i.lanes ?? null, surface: i.surface ?? null, access: i.access ?? null, sidewalk: i.sidewalk ?? null, oneway: !!(r.flags & 2), distance: best.distance }
    }

    /** The colour each district takes under colourByDistrict: [{ id, name, colour }], for a legend. */
    districtColours() {
        const pal = this.opts.palette.district
        return this.manifest.districts.map((d, i) => ({ id: d.id, name: d.name, colour: pal[i % pal.length] }))
    }

    /** Metres on the map's plane for a latitude and longitude, and back. */
    project(lat, lon) {
        const { origin, projection: pr } = this.manifest
        return { x: (lon - origin.lon) * pr.metresPerDegreeLon, z: -(lat - origin.lat) * pr.metresPerDegreeLat }
    }
    unproject(x, z) {
        const { origin, projection: pr } = this.manifest
        return { lat: origin.lat - z / pr.metresPerDegreeLat, lon: origin.lon + x / pr.metresPerDegreeLon }
    }
}
