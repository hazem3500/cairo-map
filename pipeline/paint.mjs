// What OpenStreetMap says about a building's looks: building:colour, roof:colour and building:material. These win
// over any district default. Almost nothing is tagged here (see docs/osm-gaps.md), so most buildings take their
// district's palette.

import { Material } from "../loader/format.js"

const NAMED = {
    white: 0xf2efe6, grey: 0x9a9a96, gray: 0x9a9a96, beige: 0xd9c8a5, cream: 0xefe2c3, tan: 0xc2a57a, brown: 0x8a6044, red: 0xb5503c,
    orange: 0xd98a45, yellow: 0xe0c060, pink: 0xe0a8a0, green: 0x6f8f5f, blue: 0x5f86a8, black: 0x3a3836, sand: 0xd8c08c, terracotta: 0xb9694a, ochre: 0xc89a3c,
}
const MATERIAL = [
    [/brick/, "brick"], [/stone|sandstone|limestone|marble|granite/, "stone"], [/concrete|cement/, "concrete"],
    [/plaster|stucco|render/, "plaster"], [/glass/, "glass"], [/wood|timber/, "wood"], [/metal|steel|copper|aluminium|iron/, "metal"],
]

/** A colour tag as 0xRRGGBB: "#rrggbb", "#rgb" or a common colour name; -1 for anything else. */
export function colourOf(v) {
    const s = String(v ?? "").trim().toLowerCase()
    let m = s.match(/^#([0-9a-f]{6})$/)
    if (m) return parseInt(m[1], 16)
    m = s.match(/^#([0-9a-f]{3})$/)
    if (m) return parseInt([...m[1]].map(c => c + c).join(""), 16)
    return NAMED[s] ?? -1
}

/** The material tag as an index into Material (0 when absent or unknown). */
export function materialOf(v) {
    const s = String(v ?? "").toLowerCase()
    const hit = MATERIAL.find(([re]) => re.test(s))
    return hit ? Material.indexOf(hit[1]) : 0
}

/** { wall, roof, material } for a tag set, or null when it says nothing about looks. */
export function paintOf(t) {
    const wall = colourOf(t["building:colour"]), roof = colourOf(t["roof:colour"])
    const material = materialOf(t["building:material"])
    return wall < 0 && roof < 0 && !material ? null : { wall, roof, material }
}
