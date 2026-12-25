# Licence of the map data

Everything in this `data/` folder, and the `corrections/` folder that feeds it, is a database derived from
OpenStreetMap.

**Map data © OpenStreetMap contributors**, available under the
[Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See
https://www.openstreetmap.org/copyright.

This derived database is offered under the same licence, ODbL 1.0. If you use it:

- **Credit it.** Show "© OpenStreetMap contributors" where people see the map (on screen, in the corner, is the usual
  place), and link to https://www.openstreetmap.org/copyright where you can.
- **Share alike.** If you publicly use a changed version of this database, or a database you made from it, offer that
  database under the ODbL too.
- **Keep it open.** Don't add technical restrictions that stop people from using the database.

A picture, game or film made with the data is a "produced work": it can carry any licence you like, as long as it
shows the credit above.

The source code in this repository (the pipeline, the loader and the demo) is a separate work under the MIT licence
in [`../LICENSE`](../LICENSE). The two licences don't mix: MIT never covers the data, and ODbL never covers the code.

## Sources by layer

| Layer | Source | Licence | Data as of |
| --- | --- | --- | --- |
| Building outlines; heights, floors and roof shapes where mapped; names | OpenStreetMap | ODbL 1.0 | 2026-12-01 (pinned in `pipeline/osm.lock.json`) |
| Streets, bridges, rail, the Nile, parks, squares, places | OpenStreetMap | ODbL 1.0 | 2026-12-01 |
| Estimated heights where OSM has none (marked `guessed` in the tiles) | Rules in `pipeline/`, from `corrections/districts.json` | ODbL 1.0 (derived) | every build |
| Street-wall blocks where OSM has no outlines yet (marked `filler`) | Generated along OSM streets | ODbL 1.0 (derived) | every build |
| The Citadel's hill, the Cairo Tower's shaft | Hand-made shapes in `corrections/landmarks.json` | ODbL 1.0 | 2026-12-25 |
| Hand corrections in `corrections/` | Contributors to this repository | ODbL 1.0 | per commit |

No other map source is used. Nothing was copied or traced from Google Maps, Bing, Apple Maps or any other commercial
map, photo or 3D model.
