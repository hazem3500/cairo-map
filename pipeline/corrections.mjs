// Reads the hand corrections in corrections/ (see corrections/README.md).

import fs from "node:fs"
import path from "node:path"

/** A small CSV reader: a header row, commas, double quotes around cells that hold commas or quotes. */
export function parseCsv(text) {
    const rows = []
    let row = [], cell = "", quoted = false
    for (let i = 0; i < text.length; i++) {
        const c = text[i]
        if (quoted) {
            if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ }
            else if (c === '"') quoted = false
            else cell += c
        } else if (c === '"') quoted = true
        else if (c === ",") { row.push(cell); cell = "" }
        else if (c === "\n" || c === "\r") {
            if (c === "\r" && text[i + 1] === "\n") i++
            row.push(cell)
            if (row.some(v => v !== "")) rows.push(row)
            row = []
            cell = ""
        } else cell += c
    }
    row.push(cell)
    if (row.some(v => v !== "")) rows.push(row)
    const [head, ...body] = rows
    return body.map(r => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])))
}

const ROOFS = new Set(["flat", "gabled", "hipped", "pyramidal", "dome", "onion", "skillion", "round"])
const USES = new Set(["building", "worship", "historic", "tower", "civic", "museum", "kiosk"])

export function loadCorrections(dir) {
    const read = f => fs.readFileSync(path.join(dir, f), "utf8")
    const features = new Map()
    const problems = []
    parseCsv(read("features.csv")).forEach((r, i) => {
        const line = i + 2
        if (!/^[nwr]\d+$/.test(r.osm)) return problems.push(`features.csv line ${line}: osm must look like w123, r456 or n789`)
        if (r.roof && !ROOFS.has(r.roof)) problems.push(`features.csv line ${line}: unknown roof "${r.roof}"`)
        if (r.use && !USES.has(r.use)) problems.push(`features.csv line ${line}: unknown use "${r.use}"`)
        for (const k of ["height", "min_height", "levels"]) if (r[k] && !Number.isFinite(Number(r[k]))) problems.push(`features.csv line ${line}: ${k} is not a number`)
        if (features.has(r.osm)) problems.push(`features.csv line ${line}: ${r.osm} is listed twice`)
        features.set(r.osm, r)
    })
    const added = JSON.parse(read("added.geojson")).features
    added.forEach((f, i) => {
        if (f.geometry?.type !== "Polygon") problems.push(`added.geojson feature ${i}: only Polygon is supported`)
        if (!Number.isFinite(Number(f.properties?.height))) problems.push(`added.geojson feature ${i}: needs a height in metres`)
    })
    const { landmarks } = JSON.parse(read("landmarks.json"))
    const { districts } = JSON.parse(read("districts.json"))
    const { plateaus } = JSON.parse(read("ground.json"))
    const { models, far = [], farGround = null } = JSON.parse(read("models.json"))
    // What a model replaces is hidden like any other hand correction, so the build log lists a ref that matched nothing.
    for (const m of models)
        for (const ref of m.replaces ?? []) {
            if (!/^[nwr]\d+$/.test(ref)) problems.push(`models.json ${m.id}: "${ref}" must look like w123, r456 or n789`)
            else if (!features.has(ref)) features.set(ref, { osm: ref, hide: "yes", note: `replaced by the model ${m.id}` })
        }
    if (problems.length) {
        for (const p of problems) console.error(`correction problem: ${p}`)
        process.exit(1)
    }
    return { features, added, landmarks, districts, plateaus, models, far, farGround, used: new Set() }
}
