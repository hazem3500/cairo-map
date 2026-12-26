// Street and ground surfaces (1.5): the ground layer's colours get a procedural grain in the fragment shader, by a kind
// number each vertex carries (aKind): 0 plain, 1 asphalt, 2 paving slabs, 3 cobbles, 4 grass, 5 sand. The grain is
// faded out by how big a pixel is on the ground, so from above it is a quiet tone variation and costs nothing extra.

import * as THREE from "three"

export const Surface = { plain: 0, asphalt: 1, paving: 2, cobble: 3, grass: 4, sand: 5 }

const head = `varying float vKind; varying vec3 vWorld;
float hash12(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise2(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + 1.0), f.x), f.y);
}
// 1 on the line between cells of size 1, soft over w (in cells).
float seam(vec2 c, float w) { vec2 d = abs(fract(c + 0.5) - 0.5); return 1.0 - smoothstep(0.0, w, min(d.x, d.y)); }`

const use = `
{
    vec2 q = vWorld.xz;
    float mpp = length(fwidth(q)) + 1e-5; // metres per pixel on the ground
    float k = floor(vKind + 0.5);
    float tone = 0.95 + 0.1 * vnoise2(q * 0.04) + 0.04 * (vnoise2(q * 0.4) - 0.5);
    if (k > 0.5 && k < 1.5) { // asphalt: grain, patches, a worn centre
        float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l * 0.82), 0.45); // a greyer, darker road than the warm palette
        tone *= 0.97 + 0.06 * vnoise2(q * 0.9);
        tone *= 1.0 + (vnoise2(q * 22.0) - 0.5) * 0.12 * (1.0 - smoothstep(0.03, 0.12, mpp));
    } else if (k < 2.5 && k > 1.5) { // paving: 0.5 m slabs, each a little different, with joints
        vec2 c = q / 0.5;
        float f = 1.0 - smoothstep(0.1, 0.3, mpp);
        tone *= 1.0 + (hash12(floor(c)) - 0.5) * 0.12 * f;
        tone *= 1.0 - 0.2 * seam(c, 0.035 + mpp) * f;
    } else if (k < 3.5 && k > 2.5) { // cobbles: staggered rows of 14 cm stones
        vec2 c = q / 0.14;
        c.x += 0.5 * mod(floor(c.y), 2.0);
        float f = 1.0 - smoothstep(0.04, 0.1, mpp);
        tone *= 0.88 + 0.26 * mix(0.5, hash12(floor(c)), f);
        tone *= 1.0 - 0.3 * seam(c, 0.07) * f;
    } else if (k > 3.5 && k < 4.5) { // grass
        tone *= 0.9 + 0.2 * vnoise2(q * 3.0);
    } else if (k > 4.5) { // sand and dust
        tone *= 0.97 + 0.06 * vnoise2(q * 1.3) + (vnoise2(q * 15.0) - 0.5) * 0.12 * (1.0 - smoothstep(0.03, 0.1, mpp));
    }
    diffuseColor.rgb *= tone;
}
`

let shared = null
/** One Lambert material with vertex colours and the surface grain, shared by every tile's ground layer and the terrain. */
export function surfaceMaterial() {
    if (shared) return shared
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true })
    mat.onBeforeCompile = shader => {
        shader.vertexShader = shader.vertexShader
            .replace("void main() {", "attribute float aKind;\nvarying float vKind; varying vec3 vWorld;\nvoid main() {")
            .replace("#include <project_vertex>", "#include <project_vertex>\nvKind = aKind; vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;")
        shader.fragmentShader = shader.fragmentShader
            .replace("void main() {", `${head}\nvoid main() {`)
            .replace("#include <color_fragment>", `#include <color_fragment>\n${use}`)
    }
    mat.customProgramCacheKey = () => "cairo-surface-1"
    return (shared = mat)
}
