# What OpenStreetMap is missing here

Written by `npm run build` from OpenStreetMap as of 2026-12-01. Fixing these in OSM itself (with
your own knowledge or a survey, never copied from Google or other maps) improves every map built on OSM; this
one picks it up on its next rebuild. Start at https://www.openstreetmap.org and press Edit.

## Building heights by district

Add `building:levels` (floors above ground) or `height` (metres) to buildings you know.

| District | Mapped buildings | With a height or floor count |
| --- | ---: | ---: |
| Downtown | 1644 | 110 (7%) |
| Abdeen | 185 | 0 (0%) |
| Garden City | 1271 | 48 (4%) |
| Zamalek | 767 | 48 (6%) |
| Gezira | 292 | 8 (3%) |
| Bulaq | 1216 | 0 (0%) |
| Islamic Cairo | 1133 | 5 (0%) |
| Sayyida Zeinab | 1011 | 9 (1%) |
| Dokki and Agouza | 2446 | 83 (3%) |
| Ramses and Azbakeya | 201 | 1 (0%) |

## Streets with the most frontage and no building outlines

Here the map invents plain blocks. Drawing the real buildings along these streets in OSM replaces them.

| Street | Invented blocks | An OSM way of it |
| --- | ---: | --- |
| Port Said Street | 184 | [w24943211](https://www.openstreetmap.org/way/24943211) |
| Al Geish Street | 101 | [w25026232](https://www.openstreetmap.org/way/25026232) |
| Ramsis Street | 98 | [w28848135](https://www.openstreetmap.org/way/28848135) |
| Al Sabteya Street | 84 | [w305775077](https://www.openstreetmap.org/way/305775077) |
| Bab Al Wazir Street | 81 | [w28792141](https://www.openstreetmap.org/way/28792141) |
| Negm Al Din Street | 70 | [w715315329](https://www.openstreetmap.org/way/715315329) |
| Al Gala' Street | 67 | [w29181336](https://www.openstreetmap.org/way/29181336) |
| Al Banhawy Street | 60 | [w34206045](https://www.openstreetmap.org/way/34206045) |
| 26th July Street | 54 | [w174550363](https://www.openstreetmap.org/way/174550363) |
| Mohamed Farid Street | 52 | [w24943172](https://www.openstreetmap.org/way/24943172) |
| Al Azhr Street | 51 | [w53337181](https://www.openstreetmap.org/way/53337181) |
| Al Qalaah Street | 49 | [w25049195](https://www.openstreetmap.org/way/25049195) |
| Al Zaher Street | 49 | [w1432335031](https://www.openstreetmap.org/way/1432335031) |
| Al Gemhoureya Street | 48 | [w28718825](https://www.openstreetmap.org/way/28718825) |
| Al Husseneia Street | 47 | [w28848496](https://www.openstreetmap.org/way/28848496) |
| Salah Al Din Western Street | 46 | [w29974201](https://www.openstreetmap.org/way/29974201) |
| Gezira Badran Street | 45 | [w46718016](https://www.openstreetmap.org/way/46718016) |
| Al Sharikat Street | 43 | [w361257796](https://www.openstreetmap.org/way/361257796) |
| Shobra Street | 42 | [w25049545](https://www.openstreetmap.org/way/25049545) |
| Al Mousky Street | 41 | [w28832836](https://www.openstreetmap.org/way/28832836) |
| Ahmed Helmy Street | 38 | [w28822171](https://www.openstreetmap.org/way/28822171) |
| Al Teraa Al Boulakeya Street | 36 | [w28832925](https://www.openstreetmap.org/way/28832925) |
| Al Zananeeri Street | 36 | [w52560328](https://www.openstreetmap.org/way/52560328) |
| Shann Street | 35 | [w350936925](https://www.openstreetmap.org/way/350936925) |
| Elwy Hafez Street | 34 | [w715342891](https://www.openstreetmap.org/way/715342891) |

## Street names

5842 named street pieces: 44 have no Arabic name (`name` or `name:ar`), 6 have no English one (`name:en`).

A few without English names:

- سلم غمره [w894992098](https://www.openstreetmap.org/way/894992098)
- سلم البالون [w1532459071](https://www.openstreetmap.org/way/1532459071)

## Mosques with no minaret mapped

69 mosques have no minaret in OSM, so the map guesses one at a corner. Map it as a node or a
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
- Al-Rifa'i Mosque [w24908256](https://www.openstreetmap.org/way/24908256)
- Sultan Hassan Mosque [w24908268](https://www.openstreetmap.org/way/24908268)
- Chaar Hachamaim Synagogue [w28828010](https://www.openstreetmap.org/way/28828010)
- Sultan Alzahir Bebars Mosque [w28848324](https://www.openstreetmap.org/way/28848324)
- Mosque of Sultan al-Muayyad [w29973662](https://www.openstreetmap.org/way/29973662)
- Mosque of Amir Al-Tunbugha Al-Mardidini [w29973697](https://www.openstreetmap.org/way/29973697)
- Blue Mosque [w29973707](https://www.openstreetmap.org/way/29973707)
- El-Sayeda Zeinab Mosque [w29974177](https://www.openstreetmap.org/way/29974177)
- Al-Aqmar Mosque [w34204833](https://www.openstreetmap.org/way/34204833)
- Al-Fakahani Mosque [w34205430](https://www.openstreetmap.org/way/34205430)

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
