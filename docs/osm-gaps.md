# What OpenStreetMap is missing here

Written by `npm run build` from OpenStreetMap as of 2026-12-01. Fixing these in OSM itself (with
your own knowledge or a survey, never copied from Google or other maps) improves every map built on OSM; this
one picks it up on its next rebuild. Start at https://www.openstreetmap.org and press Edit.

## Building heights by district

Add `building:levels` (floors above ground) or `height` (metres) to buildings you know.

| District | Mapped buildings | With a height or floor count |
| --- | ---: | ---: |
| Gezira | 173 | 8 (5%) |
| Zamalek | 602 | 54 (9%) |
| Manial and Roda Island | 468 | 29 (6%) |
| Downtown (Khedival Cairo) | 581 | 64 (11%) |
| Garden City | 437 | 23 (5%) |
| Abdeen | 93 | 0 (0%) |
| Bulaq | 1959 | 17 (1%) |
| Islamic Cairo | 4113 | 6 (0%) |
| Sayyida Zeinab | 2602 | 20 (1%) |
| Dokki and Agouza | 5891 | 108 (2%) |
| Ramses and Azbakeya | 964 | 41 (4%) |
| Rest of the map | 186 | 39 (21%) |
| Old Cairo, Fustat and Roda's south | 2938 | 325 (11%) |
| Muqattam | 299 | 0 (0%) |
| Manshiyat Nasir and the quarries | 134 | 0 (0%) |
| Northern Cemetery (City of the Dead) | 2841 | 1 (0%) |
| Mohandessin | 2421 | 119 (5%) |
| Giza, Imbaba and Omraneya | 4044 | 5 (0%) |

## Streets with the most frontage and no building outlines

Here the map invents plain blocks. Drawing the real buildings along these streets in OSM replaces them.

| Street | Invented blocks | An OSM way of it |
| --- | ---: | --- |
| Yaser Rezq Axis | 146 | [w174698876](https://www.openstreetmap.org/way/174698876) |
| Talal Mohamed Saad Allah Street | 105 | [w29219947](https://www.openstreetmap.org/way/29219947) |
| 26th July Street | 93 | [w174550363](https://www.openstreetmap.org/way/174550363) |
| Ramsis Street | 85 | [w28848135](https://www.openstreetmap.org/way/28848135) |
| Al Nasr Road | 82 | [w55356698](https://www.openstreetmap.org/way/55356698) |
| w689991897 | 81 | [w689991897](https://www.openstreetmap.org/way/689991897) |
| Salah Salem Street | 77 | [w28864715](https://www.openstreetmap.org/way/28864715) |
| Al Bahr Al Aazam Street | 71 | [w30071168](https://www.openstreetmap.org/way/30071168) |
| Magra Al Eyoun Street | 69 | [w55356198](https://www.openstreetmap.org/way/55356198) |
| Al Nil Street | 67 | [w153834046](https://www.openstreetmap.org/way/153834046) |
| Al Fostat Street | 67 | [w914701400](https://www.openstreetmap.org/way/914701400) |
| Tersa Street | 67 | [w52727414](https://www.openstreetmap.org/way/52727414) |
| Ein El Seirah Street | 66 | [w24617974](https://www.openstreetmap.org/way/24617974) |
| Gamaa Al Doul Al Arabiya Street | 58 | [w378291712](https://www.openstreetmap.org/way/378291712) |
| Al Sudan Street | 56 | [w25007400](https://www.openstreetmap.org/way/25007400) |
| Roxy Ramsis Axis | 54 | [w819401959](https://www.openstreetmap.org/way/819401959) |
| w753826594 | 54 | [w753826594](https://www.openstreetmap.org/way/753826594) |
| Teraa Al Zomor Street | 51 | [w38284622](https://www.openstreetmap.org/way/38284622) |
| Port Said Street | 50 | [w25026332](https://www.openstreetmap.org/way/25026332) |
| Al Mokattam Road | 50 | [w174698874](https://www.openstreetmap.org/way/174698874) |
| Al Seka Al Hadid Street | 49 | [w192434898](https://www.openstreetmap.org/way/192434898) |
| Al Tahrir Street | 42 | [w24749403](https://www.openstreetmap.org/way/24749403) |
| Ahmed Orabi Street | 41 | [w5096152](https://www.openstreetmap.org/way/5096152) |
| Al Tamer Street | 40 | [w725900851](https://www.openstreetmap.org/way/725900851) |
| w1137625942 | 40 | [w1137625942](https://www.openstreetmap.org/way/1137625942) |

## Street names

13150 named street pieces: 44 have no Arabic name (`name` or `name:ar`), 21 have no English one (`name:en`).

A few without English names:

- سلم الشرابية [w28831144](https://www.openstreetmap.org/way/28831144)
- متجه الي شارع فيصل [w53621537](https://www.openstreetmap.org/way/53621537)
- حارة علي الجارم [w701260737](https://www.openstreetmap.org/way/701260737)
- كوبري مشاه ارض اللواء [w849454058](https://www.openstreetmap.org/way/849454058)
- سلم غمره [w894992098](https://www.openstreetmap.org/way/894992098)
- الطريق الصحراوي [w1353651179](https://www.openstreetmap.org/way/1353651179)
- الطريق الثاني [w1354368127](https://www.openstreetmap.org/way/1354368127)
- طريق جانبي مخصص لموقف بولاق الدكرور [w1385735655](https://www.openstreetmap.org/way/1385735655)
- شارع القادريه [w1456962750](https://www.openstreetmap.org/way/1456962750)
- نازلة مسجد الشافعي [w1496938746](https://www.openstreetmap.org/way/1496938746)
- طريق موقف بولاق الدكرور [w1497889315](https://www.openstreetmap.org/way/1497889315)
- سلم البالون [w1532459071](https://www.openstreetmap.org/way/1532459071)
- ميدان المطافي [w1552198367](https://www.openstreetmap.org/way/1552198367)
- شارع ٢٦ يوليو [w1553338607](https://www.openstreetmap.org/way/1553338607)
- شارع ترعه الزمر [w1573332989](https://www.openstreetmap.org/way/1573332989)

## Mosques with no minaret mapped

125 mosques have no minaret in OSM, so the map guesses one at a corner. Map it as a node or a
small way with `man_made=tower` + `tower:type=minaret` (and a `height` if you know it).

- Mosque of Ahmed Ibn Tulun [r74081](https://www.openstreetmap.org/relation/74081)
- Mosque Al HakIm Bi Amr Allah [r445498](https://www.openstreetmap.org/relation/445498)
- Mosque Of Al Nasser Mohammad Ibn Qalaun [r446129](https://www.openstreetmap.org/relation/446129)
- Amr Ibn Al-As [r1399806](https://www.openstreetmap.org/relation/1399806)
- Abu Al-Dahab Mosque [r15921523](https://www.openstreetmap.org/relation/15921523)
- Madrasa and Khanqa of Sultan Barquq [r16821945](https://www.openstreetmap.org/relation/16821945)
- Sulayman Pasha Mosque [r16841663](https://www.openstreetmap.org/relation/16841663)
- Ahmad Katkhuda mosque [r16919817](https://www.openstreetmap.org/relation/16919817)
- Al-Tala'ee Mosque [r17770431](https://www.openstreetmap.org/relation/17770431)
- Hussein Mosque [w24748791](https://www.openstreetmap.org/way/24748791)
- El Azhar Mosque [w24749059](https://www.openstreetmap.org/way/24749059)
- Chaar Hachamaim Synagogue [w28828010](https://www.openstreetmap.org/way/28828010)
- Sultan Alzahir Bebars Mosque [w28848324](https://www.openstreetmap.org/way/28848324)
- Al-Sultan Farg Bin Barquq Mosque [w29418247](https://www.openstreetmap.org/way/29418247)
- Sayyeda Nefissah Mosque [w29418456](https://www.openstreetmap.org/way/29418456)
- Mosque of Sultan al-Muayyad [w29973662](https://www.openstreetmap.org/way/29973662)
- Mosque of Amir Al-Tunbugha Al-Mardidini [w29973697](https://www.openstreetmap.org/way/29973697)
- Blue Mosque [w29973707](https://www.openstreetmap.org/way/29973707)
- El-Sayeda Zeinab Mosque [w29974177](https://www.openstreetmap.org/way/29974177)
- Al-Aqmar Mosque [w34204833](https://www.openstreetmap.org/way/34204833)

## Street level

A street-level view reads what each street, tree, lamp and shop is from OSM tags. Where they are missing the map draws the
class default (a width by street class, no sidewalks, no trees, no lamps). Adding them from a survey or your own knowledge
(never from Google or other maps) is what makes a street look like itself.

### Streets: width, lanes and sidewalks

Of 862 named primary, secondary and tertiary street pieces (360 km), 775 (308 km) have neither `width` nor `lanes`, and 795 (328 km) have no `sidewalk` tag (`both`, `left`, `right`, `no` or `separate`; a mapped `highway=footway` + `footway=sidewalk` also works). Longest without width or lanes:

| Street | Km | An OSM way of it |
| --- | ---: | --- |
| Port Said Street (شارع بورسعيد) | 10.5 | [w24943211](https://www.openstreetmap.org/way/24943211) |
| Ramsis Street (شارع رمسيس) | 9.9 | [w11138522](https://www.openstreetmap.org/way/11138522) |
| 26th July Street (شارع 26 يوليو) | 9.2 | [w11138519](https://www.openstreetmap.org/way/11138519) |
| Kornish Al Nil Street (شارع كورنيش النيل) | 8.7 | [w24869131](https://www.openstreetmap.org/way/24869131) |
| Al Sudan Street (شارع السودان) | 8.5 | [w25007400](https://www.openstreetmap.org/way/25007400) |
| Al Fostat Street (شارع الفسطاط) | 5.1 | [w914701400](https://www.openstreetmap.org/way/914701400) |
| Gamaa Al Doul Al Arabiya Street (شارع جامعه الدول العربيه) | 4.5 | [w378291712](https://www.openstreetmap.org/way/378291712) |
| Al Geish Street (شارع الجيش) | 4.1 | [w25026232](https://www.openstreetmap.org/way/25026232) |
| Al Gala' Street (شارع الجلاء) | 4.0 | [w29181336](https://www.openstreetmap.org/way/29181336) |
| Magra Al Eyoun Street (شارع مجرى العيون) | 3.7 | [w49678878](https://www.openstreetmap.org/way/49678878) |
| Gamal Abd Al Naser Axis (محور جمال عبد الناصر) | 3.7 | [w690729675](https://www.openstreetmap.org/way/690729675) |
| Salah Salem Street (شارع صلاح سالم) | 3.7 | [w28864715](https://www.openstreetmap.org/way/28864715) |
| Talal Mohamed Saad Allah Street (شارع طلال محمد سعد الله) | 3.6 | [w29219947](https://www.openstreetmap.org/way/29219947) |
| Al Sharikat Street (شارع الشركات) | 3.5 | [w361257796](https://www.openstreetmap.org/way/361257796) |
| Ahmed Helmy Street (شارع احمد حلمي) | 3.3 | [w28822171](https://www.openstreetmap.org/way/28822171) |

Across all 19545 street pieces: 539 have a `surface`, 982 a `lit=yes`, 2782 are one way. Cobbled and paved lanes in the old city have almost no `surface` tag.

### Trees, lamps, places and doors by district

Mapped nodes only (`natural=tree`, `highway=street_lamp`, shops and amenities, `entrance=*`). A real street has far more.

| District | Buildings | Trees | Street lamps | Places | Entrances |
| --- | ---: | ---: | ---: | ---: | ---: |
| Gezira | 171 | 0 | 118 | 35 | 1 |
| Zamalek | 604 | 0 | 124 | 247 | 3 |
| Manial and Roda Island | 551 | 0 | 0 | 138 | 8 |
| Downtown (Khedival Cairo) | 1295 | 26 | 0 | 260 | 2 |
| Garden City | 679 | 15 | 0 | 78 | 0 |
| Abdeen | 2328 | 56 | 0 | 42 | 10 |
| Bulaq | 8255 | 55 | 81 | 38 | 5 |
| Islamic Cairo | 20515 | 678 | 0 | 178 | 138 |
| Sayyida Zeinab | 8683 | 20 | 0 | 94 | 20 |
| Dokki and Agouza | 10889 | 344 | 0 | 409 | 36 |
| Ramses and Azbakeya | 16961 | 132 | 37 | 186 | 14 |
| Rest of the map | 4464 | 41 | 0 | 37 | 21 |
| Old Cairo, Fustat and Roda's south | 9128 | 1265 | 51 | 77 | 247 |
| Muqattam | 4071 | 0 | 0 | 13 | 0 |
| Manshiyat Nasir and the quarries | 2572 | 13 | 0 | 2 | 0 |
| Northern Cemetery (City of the Dead) | 5196 | 119 | 0 | 17 | 0 |
| Mohandessin | 4361 | 46 | 10 | 82 | 0 |
| Giza, Imbaba and Omraneya | 21429 | 76 | 0 | 144 | 22 |

### Places without names

407 of 2077 mapped places (bank, shop, cafe, mosque, health, fast_food, ...) have no name, and 614 more have no Arabic name (`name:ar`). A few metro stations without an English name: [n13484506026](https://www.openstreetmap.org/node/13484506026), [n13484506027](https://www.openstreetmap.org/node/13484506027), [n13484506028](https://www.openstreetmap.org/node/13484506028).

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
