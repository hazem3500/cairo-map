// Writes docs/osm-gaps.md: what OpenStreetMap is missing in this area, so people can fix it there (and every map that
// uses OSM gets better, this one on the next rebuild).

import fs from "node:fs"

const link = ref => `[${ref}](https://www.openstreetmap.org/${{ n: "node", w: "way", r: "relation" }[ref[0]]}/${ref.slice(1)})`
const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : "–")

export function writeGaps(file, map, g) {
    const real = map.buildings.filter(b => (b.outline === "osm" || b.outline === "by-hand") && !(b.flags & 1))
    const lines = [
        "# What OpenStreetMap is missing here",
        "",
        `Written by \`npm run build\` from OpenStreetMap as of ${g.date.slice(0, 10)}. Fixing these in OSM itself (with`,
        "your own knowledge or a survey, never copied from Google or other maps) improves every map built on OSM; this",
        "one picks it up on its next rebuild. Start at https://www.openstreetmap.org and press Edit.",
        "",
        "## Building heights by district",
        "",
        "Add `building:levels` (floors above ground) or `height` (metres) to buildings you know.",
        "",
        "| District | Mapped buildings | With a height or floor count |",
        "| --- | ---: | ---: |",
    ]
    for (const d of g.districts) {
        const here = real.filter(b => b.district === d.index)
        const known = here.filter(b => b.heightFrom !== "guessed" && b.heightFrom !== "open-buildings").length
        lines.push(`| ${d.name} | ${here.length} | ${known} (${pct(known, here.length)}) |`)
    }
    const byStreet = new Map()
    for (const b of map.buildings) {
        if (b.outline !== "filler" || !b.street?.osm) continue
        const key = b.street.name || b.street.nameAr || b.street.osm
        const e = byStreet.get(key) ?? { n: 0, ref: b.street.osm }
        e.n++
        byStreet.set(key, e)
    }
    lines.push("", "## Streets with the most frontage and no building outlines", "",
        "Here the map invents plain blocks. Drawing the real buildings along these streets in OSM replaces them.", "",
        "| Street | Invented blocks | An OSM way of it |", "| --- | ---: | --- |")
    for (const [name, e] of [...byStreet].sort((a, b) => b[1].n - a[1].n).slice(0, 25)) lines.push(`| ${name} | ${e.n} | ${link(e.ref)} |`)

    const named = map.roads.filter(r => r.name || r.nameAr)
    const noAr = named.filter(r => !r.nameAr), noEn = named.filter(r => !r.name)
    lines.push("", "## Street names", "",
        `${named.length} named street pieces: ${noAr.length} have no Arabic name (\`name\` or \`name:ar\`), ${noEn.length} have no English one (\`name:en\`).`, "",
        "A few without English names:", "", ...uniqueBy(noEn, r => r.nameAr).slice(0, 15).map(r => `- ${r.nameAr} ${link(r.osm)}`))

    lines.push("", "## Mosques with no minaret mapped", "",
        `${g.noMinaret.length} mosques have no minaret in OSM, so the map guesses one at a corner. Map it as a node or a`,
        "small way with `man_made=tower` + `tower:type=minaret` (and a `height` if you know it).", "",
        ...g.noMinaret.slice(0, 20).map(b => `- ${b.name || b.nameAr || "Mosque"} ${link(b.osm)}`))
    if (g.slips.length) lines.push("", "## Tagging slips", "", "`min_height` at or above `height` (the map reads the height as the part's own):", "", ...g.slips.map(r => `- ${link(r)}`))
    if (g.landmarks.length) lines.push("", "## Landmarks not found by name", "", ...g.landmarks.map(l => `- ${l.name}`))
    fs.mkdirSync(new URL(".", `file://${file}`).pathname, { recursive: true })
    fs.writeFileSync(file, lines.join("\n") + "\n")
}

function uniqueBy(list, key) {
    const seen = new Set()
    return list.filter(x => !seen.has(key(x)) && seen.add(key(x)))
}
