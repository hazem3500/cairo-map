// The Nile: OSM maps it as a multipolygon whose member ways run far beyond the area. Clipped to the area they become
// open chains along both banks; this joins chains that share ends and closes the open ones along the area's edge.

import { runs } from "./geo.mjs"

export function riverRings(elements, project, rect) {
    let chains = []
    for (const e of elements) for (const r of runs(e.geometry, project)) if (r.length > 1) chains.push(r)
    const key = p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`
    const closedChain = c => key(c[0]) === key(c[c.length - 1])
    let joined = true
    while (joined) {
        joined = false
        const ends = new Map()
        for (let i = 0; i < chains.length && !joined; i++) {
            const c = chains[i]
            if (closedChain(c)) continue
            for (const [end, k] of [[0, key(c[0])], [1, key(c[c.length - 1])]]) {
                const other = ends.get(k)
                if (other && other.i !== i) {
                    const a = chains[other.i]
                    let merged
                    if (other.end === 1 && end === 0) merged = a.concat(c.slice(1))
                    else if (other.end === 0 && end === 1) merged = c.concat(a.slice(1))
                    else if (other.end === 1 && end === 1) merged = a.concat(c.slice().reverse().slice(1))
                    else merged = a.slice().reverse().concat(c.slice(1))
                    chains = chains.filter((_, j) => j !== i && j !== other.i)
                    chains.push(merged)
                    joined = true
                    break
                }
                ends.set(k, { i, end })
            }
        }
    }
    const closed = [], open = []
    for (const c of chains) {
        if (closedChain(c)) closed.push(c.slice(0, -1))
        else if (c.length > 4) open.push(c)
    }
    // Walk the rectangle's perimeter clockwise from the north-east corner, pairing chain ends in order: water lies
    // between ends 0-1, 2-3 and so on.
    const { x0, z0, x1, z1 } = rect
    const W = x1 - x0, H = z1 - z0, P = 2 * (W + H)
    const perim = (x, z) => {
        const d = [Math.abs(z - z0), Math.abs(x - x1), Math.abs(z - z1), Math.abs(x - x0)]
        const side = d.indexOf(Math.min(...d))
        if (side === 0) return W - (x - x0)
        if (side === 3) return W + (z - z0)
        if (side === 2) return W + H + (x - x0)
        return 2 * W + H + (z1 - z)
    }
    const corner = t => {
        t = ((t % P) + P) % P
        if (t <= W) return [x1 - t, z0]
        if (t <= W + H) return [x0, z0 + (t - W)]
        if (t <= 2 * W + H) return [x0 + (t - W - H), z1]
        return [x1, z1 - (t - 2 * W - H)]
    }
    const endpoints = []
    open.forEach((c, i) => {
        endpoints.push({ t: perim(...c[0]), chain: i, end: 0 })
        endpoints.push({ t: perim(...c[c.length - 1]), chain: i, end: 1 })
    })
    endpoints.sort((a, b) => a.t - b.t)
    const partner = new Map()
    for (let k = 0; k + 1 < endpoints.length; k += 2) {
        partner.set(endpoints[k], endpoints[k + 1])
        partner.set(endpoints[k + 1], endpoints[k])
    }
    const used = new Set()
    const rings = [...closed]
    for (const start of endpoints) {
        if (used.has(start)) continue
        const ring = []
        let at = start
        for (let guard = 0; guard < 400; guard++) {
            used.add(at)
            const c = open[at.chain]
            ring.push(...(at.end === 0 ? c : c.slice().reverse()))
            const other = endpoints.find(e => e.chain === at.chain && e.end !== at.end)
            used.add(other)
            const next = partner.get(other)
            if (!next) break
            let dt = next.t - other.t
            if (Math.abs(dt) > P / 2) dt -= Math.sign(dt) * P
            const steps = Math.max(1, Math.ceil(Math.abs(dt) / 100))
            for (let s = 0; s <= steps; s++) ring.push(corner(other.t + (dt * s) / steps))
            at = next
            if (at === start || used.has(at)) break
        }
        if (ring.length > 3) rings.push(ring)
    }
    return { rings, banks: chains }
}
