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
    streetLevel(lines, map, g)
    if (g.slips.length) lines.push("", "## Tagging slips", "", "`min_height` at or above `height` (the map reads the height as the part's own):", "", ...g.slips.map(r => `- ${link(r)}`))
    if (g.landmarks.length) lines.push("", "## Landmarks not found by name", "", ...g.landmarks.map(l => `- ${l.name}`))
    fs.mkdirSync(new URL(".", `file://${file}`).pathname, { recursive: true })
    fs.writeFileSync(file, lines.join("\n") + "\n")
}

function uniqueBy(list, key) {
    const seen = new Set()
    return list.filter(x => !seen.has(key(x)) && seen.add(key(x)))
}

const length = r => {
    let l = 0
    for (let i = 0; i + 1 < r.pts.length; i++) l += Math.hypot(r.pts[i + 1][0] - r.pts[i][0], r.pts[i + 1][1] - r.pts[i][1])
    return l
}

/** What a street-level view needs and OSM does not have here yet. */
function streetLevel(lines, map, g) {
    const main = map.roads.filter(r => ["primary", "secondary", "tertiary"].includes(r.cls) && !r.deck && (r.name || r.nameAr))
    const metres = list => Math.round(list.reduce((a, r) => a + length(r), 0) / 1000)
    const noSize = main.filter(r => !r.info?.width && !r.info?.lanes), noWalk = main.filter(r => !r.info?.sidewalk)
    const byName = new Map()
    for (const r of noSize) {
        const key = r.name || r.nameAr
        const e = byName.get(key) ?? { m: 0, ref: r.osm, ar: r.nameAr }
        e.m += length(r)
        byName.set(key, e)
    }
    lines.push("", "## Street level", "",
        "A street-level view reads what each street, tree, lamp and shop is from OSM tags. Where they are missing the map draws the",
        "class default (a width by street class, no sidewalks, no trees, no lamps). Adding them from a survey or your own knowledge",
        "(never from Google or other maps) is what makes a street look like itself.", "",
        "### Streets: width, lanes and sidewalks", "",
        `Of ${main.length} named primary, secondary and tertiary street pieces (${metres(main)} km), ${noSize.length} (${metres(noSize)} km) have neither \`width\` nor \`lanes\`, and ${noWalk.length} (${metres(noWalk)} km) have no \`sidewalk\` tag (\`both\`, \`left\`, \`right\`, \`no\` or \`separate\`; a mapped \`highway=footway\` + \`footway=sidewalk\` also works). Longest without width or lanes:`, "",
        "| Street | Km | An OSM way of it |", "| --- | ---: | --- |",
        ...[...byName].sort((a, b) => b[1].m - a[1].m).slice(0, 15).map(([name, e]) => `| ${name}${e.ar && e.ar !== name ? ` (${e.ar})` : ""} | ${(e.m / 1000).toFixed(1)} | ${link(e.ref)} |`))
    const all = map.roads.filter(r => !r.deck && r.cls !== "rail" && r.cls !== "footway")
    const surface = all.filter(r => r.info?.surface).length, lit = all.filter(r => r.info?.lit).length
    lines.push("", `Across all ${all.length} street pieces: ${surface} have a \`surface\`, ${lit} a \`lit=yes\`, ${map.roads.filter(r => r.flags & 2).length} are one way. Cobbled and paved lanes in the old city have almost no \`surface\` tag.`)

    const per = new Map(g.districts.map(d => [d.index, { d, b: 0, trees: 0, lamps: 0, pois: 0, doors: 0 }]))
    const row = (x, z) => per.get(g.districtAt(x, z).index)
    for (const b of map.buildings) if (b.outline !== "filler" && !(b.flags & 1)) row(...b.pts[0]).b++
    for (const p of map.poles) if (p.kind === "tree" || p.kind === "palm") row(p.x, p.z).trees++
    for (const p of map.poles) if (p.kind === "lamp" && !p.y0) row(p.x, p.z).lamps++
    for (const p of map.pois) row(p.x, p.z).pois++
    for (const e of map.entrances) row(e.x, e.z).doors++
    lines.push("", "### Trees, lamps, places and doors by district", "",
        "Mapped nodes only (`natural=tree`, `highway=street_lamp`, shops and amenities, `entrance=*`). A real street has far more.", "",
        "| District | Buildings | Trees | Street lamps | Places | Entrances |", "| --- | ---: | ---: | ---: | ---: | ---: |",
        ...[...per.values()].filter(e => e.b).map(e => `| ${e.d.name} | ${e.b} | ${e.trees} | ${e.lamps} | ${e.pois} | ${e.doors} |`))
    const unnamed = map.pois.filter(p => !p.name && !p.nameAr), noAr = map.pois.filter(p => (p.name || p.nameAr) && !p.nameAr)
    lines.push("", "### Places without names", "",
        `${unnamed.length} of ${map.pois.length} mapped places (${[...new Set(unnamed.map(p => p.kind))].slice(0, 6).join(", ")}, ...) have no name, and ${noAr.length} more have no Arabic name (\`name:ar\`). A few metro stations without an English name: ` +
            (map.pois.filter(p => p.kind === "metro" && !p.name).map(p => link(p.osm)).join(", ") || "none") + ".")
}
