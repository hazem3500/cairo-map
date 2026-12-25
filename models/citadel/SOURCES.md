# Citadel model: sources and credits

The model in `parts.json` is built by hand from the measurements below. Nothing here was traced from, or checked
against, Google Maps, Street View, Google Earth or any 3D tiles.

## Measurements and outlines

| What | Source | Licence |
| --- | --- | --- |
| Mosque outline, domes, minarets, stepped masses (relation r446128, ways w1104471451 to w1104471470) | OpenStreetMap, pinned snapshot 2026-12-01 | ODbL 1.0, © OpenStreetMap contributors |
| Clock tower position (node n1240978957) | OpenStreetMap | ODbL 1.0 |
| Citadel outline (way w24908286) and curtain wall path (`barrier=city_wall`, way w1475401194, 392 points, about 3 km) | OpenStreetMap | ODbL 1.0 |
| Ground under the Citadel | Copernicus DEM GLO-30 (see `data/LICENSE.md`), flattened to the rock spur by `corrections/ground.json` | Copernicus licence |
| Central dome 21 m across inside and 52 m high inside; two minarets about 80 m; courtyard (sahn) 55 x 57 m; prayer hall 45 x 46 m; one central dome, four semi-domes, four corner domes; ablution fountain with a wooden roof; clock tower on the north-west wall (a gift from Louis Philippe, about 1846); alabaster and limestone; mihrab to the south-east | Wikipedia, "Mosque of Muhammad Ali" (read 2026-12-25) | text CC BY-SA 4.0 (only the published numbers and facts are used, no text copied) |

Where OpenStreetMap and Wikipedia disagree on a height, the measured shape comes from OSM (hall roof about 19 m,
semi-dome crown about 35 m, central dome crown 45 m) and the finial tip is raised to the published 52 m.

## Photographs looked at (Wikimedia Commons)

Used only to judge proportions and colour by eye. None is copied or traced; the final close shot is shown next to
Alabastermoschee.jpg in the pull request.

| File | Author | Licence |
| --- | --- | --- |
| Alabastermoschee.jpg (the exterior from the qibla side; the pull request shows it next to the model) | Christian Rosenbaum | CC BY-SA 3.0 |
| Mosque of Muhammad Ali (14792688831).jpg | Jorge Láscar | CC BY 2.0 |
| Flickr - Gaspa - Cairo, moschea di Muhammad Ali (5).jpg | Francesco Gasparetti | CC BY 2.0 |
| Kairo Zitadelle Muhammad-Ali-Moschee 21.jpg | Olaf Tausch | CC BY 3.0 |
| M Ali mosque 135.JPG | Samir I. Sharbaty | CC BY-SA 3.0 |
| GD-EG-Citadelle du Caire-map ENG.jpg (plan) | Néfermaât | CC BY-SA 4.0 (read for layout only, not traced) |

Poly Haven is not used; the surface textures are made in code (`loader/model.js`).

## Method

The seven points of `docs/MODELLING.md`: parts and sizes first, grey shapes, bevels, materials, a render after every
change and the worst thing fixed first, and the check script (`npm run check-model`) for gaps, cuts and triangles.

Rounds, worst thing each time: (1) plain box hall and over-tall minaret bases, so bases cut to 20 m and windows and
portal added; (2) clock tower too dark and blocky, wall and domes too heavy, speckled texture, so lighter iron, wall
raised, flatter domes, a coarser texture cell; (3) hall front bare, so the colonnade; (4) the curtain wall with 33
round towers on the rock; (5) against the exterior photo: minarets too fat, corner turrets buried in the roof, domes too dark, so slimmer shafts, turrets standing on the raised square, lighter lead. (6) against the same photo again: domes too dark and blotchy, minarets checkered, so smooth pale lead with fine ribs (the metal sheen was making it dark with nothing to reflect, and the blocky texture was the blotches), a faint grain instead of blocks on alabaster and a plain sandstone colour on the minarets, a window band on the four semi-dome drums and the corner turrets. Still wrong: the hall walls have no carved panels, the semi-domes' windows are plain dark slots without surrounds, the mihrab apse and the interior are missing.

Budget: 80,000 triangles. Result: 41,854 triangles, 317 parts, no gaps, cuts or floating parts (also on the real ground, at every build).
