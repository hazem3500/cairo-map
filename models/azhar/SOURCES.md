# Al-Azhar Mosque model: sources and credits

The model in `parts.json` is built by hand from the measurements below. Nothing here was traced from, or checked
against, Google Maps, Street View, Google Earth or any 3D tiles.

## Measurements and outlines

| What | Source | Licence |
| --- | --- | --- |
| Mosque outline (way w24749059, the 85 x 70 m footprint with the prayer hall's slanted south edge) and four mapped minaret shapes (ways w1312943041 to w1312943044) | OpenStreetMap, pinned snapshot 2026-12-01 | ODbL 1.0, © OpenStreetMap contributors |
| Original mosque about 85 x 69 m; the Qaytbay gate and minaret (1495), the al-Ghuri minaret (1509/10, octagonal shaft then a 12-sided shaft with blue faience, two rectangular top shafts each with a finial), the Aqbugha minaret (1339, later altered), the Katkhuda gates | Wikipedia, "Al-Azhar Mosque" (read 2026-12-26) | text CC BY-SA 4.0 (only the published numbers and facts are used, no text copied) |
| Minaret heights: al-Ghuri about 52 m, Qaytbay about 38 m | A ground-penetrating-radar paper on the mosque's foundations (table partly garbled); **estimates**, the Aqbugha and fourth minaret heights are measured off the photographs by eye | |

Estimated, not measured: every storey height other than the minarets (walls 10 to 12 m by eye), the window rows, the
dome sizes, and where the minarets other than the OSM one stand.

## Photographs looked at (Wikimedia Commons)

Used only to judge proportions and colour by eye. None is copied or traced.

| File | Author | Licence |
| --- | --- | --- |
| Cairo - Islamic district - Al Azhar Mosque and University.JPG (shown next to the model in the pull request) | Daniel Mayer | CC BY-SA 4.0 |
| The Courtyard of Al-Azhar Mosque, Cairo, Egypt.jpg | Vyacheslav Argenberg | CC BY 4.0 |
| The Al-Azhar Mosque in Cairo 11.jpg | CumaliOnal | CC0 |

## Method

The seven points of `docs/MODELLING.md`: parts and sizes first (grey masses from the OSM outline, minarets, domes),
then bevels, then window rows, merlons and the sahn arcade (44 columns, 40 arches), then materials, with a render after
each change. Round notes, worst thing each time: (1) grey massing came out as a plain slab, so the sahn, gates and four
minarets went in; (2) minarets were bare cylinders, so balconies, the faience shaft and finials; (3) walls looked
blank, so window rows, cornices and merlons.

Still wrong: the fourth (square) minaret is crude, windows are plain dark boxes without arches, no muqarnas under the
balconies, the qibla front is plain, the interior is missing.

Budget: 60,000 triangles. Result: 15,696 triangles, 339 parts, no gaps, cuts or floating parts.
