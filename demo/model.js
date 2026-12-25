// One model on its own, on a flat floor, lit like the demo: where a model is checked before it is placed on the map.
//   model.html?file=../models/citadel/parts.json&from=x,y,z&to=x,y,z   (metres in the model's own frame)
import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { buildModel } from "../loader/model.js"
import { buildGeometry } from "../loader/model-geometry.js"
import { checkModel } from "../loader/model-check.js"

const q = new URLSearchParams(location.search)
const nums = (k, d) => (q.get(k) ?? d).split(",").map(Number)
const canvas = document.getElementById("view")
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true })
renderer.shadowMap.enabled = true
renderer.setSize(Number(q.get("w")) || innerWidth, Number(q.get("h")) || innerHeight, false)
const scene = new THREE.Scene()
scene.background = new THREE.Color(0xe9d9bd)
const [fogNear, fogFar] = nums("fog", "400,1500") // fog=near,far in metres: a big model such as Giza needs it pushed out
scene.fog = new THREE.Fog(0xe9d9bd, fogNear, fogFar)
scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a6f50, 1.3))
const sun = new THREE.DirectionalLight(0xffe2b8, 2.4)
sun.position.set(...nums("sun", "-120,180,-60")) // sun=x,y,z: where the light comes from (a model facing north needs it moved)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 10, far: 600 })
sun.shadow.bias = -0.0005
const fill = new THREE.DirectionalLight(0xb9cdf0, 0.55)
fill.position.set(140, 60, 120)
const rim = new THREE.DirectionalLight(0xffd9a0, 0.5)
rim.position.set(60, 90, -200)
scene.add(sun, fill, rim)
const floor = new THREE.Mesh(new THREE.PlaneGeometry(Number(q.get("floor")) || 1200, Number(q.get("floor")) || 1200).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xd2bf9c }))
floor.position.y = -0.02
floor.receiveShadow = true
scene.add(floor)

const spec = await (await fetch(q.get("file") ?? "../models/citadel/parts.json")).json()
const model = buildModel(spec)
scene.add(model)
const camera = new THREE.PerspectiveCamera(Number(q.get("fov")) || 45, canvas.clientWidth / canvas.clientHeight, 0.5, 20000)
camera.position.set(...nums("from", "-90,40,-120"))
const controls = new OrbitControls(camera, canvas)
controls.target.set(...nums("to", "0,25,0"))
controls.update()
const check = checkModel(spec, buildGeometry(spec))
document.title = `${model.userData.triangles} triangles, ${check.problems.length} problems`
window.cairoModel = { model, check, spec }
renderer.setAnimationLoop(() => renderer.render(scene, camera))
window.cairoReady = new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
