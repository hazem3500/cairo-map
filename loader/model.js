// Builds the three.js objects for one hand-made model (see docs/FORMAT.md "Models"): one mesh per material, standard
// materials with a little noise in roughness and colour so nothing reads as plastic.

import * as THREE from "three"
import { buildGeometry } from "./model-geometry.js"

const hash = n => {
    let x = Math.imul(n | 0, 0x9e3779b1) ^ 0x85ebca6b
    x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d)
    return ((x ^ (x >>> 12)) >>> 0) / 4294967296
}
const idHash = id => [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261)

/** The surface textures a material can name. `fine` is for smooth lead and alabaster: a faint grain, no visible blocks. */
const TEXTURES = { ashlar: { courses: true }, soft: {}, fine: { size: 64, cell: 8, amp: 0.05 } }

/** A small tileable noise texture: `courses` draws the thin dark joints of ashlar stone. Used for colour and roughness. */
function noiseTexture(seed, { courses = false, size = 128, cell = 32, amp = 0.3 } = {}) {
    const data = new Uint8Array(size * size * 4)
    const value = (x, y) => hash(seed + (((x % (size / cell)) + size / cell) % (size / cell)) * 7919 + (((y % (size / cell)) + size / cell) % (size / cell)) * 104729)
    for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
            const fx = x / cell, fy = y / cell, [ix, iy] = [Math.floor(fx), Math.floor(fy)], [tx, ty] = [fx - ix, fy - iy]
            const [sx, sy] = [tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)]
            let v = (value(ix, iy) * (1 - sx) + value(ix + 1, iy) * sx) * (1 - sy) + (value(ix, iy + 1) * (1 - sx) + value(ix + 1, iy + 1) * sx) * sy
            v = 1 - amp + amp * v + (hash(seed + x * 31 + y * 17) - 0.5) * amp * 0.1
            if (courses) {
                const row = Math.floor(y / 16), joint = y % 16 < 1 || (x + (row % 2) * 16) % 32 < 1
                if (joint) v *= 0.8
            }
            const k = (y * size + x) * 4
            data[k] = data[k + 1] = data[k + 2] = Math.max(0, Math.min(255, v * 255))
            data[k + 3] = 255
        }
    const tex = new THREE.DataTexture(data, size, size)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.colorSpace = THREE.NoColorSpace
    tex.needsUpdate = true
    return tex
}

/**
 * @param spec the parsed parts file
 * @param opts { terrain(x, z): ground height in model coordinates relative to the floor }
 * @returns a THREE.Group with `userData.triangles` and `userData.parts`
 */
export function buildModel(spec, opts = {}) {
    const geo = buildGeometry(spec, opts)
    const group = new THREE.Group()
    group.name = spec.name ?? "model"
    const byMaterial = new Map()
    for (const p of geo.parts) {
        if (!byMaterial.has(p.material)) byMaterial.set(p.material, [])
        byMaterial.get(p.material).push(p)
    }
    let seed = 1
    for (const [name, parts] of byMaterial) {
        const m = spec.materials[name], n = parts.reduce((s, p) => s + p.soup.pos.length, 0)
        const pos = new Float32Array(n), nor = new Float32Array(n), uv = new Float32Array((n / 3) * 2), col = new Float32Array(n)
        let o = 0, ou = 0
        const base = new THREE.Color(m.color)
        for (const p of parts) {
            const tint = 1 + (hash(idHash(p.id)) - 0.5) * (m.vary ?? 0.1)
            pos.set(p.soup.pos, o)
            nor.set(p.soup.nor, o)
            uv.set(p.soup.uv, ou)
            for (let i = 0; i < p.soup.pos.length; i += 3) {
                // Darker toward the floor, a touch lighter on upward faces: a cheap stand-in for dirt and light.
                const dirt = 1 - 0.18 * Math.min(1, Math.max(0, 1 - p.soup.pos[i + 1] / 6)), up = 1 + 0.05 * p.soup.nor[i + 1]
                // (a part standing below the floor, on lower ground, is as dirty as the floor at worst: the sum used to go negative, and black)
                col[o + i] = Math.min(1, base.r * tint * dirt * up)
                col[o + i + 1] = Math.min(1, base.g * tint * dirt * up)
                col[o + i + 2] = Math.min(1, base.b * tint * dirt * up)
            }
            o += p.soup.pos.length
            ou += p.soup.uv.length
        }
        const g = new THREE.BufferGeometry()
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3))
        g.setAttribute("normal", new THREE.BufferAttribute(nor, 3))
        g.setAttribute("uv", new THREE.BufferAttribute(uv, 2))
        g.setAttribute("color", new THREE.BufferAttribute(col, 3))
        g.computeBoundingSphere()
        const tex = m.texture ? noiseTexture(seed++ * 977, TEXTURES[m.texture]) : null
        const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
            vertexColors: true, roughness: m.roughness ?? 0.8, metalness: m.metalness ?? 0, roughnessMap: tex, map: tex,
            emissive: m.emissive ? new THREE.Color(m.emissive) : undefined, emissiveIntensity: m.emissive ? 0.35 : 0, side: m.double ? THREE.DoubleSide : THREE.FrontSide,
        }))
        mesh.name = name
        mesh.castShadow = true
        mesh.receiveShadow = true
        group.add(mesh)
    }
    group.userData = { triangles: geo.triangles, parts: geo.parts.length }
    return group
}
