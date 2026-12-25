# The cairo-map format (version 1.3)

Everything lives in `data/`:

| File | What it holds |
| --- | --- |
| `manifest.json` | The map's description: origin, projection, tile list, districts, landmarks, credit, and the source counts |
| `base.bin` | The layers that span the whole map: the Nile and other water, the river banks |
| `ground.bin` | The ground under all of it, as a grid of heights (new in 1.1, with its own licence: see [The ground](#the-ground)) |
| `tiles/<col>_<row>.bin` | Everything else, cut into 1 km squares: buildings, streets, parks and squares, poles |
| `stats.json` | How many buildings have real outlines and real heights (also in the manifest) |

`loader/format.js` reads and writes it with no dependencies (`decodeTile(bytes)`), in browsers and in Node. If you'd
rather have GeoJSON, `npm run geojson` writes `out/cairo-map.geojson` in longitude and latitude.

## Tile ids, versions and checksums

A tile's id is `<col>_<row>` (for example `-1_0`) and never changes for the same place: a bigger area only adds
tiles. Each manifest entry has the tile's `sha256`, so a game can cache tiles and refetch only the ones whose
checksum changed. `manifest.version` is the map's release (the package version), and `osmDate` the OpenStreetMap
snapshot it was built from.

## Coordinates

Positions are metres on a flat plane around `manifest.origin` (Tahrir Square): **x grows east, z grows south**, so in
three.js the map lies on the ground plane with north toward -z. Heights in the tiles are metres above the ground under
the feature: a building's `base` and `height`, a street's `deck` and a pole's `y0` and `y1` all count up from the
ground layer (see below), or from the flat plane at 0 for a reader that ignores it. Zero is the street at the origin.

```
x = (lon - origin.lon) * projection.metresPerDegreeLon
z = -(lat - origin.lat) * projection.metresPerDegreeLat
```

Over 6 km the flat plane is off by under a metre. A feature is stored in the tile that holds its centre
(`col = floor(x / tileSize)`, `row = floor(z / tileSize)`); streets and rail lines are split at tile edges.

## A tile file

All numbers are little-endian.

```
uint32   magic 0x31544d43 ("CMT1")
uint32   header length L
L bytes  UTF-8 JSON: { col, row, strings: [...], count: { buildings, roads, areas, poles } }
         then the records, in this order: buildings, roads, areas, poles
```

**Paint (1.3).** When OSM says what a building looks like, the tile's JSON header has `paint: [[i, wall, roof, material], ...]`,
one entry per such building: `i` its index among the tile's buildings, `wall` and `roof` the colour as 0xRRGGBB (as a JSON
number) or -1 for none, `material` an index into `Material` (0 none, 1 brick, 2 stone, 3 concrete, 4 plaster, 5 glass,
6 wood, 7 metal) from `building:material`. Buildings not listed have no paint, and readers that do not know the key
ignore it. `decodeTile` gives such a building `paint: { wall, roof, material }`; the loader prefers it to the district palette.

Names are indexes into `strings` (`0xffff` means none). An OSM reference is a type byte (0 none, 1 node, 2 way,
3 relation) and the id as a float64, shown as `n123`, `w123` or `r123`.

A **polyline** (a footprint ring or a street) is a uint16 point count, then the first point as two int32, then every
next point as two int16 deltas from the one before, all in quarter metres. Rings are always open: the last point never
repeats the first, so close them yourself when drawing (the writer guarantees this for every source).

### Building

| Type | Field | Meaning |
| --- | --- | --- |
| uint8 | outline | where the footprint came from: 0 `osm`, 1 `open-buildings` (Google Open Buildings, ODbL), 2 `by-hand`, 3 `filler` (invented) |
| uint8 | heightFrom | where the height came from: 0 `osm-height`, 1 `osm-levels`, 2 `open-buildings` (read from Google's Open Buildings 2.5D Temporal raster, ODbL; typical error in Cairo in `docs/height-check.md`), 3 `by-hand`, 4 `guessed` |
| uint8 | roof | 0 flat, 1 gabled, 2 hipped, 3 pyramidal, 4 dome, 5 onion, 6 skillion, 7 round |
| uint8 | use | 0 building, 1 worship, 2 historic, 3 tower, 4 civic, 5 museum, 6 bridge, 7 kiosk |
| uint8 | district | index into `manifest.districts`: the district whose real border holds the building (1.3; earlier maps used the nearest of a few seed points) |
| uint8 | flags | 1 a part of a bigger building (`building:part`), 2 a minaret was guessed for it, 4 stands on a hill (set by earlier builds that had a hand-made hill; the ground layer replaces it) |
| uint16 | height | top of the walls and roof, decimetres above street level |
| uint16 | base | where the walls start, decimetres (above 0 for parts that float, like a dome on a drum, or on a hill) |
| uint8 | levels | floors from OSM, 0 if unknown |
| osm ref | osm | the OSM element, or none |
| uint16 ×2 | name, nameAr | English and Arabic names |
| polyline | pts | the footprint |

The building's own height is `height - base`. When the roof isn't flat, `height` includes it, as in OSM.

### Road

| Type | Field | Meaning |
| --- | --- | --- |
| uint8 | cls | 1 motorway, 2 trunk, 3 primary, 4 secondary, 5 tertiary, 6 unclassified, 7 residential, 8 living_street, 9 pedestrian, 10 service, 11 footway, 12 rail |
| uint8 | flags | 1 a bridge deck, 2 one way |
| uint8 | half | half the width, quarter metres |
| int16 | deck | height of a bridge deck, decimetres (0 on the ground) |
| osm ref, uint16 ×2, polyline | osm, name, nameAr, pts | |

### Area

| Type | Field | Meaning |
| --- | --- | --- |
| uint8 | type | 1 grass, 2 park, 3 pitch, 4 cemetery, 5 rail, 6 wood, 7 square, 8 water, 9 hill (none in this map any more), 10 bank |
| uint8 | line | 1 if `pts` is a line (rail tracks, river banks), 0 if it is a ring |
| uint16 | height | decimetres, for hills |
| osm ref, uint16 ×2, polyline | osm, name, nameAr, pts | |

### Pole

Minarets, lamp posts, bridge piers and towers: upright cylinders.

| Type | Field | Meaning |
| --- | --- | --- |
| uint8 | kind | 0 minaret, 1 lamp, 2 pier, 3 tower, 4 mast, 5 tree |
| int32 ×2 | x, z | quarter metres |
| int16 | y0 | bottom, decimetres |
| uint16 | y1 | top, decimetres |
| uint8 | r | radius, decimetres |

## The ground

`manifest.ground` names the file (`ground.bin`), its checksum and the grid's cell size. It holds the bare ground as a
regular grid of nodes, 15 m apart, covering `manifest.rect`:

```
uint32   magic 0x31474d43 ("CMG1")
uint32   header length L
L bytes  UTF-8 JSON: { cols, rows, cell, x0, z0, waterLevel, bankLevel }
         then cols * rows int16, row after row from the north edge (z0) and west to east, in centimetres
```

Node (i, j) lies at x = x0 + i * cell, z = z0 + j * cell. Between nodes the ground is the bilinear blend of the four
around it; outside the grid it is the nearest edge. Heights are metres above the street at the origin, so Tahrir
Square is 0, the Nile is about 7 m below it and the Citadel about 60 m above. `waterLevel` is the Nile's surface and
`bankLevel` the typical height of its banks, used to hold a bridge deck at bank level where it crosses the river.
`loader/ground.js` reads it and samples it (`Ground.sample(x, z)`), with no dependencies.

How a reader uses it (the bundled loader does exactly this): a building's walls start at the lowest ground under its
outline and its roof stands `height` above the highest; streets, rail, areas and bridge decks lie on the ground at
their own offsets (a deck at the higher of the ground and `bankLevel`); poles stand on it; the Nile's polygons (water
areas with no OSM id) lie flat at `waterLevel`, and any other water at the top of the ground around it.

**Where it comes from.** The Copernicus DEM GLO-30 (a 30 m *surface* model: rooftops and treetops are in it),
resampled onto the grid, then (`pipeline/ground.mjs`) each land node takes the 5th percentile of the land nodes within
150 m (streets and open ground are the lowest things around), and a 75 m Gaussian blur over land takes the steps out.
The river (its polygons plus half a cell of shore) is set to one level, the median of the DEM's own flattened river, and land is kept at least 0.4 m above it.
This is a smoothed estimate of bare ground, not a survey: in packed blocks it can sit a metre or two above the real
streets, and cliffs are rounded off over about a hundred metres.

**Plateaus.** Where the DEM (a 30 m surface model) turns a real steep spur into a soft slope, `corrections/ground.json`
gives a ring from OSM; inside it the ground is one level (the 90th percentile of the smoothed ground there) and it
blends back to the DEM over a skirt, which is how the Citadel's rock spur keeps its scarp.

**Licence.** The ground file is not under the ODbL: it is Copernicus data under its own licence, kept in its own file
so the database stays separate. See `data/LICENSE.md`; wherever the map is shown, the credit in `manifest.credit` (which
includes the Copernicus notice) must be shown.

## Models

Hand-built landmarks are not tiles. `manifest.models` lists them, each as a small JSON file under `models/` that the
loader turns into three.js meshes with no other library (`loader/model.js`, which uses `loader/model-geometry.js`, a
pure module that also runs in Node for the checks).

```
{ id, name, ar, file, bytes, sha256, x, z, heading, triangles, replaces: ["r446128", ...], licence: "ODbL-1.0", sources }
```

`x`, `z` are map metres of the model's origin, which stands on the ground there. `heading` is the compass bearing of
the model's +z axis (the Citadel's is the qibla, 132 degrees), so the loader rotates it by `180 - heading` degrees
about the vertical. `replaces` lists the OSM elements the model stands in for: the build drops them from the tiles
(`corrections/models.json` names them, no ids live in code), so nothing is drawn twice. A reader that ignores
`manifest.models` still shows a valid map, only with the OSM shapes missing at that place.

**The parts file** (`cairo-map-model/1`): `{ format, name, units: "m", frame, budget: { triangles }, materials, parts }`.
The frame is x right, y up, z toward the qibla, origin on the floor at the middle of the prayer hall. `materials` maps a
name to `{ color, roughness, metalness?, vary?, texture? }` (`vary` is a per-part colour variation, `texture` one of
`ashlar` (stone courses), `soft` (blotchy), `fine` (a faint grain, for smooth lead, plaster and alabaster)). Each part is `{ id, kind, material, at: [x, y, z], on, ... }`:

| kind | what it is | its own fields |
| --- | --- | --- |
| `box` | a block with chamfered edges | `size [w, h, d]`, `bevel` |
| `frustum` | a rectangle narrowing to a smaller one: a pyramid without its capstone | `size [w, d]`, `top [w, d]`, `h` |
| `cyl`, `lathe` | a cylinder, a solid of revolution | `r`, `h`, or `profile [[r, y]...]`, `seg` |
| `dome`, `arch`, `archwall` | domes, an arch, a wall with an arched opening | `r`, `rise`, `ribs`, `ribDepth`, `span`... |
| `prism` | a polygon extruded | `outline [[x, z]...]` (or `pts`), `h` |
| `helix` | bars winding round a shape of revolution (a lattice shaft) | `profile [[r, y]...]`, `turns` (negative winds the other way, 0 is straight), `starts`, `w`, `t`, `seg`, `phase` |
| `sweep`, `crenel` | a section swept along a path that follows the ground; merlons along it | `path`, `section`, `pitch`, `size` |

Shared fields: `yaw` (degrees), `y` null with `on` (the id of the part it rests on, or `"ground"`), `dy`, `group`,
`embed` (groups it may cut into), `sink` (metres it may go below the ground), `places`, `repeat { n, step }` and
`mirror` ("x", "z" or "xz") to place many from one line. Sizes in the file are the real ones, in metres.

**The check** (`npm run check-model`, also in `npm test` and at every build): every part states what it rests on and
touches it (within 6 cm), none floats or sinks, parts of different groups do not cut into each other by more than
30 cm unless allowed, and the triangle count is inside `budget`. The build stops if a model fails.

**Licence.** A model's placement and wall path come from OpenStreetMap, so the file is ODbL 1.0, like the tiles. It sits
in its own file, apart from the Copernicus ground. Sources and credits for each model are next to it
(`models/citadel/SOURCES.md`).

## Far landmarks

Some landmarks are far outside the tiles: the Giza pyramids are 12 km from Tahrir, and the map only covers about 5 km.
`manifest.far` lists them, each a parts file like any model (above), and the loader shows them without any tile or
ground layer there:

```
{ id, name, ar, file, bytes, sha256, x, y, z, heading, triangles, plateau: { radius, colour, drop }, haze: { range, max }, licence, sources }
```

- **Where.** `x`, `z` are map metres of the model's origin (the true position, projected like everything else, so the
  pyramids are 12.15 km from Tahrir in the model and 12.17 km on the globe). `y` is how many metres the model's ground
  stands above Tahrir, stated by hand where no ground layer reaches. `heading` works as for models; 180 means the
  model's x axis points east and its z axis south, like the map.
- **What it stands on.** `plateau` is a flat disc of rock at `y` (`radius` metres, `colour`), with a cliff of `drop`
  metres down to the valley floor. `manifest.farGround` is that floor, `{ y, size, x, z, colour, haze }`: one flat
  square running out to the horizon, below the Nile so that it never shows inside the tiles.
- **How it fades.** The scene's fog ends long before 12 km, so far landmarks do not use it. Each of their materials
  blends toward the sky colour by `max * (1 - exp(-distance / range))` (distance from the camera, in metres), the same
  for the landmark, its rock and the floor (the floor's `max` is 1, so it melts into the sky at the horizon; a
  landmark's is lower, so it stays readable). Pass the sky colour as `CairoMap.load(url, { haze })` (default
  `0xe9d9bd`, the demo's), and set the camera's `far` to 100 km or more so the floor reaches the horizon.
- **The check** is the same as for models, on flat ground, with its own triangle budget: the build stops if a far
  landmark fails it. `CairoMap.load(url, { far: false })` skips them. A reader that ignores `manifest.far` shows a
  valid map, only without the pyramids.

## Versioning

`manifest.format` is `cairo-map/1.3`. New fields go at the end of the JSON header or in new files, so version 1 readers
keep working; a change that breaks readers becomes `cairo-map/2`. 1.1 adds `ground.bin` and `manifest.ground` (an
older reader ignores both and draws everything on the flat plane, as before) and drops the hand-made Citadel hill from
`base.bin`, so with an older reader the Citadel now stands on flat ground like the rest. `manifest.credit` grew the
Copernicus notice: show the whole string. 1.2 adds `manifest.far` and `manifest.farGround` (an older reader ignores both and
draws the map without the pyramids). 1.3 gives
`manifest.districts` real borders and a character each (below), and tiles the `paint` header key; the building record is
unchanged, so an older reader still reads every tile (its district colours come from `style`, as before).

## Districts

`manifest.districts[i]` (the index in each building's `district` byte):

```
{ id, name, ar, style, height: [low, high], era, about, walls: ["#rrggbb", ...], roof: "#rrggbb", material,
  border: { source: "osm" | "hand" | "none", note }, sources: [url, ...] }
```

`border.source` says where the district's border came from: OSM neighbourhood polygons, a hand-drawn ring, or none (the
district for everything outside the others). The borders themselves are in `corrections/districts.json`, not in the
tiles. `walls` is the wall palette (a building takes one of them by its position), `roof` the roof colour, `height` the
range used where a height is only guessed. `sources` are the freely licensed pages the description was read from. The
loader colours a building by, in order: OSM's `building:colour`, OSM's `building:material`, its use (a mosque, a
museum), the district's `walls`. `CairoMap.load(url, { colourByDistrict: true })` instead paints each district one flat
colour (`city.districtColours()` for a legend); the demo's "Show districts" checkbox does this.
