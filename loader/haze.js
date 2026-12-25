// How hazy a far landmark looks at a distance (see far.js, which does the same sum in the shader). No dependencies.

/** Haze strength 0 to `max` at `d` metres from the camera: max * (1 - exp(-d / range)). */
export const hazeAt = (d, { range = 16000, max = 0.7 } = {}) => max * (1 - Math.exp(-d / range))
