// Hand-built models (corrections/models.json): checks each parts file against the ground it will stand on, and copies it
// to data/models/ with its place on the map. A model that fails its own checks stops the build.

import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { buildGeometry } from "../loader/model-geometry.js"
import { checkModel } from "../loader/model-check.js"
import { Ground } from "../loader/ground.js"

const RAD = Math.PI / 180

/** Where a model's own frame lands on the map: position, the ground there, and a terrain(x, z) in its own frame. */
export function placement(m, project, ground) {
    const [x, z] = project(...m.at), yaw = (180 - m.heading) * RAD, y = ground.sample(x, z)
    const terrain = (lx, lz) => ground.sample(x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)) - y
    return { x, z, y, yaw, terrain }
}

/** The rectangle a model clears of Open Buildings footprints, as a ring in map metres (empty if it names none). */
export function clearRing(m, project) {
    if (!m.clear) return null
    const [x, z] = project(...m.at), yaw = (180 - m.heading) * RAD, [[x0, x1], [z0, z1]] = [m.clear.x, m.clear.z]
    return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([lx, lz]) => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)])
}

export function buildModels(models, { root, dir, project, groundData }) {
    const ground = new Ground(groundData), out = []
    fs.rmSync(path.join(dir, "models"), { recursive: true, force: true })
    for (const m of models) {
        const spec = JSON.parse(fs.readFileSync(path.join(root, m.file), "utf8"))
        const at = placement(m, project, ground)
        const geometry = buildGeometry(spec, { terrain: at.terrain })
        const check = checkModel(spec, geometry, { terrain: at.terrain })
        if (check.problems.length) {
            console.error(`model ${m.id} fails its checks:\n  ${check.problems.join("\n  ")}`)
            process.exit(1)
        }
        const bytes = Buffer.from(JSON.stringify(spec))
        fs.mkdirSync(path.join(dir, "models"), { recursive: true })
        fs.writeFileSync(path.join(dir, "models", `${m.id}.json`), bytes)
        console.log(`Model ${m.id}: ${check.parts} parts, ${check.triangles} triangles (budget ${check.budget}), no gaps, cuts or floating parts; stands ${at.y.toFixed(1)} m above Tahrir`)
        out.push({
            id: m.id, name: m.name, ar: m.ar, file: `models/${m.id}.json`, bytes: bytes.length, sha256: crypto.createHash("sha256").update(bytes).digest("hex"),
            x: +at.x.toFixed(2), z: +at.z.toFixed(2), heading: m.heading, triangles: check.triangles, replaces: m.replaces ?? [], ...(m.part ? { part: m.part } : {}),
            licence: "ODbL-1.0", sources: path.posix.join(path.posix.dirname(m.file), "SOURCES.md"),
        })
    }
    return out
}

/**
 * Far landmarks (corrections/models.json `far`): models outside the tiles that stand on a plain patch of ground of their
 * own, `above` Tahrir by a stated number of metres. Checked on flat ground like any model; they replace nothing.
 */
export function buildFar(far, { root, dir, project, groundData, floorY = -20 }) {
    const out = [], ground = groundData && new Ground(groundData)
    for (const m of far) {
        const spec = JSON.parse(fs.readFileSync(path.join(root, m.file), "utf8"))
        const check = checkModel(spec, buildGeometry(spec))
        if (check.problems.length) {
            console.error(`far landmark ${m.id} fails its checks:\n  ${check.problems.join("\n  ")}`)
            process.exit(1)
        }
        const bytes = Buffer.from(JSON.stringify(spec)), [x, z] = project(...m.at)
        // `above: "ground"` reads the height from the ground layer there (the plateau's, from the DEM), and `plateau.drop: "floor"` drops the rock down to the valley floor.
        const above = m.above === "ground" ? +ground.sample(x, z).toFixed(1) : m.above
        const plateau = m.plateau && { ...m.plateau, drop: m.plateau.drop === "floor" ? +(above - floorY + 0.05).toFixed(2) : m.plateau.drop }
        fs.mkdirSync(path.join(dir, "models"), { recursive: true })
        fs.writeFileSync(path.join(dir, "models", `far-${m.id}.json`), bytes)
        console.log(`Far landmark ${m.id}: ${check.parts} parts, ${check.triangles} triangles (budget ${check.budget}); ${(Math.hypot(x, z) / 1000).toFixed(2)} km from Tahrir, ${above} m above it`)
        out.push({
            id: m.id, name: m.name, ar: m.ar, file: `models/far-${m.id}.json`, bytes: bytes.length, sha256: crypto.createHash("sha256").update(bytes).digest("hex"),
            x: +x.toFixed(2), y: above, z: +z.toFixed(2), heading: m.heading, triangles: check.triangles, plateau, haze: m.haze, ...(m.replacedBy ? { replacedBy: m.replacedBy } : {}),
            licence: "ODbL-1.0", sources: path.posix.join(path.posix.dirname(m.file), "SOURCES.md"),
        })
    }
    return out
}
