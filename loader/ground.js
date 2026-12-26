// The ground layer: a grid of heights under the whole map, from the Copernicus DEM smoothed down to bare ground.
// Described in docs/FORMAT.md. No dependencies; runs in browsers and Node.
//
// Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided
// under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus
// programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.

export const GROUND_MAGIC = 0x31474d43 // "CMG1"
export const CREDIT = "© OpenStreetMap contributors · Open Buildings by Google · Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved"
export const GROUND_NOTICE = "The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30"

/** Writes the ground: `cols` x `rows` nodes `cell` metres apart from (x0, z0), heights in metres (rows from the north). */
export function encodeGround({ cols, rows, cell, x0, z0, waterLevel, bankLevel, heights }) {
    const head = new TextEncoder().encode(JSON.stringify({ cols, rows, cell, x0, z0, waterLevel, bankLevel }))
    const out = new Uint8Array(8 + head.length + cols * rows * 2)
    const v = new DataView(out.buffer)
    v.setUint32(0, GROUND_MAGIC, true)
    v.setUint32(4, head.length, true)
    out.set(head, 8)
    for (let i = 0; i < heights.length; i++) v.setInt16(8 + head.length + i * 2, Math.max(-32768, Math.min(32767, Math.round(heights[i] * 100))), true)
    return out
}

export function decodeGround(bytes) {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    if (v.getUint32(0, true) !== GROUND_MAGIC) throw new Error("not a cairo-map ground")
    const len = v.getUint32(4, true)
    const head = JSON.parse(new TextDecoder().decode(bytes.subarray(8, 8 + len)))
    const heights = new Float32Array(head.cols * head.rows)
    for (let i = 0; i < heights.length; i++) heights[i] = v.getInt16(8 + len + i * 2, true) / 100
    return new Ground({ ...head, heights })
}

/** Heights of the bare ground in metres above the street at the map's origin, found anywhere by bilinear sampling. */
export class Ground {
    constructor({ cols, rows, cell, x0, z0, waterLevel, bankLevel, heights }) {
        Object.assign(this, { cols, rows, cell, x0, z0, waterLevel, bankLevel, heights })
        this.parts = [] // more grids of the same lattice, for parts of the map that load later (see attach)
    }
    /** Adds the ground of another part of the map (its own file); points it covers are read from it, the rest as before. */
    attach(part) {
        this.parts.push(part)
    }
    /** The ground's height at (x, z); outside this grid, the attached part that is nearest, and outside all of them the nearest edge. */
    sample(x, z) {
        if (this.parts.length && gap(this, x, z) > 0) {
            let best = this, d = Infinity
            for (const g of this.parts) {
                const dg = gap(g, x, z)
                if (dg < d) [best, d] = [g, dg]
            }
            if (best !== this) return own(best, x, z)
        }
        return own(this, x, z)
    }
    /** What a bridge deck rests on at (x, z): the ground, but never lower than the river's banks. */
    deck(x, z) {
        return Math.max(this.sample(x, z), this.bankLevel)
    }
}

/** How far (x, z) is from the grid's rectangle (0 inside it). */
function gap(g, x, z) {
    return Math.hypot(Math.max(g.x0 - x, 0, x - (g.x0 + (g.cols - 1) * g.cell)), Math.max(g.z0 - z, 0, z - (g.z0 + (g.rows - 1) * g.cell)))
}

/** Bilinear height of one grid; outside it, its nearest edge. */
function own(g, x, z) {
    const { cols, rows, cell, heights } = g
    const fx = Math.min(cols - 1, Math.max(0, (x - g.x0) / cell)), fz = Math.min(rows - 1, Math.max(0, (z - g.z0) / cell))
    const i = Math.min(cols - 2, Math.floor(fx)), j = Math.min(rows - 2, Math.floor(fz))
    const tx = fx - i, tz = fz - j, k = j * cols + i
    return (heights[k] * (1 - tx) + heights[k + 1] * tx) * (1 - tz) + (heights[k + cols] * (1 - tx) + heights[k + cols + 1] * tx) * tz
}
