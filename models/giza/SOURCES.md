# Giza model: sources and credits

The model in `parts.json` is built by hand from the published numbers and OpenStreetMap positions below. Nothing here
was traced from, or checked against, Google Maps, Street View, Google Earth or any 3D tiles. No photograph is copied or
traced; none was needed at this size (the pyramids are plain shapes, and from the Citadel's side of the map they are a
few pixels wide).

## Positions and sizes

| What | Source | Licence |
| --- | --- | --- |
| Centre of the Great Pyramid (way w4420397), the Pyramid of Khafre (w4420396), the Pyramid of Menkaure (w4420398): the middle of each mapped outline; the Great Sphinx (w540058405, a 75 x 19 m outline): its middle, which also gives the Sphinx's length direction (east to west). Offsets between them are in `parts.json`, the model's origin is the Great Pyramid | OpenStreetMap, snapshot of 2026-12-25 | ODbL 1.0, © OpenStreetMap contributors |
| Great Pyramid: base 230.34 m, height 146.6 m when whole and 138.5 m now, slope 51°50′40″ (so the top is a flat platform about 12.7 m across) | Wikipedia, "Great Pyramid of Giza" (read 2026-12-25) | text CC BY-SA 4.0 (only the published numbers are used, no text copied) |
| Pyramid of Khafre: base 215.25 m, height 143.5 m whole and 136.4 m now, slope 53°10′; casing stones still cover the top third; stands on bedrock about 10 m higher than Khufu's pyramid | Wikipedia, "Pyramid of Khafre" (read 2026-12-25) | CC BY-SA 4.0 |
| Pyramid of Menkaure: base 102.2 x 104.6 m, height 65.5 m whole and 61 m now, slope about 51°20′; the lowest courses were Aswan granite (16 planned, 7 survive, about 1.25 m each, so a granite band about 9 m high) | Wikipedia, "Pyramid of Menkaure" (read 2026-12-25) | CC BY-SA 4.0 |
| The Great Sphinx: 73 m long, 19 m wide at the haunches, 20 m high, facing east | Wikipedia, "Great Sphinx of Giza" (read 2026-12-25) | CC BY-SA 4.0 |
| Layout: Khafre's and Menkaure's pyramids a few hundred metres south-west of the Great Pyramid, in a line; the Sphinx on the east side | Wikipedia, "Giza pyramid complex" (read 2026-12-25) | CC BY-SA 4.0 |
| Plateau height above Tahrir (38 m): the plateau is about 60 m above sea level, and the map's own ground layer puts Tahrir 20.7 m above the geoid. **An approximate figure, set by hand**, not read from a ground model there | Rounded common knowledge, checked against the ground layer at Tahrir only | n/a |

The OSM outlines of the three pyramids are a little off the published sizes (210, 231 and 99 m); the published sizes
win, the OSM centres give the position. The model's own sides run exactly north to south and east to west (the real
ones are within about a tenth of a degree of that).

## What is simplified

- Each pyramid is a flat-faced frustum with its capstone missing; the stepped, ragged real faces are not modelled.
  Khafre has its lighter casing on the top third, Menkaure its darker granite band at the base.
- The Sphinx is five blocks (body, two forepaws, chest and head) at the right overall length, width and height. Its
  face, headcloth and the temple in front are not modelled.
- Not modelled: the three queens' pyramids beside Khufu's and the three small ones beside Menkaure's, the causeways,
  the mastaba fields, the Sphinx's quarry hollow (it sits at the plateau level here; it really lies lower).
- The plateau is a plain flat disc with a cliff; the real escarpment is irregular and the desert runs on to the west.

## Method

The seven points of `docs/MODELLING.md`, scaled to what a landmark 12 km away needs: published numbers first (all in
`parts.json`, none in code), grey shapes, a render of the model alone (`bash tools/model-shots.sh models/giza/parts.json`)
and of the map from the corniche, the check script for gaps, cuts and floating parts, and a triangle budget (2,000;
the model uses 272).
