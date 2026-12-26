// Procedural facades (1.5): floors, window rows, balconies, cornices and shopfronts drawn in the fragment shader from numbers
// the tile builder puts on each wall (style, floor height, wall length, shop). No textures and no extra geometry, so the
// cost is one shader on the buildings layer; beyond about 360 m a wall falls back to its plain colour with a little weathering.
//
// Styles: 1 Khedivial (tall windows, string courses, balconies, cornice), 2 old city (small irregular openings, shutters,
// timber screens), 3 modern (glass bands), 4 villa (shuttered windows), 5 plain apartment block (windows and balconies).

import * as THREE from "three"

export const FacadeStyle = { none: 0, khedivial: 1, old: 2, modern: 3, villa: 4, plain: 5 }

/** The facade style a building gets from its district's style, what OSM says it is made of, and its use. */
export function facadeStyle(districtStyle, material, use) {
    if (use === "worship" || use === "museum" || use === "historic") return FacadeStyle.none
    if (use === "tower" || material === "glass") return FacadeStyle.modern
    switch (districtStyle) {
        case "khedivial": case "deco": case "stone": return FacadeStyle.khedivial
        case "brick": return FacadeStyle.old
        case "modern": return FacadeStyle.modern
        case "villa": return FacadeStyle.villa
        default: return FacadeStyle.plain
    }
}

/** How many floors a wall of this height gets and how tall each is: the mapped floor count when it fits the height, else the style's usual floor height. The ground floor is a little taller. */
export function floorsOf(style, height, levels = 0) {
    const target = { 1: 4.1, 2: 3.1, 3: 3.5, 4: 3.4, 5: 3.2 }[style] ?? 3.2
    const g = style === FacadeStyle.khedivial ? 1.3 : 1.15
    const mapped = levels > 0 && height / levels > 2.4 && height / levels < 5.5
    const floors = mapped ? levels : Math.max(1, Math.round(height / target - g + 1))
    return { floors, height: height / (floors - 1 + g) }
}

const vertex = {
    head: `attribute vec4 aFace; attribute vec4 aWall;
varying vec4 vFace; varying vec4 vWall; varying vec3 vWorld; varying vec3 vNrm;`,
    normal: `vNrm = normalize(mat3(modelMatrix) * objectNormal);`,
    project: `vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
vFace = vec4(aFace.x, aFace.y * 0.01, aFace.z * 0.01 - 200.0, aFace.w * 0.01 - 200.0);
vWall = vec4(aWall.x * 0.01, aWall.y * 0.01, aWall.z, aWall.w * 0.001);`,
}

const fragmentHead = `varying vec4 vFace; varying vec4 vWall; varying vec3 vWorld; varying vec3 vNrm;
float hash13(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash13(vec3(i, 1.0)), hash13(vec3(i + vec2(1.0, 0.0), 1.0)), f.x), mix(hash13(vec3(i + vec2(0.0, 1.0), 1.0)), hash13(vec3(i + 1.0, 1.0)), f.x), f.y);
}
// 1 inside the box (centre c, half size hs), 0 outside, soft over aa.
float box(vec2 p, vec2 c, vec2 hs, float aa) { vec2 d = abs(p - c) - hs; return smoothstep(aa, -aa, max(d.x, d.y)); }
vec3 glass(float t, float tint) { return mix(vec3(0.09, 0.12, 0.15), mix(vec3(0.42, 0.52, 0.58), vec3(0.40, 0.55, 0.50), tint), t); }

vec3 facade(vec3 wall, float s, float h, float top, float u, float len, float seed, float shop, float fh, float aa) {
    float gf = fh * (s < 1.5 ? 1.3 : 1.15);
    float fl = h < gf ? 0.0 : 1.0 + floor((h - gf) / fh);
    float ly = h < gf ? h : mod(h - gf, fh);
    float flH = h < gf ? gf : fh;
    float bayW = s < 1.5 ? 3.4 : s < 2.5 ? 2.6 : s < 3.5 ? 2.2 : s < 4.5 ? 3.6 : 3.0;
    float n = max(1.0, floor(len / bayW + 0.5));
    float bw = len / n, bi = floor(u / bw), lx = u - (bi + 0.5) * bw;
    float r = hash13(vec3(bi, fl, seed * 97.0)), r2 = hash13(vec3(bi * 1.7, fl + 3.0, seed * 53.0)), r3 = hash13(vec3(fl, bi + 7.0, seed * 31.0));
    float dtop = top - h;
    vec2 p = vec2(lx, ly);
    vec3 col = wall, iron = vec3(0.13, 0.12, 0.11);
    float tint = fract(seed * 7.0);

    if (fl < 0.5 && shop > 0.5) {
        // Shopfront: piers, a dark display window lit warm inside, a sign board in the shop's colour, sometimes an awning.
        float pier = smoothstep(bw * 0.5 - 0.3 - aa, bw * 0.5 - 0.3 + aa, abs(lx));
        float display = (1.0 - pier) * smoothstep(0.3 - aa, 0.3 + aa, ly) * smoothstep(gf - 1.25 + aa, gf - 1.25 - aa, ly);
        vec3 inside = mix(vec3(0.12, 0.13, 0.15), vec3(0.66, 0.50, 0.30), smoothstep(0.3, gf - 1.3, ly) * (0.45 + 0.55 * hash13(vec3(bi, seed * 11.0, 2.0))));
        inside *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.07, abs(ly - 0.9)));
        col = mix(col, inside, display);
        vec3 sign = 0.47 + 0.22 * cos(6.2831 * (shop * 0.137 + vec3(0.0, 0.33, 0.67) + seed * 0.3 + floor(u / 5.0) * 0.21));
        float band = box(p, vec2(0.0, gf - 0.85), vec2(bw * 0.5 + 0.1, 0.33), aa);
        float text = step(0.45, hash13(vec3(floor(u * 5.0), shop, seed * 9.0))) * box(p, vec2(0.0, gf - 0.85), vec2(bw * 0.4, 0.1), aa);
        col = mix(col, mix(sign, vec3(0.96, 0.93, 0.85), text), band);
        if (seed > 0.5) {
            float aw = box(p, vec2(0.0, gf - 0.3), vec2(bw * 0.5 + 0.1, 0.27), aa);
            col = mix(col, mix(sign * 0.9, vec3(0.93, 0.90, 0.82), step(0.5, fract(u * 2.5))), aw);
        }
        return col;
    }
    if (fl < 0.5) {
        // Ground floor without a shop: a dark plinth, grooved stone for the Khedivial blocks, barred windows.
        if (s < 1.5) col *= 1.0 - 0.14 * (1.0 - smoothstep(0.02, 0.02 + aa, abs(fract(h / 0.8 + 0.5) - 0.5) * 0.8));
        float win = (r < 0.6 ? 1.0 : 0.0) * box(p, vec2(0.0, 1.9), vec2(min(0.55, bw * 0.2), 0.65), aa);
        col = mix(col, mix(glass(0.3, tint), iron, step(0.5, fract(u * 9.0)) * 0.7), win);
        return col;
    }

    if (s < 1.5) {
        // Khedivial: tall windows with lintels, a continuous balcony on every second floor, string courses, quoins, a deep cornice.
        bool bal = mod(fl, 2.0) > 0.5;
        float ww = min(1.3, bw * 0.42), bot = bal ? 0.18 : 0.9, tp = flH - 0.7;
        float sur = box(p, vec2(0.0, (bot + tp) * 0.5), vec2(ww * 0.5 + 0.16, (tp - bot) * 0.5 + 0.1), aa) * 0.5 + box(p, vec2(0.0, tp + 0.15), vec2(ww * 0.5 + 0.3, 0.14), aa) * 0.5;
        col = mix(col, wall * 1.13, sur);
        float win = box(p, vec2(0.0, (bot + tp) * 0.5), vec2(ww * 0.5, (tp - bot) * 0.5), aa);
        vec3 gl = glass(smoothstep(bot, tp, ly) * 0.6, tint) * (0.7 + 0.3 * smoothstep(0.0, 0.5, tp - ly));
        gl = mix(gl, vec3(0.72, 0.66, 0.56), step(0.7, r) * 0.5);
        col = mix(col, gl, win);
        if (bal) {
            col = mix(col, iron, box(p, vec2(0.0, 0.55), vec2(bw * 0.5, 0.4), aa) * (0.18 + 0.6 * step(0.4, fract(u * 6.0))));
            col = mix(col, wall * 0.82, box(p, vec2(0.0, 0.08), vec2(bw * 0.5, 0.1), aa));
        }
        if (mod(fl + 1.0, 2.0) > 0.5 && ly > flH - 0.4) col *= 0.82;
        col *= 1.0 + 0.08 * (1.0 - smoothstep(0.0, 0.14, ly));
        col *= 1.0 + 0.09 * smoothstep(bw * 0.5 - 0.3, bw * 0.5 - 0.3 + aa, abs(lx));
        if (dtop < 0.55) col = wall * 1.16; else if (dtop < 1.1) col *= 0.78;
    } else if (s < 2.5) {
        // Old city: small windows scattered across the wall, many with shutters, a timber screen now and then.
        float ww = bw * (0.16 + 0.14 * r2), wh = 0.55 + 0.3 * r3, cy = 1.1 + 0.5 * r3 + 0.12 * wh, cx = (r2 - 0.5) * bw * 0.3;
        if (r < 0.62) {
            if (r3 < 0.4) col = mix(col, (r2 < 0.5 ? vec3(0.27, 0.36, 0.31) : vec3(0.34, 0.23, 0.15)) * (0.9 + 0.2 * r), box(p, vec2(cx, cy), vec2(ww + 0.12, wh + 0.04), aa));
            col = mix(col, glass(0.15, tint), box(p, vec2(cx, cy), vec2(ww * 0.5, wh * 0.5), aa));
        }
        if (fl > 1.5 && r2 > 0.88) {
            float lat = 0.78 + 0.22 * step(0.5, fract(u * 8.0)) * step(0.5, fract(h * 8.0));
            col = mix(col, vec3(0.36, 0.24, 0.14) * lat, box(p, vec2(0.0, flH * 0.5), vec2(bw * 0.36, flH * 0.3), aa));
        }
        col *= 0.88 + 0.16 * vnoise(vec2(u * 0.35, h * 0.3) + seed * 20.0);
        if (dtop < 0.4) col *= 0.85;
    } else if (s < 3.5) {
        // Modern: a glass band on every floor between slabs, mullions about every 1.8 m, tint per floor.
        float band = box(p, vec2(0.0, flH * 0.5 + 0.1), vec2(len, flH * 0.5 - 0.5), aa);
        float mf = abs(fract(u / 1.8 + 0.5) - 0.5) * 1.8;
        vec3 gl = glass(smoothstep(0.0, flH, ly) * (0.5 + 0.4 * hash13(vec3(fl, seed * 5.0, 1.0))), tint);
        col = mix(wall * 0.85, gl, band * (1.0 - (1.0 - smoothstep(0.03, 0.03 + aa, mf))));
        col = mix(col, wall * 0.7, band * (1.0 - smoothstep(0.03, 0.03 + aa, mf)));
        if (dtop < 0.5) col = wall * 0.9;
    } else {
        // Villas and plain blocks: regular windows, shutters on villas, small balconies on blocks.
        float ww = min(1.1, bw * (s < 4.5 ? 0.3 : 0.36)), wh = s < 4.5 ? 0.75 : 0.68, cy = (s < 4.5 ? 1.7 : 1.65);
        if (s < 4.5) col = mix(col, vec3(0.36, 0.44, 0.35) * (0.9 + 0.2 * tint), box(p, vec2(0.0, cy), vec2(ww * 0.5 + 0.5, wh + 0.04), aa) * (1.0 - box(p, vec2(0.0, cy), vec2(ww * 0.5, wh), aa)));
        else col = mix(col, wall * 1.1, box(p, vec2(0.0, cy), vec2(ww * 0.5 + 0.1, wh + 0.1), aa));
        col = mix(col, glass(smoothstep(cy - wh, cy + wh, ly) * 0.5, tint) * (0.7 + 0.3 * smoothstep(0.0, 0.4, cy + wh - ly)), box(p, vec2(0.0, cy), vec2(ww * 0.5, wh), aa));
        if (s > 4.5 && r > 0.5) {
            col = mix(col, iron, box(p, vec2(0.0, 0.7), vec2(ww * 0.8, 0.45), aa) * (0.15 + 0.55 * step(0.4, fract(u * 6.0))));
            col = mix(col, wall * 0.8, box(p, vec2(0.0, 0.08), vec2(ww * 0.8, 0.1), aa));
        }
        if (dtop < (s < 4.5 ? 0.4 : 0.3)) col *= s < 4.5 ? 0.85 : 0.9;
    }
    return col;
}`

const fragmentUse = `
if (vFace.x > 0.5 && abs(vNrm.y) < 0.5) {
    float dist = distance(vWorld, cameraPosition);
    float h = vWorld.y - vFace.z, u = vWall.x, seed = vWall.w;
    vec3 wall = diffuseColor.rgb;
    float detail = 1.0 - smoothstep(150.0, 360.0, dist);
    float aa = (fwidth(u) + fwidth(h)) * 0.7 + 1e-4;
    if (dist < 300.0) { // weathering: broad stains, dirt at the foot, soot streaks running down the wall (nearer than 300 m only)
        wall *= 0.94 + 0.1 * vnoise(vec2(u * 0.5 + seed * 40.0, h * 0.25));
        wall *= mix(0.8, 1.0, smoothstep(0.0, 1.0, h));
        float streak = vnoise(vec2(u * 1.7 + seed * 30.0, h * 0.07));
        float soot = smoothstep(0.42, 0.85, streak) * (0.14 + 0.1 * (1.0 - smoothstep(0.0, 25.0, h)));
        wall = mix(wall, wall * vec3(0.72, 0.70, 0.68), soot);
    }
    if (detail > 0.0 && vWall.y > 2.5 && h > 0.0 && vFace.w - vWorld.y > 0.0) {
        wall = mix(wall * 0.93, facade(wall, floor(vFace.x + 0.5), h, vFace.w - vFace.z, u, vWall.y, seed, floor(vWall.z + 0.5), vFace.y, aa), detail);
    }
    diffuseColor.rgb = wall;
}
`

let shared = null
/** One Lambert material with vertex colours and the facade shader, shared by every tile's buildings layer. */
export function facadeMaterial() {
    if (shared) return shared
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true })
    mat.onBeforeCompile = shader => {
        shader.vertexShader = shader.vertexShader
            .replace("void main() {", `${vertex.head}\nvoid main() {`)
            .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n${vertex.normal}`)
            .replace("#include <project_vertex>", `#include <project_vertex>\n${vertex.project}`)
        shader.fragmentShader = shader.fragmentShader
            .replace("void main() {", `${fragmentHead}\nvoid main() {`)
            .replace("#include <color_fragment>", `#include <color_fragment>\n${fragmentUse}`)
    }
    mat.customProgramCacheKey = () => "cairo-facade-1"
    return (shared = mat)
}
