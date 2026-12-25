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
| `districts.json` | Each district: its border (OSM neighbourhood polygons by way id, or a hand-drawn ring), its era and what its buildings look like (wall palette, roof colour, material, roof shapes), the height range used only where a height is guessed, and how fully its street frontage is filled. See below. |

Find an element's id by clicking it on https://www.openstreetmap.org (the "Query features" tool) or in the demo, which
shows the id of the building you click.

After editing, rebuild with `npm run build` and check the change in the demo (`npm run demo`).

## districts.json

A building (and a point on a street) takes the **first** district in the file whose border holds it. Outside every
border it takes the district with the nearest border within 300 m, else the one whose border `source` is `none`.

```
{ "id", "name", "ar", "style",
  "era":     "when it was built and what it looks like, one line",
  "about":   "what the cited source says, in a sentence",
  "sources": [ { "title", "url", "licence" } ],       // freely licensed only (Wikipedia is CC BY-SA 4.0)
  "border":  { "source": "osm", "ways": [OSM way ids], "north": lat, "south": lat, "note": "which polygons" }
          or { "source": "hand", "rings": [ [[lat, lon], ...] ], "note": "why OSM has none" }
          or { "source": "none" },
  "walls": ["#rrggbb", ...], "roof": "#rrggbb", "material": "brick|stone|concrete|plaster",
  "roofs": { "flat": 0.7, "hipped": 0.3 },            // shares for untagged small buildings (under 350 m2)
  "height": [low, high],                             // metres, only for heights that are guessed
  "fill": 0..1, "rows": 1|2, "tight": true }         // filler density, how many blocks deep, narrower blocks
```

- **Borders.** OSM has no qism boundaries here, only neighbourhood (shiakha) and island polygons, which the pipeline
  fetches as the pinned `districts` layer (same date and lock as the other layers, `pipeline/queries.mjs`). Each
  district lists the polygons that belong to it. `north` / `south` cut a polygon at a latitude: Gezira is the island's
  OSM polygon south of 30.0535 N, Zamalek the same polygon after it. A `hand` ring is for a place OSM has no polygon
  for; none is used today. The build log says which source each district's border came from.
- **Character.** Eras and descriptions come from the Wikipedia pages in `sources` (CC BY-SA 4.0; paraphrased, nothing
  copied). The palettes, roof colours and roof shares are our reading of them, not measurements: change them freely
  and say why in the pull request.
- **What it never touches.** A height, floor count, `roof:shape`, `building:colour`, `building:material` or `roof:colour`
  from OSM (or a hand correction) wins over everything here, and the district `height` range only fills heights that
  are guessed. Measured heights are not changed.
