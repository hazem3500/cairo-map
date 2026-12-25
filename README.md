# cairo-map

**An open 3D map of central Cairo for the browser**, built from OpenStreetMap: about 10,000 real building outlines, every street,
the Nile and its bridges, parks, minarets and the landmarks people know, from Tahrir to the Citadel. Clone it and
fly around in a minute, or load it into your own three.js scene.

![Downtown Cairo from above Tahrir Square, looking north-east toward the old city](docs/images/cairo.jpg)

<sub>Rendered from the map. Map data © OpenStreetMap contributors.</sub>

**[Fly around the live demo](https://hazem3500.github.io/cairo-map/demo/)**

## Quick start

You need [Node.js](https://nodejs.org) 20 or newer and nothing else (no install step).

```sh
git clone https://github.com/hazem3500/cairo-map.git
cd cairo-map
npm run demo
```

Open http://localhost:8080 and drag to move, right-drag (or two fingers) to turn, scroll to zoom, WASD to fly. Click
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
// Show CREDIT ("© OpenStreetMap contributors") on screen wherever the map is seen.
```

The map lies on the ground plane in metres: x east, z south, y up, with Tahrir Square at the origin
(`city.project(lat, lon)` converts). Use a renderer with `logarithmicDepthBuffer: true` when the camera sees
kilometres. Options: `radius` (metres kept loaded around the camera), `showFiller` (draw the invented blocks),
`colourBySource`, `palette`. `city.pick(raycaster)` returns the building under the pointer. Prefer your own meshes?
`decodeTile()` from `cairo-map/format` gives plain arrays.

## What's real and what's guessed

Every building in the tiles says where its outline and its height came from. Today:

<!-- stats:start (written by npm run build, don't edit by hand) -->
| Of 23,201 buildings | Count | Share |
| --- | ---: | ---: |
| Real outlines (OpenStreetMap or added by hand) | 10,166 | 43.8% |
| Real heights (a mapped height or floor count, or set by hand) | 312 | 1.3% |
| Invented (filler blocks along real streets) | 13,035 | 56.2% |

OpenStreetMap as of 2026-12-01. Every building in the tiles says where its outline and its height came from.
<!-- stats:end -->

![The same view coloured by source: green real height, amber real outline with a guessed height, red invented](docs/images/cairo-sources.jpg)

The honest list of what's wrong or made up:

- **Most heights are guessed.** OpenStreetMap has a height or floor count for few buildings here, so the rest take
  a value from their district's usual range ([`corrections/districts.json`](corrections/districts.json)). The
  districts themselves are a rough sketch, not real borders.
- **More than half the buildings are invented.** Where OSM has no outlines yet, plain blocks fill the street frontage so
  the city doesn't look bombed out. They're marked `filler`, can be hidden, and are the first thing the roadmap
  replaces.
- **Minarets are guessed** where a mosque has none mapped: one thin minaret near a corner.
- **The ground is flat**, except the Citadel's hill, which is a hand-made plateau.
- **Roofs are mostly flat** (right for most of Cairo); domes and pyramids only where OSM maps a roof shape.
- **Landmarks are simple shapes.** The Cairo Tower is a tapered shaft; nothing is modelled in detail yet.
- **The area is small**: about 5.6 by 5.1 km around Tahrir. The pyramids, Heliopolis and Maadi aren't in it.

[`ROADMAP.md`](ROADMAP.md) ranks what makes it more real next, and [`docs/osm-gaps.md`](docs/osm-gaps.md) lists what
OpenStreetMap is missing here, so anyone can fix it at the source.

## Rebuild the map

One command goes from OpenStreetMap to the finished tiles:

```sh
npm run map
```

It fetches the area from OpenStreetMap as it was on a pinned date (`pipeline/area.json`), checks every layer against
the checksums in `pipeline/osm.lock.json`, applies the hand corrections in [`corrections/`](corrections/README.md),
and writes `data/`, the numbers above and the OSM gaps list. The same date and corrections always give the same
tiles. To move to newer OSM data, change `osmDate` and run `node pipeline/fetch.mjs --update`. It takes about a
minute and has no dependencies beyond Node.

`npm run geojson` exports the whole map as GeoJSON in longitude and latitude, `npm test` checks the tiles, and
`bash tools/shots.sh` renders the demo's named views to `out/shots/`.

## The format

`data/manifest.json` describes the map; `data/tiles/*.bin` hold 1 km squares of buildings (outline, height, base,
roof shape, use, floors, names in Arabic and English, OSM id, and where the outline and height came from), streets
and bridge decks, parks and squares, minarets and lamps; `data/base.bin` holds the Nile and the hills. It's a small
documented binary format: see [`docs/FORMAT.md`](docs/FORMAT.md).

## Contributing

Fix OpenStreetMap, correct a height or a name in [`corrections/`](corrections/README.md), or take the top item in
the [roadmap](ROADMAP.md). See [`CONTRIBUTING.md`](CONTRIBUTING.md), including the one hard rule: nothing copied or
traced from Google Maps or any other source whose licence doesn't allow it.

## Licences

Two licences, kept apart:

- **Map data** (`data/`, `corrections/`): © OpenStreetMap contributors, under the
  [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Credit "© OpenStreetMap contributors"
  wherever the map is seen, and share changed versions of the database under the same licence. Sources per layer
  are in [`data/LICENSE.md`](data/LICENSE.md).
- **Code** (the pipeline, the loader, the demo): [MIT](LICENSE).

The demo loads [three.js](https://threejs.org) (MIT) from a CDN and uses your system's fonts.
