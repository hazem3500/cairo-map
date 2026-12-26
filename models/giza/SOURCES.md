# Giza model: sources and credits

The model in `parts.json` is built by hand from the published numbers and OpenStreetMap positions below. Nothing here
was traced from, or checked against, Google Maps, Street View, Google Earth or any 3D tiles. No photograph is copied or
traced; none was needed at this size (the pyramids are plain shapes, and from the Citadel's side of the map they are a
few pixels wide).

Two files share these sources. `parts.json` is the model that stands on the real ground in the Giza part of the map (every
part rests on the ground, `on: ground`). `far.json` is the older flat-plateau version, kept only as the far landmark seen
from the city until the Giza tiles have loaded; it reads its plateau height from the same ground.

## Positions and sizes

| What | Source | Licence |
| --- | --- | --- |
| Centre of the Great Pyramid (way w4420397), the Pyramid of Khafre (w4420396), the Pyramid of Menkaure (w4420398): the middle of each mapped outline; the Great Sphinx (w540058405, a 75 x 19 m outline): its middle, which also gives the Sphinx's length direction (east to west). Offsets between them are in `parts.json`, the model's origin is the Great Pyramid | OpenStreetMap, snapshot of 2026-12-25 | ODbL 1.0, © OpenStreetMap contributors |
| Great Pyramid: base 230.34 m, height 146.6 m when whole and 138.5 m now, slope 51°50′40″ (so the top is a flat platform about 12.7 m across) | Wikipedia, "Great Pyramid of Giza" (read 2026-12-25) | text CC BY-SA 4.0 (only the published numbers are used, no text copied) |
| Pyramid of Khafre: base 215.25 m, height 143.5 m whole and 136.4 m now, slope 53°10′; casing stones still cover the top third; stands on bedrock about 10 m higher than Khufu's pyramid | Wikipedia, "Pyramid of Khafre" (read 2026-12-25) | CC BY-SA 4.0 |
| Pyramid of Menkaure: base 102.2 x 104.6 m, height 65.5 m whole and 61 m now, slope about 51°20′; the lowest courses were Aswan granite (16 planned, 7 survive, about 1.25 m each, so a granite band about 9 m high) | Wikipedia, "Pyramid of Menkaure" (read 2026-12-25) | CC BY-SA 4.0 |
| The Great Sphinx: 73 m long, 19 m wide at the haunches, 20 m high, facing east | Wikipedia, "Great Sphinx of Giza" (read 2026-12-25) | CC BY-SA 4.0 |
| Layout: Khafre's and Menkaure's pyramids a few hundred metres south-west of the Great Pyramid, in a line; the Sphinx on the east side | Wikipedia, "Giza pyramid complex" (read 2026-12-25) | CC BY-SA 4.0 |
| Plateau height above Tahrir: **read from the ground** (`ground-giza.bin`, Copernicus DEM GLO-30, smoothed to bare ground, then levelled under each pyramid by the plateaus in `corrections/ground.json`): 34.7 m at the Great Pyramid, 46.0 m at Khafre's (about 11 m higher, as published), 42.7 m at Menkaure's, and the Sphinx's terrace 1.8 m below Tahrir. This replaces the hand-set 38 m; the far landmark `far.json` reads the same height | Copernicus DEM GLO-30 Public | Copernicus licence (in the ground file) |
| The queens' pyramids: the three beside Menkaure's (sides 35, 32 and 30 m) and two of the three beside Khufu's (G1-a, 44 m, and Henutsen's G1-c, 46 m): sides from the OSM outlines of the same ways, height from the pyramids' 51.34 degree slope; the middle one (G1-b) is not mapped in OSM and not modelled | OpenStreetMap (positions and outlines) | ODbL 1.0 |

The OSM outlines of the three pyramids are a little off the published sizes (210, 231 and 99 m); the published sizes
win, the OSM centres give the position. The model's own sides run exactly north to south and east to west (the real
ones are within about a tenth of a degree of that).

## What is simplified

- Each pyramid is a flat-faced frustum with its capstone missing; the stepped, ragged real faces are not modelled.
  Khafre has its lighter casing on the top third, Menkaure its darker granite band at the base.
- The Sphinx is five blocks (body, two forepaws, chest and head) at the right overall length, width and height. Its
  face, headcloth and the temple in front are not modelled.
- Not modelled: the middle queen's pyramid beside Khufu's (not mapped in OSM), the causeways, the mastaba fields.
- The queens' pyramids are plain frustums with a flat 0.4 m top, sides and slope as in the table.
- Near the pyramids the ground is the real one (about 30 m of DEM cells smoothed to bare ground), with a level patch under
  each pyramid and the Sphinx so they rest flat; the escarpment is as rough as a 30 m grid allows.

## Method

The seven points of `docs/MODELLING.md`, scaled to what a landmark 12 km away needs: published numbers first (all in
`parts.json`, none in code), grey shapes, a render of the model alone (`bash tools/model-shots.sh models/giza/parts.json`)
and of the map from the corniche, the check script for gaps, cuts and floating parts, and a triangle budget (2,000;
the real-ground model uses 320 and the far landmark 272).
