# cairo-map

> [!IMPORTANT]
> **This project has moved to [hazem3500/cairo-rebuilt](https://github.com/hazem3500/cairo-rebuilt).** The map builder now lives there, in [`builder/`](https://github.com/hazem3500/cairo-rebuilt/tree/HEAD/builder), inside our copy of Hamza Shoukry's Cairo, rebuilt. This repository is archived: the code, data and demo stay available, with no more updates.

**An open 3D map of central Cairo for the browser**, built from OpenStreetMap, Google's Open Buildings and Copernicus's elevation model: about 122,000 real building outlines, every street,
the real ground from the Nile up the Muqattam slope, the Nile and its bridges, parks, minarets and the landmarks people know, from Mohandessin and Dokki across the river to Zamalek, Downtown, the Citadel and Al-Azhar Park, south to Old Cairo, and west across Giza (Dokki, Giza Square, Faisal and Haram streets) up onto the plateau, where the pyramids and the Sphinx stand on the real ground, 12 km from Tahrir where they really are. Clone it and
fly around in a minute, or load it into your own three.js scene.

![Downtown Cairo from above Tahrir Square, looking north-east toward the old city](docs/images/cairo.jpg)

<sub>Rendered from the map. Map data © OpenStreetMap contributors, Open Buildings by Google; ground produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</sub>

**[Fly around the live demo](https://hazem3500.github.io/cairo-map/demo/)**

## Quick start

You need [Node.js](https://nodejs.org) 20 or newer and nothing else (no install step).

```sh
git clone https://github.com/hazem3500/cairo-map.git
cd cairo-map
npm run demo
```

Open http://localhost:8080 and drag to move, right-drag (or two fingers) to turn, scroll to zoom, WASD to fly. "Walk Talaat Harb
Street" drops you on the street at eye height (1.7 m): drag to look, WASD to walk, Esc to leave. Click
a building to see where its outline and height came from, with a link to fix it in OpenStreetMap.

## Use it in your own scene

```sh
npm install three github:hazem3500/cairo-map
```

```js
import * as THREE from "three"
import { CairoMap, CREDIT } from "cairo-map"

const city = await CairoMap.load("https://hazem3500.github.io/cairo-map/data/") // or your own copy of data/
scene.add(city)

renderer.setAnimationLoop(() => {
    city.update(camera) // loads the tiles near the camera, drops far ones
    renderer.render(scene, camera)
})
// Show CREDIT on screen wherever the map is seen: "© OpenStreetMap contributors · Open Buildings by Google · Produced
// using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under
// COPERNICUS by the European Union and ESA; all rights reserved" (the ground layer's licence asks for the whole line).
```

The map lies on the ground plane in metres: x east, z south, y up, with Tahrir Square at the origin
(`city.project(lat, lon)` converts). Use a renderer with `logarithmicDepthBuffer: true` when the camera sees
kilometres. Options: `radius` (metres kept loaded around the camera, 2200 by default in front of the camera and 60% of that behind it, and more the higher it flies), `showFiller` (draw the invented blocks),
`colourBySource`, `palette`, `ground: false` (lie everything on a flat plane). `city.ground.sample(x, z)` gives the
height of the ground anywhere (metres above Tahrir Square's street), for putting a camera or a character on it.
`city.pick(raycaster)` returns the building under the pointer.
For street level, `await city.ready(camera)` and then `city.pois(camera.position, 100)` lists the shops, cafés, mosques and
metro entrances within 100 m, nearest first, with both names (`{ kind, name, nameAr, x, y, z, distance }`; `{ kinds: ["cafe"] }`
filters), and `city.streetAt(position)` gives the street under it: name in both languages, width, lanes, surface, one way.
`showPois: true` draws a pin on the kerb in front of each place. Trees, lamps, doors, metro signs, zebra crossings and speed
bumps are always drawn, as cheap shapes. Prefer your own meshes?
`decodeTile()` from `cairo-map/format` gives plain arrays.

## What's real and what's guessed

Every building in the tiles says where its outline and its height came from. Today:

<!-- stats:start (written by npm run build, don't edit by hand) -->
| Of 206,273 buildings | Count | Share |
| --- | ---: | ---: |
| Real outlines (OpenStreetMap, Open Buildings or added by hand) | 188,457 | 91.4% |
| Real heights (mapped in OpenStreetMap, set by hand, or read from Open Buildings' height raster) | 162,539 | 78.8% |
| Invented (filler blocks along real streets) | 17,816 | 8.6% |

Of the real heights, 908 are mapped or set by hand and 161,631 are read from the raster. **Checked against 876 Cairo buildings with a mapped height or floor count, the raster's heights are off by 8.4 m on average (median 6.0 m, bias −4.6 m); the district guess they replace was off by 14.7 m.** Those mapped buildings lean toward big landmarks and offices, so small houses may do worse: see [docs/height-check.md](docs/height-check.md).

OpenStreetMap as of 2026-12-01, Open Buildings v3 (outlines) and 2.5D Temporal 2023 (heights). Every building in the tiles says where its outline and its height came from.

**The ground** is the Copernicus DEM GLO-30 smoothed to bare ground on a 15 m grid: from the Nile, 7.2 m below Tahrir Square (its banks 4.4 m above the water), to 178 m above it at the Muqattam edge of the map. See [docs/FORMAT.md](docs/FORMAT.md#the-ground).

**Street level** (format 1.4, from what OSM already tags): 3,243 trees (808 spaced along 68 mapped tree rows), 454 street lamps, 2,936 places (237 mosques, 255 cafés, 40 bakeries, 105 pharmacies, 12 koshary shops, 921 shops, 47 metro stations and 47 entrances), 560 building entrances, 709 zebra crossings and speed bumps. Of 32,662 street pieces, 49 say their width, 310 their lanes, 828 their surface and 67 their sidewalks: the rest take the class default. What is missing is listed in [docs/osm-gaps.md](docs/osm-gaps.md#street-level).
<!-- stats:end -->

![The same view coloured by source: green real height, amber real outline with a guessed height, red invented](docs/images/cairo-sources.jpg)

The honest list of what's wrong or made up:

- **Most heights come from a satellite raster, not a survey.** OpenStreetMap has a height or floor count for few
  buildings here, so the rest take the median height of Google's
  [Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/) raster inside their
  outline: about 7 m off on average in Cairo ([measured](docs/height-check.md)), and often too tall by a few metres.
  The raster stops at 100 m and reads towers low, so towers keep OSM's or hand-set heights; where it saw no building
  (about one in seven) the height is still a guess from the district's usual range
  ([`corrections/districts.json`](corrections/districts.json)), and the districts are drawn from OSM's real neighbourhood borders (below).
- **Open Buildings outlines are satellite-traced, not surveyed.** Where OSM has no building, the map takes Google's
  [Open Buildings](https://sites.research.google/gr/open-buildings/) outline (confidence 0.70 or more), cut back from
  OSM buildings and streets. In packed blocks neighbours can merge into one shape, and a small shed or a courtyard
  wall can be missing or added. They're marked `open-buildings`.
- **A few blocks are still invented.** Where neither source has a building, plain blocks fill the street frontage.
  They're marked `filler` and can be hidden.
- **Minarets are guessed** where a mosque has none mapped: one thin minaret near a corner.
- **The ground is a smoothed estimate.** It comes from the Copernicus DEM, a 30 m model of the surface with rooftops
  in it, which we smooth down to bare ground. It is right to a few metres: in packed blocks it can sit a metre or two
  above the real streets, cliffs are rounded off over about a hundred metres, and the Nile lies at one level
  (about 7 m below Tahrir, with the banks about 5 m above the water) rather than following the real walls and slopes
  of the corniche. Streets, areas and bridge decks follow it; no tunnels, underpasses or terraces.
- **Districts have a character, read from descriptions, not measured.** Seventeen districts take their borders from OSM's
  neighbourhood polygons (one is cut by hand at a stated latitude; none needed a hand-drawn ring), and each has an era,
  a wall palette, a roof colour and a mix of roof shapes taken from its Wikipedia description
  ([`corrections/districts.json`](corrections/districts.json)). The colours and the roof mix are our reading of those
  words. They only fill in what is missing: a mapped height, floor count, roof shape, `building:colour`,
  `building:material` or `roof:colour` always wins, and a measured height is never changed. OSM tags colour or
  material on only about a dozen buildings here, so almost every wall colour is a district default. The qism (ward) borders are not
  in OSM here, so Bulaq, the old city and the rest are unions of shiakha polygons that we chose by hand.
- **Roofs are mostly flat** (right for most of Cairo); domes and pyramids only where OSM maps a roof shape. Villa
  districts (Garden City, Zamalek, Manial) get some hipped and pyramidal roofs on small untagged buildings.
- **Most landmarks are still simple shapes.** The Citadel, the Cairo Tower, the Egyptian Museum, the Sultan Hassan and Al-Rifai mosques, Al-Azhar, Bab Zuweila, Qasr el-Nil bridge and the pyramids are hand-built models; the rest are OSM boxes.
- **Street level shows what OSM tags, and OSM tags little of it here.** Streets, trees, lamps and shops are mapped
  only here and there: a street's width is from its tags for 6 streets in 10,000 (the rest take a width by class, or from `lanes`
  for about a hundred), sidewalks are mapped on a few dozen, and most trees, lamps and doors are simply not in OSM, so a walk
  down Talaat Harb Street shows bare pavement with a few pins and signs. Nothing is invented to fill that in except the
  spacing of trees along a mapped tree row; [`docs/osm-gaps.md`](docs/osm-gaps.md#street-level) lists what to map.
- **The area is two rectangles, about 119 km².** The centre is about 9 by 9 km around Tahrir (81 km², from Dokki and Mohandessin in the west to the Muqattam edge in the east and from Zamalek's north end to Fustat in the south). A second block of about 38 km² reaches west across Giza to the plateau, so the pyramids stand on real tiles and ground ([`docs/FORMAT.md`](docs/FORMAT.md#parts): the map is a list of rectangular parts). Imbaba, Omraneya in the north and the Maadi side to the south are not in it. The map grows ring by ring ([`ROADMAP.md`](ROADMAP.md) step 7): Heliopolis and Maadi aren't in it yet, and the edge tiles are cut at the parts' edges, so streets and blocks end there. The height raster saw no building for 30% of them in the centre (informal blocks and the Muqattam slope); those keep their district's guess.

[`ROADMAP.md`](ROADMAP.md) ranks what makes it more real next, and [`docs/osm-gaps.md`](docs/osm-gaps.md) lists what
OpenStreetMap is missing here, so anyone can fix it at the source.

## Rebuild the map

One command goes from OpenStreetMap to the finished tiles:

```sh
npm run map
```

It fetches the area from OpenStreetMap as it was on a pinned date (`pipeline/area.json`), checks every layer against
the checksums in `pipeline/osm.lock.json`, applies the hand corrections in [`corrections/`](corrections/README.md),
and writes `data/`, the numbers above and the OSM gaps list. Open Buildings' polygons come as one 1.3 GB file per S2
cell; `npm run fetch` streams the one cell over Cairo, keeps the footprints inside the area (about 37 MB of text), and
checks them against `pipeline/open-buildings.lock.json`. Set `CAIRO_MAP_OB_CACHE` to keep them outside the checkout.
The heights come from two 1.5 GB GeoTIFFs of which it reads only the blocks over the area, with range requests and a
small reader of its own, into a 43 MB grid pinned by `pipeline/heights.lock.json` (`CAIRO_MAP_HEIGHTS_CACHE`). The
ground comes the same way from one block of the Copernicus DEM (about 650 KB from the two 1 degree squares the area straddles, `pipeline/ground.lock.json`,
`CAIRO_MAP_DEM_CACHE`). The same date and corrections always give the same tiles. To move to newer OSM data, change `osmDate` and run `node pipeline/fetch.mjs --update`. It takes about a
minute and has no dependencies beyond Node.

`npm run geojson` exports the whole map as GeoJSON in longitude and latitude, `npm test` checks the tiles, and
`bash tools/shots.sh` renders the demo's named views to `out/shots/`.

## The format

`data/manifest.json` describes the map; `data/tiles/*.bin` hold 1 km squares of buildings (outline, height, base,
roof shape, use, floors, names in Arabic and English, OSM id, and where the outline and height came from), streets
and bridge decks, parks and squares, minarets, lamps and trees, and (1.4) the shops and other places, the entrances of buildings, speed bumps and crossings, and what each street is made of; `data/base.bin` holds the Nile and its banks, and `data/ground.bin` the ground under all of it. It's a small
documented binary format: see [`docs/FORMAT.md`](docs/FORMAT.md).

## Contributing

Fix OpenStreetMap, correct a height or a name in [`corrections/`](corrections/README.md), or take the top item in
the [roadmap](ROADMAP.md). See [`CONTRIBUTING.md`](CONTRIBUTING.md), including the one hard rule: nothing copied or
traced from Google Maps or any other source whose licence doesn't allow it.

## Licences

Three licences, kept apart (the hand-built models, like the Citadel, the Cairo Tower, the Egyptian Museum, the two mosques, Al-Azhar, Bab Zuweila, Qasr el-Nil bridge and the Giza pyramids, are part of the ODbL database; their sources, with each reference photo's author and licence, are in `models/*/SOURCES.md`):

- **Map data** (`data/`, `corrections/`): © OpenStreetMap contributors and [Open Buildings](https://sites.research.google/gr/open-buildings/)
  by Google (offered under CC BY 4.0 or ODbL; we take ODbL), all under the
  [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Credit "© OpenStreetMap contributors ·
  Open Buildings by Google" wherever the map is seen, and share changed versions of the database under the same licence. Sources per layer
  are in [`data/LICENSE.md`](data/LICENSE.md).
- **The ground** (`data/ground.bin`): the [Copernicus DEM GLO-30](https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model),
  smoothed to bare ground, under the Copernicus WorldDEM-30 licence, not the ODbL. It is a separate file, free to use
  and share with the credit "Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space
  GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved" (already in the loader's
  `CREDIT` and the manifest) and this notice: *the organisations in charge of the Copernicus programme by law or by
  delegation do not incur any liability for any use of the Copernicus WorldDEM-30*. Details in
  [`data/LICENSE.md`](data/LICENSE.md).
- **Code** (the pipeline, the loader, the demo): [MIT](LICENSE).

The demo loads [three.js](https://threejs.org) (MIT) from a CDN and uses your system's fonts.
