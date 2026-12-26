# Licence of the map data

Everything in this `data/` folder except `ground.bin`, and the `corrections/` folder that feeds it, is a database
derived from OpenStreetMap and Google's Open Buildings. `ground.bin` (the ground layer) is Copernicus data under its
own licence: see [The ground layer](#the-ground-layer) below.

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

## The ground layer

`ground.bin` is made from the **Copernicus DEM GLO-30** (the free and open "Public" instance, COP-DEM_GLO-30-DGED, 2021
release, read from the AWS Open Data bucket `copernicus-dem-30m`), smoothed down from a surface model to bare ground
(`pipeline/ground.mjs`). It is under the **Copernicus WorldDEM-30 licence** (ESA's "Licence for Copernicus DEM instance
COP-DEM-GLO-30-F Global 30m Full, Free & Open", read in full on 2026-12-25), not the ODbL. That licence grants a
free, worldwide, non-exclusive right of reproduction, distribution, communication to the public, and "adaptation,
modification and combination with other data and information". It can sit next to ODbL and CC BY 4.0 data: it asks
for credit and a no-liability sentence, and nothing in it requires the result to be open or forbids it to be combined.
To keep both licences clean the ground is its own file and is never merged into the ODbL database; the tiles hold no
Copernicus values.

If you use the ground layer:

- **Credit it**, wherever the map is shown (it is already in `manifest.credit` and the loader's `CREDIT`): *Produced using
  Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS
  by the European Union and ESA; all rights reserved.* The unmodified data, if you pass it on, carries the same notice
  without "Produced using".
- **Pass on the disclaimer** in any licence or notice that covers your distribution: *The organisations in charge of the
  Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.*
  (`manifest.ground.notice`.)
- **Don't imply endorsement** by Copernicus, ESA, the EU or Airbus, and don't use their logos or marks. Anyone you give
  the ground layer to is bound by the same obligations.

## Sources by layer

| Layer | Source | Licence | Data as of |
| --- | --- | --- | --- |
| Building outlines; heights, floors and roof shapes where mapped; names | OpenStreetMap | ODbL 1.0 | 2026-12-01 (pinned in `pipeline/osm.lock.json`; re-pinned 2026-12-26 for the larger area, same date) |
| Streets, bridges, rail, the Nile, parks, squares, places | OpenStreetMap | ODbL 1.0 | 2026-12-01 |
| Street level (format 1.4): what each street is made of (`width`, `lanes`, `surface`, `sidewalk`, `access`, `oneway`, `lit`), trees (`natural=tree`, `tree_row`), street lamps (`highway=street_lamp`), shops and amenities with their names, metro stations and entrances, building entrances (`entrance=*`), speed bumps and crossings | OpenStreetMap (new layers `trees`, `lamps`, `calming`, `entrances`, `metro`, `pois`; streets from the `roads` layer) | ODbL 1.0 | 2026-12-01 (pinned in `pipeline/osm.lock.json`) |
| Building footprints where OSM has none (outline `open-buildings`), kept at confidence 0.70 or more, cut back from OSM buildings and streets | Google Open Buildings v3 (`polygons_s2_level_4_gzip`, cell `145`) | ODbL 1.0 (chosen; also offered as CC BY 4.0) | v3, published 2023-06-23; pinned in `pipeline/open-buildings.lock.json` (re-read 2026-12-26 for the larger area) |
| Building heights where OSM has none (height `open-buildings`): the median of the raster's building cells inside each outline, kept at presence 0.50 or more and never at the raster's 100 m cap | Google Open Buildings 2.5D Temporal v1, 2023 raster (`building_height`, `building_presence`), tiles `14584_2023_06_30` of S2 cell 15, EPSG:32636 | ODbL 1.0 (chosen; also offered as CC BY 4.0) | v1, imagery of 2023, files of 2024-10-31; pinned in `pipeline/heights.lock.json` (re-read 2026-12-26 for the larger area; four more files for the Giza part, six in all) |
| District borders: the neighbourhood (shiakha) and island polygons (`place=neighbourhood`, `suburb`, `island`, and a few named `landuse=residential` ways); grouped into districts in `corrections/districts.json` | OpenStreetMap | ODbL 1.0 | 2026-12-01 (the `districts` layer in `pipeline/osm.lock.json`) |
| District character: era, wall palette, roof colour and shares, material (read from the descriptions; the colours are our reading, not measurements) | Wikipedia: Downtown Cairo, Garden City, Zamalek, Roda Island, Abdeen Palace, Boulaq, Islamic Cairo, Dokki, Agouza; and, for the larger area, Old Cairo, Coptic Cairo, Fustat, Mokattam, Manshiyat Naser, City of the Dead (Cairo), Mohandiseen, Giza (text paraphrased, nothing copied; facts only) | CC BY-SA 4.0 for the sources; the file itself is ODbL 1.0 | read 2026-12-25, and 2026-12-26 for the larger area |
| Estimated heights where neither OSM nor the raster has one (marked `guessed` in the tiles) | Rules in `pipeline/`, from `corrections/districts.json` | ODbL 1.0 (derived) | every build |
| Street-wall blocks where neither OSM nor Open Buildings has an outline (marked `filler`) | Generated along OSM streets | ODbL 1.0 (derived) | every build |
| The ground (`ground.bin`, and `ground-giza.bin` for the Giza part with desert beyond it): the bare ground under everything, the Nile at one level, from the Muqattam slope to the river | Copernicus DEM GLO-30 Public (`Copernicus_DSM_COG_10_N30_00_E031_00_DEM` and `Copernicus_DSM_COG_10_N29_00_E031_00_DEM`), smoothed by `pipeline/ground.mjs` | Copernicus WorldDEM-30 licence (not the ODbL; separate file, credit and disclaimer above) | 2021 release, files of 2022-05-09, read 2026-12-25 and, for the larger area, 2026-12-26; pinned in `pipeline/ground.lock.json` |
| The Citadel: the Mosque of Muhammad Ali, its courtyard and the curtain wall with towers (`data/models/citadel.json`, from `models/citadel/parts.json`) | Hand-built from OSM outlines and published dimensions; photographs only looked at, listed in `models/citadel/SOURCES.md` | ODbL 1.0 | 2026-12-25 |
| The Giza pyramids, the queens' pyramids and the Great Sphinx (`data/models/giza.json`, from `models/giza/parts.json`, standing on the real ground in the Giza part; `data/models/far-giza.json`, from `models/giza/far.json`, the far landmark shown until the Giza tiles load) | Hand-built from OSM positions and outlines and published dimensions (Wikipedia, CC BY-SA 4.0: numbers only, nothing copied); the plateau's height now comes from the Copernicus ground (see the ground row); listed in `models/giza/SOURCES.md` | ODbL 1.0 | 2026-12-25; on real ground 2026-12-26 |
| The Citadel's rock spur (a level ring in the ground, `corrections/ground.json`) | Ring from OSM (`barrier=city_wall`); level from the Copernicus ground under it | Part of the ground file (Copernicus licence) | 2026-12-25 |
| The Cairo Tower: base, lattice shaft, crown and spire (`data/models/cairo-tower.json`, from `models/cairo-tower/parts.json`) | Hand-built from OSM outlines and heights and published dimensions; photographs only looked at, listed in `models/cairo-tower/SOURCES.md` | ODbL 1.0 | 2026-12-25 |
| The Egyptian Museum (`data/models/egyptian-museum.json`, from `models/egyptian-museum/parts.json`) | Hand-built from OSM outlines and heights and published facts; photographs only looked at, listed in `models/egyptian-museum/SOURCES.md` | ODbL 1.0 | 2026-12-25 |
| The Sultan Hassan and Al-Rifai mosques (`data/models/sultan-hassan.json`, from `models/sultan-hassan/parts.json`) | Hand-built on the two OSM outlines with published dimensions; photographs only looked at, listed in `models/sultan-hassan/SOURCES.md` | ODbL 1.0 | 2026-12-25 |
| Hand corrections in `corrections/` | Contributors to this repository | ODbL 1.0 | per commit |

No other map source is used. Nothing was copied or traced from Google Maps, Bing, Apple Maps or any other commercial
map, photo or 3D model.
