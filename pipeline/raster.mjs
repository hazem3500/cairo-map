// A coarse occupancy grid over the area, used to find the street frontage OSM has no buildings on yet and to keep
// generated blocks out of parks, the river and the streets.

import { clamp } from "./geo.mjs"

export const Bit = { building: 1, road: 2, water: 4, open: 8 }

export class Grid {
    constructor(rect, cell) {
        Object.assign(this, rect)
        this.cell = cell
        this.cols = Math.ceil((rect.x1 - rect.x0) / cell)
        this.rows = Math.ceil((rect.z1 - rect.z0) / cell)
        this.v = new Uint8Array(this.cols * this.rows)
    }
    index(x, z) {
        const c = Math.floor((x - this.x0) / this.cell), r = Math.floor((z - this.z0) / this.cell)
        return c < 0 || r < 0 || c >= this.cols || r >= this.rows ? -1 : r * this.cols + c
    }
    get(x, z) {
        const i = this.index(x, z)
        return i < 0 ? 0 : this.v[i]
    }
    free(x, z) {
        const i = this.index(x, z)
        return i >= 0 && this.v[i] === 0
    }
    /** Even-odd scanline fill of one or more rings. */
    fill(rings, bit) {
        const { cell, cols, rows, x0, z0 } = this
        let zmin = Infinity, zmax = -Infinity
        for (const ring of rings) for (const [, z] of ring) {
            zmin = Math.min(zmin, z)
            zmax = Math.max(zmax, z)
        }
        const r0 = clamp(Math.floor((zmin - z0) / cell), 0, rows - 1)
        const r1 = clamp(Math.floor((zmax - z0) / cell), 0, rows - 1)
        const xs = []
        for (let r = r0; r <= r1; r++) {
            const z = z0 + (r + 0.5) * cell
            xs.length = 0
            for (const ring of rings)
                for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
                    const [xi, zi] = ring[i], [xj, zj] = ring[j]
                    if (zi > z !== zj > z) xs.push(xi + ((z - zi) * (xj - xi)) / (zj - zi))
                }
            xs.sort((a, b) => a - b)
            for (let k = 0; k + 1 < xs.length; k += 2) {
                const c0 = clamp(Math.ceil((xs[k] - x0) / cell - 0.5), 0, cols - 1)
                const c1 = clamp(Math.floor((xs[k + 1] - x0) / cell - 0.5), 0, cols - 1)
                for (let c = c0; c <= c1; c++) this.v[r * cols + c] |= bit
            }
        }
    }
    /** Marks every cell within `half` metres of the polyline. */
    stroke(pts, half, bit) {
        const { cell, cols, rows, x0, z0 } = this
        for (let i = 0; i + 1 < pts.length; i++) {
            const [ax, az] = pts[i], [bx, bz] = pts[i + 1]
            const dx = bx - ax, dz = bz - az
            const l2 = dx * dx + dz * dz || 1e-9
            const c0 = clamp(Math.floor((Math.min(ax, bx) - half - x0) / cell), 0, cols - 1)
            const c1 = clamp(Math.floor((Math.max(ax, bx) + half - x0) / cell), 0, cols - 1)
            const r0 = clamp(Math.floor((Math.min(az, bz) - half - z0) / cell), 0, rows - 1)
            const r1 = clamp(Math.floor((Math.max(az, bz) + half - z0) / cell), 0, rows - 1)
            for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
                const x = x0 + (c + 0.5) * cell, z = z0 + (r + 0.5) * cell
                const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1)
                if (Math.hypot(x - ax - dx * t, z - az - dz * t) <= half) this.v[r * cols + c] |= bit
            }
        }
    }
}
