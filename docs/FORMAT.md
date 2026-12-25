# The cairo-map format (version 1)

Everything lives in `data/`:

| File | What it holds |
| --- | --- |
| `manifest.json` | The map's description: origin, projection, tile list, districts, landmarks, credit, and the source counts |
| `base.bin` | The layers that span the whole map: the Nile and other water, the river banks, the hills |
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
three.js the map lies on the ground plane with north toward -z. Heights are metres above the street level at the
origin (the map has no terrain model yet, see the roadmap).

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
| uint8 | district | index into `manifest.districts` |
| uint8 | flags | 1 a part of a bigger building (`building:part`), 2 a minaret was guessed for it, 4 stands on a hill |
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
| uint8 | type | 1 grass, 2 park, 3 pitch, 4 cemetery, 5 rail, 6 wood, 7 square, 8 water, 9 hill, 10 bank |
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

## Versioning

`manifest.format` is `cairo-map/1`. New fields go at the end of the JSON header or in new files, so version 1 readers
keep working; a change that breaks readers becomes `cairo-map/2`.
