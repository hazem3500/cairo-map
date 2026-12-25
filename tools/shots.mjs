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
    const jpg = process.env.SHOT_EXT === "jpg"
    const file = `${outDir}/${process.env.SHOT_PREFIX ?? ""}${v}.${jpg ? "jpg" : "png"}`
    await page.screenshot({ path: file, timeout: 120000, ...(jpg ? { type: "jpeg", quality: 86 } : {}) })
    console.log(file)
    await page.close()
}
await browser.close()
