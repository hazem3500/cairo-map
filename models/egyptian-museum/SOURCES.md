# Egyptian Museum model: sources and credits

The model in `parts.json` is built by hand from the measurements below. Nothing here was traced from, or checked
against, Google Maps, Street View, Google Earth or any 3D tiles.

## Measurements and outlines

| What | Source | Licence |
| --- | --- | --- |
| Museum outline and heights (ways w10873198, w1426262310, w1426262311, w1426262312: 16, 20, 20 and 30 m with an 8 m dome roof; wall colour #ff7e70) | OpenStreetMap, pinned snapshot 2026-12-01 | ODbL 1.0, © OpenStreetMap contributors |
| Architect Marcel Dourgnon, built 1897-1902, neoclassical, two floors, pinkish-beige walls | Wikipedia, "Egyptian Museum" (read 2026-12-25) | text CC BY-SA 4.0 (only facts used, no text copied) |
| Ground under the museum (it falls about 2.6 m from the rear to the front corner, so the model stands on one common plinth) | Copernicus DEM GLO-30 (see `data/LICENSE.md`) | Copernicus licence |

The wing, entrance-block and rear-block sizes and the bay counts (8 and 7 arched windows in the wings) are
measured from the OSM outlines and the photographs below, the 21 m entrance block and the 30 m dome crown from the OSM heights.

## Photographs looked at (Wikimedia Commons)

Used only to judge proportions and colour by eye. Not copied or traced; the pull request shows a close view of the
model next to one of them.

| File | Author | Licence |
| --- | --- | --- |
| Egyptian Museum in Cairo in May 2015.JPG (front) | MusikAnimal | CC BY-SA 4.0 |
| Egyptian Museum - front view with wide angle lens.JPG | Daniel Mayer | CC BY-SA 4.0 |
| Egyptian Museum Cairo 2022 05.jpg (wing) | Onceinawhile | CC BY-SA 4.0 |
| Egyptian Museum beside view.JPG, Egyptian Museum behind view.JPG | Johnny 201 | CC BY-SA 3.0 |

## Method

The seven points of `docs/MODELLING.md`: parts and sizes first, grey shapes, bevels, materials, a render after every
change and the worst thing fixed first, and the check script (`npm run check-model`) for gaps, cuts and triangles.
Budget 60,000 triangles; the model uses about 21,900.

Rounds, worst thing each time: (1) the massing, a wing too deep and the dome too small against the front photograph;
(2) bare walls, so the pier strips, arched window bays, plaques, dentils and the entrance arch with its two columns and steps;
(3) flat colour, so a salmon wall with a darker dado, pale lead dome, grey roofs and a glazed nave; (4) the real ground
slopes, so the dados floated, which one plinth fixed.
Still wrong: no forecourt or the Ramses statues, no sawtooth skylights, no hieroglyph friezes.
