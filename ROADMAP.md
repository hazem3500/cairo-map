# Roadmap: a map that is the real city

The question every round answers: **what would make this map more detailed and more like the actual Cairo?** The
items are ranked; each round takes the top one that isn't done, ships it, and moves the numbers in the README.

### Next up, ranked

1. **Minarets with their real shapes.** The plain white guessed minarets stand out next to every hand-built
   landmark (Bab Zuweila shows it best). Use OSM minaret outlines and heights where mapped, a few period profiles
   (Fatimid, Mamluk, Ottoman pencil) by district otherwise, and stone colours. List the unmapped ones in the gaps file.
2. **Walls that look lived in at street level.** Walls are paler and yellower than the photos' weathered grey-brown;
   add soot, staining and air-conditioner boxes in the facade shader, and window bays that follow each building.
3. **Heights where the raster is blind.** The error rose to 8.4 m with Giza's informal blocks and 8.6% of buildings
   are invented; use levels from OSM, footprint size and neighbours to guess better, and publish the new error.
4. **Landmark detail.** Muqarnas, carved portals and window surrounds on Al-Azhar, Sultan Hassan and the Citadel;
   Al-Azhar's minarets taller and slimmer; Bab Zuweila's minarets taller; the bridge lions sculpted, not blocky.
5. **Grow the third ring:** Heliopolis, Maadi, Imbaba and Shubra, with the Giza causeways and the Mu'ayyad mosque.

## How every round is proved

- **Measure.** The README's three numbers (real outlines, real heights, invented blocks) are rewritten by every
  build. A round that doesn't move one of them, or the error below, has to show why it's still worth it.
- **Same three views, before and after**, next to a freely licensed photo of the real place (Wikimedia Commons, with
  author and licence noted): Tahrir from above, the corniche from Qasr el-Nil bridge, the Citadel over the old city.
  Render them with `bash tools/shots.sh tahrir corniche citadel` (and `giza` for the pyramids on the horizon).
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

The filler also stopped filling under hand-built models: the OSM buildings a model replaces keep their footprint, and
each model's cleared rectangle is closed to it, which took the invented blocks from 3,087 back down to 3,059 (the
districts round then moved the count to 3,115, because each district has its own filler density).

Still to do here: packed blocks keep some merged outlines (Open Buildings traces roofs from satellite images, so
neighbouring flat roofs can join), and the footprints' heights are still the district guess (step 3).

## 3. Real heights (done)

Heights now come from [Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/), the 2023
raster (about 4 m effective resolution, same two licences, we take **ODbL**), for every building with a real outline
whose height OSM doesn't give: the median of the raster's building cells inside its outline
(`pipeline/heights.mjs`). OSM and by-hand heights still win, filler stays guessed, and nothing is read where the raster
saw no building or sat at its 100 m cap, so the towers (Ramses Hilton, Nile City, the Cairo Tower) stay with OSM or by
hand. The two GeoTIFFs (1.5 GB each, deflate with a floating-point predictor) are read block by block with a small
dependency-free reader (`pipeline/geotiff.mjs`) into a 2 m grid pinned by `pipeline/heights.lock.json`.

| | Before | After |
| --- | ---: | ---: |
| Real outlines | 46,849 (93.9%) | 46,849 (93.9%) |
| Real heights | 312 (0.6%) | 40,101 (80.3%) |
| Guessed heights | 49,600 (99.4%) | 9,811 (19.7%) |

**Our own error, in Cairo.** Google's 1.5 m mean absolute error was measured in North America, Europe and Japan. Against
the 297 Cairo buildings that OSM gives a height or floor count (floors × 3.3 + 1.8 m) and the raster saw, the heights are
off by **7.0 m on average (median 4.6 m), and read 2.3 m too tall on average**; the district guess they replace was off by
13.4 m (median 8.9 m). Smaller buildings do better (3.6 m under 300 m²) and tall ones worse (9.7 m over 30 m). Caveat: OSM
only tags what mappers care about, so this sample leans toward big landmarks and offices (median footprint 759 m²
against 190 m² for all OSM buildings here), and OSM floor counts have their own errors. The full table is in
[`docs/height-check.md`](docs/height-check.md), rewritten by every build.

Still to do here: heights and roof shapes that match each district, and the informal brick towers of Bulaq and the old
city. About one building in seven (6,737 of 46,537) has no building in the raster and keeps its district guess, and
towers the raster cuts off at its cap are only as good as OSM.

## 4. Real ground (done)

[Copernicus DEM GLO-30](https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model) is now the
ground under the whole map, replacing the flat plain and the hand-made Citadel hill. Its licence is its own (free and
open, credit and a no-liability sentence required, and it may be combined with other data), so it is a separate file,
`data/ground.bin`, never merged into the ODbL tiles, and its credit is in the loader, the manifest and the demo. One
block of the DEM over the area is read by range request (`pipeline/fetch-ground.mjs`, pinned in
`pipeline/ground.lock.json`, `CAIRO_MAP_DEM_CACHE`).

It is a surface model, rooftops included, so `pipeline/ground.mjs` takes it down to the ground: every land node takes
the 5th percentile of the land within 150 m, a 75 m blur takes out the steps, the Nile (OSM's polygons) is set to the
DEM's own river level and land stays 0.4 m above it, and zero is the street at Tahrir. The result runs from the Nile at
-7.2 m to +88 m at the Muqattam edge of the map; the Citadel stands about 61 m above Tahrir, as in life. Buildings start
at the lowest ground under their outline, streets, areas and poles lie on it, bridge decks hold bank level across the
river, and the demo keeps the camera above it. The format is 1.1: tiles are unchanged, so older readers just draw it flat.

| | Before | After |
| --- | --- | --- |
| Ground | flat, plus a hand-made 58 m ellipse for the Citadel | Copernicus GLO-30 smoothed to bare ground, 15 m grid |
| Nile | one flat plane at 0 | one level, 7.2 m below Tahrir, banks 5.1 m above it |
| Citadel | on a made-up plateau | on the Muqattam slope, 61 m up |

Still to do here: the DEM is 30 m and a surface model, so the ground can sit a metre or two above packed streets and
rounds off cliffs (the Muqattam escarpment, the river walls and the corniche embankment are all softer than life).
Better ground would come from a finer source with a licence that allows it (a national LiDAR survey if one is ever
opened), or from cutting terraces and walls from OSM (`embankment`, `retaining_wall`, `cutting`). Tunnels and
underpasses still lie on the surface.

## 5. Real places

- **Done: districts from their real borders and age** (`corrections/districts.json`, `pipeline/districts.mjs`). OSM has
  no qism boundaries here, but it has about 160 neighbourhood (shiakha) and island polygons: the build fetches them as a
  pinned layer and each district is the union of the ones that belong together (Downtown 7, Garden City 3, Abdeen 8,
  Bulaq 21, Islamic Cairo 43, Sayyida Zeinab 23, Ramses and Azbakeya 39, Dokki and Agouza 12, and the islands: Manial
  and Gezira-Zamalek, which one hand-set latitude splits in two). No border needed a hand-drawn ring; the code
  accepts one (`border.source: "hand"`) where OSM has none. Each district has an era, a wall palette, a roof colour, a
  mix of roof shapes and a height range for guessed heights, read from its Wikipedia description (cited in the file;
  the colours and roof shares are our reading of them). OSM's `building:colour`, `building:material` and
  `roof:colour` win over them (the tiles carry them per building, format 1.3) and no measured height is changed. The
  demo's "Show districts" colours each district flat. Still to do: the qism and shiakha borders are not OSM's own, so
  the choice of which polygons belong to a district is ours; towers and informal brick infill have no separate
  character yet; palettes are judged by eye against photographs, not measured; roofs on big buildings stay flat.
- Landmarks modelled one by one, the way [`docs/MODELLING.md`](docs/MODELLING.md) describes, from freely licensed
  photos and drawings with the source noted (Wikimedia Commons, checked per file): the Cairo Tower, Qasr el-Nil bridge and its lions, the Egyptian Museum, Talaat Harb Square, the
  Ramses Hilton and Maspero silhouettes, Al-Azhar, Sultan Hassan, Muhammad Ali's mosque, Bab Zuweila.
- **Done so far: the Citadel** (`models/citadel/`): the Mosque of Muhammad Ali, its courtyard, clock tower and the
  curtain wall with its towers on a steep rock spur, built by hand and loaded as a model (`docs/FORMAT.md`, Models).
  Also done: the Cairo Tower (`models/cairo-tower/`, with the new `helix` part kind for its lattice; the old pole special
  case is gone), the Egyptian Museum (`models/egyptian-museum/`, on one plinth because the ground slopes 2.6 m under it)
  and the Sultan Hassan and Al-Rifai mosques (`models/sultan-hassan/`, one model for the pair, on their OSM outlines).
  Next: the rest of the Citadel (Al-Nasir Muhammad's mosque, the Gawhara palace, the Police museum, Bab al-Azab) and
  the mosque's interior, the museum's forecourt and the mosques' carved fronts and muqarnas.
- **Done in round 12: Al-Azhar, Bab Zuweila and Qasr el-Nil bridge** (`models/azhar/`, `models/bab-zuweila/`,
  `models/qasr-el-nil/`, each with its `SOURCES.md`). Al-Azhar has its four minarets, two domes, the arcaded sahn and
  window rows; Bab Zuweila its two round towers, the pointed passage and the twin minarets with open pavilions; the bridge
  seven spans on round-nosed piers, rails, lamps, four pylons and four bronze lions. The bridge model sits under and beside
  the road ribbon the build already draws, and replaces the generated lamps and piers (`replaces` may now name a bridge
  way). Still to do: carved balconies and muqarnas on the minarets, arched windows, the gate's doors, finer lions, the
  mosques' interiors, the Mu'ayyad mosque beside Bab Zuweila (still an OSM box with a guessed minaret). The label for the
  Giza pyramids now stands on the real model's top once it takes over, and tagged building colours (`roof:colour`,
  `building:colour`) go through the same weathering as every other colour, so no roof glows.
- Minarets with their real shapes and heights, mapped in OSM where missing.
- The Nile bridges and the corniche: decks, railings, lamp rhythm, the river walls.
- **Done: the pyramids at their real distance** (`models/giza/`): Khufu, Khafre, Menkaure and the Sphinx, 12.15 km from
  Tahrir (12.17 km on the globe), on the horizon of the default view and the `giza` view, as a *far landmark* (no tiles
  needed there; `docs/FORMAT.md`, Far landmarks). Since ring 2 of step 7 the pyramids stand on real tiles and ground, with
  the queens' pyramids; the far landmark remains as the fallback until those tiles load. Next: the causeways and a pulled-in
  version as an option for games.
- **Mosque, round 6:** smooth pale ribbed domes, plain sandstone minarets, a window band on the drums. Still to do: carved
  wall panels, window surrounds, the mihrab apse and the interior.

## 6. Street level, from what OSM already tags (done, mostly)

Format 1.4 carries what OSM tags at street level, and the loader draws it as cheap shapes. Six new layers in
`pipeline/osm.lock.json` (same pinned date, with checksums): `trees`, `lamps`, `calming` (bumps, crossings), `entrances`,
`metro` and `pois` (shops and amenities). The details are in [`docs/FORMAT.md`](docs/FORMAT.md).

- **Streets:** width, lanes, one way (now also roundabouts, motorways and `oneway=-1`), surface (cobble, paving, asphalt,
  unpaved), access and pedestrian-only, sidewalks, lit. A tagged width or lane count sets the drawn width; sidewalks are
  drawn where mapped, cobbles and paving take their own colour. Names in both languages were already carried.
- **Places** as a new record type, with category and both names: cafés, bakeries, pharmacies, koshary shops, fast food,
  restaurants, banks, mosques, kiosks, metro stations and entrances, and shops. Not drawn unless asked (`showPois`); `city.pois(near, radius)`
  lists them and `city.streetAt(position)` describes the street.
- **Trees** (`natural=tree`, `tree_row`, palms by `leaf_type`) as two instanced shapes per tile; **street lamps** as mapped, with
  the invented rhythm along bridge decks kept only where no real lamp stands; **building entrances** attached to their
  buildings and drawn as doors; **metro entrance** signs; **speed bumps and zebra crossings**.
- **Demo:** "Walk Talaat Harb Street" and "Walk Kasr El Nil Street" at eye height 1.7 m, and a "Show shops, cafés and other places" switch.

| | Before | After |
| --- | ---: | ---: |
| Tile data | 3,348,294 bytes | 3,457,984 bytes (+3.3%) |
| Trees | 0 | 1,530 (12 palms, 342 along 39 tree rows) |
| Street lamps (mapped) | 0 (invented along bridge decks) | 280 (18 invented ones dropped) |
| Places | 0 | 1,282 (114 mosques, 150 cafés, 16 bakeries, 27 pharmacies, 7 koshary, 56 metro stations and entrances) |
| Entrances | 0 | 107 (82 on a building) |
| Crossings and bumps | 0 | 282 |
| Streets with width, lanes, surface or sidewalk tags | 0 | 1,228 of 10,015 (most only `lit`) |

Still to do here: OSM has little of this in Cairo (6 streets with a width, 28 with a sidewalk, no `kerb` nodes, 7 koshary
shops, 12 palms), so a walk looks bare until people map it ([`docs/osm-gaps.md`](docs/osm-gaps.md#street-level) says where);
shops are not yet matched to the building or the storefront they stand in, doors carry no shop names, trees have one
shape each (no species, no seasons), lamps have no arms or lit windows, there are no kerb heights, and the
street-level view has no people, cars or street texture. Building colours and materials (`paint`) were done in step 5.

### 6b. Street level, how it looks (done, first pass)

The walk was blank walls, one flat ground colour and big smeared shadows. Judged against Vyacheslav Argenberg's photo of
Talaat Harb Street ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cairo,_Talaat_Harb_Street,_Egypt.jpg), CC BY 4.0):

- **Shadows:** the sun's shadow map is fitted to the camera: about 220 m wide when walking (10 cm texels), up to the whole
  view from above, moved in whole texels so edges don't crawl, with a normal bias. No more smears at street level.
- **Facades** (`loader/facade.js`): floors, window rows, balconies, cornices and shopfronts drawn in the building shader from
  numbers on each wall (no textures, no extra triangles). Floors come from the mapped `levels` when they fit the height,
  else from the style's floor height. The style comes from the district: Khedivial (tall windows with lintels, a balcony
  on every second floor, string courses, cornice), old city (small scattered openings, shutters, timber screens), modern
  (glass bands), villa (shuttered windows) and plain blocks. A shop, café, bank or similar within 8 m of a wall (nearest
  wall wins) gets a shopfront: display window, sign board, sometimes an awning. Soot streaks and dirt at the foot. Faded out
  beyond about 360 m, so the aerial views are as before.
- **Ground** (`loader/surface.js`): kerbs and pavements on both sides of town streets 6 m wide or more where OSM has no
  sidewalk tag (and as mapped where it has), a greyer asphalt, paving slabs, cobbles, sand and grass grain, dashed centre
  lines on two-way streets. The grain fades with how big a pixel is on the ground, so from above it is a quiet tone variation.
- **Cost:** draw calls unchanged (56 to 83 per view); triangles up about 25% (pavements, kerbs, lane dashes). In software
  rendering a frame takes about 30 to 40% longer from above (the shaders), more at street level; on a GPU the shaders are small.
  `tools/shots.sh` prints draw calls, triangles and frame time, with and without the shaders.

Still to do: weathered grey-brown walls like the photo (ours are the district's pale palette), trees along streets (OSM
maps few), parked cars and people, lane lines that follow lanes and arrows, signs with real shop names (the Arabic names are
in the tiles), arched ground floors, rustication by the real building, window rows that follow the real building's bays,
and roofs: a rooftop clutter of water tanks and aerials.

## 7. Grow outwards, tile by tile (two rings done)

The tiles and the loader already stream, so growing is a bigger box in `pipeline/area.json` plus the checks above. Tile
ids and their meaning never change (the origin stays at Tahrir); a bigger area only adds tiles and fills the edge ones.

**Ring 1 (done):** all of Al-Azhar Park and the Citadel's east side up the first of the Muqattam, Zamalek complete to its
north end, Dokki and Mohandessin on the west bank, and Old Cairo with Coptic Cairo, Fustat and Roda's south tip. The box
went from 5.6 by 5.1 km (28 km²) to 9.1 by 9.0 km (81 km²), south 29.995, west 31.19, north 30.076, east 31.284.

| | Before | After |
| --- | ---: | ---: |
| Area | 28 km² | 81 km² |
| Buildings | 50,024 | 131,226 |
| Real outlines | 46,875 (93.7%) | 122,152 (93.1%) |
| Real heights | 40,102 (80.2%) | 85,609 (65.2%) |
| Tiles | 43 | 100 |
| Tile data, with the Nile | 3.46 MB | 8.75 MB |
| Ground | 0.25 MB | 0.72 MB |
| Tahrir view: tiles and tile data fetched | 37, 3.2 MB | 32, 3.5 MB |
| Height error (mapped buildings that the raster saw) | 6.9 m on average, 295 buildings | 6.1 m on average, 505 buildings |

What it took: `pipeline/area.json` and re-pinned locks for OSM, Open Buildings (same S2 cell), the height raster (same two
GeoTIFFs) and the Copernicus DEM, which now reads two 1 degree squares because the south edge is below 30 N
(`pipeline/fetch-ground.mjs`); `pipeline/find-height-tiles.mjs` lists the height tiles an area needs. Six new districts
from OSM's own polygons (Old Cairo and Fustat, Muqattam, Manshiyat Nasir with the quarries, the Northern Cemetery,
Mohandessin, and the west bank of Giza, Imbaba and Omraneya), and the two small islands south of Roda joined Manial.

**Streaming.** The default view used to load nearly the whole map. With a map three times the size the loader now asks for
the nearest tiles first and keeps tiles behind the camera to 60% of the reach in front, so the first view loads about what
it did on the small map and fills in from under the camera outwards.

Still to do in this ring: the height raster saw no building for 30% of the buildings now (informal blocks, the Muqattam
slope), so those keep a district guess; guessed heights were drawn again for the old area (they are seeded by the place of
a footprint in the file, which moved); Abbasiya, Dar al-Salam and the north-east of the box have no district of their own
yet and read as "the rest of the map"; Zamalek's and Mohandessin's streets have few trees in OSM.

**Ring 2 (done): Giza out to the plateau.** The map is now two rectangles ("parts", `docs/FORMAT.md`, Parts): the centre as
before and a Giza block of 7.0 by 5.4 km (38 km², south 29.965, west 31.118, north 30.014, east 31.19) that shares a 2 km
edge with it where Haram Street crosses. It holds Giza Square's west side, Faisal and Haram streets, Nazlet El-Semman and
the plateau. *Why not one rectangle:* a box from Tahrir to the pyramids would be 16 by 12.4 km (197 km²), and most of
the extra would be Imbaba and Omraneya to the north and the Maadi side to the south, which nobody asked for yet. A
corridor costs a format change (1.5: `manifest.parts`, one ground file per part) but old readers keep working: they
ignore the parts and draw the Giza tiles on the first part's ground, edge-clamped.

| | Before | After |
| --- | ---: | ---: |
| Area | 81 km² | 119 km² |
| Buildings | 131,226 | 206,274 |
| Real outlines | 122,152 (93.1%) | 188,458 (91.4%) |
| Real heights | 85,609 (65.2%) | 162,542 (78.8%) |
| Tiles | 100 | 145 |
| Tile data | 8.74 MB | 13.13 MB |
| Ground | 0.72 MB | 0.72 MB, and 1.14 MB for the Giza part, loaded only near it |
| Tahrir view: tiles and tile data fetched | 32, 3.5 MB | 32, 3.5 MB |
| Plateau height at the Great Pyramid, above Tahrir | 38 m, set by hand | 34.7 m, read from the ground |
| Height error (mapped buildings that the raster saw) | 6.1 m on average, 505 buildings | 8.4 m on average, 876 buildings |

The Giza model now stands on the real ground (Khafre's pyramid comes out about 11 m higher than Khufu's, as published; the
Sphinx's terrace is about 36 m lower), and the three small pyramids beside Menkaure's and the three beside Khufu's are in
(the Sphinx's own OSM boxes are replaced by the model). The far landmark stays on the horizon until the camera is close to the plateau, then the model takes over without a
visible change. Districts: Haram and Faisal, Nazlet El-Semman, and the plateau (the one hand-drawn ring, since OSM has no
polygon for it). Still to do: the causeways, the filler blocks in the new area
(about 12% of its buildings are invented), and more trees and detail in Haram and Faisal, where OSM has little.

**Next rings:** Heliopolis, Maadi, and the Imbaba/Omraneya arm north of Giza if wanted.

## What street-level games need

Asked for by a ground-level ride through Cairo, folded into the steps above:

- Streets: width, lanes, one-way, surface (asphalt, cobble, paving), pedestrian-only and access tags; kerbs and
  sidewalks where mapped; speed bumps and other `traffic_calming` points (done in step 6, as far as OSM tags them).
- Buildings: entrances, and shop or amenity hints from the building or the nearest node; floors and the source of
  each height, kept per building (done: `levels`, `heightFrom`).
- Points of interest: mosques with each minaret's position, cafés, bakeries, koshary shops, pharmacies, street lamps,
  trees (done in step 6, as far as OSM maps them).
- Open Buildings 2.5D heights where OSM has none, flagged per building (step 3).
- Coverage from the Nile through Zamalek and downtown to Al-Azhar Park and the Citadel first, then Giza (step 7).
- Small, stable tile ids, a version and per-tile checksums for caching (done in 0.1).

## Contributing back to OpenStreetMap

[`docs/osm-gaps.md`](docs/osm-gaps.md) is rewritten by every build: building heights missing by district, the streets
where the map has to invent blocks, streets without Arabic or English names, mosques with no minaret mapped, and
tagging slips. Fixing those in OSM helps every map, and this one picks them up on the next rebuild. This project
makes no edits to OSM itself; people do, with their own knowledge.
