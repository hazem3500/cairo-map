# What OpenStreetMap is missing here

Written by `npm run build` from OpenStreetMap as of 2026-12-01. Fixing these in OSM itself (with
your own knowledge or a survey, never copied from Google or other maps) improves every map built on OSM; this
one picks it up on its next rebuild. Start at https://www.openstreetmap.org and press Edit.

## Building heights by district

Add `building:levels` (floors above ground) or `height` (metres) to buildings you know.

| District | Mapped buildings | With a height or floor count |
| --- | ---: | ---: |
| Gezira | 172 | 8 (5%) |
| Zamalek | 538 | 40 (7%) |
| Manial and Roda Island | 233 | 22 (9%) |
| Downtown (Khedival Cairo) | 581 | 64 (11%) |
| Garden City | 437 | 23 (5%) |
| Abdeen | 93 | 0 (0%) |
| Bulaq | 1786 | 16 (1%) |
| Islamic Cairo | 1189 | 1 (0%) |
| Sayyida Zeinab | 1702 | 13 (1%) |
| Dokki and Agouza | 2564 | 82 (3%) |
| Ramses and Azbakeya | 867 | 41 (5%) |
| Rest of the map | 0 | 0 (–) |

## Streets with the most frontage and no building outlines

Here the map invents plain blocks. Drawing the real buildings along these streets in OSM replaces them.

| Street | Invented blocks | An OSM way of it |
| --- | ---: | --- |
| Ramsis Street | 64 | [w28848135](https://www.openstreetmap.org/way/28848135) |
| 26th July Street | 50 | [w174550363](https://www.openstreetmap.org/way/174550363) |
| Port Said Street | 40 | [w25026332](https://www.openstreetmap.org/way/25026332) |
| Al Nil Street | 35 | [w153834046](https://www.openstreetmap.org/way/153834046) |
| Al Sabteya Street | 35 | [w305775077](https://www.openstreetmap.org/way/305775077) |
| Salah Salem Street | 33 | [w49714707](https://www.openstreetmap.org/way/49714707) |
| Helwan Street | 32 | [w29974749](https://www.openstreetmap.org/way/29974749) |
| Al Banhawy Street | 30 | [w34206045](https://www.openstreetmap.org/way/34206045) |
| Salah Al Din Western Street | 29 | [w29974201](https://www.openstreetmap.org/way/29974201) |
| Roxy Ramsis Axis | 28 | [w819401959](https://www.openstreetmap.org/way/819401959) |
| Mahmasha Street | 27 | [w699682922](https://www.openstreetmap.org/way/699682922) |
| Mahmoud Khalil Al Hosary Street | 27 | [w305790194](https://www.openstreetmap.org/way/305790194) |
| Al Gala' Street | 26 | [w29181336](https://www.openstreetmap.org/way/29181336) |
| Ahmed Helmy Street | 24 | [w28822171](https://www.openstreetmap.org/way/28822171) |
| Salah Al Din Eastern Street | 24 | [w24690615](https://www.openstreetmap.org/way/24690615) |
| Al Sheikh Al Maraghy Street | 24 | [w32125232](https://www.openstreetmap.org/way/32125232) |
| Al Tahrir Street | 23 | [w24749289](https://www.openstreetmap.org/way/24749289) |
| Al Sharikat Street | 23 | [w361257796](https://www.openstreetmap.org/way/361257796) |
| Al Markz Al Hadary Street | 21 | [w47513679](https://www.openstreetmap.org/way/47513679) |
| Al Mansoureya Street | 20 | [w53224232](https://www.openstreetmap.org/way/53224232) |
| Orabi Street | 20 | [w305980146](https://www.openstreetmap.org/way/305980146) |
| Wasem Hassn Street | 20 | [w10873195](https://www.openstreetmap.org/way/10873195) |
| Gawhar Al Qa'ed Street | 18 | [w24748900](https://www.openstreetmap.org/way/24748900) |
| Kornish Al Nil Street | 17 | [w29183957](https://www.openstreetmap.org/way/29183957) |
| Zain Ibn Hatem Street | 17 | [w47513626](https://www.openstreetmap.org/way/47513626) |

## Street names

5842 named street pieces: 44 have no Arabic name (`name` or `name:ar`), 6 have no English one (`name:en`).

A few without English names:

- سلم غمره [w894992098](https://www.openstreetmap.org/way/894992098)
- سلم البالون [w1532459071](https://www.openstreetmap.org/way/1532459071)

## Mosques with no minaret mapped

67 mosques have no minaret in OSM, so the map guesses one at a corner. Map it as a node or a
small way with `man_made=tower` + `tower:type=minaret` (and a `height` if you know it).

- Mosque of Ahmed Ibn Tulun [r74081](https://www.openstreetmap.org/relation/74081)
- Mosque Al HakIm Bi Amr Allah [r445498](https://www.openstreetmap.org/relation/445498)
- Mosque Of Al Nasser Mohammad Ibn Qalaun [r446129](https://www.openstreetmap.org/relation/446129)
- Abu Al-Dahab Mosque [r15921523](https://www.openstreetmap.org/relation/15921523)
- Madrasa and Khanqa of Sultan Barquq [r16821945](https://www.openstreetmap.org/relation/16821945)
- Sulayman Pasha Mosque [r16841663](https://www.openstreetmap.org/relation/16841663)
- Ahmad Katkhuda mosque [r16919817](https://www.openstreetmap.org/relation/16919817)
- Al-Tala'ee Mosque [r17770431](https://www.openstreetmap.org/relation/17770431)
- Hussein Mosque [w24748791](https://www.openstreetmap.org/way/24748791)
- El Azhar Mosque [w24749059](https://www.openstreetmap.org/way/24749059)
- Chaar Hachamaim Synagogue [w28828010](https://www.openstreetmap.org/way/28828010)
- Sultan Alzahir Bebars Mosque [w28848324](https://www.openstreetmap.org/way/28848324)
- Mosque of Sultan al-Muayyad [w29973662](https://www.openstreetmap.org/way/29973662)
- Mosque of Amir Al-Tunbugha Al-Mardidini [w29973697](https://www.openstreetmap.org/way/29973697)
- Blue Mosque [w29973707](https://www.openstreetmap.org/way/29973707)
- El-Sayeda Zeinab Mosque [w29974177](https://www.openstreetmap.org/way/29974177)
- Al-Aqmar Mosque [w34204833](https://www.openstreetmap.org/way/34204833)
- Al-Fakahani Mosque [w34205430](https://www.openstreetmap.org/way/34205430)
- Mosque of Malika Safiya [w34319428](https://www.openstreetmap.org/way/34319428)
- Khanqah of Shaykhu [w97172148](https://www.openstreetmap.org/way/97172148)

## Street level

A street-level view reads what each street, tree, lamp and shop is from OSM tags. Where they are missing the map draws the
class default (a width by street class, no sidewalks, no trees, no lamps). Adding them from a survey or your own knowledge
(never from Google or other maps) is what makes a street look like itself.

### Streets: width, lanes and sidewalks

Of 416 named primary, secondary and tertiary street pieces (156 km), 369 (137 km) have neither `width` nor `lanes`, and 369 (135 km) have no `sidewalk` tag (`both`, `left`, `right`, `no` or `separate`; a mapped `highway=footway` + `footway=sidewalk` also works). Longest without width or lanes:

| Street | Km | An OSM way of it |
| --- | ---: | --- |
| Port Said Street (شارع بورسعيد) | 9.5 | [w24943211](https://www.openstreetmap.org/way/24943211) |
| Kornish Al Nil Street (شارع كورنيش النيل) | 7.0 | [w29183957](https://www.openstreetmap.org/way/29183957) |
| Ramsis Street (شارع رمسيس) | 6.8 | [w28848135](https://www.openstreetmap.org/way/28848135) |
| 26th July Street (شارع 26 يوليو) | 5.7 | [w11138519](https://www.openstreetmap.org/way/11138519) |
| Al Geish Street (شارع الجيش) | 4.1 | [w25026232](https://www.openstreetmap.org/way/25026232) |
| Al Gala' Street (شارع الجلاء) | 4.0 | [w29181336](https://www.openstreetmap.org/way/29181336) |
| Al Sabteya Street (شارع السبتيه) | 3.2 | [w28844998](https://www.openstreetmap.org/way/28844998) |
| El Gabalaya Street (شارع الجبلايه) | 3.0 | [w223013241](https://www.openstreetmap.org/way/223013241) |
| Al Sharikat Street (شارع الشركات) | 2.8 | [w361257796](https://www.openstreetmap.org/way/361257796) |
| Al Dokki Street (شارع الدقى) | 2.2 | [w28970741](https://www.openstreetmap.org/way/28970741) |
| Shann Street (شارع شنن) | 2.2 | [w350936925](https://www.openstreetmap.org/way/350936925) |
| Al Tahrir Street (شارع التحرير) | 2.1 | [w24749289](https://www.openstreetmap.org/way/24749289) |
| Al Gemhoureya Street (شارع الجمهوريه) | 2.1 | [w28718825](https://www.openstreetmap.org/way/28718825) |
| Ahmed Helmy Street (شارع احمد حلمي) | 2.1 | [w28822171](https://www.openstreetmap.org/way/28822171) |
| Al Qalaah Street (شارع القلعه) | 2.0 | [w25049195](https://www.openstreetmap.org/way/25049195) |

Across all 8082 street pieces: 338 have a `surface`, 464 a `lit=yes`, 1150 are one way. Cobbled and paved lanes in the old city have almost no `surface` tag.

### Trees, lamps, places and doors by district

Mapped nodes only (`natural=tree`, `highway=street_lamp`, shops and amenities, `entrance=*`). A real street has far more.

| District | Buildings | Trees | Street lamps | Places | Entrances |
| --- | ---: | ---: | ---: | ---: | ---: |
| Gezira | 371 | 462 | 109 | 35 | 1 |
| Zamalek | 1204 | 203 | 85 | 235 | 3 |
| Manial and Roda Island | 767 | 0 | 0 | 45 | 3 |
| Downtown (Khedival Cairo) | 1295 | 26 | 0 | 260 | 2 |
| Garden City | 679 | 15 | 0 | 78 | 0 |
| Abdeen | 2328 | 56 | 0 | 42 | 10 |
| Bulaq | 5707 | 10 | 49 | 29 | 5 |
| Islamic Cairo | 11333 | 492 | 0 | 156 | 65 |
| Sayyida Zeinab | 7329 | 0 | 0 | 78 | 5 |
| Dokki and Agouza | 4142 | 169 | 0 | 151 | 1 |
| Ramses and Azbakeya | 11720 | 97 | 37 | 173 | 12 |

### Places without names

263 of 1282 mapped places (bank, cafe, shop, church, mosque, restaurant, ...) have no name, and 460 more have no Arabic name (`name:ar`). A few metro stations without an English name: none.

## Tagging slips

`min_height` at or above `height` (the map reads the height as the part's own):

- [w1426176186](https://www.openstreetmap.org/way/1426176186)
- [w1426176187](https://www.openstreetmap.org/way/1426176187)
- [w1426176241](https://www.openstreetmap.org/way/1426176241)
- [w1426176242](https://www.openstreetmap.org/way/1426176242)
- [w1426176243](https://www.openstreetmap.org/way/1426176243)
- [w1426176244](https://www.openstreetmap.org/way/1426176244)
- [w1426176245](https://www.openstreetmap.org/way/1426176245)
- [w1426176246](https://www.openstreetmap.org/way/1426176246)
- [w1426176247](https://www.openstreetmap.org/way/1426176247)
- [w1426176248](https://www.openstreetmap.org/way/1426176248)
- [w1426176249](https://www.openstreetmap.org/way/1426176249)
- [w1426176250](https://www.openstreetmap.org/way/1426176250)
- [w1426176251](https://www.openstreetmap.org/way/1426176251)
- [w1426176252](https://www.openstreetmap.org/way/1426176252)
- [w1426176253](https://www.openstreetmap.org/way/1426176253)
- [w1426176254](https://www.openstreetmap.org/way/1426176254)
- [w1426176255](https://www.openstreetmap.org/way/1426176255)
- [w1426176256](https://www.openstreetmap.org/way/1426176256)
- [w1426176257](https://www.openstreetmap.org/way/1426176257)
- [w1426176258](https://www.openstreetmap.org/way/1426176258)
- [w1426176259](https://www.openstreetmap.org/way/1426176259)
- [w1426176260](https://www.openstreetmap.org/way/1426176260)
- [w1426176261](https://www.openstreetmap.org/way/1426176261)
- [w1426176262](https://www.openstreetmap.org/way/1426176262)
- [w1426176263](https://www.openstreetmap.org/way/1426176263)
- [w1426176264](https://www.openstreetmap.org/way/1426176264)
- [w1426176265](https://www.openstreetmap.org/way/1426176265)
- [w1426176266](https://www.openstreetmap.org/way/1426176266)
- [w1426176267](https://www.openstreetmap.org/way/1426176267)
- [w1426176268](https://www.openstreetmap.org/way/1426176268)
- [w1426176269](https://www.openstreetmap.org/way/1426176269)
- [w1426176270](https://www.openstreetmap.org/way/1426176270)
