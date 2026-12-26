// Overpass QL for each raw layer. Every query reads OpenStreetMap as it was at `area.osmDate`, so the same date always
// gives the same data (Overpass keeps the full history). Each statement is asked once per part of the area (`@` below),
// so a part that is not a rectangle with the others costs nothing in the gaps; `out geom(bbox)` clips long ways to the
// box that holds every part, and the points outside it come back as null and the pipeline splits there.

export const partBoxes = area => (area.parts ?? [{ bbox: area.bbox }]).map(p => `${p.bbox.south},${p.bbox.west},${p.bbox.north},${p.bbox.east}`)

export function queries(area) {
    const { south: s, west: w, north: n, east: e } = area.bbox
    const head = `[out:json][timeout:300][date:"${area.osmDate}"];`
    const clip = `out geom(${s},${w},${n},${e});`
    const boxes = partBoxes(area)
    /** The statements (each ending in `@;`, where the part's box goes) asked of every part, as one set. */
    const set = body => `(${boxes.map(b => body.replaceAll("@", `(${b})`)).join("")})`
    return {
        buildings: `${head}${set(`way["building"]@;relation["building"]["type"="multipolygon"]@;`)};${clip}`,
        parts: `${head}${set(`way["building:part"]@;relation["building:part"]@;node["tower:type"="minaret"]@;way["tower:type"="minaret"]@;`)};${clip}`,
        roads: `${head}${set(`way["highway"]@;`)};${clip}`,
        areas:
            `${head}${set(
                `nwr["leisure"~"^(park|garden|pitch|stadium|sports_centre|golf_course|playground)$"]@;` +
                    `nwr["landuse"~"^(grass|recreation_ground|cemetery|railway|forest|meadow)$"]@;` +
                    `nwr["natural"~"^(water|wood|scrub|grassland)$"]@;` +
                    `way["railway"~"^(rail|light_rail|subway|tram|narrow_gauge)$"]@;` +
                    `nwr["place"="square"]@;nwr["area:highway"]@;way["highway"="pedestrian"]["area"="yes"]@;`,
            )};${clip}`,
        nile: `${head}${set(`relation["natural"="water"]["water"="river"]@;relation["waterway"="riverbank"]@;`)}->.r;way(r.r);${clip}`,
        // Borders: the neighbourhood (shiakha) and island polygons OSM has here (a few are mapped as named residential land). There are no qism boundaries in OSM for
        // this area, so districts are built from these (corrections/districts.json says which belong together).
        // Street level (format 1.4). Nodes come with their own position, ways and relations with a centre, so the pipeline reads one shape.
        trees: `${head}${set(`node["natural"="tree"]@;way["natural"="tree_row"]@;`)};${clip}`,
        lamps: `${head}${set(`node["highway"="street_lamp"]@;node["man_made"="street_lamp"]@;`)};${clip}`,
        calming: `${head}${set(`nwr["traffic_calming"]@;node["highway"="crossing"]@;node["kerb"]@;`)};out center tags;`,
        entrances: `${head}${set(`node["entrance"]@;`)};${clip}`,
        metro: `${head}${set(`nwr["railway"="subway_entrance"]@;nwr["railway"="station"]["station"="subway"]@;nwr["public_transport"="station"]["subway"="yes"]@;nwr["station"="subway"]@;`)};out center tags;`,
        pois:
            `${head}${set(
                `nwr["shop"]@;` +
                    `nwr["amenity"~"^(cafe|restaurant|fast_food|food_court|ice_cream|pharmacy|bank|atm|marketplace|clinic|hospital|doctors|dentist|post_office|cinema|theatre|fuel|kiosk|bar|pub|library|school|university|police|place_of_worship)$"]@;`,
            )};out center tags;`,
        districts: `${head}${set(`way["place"~"^(suburb|neighbourhood|quarter|island)$"]@;relation["place"~"^(suburb|neighbourhood|quarter|island)$"]@;way["landuse"="residential"]["name"]@;`)};${clip}`,
        places:
            `${head}${set(
                `nwr["name"]["tourism"~"^(attraction|museum|hotel|viewpoint)$"]@;` +
                    `nwr["name"]["historic"]@;nwr["name"]["amenity"="place_of_worship"]@;` +
                    `nwr["place"~"^(suburb|neighbourhood|quarter|square|island)$"]@;` +
                    `nwr["name"]["man_made"="tower"]@;nwr["name"]["railway"="station"]@;`,
            )};out center tags;`,
    }
}
