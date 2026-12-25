# Cairo Tower model: sources and credits

The model in `parts.json` is built by hand from the measurements below. Nothing here was traced from, or checked
against, Google Maps, Street View, Google Earth or any 3D tiles.

## Measurements and outlines

| What | Source | Licence |
| --- | --- | --- |
| Tower outline, 24 x 24 m, with `height=187` (way w767933342); its three building parts: the glazed base block, 24 x 24 m, 20 m (w999697745), the round shaft part, about 20 m across, 155 m (w999697744), and the spire part, 187 m (w1000929041) | OpenStreetMap, pinned snapshot 2026-12-01 | ODbL 1.0, © OpenStreetMap contributors |
| Where the shaft stands (centre of w999697744) | OpenStreetMap | ODbL 1.0 |
| 187 m high; free-standing concrete tower, open lattice shaft meant to recall a lotus plant; revolving restaurant and observation level on top, top floor 143 m, roof 160 m; architect Naoum Shebib; 2006-2009 renovation added three floors of metal structure at the base | Wikipedia, "Cairo Tower" (read 2026-12-25) | text CC BY-SA 4.0 (only the published numbers and facts are used, no text copied) |
| Ground under the tower | Copernicus DEM GLO-30 (see `data/LICENSE.md`) | Copernicus licence |

The shaft's outer radius (9.4 m at the foot, about 8.4 m at the waist, 9.9 m under the crown) and the 12 diamonds
round, each about 9 m tall, are measured from the photograph below against the 187 m total, which fixes its scale.

## Photograph looked at (Wikimedia Commons)

Used only to judge proportions and colour by eye. Not copied or traced; the pull request shows a close view of the
model next to it.

| File | Author | Licence |
| --- | --- | --- |
| The Cairo Tower.jpg (the tower from the Nile) | Mohamedusrii | CC BY 4.0 |

Poly Haven is not used; the surface textures are made in code (`loader/model.js`).

## Method

The seven points of `docs/MODELLING.md`: parts and sizes first, grey shapes, bevels, materials, a render after every
change and the worst thing fixed first, and the check script (`npm run check-model`) for gaps, cuts and triangles.
The lattice is a new part kind, `helix`: bars winding round the shaft's profile, one hand of 12 and one of 12 the other way.

Rounds, worst thing each time: (1) the lattice read too dense and the drum a flat navy slab, so thinner bars and
window posts with lighter glass; (2) a waist too narrow and a heavy ring under the crown against the photograph, so
the shaft is nearly straight with a gentle flare and a slimmer lip; (3) too brown and dark inside the lattice, so
creamier concrete and a pale core. Still wrong: the lattice ends in a ring, where the real tower's ends in pointed petals; the glazed base is
only as detailed as OSM says; no lighting at night.

Budget: 30,000 triangles. Result: 11,424 triangles, 77 parts, no gaps, cuts or floating parts.
