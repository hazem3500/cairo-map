// The cairo-map tile format, version 1: reading and writing. No dependencies; runs in browsers and Node.
// Described in docs/FORMAT.md. Every number is little-endian. Positions are quarter metres on the map's plane
// (x east, z south of the origin in manifest.json); a polyline stores its first point as two int32 and every next
// point as two int16 deltas.

export const MAGIC = 0x31544d43 // "CMT1"
export const FORMAT = "cairo-map/1.3" // 1.1 adds the ground layer (data/ground.bin), 1.2 the far landmarks (manifest.far), 1.3 real district borders, their character in the manifest and per-building paint in the tile header; the record layout is unchanged, so 1.0 readers still work

export const OutlineSource = ["osm", "open-buildings", "by-hand", "filler"]
export const HeightSource = ["osm-height", "osm-levels", "open-buildings", "by-hand", "guessed"]
export const Roof = ["flat", "gabled", "hipped", "pyramidal", "dome", "onion", "skillion", "round"]
export const Material = ["", "brick", "stone", "concrete", "plaster", "glass", "wood", "metal"]
export const Use = ["building", "worship", "historic", "tower", "civic", "museum", "bridge", "kiosk"]
export const RoadClass = ["", "motorway", "trunk", "primary", "secondary", "tertiary", "unclassified", "residential", "living_street", "pedestrian", "service", "footway", "rail"]
export const AreaType = ["", "grass", "park", "pitch", "cemetery", "rail", "wood", "square", "water", "hill", "bank"]
export const PoleKind = ["minaret", "lamp", "pier", "tower", "mast", "tree"]
export const BuildingFlag = { part: 1, minaret: 2, onHill: 4 }
export const RoadFlag = { bridge: 1, oneway: 2 }
const NONE = 0xffff
const Q = 4

export class Writer {
    constructor() {
        this.buf = new DataView(new ArrayBuffer(1 << 16))
        this.o = 0
    }
    room(n) {
        if (this.o + n <= this.buf.byteLength) return
        let size = this.buf.byteLength * 2
        while (size < this.o + n) size *= 2
        const next = new Uint8Array(size)
        next.set(new Uint8Array(this.buf.buffer, 0, this.o))
        this.buf = new DataView(next.buffer)
    }
    u8(v) { this.room(1); this.buf.setUint8(this.o, v); this.o += 1 }
    u16(v) { this.room(2); this.buf.setUint16(this.o, v, true); this.o += 2 }
    i16(v) { this.room(2); this.buf.setInt16(this.o, v, true); this.o += 2 }
    u32(v) { this.room(4); this.buf.setUint32(this.o, v, true); this.o += 4 }
    i32(v) { this.room(4); this.buf.setInt32(this.o, v, true); this.o += 4 }
    f64(v) { this.room(8); this.buf.setFloat64(this.o, v, true); this.o += 8 }
    bytes(b) { this.room(b.length); new Uint8Array(this.buf.buffer, this.o, b.length).set(b); this.o += b.length }
    pts(pts) {
        // Deltas over 8 km are impossible inside one tile's features; split long segments if a source ever has them.
        this.u16(pts.length)
        let px = 0, pz = 0
        pts.forEach(([x, z], i) => {
            const qx = Math.round(x * Q), qz = Math.round(z * Q)
            if (i === 0) { this.i32(qx); this.i32(qz) } else { this.i16(qx - px); this.i16(qz - pz) }
            px = qx
            pz = qz
        })
    }
    done() { return new Uint8Array(this.buf.buffer, 0, this.o).slice() }
}

class Reader {
    constructor(bytes) {
        this.v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
        this.o = 0
    }
    u8() { return this.v.getUint8(this.o++) }
    u16() { const r = this.v.getUint16(this.o, true); this.o += 2; return r }
    i16() { const r = this.v.getInt16(this.o, true); this.o += 2; return r }
    u32() { const r = this.v.getUint32(this.o, true); this.o += 4; return r }
    i32() { const r = this.v.getInt32(this.o, true); this.o += 4; return r }
    f64() { const r = this.v.getFloat64(this.o, true); this.o += 8; return r }
    /** A polyline as a flat Float32Array [x0, z0, x1, z1, ...] in metres. */
    pts() {
        const n = this.u16()
        const out = new Float32Array(n * 2)
        let x = 0, z = 0
        for (let i = 0; i < n; i++) {
            if (i === 0) { x = this.i32(); z = this.i32() } else { x += this.i16(); z += this.i16() }
            out[i * 2] = x / Q
            out[i * 2 + 1] = z / Q
        }
        return out
    }
}

const osmRef = (type, id) => (type ? `${"nwr"[type - 1]}${id}` : null)
const osmType = ref => (ref ? "nwr".indexOf(ref[0]) + 1 : 0)
const osmId = ref => (ref ? Number(ref.slice(1)) : 0)

/** Rings are stored open: drop a last point that repeats the first (after rounding to quarter metres). */
function openRing(pts) {
    const q = p => `${Math.round(p[0] * Q)},${Math.round(p[1] * Q)}`
    let out = pts
    while (out.length > 3 && q(out[0]) === q(out[out.length - 1])) out = out.slice(0, -1)
    return out
}

/** Writes one tile. `tile` is { col, row, buildings, roads, areas, poles } with names as plain strings. */
export function encodeTile(tile) {
    const strings = [], index = new Map()
    const str = s => {
        if (!s) return NONE
        if (!index.has(s)) { index.set(s, strings.length); strings.push(s) }
        return index.get(s)
    }
    const body = new Writer()
    for (const b of tile.buildings) {
        body.u8(OutlineSource.indexOf(b.outline)); body.u8(HeightSource.indexOf(b.heightFrom))
        body.u8(Roof.indexOf(b.roof)); body.u8(Use.indexOf(b.use)); body.u8(b.district); body.u8(b.flags ?? 0)
        body.u16(Math.round(b.height * 10)); body.u16(Math.round((b.base ?? 0) * 10)); body.u8(b.levels ?? 0)
        body.u8(osmType(b.osm)); body.f64(osmId(b.osm)); body.u16(str(b.name)); body.u16(str(b.nameAr)); body.pts(openRing(b.pts))
    }
    for (const r of tile.roads) {
        body.u8(RoadClass.indexOf(r.cls)); body.u8(r.flags ?? 0); body.u8(Math.round(r.half * 4)); body.i16(Math.round((r.deck ?? 0) * 10))
        body.u8(osmType(r.osm)); body.f64(osmId(r.osm)); body.u16(str(r.name)); body.u16(str(r.nameAr)); body.pts(r.pts)
    }
    for (const a of tile.areas) {
        body.u8(AreaType.indexOf(a.type)); body.u8(a.line ? 1 : 0); body.u16(Math.round((a.height ?? 0) * 10))
        body.u8(osmType(a.osm)); body.f64(osmId(a.osm)); body.u16(str(a.name)); body.u16(str(a.nameAr)); body.pts(a.line ? a.pts : openRing(a.pts))
    }
    for (const p of tile.poles) {
        body.u8(PoleKind.indexOf(p.kind)); body.i32(Math.round(p.x * Q)); body.i32(Math.round(p.z * Q))
        body.i16(Math.round(p.y0 * 10)); body.u16(Math.round(p.y1 * 10)); body.u8(Math.round(p.r * 10))
    }
    // Colours and materials OSM gives a building (1.3): [index in this tile, wall 0xRRGGBB or -1, roof or -1, Material index]
    const paint = []
    tile.buildings.forEach((b, i) => b.paint && paint.push([i, b.paint.wall, b.paint.roof, b.paint.material]))
    const head = new TextEncoder().encode(JSON.stringify({
        col: tile.col, row: tile.row, strings, ...(paint.length ? { paint } : {}),
        count: { buildings: tile.buildings.length, roads: tile.roads.length, areas: tile.areas.length, poles: tile.poles.length },
    }))
    const w = new Writer()
    w.u32(MAGIC); w.u32(head.length); w.bytes(head); w.bytes(body.done())
    return w.done()
}

/** Reads one tile into plain objects (polylines as Float32Array, names as strings or null). */
export function decodeTile(bytes) {
    const r = new Reader(bytes)
    if (r.u32() !== MAGIC) throw new Error("not a cairo-map tile")
    const len = r.u32()
    const head = JSON.parse(new TextDecoder().decode(bytes.subarray(8, 8 + len)))
    r.o = 8 + len
    const s = i => (i === NONE ? null : head.strings[i])
    const buildings = [], roads = [], areas = [], poles = []
    for (let i = 0; i < head.count.buildings; i++) {
        const outline = OutlineSource[r.u8()], heightFrom = HeightSource[r.u8()], roof = Roof[r.u8()], use = Use[r.u8()]
        const district = r.u8(), flags = r.u8(), height = r.u16() / 10, base = r.u16() / 10, levels = r.u8()
        const osm = osmRef(r.u8(), r.f64())
        buildings.push({ outline, heightFrom, roof, use, district, flags, height, base, levels, osm, name: s(r.u16()), nameAr: s(r.u16()), pts: r.pts() })
    }
    for (let i = 0; i < head.count.roads; i++) {
        const cls = RoadClass[r.u8()], flags = r.u8(), half = r.u8() / 4, deck = r.i16() / 10, osm = osmRef(r.u8(), r.f64())
        roads.push({ cls, flags, half, deck, osm, name: s(r.u16()), nameAr: s(r.u16()), pts: r.pts() })
    }
    for (let i = 0; i < head.count.areas; i++) {
        const type = AreaType[r.u8()], line = r.u8() === 1, height = r.u16() / 10, osm = osmRef(r.u8(), r.f64())
        areas.push({ type, line, height, osm, name: s(r.u16()), nameAr: s(r.u16()), pts: r.pts() })
    }
    for (let i = 0; i < head.count.poles; i++) {
        poles.push({ kind: PoleKind[r.u8()], x: r.i32() / Q, z: r.i32() / Q, y0: r.i16() / 10, y1: r.u16() / 10, r: r.u8() / 10 })
    }
    for (const [i, wall, roof, material] of head.paint ?? []) buildings[i].paint = { wall, roof, material: Material[material] || null }
    return { col: head.col, row: head.row, buildings, roads, areas, poles }
}
