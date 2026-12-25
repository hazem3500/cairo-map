# Corrections

Hand fixes that survive every rebuild. The pipeline reads OpenStreetMap first, then applies these files on top, so a
correction here wins over both OSM and the pipeline's guesses. Everything here is part of the map's database and is
shared under the ODbL 1.0 like the rest of it (see [`../data/LICENSE.md`](../data/LICENSE.md)).

**Best of all, fix OpenStreetMap itself** when the real world is what's wrong (a missing building, a wrong name, a
missing `height` or `building:levels`): everyone benefits, and the next rebuild picks it up. Use these files for what
OSM can't or shouldn't hold, or while an OSM fix waits.

**Only add what you know first-hand or from a freely licensed source.** Never copy or trace from Google Maps, Google
Earth, Street View, Apple Maps or any other commercial map or photo: their terms don't allow it, and it would make the
whole map unusable for everyone.

| File | What it fixes |
| --- | --- |
| `features.csv` | One row per OSM element (`w123` way, `r456` relation, `n789` node): a better `height` or `min_height` in metres, `levels`, a `roof` (`flat`, `gabled`, `hipped`, `pyramidal`, `dome`, `onion`, `skillion`, `round`), a `use` (`building`, `worship`, `historic`, `tower`, `civic`, `museum`, `kiosk`), `name_en`, `name_ar`, `hide` (`yes` drops it), and a `note` saying how you know. Leave a cell empty to keep the OSM value. |
| `added.geojson` | Buildings OSM doesn't have yet: polygons in longitude/latitude with `height` (metres), and optionally `roof`, `use`, `name_en`, `name_ar`, `source` (how you know). Draw them in any GeoJSON editor. |
| `models.json` | Hand-built 3D models (parts files under `models/`): where each stands, its heading, and the OSM elements it replaces (they are hidden when the map is built). `far` lists models outside the tiles (the Giza pyramids) with the height of their ground above Tahrir, and `farGround` the valley floor under them. |
| `ground.json` | Plateaus: a ring from OSM inside which the ground is one level, with a skirt that blends back to the DEM (the Citadel's rock spur). |
| `landmarks.json` | The named places the map points at, and the extras some of them need (the Cairo Tower's shaft). |
| `districts.json` | The height guess: for each district its usual range of heights, how fully its street frontage is built, and where it is. |

Find an element's id by clicking it on https://www.openstreetmap.org (the "Query features" tool) or in the demo, which
shows the id of the building you click.

After editing, rebuild with `npm run build` and check the change in the demo (`npm run demo`).
