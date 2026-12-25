# Sultan Hassan and Al-Rifai mosques model: sources and credits

The model in `parts.json` is built by hand from the measurements below. Nothing here was traced from, or checked
against, Google Maps, Street View, Google Earth or any 3D tiles. One model holds both mosques, because they stand
facing each other across the same square and share one ground.

## Measurements and outlines

| What | Source | Licence |
| --- | --- | --- |
| Sultan Hassan outline (way w24908268, six corners, about 150 x 68 m on its long diagonal) and Al-Rifai outline (way w24908256, about 75 x 89 m); the walls of both models follow these outlines | OpenStreetMap, pinned snapshot 2026-12-01 | ODbL 1.0, © OpenStreetMap contributors |
| Sultan Hassan: built 1356-1363, about 36 m to the cornice, entrance portal at the north-east corner about 38 m high, the south minaret about 84 m (the second, rebuilt smaller, about 68 m), mausoleum dome behind the qibla wall, qibla toward the south-east and the Citadel | Wikipedia, "Mosque-Madrasa of Sultan Hasan" (read 2026-12-25) | text CC BY-SA 4.0 (only the published numbers and facts are used, no text copied) |
| Al-Rifai: Neo-Mamluk, 1869-1912, about 6,500 m2, one dome, two minarets (the 24 m wall height, the 52 m minarets and the dome's size are estimated by eye from the photographs below, not published figures) | Wikipedia, "Al-Rifa'i Mosque" (read 2026-12-25) | text CC BY-SA 4.0 |
| Ground under both (it falls about 5 m from the Citadel side to the street, so each building stands on its own plinth) | Copernicus DEM GLO-30 (see `data/LICENSE.md`) | Copernicus licence |

## Photographs looked at (Wikimedia Commons)

Used only to judge proportions, colour and where the minarets and domes stand. Not copied or traced; the pull request
shows a close view of the model next to one of them.

| File | Author | Licence |
| --- | --- | --- |
| Kairo Sultan Hassan Moschee BW 1.jpg (the qibla end: dome, two minarets) | Berthold Werner | CC BY 3.0 |
| Cairo, the Mosque of Sultan Hassan and the Ar-Rif (6201079985).jpg (the pair from the Citadel) | Arian Zwegers | CC BY 2.0 |
| Entrance to Sultan Hassan Mosque.jpg | Abdo tahoon | CC BY-SA 4.0 |
| Al-Rifa'i Mosque, Cairo 01.jpg and others in the series | Hassan Hamdy wahidy | Public domain |

## Method

The seven points of `docs/MODELLING.md`: parts and sizes first, grey shapes, bevels, materials, a render after every
change and the worst thing fixed first, and the check script (`npm run check-model`) for gaps, cuts and triangles.
Budget 90,000 triangles; the model uses about 54,500.

Rounds, worst thing each time: (1) minarets standing on the roofs, where in the photograph they rise from the ground
as tower-walls at the ends of the qibla wall, so their square bases now start at the plinth; (2) bare walls, so
recessed panels and two tiers of windows along every wall, a stepped cornice and merlons; (3) flat colour, so ashlar
walls, pale plaster domes, a darker plinth. Still wrong: no muqarnas hoods or carved panels (the portal is a plain
block with a pointed hood), no mausoleum windows, Al-Rifai's minaret positions and its dome size are estimates, the
courtyards are closed roofs, and both minaret tops are simplified.
