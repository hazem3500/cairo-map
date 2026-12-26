// Street level (format 1.4): trees and palms as instanced shapes, lamps with heads, metro signs, doors on building walls,
// speed bumps and zebra crossings, sidewalks and surfaces from what OSM tags, and pins for places. Everything here is cheap:
// one shared geometry per shape, one InstancedMesh per tile and kind.

import * as THREE from "three"
import { Mesher } from "./mesh.js"

const rgb = hex => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255]
const shared = {}

/** A tree of unit height whose crown is one unit wide: scale it by (crown radius, height, crown radius). */
function treeGeometry() {
    const m = new Mesher()
    m.cylinder(0, 0, 0.09, 0.06, 0, 0.5, rgb(0x6b5238), 5)
    const leaf = rgb(0x6f8c45)
    m.cylinder(0, 0, 0.6, 1, 0.3, 0.52, leaf, 7, 0.75)
    m.cylinder(0, 0, 1, 0.72, 0.52, 0.76, leaf, 7, 0.85)
    m.cylinder(0, 0, 0.72, 0, 0.76, 1, leaf.map(v => v * 1.08), 7, 0.9)
    return m.geometry()
}
function palmGeometry() {
    const m = new Mesher()
    m.cylinder(0, 0, 0.05, 0.035, 0, 0.84, rgb(0x8a7253), 5)
    const leaf = rgb(0x5d8a3a), n = 8
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), w = 0.16
        const top = [0, 0.86, 0], tip = [c, 0.7, s], mid = [c * 0.5 + -s * w, 0.9, s * 0.5 + c * w], mid2 = [c * 0.5 + s * w, 0.9, s * 0.5 - c * w]
        m.tri(top, mid, tip, leaf)
        m.tri(top, tip, mid2, leaf)
        m.tri(top, tip, mid, leaf.map(v => v * 0.8))
        m.tri(top, mid2, tip, leaf.map(v => v * 0.8))
    }
    return m.geometry()
}
function pinGeometry() {
    const m = new Mesher()
    m.cylinder(0, 0, 0.05, 0.05, 0, 2.6, [0.35, 0.33, 0.3], 4)
    m.cylinder(0, 0, 0.45, 0.45, 2.6, 3, [1, 1, 1], 8, 0.8)
    m.cylinder(0, 0, 0.45, 0, 3, 3.5, [1, 1, 1], 8, 0.9)
    return m.geometry()
}
const geo = (name, make) => {
    if (!shared[name]) {
        shared[name] = make()
        shared[name].userData.shared = true
    }
    return shared[name]
}
const leafMaterial = new THREE.MeshLambertMaterial({ vertexColors: true })

function instances(group, name, geometry, list, shadow) {
    if (!list.length) return
    const mesh = new THREE.InstancedMesh(geometry, leafMaterial, list.length)
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color()
    list.forEach((it, i) => {
        m.compose(new THREE.Vector3(it.x, it.y, it.z), q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, it.yaw ?? 0), new THREE.Vector3(it.sx, it.sy, it.sz))
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, c.setRGB(...it.col))
    })
    mesh.name = name
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    mesh.frustumCulled = false // the tile's own extent is not known to the instances
    mesh.userData.sharedGeometry = true
    group.add(mesh)
}

/** An upright box centred on (x, z), w across and d along the direction `yaw` (radians), from y0 to y1. */
export function prism(mesher, x, z, w, d, yaw, y0, y1, col) {
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const ring = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c])
    mesher.walls(ring, y0, y1, col, 0.8)
    mesher.cap(ring, y1, col)
}

/** The nearest street of a tile to a point, with the point's distance: { road, d, angle } or null. */
function nearestRoad(roads, x, z, max, keep = () => true) {
    let best = null
    for (const r of roads) {
        if (r.deck || !keep(r)) continue
        const p = r.pts
        for (let i = 0; i + 3 < p.length; i += 2) {
            const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l2 = dx * dx + dz * dz || 1e-9
            const t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / l2))
            const d = Math.hypot(x - (p[i] + dx * t), z - (p[i + 1] + dz * t))
            if (d <= max && (!best || d < best.d)) best = { road: r, d, angle: Math.atan2(dz, dx), x: p[i] + dx * t, z: p[i + 1] + dz * t }
        }
    }
    return best
}

/** A street's colour: its surface or access when OSM says (cobbles, paving stones, dirt, pedestrian-only), else its class. */
export function roadColour(r, pal) {
    const s = r.info?.surface
    if (s && pal.surface[s]) return pal.surface[s]
    if (r.info?.access === "pedestrian" && r.cls !== "footway") return pal.surface.paving
    return pal.road[r.cls] ?? pal.road.other
}

/** The line moved `d` metres to the left of its direction (a flat [x, z, ...] array), turning smoothly at bends. */
function offsetLine(p, d) {
    const out = []
    const n = p.length / 2
    for (let i = 0; i < n; i++) {
        const [a, b] = [Math.max(0, i - 1), Math.min(n - 1, i + 1)]
        const dx = p[b * 2] - p[a * 2], dz = p[b * 2 + 1] - p[a * 2 + 1], l = Math.hypot(dx, dz) || 1
        out.push(p[i * 2] - (dz / l) * d, p[i * 2 + 1] + (dx / l) * d)
    }
    return out
}

const PAVED = new Set(["primary", "secondary", "tertiary", "unclassified", "residential", "living_street"])

/**
 * A raised paving strip along each side of a street, with a kerb. Where OSM maps a sidewalk (sidewalk=both, left or right)
 * it is drawn as mapped; on a wider town street with no sidewalk tag, both sides get one (nothing is drawn where it says "no"
 * or "separate": a lane, a ramp or a street with its own footway). The mesher's `kind` is set to paving for the strip.
 */
export function sidewalks(mesher, r, pal, g) {
    let s = r.info?.sidewalk
    if (!s && PAVED.has(r.cls) && r.half >= 3) s = "both"
    if (!s || s === "no" || s === "separate" || r.deck || r.cls === "footway" || r.cls === "rail") return
    const kind = mesher.kind
    for (const [side, d] of [["left", -1], ["right", 1]]) {
        if (s !== "both" && s !== side) continue
        mesher.kind = 2
        mesher.ribbon(offsetLine(r.pts, d * (r.half + 0.9)), 0.9, 0.3, rgb(pal.sidewalk), g)
        mesher.kerb(offsetLine(r.pts, d * r.half), 0.2 + r.half * 0.01, 0.3, d, rgb(pal.kerb), g)
    }
    mesher.kind = kind
}

/** A dashed white line down the middle of a two-way town street at least 7 m wide. */
export function laneMarks(mesher, r, pal, g) {
    if (r.deck || !PAVED.has(r.cls) || r.half < 3.5 || r.flags & 2 || r.info?.surface === "cobble" || r.info?.surface === "paving" || r.info?.access === "pedestrian") return
    const y = 0.2 + r.half * 0.01 + 0.03, col = rgb(pal.stripe).map(v => v * 0.92), p = r.pts
    let along = 0 // metres into the 9 m pattern: 3 on, 6 off
    for (let i = 0; i + 3 < p.length; i += 2) {
        const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz)
        for (let t = 0; t < l; ) {
            const phase = along % 9, on = phase < 3, run = Math.min(l - t, (on ? 3 : 9) - phase)
            if (on && run > 0.3) mesher.ribbon([p[i] + (dx * t) / l, p[i + 1] + (dz * t) / l, p[i] + (dx * (t + run)) / l, p[i + 1] + (dz * (t + run)) / l], 0.08, y, col, g)
            t += run
            along += run
        }
    }
}

/** Zebra crossings and speed bumps, lying across the street they are mapped on. */
export function streetMarks(mesher, tile, pal, g) {
    for (const k of tile.marks) {
        if (k.kind !== "crossing" && k.kind !== "bump" && k.kind !== "hump" && k.kind !== "table" && k.kind !== "cushion") continue
        const near = nearestRoad(tile.roads, k.x, k.z, 8, r => r.cls !== "footway" && r.cls !== "rail" && r.cls !== "pedestrian")
        if (!near) continue
        const half = near.road.half, y = (g ? g(k.x, k.z) : 0) + 0.22 + half * 0.01, yaw = -near.angle
        if (k.kind === "crossing") {
            // Stripes run along the traffic and repeat across the street.
            const c = Math.cos(near.angle), s = Math.sin(near.angle)
            for (let a = -half + 0.5; a <= half - 0.4; a += 0.9) prism(mesher, k.x - s * a, k.z + c * a, 3.2, 0.45, yaw, y, y + 0.03, rgb(pal.stripe))
        } else prism(mesher, k.x, k.z, 0.7, half * 2, yaw, y, y + 0.1, rgb(pal.bump))
    }
}

/** Doors where OSM maps an entrance on a building's outline: a dark panel on the wall, facing out. */
export function doors(mesher, b, g, pal) {
    const p = b.pts, n = p.length / 2
    for (const e of b.entrances ?? []) {
        let best = null
        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n, dx = p[j * 2] - p[i * 2], dz = p[j * 2 + 1] - p[i * 2 + 1], l2 = dx * dx + dz * dz || 1e-9
            const t = Math.max(0, Math.min(1, ((e.x - p[i * 2]) * dx + (e.z - p[i * 2 + 1]) * dz) / l2)), d = Math.hypot(e.x - (p[i * 2] + dx * t), e.z - (p[i * 2 + 1] + dz * t))
            if (!best || d < best.d) best = { d, dx, dz }
        }
        if (!best || best.d > 3.5) continue
        const l = Math.hypot(best.dx, best.dz) || 1
        let nx = best.dz / l, nz = -best.dx / l // a normal of the wall; flip it to point out of the building
        if (insideRing(p, e.x + nx * 0.6, e.z + nz * 0.6)) [nx, nz] = [-nx, -nz]
        const main = e.kind === "main", w = main ? 1.8 : 1.1, h = main ? 2.6 : 2.2, y = (g ? g(e.x, e.z) : 0) + 0.02
        prism(mesher, e.x + nx * 0.06, e.z + nz * 0.06, w, 0.2, Math.atan2(best.dz, best.dx), y, y + h, rgb(main ? pal.door.main : pal.door.other))
    }
}
function insideRing(p, x, z) {
    let c = false
    const n = p.length / 2
    for (let i = 0, j = n - 1; i < n; j = i++) {
        const [xi, zi, xj, zj] = [p[i * 2], p[i * 2 + 1], p[j * 2], p[j * 2 + 1]]
        if (zi > z !== zj > z && x < xi + ((z - zi) * (xj - xi)) / (zj - zi)) c = !c
    }
    return c
}

/** A red sign on a post at each metro entrance, a taller one at each station. */
export function metroSigns(mesher, pois, g, pal) {
    for (const p of pois) {
        if (p.kind !== "metro_entrance" && p.kind !== "metro") continue
        const y = g ? g(p.x, p.z) : 0, h = p.kind === "metro" ? 5.5 : 3.6
        mesher.cylinder(p.x, p.z, 0.07, 0.07, y, y + h, rgb(pal.pole.lamp), 5)
        prism(mesher, p.x, p.z, 1.1, 0.14, 0, y + h - 0.2, y + h + 0.9, rgb(pal.metro))
    }
}

/** Trees and palms (poles of those kinds) as two instanced meshes. */
export function trees(group, poles, g) {
    const list = { tree: [], palm: [] }
    for (const p of poles) {
        if (p.kind !== "tree" && p.kind !== "palm") continue
        const h = p.y1 - p.y0, crown = p.kind === "palm" ? Math.max(1.6, h * 0.3) : Math.min(4.8, Math.max(1.3, h * 0.34))
        const t = Math.abs(Math.sin(p.x * 12.9898 + p.z * 78.233)) // a fixed variation per place
        const k = 0.82 + t * 0.34
        list[p.kind].push({ x: p.x, y: (g ? g(p.x, p.z) : 0) + p.y0, z: p.z, sx: crown, sy: h, sz: crown, yaw: t * 6.28, col: [k, k, k * 0.96] })
    }
    instances(group, "trees", geo("tree", treeGeometry), list.tree, true)
    instances(group, "palms", geo("palm", palmGeometry), list.palm, true)
}

/** A pin for each place (opts.showPois), coloured by kind. It stands on the kerb in front of the place, so a building does not hide it. */
export function pins(group, tile, g, pal) {
    const list = tile.pois.filter(p => p.kind !== "metro_entrance" && p.kind !== "metro").map(p => {
        const near = nearestRoad(tile.roads, p.x, p.z, 45, r => r.cls !== "rail")
        let [x, z] = [p.x, p.z]
        if (near) {
            const dx = p.x - near.x, dz = p.z - near.z, l = Math.hypot(dx, dz) || 1, front = Math.min(l, near.road.half + 0.6)
            ;[x, z] = [near.x + (dx / l) * front, near.z + (dz / l) * front]
        }
        return { x, y: (g ? g(x, z) : 0) + 0.3, z, sx: 1.6, sy: 1.6, sz: 1.6, col: rgb(pal.poi[p.kind] ?? pal.poi.other) }
    })
    instances(group, "places", geo("pin", pinGeometry), list, false)
}
