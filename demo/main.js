// The demo: fly around Cairo. Everything map-specific comes from ../loader/.
import * as THREE from "three"
import { MapControls } from "three/addons/controls/MapControls.js"
import { CairoMap } from "../loader/index.js"

const canvas = document.getElementById("view")
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

const scene = new THREE.Scene()
const sky = new THREE.Color(0xe9d9bd)
scene.background = sky
scene.fog = new THREE.Fog(sky, 1800, 6500)
scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a6f50, 1.6))
const sun = new THREE.DirectionalLight(0xffe2b8, 2.2)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
Object.assign(sun.shadow.camera, { left: -700, right: 700, top: 700, bottom: -700, near: 10, far: 4000 })
sun.shadow.bias = -0.0002
sun.shadow.normalBias = 0.2
const SUN_DIR = new THREE.Vector3(-900, 1400, 700).normalize()
// The shadow map covers a box fitted to what the camera sees: about a street's length when walking (a texel is 10 cm),
// up to the whole view from above. Its centre moves in whole texels, so edges don't crawl.
const shadowRight = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), SUN_DIR).normalize()
const shadowUp = new THREE.Vector3().crossVectors(SUN_DIR, shadowRight)
function fitShadow(centre, half) {
    const cam = sun.shadow.camera
    if (cam.right !== half) {
        Object.assign(cam, { left: -half, right: half, top: half, bottom: -half })
        cam.updateProjectionMatrix()
    }
    const texel = (2 * half) / sun.shadow.mapSize.x
    const a = Math.round(centre.dot(shadowRight) / texel) * texel, b = Math.round(centre.dot(shadowUp) / texel) * texel
    const c = centre.dot(SUN_DIR)
    sun.target.position.copy(shadowRight).multiplyScalar(a).addScaledVector(shadowUp, b).addScaledVector(SUN_DIR, c)
    sun.position.copy(sun.target.position).addScaledVector(SUN_DIR, 1800)
    sun.target.updateMatrixWorld()
}
scene.add(sun, sun.target)

const camera = new THREE.PerspectiveCamera(50, 1, 2, 120000) // far enough for the valley floor to reach the horizon
const controls = new MapControls(camera, canvas)
controls.enableDamping = true
controls.maxPolarAngle = Math.PI * 0.47
controls.minDistance = 30
controls.maxDistance = 6000

const city = await CairoMap.load(new URL("../data/", location.href), { colourBySource: new URLSearchParams(location.search).get("source") === "1", showPois: new URLSearchParams(location.search).get("places") === "1" })
scene.add(city)
const groundAt = (x, z) => city.ground?.sample(x, z) ?? 0

// Named viewpoints (?view=name): the same three are used to compare every change with photos of the real place.
export const views = {
    home: { from: [650, 430, -650], target: [-2700, 40, 1900] }, // over Tahrir, looking south-west across the Nile toward the pyramids on the horizon
    oldcity: { from: [-650, 520, 650], target: [150, 0, -150] }, // over Tahrir, looking north-east toward the old city (the old home view)
    tahrir: { from: [60, 520, 420], target: [0, 0, -40] }, // Tahrir Square from above
    corniche: { from: [-520, 17, 75], target: [-260, 12, -1100] }, // the east bank corniche from Qasr el-Nil bridge
    citadel: { from: [1650, 150, 250], target: [2450, 60, 1600] }, // the Citadel over the old city
    slope: { from: [2000, 110, 1050], target: [2540, 66, 1690] }, // the Citadel up close, to see its walls on the Muqattam slope
    // The Muhammad Ali Mosque from the qibla side, low, the way most photographs take it. `agl`: heights count from the ground there.
    mosque: { from: [2343, 17, 1844], target: [2318, 28, 1707], agl: true },
    // The Giza pyramids, 12 km away, from the corniche at Qasr el-Nil bridge looking west-south-west, along the line to
    // Khufu's pyramid. The target is close because the controls keep the camera 5 degrees or more above the line to it.
    giza: { from: [-520, 130, 75], target: [-757, 95, 258], fov: 22 },
    // The map grown west to the plateau: from the escarpment east of the Great Pyramid, on the real ground, looking back at the city
    // (the Nile valley, Giza and Dokki, with Cairo's towers on the far side).
    sphinx: { from: [-9395, 9, 7592], target: [-9466, 12, 7640], fov: 50, agl: true },
    sphinxtop: { from: [-9455, 60, 7585], target: [-9466, 5, 7640], fov: 40, agl: true },
    plateau2: { from: [-9930, 25, 8250], target: [-8500, 50, 7700], fov: 55, agl: true },
    plateau3: { from: [-10100, 30, 7600], target: [-8000, 60, 6200], fov: 55, agl: true },
    plateau: { from: [-9540, 30, 7330], target: [-8000, 60, 5900], fov: 55, agl: true },
    // The Great Pyramid and Khafre's from the Nile valley side, close, on their own tiles and the real ground.
    pyramids: { from: [-8700, 120, 7900], target: [-9900, 80, 7200], fov: 40 },
    // The Cairo Tower from the river, a little above the water: the way most photographs take it (the model in models/cairo-tower).
    tower: { from: [-900, 28, 110], target: [-1097, 92, -180], fov: 38, agl: true },
    // The Egyptian Museum from the garden in front, low, the way most photographs take it (the model in models/egyptian-museum).
    museum: { from: [-120, 40, -212], target: [-197, 11, -340], fov: 44, agl: true },
    // The Sultan Hassan and Al-Rifai mosques from the Citadel side, the way the old photographs take them (the model in models/sultan-hassan).
    mosques: { from: [2242, 70, 1485], target: [2037, 38, 1294], fov: 38, agl: true },
    // Khedival Downtown from above Talaat Harb Street, looking north-east over the Beaux-Arts blocks toward Ezbekiya.
    downtown: { from: [-330, 170, -40], target: [-70, 0, -330] },
    // Garden City's curving streets and villas from over the Nile corniche, looking south-east.
    gardencity: { from: [-1150, 110, 1450], target: [-560, 70, 900], fov: 42 },
    // Talaat Harb Street at street level, looking toward its square, to set beside a photograph of the street.
    talaatharb: { from: [84, 13, -22], target: [242, 12, -295], fov: 60, agl: true },
    // Street level: eye height 1.7 m on the street itself, looking along it (`walk`: x, z, compass heading in degrees).
    street: { walk: [152, -131, 30] }, // Talaat Harb Street toward Talaat Harb Square
    qasrnil: { walk: [21.5, -253, 70] }, // Kasr El Nil Street toward Talaat Harb Square
    // The map grown outwards: Al-Azhar Park's formal garden looking west to the Citadel (as in photographs from the park), Zamalek and
    // Gezira from the Cairo Tower's height looking north to the island's end, and the Roman Babylon fortress in Coptic Cairo.
    azhar: { from: [2960, 12, 330], target: [2330, 30, 1700], agl: true },
    // Al-Azhar Mosque from the south-east over its prayer hall, the way the exterior photographs show the minarets (the model in models/azhar).
    azharmosque: { from: [2718, 22, -12], target: [2604, 24, -137], fov: 50, agl: true },
    // Bab Zuweila and its twin minarets from above the street to the south, the way the photographs show the gate (the model in models/bab-zuweila).
    zuweila: { from: [2115, 30, 245], target: [2127, 22, 181], fov: 40, agl: true },
    // Qasr el-Nil Bridge from above its east end, looking west along the deck, and its east lions and pylons close (the model in models/qasr-el-nil).
    qasrbridge: { from: [-388, 24, 37], target: [-417, 12, 64], fov: 52, agl: true },
    lions: { from: [-437, 14.8, 63.7], target: [-423.4, 14.2, 65.3], fov: 45, agl: true },
    zamaleknorth: { from: [-1060, 185, -230], target: [-1500, 0, -2400], fov: 60 },
    coptic: { from: [-600, 24, 4335], target: [-545, 8, 4240], agl: true },
    bulaq: { from: [-330, 260, -900], target: [-640, 0, -1500] }, // Bulaq's packed blocks, where footprints drift most
}
const query = new URLSearchParams(location.search)
const view = views[query.get("view")] ?? views.home
if (query.get("ui") === "0") document.getElementById("panel").hidden = true
if (query.get("source") === "1") document.getElementById("by-source").checked = true
const lift = (p, agl) => [p[0], p[1] + (agl ? groundAt(p[0], p[2]) : 0), p[2]]
camera.fov = view.fov ?? 50
if (!view.walk) {
    camera.position.set(...lift(view.from, view.agl))
    controls.target.set(...lift(view.target, view.agl))
}

// --- panel
const s = city.manifest.stats
document.getElementById("stats").textContent =
    `${s.total.toLocaleString("en")} buildings: ${s.realOutlines.toLocaleString("en")} real outlines, ` +
    `${s.realHeights.toLocaleString("en")} real heights, ${s.invented.toLocaleString("en")} invented. OSM as of ${city.manifest.osmDate.slice(0, 10)}.`

const places = document.getElementById("places")
const featured = ["tahrir", "tower", "museum", "qasr-al-nil", "zamalek", "khan", "azhar", "sultan-hassan", "citadel", "giza"]
const farPlaces = (city.manifest.far ?? []).map(m => ({ id: m.id, name: m.name.replace(/^The /, "").replace(/ and the .*/, ""), x: m.x, y: m.y, z: m.z, replacedBy: m.replacedBy }))
let flight = null
for (const id of featured) {
    const l = city.landmarks.find(l => l.id === id) ?? farPlaces.find(l => l.id === id)
    if (!l) continue
    const b = document.createElement("button")
    b.textContent = l.name.replace(/^The /, "")
    b.onclick = () => flyTo(l)
    places.append(b)
}
function flyTo(l) {
    const to = new THREE.Vector3(l.x, l.y ?? groundAt(l.x, l.z), l.z)
    const dir = camera.position.clone().sub(controls.target).setY(0).normalize().multiplyScalar(420)
    flight = { t: 0, fromT: controls.target.clone(), toT: to, fromP: camera.position.clone(), toP: to.clone().add(dir).setY(to.y + 300) }
}

// --- street level: eye height 1.7 m, drag to look, WASD to walk
const EYE = 1.7
let walk = null // { heading (radians clockwise from north), pitch }
function enterWalk(x, z, degrees) {
    walk = { heading: (degrees * Math.PI) / 180, pitch: 0 }
    flight = null
    controls.enabled = false
    camera.near = 0.3
    camera.fov = 70
    camera.updateProjectionMatrix()
    camera.rotation.order = "YXZ"
    camera.position.set(x, groundAt(x, z) + EYE, z)
}
function leaveWalk() {
    if (!walk) return
    const fwd = new THREE.Vector3(Math.sin(walk.heading), 0, -Math.cos(walk.heading))
    walk = null
    camera.near = 2
    camera.fov = 50
    camera.updateProjectionMatrix()
    camera.position.y += 120
    controls.target.copy(camera.position).addScaledVector(fwd, 180).setY(groundAt(camera.position.x, camera.position.z))
    controls.enabled = true
}
const walks = document.getElementById("walks")
for (const [name, id] of [["Walk Talaat Harb Street", "street"], ["Walk Kasr El Nil Street", "qasrnil"]]) {
    const b = document.createElement("button")
    b.textContent = name
    b.onclick = () => enterWalk(...views[id].walk)
    walks.append(b)
}
addEventListener("keydown", e => e.key === "Escape" && leaveWalk())
canvas.addEventListener("pointermove", e => {
    if (!walk || !(e.buttons & 1)) return
    walk.heading += e.movementX * 0.004
    walk.pitch = Math.max(-1.2, Math.min(1.2, walk.pitch - e.movementY * 0.004))
})
const showPois = document.getElementById("show-pois")
showPois.checked = query.get("places") === "1"
showPois.onchange = () => city.restyle({ showPois: showPois.checked })

const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
const bySource = document.getElementById("by-source")
document.getElementById("legend").hidden = !bySource.checked
bySource.onchange = () => {
    document.getElementById("legend").hidden = !bySource.checked
    city.restyle({ colourBySource: bySource.checked })
}
const byDistrict = document.getElementById("by-district"), districtLegend = document.getElementById("district-legend")
const hex6 = n => `#${n.toString(16).padStart(6, "0")}`
districtLegend.innerHTML = city.districtColours().filter(d => d.id !== "other").map(d => `<span><i style="--c:${hex6(d.colour)}"></i>${esc(d.name)}</span>`).join("")
const showDistricts = on => {
    byDistrict.checked = on
    districtLegend.hidden = !on
    city.restyle({ colourByDistrict: on })
}
byDistrict.onchange = () => showDistricts(byDistrict.checked)
if (query.get("districts") === "1") showDistricts(true)
const filler = document.getElementById("filler")
filler.onchange = () => city.restyle({ showFiller: filler.checked })

// --- picking
const card = document.getElementById("card")
const heightWords = { "osm-height": "mapped height in OpenStreetMap", "osm-levels": "floor count in OpenStreetMap", "open-buildings": "Open Buildings", "by-hand": "set by hand", guessed: "guessed from the district" }
const outlineWords = { osm: "OpenStreetMap", "open-buildings": "Open Buildings", "by-hand": "drawn by hand", filler: "invented to fill the street" }
let down = null
canvas.addEventListener("pointerdown", e => (down = [e.clientX, e.clientY]))
canvas.addEventListener("pointerup", e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return
    const ray = new THREE.Raycaster()
    ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera)
    const hit = city.pick(ray)
    if (!hit) return (card.hidden = true)
    const b = hit.building
    const osmUrl = b.osm ? `https://www.openstreetmap.org/${{ n: "node", w: "way", r: "relation" }[b.osm[0]]}/${b.osm.slice(1)}` : null
    card.innerHTML =
        `<h2>${esc(b.name ?? (b.outline === "filler" ? "Invented block" : "Building"))}</h2>` +
        (b.nameAr ? `<p class="ar" lang="ar" dir="rtl">${esc(b.nameAr)}</p>` : "") +
        `<dl><dt>Height</dt><dd>${(b.height - b.base).toFixed(0)} m, ${heightWords[b.heightFrom]}</dd>` +
        `<dt>Outline</dt><dd>${outlineWords[b.outline]}</dd>` +
        `<dt>District</dt><dd>${esc(hit.district?.name ?? "")}${hit.district?.era ? `, ${esc(hit.district.era.split(":")[0])}` : ""}</dd>` +
        (osmUrl ? `<dt>OSM</dt><dd><a href="${osmUrl}" target="_blank" rel="noopener">${b.osm}</a> (fix it there)</dd>` : "") +
        `</dl>`
    card.hidden = false
})

// --- WASD flying
const keys = new Set()
addEventListener("keydown", e => !e.target.closest?.("input,button") && keys.add(e.key.toLowerCase()))
addEventListener("keyup", e => keys.delete(e.key.toLowerCase()))

// --- labels
const labels = document.getElementById("labels")
const tags = [...city.landmarks, ...farPlaces.map(l => ({ ...l, far: 30000 }))].map(l => {
    const el = document.createElement("span")
    el.textContent = l.name
    labels.append(el)
    return { l, el, v: new THREE.Vector3() }
})

const placeTags = []
function resize() {
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
}
addEventListener("resize", resize)
resize()

const clock = new THREE.Clock()
renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.1)
    if (flight) {
        flight.t = Math.min(1, flight.t + dt / 1.6)
        const k = 1 - Math.pow(1 - flight.t, 3)
        controls.target.lerpVectors(flight.fromT, flight.toT, k)
        camera.position.lerpVectors(flight.fromP, flight.toP, k)
        if (flight.t === 1) flight = null
    }
    if (walk) {
        const f = new THREE.Vector3(Math.sin(walk.heading), 0, -Math.cos(walk.heading)), r = new THREE.Vector3(-f.z, 0, f.x)
        const step = (keys.has("shift") ? 9 : 4) * dt
        if (keys.has("w") || keys.has("arrowup")) camera.position.addScaledVector(f, step)
        if (keys.has("s") || keys.has("arrowdown")) camera.position.addScaledVector(f, -step)
        if (keys.has("d")) camera.position.addScaledVector(r, step)
        if (keys.has("a")) camera.position.addScaledVector(r, -step)
        if (keys.has("arrowleft")) walk.heading -= dt
        if (keys.has("arrowright")) walk.heading += dt
        camera.position.y = groundAt(camera.position.x, camera.position.z) + EYE
        camera.rotation.set(walk.pitch, -walk.heading, 0)
    } else if (keys.size) {
        const fwd = controls.target.clone().sub(camera.position).setY(0).normalize()
        const right = new THREE.Vector3(-fwd.z, 0, fwd.x)
        const speed = Math.max(80, camera.position.y * 1.2) * dt
        const move = new THREE.Vector3()
        if (keys.has("w")) move.add(fwd)
        if (keys.has("s")) move.sub(fwd)
        if (keys.has("d")) move.add(right)
        if (keys.has("a")) move.sub(right)
        move.multiplyScalar(speed)
        if (keys.has("e")) move.y += speed
        if (keys.has("q")) move.y -= speed
        camera.position.add(move)
        controls.target.add(move.setY(0))
    }
    if (!walk) {
        controls.update()
        camera.position.y = Math.max(camera.position.y, groundAt(camera.position.x, camera.position.z) + 3) // never below the ground
    }
    city.update(camera)
    if (walk) fitShadow(camera.position.clone().addScaledVector(new THREE.Vector3(Math.sin(walk.heading), 0, -Math.cos(walk.heading)), 55), 110)
    else fitShadow(controls.target, Math.min(700, Math.max(110, camera.position.distanceTo(controls.target) * 1.1)))
    renderer.render(scene, camera)
    // Names of the places within 70 m while they are shown and the view is at street level.
    const near = walk && showPois.checked ? city.pois(camera.position, 110).filter(p => p.name || p.nameAr).slice(0, 14) : []
    while (placeTags.length < near.length) {
        const el = document.createElement("span")
        el.className = "place"
        labels.append(el)
        placeTags.push({ el, v: new THREE.Vector3() })
    }
    placeTags.forEach((t, i) => {
        const p = near[i]
        if (!p) return (t.el.style.display = "none")
        t.v.set(p.x, p.y + 3.9, p.z).project(camera)
        const show = t.v.z < 1 && Math.abs(t.v.x) < 1.05 && Math.abs(t.v.y) < 1.05
        t.el.style.display = show ? "" : "none"
        if (!show) return
        if (t.el.dataset.osm !== p.osm) {
            t.el.dataset.osm = p.osm
            t.el.innerHTML = `${esc(p.name ?? p.nameAr)}${p.name && p.nameAr ? `<small lang="ar" dir="rtl">${esc(p.nameAr)}</small>` : ""}`
        }
        t.el.style.transform = `translate(${((t.v.x + 1) / 2) * innerWidth}px, ${((1 - t.v.y) / 2) * innerHeight}px) translate(-50%, -100%)`
    })
    for (const t of tags) {
        const gy = t.l.y ?? groundAt(t.l.x, t.l.z)
        // A far landmark's label floats 400 m over its far plateau; once the real model has taken over (it is shown, the far one hidden) it sits just over the model's top.
        const real = t.l.replacedBy && city.models.get(t.l.replacedBy)
        if (real?.visible) t.top ??= new THREE.Box3().setFromObject(real).max.y
        const onModel = real?.visible && t.top !== undefined
        t.v.set(t.l.x, onModel ? t.top + 8 : gy + (t.l.far ? 400 : 40), t.l.z).project(camera)
        const far = camera.position.distanceTo(new THREE.Vector3(t.l.x, gy, t.l.z))
        const show = t.v.z < 1 && Math.abs(t.v.x) < 1.1 && Math.abs(t.v.y) < 1.1 && far < (t.l.far ?? (walk ? 260 : 2600))
        t.el.style.display = show ? "" : "none"
        if (show) t.el.style.transform = `translate(${((t.v.x + 1) / 2) * innerWidth}px, ${((1 - t.v.y) / 2) * innerHeight}px) translate(-50%, -100%)`
    }
})
window.cairo = { city, camera, controls, scene, renderer, THREE }
if (view.walk) enterWalk(...view.walk)
// Lets tools wait until the first view has fully loaded.
if (!walk) controls.update()
window.cairoReady = city.ready(camera).then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
