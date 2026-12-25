// Overpass QL for each raw layer. Every query reads OpenStreetMap as it was at `area.osmDate`, so the same date always
// gives the same data (Overpass keeps the full history). `out geom(bbox)` clips long ways to the area; the points
// outside it come back as null and the pipeline splits there.

export function queries(area) {
    const { south: s, west: w, north: n, east: e } = area.bbox
    const head = `[out:json][timeout:300][date:"${area.osmDate}"][bbox:${s},${w},${n},${e}];`
    const clip = `out geom(${s},${w},${n},${e});`
    return {
        buildings: `${head}(way["building"];relation["building"]["type"="multipolygon"];);${clip}`,
        parts: `${head}(way["building:part"];relation["building:part"];node["tower:type"="minaret"];way["tower:type"="minaret"];);${clip}`,
        roads: `${head}way["highway"];${clip}`,
        areas:
            `${head}(` +
            `nwr["leisure"~"^(park|garden|pitch|stadium|sports_centre|golf_course|playground)$"];` +
            `nwr["landuse"~"^(grass|recreation_ground|cemetery|railway|forest|meadow)$"];` +
            `nwr["natural"~"^(water|wood|scrub|grassland)$"];` +
            `way["railway"~"^(rail|light_rail|subway|tram|narrow_gauge)$"];` +
            `nwr["place"="square"];nwr["area:highway"];way["highway"="pedestrian"]["area"="yes"];` +
            `);${clip}`,
        nile: `${head}(relation["natural"="water"]["water"="river"];relation["waterway"="riverbank"];);way(r);${clip}`,
        // Borders: the neighbourhood (shiakha) and island polygons OSM has here (a few are mapped as named residential land). There are no qism boundaries in OSM for
        // this area, so districts are built from these (corrections/districts.json says which belong together).
        districts: `${head}(way["place"~"^(suburb|neighbourhood|quarter|island)$"];relation["place"~"^(suburb|neighbourhood|quarter|island)$"];way["landuse"="residential"]["name"];);${clip}`,
        places:
            `${head}(` +
            `nwr["name"]["tourism"~"^(attraction|museum|hotel|viewpoint)$"];` +
            `nwr["name"]["historic"];nwr["name"]["amenity"="place_of_worship"];` +
            `nwr["place"~"^(suburb|neighbourhood|quarter|square|island)$"];` +
            `nwr["name"]["man_made"="tower"];nwr["name"]["railway"="station"];` +
            `);out center tags;`,
    }
}
