# Roadmap: a map that is the real city

The question every round answers: **what would make this map more detailed and more like the actual Cairo?** The
items are ranked; each round takes the top one that isn't done, ships it, and moves the numbers in the README.

## How every round is proved

- **Measure.** The README's three numbers (real outlines, real heights, invented blocks) are rewritten by every
  build. A round that doesn't move one of them, or the error below, has to show why it's still worth it.
- **Same three views, before and after**, next to a freely licensed photo of the real place (Wikimedia Commons, with
  author and licence noted): Tahrir from above, the corniche from Qasr el-Nil bridge, the Citadel over the old city.
  Render them with `bash tools/shots.sh tahrir corniche citadel`.
- **Record every new source** in the table in [`data/LICENSE.md`](data/LICENSE.md): what, where from, licence, date.
- **Never** trace or copy from Google Maps, Street View, Google Earth or Google's 3D Tiles (their terms forbid it),
  nor from any other map or photo whose licence doesn't allow it. Google *Open Buildings* is a separate open dataset
  and is fine. Mapillary only after its licence has been read for this use.

## 1. Measure (done in 0.1)

Every building says where its outline (`osm`, `open-buildings`, `by-hand`, `filler`) and its height (`osm-height`,
`osm-levels`, `open-buildings`, `by-hand`, `guessed`) came from; the demo can colour them that way, and the README
shows the counts. [`docs/osm-gaps.md`](docs/osm-gaps.md) lists what OSM is missing here so people can fix it there.

## 2. Real footprints (done)

[Google Open Buildings v3](https://sites.research.google/open-buildings/) polygons (covers Egypt; offered under CC BY
4.0 or ODbL, we take **ODbL** so it combines with OSM) now fill the street frontage OSM has no buildings on. OSM wins
wherever both have a building: a polygon is dropped when more than a fifth of it, or its centre, lies on an OSM
building, and what is left is cut back from every OSM building and street, with scraps and slivers removed. Only
Cairo's one S2 cell is streamed (`pipeline/fetch-open-buildings.mjs`, pinned in `pipeline/open-buildings.lock.json`),
never the whole set. The invented filler now only fills what neither source has.

| | Before | After |
| --- | ---: | ---: |
| Buildings | 23,201 | 49,912 |
| Real outlines | 10,166 (43.8%) | 46,849 (93.9%) |
| Real heights | 312 (1.3%) | 312 (0.6%, the same ones among more buildings) |
| Invented | 13,035 (56.2%) | 3,063 (6.1%) |

Still to do here: packed blocks keep some merged outlines (Open Buildings traces roofs from satellite images, so
neighbouring flat roofs can join), and the footprints' heights are still the district guess (step 3).

## 3. Real heights

Take heights from [Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/), newest
year (2016 to 2023, about 4 m effective resolution, same two licences, raw rasters at
`gs://open-buildings-temporal-data/v1`). Use a robust high value inside each footprint (say the 90th percentile).
Its 1.5 m average error was measured in North America, Europe and Japan, not Cairo: check it against 30 or more Cairo
buildings whose height or floor count is known and publish our own error here. It caps at 100 m, so the towers
(Ramses Hilton, Nile City, the Cairo Tower) come from OSM or by hand. This is also where the district guess gets
real: heights and roof shapes that match each district, and the informal brick towers of Bulaq and the old city.

## 4. Real ground

Use [Copernicus GLO-30](https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model) for Mokattam,
the Citadel's spur and the slope down to the river, replacing today's flat plateau. Its licence is its own, with a
required credit, so it stays a separate layer (`terrain`) and is never merged into the ODbL database. It's a surface
model that includes rooftops: smooth it down to the ground before use.

## 5. Real places

- Districts from their real borders and age (not today's nearest-seed sketch), each with the building types it
  really has: Khedivial downtown, Garden City's villas and towers, the Mamluk and Ottoman old city, Bulaq's brick.
- Landmarks modelled one by one, the way [`docs/MODELLING.md`](docs/MODELLING.md) describes, from freely licensed
  photos and drawings with the source noted (Wikimedia Commons, checked per file): the Cairo Tower, Qasr el-Nil bridge and its lions, the Egyptian Museum, Talaat Harb Square, the
  Ramses Hilton and Maspero silhouettes, Al-Azhar, Sultan Hassan, Muhammad Ali's mosque, Bab Zuweila.
- Minarets with their real shapes and heights, mapped in OSM where missing.
- The Nile bridges and the corniche: decks, railings, lamp rhythm, the river walls.
- The pyramids at their real distance as the default (with the Giza tiles, step 7); a pulled-in version can be an
  option for games.

## 6. Street level, from what OSM already tags

Shops and their Arabic names, trees (`natural=tree`, `tree_row`), street lamps, metro stations and entrances, kiosks,
building colours and materials (`building:colour`, `building:material`, `roof:colour`), and real street names in
both languages everywhere.

## 7. Grow outwards, tile by tile

Zamalek and Dokki complete, then Old Cairo, Heliopolis, Maadi, and Giza out to the pyramids. The tiles and the
loader already stream; growing is a bigger area in `pipeline/area.json` plus the checks above.

## What street-level games need

Asked for by a ground-level ride through Cairo, folded into the steps above:

- Streets: width, lanes, one-way, surface (asphalt, cobble, paving), pedestrian-only and access tags; kerbs and
  sidewalks where mapped; speed bumps and other `traffic_calming` points (step 6).
- Buildings: entrances, and shop or amenity hints from the building or the nearest node; floors and the source of
  each height, kept per building (done: `levels`, `heightFrom`).
- Points of interest: mosques with each minaret's position, cafés, bakeries, koshary shops, pharmacies, street lamps,
  trees (step 6).
- Open Buildings 2.5D heights where OSM has none, flagged per building (step 3).
- Coverage from the Nile through Zamalek and downtown to Al-Azhar Park and the Citadel first, then Giza (step 7).
- Small, stable tile ids, a version and per-tile checksums for caching (done in 0.1).

## Contributing back to OpenStreetMap

[`docs/osm-gaps.md`](docs/osm-gaps.md) is rewritten by every build: building heights missing by district, the streets
where the map has to invent blocks, streets without Arabic or English names, mosques with no minaret mapped, and
tagging slips. Fixing those in OSM helps every map, and this one picks them up on the next rebuild. This project
makes no edits to OSM itself; people do, with their own knowledge.
