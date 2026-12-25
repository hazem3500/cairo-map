# Licence of the map data

Everything in this `data/` folder, and the `corrections/` folder that feeds it, is a database derived from
OpenStreetMap and Google's Open Buildings.

**Map data © OpenStreetMap contributors**, available under the
[Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See
https://www.openstreetmap.org/copyright.

**Building footprints from [Open Buildings](https://sites.research.google/gr/open-buildings/) by Google (v3)** and
**building heights from [Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/) by Google
(v1, the 2023 raster)**, which Google offers under either CC BY 4.0 or ODbL 1.0 "at your choice"
(checked 2026-12-25 on both datasets' pages). This database takes the **ODbL 1.0**, so all sources sit under one
licence. The heights come from Sentinel-2 images: *we have leveraged Copernicus Sentinel data (2016-2023) processed by
the European Space Agency.*

This derived database is offered under the same licence, ODbL 1.0. If you use it:

- **Credit it.** Show "© OpenStreetMap contributors · Open Buildings by Google" where people see the map (on screen, in the corner, is the usual
  place), and link to https://www.openstreetmap.org/copyright and https://sites.research.google/gr/open-buildings/ where you can.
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
| Building footprints where OSM has none (outline `open-buildings`), kept at confidence 0.70 or more, cut back from OSM buildings and streets | Google Open Buildings v3 (`polygons_s2_level_4_gzip`, cell `145`) | ODbL 1.0 (chosen; also offered as CC BY 4.0) | v3, published 2023-06-23; pinned in `pipeline/open-buildings.lock.json` |
| Building heights where OSM has none (height `open-buildings`): the median of the raster's building cells inside each outline, kept at presence 0.50 or more and never at the raster's 100 m cap | Google Open Buildings 2.5D Temporal v1, 2023 raster (`building_height`, `building_presence`), tiles `14584_2023_06_30` of S2 cell 15, EPSG:32636 | ODbL 1.0 (chosen; also offered as CC BY 4.0) | v1, imagery of 2023, files of 2024-10-31; pinned in `pipeline/heights.lock.json` |
| Estimated heights where neither OSM nor the raster has one (marked `guessed` in the tiles) | Rules in `pipeline/`, from `corrections/districts.json` | ODbL 1.0 (derived) | every build |
| Street-wall blocks where neither OSM nor Open Buildings has an outline (marked `filler`) | Generated along OSM streets | ODbL 1.0 (derived) | every build |
| The Citadel's hill, the Cairo Tower's shaft | Hand-made shapes in `corrections/landmarks.json` | ODbL 1.0 | 2026-12-25 |
| Hand corrections in `corrections/` | Contributors to this repository | ODbL 1.0 | per commit |

No other map source is used. Nothing was copied or traced from Google Maps, Bing, Apple Maps or any other commercial
map, photo or 3D model.
