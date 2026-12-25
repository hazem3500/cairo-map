// A small GeoTIFF reader for exactly what Open Buildings 2.5D Temporal and the Copernicus DEM use and nothing else:
// little-endian classic TIFF, square tiles, one band per plane, 32-bit floats, deflate with the floating-point
// predictor. Anything different throws, so a changed file format never gives silently wrong heights.
// Reads only the pieces it is asked for (HTTP range requests), never a whole 1.5 GB file.

import zlib from "node:zlib"

const TYPE_SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 }

/** Reads `length` bytes at `offset` from a URL. */
export async function range(url, offset, length) {
    for (let attempt = 1; ; attempt++) {
        try {
            const res = await fetch(url, { headers: { range: `bytes=${offset}-${offset + length - 1}`, "user-agent": "cairo-map-pipeline/0.1 (+https://github.com/hazem3500/cairo-map)" } })
            if (res.status !== 206) throw new Error(`${url} answered ${res.status} for a range request`)
            const bytes = Buffer.from(await res.arrayBuffer())
            if (bytes.length !== length) throw new Error(`short read at ${offset}: ${bytes.length} of ${length}`)
            return bytes
        } catch (e) {
            if (attempt >= 4) throw e
            await new Promise(r => setTimeout(r, 500 * attempt))
        }
    }
}

/** Reads a tag's values from the file head (`head` holds the first bytes) or, when they lie further on, by range. */
async function values(url, head, type, count, field) {
    const size = TYPE_SIZE[type] * count
    let raw
    if (size <= 4) raw = head.subarray(field, field + size)
    else {
        const at = head.readUInt32LE(field)
        raw = at + size <= head.length ? head.subarray(at, at + size) : await range(url, at, size)
    }
    if (type === 2) return raw.toString("latin1").replace(/\0+$/, "")
    const out = []
    for (let i = 0; i < count; i++) {
        if (type === 3) out.push(raw.readUInt16LE(i * 2))
        else if (type === 4) out.push(raw.readUInt32LE(i * 4))
        else if (type === 12) out.push(raw.readDoubleLE(i * 8))
        else out.push(raw[i])
    }
    return out
}

/** Open Buildings: three bands, one plane each. Copernicus DEM: one band (a single plane either way). */
export const OPEN_BUILDINGS = { 258: 32, 259: 8, 277: 3, 284: 2, 317: 3, 339: 3 }
export const COPERNICUS_DEM = { 258: 32, 259: 8, 277: 1, 317: 3, 339: 3 }

/** The layout of a tile-per-plane float GeoTIFF: size, tile size, where every tile is, and where the map origin is. */
export async function openTiff(url, want = OPEN_BUILDINGS) {
    const head = await range(url, 0, 65536)
    if (head.toString("latin1", 0, 4) !== "II*\0") throw new Error(`${url} is not a little-endian classic TIFF`)
    const ifd = head.readUInt32LE(4)
    const n = head.readUInt16LE(ifd)
    const tag = {}
    for (let i = 0; i < n; i++) {
        const e = ifd + 2 + i * 12
        tag[head.readUInt16LE(e)] = await values(url, head, head.readUInt16LE(e + 2), head.readUInt32LE(e + 4), e + 8)
    }
    const one = k => tag[k][0]
    for (const [k, v] of Object.entries(want)) if (one(k) !== v) throw new Error(`${url}: unsupported TIFF (tag ${k} is ${one(k)}, expected ${v})`)
    const [scaleX, scaleY] = tag[33550], [, , , originX, originY] = tag[33922]
    const tiff = { url, width: one(256), height: one(257), tile: one(322), offsets: tag[324], counts: tag[325], bands: one(277), originX, originY, pixel: scaleX, pixelY: scaleY, geoKeys: tag[34735], raw: tag }
    if (one(323) !== tiff.tile) throw new Error(`${url}: tiles are not square`)
    if (want[284] === 2 && scaleX !== scaleY) throw new Error(`${url}: pixels are not square`)
    tiff.across = Math.ceil(tiff.width / tiff.tile)
    tiff.down = Math.ceil(tiff.height / tiff.tile)
    return tiff
}

/** Undoes the floating-point predictor: bytes are delta coded along a row and split into byte planes, high byte first. */
export function unpredict(buf, w, h) {
    const out = new Float32Array(w * h)
    const bytes = new Uint8Array(out.buffer)
    const row = new Uint8Array(w * 4)
    for (let y = 0; y < h; y++) {
        const at = y * w * 4
        let sum = 0
        for (let i = 0; i < w * 4; i++) {
            sum = (sum + buf[at + i]) & 255
            row[i] = sum
        }
        for (let x = 0; x < w; x++) {
            const o = (y * w + x) * 4
            bytes[o] = row[3 * w + x]
            bytes[o + 1] = row[2 * w + x]
            bytes[o + 2] = row[w + x]
            bytes[o + 3] = row[x]
        }
    }
    return out
}

/** One tile of one band as a Float32Array of tile x tile values (edge tiles are padded by the file itself). */
export async function readTile(tiff, band, tx, ty) {
    const k = (tiff.bands > 1 ? band * tiff.across * tiff.down : 0) + ty * tiff.across + tx
    const bytes = zlib.inflateSync(await range(tiff.url, tiff.offsets[k], tiff.counts[k]))
    if (bytes.length !== tiff.tile * tiff.tile * 4) throw new Error(`${tiff.url}: tile ${tx},${ty} is ${bytes.length} bytes after inflating`)
    return unpredict(bytes, tiff.tile, tiff.tile)
}
