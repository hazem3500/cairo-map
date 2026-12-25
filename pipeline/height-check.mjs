// Our own error: the raster's height against every Cairo building in the area whose OSM height or floor count is
// mapped (the floors * 3.3 + 1.8 m the pipeline uses for floors), written to docs/height-check.md by every build.
// Open Buildings' published 1.5 m error was measured in North America, Europe and Japan, not here.

import fs from "node:fs"
import { area } from "./geo.mjs"
import { guessHeight } from "./buildings.mjs"
import { PERCENTILE, rasterHeight } from "./heights.mjs"

const ref = id => `[${id}](https://www.openstreetmap.org/${{ w: "way", r: "relation" }[id[0]]}/${id.slice(1)})`
const f1 = v => v.toFixed(1)
const sgn = v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1)
const median = a => {
    const s = [...a].sort((x, y) => x - y)
    return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN
}
const mean = a => a.reduce((x, y) => x + y, 0) / a.length
/** Mean absolute error, median absolute error and bias (mean signed error) of `value - truth`, in metres. */
const summary = errors => ({ n: errors.length, mae: mean(errors.map(Math.abs)), median: median(errors.map(Math.abs)), bias: mean(errors) })
const rounded = e => ({ n: e.n, mae: +e.mae.toFixed(1), median: +e.median.toFixed(1), bias: +e.bias.toFixed(1) })

/** `buildings` is every building before heights are read from the raster; nothing is changed. */
export function checkHeights(buildings, grid, ctx) {
    const known = buildings.filter(b => b.outline === "osm" && !(b.flags & 1) && (b.heightFrom === "osm-height" || b.heightFrom === "osm-levels"))
    const rows = []
    for (const b of known) {
        const a = Math.abs(area(b.pts))
        const r = rasterHeight(grid, b.pts, ctx.toUtm)
        const row = { id: b.osm, truth: b.height, tag: b.heightFrom === "osm-levels" ? `${b.levels} floors` : "height", use: b.use, area: a, raster: r && !r.saturated ? Math.round(r.value * 2) / 2 : null, why: !r ? "no building seen" : r.saturated ? "at the raster's cap" : "" }
        row.guess = guessHeight({}, b.use, ctx.districts[b.district], a, Number(b.osm.slice(1)))
        row.byQ = [0.25, 0.5, 0.75, 0.9].map(q => {
            const x = rasterHeight(grid, b.pts, ctx.toUtm, q)
            return x && !x.saturated ? x.value - b.height : null
        })
        rows.push(row)
    }
    rows.sort((x, y) => (x.id[0] === y.id[0] ? Number(x.id.slice(1)) - Number(y.id.slice(1)) : x.id < y.id ? 1 : -1))
    const used = rows.filter(r => r.raster !== null)
    const stats = {
        known: rows.length,
        compared: used.length,
        noSignal: rows.filter(r => r.why === "no building seen").length,
        atCap: rows.filter(r => r.why === "at the raster's cap").length,
        raster: rounded(summary(used.map(r => r.raster - r.truth))),
        districtGuess: rounded(summary(used.map(r => r.guess - r.truth))),
    }
    return { rows, used, stats }
}

export function writeHeightCheck(file, check, osmDate, all) {
    const { rows, used, stats: s } = check
    const sorted = a => [...a].sort((x, y) => x - y)
    const area50 = a => median(a.map(b => Math.abs(area(b.pts))))
    const real = all.filter(b => b.outline === "osm" && !(b.flags & 1))
    const big = rs => `${Math.round((100 * rs.filter(r => r.area > 1000).length) / rs.length)}%`
    const line = (name, e) => `| ${name} | ${e.n} | ${f1(e.mae)} m | ${f1(e.median)} m | ${sgn(e.bias)} m |`
    const head = ["| | Buildings | Mean absolute error | Median absolute error | Bias |", "| --- | ---: | ---: | ---: | ---: |"]
    const by = (name, pick) => line(name, summary(used.filter(pick).map(r => r.raster - r.truth)))
    const qs = [0.25, 0.5, 0.75, 0.9]
    const out = [
        "# How wrong the raster heights are in Cairo",
        "",
        `Written by \`npm run build\`. Buildings in this area that OpenStreetMap (as of ${osmDate.slice(0, 10)}) gives a \`height\` or \`building:levels\` for are`,
        "the only Cairo buildings with a known height we have, so each is read from the Google Open Buildings 2.5D Temporal raster",
        `(2023) the way every guessed building is, and compared. Floors count as floors × 3.3 + 1.8 m, as everywhere in the pipeline.`,
        "Google measured a mean absolute error of 1.5 m for the raster in North America, Europe and Japan; this is Cairo's.",
        "",
        `**${s.known} buildings are mapped with a height or floor count here; ${s.compared} could be compared.** ${s.noSignal} had no building in the raster, and ${s.atCap} read at its 100 m cap (these are the real towers, which stay with OSM): they are listed but not in the numbers.`,
        "",
        ...head,
        line(`Raster height (median of the building's cells)`, s.raster),
        line("For comparison: the district guess it replaces", s.districtGuess),
        "",
        "Bias is the mean of raster minus mapped height: a plus means the raster reads taller than OSM says.",
        "",
        "## Who is in the sample",
        "",
        `The mapped buildings are not a fair sample of Cairo. Their median footprint is ${Math.round(median(rows.map(r => r.area)))} m² against ${Math.round(area50(real))} m² for all OSM buildings here, and ${big(rows)} of them are larger than 1,000 m²: mappers add heights to landmarks, hotels, offices and large blocks first. The error on small houses and informal buildings, where most guesses are made, is not measured by this. OSM floor counts can also be off (a ground floor taller than 3.3 m, a missed mezzanine), so part of what shows as error is the reference's.`,
        "",
        "## By size, tagging and height",
        "",
        ...head,
        by("Footprint under 300 m²", r => r.area < 300),
        by("300 to 1,000 m²", r => r.area >= 300 && r.area < 1000),
        by("Over 1,000 m²", r => r.area >= 1000),
        by("Mapped `height`", r => r.tag === "height"),
        by("Mapped floors", r => r.tag !== "height"),
        by("Mapped under 15 m", r => r.truth < 15),
        by("Mapped 15 to 30 m", r => r.truth >= 15 && r.truth < 30),
        by("Mapped 30 m and over", r => r.truth >= 30),
        "",
        "## Why the median of the cells",
        "",
        "A higher value of the cells inside the outline (the 90th percentile, say) reads taller than OSM here, probably because the raster is blurred over about 4 m, so a tall neighbour bleeds into a block's edge cells. The percentile was chosen by comparing these on the buildings with an even OSM id and checking the odd ones: the median had the lowest mean error on the first and was within 0.1 m of the lowest on the second. It was still picked on this same sample, so the error above is a little optimistic.",
        "",
        "| Percentile of the cells | Buildings | Mean absolute error | Median absolute error | Bias |",
        "| --- | ---: | ---: | ---: | ---: |",
        ...qs.map((q, i) => {
            const e = rows.map(r => r.byQ[i]).filter(v => v !== null)
            const x = summary(e)
            return `| ${Math.round(q * 100)}th${q === PERCENTILE ? " (used)" : ""} | ${x.n} | ${f1(x.mae)} m | ${f1(x.median)} m | ${sgn(x.bias)} m |`
        }),
        "",
        "## Every building compared",
        "",
        "| OSM | Use | Footprint | Mapped | Raster | Error |",
        "| --- | --- | ---: | ---: | ---: | ---: |",
        ...rows.map(r => `| ${ref(r.id)} | ${r.use} | ${Math.round(r.area)} m² | ${f1(r.truth)} m (${r.tag}) | ${r.raster === null ? r.why : f1(r.raster) + " m"} | ${r.raster === null ? "" : sgn(r.raster - r.truth) + " m"} |`),
        "",
    ]
    fs.writeFileSync(file, out.join("\n"))
}
