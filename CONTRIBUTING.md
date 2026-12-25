# Contributing

Thanks for making Cairo better. There are three kinds of help, from easiest to deepest.

## 1. Fix OpenStreetMap

Most of what's wrong here is missing in OpenStreetMap: buildings with no height or floor count, streets with no
buildings drawn, names only in one language. [`docs/osm-gaps.md`](docs/osm-gaps.md) lists the biggest gaps. Fix them
at https://www.openstreetmap.org (press Edit) from your own knowledge or a survey; every map built on OSM gets better,
and this one on its next rebuild.

## 2. Correct the map here

For what OSM can't or shouldn't hold, edit the plain files in [`corrections/`](corrections/README.md): a better
height, a roof shape, a name, a missing building, a landmark, or the district guess. Then:

```sh
npm run map        # fetch the pinned OSM data (first time only) and rebuild data/
npm test           # check the tiles and the counts
npm run demo       # look at it
```

Open a pull request with the correction and the rebuilt `data/`, and say in the `note` column how you know.

## 3. Improve the pipeline, the loader or the demo

Pick the top open item in [`ROADMAP.md`](ROADMAP.md). Show the same three views before and after
(`bash tools/shots.sh tahrir corniche citadel`) next to a freely licensed photo of the real place.

## The rules that keep the map open

- **Only freely licensed sources.** Never copy or trace from Google Maps, Google Earth, Street View, Google's 3D
  Tiles, Apple Maps, Bing or any other map, photo or model whose licence doesn't allow it. A new source goes in the
  table in [`data/LICENSE.md`](data/LICENSE.md) with its licence and date, and must be compatible with the ODbL (or
  stay a separate layer, like terrain will).
- **Two licences, kept apart.** Code is MIT ([`LICENSE`](LICENSE)); the map data in `data/` and `corrections/` is
  ODbL 1.0 ([`data/LICENSE.md`](data/LICENSE.md)). By contributing you agree your code is offered under MIT and your
  data under the ODbL.
- **Small, reproducible changes.** The pipeline has no dependencies beyond Node 20; the same pinned OSM date and the
  same corrections always give the same tiles.
