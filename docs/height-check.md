# How wrong the raster heights are in Cairo

Written by `npm run build`. Buildings in this area that OpenStreetMap (as of 2026-12-01) gives a `height` or `building:levels` for are
the only Cairo buildings with a known height we have, so each is read from the Google Open Buildings 2.5D Temporal raster
(2023) the way every guessed building is, and compared. Floors count as floors × 3.3 + 1.8 m, as everywhere in the pipeline.
Google measured a mean absolute error of 1.5 m for the raster in North America, Europe and Japan; this is Cairo's.

**312 buildings are mapped with a height or floor count here; 297 could be compared.** 6 had no building in the raster, and 9 read at its 100 m cap (these are the real towers, which stay with OSM): they are listed but not in the numbers.

| | Buildings | Mean absolute error | Median absolute error | Bias |
| --- | ---: | ---: | ---: | ---: |
| Raster height (median of the building's cells) | 297 | 7.0 m | 4.6 m | +2.3 m |
| For comparison: the district guess it replaces | 297 | 13.4 m | 8.9 m | +2.2 m |

Bias is the mean of raster minus mapped height: a plus means the raster reads taller than OSM says.

## Who is in the sample

The mapped buildings are not a fair sample of Cairo. Their median footprint is 759 m² against 190 m² for all OSM buildings here, and 35% of them are larger than 1,000 m²: mappers add heights to landmarks, hotels, offices and large blocks first. The error on small houses and informal buildings, where most guesses are made, is not measured by this. OSM floor counts can also be off (a ground floor taller than 3.3 m, a missed mezzanine), so part of what shows as error is the reference's.

## By size, tagging and height

| | Buildings | Mean absolute error | Median absolute error | Bias |
| --- | ---: | ---: | ---: | ---: |
| Footprint under 300 m² | 36 | 3.6 m | 2.7 m | +1.1 m |
| 300 to 1,000 m² | 160 | 6.8 m | 4.5 m | +2.9 m |
| Over 1,000 m² | 101 | 8.6 m | 6.0 m | +1.8 m |
| Mapped `height` | 73 | 6.1 m | 5.5 m | +4.5 m |
| Mapped floors | 224 | 7.3 m | 4.3 m | +1.5 m |
| Mapped under 15 m | 81 | 4.8 m | 2.9 m | +4.1 m |
| Mapped 15 to 30 m | 139 | 6.8 m | 5.1 m | +5.2 m |
| Mapped 30 m and over | 77 | 9.7 m | 5.8 m | −5.0 m |

## Why the median of the cells

A higher value of the cells inside the outline (the 90th percentile, say) reads taller than OSM here, probably because the raster is blurred over about 4 m, so a tall neighbour bleeds into a block's edge cells. The percentile was chosen by comparing these on the buildings with an even OSM id and checking the odd ones: the median had the lowest mean error on the first and was within 0.1 m of the lowest on the second. It was still picked on this same sample, so the error above is a little optimistic.

| Percentile of the cells | Buildings | Mean absolute error | Median absolute error | Bias |
| --- | ---: | ---: | ---: | ---: |
| 25th | 303 | 7.5 m | 4.8 m | −0.4 m |
| 50th (used) | 297 | 7.0 m | 4.6 m | +2.3 m |
| 75th | 297 | 8.0 m | 5.2 m | +4.5 m |
| 90th | 296 | 8.8 m | 6.1 m | +5.8 m |

## Every building compared

| OSM | Use | Footprint | Mapped | Raster | Error |
| --- | --- | ---: | ---: | ---: | ---: |
| [w10873198](https://www.openstreetmap.org/way/10873198) | museum | 11086 m² | 16.0 m (height) | 23.5 m | +7.5 m |
| [w28845672](https://www.openstreetmap.org/way/28845672) | civic | 3669 m² | 8.4 m (2 floors) | 17.0 m | +8.6 m |
| [w30918279](https://www.openstreetmap.org/way/30918279) | building | 3416 m² | 8.4 m (2 floors) | 20.0 m | +11.6 m |
| [w30925785](https://www.openstreetmap.org/way/30925785) | tower | 11413 m² | 11.7 m (3 floors) | 23.5 m | +11.8 m |
| [w36052852](https://www.openstreetmap.org/way/36052852) | building | 15624 m² | 34.8 m (10 floors) | 43.0 m | +8.2 m |
| [w36053383](https://www.openstreetmap.org/way/36053383) | civic | 1617 m² | 120.0 m (height) | at the raster's cap |  |
| [w39701769](https://www.openstreetmap.org/way/39701769) | building | 1049 m² | 34.8 m (10 floors) | 39.0 m | +4.2 m |
| [w52294851](https://www.openstreetmap.org/way/52294851) | civic | 1143 m² | 34.8 m (10 floors) | 33.0 m | −1.8 m |
| [w97937691](https://www.openstreetmap.org/way/97937691) | tower | 925 m² | 100.8 m (30 floors) | at the raster's cap |  |
| [w97937694](https://www.openstreetmap.org/way/97937694) | tower | 8014 m² | 15.0 m (4 floors) | 24.0 m | +9.0 m |
| [w97937696](https://www.openstreetmap.org/way/97937696) | building | 1149 m² | 135.0 m (height) | at the raster's cap |  |
| [w97937697](https://www.openstreetmap.org/way/97937697) | tower | 1145 m² | 135.0 m (height) | at the raster's cap |  |
| [w97937702](https://www.openstreetmap.org/way/97937702) | tower | 1179 m² | 100.8 m (30 floors) | 83.0 m | −17.8 m |
| [w97941691](https://www.openstreetmap.org/way/97941691) | building | 3290 m² | 8.4 m (2 floors) | 21.0 m | +12.6 m |
| [w98066724](https://www.openstreetmap.org/way/98066724) | building | 713 m² | 8.4 m (2 floors) | 16.0 m | +7.6 m |
| [w98066725](https://www.openstreetmap.org/way/98066725) | building | 1420 m² | 34.8 m (10 floors) | 36.5 m | +1.7 m |
| [w98066726](https://www.openstreetmap.org/way/98066726) | building | 582 m² | 18.3 m (5 floors) | 24.5 m | +6.2 m |
| [w98094177](https://www.openstreetmap.org/way/98094177) | building | 791 m² | 24.0 m (height) | 32.0 m | +8.0 m |
| [w98094178](https://www.openstreetmap.org/way/98094178) | building | 554 m² | 24.0 m (height) | 27.0 m | +3.0 m |
| [w98117620](https://www.openstreetmap.org/way/98117620) | building | 739 m² | 24.0 m (height) | 31.5 m | +7.5 m |
| [w98117623](https://www.openstreetmap.org/way/98117623) | building | 757 m² | 24.0 m (height) | 25.0 m | +1.0 m |
| [w98117624](https://www.openstreetmap.org/way/98117624) | building | 926 m² | 21.0 m (height) | 19.5 m | −1.5 m |
| [w98117627](https://www.openstreetmap.org/way/98117627) | building | 451 m² | 24.0 m (height) | 17.0 m | −7.0 m |
| [w98246962](https://www.openstreetmap.org/way/98246962) | building | 793 m² | 18.3 m (5 floors) | 26.0 m | +7.7 m |
| [w98246964](https://www.openstreetmap.org/way/98246964) | building | 2511 m² | 21.6 m (6 floors) | 31.0 m | +9.4 m |
| [w98246966](https://www.openstreetmap.org/way/98246966) | building | 2037 m² | 28.2 m (8 floors) | 7.5 m | −20.7 m |
| [w98248192](https://www.openstreetmap.org/way/98248192) | tower | 1068 m² | 105.0 m (height) | at the raster's cap |  |
| [w98331941](https://www.openstreetmap.org/way/98331941) | building | 1200 m² | 11.7 m (3 floors) | 15.5 m | +3.8 m |
| [w98383700](https://www.openstreetmap.org/way/98383700) | building | 462 m² | 28.2 m (8 floors) | 40.5 m | +12.3 m |
| [w182454810](https://www.openstreetmap.org/way/182454810) | building | 2271 m² | 61.2 m (18 floors) | 67.0 m | +5.8 m |
| [w190722821](https://www.openstreetmap.org/way/190722821) | building | 1053 m² | 18.3 m (5 floors) | 18.0 m | −0.3 m |
| [w241108721](https://www.openstreetmap.org/way/241108721) | building | 1003 m² | 24.9 m (7 floors) | 22.5 m | −2.4 m |
| [w241108722](https://www.openstreetmap.org/way/241108722) | building | 821 m² | 24.9 m (7 floors) | 24.0 m | −0.9 m |
| [w252138868](https://www.openstreetmap.org/way/252138868) | building | 1192 m² | 34.8 m (10 floors) | 27.5 m | −7.3 m |
| [w316678485](https://www.openstreetmap.org/way/316678485) | building | 1013 m² | 61.2 m (18 floors) | 55.5 m | −5.7 m |
| [w322870466](https://www.openstreetmap.org/way/322870466) | civic | 1100 m² | 15.0 m (4 floors) | 14.5 m | −0.5 m |
| [w322870467](https://www.openstreetmap.org/way/322870467) | civic | 355 m² | 5.1 m (1 floors) | 12.5 m | +7.4 m |
| [w322870468](https://www.openstreetmap.org/way/322870468) | civic | 837 m² | 11.7 m (3 floors) | 19.0 m | +7.3 m |
| [w322870469](https://www.openstreetmap.org/way/322870469) | civic | 2406 m² | 38.1 m (11 floors) | 30.0 m | −8.1 m |
| [w322870470](https://www.openstreetmap.org/way/322870470) | civic | 1049 m² | 11.7 m (3 floors) | 14.0 m | +2.3 m |
| [w322873814](https://www.openstreetmap.org/way/322873814) | civic | 500 m² | 5.1 m (1 floors) | 9.5 m | +4.4 m |
| [w322873815](https://www.openstreetmap.org/way/322873815) | civic | 1388 m² | 11.7 m (3 floors) | 22.0 m | +10.3 m |
| [w322873816](https://www.openstreetmap.org/way/322873816) | civic | 1197 m² | 11.7 m (3 floors) | 15.5 m | +3.8 m |
| [w322873817](https://www.openstreetmap.org/way/322873817) | civic | 870 m² | 11.7 m (3 floors) | 12.0 m | +0.3 m |
| [w323000175](https://www.openstreetmap.org/way/323000175) | civic | 514 m² | 15.0 m (4 floors) | 13.5 m | −1.5 m |
| [w378432203](https://www.openstreetmap.org/way/378432203) | building | 744 m² | 21.6 m (6 floors) | 39.5 m | +17.9 m |
| [w379868124](https://www.openstreetmap.org/way/379868124) | historic | 76 m² | 8.4 m (2 floors) | 11.0 m | +2.6 m |
| [w448990109](https://www.openstreetmap.org/way/448990109) | building | 273 m² | 15.0 m (4 floors) | 14.0 m | −1.0 m |
| [w448990112](https://www.openstreetmap.org/way/448990112) | building | 271 m² | 11.7 m (3 floors) | 15.0 m | +3.3 m |
| [w448990124](https://www.openstreetmap.org/way/448990124) | building | 294 m² | 11.7 m (3 floors) | 15.5 m | +3.8 m |
| [w448990125](https://www.openstreetmap.org/way/448990125) | building | 301 m² | 18.3 m (5 floors) | 16.5 m | −1.8 m |
| [w478768910](https://www.openstreetmap.org/way/478768910) | building | 908 m² | 84.3 m (25 floors) | 77.0 m | −7.3 m |
| [w502658724](https://www.openstreetmap.org/way/502658724) | building | 577 m² | 27.0 m (height) | 38.0 m | +11.0 m |
| [w502658726](https://www.openstreetmap.org/way/502658726) | building | 810 m² | 24.0 m (height) | 36.5 m | +12.5 m |
| [w502658729](https://www.openstreetmap.org/way/502658729) | building | 1419 m² | 27.0 m (height) | 36.0 m | +9.0 m |
| [w503835260](https://www.openstreetmap.org/way/503835260) | building | 1957 m² | 71.1 m (21 floors) | 68.5 m | −2.6 m |
| [w503835261](https://www.openstreetmap.org/way/503835261) | building | 2044 m² | 134.1 m (21 floors) | 65.0 m | −69.1 m |
| [w503835262](https://www.openstreetmap.org/way/503835262) | building | 3395 m² | 11.7 m (3 floors) | 13.5 m | +1.8 m |
| [w503835264](https://www.openstreetmap.org/way/503835264) | building | 709 m² | 34.8 m (10 floors) | 25.0 m | −9.8 m |
| [w503835265](https://www.openstreetmap.org/way/503835265) | building | 665 m² | 84.3 m (25 floors) | 33.0 m | −51.3 m |
| [w503835266](https://www.openstreetmap.org/way/503835266) | building | 734 m² | 84.3 m (25 floors) | 87.0 m | +2.7 m |
| [w503835268](https://www.openstreetmap.org/way/503835268) | building | 434 m² | 51.3 m (15 floors) | 43.0 m | −8.3 m |
| [w504894906](https://www.openstreetmap.org/way/504894906) | building | 1597 m² | 18.0 m (height) | 27.0 m | +9.0 m |
| [w505207330](https://www.openstreetmap.org/way/505207330) | building | 2452 m² | 41.4 m (12 floors) | 42.5 m | +1.1 m |
| [w519168481](https://www.openstreetmap.org/way/519168481) | building | 2182 m² | 84.3 m (25 floors) | 72.0 m | −12.3 m |
| [w519168493](https://www.openstreetmap.org/way/519168493) | building | 658 m² | 34.8 m (10 floors) | 27.0 m | −7.8 m |
| [w519168496](https://www.openstreetmap.org/way/519168496) | building | 1340 m² | 34.8 m (10 floors) | 24.0 m | −10.8 m |
| [w648898546](https://www.openstreetmap.org/way/648898546) | building | 529 m² | 21.6 m (6 floors) | 22.5 m | +0.9 m |
| [w709385739](https://www.openstreetmap.org/way/709385739) | building | 1229 m² | 21.6 m (6 floors) | 17.0 m | −4.6 m |
| [w709385740](https://www.openstreetmap.org/way/709385740) | building | 1214 m² | 21.6 m (6 floors) | 18.5 m | −3.1 m |
| [w709385742](https://www.openstreetmap.org/way/709385742) | building | 1200 m² | 21.6 m (6 floors) | 17.5 m | −4.1 m |
| [w709385743](https://www.openstreetmap.org/way/709385743) | building | 1196 m² | 21.6 m (6 floors) | 17.0 m | −4.6 m |
| [w709385745](https://www.openstreetmap.org/way/709385745) | building | 1242 m² | 21.6 m (6 floors) | 16.5 m | −5.1 m |
| [w709385746](https://www.openstreetmap.org/way/709385746) | building | 1275 m² | 21.6 m (6 floors) | 17.0 m | −4.6 m |
| [w761734582](https://www.openstreetmap.org/way/761734582) | building | 824 m² | 34.8 m (10 floors) | 25.0 m | −9.8 m |
| [w761734584](https://www.openstreetmap.org/way/761734584) | building | 3312 m² | 44.7 m (13 floors) | 49.0 m | +4.3 m |
| [w761977222](https://www.openstreetmap.org/way/761977222) | building | 891 m² | 84.3 m (25 floors) | 82.5 m | −1.8 m |
| [w761977223](https://www.openstreetmap.org/way/761977223) | building | 697 m² | 34.8 m (10 floors) | 23.5 m | −11.3 m |
| [w761977224](https://www.openstreetmap.org/way/761977224) | tower | 1606 m² | 110.0 m (height) | at the raster's cap |  |
| [w762929218](https://www.openstreetmap.org/way/762929218) | building | 475 m² | 24.9 m (7 floors) | 24.0 m | −0.9 m |
| [w762929219](https://www.openstreetmap.org/way/762929219) | building | 407 m² | 24.9 m (7 floors) | 23.0 m | −1.9 m |
| [w762929220](https://www.openstreetmap.org/way/762929220) | building | 1032 m² | 34.8 m (10 floors) | 30.5 m | −4.3 m |
| [w762929221](https://www.openstreetmap.org/way/762929221) | building | 725 m² | 21.6 m (6 floors) | 20.5 m | −1.1 m |
| [w762929222](https://www.openstreetmap.org/way/762929222) | building | 525 m² | 21.6 m (6 floors) | 20.5 m | −1.1 m |
| [w762929223](https://www.openstreetmap.org/way/762929223) | building | 443 m² | 21.6 m (6 floors) | 20.5 m | −1.1 m |
| [w762929224](https://www.openstreetmap.org/way/762929224) | building | 504 m² | 24.9 m (7 floors) | 28.0 m | +3.1 m |
| [w762929225](https://www.openstreetmap.org/way/762929225) | building | 406 m² | 24.9 m (7 floors) | 31.5 m | +6.6 m |
| [w762929226](https://www.openstreetmap.org/way/762929226) | building | 465 m² | 24.9 m (7 floors) | 31.0 m | +6.1 m |
| [w762929227](https://www.openstreetmap.org/way/762929227) | building | 305 m² | 24.9 m (7 floors) | 31.0 m | +6.1 m |
| [w762929228](https://www.openstreetmap.org/way/762929228) | building | 173 m² | 28.2 m (8 floors) | 32.0 m | +3.8 m |
| [w762929229](https://www.openstreetmap.org/way/762929229) | building | 167 m² | 24.9 m (7 floors) | 29.0 m | +4.1 m |
| [w767225423](https://www.openstreetmap.org/way/767225423) | building | 725 m² | 18.3 m (5 floors) | 22.0 m | +3.7 m |
| [w767422880](https://www.openstreetmap.org/way/767422880) | building | 768 m² | 39.0 m (height) | 41.5 m | +2.5 m |
| [w767422881](https://www.openstreetmap.org/way/767422881) | building | 657 m² | 39.0 m (height) | 27.5 m | −11.5 m |
| [w767422883](https://www.openstreetmap.org/way/767422883) | building | 1016 m² | 21.0 m (height) | 31.0 m | +10.0 m |
| [w767656888](https://www.openstreetmap.org/way/767656888) | building | 499 m² | 21.0 m (height) | 32.5 m | +11.5 m |
| [w767656891](https://www.openstreetmap.org/way/767656891) | building | 271 m² | 27.0 m (height) | 26.0 m | −1.0 m |
| [w767656892](https://www.openstreetmap.org/way/767656892) | building | 242 m² | 27.0 m (height) | 25.0 m | −2.0 m |
| [w767656893](https://www.openstreetmap.org/way/767656893) | building | 1277 m² | 24.0 m (height) | 30.0 m | +6.0 m |
| [w767656902](https://www.openstreetmap.org/way/767656902) | building | 1354 m² | 18.0 m (height) | 22.0 m | +4.0 m |
| [w767656903](https://www.openstreetmap.org/way/767656903) | building | 1421 m² | 18.0 m (height) | 23.5 m | +5.5 m |
| [w767656904](https://www.openstreetmap.org/way/767656904) | building | 634 m² | 12.0 m (height) | 14.5 m | +2.5 m |
| [w767656905](https://www.openstreetmap.org/way/767656905) | building | 359 m² | 24.0 m (height) | 26.0 m | +2.0 m |
| [w767656916](https://www.openstreetmap.org/way/767656916) | building | 755 m² | 21.0 m (height) | 20.0 m | −1.0 m |
| [w767656918](https://www.openstreetmap.org/way/767656918) | building | 1665 m² | 18.0 m (height) | 16.0 m | −2.0 m |
| [w767656919](https://www.openstreetmap.org/way/767656919) | building | 535 m² | 12.0 m (height) | 10.5 m | −1.5 m |
| [w767656929](https://www.openstreetmap.org/way/767656929) | building | 481 m² | 9.0 m (height) | 11.5 m | +2.5 m |
| [w767656932](https://www.openstreetmap.org/way/767656932) | building | 828 m² | 27.0 m (height) | 34.0 m | +7.0 m |
| [w767656933](https://www.openstreetmap.org/way/767656933) | building | 601 m² | 27.0 m (height) | 31.0 m | +4.0 m |
| [w767656939](https://www.openstreetmap.org/way/767656939) | building | 573 m² | 12.0 m (height) | 12.5 m | +0.5 m |
| [w767656940](https://www.openstreetmap.org/way/767656940) | building | 1085 m² | 12.0 m (height) | 12.5 m | +0.5 m |
| [w767656941](https://www.openstreetmap.org/way/767656941) | building | 489 m² | 9.0 m (height) | 23.5 m | +14.5 m |
| [w767656942](https://www.openstreetmap.org/way/767656942) | building | 378 m² | 12.0 m (height) | 15.0 m | +3.0 m |
| [w767656943](https://www.openstreetmap.org/way/767656943) | building | 453 m² | 15.0 m (height) | 18.5 m | +3.5 m |
| [w767656945](https://www.openstreetmap.org/way/767656945) | building | 397 m² | 12.0 m (height) | 12.0 m | 0.0 m |
| [w767656946](https://www.openstreetmap.org/way/767656946) | building | 967 m² | 21.0 m (height) | 25.5 m | +4.5 m |
| [w767656947](https://www.openstreetmap.org/way/767656947) | building | 497 m² | 12.0 m (height) | 15.0 m | +3.0 m |
| [w768013658](https://www.openstreetmap.org/way/768013658) | building | 591 m² | 34.8 m (10 floors) | 26.0 m | −8.8 m |
| [w768013659](https://www.openstreetmap.org/way/768013659) | building | 2576 m² | 8.4 m (2 floors) | 40.0 m | +31.6 m |
| [w768018735](https://www.openstreetmap.org/way/768018735) | tower | 9013 m² | 15.0 m (4 floors) | 36.5 m | +21.5 m |
| [w768636275](https://www.openstreetmap.org/way/768636275) | building | 771 m² | 24.9 m (7 floors) | 25.0 m | +0.1 m |
| [w768980717](https://www.openstreetmap.org/way/768980717) | tower | 1164 m² | 28.2 m (8 floors) | 35.5 m | +7.3 m |
| [w769165199](https://www.openstreetmap.org/way/769165199) | building | 761 m² | 21.6 m (6 floors) | 22.5 m | +0.9 m |
| [w769165221](https://www.openstreetmap.org/way/769165221) | building | 515 m² | 28.2 m (8 floors) | 22.5 m | −5.7 m |
| [w769165222](https://www.openstreetmap.org/way/769165222) | building | 970 m² | 24.9 m (7 floors) | 29.5 m | +4.6 m |
| [w769165226](https://www.openstreetmap.org/way/769165226) | building | 760 m² | 21.6 m (6 floors) | 25.5 m | +3.9 m |
| [w769165228](https://www.openstreetmap.org/way/769165228) | building | 461 m² | 21.6 m (6 floors) | 31.0 m | +9.4 m |
| [w769165239](https://www.openstreetmap.org/way/769165239) | building | 507 m² | 24.9 m (7 floors) | 31.5 m | +6.6 m |
| [w769165240](https://www.openstreetmap.org/way/769165240) | building | 391 m² | 24.9 m (7 floors) | 29.5 m | +4.6 m |
| [w769165243](https://www.openstreetmap.org/way/769165243) | building | 413 m² | 8.4 m (2 floors) | 18.5 m | +10.1 m |
| [w769165244](https://www.openstreetmap.org/way/769165244) | building | 329 m² | 24.9 m (7 floors) | 34.0 m | +9.1 m |
| [w769165245](https://www.openstreetmap.org/way/769165245) | building | 376 m² | 24.9 m (7 floors) | 31.0 m | +6.1 m |
| [w769165249](https://www.openstreetmap.org/way/769165249) | building | 1067 m² | 41.4 m (12 floors) | 40.5 m | −0.9 m |
| [w769165250](https://www.openstreetmap.org/way/769165250) | building | 713 m² | 44.7 m (13 floors) | 37.5 m | −7.2 m |
| [w769798822](https://www.openstreetmap.org/way/769798822) | worship | 1218 m² | 12.0 m (height) | 16.5 m | +4.5 m |
| [w772271284](https://www.openstreetmap.org/way/772271284) | building | 1773 m² | 42.0 m (height) | 43.0 m | +1.0 m |
| [w772271286](https://www.openstreetmap.org/way/772271286) | building | 1357 m² | 36.0 m (height) | 43.5 m | +7.5 m |
| [w772279662](https://www.openstreetmap.org/way/772279662) | building | 759 m² | 21.0 m (height) | 29.5 m | +8.5 m |
| [w772279663](https://www.openstreetmap.org/way/772279663) | building | 1123 m² | 24.0 m (height) | 31.0 m | +7.0 m |
| [w772279665](https://www.openstreetmap.org/way/772279665) | building | 916 m² | 33.0 m (height) | 37.5 m | +4.5 m |
| [w772279668](https://www.openstreetmap.org/way/772279668) | building | 199 m² | 6.0 m (height) | 11.5 m | +5.5 m |
| [w772279669](https://www.openstreetmap.org/way/772279669) | building | 319 m² | 6.0 m (height) | 7.5 m | +1.5 m |
| [w772279671](https://www.openstreetmap.org/way/772279671) | building | 521 m² | 9.0 m (height) | 8.5 m | −0.5 m |
| [w772279686](https://www.openstreetmap.org/way/772279686) | building | 644 m² | 39.0 m (height) | 46.5 m | +7.5 m |
| [w772279689](https://www.openstreetmap.org/way/772279689) | building | 449 m² | 18.0 m (height) | 29.5 m | +11.5 m |
| [w772279690](https://www.openstreetmap.org/way/772279690) | building | 351 m² | 18.0 m (height) | 27.5 m | +9.5 m |
| [w772279720](https://www.openstreetmap.org/way/772279720) | building | 762 m² | 33.0 m (height) | 36.5 m | +3.5 m |
| [w772279721](https://www.openstreetmap.org/way/772279721) | building | 382 m² | 33.0 m (height) | 34.5 m | +1.5 m |
| [w775152514](https://www.openstreetmap.org/way/775152514) | museum | 434 m² | 8.4 m (2 floors) | 5.5 m | −2.9 m |
| [w775381643](https://www.openstreetmap.org/way/775381643) | building | 1475 m² | 34.8 m (10 floors) | 38.5 m | +3.7 m |
| [w775381649](https://www.openstreetmap.org/way/775381649) | building | 1588 m² | 41.4 m (12 floors) | 51.0 m | +9.6 m |
| [w775585407](https://www.openstreetmap.org/way/775585407) | building | 1141 m² | 41.4 m (12 floors) | 37.0 m | −4.4 m |
| [w775585419](https://www.openstreetmap.org/way/775585419) | building | 489 m² | 11.7 m (3 floors) | 14.0 m | +2.3 m |
| [w775607651](https://www.openstreetmap.org/way/775607651) | building | 5014 m² | 128.0 m (height) | at the raster's cap |  |
| [w775642057](https://www.openstreetmap.org/way/775642057) | building | 1403 m² | 74.4 m (22 floors) | 75.0 m | +0.6 m |
| [w775642061](https://www.openstreetmap.org/way/775642061) | building | 405 m² | 15.0 m (4 floors) | 16.5 m | +1.5 m |
| [w775642071](https://www.openstreetmap.org/way/775642071) | building | 926 m² | 18.3 m (5 floors) | 23.5 m | +5.2 m |
| [w775642072](https://www.openstreetmap.org/way/775642072) | building | 446 m² | 104.1 m (31 floors) | 75.0 m | −29.1 m |
| [w775642079](https://www.openstreetmap.org/way/775642079) | building | 947 m² | 11.7 m (3 floors) | 18.5 m | +6.8 m |
| [w775642089](https://www.openstreetmap.org/way/775642089) | building | 552 m² | 15.0 m (4 floors) | 21.0 m | +6.0 m |
| [w822305231](https://www.openstreetmap.org/way/822305231) | building | 761 m² | 11.7 m (3 floors) | 18.0 m | +6.3 m |
| [w822305232](https://www.openstreetmap.org/way/822305232) | building | 71 m² | 11.7 m (3 floors) | 12.0 m | +0.3 m |
| [w884555232](https://www.openstreetmap.org/way/884555232) | building | 919 m² | 18.3 m (5 floors) | 31.5 m | +13.2 m |
| [w884560290](https://www.openstreetmap.org/way/884560290) | building | 825 m² | 21.6 m (6 floors) | 41.5 m | +19.9 m |
| [w884560291](https://www.openstreetmap.org/way/884560291) | building | 822 m² | 21.6 m (6 floors) | 49.5 m | +27.9 m |
| [w884560292](https://www.openstreetmap.org/way/884560292) | building | 1146 m² | 8.4 m (2 floors) | 28.0 m | +19.6 m |
| [w884560293](https://www.openstreetmap.org/way/884560293) | building | 520 m² | 11.7 m (3 floors) | 15.5 m | +3.8 m |
| [w884560294](https://www.openstreetmap.org/way/884560294) | building | 395 m² | 8.4 m (2 floors) | 28.0 m | +19.6 m |
| [w884560295](https://www.openstreetmap.org/way/884560295) | building | 401 m² | 11.7 m (3 floors) | 18.5 m | +6.8 m |
| [w884560296](https://www.openstreetmap.org/way/884560296) | building | 591 m² | 18.3 m (5 floors) | 38.0 m | +19.7 m |
| [w884560297](https://www.openstreetmap.org/way/884560297) | building | 875 m² | 18.3 m (5 floors) | 38.5 m | +20.2 m |
| [w884560298](https://www.openstreetmap.org/way/884560298) | building | 484 m² | 18.3 m (5 floors) | 38.0 m | +19.7 m |
| [w884560299](https://www.openstreetmap.org/way/884560299) | building | 469 m² | 18.3 m (5 floors) | 36.0 m | +17.7 m |
| [w884560300](https://www.openstreetmap.org/way/884560300) | building | 3301 m² | 8.4 m (2 floors) | no building seen |  |
| [w884560301](https://www.openstreetmap.org/way/884560301) | building | 507 m² | 8.4 m (2 floors) | no building seen |  |
| [w884560302](https://www.openstreetmap.org/way/884560302) | building | 115 m² | 5.1 m (1 floors) | no building seen |  |
| [w884560303](https://www.openstreetmap.org/way/884560303) | building | 767 m² | 5.1 m (1 floors) | no building seen |  |
| [w884560304](https://www.openstreetmap.org/way/884560304) | building | 1490 m² | 11.7 m (3 floors) | 11.0 m | −0.7 m |
| [w884560305](https://www.openstreetmap.org/way/884560305) | building | 513 m² | 8.4 m (2 floors) | 7.5 m | −0.9 m |
| [w884560306](https://www.openstreetmap.org/way/884560306) | building | 782 m² | 8.4 m (2 floors) | 8.0 m | −0.4 m |
| [w884560307](https://www.openstreetmap.org/way/884560307) | building | 318 m² | 5.1 m (1 floors) | 6.5 m | +1.4 m |
| [w884560308](https://www.openstreetmap.org/way/884560308) | building | 204 m² | 5.1 m (1 floors) | 8.5 m | +3.4 m |
| [w884560309](https://www.openstreetmap.org/way/884560309) | building | 762 m² | 28.2 m (8 floors) | 37.5 m | +9.3 m |
| [w884560310](https://www.openstreetmap.org/way/884560310) | building | 636 m² | 28.2 m (8 floors) | 34.5 m | +6.3 m |
| [w884560311](https://www.openstreetmap.org/way/884560311) | building | 253 m² | 28.2 m (8 floors) | 36.5 m | +8.3 m |
| [w884560868](https://www.openstreetmap.org/way/884560868) | building | 677 m² | 28.2 m (8 floors) | 34.0 m | +5.8 m |
| [w884560869](https://www.openstreetmap.org/way/884560869) | building | 971 m² | 28.2 m (8 floors) | 34.5 m | +6.3 m |
| [w884560870](https://www.openstreetmap.org/way/884560870) | building | 857 m² | 28.2 m (8 floors) | 33.0 m | +4.8 m |
| [w884560871](https://www.openstreetmap.org/way/884560871) | building | 5980 m² | 8.4 m (2 floors) | 7.0 m | −1.4 m |
| [w884560872](https://www.openstreetmap.org/way/884560872) | building | 495 m² | 11.7 m (3 floors) | 15.5 m | +3.8 m |
| [w884560873](https://www.openstreetmap.org/way/884560873) | building | 2121 m² | 15.0 m (4 floors) | 40.0 m | +25.0 m |
| [w884560874](https://www.openstreetmap.org/way/884560874) | building | 873 m² | 15.0 m (4 floors) | 39.0 m | +24.0 m |
| [w884561395](https://www.openstreetmap.org/way/884561395) | building | 1288 m² | 11.7 m (3 floors) | 9.0 m | −2.7 m |
| [w884561396](https://www.openstreetmap.org/way/884561396) | building | 1053 m² | 21.6 m (6 floors) | 33.5 m | +11.9 m |
| [w884561397](https://www.openstreetmap.org/way/884561397) | building | 64 m² | 8.4 m (2 floors) | 16.0 m | +7.6 m |
| [w884561398](https://www.openstreetmap.org/way/884561398) | building | 63 m² | 8.4 m (2 floors) | 19.5 m | +11.1 m |
| [w884561399](https://www.openstreetmap.org/way/884561399) | building | 431 m² | 15.0 m (4 floors) | 19.0 m | +4.0 m |
| [w884561400](https://www.openstreetmap.org/way/884561400) | building | 352 m² | 8.4 m (2 floors) | 7.0 m | −1.4 m |
| [w884561401](https://www.openstreetmap.org/way/884561401) | building | 380 m² | 5.1 m (1 floors) | 7.5 m | +2.4 m |
| [w884561402](https://www.openstreetmap.org/way/884561402) | building | 526 m² | 8.4 m (2 floors) | 8.0 m | −0.4 m |
| [w884561403](https://www.openstreetmap.org/way/884561403) | building | 114 m² | 5.1 m (1 floors) | 7.0 m | +1.9 m |
| [w884561404](https://www.openstreetmap.org/way/884561404) | building | 79 m² | 8.4 m (2 floors) | 6.5 m | −1.9 m |
| [w884561405](https://www.openstreetmap.org/way/884561405) | building | 30 m² | 5.1 m (1 floors) | no building seen |  |
| [w884561406](https://www.openstreetmap.org/way/884561406) | building | 62 m² | 5.1 m (1 floors) | 4.5 m | −0.6 m |
| [w884561407](https://www.openstreetmap.org/way/884561407) | building | 62 m² | 11.7 m (3 floors) | 5.0 m | −6.7 m |
| [w884561408](https://www.openstreetmap.org/way/884561408) | building | 606 m² | 11.7 m (3 floors) | 7.5 m | −4.2 m |
| [w884561409](https://www.openstreetmap.org/way/884561409) | building | 86 m² | 5.1 m (1 floors) | 6.5 m | +1.4 m |
| [w884561410](https://www.openstreetmap.org/way/884561410) | building | 19 m² | 5.1 m (1 floors) | 7.0 m | +1.9 m |
| [w884561411](https://www.openstreetmap.org/way/884561411) | building | 25 m² | 5.1 m (1 floors) | 7.0 m | +1.9 m |
| [w884561412](https://www.openstreetmap.org/way/884561412) | building | 22 m² | 5.1 m (1 floors) | 6.5 m | +1.4 m |
| [w884561413](https://www.openstreetmap.org/way/884561413) | building | 374 m² | 15.0 m (4 floors) | 12.0 m | −3.0 m |
| [w884561414](https://www.openstreetmap.org/way/884561414) | building | 95 m² | 11.7 m (3 floors) | 12.0 m | +0.3 m |
| [w884561415](https://www.openstreetmap.org/way/884561415) | building | 424 m² | 8.4 m (2 floors) | 8.5 m | +0.1 m |
| [w884561416](https://www.openstreetmap.org/way/884561416) | building | 437 m² | 5.1 m (1 floors) | 8.0 m | +2.9 m |
| [w884561417](https://www.openstreetmap.org/way/884561417) | building | 584 m² | 5.1 m (1 floors) | 6.0 m | +0.9 m |
| [w902006995](https://www.openstreetmap.org/way/902006995) | building | 270 m² | 4.0 m (height) | 11.0 m | +7.0 m |
| [w902009053](https://www.openstreetmap.org/way/902009053) | building | 794 m² | 15.0 m (height) | 13.5 m | −1.5 m |
| [w923837030](https://www.openstreetmap.org/way/923837030) | building | 1203 m² | 24.0 m (height) | 19.0 m | −5.0 m |
| [w923837031](https://www.openstreetmap.org/way/923837031) | building | 1136 m² | 15.0 m (height) | 19.0 m | +4.0 m |
| [w923837032](https://www.openstreetmap.org/way/923837032) | building | 1249 m² | 15.0 m (height) | 25.0 m | +10.0 m |
| [w923837038](https://www.openstreetmap.org/way/923837038) | building | 3230 m² | 9.0 m (height) | 15.0 m | +6.0 m |
| [w964316374](https://www.openstreetmap.org/way/964316374) | building | 858 m² | 28.2 m (8 floors) | 56.5 m | +28.3 m |
| [w964316375](https://www.openstreetmap.org/way/964316375) | building | 315 m² | 18.3 m (5 floors) | 28.5 m | +10.2 m |
| [w964316376](https://www.openstreetmap.org/way/964316376) | building | 331 m² | 18.3 m (5 floors) | 33.0 m | +14.7 m |
| [w964318316](https://www.openstreetmap.org/way/964318316) | building | 413 m² | 18.3 m (5 floors) | 18.5 m | +0.2 m |
| [w964318317](https://www.openstreetmap.org/way/964318317) | building | 426 m² | 24.9 m (7 floors) | 24.5 m | −0.4 m |
| [w964318318](https://www.openstreetmap.org/way/964318318) | building | 507 m² | 34.8 m (10 floors) | 32.0 m | −2.8 m |
| [w964318319](https://www.openstreetmap.org/way/964318319) | building | 593 m² | 34.8 m (10 floors) | 32.0 m | −2.8 m |
| [w964318321](https://www.openstreetmap.org/way/964318321) | building | 496 m² | 34.8 m (10 floors) | 29.5 m | −5.3 m |
| [w977124699](https://www.openstreetmap.org/way/977124699) | building | 1362 m² | 24.0 m (height) | 32.5 m | +8.5 m |
| [w990578898](https://www.openstreetmap.org/way/990578898) | tower | 1890 m² | 24.0 m (height) | 28.5 m | +4.5 m |
| [w990578899](https://www.openstreetmap.org/way/990578899) | building | 696 m² | 18.0 m (height) | 28.0 m | +10.0 m |
| [w990578900](https://www.openstreetmap.org/way/990578900) | building | 703 m² | 9.0 m (height) | 22.0 m | +13.0 m |
| [w990578902](https://www.openstreetmap.org/way/990578902) | building | 779 m² | 21.0 m (height) | 33.0 m | +12.0 m |
| [w990578903](https://www.openstreetmap.org/way/990578903) | building | 1317 m² | 6.0 m (height) | 6.5 m | +0.5 m |
| [w990578904](https://www.openstreetmap.org/way/990578904) | building | 894 m² | 24.0 m (height) | 28.0 m | +4.0 m |
| [w990578905](https://www.openstreetmap.org/way/990578905) | building | 1700 m² | 21.0 m (height) | 30.5 m | +9.5 m |
| [w990602781](https://www.openstreetmap.org/way/990602781) | building | 1018 m² | 45.0 m (height) | 51.5 m | +6.5 m |
| [w999696142](https://www.openstreetmap.org/way/999696142) | building | 791 m² | 15.0 m (4 floors) | 14.5 m | −0.5 m |
| [w1000620236](https://www.openstreetmap.org/way/1000620236) | building | 442 m² | 18.3 m (5 floors) | 14.0 m | −4.3 m |
| [w1000620237](https://www.openstreetmap.org/way/1000620237) | building | 1270 m² | 67.8 m (20 floors) | 66.5 m | −1.3 m |
| [w1000620240](https://www.openstreetmap.org/way/1000620240) | building | 810 m² | 34.8 m (10 floors) | 33.5 m | −1.3 m |
| [w1000620241](https://www.openstreetmap.org/way/1000620241) | building | 531 m² | 34.8 m (10 floors) | 35.0 m | +0.2 m |
| [w1000620242](https://www.openstreetmap.org/way/1000620242) | building | 531 m² | 34.8 m (10 floors) | 35.5 m | +0.7 m |
| [w1000620243](https://www.openstreetmap.org/way/1000620243) | building | 531 m² | 34.8 m (10 floors) | 35.0 m | +0.2 m |
| [w1000620244](https://www.openstreetmap.org/way/1000620244) | building | 626 m² | 34.8 m (10 floors) | 35.0 m | +0.2 m |
| [w1000620245](https://www.openstreetmap.org/way/1000620245) | building | 245 m² | 34.8 m (10 floors) | 24.5 m | −10.3 m |
| [w1000620246](https://www.openstreetmap.org/way/1000620246) | building | 242 m² | 34.8 m (10 floors) | 30.0 m | −4.8 m |
| [w1000620247](https://www.openstreetmap.org/way/1000620247) | building | 240 m² | 34.8 m (10 floors) | 30.0 m | −4.8 m |
| [w1009913137](https://www.openstreetmap.org/way/1009913137) | building | 809 m² | 8.4 m (2 floors) | 11.5 m | +3.1 m |
| [w1085313742](https://www.openstreetmap.org/way/1085313742) | building | 3592 m² | 37.0 m (height) | 18.5 m | −18.5 m |
| [w1113388548](https://www.openstreetmap.org/way/1113388548) | building | 153 m² | 5.1 m (1 floors) | 8.0 m | +2.9 m |
| [w1113397776](https://www.openstreetmap.org/way/1113397776) | building | 1502 m² | 11.7 m (3 floors) | 18.5 m | +6.8 m |
| [w1116281359](https://www.openstreetmap.org/way/1116281359) | building | 685 m² | 28.2 m (8 floors) | 29.5 m | +1.3 m |
| [w1134399096](https://www.openstreetmap.org/way/1134399096) | building | 504 m² | 8.4 m (2 floors) | 13.5 m | +5.1 m |
| [w1149570178](https://www.openstreetmap.org/way/1149570178) | building | 291 m² | 8.4 m (2 floors) | 9.5 m | +1.1 m |
| [w1156810903](https://www.openstreetmap.org/way/1156810903) | building | 1551 m² | 74.4 m (22 floors) | 33.5 m | −40.9 m |
| [w1163534475](https://www.openstreetmap.org/way/1163534475) | building | 1403 m² | 34.8 m (10 floors) | 6.5 m | −28.3 m |
| [w1164173577](https://www.openstreetmap.org/way/1164173577) | building | 1329 m² | 51.3 m (15 floors) | 63.5 m | +12.2 m |
| [w1184253791](https://www.openstreetmap.org/way/1184253791) | building | 1655 m² | 44.7 m (13 floors) | 64.5 m | +19.8 m |
| [w1356234323](https://www.openstreetmap.org/way/1356234323) | building | 1112 m² | 67.8 m (20 floors) | 70.0 m | +2.2 m |
| [w1379118696](https://www.openstreetmap.org/way/1379118696) | building | 1292 m² | 15.0 m (4 floors) | 18.0 m | +3.0 m |
| [w1425403844](https://www.openstreetmap.org/way/1425403844) | building | 1691 m² | 51.3 m (15 floors) | 78.0 m | +26.7 m |
| [w1425403845](https://www.openstreetmap.org/way/1425403845) | building | 1691 m² | 84.3 m (25 floors) | at the raster's cap |  |
| [w1425406586](https://www.openstreetmap.org/way/1425406586) | building | 447 m² | 28.2 m (8 floors) | 54.0 m | +25.8 m |
| [w1425406587](https://www.openstreetmap.org/way/1425406587) | building | 344 m² | 38.1 m (11 floors) | 51.0 m | +12.9 m |
| [w1425406588](https://www.openstreetmap.org/way/1425406588) | building | 726 m² | 28.2 m (8 floors) | 44.5 m | +16.3 m |
| [w1425406589](https://www.openstreetmap.org/way/1425406589) | building | 341 m² | 38.1 m (11 floors) | 48.5 m | +10.4 m |
| [w1425406590](https://www.openstreetmap.org/way/1425406590) | building | 268 m² | 38.1 m (11 floors) | 48.5 m | +10.4 m |
| [w1425406591](https://www.openstreetmap.org/way/1425406591) | building | 463 m² | 18.3 m (5 floors) | 26.5 m | +8.2 m |
| [w1426079965](https://www.openstreetmap.org/way/1426079965) | building | 869 m² | 21.6 m (6 floors) | 20.5 m | −1.1 m |
| [w1426079966](https://www.openstreetmap.org/way/1426079966) | building | 415 m² | 18.3 m (5 floors) | 23.0 m | +4.7 m |
| [w1426079967](https://www.openstreetmap.org/way/1426079967) | building | 799 m² | 21.6 m (6 floors) | 20.5 m | −1.1 m |
| [w1426080488](https://www.openstreetmap.org/way/1426080488) | building | 363 m² | 11.7 m (3 floors) | 13.5 m | +1.8 m |
| [w1426080491](https://www.openstreetmap.org/way/1426080491) | building | 506 m² | 15.0 m (4 floors) | 13.0 m | −2.0 m |
| [w1426081075](https://www.openstreetmap.org/way/1426081075) | building | 221 m² | 24.9 m (7 floors) | 25.5 m | +0.6 m |
| [w1426081077](https://www.openstreetmap.org/way/1426081077) | building | 169 m² | 21.6 m (6 floors) | 20.5 m | −1.1 m |
| [w1426081160](https://www.openstreetmap.org/way/1426081160) | building | 321 m² | 11.7 m (3 floors) | 11.5 m | −0.2 m |
| [w1426348297](https://www.openstreetmap.org/way/1426348297) | building | 873 m² | 51.3 m (15 floors) | 60.0 m | +8.7 m |
| [w1426448350](https://www.openstreetmap.org/way/1426448350) | building | 818 m² | 44.7 m (13 floors) | 43.5 m | −1.2 m |
| [w1426448351](https://www.openstreetmap.org/way/1426448351) | building | 526 m² | 81.0 m (24 floors) | 35.5 m | −45.5 m |
| [w1426448352](https://www.openstreetmap.org/way/1426448352) | building | 818 m² | 44.7 m (13 floors) | 42.0 m | −2.7 m |
| [w1426448354](https://www.openstreetmap.org/way/1426448354) | tower | 8113 m² | 15.0 m (4 floors) | at the raster's cap |  |
| [w1429371890](https://www.openstreetmap.org/way/1429371890) | building | 243 m² | 34.8 m (10 floors) | 29.5 m | −5.3 m |
| [w1429371891](https://www.openstreetmap.org/way/1429371891) | building | 233 m² | 34.8 m (10 floors) | 32.0 m | −2.8 m |
| [w1429371892](https://www.openstreetmap.org/way/1429371892) | building | 431 m² | 34.8 m (10 floors) | 30.5 m | −4.3 m |
| [w1429371893](https://www.openstreetmap.org/way/1429371893) | building | 407 m² | 34.8 m (10 floors) | 18.5 m | −16.3 m |
| [w1429371894](https://www.openstreetmap.org/way/1429371894) | building | 762 m² | 34.8 m (10 floors) | 23.0 m | −11.8 m |
| [w1429371895](https://www.openstreetmap.org/way/1429371895) | building | 495 m² | 34.8 m (10 floors) | 33.0 m | −1.8 m |
| [w1429371898](https://www.openstreetmap.org/way/1429371898) | building | 314 m² | 18.3 m (5 floors) | 18.0 m | −0.3 m |
| [w1429371899](https://www.openstreetmap.org/way/1429371899) | building | 239 m² | 15.0 m (4 floors) | 14.5 m | −0.5 m |
| [w1474236143](https://www.openstreetmap.org/way/1474236143) | building | 170 m² | 5.1 m (1 floors) | no building seen |  |
| [w1474236156](https://www.openstreetmap.org/way/1474236156) | building | 101 m² | 5.1 m (1 floors) | 3.5 m | −1.6 m |
| [w1540980162](https://www.openstreetmap.org/way/1540980162) | building | 345 m² | 15.0 m (4 floors) | 15.5 m | +0.5 m |
| [r446128](https://www.openstreetmap.org/relation/446128) | worship | 5979 m² | 8.0 m (height) | 29.5 m | +21.5 m |
| [r1408183](https://www.openstreetmap.org/relation/1408183) | building | 1995 m² | 28.2 m (8 floors) | 39.5 m | +11.3 m |
| [r10662329](https://www.openstreetmap.org/relation/10662329) | building | 1560 m² | 25.0 m (height) | 18.5 m | −6.5 m |
| [r10662380](https://www.openstreetmap.org/relation/10662380) | building | 1549 m² | 54.6 m (16 floors) | 22.5 m | −32.1 m |
| [r10662385](https://www.openstreetmap.org/relation/10662385) | building | 2321 m² | 24.9 m (7 floors) | 33.0 m | +8.1 m |
| [r10664548](https://www.openstreetmap.org/relation/10664548) | building | 1401 m² | 24.9 m (7 floors) | 23.0 m | −1.9 m |
| [r10671997](https://www.openstreetmap.org/relation/10671997) | building | 3695 m² | 48.0 m (14 floors) | 47.5 m | −0.5 m |
| [r10671998](https://www.openstreetmap.org/relation/10671998) | civic | 2055 m² | 15.0 m (height) | 22.5 m | +7.5 m |
| [r10705448](https://www.openstreetmap.org/relation/10705448) | building | 2504 m² | 15.0 m (height) | 24.5 m | +9.5 m |
| [r10706114](https://www.openstreetmap.org/relation/10706114) | building | 1726 m² | 24.0 m (height) | 36.5 m | +12.5 m |
| [r10710570](https://www.openstreetmap.org/relation/10710570) | building | 1300 m² | 15.0 m (height) | 20.0 m | +5.0 m |
| [r10710572](https://www.openstreetmap.org/relation/10710572) | building | 1139 m² | 24.0 m (height) | 31.5 m | +7.5 m |
| [r10736855](https://www.openstreetmap.org/relation/10736855) | tower | 2019 m² | 44.7 m (13 floors) | 36.0 m | −8.7 m |
| [r10742499](https://www.openstreetmap.org/relation/10742499) | building | 2226 m² | 24.9 m (7 floors) | 25.5 m | +0.6 m |
| [r10743372](https://www.openstreetmap.org/relation/10743372) | building | 1061 m² | 21.6 m (6 floors) | 22.0 m | +0.4 m |
| [r16659564](https://www.openstreetmap.org/relation/16659564) | civic | 2205 m² | 18.3 m (5 floors) | 20.5 m | +2.2 m |
| [r16672918](https://www.openstreetmap.org/relation/16672918) | civic | 2365 m² | 8.4 m (2 floors) | 10.0 m | +1.6 m |
| [r16718305](https://www.openstreetmap.org/relation/16718305) | building | 4183 m² | 18.3 m (5 floors) | 21.5 m | +3.2 m |
