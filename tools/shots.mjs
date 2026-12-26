// Used by tools/shots.sh: opens the demo at each named view and saves a screenshot once its tiles have loaded.
import fs from "node:fs"
import { createRequire } from "node:module"
const { chromium } = createRequire(process.env.NODE_PATH + "/")("playwright")

const [, , base, outDir, ...names] = process.argv
const views = names.length ? names : ["tahrir", "corniche", "citadel", "home", "giza"]
const size = { width: Number(process.env.SHOT_W) || 1600, height: Number(process.env.SHOT_H) || 1000 }
fs.mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] })
for (const v of views) {
    const page = await browser.newPage({ viewport: size })
    page.on("pageerror", e => console.error(`${v}: ${e.message}`))
    await page.goto(`${base}?view=${v}${process.env.SHOT_QUERY ?? ""}`)
    await page.waitForFunction(() => window.cairoReady, null, { timeout: 60000 })
    await page.evaluate(() => window.cairoReady)
    await page.waitForTimeout(500)
    // Cost of the view: draw calls and triangles of one frame, and the mean time of 6 frames (software rendering here, so
    // compare runs, not absolute numbers), then the same with plain vertex-colour materials: the gap is the shaders' share.
    const cost = await page.evaluate(async () => {
        const { renderer, scene, camera, THREE } = window.cairo
        const gl = renderer.getContext(), px = new Uint8Array(4)
        const time = () => {
            for (let i = 0; i < 3; i++) {
                renderer.render(scene, camera) // warm-up: the first frames with a new program are slow in software rendering
                gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
            }
            const t0 = performance.now()
            for (let i = 0; i < 6; i++) {
                renderer.render(scene, camera)
                gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) // waits for the frame to finish
            }
            return Math.round((performance.now() - t0) / 6)
        }
        renderer.render(scene, camera)
        const { calls, triangles } = renderer.info.render
        const ms = time(), plain = new THREE.MeshLambertMaterial({ vertexColors: true }), own = new Map()
        const swap = names => scene.traverse(o => {
            if (!o.isMesh || !(o.name === "buildings" || o.name === "ground")) return
            if (!own.has(o)) own.set(o, o.material)
            o.material = names.includes(o.name) ? plain : own.get(o)
        })
        swap(["buildings"])
        const noFacades = time()
        swap(["ground"])
        const noGround = time()
        swap(["buildings", "ground"])
        const plainMs = time()
        swap([])
        return { calls, triangles, ms, noFacades, noGround, plainMs, again: time() }
    })
    console.log(`${v}: ${cost.calls} draw calls, ${cost.triangles} triangles, ${cost.ms} ms/frame (plain buildings: ${cost.noFacades}, plain ground: ${cost.noGround}, both plain: ${cost.plainMs}, shaders again: ${cost.again})`)
    const jpg = process.env.SHOT_EXT === "jpg"
    const file = `${outDir}/${process.env.SHOT_PREFIX ?? ""}${v}.${jpg ? "jpg" : "png"}`
    await page.screenshot({ path: file, timeout: 120000, ...(jpg ? { type: "jpeg", quality: 86 } : {}) })
    console.log(file)
    await page.close()
}
await browser.close()
