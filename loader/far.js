// Distant landmarks (docs/FORMAT.md, "Far landmarks"): hand-built models far outside the tiles, such as the Giza pyramids.
// They need no tiles and no ground layer: each stands on a plain patch of ground of its own, above a flat valley floor
// that runs out to the horizon. The scene's fog stops well short of them, so their materials carry their own haze: each
// pixel blends toward the sky colour the further it is from the camera, the same way for the pyramids, the rock they
// stand on and the valley floor, so the whole group fades together and reads as far away.

import * as THREE from "three"
import { buildModel } from "./model.js"
export { hazeAt } from "./haze.js"

/** Swaps the scene fog in a material for this haze (a uniform pair per material; the sky colour is in output colour space). */
export function hazed(mat, haze, { range = 16000, max = 0.7 } = {}) {
    mat.fog = false
    mat.onBeforeCompile = shader => {
        const c = haze.getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace)
        shader.uniforms.farHaze = { value: new THREE.Vector3(c.r, c.g, c.b) }
        shader.uniforms.farHazeShape = { value: new THREE.Vector2(range, max) }
        shader.fragmentShader = shader.fragmentShader
            .replace("void main() {", "uniform vec3 farHaze;\nuniform vec2 farHazeShape;\nvoid main() {")
            .replace("#include <fog_fragment>", "gl_FragColor.rgb = mix(gl_FragColor.rgb, farHaze, farHazeShape.y * (1.0 - exp(-length(vViewPosition) / farHazeShape.x)));")
    }
    mat.customProgramCacheKey = () => `far-haze-${range}-${max}`
    return mat
}

/**
 * @param manifest the map's manifest (`far`, `farGround`)
 * @param fetchJson (file) => parsed model file
 * @param haze colour of the sky the landmarks fade into (match the scene's background)
 * @returns { group } or null when the map has no far landmarks
 */
export async function buildFarLandmarks(manifest, fetchJson, haze) {
    const list = manifest.far ?? []
    if (!list.length) return null
    const sky = new THREE.Color(haze), group = new THREE.Group()
    group.name = "far landmarks"
    const g = manifest.farGround
    if (g) {
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(g.size, g.size).rotateX(-Math.PI / 2), hazed(new THREE.MeshLambertMaterial({ color: g.colour }), sky, g.haze))
        floor.position.set(g.x ?? 0, g.y, g.z ?? 0)
        floor.name = "valley floor"
        group.add(floor)
    }
    for (const m of list) {
        const model = buildModel(await fetchJson(m.file))
        const at = new THREE.Group()
        at.name = `far ${m.id}`
        at.position.set(m.x, m.y, m.z)
        at.rotation.y = ((180 - m.heading) * Math.PI) / 180
        at.add(model)
        if (m.plateau) {
            // The rock the pyramids stand on: a flat top with a long, gentle slope down to the valley floor. It fades like
            // the floor, not like the pyramids, so from the city it melts into the plain instead of reading as a disc.
            const { radius, colour, drop } = m.plateau
            const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius + drop * 25, drop, 96, 1), hazed(new THREE.MeshLambertMaterial({ color: colour }), sky, g?.haze ?? m.haze))
            disc.position.y = -drop / 2 - 0.05
            disc.name = "plateau"
            at.add(disc)
        }
        model.traverse(o => {
            if (!o.isMesh) return
            o.castShadow = o.receiveShadow = false
            hazed(o.material, sky, m.haze)
        })
        group.add(at)
    }
    return { group }
}
