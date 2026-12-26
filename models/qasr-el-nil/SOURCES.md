# Qasr el-Nil Bridge model: sources and credits

The model in `parts.json` is built by hand from the measurements below. Nothing here was traced from, or checked
against, Google Maps, Street View, Google Earth or any 3D tiles.

## Measurements and outlines

| What | Source | Licence |
| --- | --- | --- |
| The bridge's line and deck: the three mapped bridge ways w671616073, w688630289 and w671616075 (the road is 9 m wide, from the Corniche on the east bank to Gezira, about 457 m on this map) | OpenStreetMap, pinned snapshot 2026-12-01 | ODbL 1.0, © OpenStreetMap contributors |
| River width at the bridge (the water runs from 86 m to 423 m along the line, so 337 m, split into seven spans of 48 m) | The map's own river and ground layers (Copernicus DEM, see `data/LICENSE.md`) | Copernicus licence |
| Built 1931 to 1933 by Dorman Long (design Freeman, Fox and Partners); seven spans over the river; four bronze lions by Henri Alfred Jacquemart; the bridge replaced Khedive Ismail's iron bridge of 1872 | Wikipedia, "Qasr El Nil Bridge" (read 2026-12-26) | text CC BY-SA 4.0 (only facts used, no text copied) |

Estimated, not measured: the deck width (16 m with its footways; OSM's road is 9 m), the girder depth, the pier
shapes, the pylon size (3.2 m at the foot, about 13 m with the lamp house), the lion and plinth sizes (the plinth
2.4 m, the lion about 3.5 m), the lamp spacing (36 m) and the colours. All were read off the photographs by eye.

## Photographs looked at (Wikimedia Commons)

Used only to judge proportions and colour by eye. None is copied or traced.

| File | Author | Licence |
| --- | --- | --- |
| Qasr al-Nil Bridge Cairo Egypt (1).jpg and (2).jpg (the pylons and lions at the bridge end; (1) is shown next to the model in the pull request) | Radosław Botev | CC BY 3.0 pl |
| Kasr Al Nile Bridge.JPG | Mohamed Amarochan | CC BY-SA 3.0 |
| Flickr - Gaspa - Cairo, ponte el tahrir e isola Gezira.jpg | Francesco Gasparetti | CC BY 2.0 |

## How it fits the map

The road ribbon the build draws for the bridge (`deck` of the three ways) stays: it is the carriageway. The model sits
beneath and beside it: girders 0.1 m under the ribbon, piers down to the river bed, rails, lamps, four pylons and four
lions. The build's own lamps and piers for those three ways are dropped (they are in `replaces`), so nothing is drawn
twice. The model's origin is on the deck over the east bank (30.043886 N, 31.231487 E) and its z axis runs along the
bridge's line (heading 263).

## Method

The seven points of `docs/MODELLING.md`: parts and sizes first (piers, girders, rails, pylons, lions), then bevels,
then lamps, then materials, with a render after each change. Round notes, worst thing each time: (1) lions were
featureless boxes, so a rounded mane, a separate head and muzzle and a tail went on.

Still wrong: the lions are blocky (no ribs, paws or face), the real arches under the deck are plain girders here, the
deck over the island end is not modelled, the real 1930s road furniture (kerbs, tram poles) is missing, and the
rail has no gilt knobs.

Budget: 40,000 triangles. Result: 19,904 triangles, 1,033 parts, no gaps, cuts or floating parts.
