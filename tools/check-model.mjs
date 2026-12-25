// Checks a model's parts file: gaps, intersections, floating and sunk parts, triangle count.
//   node tools/check-model.mjs models/citadel/parts.json            (flat ground)
// Exits 1 with the list of problems. The same check runs in `npm test`.
import fs from "node:fs"
import { buildGeometry } from "../loader/model-geometry.js"
import { checkModel } from "../loader/model-check.js"

const file = process.argv[2]
if (!file) { console.error("usage: node tools/check-model.mjs <model.json>"); process.exit(2) }
const spec = JSON.parse(fs.readFileSync(file, "utf8"))
const g = buildGeometry(spec)
const r = checkModel(spec, g)
const byKind = {}
for (const p of g.parts) byKind[p.group] = (byKind[p.group] ?? 0) + p.tris
console.log(`${spec.name}: ${r.parts} parts, ${r.triangles} triangles (budget ${r.budget})`)
console.log(Object.entries(byKind).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `  ${k}: ${v}`).join("\n"))
if (r.problems.length) { console.error(`${r.problems.length} problems:\n  ` + r.problems.join("\n  ")); process.exit(1) }
console.log("no gaps, cuts, floating or sunk parts")
