// WGS 84 latitude and longitude to UTM metres (Snyder's series, accurate to well under a millimetre inside a zone).

const A = 6378137, F = 1 / 298.257223563, K0 = 0.9996
const E2 = F * (2 - F), EP2 = E2 / (1 - E2)

/** [easting, northing] in the UTM zone whose central meridian is `meridian` (33 for zone 36, which covers Cairo). */
export function utm(lat, lon, meridian = 33) {
    const p = (lat * Math.PI) / 180, l = ((lon - meridian) * Math.PI) / 180
    const s = Math.sin(p), c = Math.cos(p), t = Math.tan(p) ** 2
    const n = A / Math.sqrt(1 - E2 * s * s), cc = EP2 * c * c, a = l * c
    const m = A * ((1 - E2 / 4 - (3 * E2 ** 2) / 64 - (5 * E2 ** 3) / 256) * p - ((3 * E2) / 8 + (3 * E2 ** 2) / 32 + (45 * E2 ** 3) / 1024) * Math.sin(2 * p) + ((15 * E2 ** 2) / 256 + (45 * E2 ** 3) / 1024) * Math.sin(4 * p) - ((35 * E2 ** 3) / 3072) * Math.sin(6 * p))
    const x = K0 * n * (a + ((1 - t + cc) * a ** 3) / 6 + ((5 - 18 * t + t * t + 72 * cc - 58 * EP2) * a ** 5) / 120) + 500000
    const y = K0 * (m + n * Math.tan(p) * ((a * a) / 2 + ((5 - t + 9 * cc + 4 * cc * cc) * a ** 4) / 24 + ((61 - 58 * t + t * t + 600 * cc - 330 * EP2) * a ** 6) / 720))
    return [x, y]
}
