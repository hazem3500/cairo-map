// Used by tools/model-shots.sh: renders named views of one model alone (demo/model.html) to PNG.
import fs from "node:fs"
import { createRequire } from "node:module"
const { chromium } = createRequire(process.env.NODE_PATH + "/")("playwright")

const [, , base, file, outDir, ...names] = process.argv
const VIEWS = JSON.parse(fs.readFileSync(file.replace(/parts\.json$/, "views.json"), "utf8"))
fs.mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] })
for (const v of names.length ? names : Object.keys(VIEWS)) {
    const { from, to, fov = 45, w = 1200, h = 800, fog, floor, sun } = VIEWS[v]
    const page = await browser.newPage({ viewport: { width: w, height: h } })
    page.on("pageerror", e => console.error(`${v}: ${e.message}`))
    page.on("console", m => m.type() === "error" && console.error(`${v}: ${m.text()}`))
    await page.goto(`${base}?file=../${file}&from=${from}&to=${to}&fov=${fov}&w=${w}&h=${h}${fog ? `&fog=${fog}` : ""}${floor ? `&floor=${floor}` : ""}${sun ? `&sun=${sun}` : ""}`)
    await page.waitForFunction(() => window.cairoReady, null, { timeout: 60000 })
    await page.evaluate(() => window.cairoReady)
    await page.waitForTimeout(300)
    console.log(await page.title())
    const out = `${outDir}/${process.env.SHOT_PREFIX ?? ""}${v}.png`
    await page.screenshot({ path: out })
    console.log(out)
    await page.close()
}
await browser.close()
