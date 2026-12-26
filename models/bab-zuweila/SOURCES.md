# Bab Zuweila model: sources and credits

The model in `parts.json` is built by hand from the measurements below. Nothing here was traced from, or checked
against, Google Maps, Street View, Google Earth or any 3D tiles.

## Measurements and outlines

| What | Source | Licence |
| --- | --- | --- |
| Gate outline (way w775853319, 14 points, mapped 18 m high): two towers about 7.5 m wide either side of a passage, joined by a block behind | OpenStreetMap, pinned snapshot 2026-12-01 | ODbL 1.0, © OpenStreetMap contributors |
| Built 1092 by Badr al-Jamali; two semicircular towers flank an arched passage; the twin minarets (finished 1419 and 1420) were added by Sultan al-Mu'ayyad Shaykh on the two towers; the tops fell in the 1860s and 1870s and were rebuilt; the ground has risen nearly 2 m | Wikipedia, "Bab Zuweila" (read 2026-12-26) | text CC BY-SA 4.0 (only facts used, no text copied) |
| Gate about 24 m high | Archnet, entry for Bab Zuwayla | **estimate**: the model's towers stand 18 m (OSM) with the minarets reaching about 38 m |

Estimated, not measured: the passage width (5 m) and height (about 15 m), the minaret heights and stages (taken from
photographs), the arched recess and the loggia openings.

## Photographs looked at (Wikimedia Commons)

Used only to judge proportions and colour by eye. None is copied or traced.

| File | Author | Licence |
| --- | --- | --- |
| Egypt, Cairo, Bab Zuweila and Mosque of Sultan al-Muayyad minaret.jpg (the minaret top: octagonal balcony, open pavilion of columns, bulbous finial) | Vyacheslav Argenberg | CC BY 4.0 |
| Cairo, bab zuweila 01.JPG (the gate from the street; shown next to the model in the pull request) | Sailko | CC BY 3.0 |

## Method

The seven points of `docs/MODELLING.md`: parts and sizes first (two towers, the block, the passage arch, twin
minarets), then bevels, then window slits, merlons and the arch band, then materials, with a render after each change.
Rounds, worst thing each time: (1) the arch spandrels came out as a black slab (an `archwall` is the wall above the
curve, not the opening), so a stone band replaced it; (2) the minaret tops were solid cylinders, so an open pavilion of
eight columns now carries the bulb.

Still wrong: no muqarnas under the balconies and no carved balcony panels, the gate's wooden doors and the stone
carving are missing, the minarets' shafts are plain, the street level and the shops against the gate are not modelled.
The Mosque of al-Mu'ayyad Shaykh itself is still OpenStreetMap's box with a guessed minaret.

Budget: 25,000 triangles. Result: 2,954 triangles, 54 parts, no gaps, cuts or floating parts.
