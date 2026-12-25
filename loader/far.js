// Distant landmarks (docs/FORMAT.md, "Far landmarks"): hand-built models far outside the tiles, such as the Giza pyramids.
// They need no tiles and no ground layer: each stands on a plain patch of ground of its own, above a flat valley floor
// that runs out to the horizon. They are drawn without the scene's fog and hazed by hand instead, a little more the
// further the camera is, so they read as far away at any distance.

import * as THREE from "three"
import { buildModel } from "./model.js"

/** Haze strength 0 to `max` for a camera `d` metres away: 1 - exp(-d / range), scaled. */
export const hazeAt = (d, { range = 9000, max = 0.75 } = {}) => max * (1 - Math.exp(-d / range))

/**
 * @param manifest the map's manifest (`far`, `farGround`)
 * @param fetchJson (file) => parsed model file
 * @param haze colour of the sky the landmarks fade into (match the scene's background and fog)
 * @returns { group, update(cameraPosition) } or null when the map has no far landmarks
 */
export async function buildFarLandmarks(manifest, fetchJson, haze) {
    const list = manifest.far ?? []
    if (!list.length) return null
    const group = new THREE.Group(), tinted = []
    group.name = "far landmarks"
    const g = manifest.farGround
    if (g) {
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(g.size, g.size).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: g.colour }))
        floor.position.set(g.x ?? 0, g.y, g.z ?? 0)
        floor.name = "valley floor"
        group.add(floor)
    }
    for (const m of list) {
        const spec = await fetchJson(m.file)
        const model = buildModel(spec)
        const yaw = ((180 - m.heading) * Math.PI) / 180
        const at = new THREE.Group()
        at.name = `far ${m.id}`
        at.position.set(m.x, m.y, m.z)
        at.rotation.y = yaw
        at.add(model)
        if (m.plateau) {
            // The rock the pyramids stand on: a flat disc, with a cliff down to the valley floor.
            const { radius, colour, drop } = m.plateau, mat = new THREE.MeshLambertMaterial({ color: colour })
            const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.04, drop, 48, 1), mat)
            disc.position.y = -drop / 2 - 0.05
            disc.name = "plateau"
            at.add(disc)
            tinted.push({ mat, base: new THREE.Color(colour), m })
        }
        model.traverse(o => {
            if (!o.isMesh) return
            o.castShadow = o.receiveShadow = false
            tinted.push({ mat: o.material, base: o.material.color.clone(), m })
        })
        for (const t of tinted) if (t.m === m) t.mat.fog = false
        group.add(at)
        group.userData[m.id] = { x: m.x, y: m.y, z: m.z }
    }
    const tmp = new THREE.Vector3()
    const hazeColour = new THREE.Color(haze)
    const update = from => {
        for (const t of tinted) {
            tmp.set(t.m.x, t.m.y, t.m.z)
            const h = hazeAt(tmp.distanceTo(from), t.m.haze)
            t.mat.color.copy(t.base).multiplyScalar(1 - h)
            t.mat.emissive.copy(hazeColour).multiplyScalar(h)
            t.mat.emissiveIntensity = 1
        }
    }
    return { group, update }
}
