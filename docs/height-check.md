# How wrong the raster heights are in Cairo

Written by `npm run build`. Buildings in this area that OpenStreetMap (as of 2026-12-01) gives a `height` or `building:levels` for are
the only Cairo buildings with a known height we have, so each is read from the Google Open Buildings 2.5D Temporal raster
(2023) the way every guessed building is, and compared. Floors count as floors × 3.3 + 1.8 m, as everywhere in the pipeline.
Google measured a mean absolute error of 1.5 m for the raster in North America, Europe and Japan; this is Cairo's.

**910 buildings are mapped with a height or floor count here; 876 could be compared.** 24 had no building in the raster, and 10 read at its 100 m cap (these are the real towers, which stay with OSM): they are listed but not in the numbers.

| | Buildings | Mean absolute error | Median absolute error | Bias |
| --- | ---: | ---: | ---: | ---: |
| Raster height (median of the building's cells) | 876 | 8.4 m | 6.0 m | −4.6 m |
| For comparison: the district guess it replaces | 876 | 14.7 m | 12.6 m | −6.0 m |

Bias is the mean of raster minus mapped height: a plus means the raster reads taller than OSM says.

## Who is in the sample

The mapped buildings are not a fair sample of Cairo. Their median footprint is 518 m² against 132 m² for all OSM buildings here, and 16% of them are larger than 1,000 m²: mappers add heights to landmarks, hotels, offices and large blocks first. The error on small houses and informal buildings, where most guesses are made, is not measured by this. OSM floor counts can also be off (a ground floor taller than 3.3 m, a missed mezzanine), so part of what shows as error is the reference's.

## By size, tagging and height

| | Buildings | Mean absolute error | Median absolute error | Bias |
| --- | ---: | ---: | ---: | ---: |
| Footprint under 300 m² | 102 | 4.2 m | 2.3 m | −2.1 m |
| 300 to 1,000 m² | 640 | 9.2 m | 7.5 m | −6.2 m |
| Over 1,000 m² | 134 | 7.7 m | 5.0 m | +0.7 m |
| Mapped `height` | 533 | 9.0 m | 8.0 m | −6.8 m |
| Mapped floors | 343 | 7.6 m | 4.2 m | −1.3 m |
| Mapped under 15 m | 147 | 3.5 m | 2.2 m | +2.4 m |
| Mapped 15 to 30 m | 301 | 5.9 m | 4.3 m | +0.7 m |
| Mapped 30 m and over | 428 | 11.9 m | 11.0 m | −10.8 m |

## Why the median of the cells

A higher value of the cells inside the outline (the 90th percentile, say) reads taller than OSM here, probably because the raster is blurred over about 4 m, so a tall neighbour bleeds into a block's edge cells. The percentile was chosen by comparing these on the buildings with an even OSM id and checking the odd ones: the median had the lowest mean error on the first and was within 0.1 m of the lowest on the second. It was still picked on this same sample, so the error above is a little optimistic.

| Percentile of the cells | Buildings | Mean absolute error | Median absolute error | Bias |
| --- | ---: | ---: | ---: | ---: |
| 25th | 883 | 9.3 m | 6.5 m | −6.4 m |
| 50th (used) | 876 | 8.4 m | 6.0 m | −4.6 m |
| 75th | 876 | 8.4 m | 6.0 m | −3.1 m |
| 90th | 875 | 8.5 m | 6.4 m | −2.1 m |

## Every building compared

| OSM | Use | Footprint | Mapped | Raster | Error |
| --- | --- | ---: | ---: | ---: | ---: |
| [w28845672](https://www.openstreetmap.org/way/28845672) | civic | 3669 m² | 8.4 m (2 floors) | 17.0 m | +8.6 m |
| [w30918279](https://www.openstreetmap.org/way/30918279) | building | 3416 m² | 8.4 m (2 floors) | 20.0 m | +11.6 m |
| [w30925785](https://www.openstreetmap.org/way/30925785) | tower | 11413 m² | 11.7 m (3 floors) | 23.5 m | +11.8 m |
| [w34001375](https://www.openstreetmap.org/way/34001375) | building | 3072 m² | 22.8 m (height) | 19.0 m | −3.8 m |
| [w34001408](https://www.openstreetmap.org/way/34001408) | building | 4625 m² | 6.6 m (height) | 10.0 m | +3.4 m |
| [w34405226](https://www.openstreetmap.org/way/34405226) | building | 2392 m² | 40.0 m (height) | 34.0 m | −6.0 m |
| [w36052852](https://www.openstreetmap.org/way/36052852) | building | 15624 m² | 34.8 m (10 floors) | 43.0 m | +8.2 m |
| [w36053383](https://www.openstreetmap.org/way/36053383) | civic | 1617 m² | 120.0 m (height) | at the raster's cap |  |
| [w36775739](https://www.openstreetmap.org/way/36775739) | worship | 3598 m² | 28.0 m (height) | 32.0 m | +4.0 m |
| [w38484817](https://www.openstreetmap.org/way/38484817) | building | 505 m² | 36.0 m (height) | 37.0 m | +1.0 m |
| [w38484819](https://www.openstreetmap.org/way/38484819) | building | 368 m² | 36.0 m (height) | 25.5 m | −10.5 m |
| [w39701769](https://www.openstreetmap.org/way/39701769) | building | 1049 m² | 34.8 m (10 floors) | 39.0 m | +4.2 m |
| [w40287031](https://www.openstreetmap.org/way/40287031) | building | 3722 m² | 31.5 m (9 floors) | 39.5 m | +8.0 m |
| [w50499726](https://www.openstreetmap.org/way/50499726) | building | 534 m² | 30.0 m (height) | 17.0 m | −13.0 m |
| [w50499728](https://www.openstreetmap.org/way/50499728) | building | 488 m² | 30.0 m (height) | 18.0 m | −12.0 m |
| [w50499730](https://www.openstreetmap.org/way/50499730) | building | 424 m² | 30.0 m (height) | 17.0 m | −13.0 m |
| [w50499732](https://www.openstreetmap.org/way/50499732) | building | 422 m² | 30.0 m (height) | 17.0 m | −13.0 m |
| [w50499743](https://www.openstreetmap.org/way/50499743) | building | 506 m² | 30.0 m (height) | 17.0 m | −13.0 m |
| [w50499745](https://www.openstreetmap.org/way/50499745) | building | 431 m² | 30.0 m (height) | 14.0 m | −16.0 m |
| [w50499746](https://www.openstreetmap.org/way/50499746) | building | 671 m² | 30.0 m (height) | 16.0 m | −14.0 m |
| [w50499748](https://www.openstreetmap.org/way/50499748) | building | 351 m² | 40.0 m (height) | 16.5 m | −23.5 m |
| [w50499750](https://www.openstreetmap.org/way/50499750) | building | 373 m² | 40.0 m (height) | 16.0 m | −24.0 m |
| [w50499751](https://www.openstreetmap.org/way/50499751) | building | 669 m² | 30.0 m (height) | 17.5 m | −12.5 m |
| [w50499754](https://www.openstreetmap.org/way/50499754) | building | 368 m² | 30.0 m (height) | 17.0 m | −13.0 m |
| [w50499759](https://www.openstreetmap.org/way/50499759) | building | 332 m² | 20.0 m (height) | 16.0 m | −4.0 m |
| [w50499763](https://www.openstreetmap.org/way/50499763) | building | 416 m² | 25.0 m (height) | 18.0 m | −7.0 m |
| [w50499764](https://www.openstreetmap.org/way/50499764) | building | 527 m² | 30.0 m (height) | 15.0 m | −15.0 m |
| [w50499765](https://www.openstreetmap.org/way/50499765) | building | 570 m² | 30.0 m (height) | 19.0 m | −11.0 m |
| [w50499767](https://www.openstreetmap.org/way/50499767) | building | 352 m² | 26.0 m (height) | 14.5 m | −11.5 m |
| [w50499768](https://www.openstreetmap.org/way/50499768) | building | 373 m² | 26.0 m (height) | 12.0 m | −14.0 m |
| [w50499769](https://www.openstreetmap.org/way/50499769) | building | 347 m² | 26.0 m (height) | 13.5 m | −12.5 m |
| [w50499771](https://www.openstreetmap.org/way/50499771) | building | 333 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w50499772](https://www.openstreetmap.org/way/50499772) | building | 484 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w50499774](https://www.openstreetmap.org/way/50499774) | building | 357 m² | 26.0 m (height) | 15.0 m | −11.0 m |
| [w50499776](https://www.openstreetmap.org/way/50499776) | building | 355 m² | 26.0 m (height) | 15.0 m | −11.0 m |
| [w50499779](https://www.openstreetmap.org/way/50499779) | building | 594 m² | 26.0 m (height) | 16.5 m | −9.5 m |
| [w50499781](https://www.openstreetmap.org/way/50499781) | building | 390 m² | 26.0 m (height) | 14.0 m | −12.0 m |
| [w50499783](https://www.openstreetmap.org/way/50499783) | building | 330 m² | 30.0 m (height) | 17.5 m | −12.5 m |
| [w50499785](https://www.openstreetmap.org/way/50499785) | building | 407 m² | 30.0 m (height) | 18.0 m | −12.0 m |
| [w50499787](https://www.openstreetmap.org/way/50499787) | building | 365 m² | 30.0 m (height) | 17.0 m | −13.0 m |
| [w50499788](https://www.openstreetmap.org/way/50499788) | building | 391 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w50499790](https://www.openstreetmap.org/way/50499790) | building | 614 m² | 30.0 m (height) | 18.0 m | −12.0 m |
| [w50499792](https://www.openstreetmap.org/way/50499792) | building | 564 m² | 20.0 m (height) | 15.0 m | −5.0 m |
| [w50499793](https://www.openstreetmap.org/way/50499793) | building | 453 m² | 20.0 m (height) | 16.0 m | −4.0 m |
| [w50499794](https://www.openstreetmap.org/way/50499794) | building | 522 m² | 26.0 m (height) | 16.5 m | −9.5 m |
| [w50499796](https://www.openstreetmap.org/way/50499796) | building | 358 m² | 30.0 m (height) | 21.0 m | −9.0 m |
| [w50499800](https://www.openstreetmap.org/way/50499800) | building | 346 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w50499801](https://www.openstreetmap.org/way/50499801) | building | 448 m² | 26.0 m (height) | 13.0 m | −13.0 m |
| [w50499803](https://www.openstreetmap.org/way/50499803) | building | 392 m² | 26.0 m (height) | 13.5 m | −12.5 m |
| [w50499805](https://www.openstreetmap.org/way/50499805) | building | 370 m² | 30.0 m (height) | 15.5 m | −14.5 m |
| [w50499807](https://www.openstreetmap.org/way/50499807) | building | 304 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w50499809](https://www.openstreetmap.org/way/50499809) | building | 350 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w50499810](https://www.openstreetmap.org/way/50499810) | building | 561 m² | 30.0 m (height) | 20.5 m | −9.5 m |
| [w50499812](https://www.openstreetmap.org/way/50499812) | building | 722 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w50499814](https://www.openstreetmap.org/way/50499814) | building | 572 m² | 30.0 m (height) | 15.0 m | −15.0 m |
| [w50499815](https://www.openstreetmap.org/way/50499815) | building | 400 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w50499817](https://www.openstreetmap.org/way/50499817) | building | 433 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w50499819](https://www.openstreetmap.org/way/50499819) | building | 548 m² | 30.0 m (height) | 18.0 m | −12.0 m |
| [w50499824](https://www.openstreetmap.org/way/50499824) | building | 539 m² | 30.0 m (height) | 15.5 m | −14.5 m |
| [w50499825](https://www.openstreetmap.org/way/50499825) | building | 539 m² | 26.0 m (height) | 17.0 m | −9.0 m |
| [w50499827](https://www.openstreetmap.org/way/50499827) | building | 372 m² | 26.0 m (height) | 17.0 m | −9.0 m |
| [w50499829](https://www.openstreetmap.org/way/50499829) | building | 334 m² | 26.0 m (height) | 14.5 m | −11.5 m |
| [w50499831](https://www.openstreetmap.org/way/50499831) | building | 388 m² | 40.0 m (height) | 17.0 m | −23.0 m |
| [w50499833](https://www.openstreetmap.org/way/50499833) | building | 324 m² | 40.0 m (height) | 16.5 m | −23.5 m |
| [w50499834](https://www.openstreetmap.org/way/50499834) | building | 403 m² | 25.0 m (height) | 14.5 m | −10.5 m |
| [w50499836](https://www.openstreetmap.org/way/50499836) | building | 421 m² | 25.0 m (height) | 15.5 m | −9.5 m |
| [w50499837](https://www.openstreetmap.org/way/50499837) | building | 406 m² | 25.0 m (height) | 15.0 m | −10.0 m |
| [w50499839](https://www.openstreetmap.org/way/50499839) | building | 358 m² | 25.0 m (height) | 15.0 m | −10.0 m |
| [w50499843](https://www.openstreetmap.org/way/50499843) | building | 506 m² | 25.0 m (height) | 19.0 m | −6.0 m |
| [w50499844](https://www.openstreetmap.org/way/50499844) | building | 476 m² | 30.0 m (height) | 18.0 m | −12.0 m |
| [w50499845](https://www.openstreetmap.org/way/50499845) | building | 524 m² | 25.0 m (height) | 13.5 m | −11.5 m |
| [w50499846](https://www.openstreetmap.org/way/50499846) | building | 337 m² | 25.0 m (height) | 13.5 m | −11.5 m |
| [w50499847](https://www.openstreetmap.org/way/50499847) | building | 356 m² | 25.0 m (height) | 14.0 m | −11.0 m |
| [w50499848](https://www.openstreetmap.org/way/50499848) | building | 354 m² | 25.0 m (height) | 14.5 m | −10.5 m |
| [w50499850](https://www.openstreetmap.org/way/50499850) | building | 314 m² | 30.0 m (height) | 17.0 m | −13.0 m |
| [w50499852](https://www.openstreetmap.org/way/50499852) | building | 365 m² | 30.0 m (height) | 17.0 m | −13.0 m |
| [w50499853](https://www.openstreetmap.org/way/50499853) | building | 374 m² | 25.0 m (height) | 15.5 m | −9.5 m |
| [w50499855](https://www.openstreetmap.org/way/50499855) | building | 615 m² | 25.0 m (height) | 17.5 m | −7.5 m |
| [w50499857](https://www.openstreetmap.org/way/50499857) | building | 348 m² | 40.0 m (height) | 16.0 m | −24.0 m |
| [w50499861](https://www.openstreetmap.org/way/50499861) | building | 327 m² | 40.0 m (height) | 14.0 m | −26.0 m |
| [w50499865](https://www.openstreetmap.org/way/50499865) | building | 382 m² | 30.0 m (height) | 15.5 m | −14.5 m |
| [w50499867](https://www.openstreetmap.org/way/50499867) | building | 518 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w50499870](https://www.openstreetmap.org/way/50499870) | building | 675 m² | 40.0 m (height) | 15.5 m | −24.5 m |
| [w50499872](https://www.openstreetmap.org/way/50499872) | building | 599 m² | 40.0 m (height) | 16.5 m | −23.5 m |
| [w50499874](https://www.openstreetmap.org/way/50499874) | building | 649 m² | 40.0 m (height) | 15.5 m | −24.5 m |
| [w50499876](https://www.openstreetmap.org/way/50499876) | building | 561 m² | 40.0 m (height) | 17.5 m | −22.5 m |
| [w50499878](https://www.openstreetmap.org/way/50499878) | building | 312 m² | 40.0 m (height) | 17.5 m | −22.5 m |
| [w50499881](https://www.openstreetmap.org/way/50499881) | building | 457 m² | 40.0 m (height) | 17.5 m | −22.5 m |
| [w50499883](https://www.openstreetmap.org/way/50499883) | building | 533 m² | 44.7 m (13 floors) | 18.0 m | −26.7 m |
| [w50499885](https://www.openstreetmap.org/way/50499885) | building | 349 m² | 44.7 m (13 floors) | 17.5 m | −27.2 m |
| [w50499887](https://www.openstreetmap.org/way/50499887) | building | 340 m² | 40.0 m (height) | 17.0 m | −23.0 m |
| [w50773036](https://www.openstreetmap.org/way/50773036) | building | 508 m² | 40.0 m (height) | 15.5 m | −24.5 m |
| [w50773037](https://www.openstreetmap.org/way/50773037) | building | 664 m² | 40.0 m (height) | 17.5 m | −22.5 m |
| [w50773039](https://www.openstreetmap.org/way/50773039) | building | 724 m² | 40.0 m (height) | 15.5 m | −24.5 m |
| [w50773040](https://www.openstreetmap.org/way/50773040) | building | 1067 m² | 40.0 m (height) | 36.5 m | −3.5 m |
| [w50773041](https://www.openstreetmap.org/way/50773041) | building | 517 m² | 40.0 m (height) | 15.5 m | −24.5 m |
| [w50773042](https://www.openstreetmap.org/way/50773042) | building | 527 m² | 40.0 m (height) | 17.5 m | −22.5 m |
| [w50773043](https://www.openstreetmap.org/way/50773043) | building | 346 m² | 40.0 m (height) | 16.0 m | −24.0 m |
| [w50773426](https://www.openstreetmap.org/way/50773426) | building | 560 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w50773427](https://www.openstreetmap.org/way/50773427) | building | 525 m² | 44.7 m (13 floors) | 15.5 m | −29.2 m |
| [w50773428](https://www.openstreetmap.org/way/50773428) | building | 595 m² | 40.0 m (height) | 16.5 m | −23.5 m |
| [w50773429](https://www.openstreetmap.org/way/50773429) | building | 345 m² | 40.0 m (height) | 15.0 m | −25.0 m |
| [w50773430](https://www.openstreetmap.org/way/50773430) | building | 535 m² | 40.0 m (height) | 18.0 m | −22.0 m |
| [w50773432](https://www.openstreetmap.org/way/50773432) | building | 365 m² | 40.0 m (height) | 16.5 m | −23.5 m |
| [w50773433](https://www.openstreetmap.org/way/50773433) | building | 355 m² | 40.0 m (height) | 15.0 m | −25.0 m |
| [w50773435](https://www.openstreetmap.org/way/50773435) | building | 562 m² | 40.0 m (height) | 15.5 m | −24.5 m |
| [w50773437](https://www.openstreetmap.org/way/50773437) | building | 390 m² | 40.0 m (height) | 18.0 m | −22.0 m |
| [w50773438](https://www.openstreetmap.org/way/50773438) | building | 354 m² | 40.0 m (height) | 17.0 m | −23.0 m |
| [w50773439](https://www.openstreetmap.org/way/50773439) | building | 400 m² | 40.0 m (height) | 18.5 m | −21.5 m |
| [w50773441](https://www.openstreetmap.org/way/50773441) | building | 493 m² | 40.0 m (height) | 15.0 m | −25.0 m |
| [w50773442](https://www.openstreetmap.org/way/50773442) | building | 659 m² | 40.0 m (height) | 18.0 m | −22.0 m |
| [w50773443](https://www.openstreetmap.org/way/50773443) | building | 392 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w50773444](https://www.openstreetmap.org/way/50773444) | building | 362 m² | 30.0 m (height) | 15.5 m | −14.5 m |
| [w50773445](https://www.openstreetmap.org/way/50773445) | building | 399 m² | 30.0 m (height) | 15.0 m | −15.0 m |
| [w50773446](https://www.openstreetmap.org/way/50773446) | building | 383 m² | 30.0 m (height) | 14.0 m | −16.0 m |
| [w50773448](https://www.openstreetmap.org/way/50773448) | building | 413 m² | 30.0 m (height) | 16.0 m | −14.0 m |
| [w50773450](https://www.openstreetmap.org/way/50773450) | building | 402 m² | 30.0 m (height) | 15.0 m | −15.0 m |
| [w50773451](https://www.openstreetmap.org/way/50773451) | building | 357 m² | 30.0 m (height) | 15.0 m | −15.0 m |
| [w50773452](https://www.openstreetmap.org/way/50773452) | building | 344 m² | 30.0 m (height) | 14.0 m | −16.0 m |
| [w50773453](https://www.openstreetmap.org/way/50773453) | building | 360 m² | 30.0 m (height) | 14.0 m | −16.0 m |
| [w50773454](https://www.openstreetmap.org/way/50773454) | building | 587 m² | 44.7 m (13 floors) | 17.5 m | −27.2 m |
| [w50773455](https://www.openstreetmap.org/way/50773455) | building | 335 m² | 44.7 m (13 floors) | 15.5 m | −29.2 m |
| [w50773456](https://www.openstreetmap.org/way/50773456) | building | 374 m² | 30.0 m (height) | 16.0 m | −14.0 m |
| [w50773457](https://www.openstreetmap.org/way/50773457) | building | 344 m² | 30.0 m (height) | 14.5 m | −15.5 m |
| [w50773458](https://www.openstreetmap.org/way/50773458) | building | 366 m² | 30.0 m (height) | 14.0 m | −16.0 m |
| [w50773459](https://www.openstreetmap.org/way/50773459) | building | 343 m² | 44.7 m (13 floors) | 15.5 m | −29.2 m |
| [w50773461](https://www.openstreetmap.org/way/50773461) | building | 342 m² | 30.0 m (height) | 14.0 m | −16.0 m |
| [w50773462](https://www.openstreetmap.org/way/50773462) | building | 367 m² | 30.0 m (height) | 14.5 m | −15.5 m |
| [w50773463](https://www.openstreetmap.org/way/50773463) | building | 397 m² | 40.0 m (height) | 17.0 m | −23.0 m |
| [w50773464](https://www.openstreetmap.org/way/50773464) | building | 669 m² | 40.0 m (height) | 17.0 m | −23.0 m |
| [w50773466](https://www.openstreetmap.org/way/50773466) | building | 486 m² | 40.0 m (height) | 17.0 m | −23.0 m |
| [w50773468](https://www.openstreetmap.org/way/50773468) | building | 693 m² | 40.0 m (height) | 16.5 m | −23.5 m |
| [w50773469](https://www.openstreetmap.org/way/50773469) | building | 649 m² | 44.7 m (13 floors) | 17.0 m | −27.7 m |
| [w50773470](https://www.openstreetmap.org/way/50773470) | building | 741 m² | 44.7 m (13 floors) | 14.5 m | −30.2 m |
| [w50773471](https://www.openstreetmap.org/way/50773471) | building | 381 m² | 44.7 m (13 floors) | 14.5 m | −30.2 m |
| [w50773472](https://www.openstreetmap.org/way/50773472) | building | 356 m² | 44.7 m (13 floors) | 14.5 m | −30.2 m |
| [w50773473](https://www.openstreetmap.org/way/50773473) | building | 371 m² | 44.7 m (13 floors) | 15.0 m | −29.7 m |
| [w50773475](https://www.openstreetmap.org/way/50773475) | building | 332 m² | 44.7 m (13 floors) | 15.0 m | −29.7 m |
| [w50773476](https://www.openstreetmap.org/way/50773476) | building | 460 m² | 44.7 m (13 floors) | 18.0 m | −26.7 m |
| [w50773477](https://www.openstreetmap.org/way/50773477) | building | 425 m² | 44.7 m (13 floors) | 14.0 m | −30.7 m |
| [w50773478](https://www.openstreetmap.org/way/50773478) | building | 408 m² | 44.7 m (13 floors) | 15.0 m | −29.7 m |
| [w50773479](https://www.openstreetmap.org/way/50773479) | building | 423 m² | 44.7 m (13 floors) | 15.0 m | −29.7 m |
| [w50773480](https://www.openstreetmap.org/way/50773480) | building | 419 m² | 44.7 m (13 floors) | 15.5 m | −29.2 m |
| [w50773481](https://www.openstreetmap.org/way/50773481) | building | 748 m² | 44.7 m (13 floors) | 17.5 m | −27.2 m |
| [w50773482](https://www.openstreetmap.org/way/50773482) | building | 648 m² | 40.0 m (height) | 16.5 m | −23.5 m |
| [w50773483](https://www.openstreetmap.org/way/50773483) | building | 437 m² | 40.0 m (height) | 15.5 m | −24.5 m |
| [w50773484](https://www.openstreetmap.org/way/50773484) | building | 648 m² | 40.0 m (height) | 17.5 m | −22.5 m |
| [w50773485](https://www.openstreetmap.org/way/50773485) | building | 423 m² | 40.0 m (height) | 15.0 m | −25.0 m |
| [w50773486](https://www.openstreetmap.org/way/50773486) | building | 571 m² | 40.0 m (height) | 17.0 m | −23.0 m |
| [w50773487](https://www.openstreetmap.org/way/50773487) | building | 540 m² | 30.0 m (height) | 17.5 m | −12.5 m |
| [w50773488](https://www.openstreetmap.org/way/50773488) | building | 349 m² | 30.0 m (height) | 18.0 m | −12.0 m |
| [w50773489](https://www.openstreetmap.org/way/50773489) | building | 468 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w50773490](https://www.openstreetmap.org/way/50773490) | building | 466 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w50773491](https://www.openstreetmap.org/way/50773491) | building | 330 m² | 30.0 m (height) | 15.0 m | −15.0 m |
| [w50773492](https://www.openstreetmap.org/way/50773492) | building | 686 m² | 40.0 m (height) | 17.0 m | −23.0 m |
| [w50773493](https://www.openstreetmap.org/way/50773493) | building | 682 m² | 4.0 m (height) | 19.0 m | +15.0 m |
| [w50773495](https://www.openstreetmap.org/way/50773495) | building | 500 m² | 35.0 m (height) | 16.5 m | −18.5 m |
| [w50773496](https://www.openstreetmap.org/way/50773496) | building | 417 m² | 35.0 m (height) | 17.0 m | −18.0 m |
| [w50773497](https://www.openstreetmap.org/way/50773497) | building | 346 m² | 35.0 m (height) | 16.0 m | −19.0 m |
| [w50773498](https://www.openstreetmap.org/way/50773498) | building | 699 m² | 35.0 m (height) | 17.0 m | −18.0 m |
| [w50773499](https://www.openstreetmap.org/way/50773499) | building | 545 m² | 35.0 m (height) | 17.0 m | −18.0 m |
| [w51878787](https://www.openstreetmap.org/way/51878787) | building | 1418 m² | 46.0 m (height) | 21.0 m | −25.0 m |
| [w52294851](https://www.openstreetmap.org/way/52294851) | civic | 1143 m² | 34.8 m (10 floors) | 33.0 m | −1.8 m |
| [w73174154](https://www.openstreetmap.org/way/73174154) | historic | 1974 m² | 18.5 m (height) | no building seen |  |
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
| [w200958407](https://www.openstreetmap.org/way/200958407) | building | 742 m² | 44.7 m (13 floors) | 36.0 m | −8.7 m |
| [w200958411](https://www.openstreetmap.org/way/200958411) | building | 309 m² | 34.8 m (10 floors) | 27.0 m | −7.8 m |
| [w200958414](https://www.openstreetmap.org/way/200958414) | building | 213 m² | 18.3 m (5 floors) | 16.0 m | −2.3 m |
| [w200958416](https://www.openstreetmap.org/way/200958416) | building | 552 m² | 34.8 m (10 floors) | 28.5 m | −6.3 m |
| [w200958418](https://www.openstreetmap.org/way/200958418) | building | 628 m² | 31.5 m (9 floors) | 27.0 m | −4.5 m |
| [w200958420](https://www.openstreetmap.org/way/200958420) | building | 243 m² | 15.0 m (4 floors) | 12.0 m | −3.0 m |
| [w200958421](https://www.openstreetmap.org/way/200958421) | building | 568 m² | 34.8 m (10 floors) | 31.0 m | −3.8 m |
| [w200958422](https://www.openstreetmap.org/way/200958422) | building | 269 m² | 18.3 m (5 floors) | 10.0 m | −8.3 m |
| [w219797724](https://www.openstreetmap.org/way/219797724) | historic | 2119 m² | 30.0 m (height) | no building seen |  |
| [w219797726](https://www.openstreetmap.org/way/219797726) | historic | 2171 m² | 29.6 m (height) | no building seen |  |
| [w241108721](https://www.openstreetmap.org/way/241108721) | building | 1003 m² | 24.9 m (7 floors) | 22.5 m | −2.4 m |
| [w241108722](https://www.openstreetmap.org/way/241108722) | building | 821 m² | 24.9 m (7 floors) | 24.0 m | −0.9 m |
| [w252138868](https://www.openstreetmap.org/way/252138868) | building | 1192 m² | 34.8 m (10 floors) | 27.5 m | −7.3 m |
| [w316431909](https://www.openstreetmap.org/way/316431909) | building | 285 m² | 8.4 m (2 floors) | 10.0 m | +1.6 m |
| [w316431910](https://www.openstreetmap.org/way/316431910) | building | 285 m² | 8.4 m (2 floors) | 9.5 m | +1.1 m |
| [w316431913](https://www.openstreetmap.org/way/316431913) | building | 142 m² | 8.4 m (2 floors) | 6.5 m | −1.9 m |
| [w316431914](https://www.openstreetmap.org/way/316431914) | building | 285 m² | 8.4 m (2 floors) | 7.0 m | −1.4 m |
| [w316431915](https://www.openstreetmap.org/way/316431915) | building | 217 m² | 8.4 m (2 floors) | 8.5 m | +0.1 m |
| [w316431918](https://www.openstreetmap.org/way/316431918) | building | 285 m² | 8.4 m (2 floors) | 7.5 m | −0.9 m |
| [w316676450](https://www.openstreetmap.org/way/316676450) | building | 438 m² | 18.3 m (5 floors) | 15.0 m | −3.3 m |
| [w316677104](https://www.openstreetmap.org/way/316677104) | building | 1471 m² | 5.1 m (1 floors) | 4.0 m | −1.1 m |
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
| [w337645010](https://www.openstreetmap.org/way/337645010) | building | 611 m² | 45.0 m (height) | 35.0 m | −10.0 m |
| [w337645672](https://www.openstreetmap.org/way/337645672) | building | 393 m² | 36.0 m (height) | 28.5 m | −7.5 m |
| [w372251921](https://www.openstreetmap.org/way/372251921) | building | 289 m² | 5.1 m (1 floors) | 5.5 m | +0.4 m |
| [w376228848](https://www.openstreetmap.org/way/376228848) | building | 1595 m² | 74.4 m (22 floors) | 67.0 m | −7.4 m |
| [w377856786](https://www.openstreetmap.org/way/377856786) | building | 556 m² | 45.0 m (height) | 40.0 m | −5.0 m |
| [w377856787](https://www.openstreetmap.org/way/377856787) | building | 497 m² | 27.0 m (height) | 18.5 m | −8.5 m |
| [w378432203](https://www.openstreetmap.org/way/378432203) | building | 744 m² | 21.6 m (6 floors) | 39.5 m | +17.9 m |
| [w379868124](https://www.openstreetmap.org/way/379868124) | historic | 76 m² | 8.4 m (2 floors) | 11.0 m | +2.6 m |
| [w448990109](https://www.openstreetmap.org/way/448990109) | building | 273 m² | 15.0 m (4 floors) | 14.0 m | −1.0 m |
| [w448990112](https://www.openstreetmap.org/way/448990112) | building | 271 m² | 11.7 m (3 floors) | 15.0 m | +3.3 m |
| [w448990124](https://www.openstreetmap.org/way/448990124) | building | 294 m² | 11.7 m (3 floors) | 15.5 m | +3.8 m |
| [w448990125](https://www.openstreetmap.org/way/448990125) | building | 301 m² | 18.3 m (5 floors) | 16.5 m | −1.8 m |
| [w451330335](https://www.openstreetmap.org/way/451330335) | civic | 1342 m² | 21.6 m (6 floors) | 18.0 m | −3.6 m |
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
| [w521668618](https://www.openstreetmap.org/way/521668618) | building | 407 m² | 21.6 m (6 floors) | 15.5 m | −6.1 m |
| [w521668864](https://www.openstreetmap.org/way/521668864) | building | 167 m² | 11.7 m (3 floors) | 9.5 m | −2.2 m |
| [w648898546](https://www.openstreetmap.org/way/648898546) | building | 529 m² | 21.6 m (6 floors) | 22.5 m | +0.9 m |
| [w650028349](https://www.openstreetmap.org/way/650028349) | building | 398 m² | 41.4 m (12 floors) | 31.0 m | −10.4 m |
| [w683550275](https://www.openstreetmap.org/way/683550275) | building | 3390 m² | 8.0 m (height) | 11.0 m | +3.0 m |
| [w683550276](https://www.openstreetmap.org/way/683550276) | building | 2047 m² | 26.5 m (height) | 31.0 m | +4.5 m |
| [w683550279](https://www.openstreetmap.org/way/683550279) | building | 588 m² | 13.0 m (height) | 14.5 m | +1.5 m |
| [w683550280](https://www.openstreetmap.org/way/683550280) | building | 572 m² | 13.0 m (height) | 16.5 m | +3.5 m |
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
| [w884561418](https://www.openstreetmap.org/way/884561418) | building | 1885 m² | 18.3 m (5 floors) | 27.0 m | +8.7 m |
| [w888731965](https://www.openstreetmap.org/way/888731965) | building | 858 m² | 41.4 m (12 floors) | 18.0 m | −23.4 m |
| [w902006995](https://www.openstreetmap.org/way/902006995) | building | 270 m² | 4.0 m (height) | 11.0 m | +7.0 m |
| [w902009053](https://www.openstreetmap.org/way/902009053) | building | 794 m² | 15.0 m (height) | 13.5 m | −1.5 m |
| [w906925189](https://www.openstreetmap.org/way/906925189) | building | 75 m² | 5.1 m (1 floors) | 4.0 m | −1.1 m |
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
| [w989246908](https://www.openstreetmap.org/way/989246908) | building | 360 m² | 18.0 m (height) | 18.5 m | +0.5 m |
| [w989247834](https://www.openstreetmap.org/way/989247834) | building | 450 m² | 36.0 m (height) | 32.0 m | −4.0 m |
| [w989247835](https://www.openstreetmap.org/way/989247835) | building | 445 m² | 36.0 m (height) | 38.5 m | +2.5 m |
| [w989247836](https://www.openstreetmap.org/way/989247836) | building | 498 m² | 30.0 m (height) | 21.5 m | −8.5 m |
| [w989250265](https://www.openstreetmap.org/way/989250265) | building | 389 m² | 21.0 m (height) | 19.0 m | −2.0 m |
| [w989250644](https://www.openstreetmap.org/way/989250644) | civic | 389 m² | 9.0 m (height) | 9.5 m | +0.5 m |
| [w989253580](https://www.openstreetmap.org/way/989253580) | building | 1020 m² | 54.0 m (height) | 65.0 m | +11.0 m |
| [w989253581](https://www.openstreetmap.org/way/989253581) | building | 1131 m² | 72.0 m (height) | 80.0 m | +8.0 m |
| [w989253992](https://www.openstreetmap.org/way/989253992) | building | 409 m² | 15.0 m (height) | 18.5 m | +3.5 m |
| [w989253993](https://www.openstreetmap.org/way/989253993) | building | 522 m² | 9.0 m (height) | 12.5 m | +3.5 m |
| [w989253994](https://www.openstreetmap.org/way/989253994) | building | 614 m² | 21.0 m (height) | 18.0 m | −3.0 m |
| [w989253995](https://www.openstreetmap.org/way/989253995) | building | 660 m² | 36.0 m (height) | 36.0 m | 0.0 m |
| [w990086562](https://www.openstreetmap.org/way/990086562) | building | 308 m² | 18.0 m (height) | 16.5 m | −1.5 m |
| [w990086563](https://www.openstreetmap.org/way/990086563) | building | 497 m² | 15.0 m (height) | 15.5 m | +0.5 m |
| [w990095429](https://www.openstreetmap.org/way/990095429) | building | 484 m² | 18.0 m (height) | 17.5 m | −0.5 m |
| [w990485871](https://www.openstreetmap.org/way/990485871) | building | 288 m² | 18.0 m (height) | 16.5 m | −1.5 m |
| [w990485872](https://www.openstreetmap.org/way/990485872) | building | 251 m² | 9.0 m (height) | 9.5 m | +0.5 m |
| [w990485873](https://www.openstreetmap.org/way/990485873) | building | 522 m² | 30.0 m (height) | 24.0 m | −6.0 m |
| [w990485874](https://www.openstreetmap.org/way/990485874) | building | 356 m² | 24.0 m (height) | 24.5 m | +0.5 m |
| [w990533620](https://www.openstreetmap.org/way/990533620) | building | 193 m² | 6.0 m (height) | 7.5 m | +1.5 m |
| [w990533621](https://www.openstreetmap.org/way/990533621) | building | 394 m² | 6.0 m (height) | 8.5 m | +2.5 m |
| [w990533622](https://www.openstreetmap.org/way/990533622) | building | 319 m² | 15.0 m (height) | 14.0 m | −1.0 m |
| [w990533623](https://www.openstreetmap.org/way/990533623) | building | 237 m² | 18.0 m (height) | 17.0 m | −1.0 m |
| [w990533624](https://www.openstreetmap.org/way/990533624) | building | 446 m² | 42.0 m (height) | 39.5 m | −2.5 m |
| [w990533625](https://www.openstreetmap.org/way/990533625) | building | 321 m² | 18.0 m (height) | 17.0 m | −1.0 m |
| [w990533626](https://www.openstreetmap.org/way/990533626) | building | 312 m² | 18.0 m (height) | 17.0 m | −1.0 m |
| [w990533627](https://www.openstreetmap.org/way/990533627) | building | 347 m² | 21.0 m (height) | 14.0 m | −7.0 m |
| [w990533628](https://www.openstreetmap.org/way/990533628) | building | 419 m² | 15.0 m (height) | 13.0 m | −2.0 m |
| [w990533629](https://www.openstreetmap.org/way/990533629) | building | 437 m² | 30.0 m (height) | 22.0 m | −8.0 m |
| [w990533630](https://www.openstreetmap.org/way/990533630) | building | 394 m² | 18.0 m (height) | 17.0 m | −1.0 m |
| [w990533631](https://www.openstreetmap.org/way/990533631) | building | 387 m² | 18.0 m (height) | 16.0 m | −2.0 m |
| [w990533632](https://www.openstreetmap.org/way/990533632) | building | 320 m² | 18.0 m (height) | 16.5 m | −1.5 m |
| [w990533633](https://www.openstreetmap.org/way/990533633) | building | 480 m² | 15.0 m (height) | 14.5 m | −0.5 m |
| [w990533634](https://www.openstreetmap.org/way/990533634) | building | 475 m² | 18.0 m (height) | 13.5 m | −4.5 m |
| [w990533635](https://www.openstreetmap.org/way/990533635) | building | 354 m² | 18.0 m (height) | 18.0 m | 0.0 m |
| [w990533636](https://www.openstreetmap.org/way/990533636) | building | 360 m² | 30.0 m (height) | 27.0 m | −3.0 m |
| [w990533637](https://www.openstreetmap.org/way/990533637) | building | 322 m² | 18.0 m (height) | 16.5 m | −1.5 m |
| [w990533638](https://www.openstreetmap.org/way/990533638) | building | 591 m² | 36.0 m (height) | 29.0 m | −7.0 m |
| [w990533639](https://www.openstreetmap.org/way/990533639) | building | 420 m² | 36.0 m (height) | 24.5 m | −11.5 m |
| [w990533640](https://www.openstreetmap.org/way/990533640) | building | 357 m² | 15.0 m (height) | 18.5 m | +3.5 m |
| [w990533641](https://www.openstreetmap.org/way/990533641) | building | 577 m² | 24.0 m (height) | 22.0 m | −2.0 m |
| [w990533642](https://www.openstreetmap.org/way/990533642) | building | 607 m² | 36.0 m (height) | 25.5 m | −10.5 m |
| [w990533643](https://www.openstreetmap.org/way/990533643) | building | 378 m² | 36.0 m (height) | 35.0 m | −1.0 m |
| [w990578898](https://www.openstreetmap.org/way/990578898) | tower | 1890 m² | 24.0 m (height) | 28.5 m | +4.5 m |
| [w990578899](https://www.openstreetmap.org/way/990578899) | building | 696 m² | 18.0 m (height) | 28.0 m | +10.0 m |
| [w990578900](https://www.openstreetmap.org/way/990578900) | building | 703 m² | 9.0 m (height) | 22.0 m | +13.0 m |
| [w990578902](https://www.openstreetmap.org/way/990578902) | building | 779 m² | 21.0 m (height) | 33.0 m | +12.0 m |
| [w990578903](https://www.openstreetmap.org/way/990578903) | building | 1317 m² | 6.0 m (height) | 6.5 m | +0.5 m |
| [w990578904](https://www.openstreetmap.org/way/990578904) | building | 894 m² | 24.0 m (height) | 28.0 m | +4.0 m |
| [w990578905](https://www.openstreetmap.org/way/990578905) | building | 1700 m² | 21.0 m (height) | 30.5 m | +9.5 m |
| [w990602781](https://www.openstreetmap.org/way/990602781) | building | 1018 m² | 45.0 m (height) | 51.5 m | +6.5 m |
| [w990937502](https://www.openstreetmap.org/way/990937502) | building | 284 m² | 9.0 m (height) | 10.5 m | +1.5 m |
| [w990937503](https://www.openstreetmap.org/way/990937503) | building | 298 m² | 15.0 m (height) | 13.0 m | −2.0 m |
| [w990937504](https://www.openstreetmap.org/way/990937504) | building | 291 m² | 15.0 m (height) | 12.5 m | −2.5 m |
| [w990937505](https://www.openstreetmap.org/way/990937505) | building | 280 m² | 21.0 m (height) | 17.5 m | −3.5 m |
| [w990937506](https://www.openstreetmap.org/way/990937506) | building | 363 m² | 30.0 m (height) | 27.0 m | −3.0 m |
| [w990937507](https://www.openstreetmap.org/way/990937507) | building | 275 m² | 6.0 m (height) | 8.5 m | +2.5 m |
| [w990937508](https://www.openstreetmap.org/way/990937508) | building | 262 m² | 12.0 m (height) | 10.5 m | −1.5 m |
| [w990937509](https://www.openstreetmap.org/way/990937509) | building | 309 m² | 21.0 m (height) | 19.5 m | −1.5 m |
| [w990937510](https://www.openstreetmap.org/way/990937510) | building | 289 m² | 12.0 m (height) | 10.5 m | −1.5 m |
| [w990937512](https://www.openstreetmap.org/way/990937512) | building | 418 m² | 30.0 m (height) | 27.5 m | −2.5 m |
| [w990937513](https://www.openstreetmap.org/way/990937513) | building | 347 m² | 36.0 m (height) | 29.0 m | −7.0 m |
| [w990937514](https://www.openstreetmap.org/way/990937514) | building | 300 m² | 18.0 m (height) | 20.5 m | +2.5 m |
| [w990937515](https://www.openstreetmap.org/way/990937515) | building | 307 m² | 21.0 m (height) | 21.5 m | +0.5 m |
| [w990937516](https://www.openstreetmap.org/way/990937516) | building | 336 m² | 18.0 m (height) | 17.0 m | −1.0 m |
| [w990937517](https://www.openstreetmap.org/way/990937517) | building | 333 m² | 12.0 m (height) | 9.0 m | −3.0 m |
| [w990937518](https://www.openstreetmap.org/way/990937518) | building | 532 m² | 27.0 m (height) | 26.0 m | −1.0 m |
| [w990937519](https://www.openstreetmap.org/way/990937519) | building | 415 m² | 18.0 m (height) | 19.5 m | +1.5 m |
| [w990937520](https://www.openstreetmap.org/way/990937520) | building | 616 m² | 30.0 m (height) | 26.5 m | −3.5 m |
| [w990937521](https://www.openstreetmap.org/way/990937521) | building | 431 m² | 52.0 m (height) | 48.0 m | −4.0 m |
| [w991340846](https://www.openstreetmap.org/way/991340846) | building | 462 m² | 36.0 m (height) | 35.0 m | −1.0 m |
| [w991340847](https://www.openstreetmap.org/way/991340847) | building | 465 m² | 36.0 m (height) | 37.5 m | +1.5 m |
| [w991340848](https://www.openstreetmap.org/way/991340848) | building | 329 m² | 42.0 m (height) | 46.0 m | +4.0 m |
| [w991340849](https://www.openstreetmap.org/way/991340849) | building | 316 m² | 18.0 m (height) | 26.0 m | +8.0 m |
| [w991340851](https://www.openstreetmap.org/way/991340851) | building | 254 m² | 15.0 m (height) | 17.0 m | +2.0 m |
| [w991340852](https://www.openstreetmap.org/way/991340852) | building | 326 m² | 18.0 m (height) | 19.0 m | +1.0 m |
| [w991340853](https://www.openstreetmap.org/way/991340853) | building | 481 m² | 51.0 m (height) | 42.5 m | −8.5 m |
| [w991340854](https://www.openstreetmap.org/way/991340854) | building | 465 m² | 18.0 m (height) | 17.0 m | −1.0 m |
| [w991340855](https://www.openstreetmap.org/way/991340855) | building | 443 m² | 30.0 m (height) | 25.0 m | −5.0 m |
| [w991340856](https://www.openstreetmap.org/way/991340856) | building | 537 m² | 36.0 m (height) | 39.5 m | +3.5 m |
| [w991340857](https://www.openstreetmap.org/way/991340857) | building | 254 m² | 18.0 m (height) | 20.0 m | +2.0 m |
| [w991340858](https://www.openstreetmap.org/way/991340858) | building | 274 m² | 18.0 m (height) | 16.5 m | −1.5 m |
| [w991340859](https://www.openstreetmap.org/way/991340859) | building | 400 m² | 36.0 m (height) | 33.5 m | −2.5 m |
| [w991340860](https://www.openstreetmap.org/way/991340860) | building | 630 m² | 33.0 m (height) | 28.0 m | −5.0 m |
| [w991340861](https://www.openstreetmap.org/way/991340861) | building | 462 m² | 30.0 m (height) | 30.0 m | 0.0 m |
| [w991340862](https://www.openstreetmap.org/way/991340862) | building | 427 m² | 30.0 m (height) | 25.5 m | −4.5 m |
| [w991340864](https://www.openstreetmap.org/way/991340864) | building | 381 m² | 24.0 m (height) | 23.5 m | −0.5 m |
| [w991340865](https://www.openstreetmap.org/way/991340865) | building | 222 m² | 30.0 m (height) | 28.0 m | −2.0 m |
| [w991340867](https://www.openstreetmap.org/way/991340867) | building | 401 m² | 36.0 m (height) | 31.0 m | −5.0 m |
| [w991340868](https://www.openstreetmap.org/way/991340868) | building | 477 m² | 33.0 m (height) | 31.0 m | −2.0 m |
| [w991340869](https://www.openstreetmap.org/way/991340869) | building | 498 m² | 33.0 m (height) | 29.0 m | −4.0 m |
| [w991340870](https://www.openstreetmap.org/way/991340870) | building | 507 m² | 30.0 m (height) | 27.0 m | −3.0 m |
| [w991340871](https://www.openstreetmap.org/way/991340871) | building | 453 m² | 30.0 m (height) | 27.0 m | −3.0 m |
| [w991340872](https://www.openstreetmap.org/way/991340872) | building | 357 m² | 36.0 m (height) | 28.5 m | −7.5 m |
| [w991340873](https://www.openstreetmap.org/way/991340873) | building | 323 m² | 36.0 m (height) | 27.0 m | −9.0 m |
| [w991340874](https://www.openstreetmap.org/way/991340874) | building | 577 m² | 18.0 m (height) | 19.5 m | +1.5 m |
| [w991340875](https://www.openstreetmap.org/way/991340875) | building | 310 m² | 33.0 m (height) | no building seen |  |
| [w991340876](https://www.openstreetmap.org/way/991340876) | building | 436 m² | 36.0 m (height) | 27.5 m | −8.5 m |
| [w991443255](https://www.openstreetmap.org/way/991443255) | building | 1285 m² | 33.0 m (height) | 33.5 m | +0.5 m |
| [w991443256](https://www.openstreetmap.org/way/991443256) | building | 587 m² | 18.0 m (height) | 23.0 m | +5.0 m |
| [w991443257](https://www.openstreetmap.org/way/991443257) | building | 391 m² | 21.0 m (height) | 17.0 m | −4.0 m |
| [w991443258](https://www.openstreetmap.org/way/991443258) | building | 855 m² | 42.0 m (height) | 38.0 m | −4.0 m |
| [w991443259](https://www.openstreetmap.org/way/991443259) | building | 529 m² | 30.0 m (height) | 26.0 m | −4.0 m |
| [w991443261](https://www.openstreetmap.org/way/991443261) | building | 891 m² | 15.0 m (height) | 18.0 m | +3.0 m |
| [w991443262](https://www.openstreetmap.org/way/991443262) | building | 690 m² | 15.0 m (height) | 15.0 m | 0.0 m |
| [w991443263](https://www.openstreetmap.org/way/991443263) | building | 571 m² | 15.0 m (height) | 28.0 m | +13.0 m |
| [w991443264](https://www.openstreetmap.org/way/991443264) | building | 506 m² | 27.0 m (height) | 28.5 m | +1.5 m |
| [w991443265](https://www.openstreetmap.org/way/991443265) | building | 637 m² | 30.0 m (height) | 27.0 m | −3.0 m |
| [w991443266](https://www.openstreetmap.org/way/991443266) | building | 494 m² | 36.0 m (height) | 33.0 m | −3.0 m |
| [w991443267](https://www.openstreetmap.org/way/991443267) | building | 446 m² | 21.0 m (height) | 21.5 m | +0.5 m |
| [w991443268](https://www.openstreetmap.org/way/991443268) | building | 442 m² | 24.0 m (height) | 19.0 m | −5.0 m |
| [w991443269](https://www.openstreetmap.org/way/991443269) | building | 383 m² | 9.0 m (height) | 12.0 m | +3.0 m |
| [w991483272](https://www.openstreetmap.org/way/991483272) | civic | 311 m² | 6.0 m (height) | 8.5 m | +2.5 m |
| [w991483273](https://www.openstreetmap.org/way/991483273) | civic | 415 m² | 15.0 m (height) | 13.5 m | −1.5 m |
| [w991483274](https://www.openstreetmap.org/way/991483274) | civic | 202 m² | 15.0 m (height) | 16.5 m | +1.5 m |
| [w991483275](https://www.openstreetmap.org/way/991483275) | civic | 301 m² | 15.0 m (height) | 12.0 m | −3.0 m |
| [w991483276](https://www.openstreetmap.org/way/991483276) | civic | 161 m² | 6.0 m (height) | 5.0 m | −1.0 m |
| [w991483277](https://www.openstreetmap.org/way/991483277) | civic | 79 m² | 3.0 m (height) | no building seen |  |
| [w991483278](https://www.openstreetmap.org/way/991483278) | civic | 246 m² | 3.0 m (height) | 3.0 m | 0.0 m |
| [w991483279](https://www.openstreetmap.org/way/991483279) | civic | 394 m² | 15.0 m (height) | 16.5 m | +1.5 m |
| [w995329868](https://www.openstreetmap.org/way/995329868) | building | 917 m² | 13.2 m (height) | 15.0 m | +1.8 m |
| [w995334873](https://www.openstreetmap.org/way/995334873) | building | 328 m² | 8.0 m (height) | 9.0 m | +1.0 m |
| [w995338170](https://www.openstreetmap.org/way/995338170) | building | 903 m² | 12.2 m (height) | 16.5 m | +4.3 m |
| [w995338171](https://www.openstreetmap.org/way/995338171) | building | 521 m² | 16.1 m (height) | 14.5 m | −1.6 m |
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
| [w1019486861](https://www.openstreetmap.org/way/1019486861) | building | 710 m² | 40.0 m (height) | 16.0 m | −24.0 m |
| [w1019487382](https://www.openstreetmap.org/way/1019487382) | building | 465 m² | 40.0 m (height) | 35.0 m | −5.0 m |
| [w1051176289](https://www.openstreetmap.org/way/1051176289) | building | 455 m² | 8.4 m (2 floors) | 8.0 m | −0.4 m |
| [w1065526622](https://www.openstreetmap.org/way/1065526622) | building | 570 m² | 36.0 m (height) | 35.0 m | −1.0 m |
| [w1065526623](https://www.openstreetmap.org/way/1065526623) | building | 524 m² | 48.0 m (height) | 48.5 m | +0.5 m |
| [w1084672054](https://www.openstreetmap.org/way/1084672054) | building | 3267 m² | 30.0 m (height) | 13.5 m | −16.5 m |
| [w1084710430](https://www.openstreetmap.org/way/1084710430) | building | 894 m² | 40.0 m (height) | 34.0 m | −6.0 m |
| [w1084710431](https://www.openstreetmap.org/way/1084710431) | building | 810 m² | 40.0 m (height) | 36.5 m | −3.5 m |
| [w1084710432](https://www.openstreetmap.org/way/1084710432) | building | 1089 m² | 40.0 m (height) | 35.5 m | −4.5 m |
| [w1084711674](https://www.openstreetmap.org/way/1084711674) | building | 942 m² | 40.0 m (height) | 35.5 m | −4.5 m |
| [w1084711675](https://www.openstreetmap.org/way/1084711675) | building | 894 m² | 40.0 m (height) | 38.0 m | −2.0 m |
| [w1084711680](https://www.openstreetmap.org/way/1084711680) | building | 156 m² | 5.1 m (1 floors) | 5.0 m | −0.1 m |
| [w1084711681](https://www.openstreetmap.org/way/1084711681) | building | 1340 m² | 45.0 m (height) | 38.0 m | −7.0 m |
| [w1084711682](https://www.openstreetmap.org/way/1084711682) | building | 765 m² | 40.0 m (height) | 27.5 m | −12.5 m |
| [w1084711683](https://www.openstreetmap.org/way/1084711683) | building | 999 m² | 40.0 m (height) | 37.0 m | −3.0 m |
| [w1084711684](https://www.openstreetmap.org/way/1084711684) | building | 1200 m² | 40.0 m (height) | 41.0 m | +1.0 m |
| [w1084711687](https://www.openstreetmap.org/way/1084711687) | building | 684 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w1084711688](https://www.openstreetmap.org/way/1084711688) | building | 671 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w1084711776](https://www.openstreetmap.org/way/1084711776) | building | 1872 m² | 25.0 m (height) | 13.5 m | −11.5 m |
| [w1084731229](https://www.openstreetmap.org/way/1084731229) | building | 377 m² | 5.1 m (1 floors) | 4.5 m | −0.6 m |
| [w1084734495](https://www.openstreetmap.org/way/1084734495) | building | 208 m² | 5.1 m (1 floors) | 4.5 m | −0.6 m |
| [w1085047064](https://www.openstreetmap.org/way/1085047064) | building | 783 m² | 40.0 m (height) | 34.0 m | −6.0 m |
| [w1085047065](https://www.openstreetmap.org/way/1085047065) | building | 609 m² | 40.0 m (height) | 36.0 m | −4.0 m |
| [w1085047066](https://www.openstreetmap.org/way/1085047066) | building | 728 m² | 40.0 m (height) | 35.0 m | −5.0 m |
| [w1085047067](https://www.openstreetmap.org/way/1085047067) | building | 738 m² | 40.0 m (height) | 30.5 m | −9.5 m |
| [w1085047068](https://www.openstreetmap.org/way/1085047068) | building | 605 m² | 40.0 m (height) | 30.0 m | −10.0 m |
| [w1085047069](https://www.openstreetmap.org/way/1085047069) | building | 604 m² | 40.0 m (height) | 29.0 m | −11.0 m |
| [w1085047070](https://www.openstreetmap.org/way/1085047070) | building | 604 m² | 40.0 m (height) | 29.5 m | −10.5 m |
| [w1085047071](https://www.openstreetmap.org/way/1085047071) | building | 604 m² | 40.0 m (height) | 30.5 m | −9.5 m |
| [w1085047072](https://www.openstreetmap.org/way/1085047072) | building | 663 m² | 40.0 m (height) | 37.5 m | −2.5 m |
| [w1085047073](https://www.openstreetmap.org/way/1085047073) | building | 524 m² | 40.0 m (height) | 35.5 m | −4.5 m |
| [w1085047074](https://www.openstreetmap.org/way/1085047074) | building | 562 m² | 40.0 m (height) | 36.5 m | −3.5 m |
| [w1085047075](https://www.openstreetmap.org/way/1085047075) | building | 514 m² | 40.0 m (height) | 37.0 m | −3.0 m |
| [w1085047977](https://www.openstreetmap.org/way/1085047977) | building | 543 m² | 5.1 m (1 floors) | 9.5 m | +4.4 m |
| [w1085047978](https://www.openstreetmap.org/way/1085047978) | building | 450 m² | 40.0 m (height) | 16.5 m | −23.5 m |
| [w1085049808](https://www.openstreetmap.org/way/1085049808) | building | 525 m² | 40.0 m (height) | 19.0 m | −21.0 m |
| [w1085049809](https://www.openstreetmap.org/way/1085049809) | building | 525 m² | 40.0 m (height) | 19.0 m | −21.0 m |
| [w1085049811](https://www.openstreetmap.org/way/1085049811) | building | 610 m² | 40.0 m (height) | 15.0 m | −25.0 m |
| [w1085050236](https://www.openstreetmap.org/way/1085050236) | building | 343 m² | 40.0 m (height) | 14.5 m | −25.5 m |
| [w1085050237](https://www.openstreetmap.org/way/1085050237) | building | 140 m² | 5.1 m (1 floors) | 5.0 m | −0.1 m |
| [w1085050755](https://www.openstreetmap.org/way/1085050755) | building | 520 m² | 40.0 m (height) | 16.5 m | −23.5 m |
| [w1085051889](https://www.openstreetmap.org/way/1085051889) | building | 562 m² | 40.0 m (height) | 15.5 m | −24.5 m |
| [w1085053041](https://www.openstreetmap.org/way/1085053041) | civic | 1303 m² | 20.0 m (height) | 12.5 m | −7.5 m |
| [w1085053042](https://www.openstreetmap.org/way/1085053042) | civic | 1133 m² | 20.0 m (height) | 15.5 m | −4.5 m |
| [w1085053043](https://www.openstreetmap.org/way/1085053043) | building | 290 m² | 10.0 m (height) | no building seen |  |
| [w1085053830](https://www.openstreetmap.org/way/1085053830) | civic | 1112 m² | 20.0 m (height) | 14.0 m | −6.0 m |
| [w1085059794](https://www.openstreetmap.org/way/1085059794) | building | 557 m² | 10.0 m (height) | 7.0 m | −3.0 m |
| [w1085059795](https://www.openstreetmap.org/way/1085059795) | building | 333 m² | 35.0 m (height) | 11.5 m | −23.5 m |
| [w1085068630](https://www.openstreetmap.org/way/1085068630) | building | 568 m² | 40.0 m (height) | 35.5 m | −4.5 m |
| [w1085068631](https://www.openstreetmap.org/way/1085068631) | building | 568 m² | 40.0 m (height) | 34.0 m | −6.0 m |
| [w1085068632](https://www.openstreetmap.org/way/1085068632) | building | 568 m² | 40.0 m (height) | 34.0 m | −6.0 m |
| [w1085068633](https://www.openstreetmap.org/way/1085068633) | building | 793 m² | 40.0 m (height) | 27.0 m | −13.0 m |
| [w1085068634](https://www.openstreetmap.org/way/1085068634) | building | 737 m² | 40.0 m (height) | 37.5 m | −2.5 m |
| [w1085068635](https://www.openstreetmap.org/way/1085068635) | building | 577 m² | 40.0 m (height) | 35.5 m | −4.5 m |
| [w1085070280](https://www.openstreetmap.org/way/1085070280) | building | 725 m² | 40.0 m (height) | 31.0 m | −9.0 m |
| [w1085070281](https://www.openstreetmap.org/way/1085070281) | building | 512 m² | 40.0 m (height) | 37.5 m | −2.5 m |
| [w1085070282](https://www.openstreetmap.org/way/1085070282) | building | 512 m² | 40.0 m (height) | 35.5 m | −4.5 m |
| [w1085070283](https://www.openstreetmap.org/way/1085070283) | building | 794 m² | 40.0 m (height) | 37.5 m | −2.5 m |
| [w1085070284](https://www.openstreetmap.org/way/1085070284) | building | 829 m² | 30.0 m (height) | 31.0 m | +1.0 m |
| [w1085070285](https://www.openstreetmap.org/way/1085070285) | building | 392 m² | 30.0 m (height) | 28.5 m | −1.5 m |
| [w1085070286](https://www.openstreetmap.org/way/1085070286) | building | 396 m² | 30.0 m (height) | 28.5 m | −1.5 m |
| [w1085070287](https://www.openstreetmap.org/way/1085070287) | building | 773 m² | 30.0 m (height) | 25.5 m | −4.5 m |
| [w1085072008](https://www.openstreetmap.org/way/1085072008) | building | 811 m² | 40.0 m (height) | 30.0 m | −10.0 m |
| [w1085072009](https://www.openstreetmap.org/way/1085072009) | building | 378 m² | 40.0 m (height) | 30.0 m | −10.0 m |
| [w1085072010](https://www.openstreetmap.org/way/1085072010) | building | 374 m² | 40.0 m (height) | 27.5 m | −12.5 m |
| [w1085072011](https://www.openstreetmap.org/way/1085072011) | building | 655 m² | 40.0 m (height) | 32.0 m | −8.0 m |
| [w1085072012](https://www.openstreetmap.org/way/1085072012) | building | 442 m² | 40.0 m (height) | 30.0 m | −10.0 m |
| [w1085072013](https://www.openstreetmap.org/way/1085072013) | building | 787 m² | 40.0 m (height) | 35.5 m | −4.5 m |
| [w1085075481](https://www.openstreetmap.org/way/1085075481) | building | 562 m² | 40.0 m (height) | 34.5 m | −5.5 m |
| [w1085075482](https://www.openstreetmap.org/way/1085075482) | building | 465 m² | 40.0 m (height) | 36.0 m | −4.0 m |
| [w1085075483](https://www.openstreetmap.org/way/1085075483) | building | 505 m² | 40.0 m (height) | 43.5 m | +3.5 m |
| [w1085075484](https://www.openstreetmap.org/way/1085075484) | building | 561 m² | 40.0 m (height) | 42.0 m | +2.0 m |
| [w1085077250](https://www.openstreetmap.org/way/1085077250) | worship | 758 m² | 30.0 m (height) | 13.5 m | −16.5 m |
| [w1085077254](https://www.openstreetmap.org/way/1085077254) | building | 627 m² | 18.3 m (5 floors) | 16.5 m | −1.8 m |
| [w1085077260](https://www.openstreetmap.org/way/1085077260) | building | 626 m² | 40.0 m (height) | 32.5 m | −7.5 m |
| [w1085077261](https://www.openstreetmap.org/way/1085077261) | building | 626 m² | 40.0 m (height) | 33.5 m | −6.5 m |
| [w1085077262](https://www.openstreetmap.org/way/1085077262) | building | 626 m² | 40.0 m (height) | 28.5 m | −11.5 m |
| [w1085077263](https://www.openstreetmap.org/way/1085077263) | building | 625 m² | 40.0 m (height) | 28.5 m | −11.5 m |
| [w1085077264](https://www.openstreetmap.org/way/1085077264) | building | 626 m² | 40.0 m (height) | 31.0 m | −9.0 m |
| [w1085077265](https://www.openstreetmap.org/way/1085077265) | building | 626 m² | 40.0 m (height) | 31.0 m | −9.0 m |
| [w1085078602](https://www.openstreetmap.org/way/1085078602) | building | 727 m² | 40.0 m (height) | 34.0 m | −6.0 m |
| [w1085078603](https://www.openstreetmap.org/way/1085078603) | building | 688 m² | 40.0 m (height) | 32.0 m | −8.0 m |
| [w1085078604](https://www.openstreetmap.org/way/1085078604) | building | 630 m² | 40.0 m (height) | 31.5 m | −8.5 m |
| [w1085078605](https://www.openstreetmap.org/way/1085078605) | building | 870 m² | 40.0 m (height) | 40.0 m | 0.0 m |
| [w1085078606](https://www.openstreetmap.org/way/1085078606) | building | 641 m² | 40.0 m (height) | 33.5 m | −6.5 m |
| [w1085078607](https://www.openstreetmap.org/way/1085078607) | building | 849 m² | 40.0 m (height) | 35.0 m | −5.0 m |
| [w1085081129](https://www.openstreetmap.org/way/1085081129) | building | 629 m² | 5.1 m (1 floors) | 5.0 m | −0.1 m |
| [w1085081130](https://www.openstreetmap.org/way/1085081130) | building | 468 m² | 5.1 m (1 floors) | 4.0 m | −1.1 m |
| [w1085081131](https://www.openstreetmap.org/way/1085081131) | building | 239 m² | 5.1 m (1 floors) | 5.5 m | +0.4 m |
| [w1085090301](https://www.openstreetmap.org/way/1085090301) | building | 1321 m² | 40.0 m (height) | 36.5 m | −3.5 m |
| [w1085090302](https://www.openstreetmap.org/way/1085090302) | building | 942 m² | 40.0 m (height) | 26.0 m | −14.0 m |
| [w1085090303](https://www.openstreetmap.org/way/1085090303) | building | 631 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w1085090304](https://www.openstreetmap.org/way/1085090304) | building | 545 m² | 30.0 m (height) | 17.5 m | −12.5 m |
| [w1085090305](https://www.openstreetmap.org/way/1085090305) | building | 680 m² | 30.0 m (height) | 18.0 m | −12.0 m |
| [w1085090306](https://www.openstreetmap.org/way/1085090306) | building | 672 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w1085090307](https://www.openstreetmap.org/way/1085090307) | building | 672 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w1085091736](https://www.openstreetmap.org/way/1085091736) | building | 714 m² | 30.0 m (height) | 17.5 m | −12.5 m |
| [w1085091737](https://www.openstreetmap.org/way/1085091737) | building | 543 m² | 30.0 m (height) | 17.0 m | −13.0 m |
| [w1085091738](https://www.openstreetmap.org/way/1085091738) | building | 543 m² | 30.0 m (height) | 15.0 m | −15.0 m |
| [w1085091739](https://www.openstreetmap.org/way/1085091739) | building | 620 m² | 30.0 m (height) | 15.5 m | −14.5 m |
| [w1085094033](https://www.openstreetmap.org/way/1085094033) | building | 675 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w1085094034](https://www.openstreetmap.org/way/1085094034) | building | 381 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w1085094036](https://www.openstreetmap.org/way/1085094036) | building | 498 m² | 30.0 m (height) | 19.0 m | −11.0 m |
| [w1085094037](https://www.openstreetmap.org/way/1085094037) | building | 526 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w1085094038](https://www.openstreetmap.org/way/1085094038) | building | 439 m² | 30.0 m (height) | 17.0 m | −13.0 m |
| [w1085094039](https://www.openstreetmap.org/way/1085094039) | building | 439 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w1085094040](https://www.openstreetmap.org/way/1085094040) | building | 526 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w1085094041](https://www.openstreetmap.org/way/1085094041) | building | 416 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w1085094042](https://www.openstreetmap.org/way/1085094042) | building | 413 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w1085094043](https://www.openstreetmap.org/way/1085094043) | building | 543 m² | 30.0 m (height) | 19.0 m | −11.0 m |
| [w1085094044](https://www.openstreetmap.org/way/1085094044) | building | 543 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w1085096804](https://www.openstreetmap.org/way/1085096804) | building | 998 m² | 40.0 m (height) | 33.5 m | −6.5 m |
| [w1085096805](https://www.openstreetmap.org/way/1085096805) | building | 999 m² | 40.0 m (height) | 35.0 m | −5.0 m |
| [w1085096806](https://www.openstreetmap.org/way/1085096806) | building | 999 m² | 40.0 m (height) | 40.0 m | 0.0 m |
| [w1085096807](https://www.openstreetmap.org/way/1085096807) | building | 999 m² | 40.0 m (height) | 40.0 m | 0.0 m |
| [w1085096808](https://www.openstreetmap.org/way/1085096808) | building | 998 m² | 40.0 m (height) | 38.0 m | −2.0 m |
| [w1085096809](https://www.openstreetmap.org/way/1085096809) | building | 999 m² | 40.0 m (height) | 40.0 m | 0.0 m |
| [w1085096810](https://www.openstreetmap.org/way/1085096810) | building | 882 m² | 40.0 m (height) | 35.0 m | −5.0 m |
| [w1085096811](https://www.openstreetmap.org/way/1085096811) | building | 961 m² | 40.0 m (height) | 34.5 m | −5.5 m |
| [w1085096812](https://www.openstreetmap.org/way/1085096812) | building | 616 m² | 40.0 m (height) | 30.0 m | −10.0 m |
| [w1085096813](https://www.openstreetmap.org/way/1085096813) | building | 585 m² | 40.0 m (height) | 34.5 m | −5.5 m |
| [w1085096814](https://www.openstreetmap.org/way/1085096814) | building | 910 m² | 40.0 m (height) | 38.0 m | −2.0 m |
| [w1085100334](https://www.openstreetmap.org/way/1085100334) | building | 646 m² | 5.1 m (1 floors) | 8.0 m | +2.9 m |
| [w1085101033](https://www.openstreetmap.org/way/1085101033) | building | 37 m² | 5.1 m (1 floors) | no building seen |  |
| [w1085109630](https://www.openstreetmap.org/way/1085109630) | building | 354 m² | 30.0 m (height) | 19.0 m | −11.0 m |
| [w1085111914](https://www.openstreetmap.org/way/1085111914) | building | 673 m² | 30.0 m (height) | 34.5 m | +4.5 m |
| [w1085111915](https://www.openstreetmap.org/way/1085111915) | building | 501 m² | 30.0 m (height) | 25.5 m | −4.5 m |
| [w1085111916](https://www.openstreetmap.org/way/1085111916) | building | 533 m² | 30.0 m (height) | 25.0 m | −5.0 m |
| [w1085111918](https://www.openstreetmap.org/way/1085111918) | building | 33 m² | 44.7 m (13 floors) | no building seen |  |
| [w1085111919](https://www.openstreetmap.org/way/1085111919) | building | 20 m² | 5.1 m (1 floors) | no building seen |  |
| [w1085111920](https://www.openstreetmap.org/way/1085111920) | building | 658 m² | 5.1 m (1 floors) | 5.5 m | +0.4 m |
| [w1085116002](https://www.openstreetmap.org/way/1085116002) | building | 572 m² | 7.0 m (height) | no building seen |  |
| [w1085116003](https://www.openstreetmap.org/way/1085116003) | building | 571 m² | 30.0 m (height) | 17.5 m | −12.5 m |
| [w1085116004](https://www.openstreetmap.org/way/1085116004) | building | 184 m² | 10.0 m (height) | 8.5 m | −1.5 m |
| [w1085116005](https://www.openstreetmap.org/way/1085116005) | building | 253 m² | 10.0 m (height) | 9.0 m | −1.0 m |
| [w1085119029](https://www.openstreetmap.org/way/1085119029) | building | 450 m² | 40.0 m (height) | 19.0 m | −21.0 m |
| [w1085119030](https://www.openstreetmap.org/way/1085119030) | building | 726 m² | 40.0 m (height) | 31.0 m | −9.0 m |
| [w1085276216](https://www.openstreetmap.org/way/1085276216) | building | 614 m² | 40.0 m (height) | 32.0 m | −8.0 m |
| [w1085276217](https://www.openstreetmap.org/way/1085276217) | building | 407 m² | 40.0 m (height) | 32.0 m | −8.0 m |
| [w1085276218](https://www.openstreetmap.org/way/1085276218) | building | 407 m² | 40.0 m (height) | 32.5 m | −7.5 m |
| [w1085276219](https://www.openstreetmap.org/way/1085276219) | building | 566 m² | 40.0 m (height) | 31.5 m | −8.5 m |
| [w1085276220](https://www.openstreetmap.org/way/1085276220) | building | 592 m² | 40.0 m (height) | 33.5 m | −6.5 m |
| [w1085276221](https://www.openstreetmap.org/way/1085276221) | building | 618 m² | 40.0 m (height) | 33.0 m | −7.0 m |
| [w1085276222](https://www.openstreetmap.org/way/1085276222) | building | 652 m² | 40.0 m (height) | 32.0 m | −8.0 m |
| [w1085276223](https://www.openstreetmap.org/way/1085276223) | building | 362 m² | 40.0 m (height) | 31.0 m | −9.0 m |
| [w1085276224](https://www.openstreetmap.org/way/1085276224) | building | 640 m² | 40.0 m (height) | 34.0 m | −6.0 m |
| [w1085279253](https://www.openstreetmap.org/way/1085279253) | building | 633 m² | 30.0 m (height) | 15.5 m | −14.5 m |
| [w1085279254](https://www.openstreetmap.org/way/1085279254) | building | 554 m² | 30.0 m (height) | 15.0 m | −15.0 m |
| [w1085279255](https://www.openstreetmap.org/way/1085279255) | building | 697 m² | 30.0 m (height) | 16.5 m | −13.5 m |
| [w1085279257](https://www.openstreetmap.org/way/1085279257) | building | 669 m² | 30.0 m (height) | 17.0 m | −13.0 m |
| [w1085280036](https://www.openstreetmap.org/way/1085280036) | building | 670 m² | 30.0 m (height) | 18.0 m | −12.0 m |
| [w1085280037](https://www.openstreetmap.org/way/1085280037) | building | 561 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w1085280038](https://www.openstreetmap.org/way/1085280038) | building | 649 m² | 30.0 m (height) | 18.5 m | −11.5 m |
| [w1085280039](https://www.openstreetmap.org/way/1085280039) | building | 632 m² | 30.0 m (height) | 18.0 m | −12.0 m |
| [w1085280040](https://www.openstreetmap.org/way/1085280040) | building | 632 m² | 30.0 m (height) | 21.5 m | −8.5 m |
| [w1085280041](https://www.openstreetmap.org/way/1085280041) | building | 632 m² | 30.0 m (height) | 22.5 m | −7.5 m |
| [w1085280042](https://www.openstreetmap.org/way/1085280042) | building | 633 m² | 40.0 m (height) | 30.0 m | −10.0 m |
| [w1085280043](https://www.openstreetmap.org/way/1085280043) | building | 493 m² | 40.0 m (height) | 33.0 m | −7.0 m |
| [w1085280044](https://www.openstreetmap.org/way/1085280044) | building | 493 m² | 40.0 m (height) | 32.0 m | −8.0 m |
| [w1085280045](https://www.openstreetmap.org/way/1085280045) | building | 628 m² | 40.0 m (height) | 34.5 m | −5.5 m |
| [w1085280720](https://www.openstreetmap.org/way/1085280720) | building | 1013 m² | 15.0 m (height) | 13.0 m | −2.0 m |
| [w1085280721](https://www.openstreetmap.org/way/1085280721) | building | 267 m² | 10.0 m (height) | 6.5 m | −3.5 m |
| [w1085281710](https://www.openstreetmap.org/way/1085281710) | building | 500 m² | 40.0 m (height) | 30.0 m | −10.0 m |
| [w1085281711](https://www.openstreetmap.org/way/1085281711) | building | 500 m² | 40.0 m (height) | 29.5 m | −10.5 m |
| [w1085281712](https://www.openstreetmap.org/way/1085281712) | building | 500 m² | 40.0 m (height) | 27.5 m | −12.5 m |
| [w1085281713](https://www.openstreetmap.org/way/1085281713) | building | 500 m² | 40.0 m (height) | 28.5 m | −11.5 m |
| [w1085281714](https://www.openstreetmap.org/way/1085281714) | building | 500 m² | 40.0 m (height) | 23.5 m | −16.5 m |
| [w1085281715](https://www.openstreetmap.org/way/1085281715) | building | 500 m² | 40.0 m (height) | 23.0 m | −17.0 m |
| [w1085281716](https://www.openstreetmap.org/way/1085281716) | building | 500 m² | 40.0 m (height) | 23.5 m | −16.5 m |
| [w1085281717](https://www.openstreetmap.org/way/1085281717) | building | 500 m² | 40.0 m (height) | 25.0 m | −15.0 m |
| [w1085281718](https://www.openstreetmap.org/way/1085281718) | building | 500 m² | 40.0 m (height) | 22.5 m | −17.5 m |
| [w1085282235](https://www.openstreetmap.org/way/1085282235) | building | 500 m² | 40.0 m (height) | 25.5 m | −14.5 m |
| [w1085282236](https://www.openstreetmap.org/way/1085282236) | building | 500 m² | 40.0 m (height) | 27.5 m | −12.5 m |
| [w1085282617](https://www.openstreetmap.org/way/1085282617) | building | 500 m² | 40.0 m (height) | 29.0 m | −11.0 m |
| [w1085282622](https://www.openstreetmap.org/way/1085282622) | building | 500 m² | 40.0 m (height) | 27.5 m | −12.5 m |
| [w1085313742](https://www.openstreetmap.org/way/1085313742) | building | 3592 m² | 37.0 m (height) | 18.5 m | −18.5 m |
| [w1085315174](https://www.openstreetmap.org/way/1085315174) | building | 438 m² | 30.0 m (height) | 33.5 m | +3.5 m |
| [w1085315176](https://www.openstreetmap.org/way/1085315176) | building | 403 m² | 30.0 m (height) | 23.5 m | −6.5 m |
| [w1085359840](https://www.openstreetmap.org/way/1085359840) | building | 349 m² | 37.0 m (height) | 19.0 m | −18.0 m |
| [w1085527657](https://www.openstreetmap.org/way/1085527657) | building | 567 m² | 20.0 m (height) | 11.5 m | −8.5 m |
| [w1085528928](https://www.openstreetmap.org/way/1085528928) | building | 500 m² | 40.0 m (height) | 31.0 m | −9.0 m |
| [w1085528929](https://www.openstreetmap.org/way/1085528929) | building | 500 m² | 40.0 m (height) | 28.5 m | −11.5 m |
| [w1085528930](https://www.openstreetmap.org/way/1085528930) | building | 500 m² | 40.0 m (height) | 28.5 m | −11.5 m |
| [w1085528931](https://www.openstreetmap.org/way/1085528931) | building | 500 m² | 40.0 m (height) | 28.5 m | −11.5 m |
| [w1085528932](https://www.openstreetmap.org/way/1085528932) | building | 500 m² | 40.0 m (height) | 28.5 m | −11.5 m |
| [w1085528933](https://www.openstreetmap.org/way/1085528933) | building | 500 m² | 40.0 m (height) | 26.0 m | −14.0 m |
| [w1085528934](https://www.openstreetmap.org/way/1085528934) | building | 500 m² | 40.0 m (height) | 26.5 m | −13.5 m |
| [w1085528935](https://www.openstreetmap.org/way/1085528935) | building | 500 m² | 40.0 m (height) | 24.5 m | −15.5 m |
| [w1101600078](https://www.openstreetmap.org/way/1101600078) | building | 371 m² | 18.0 m (height) | 18.0 m | 0.0 m |
| [w1101600079](https://www.openstreetmap.org/way/1101600079) | building | 433 m² | 36.0 m (height) | 34.0 m | −2.0 m |
| [w1101600080](https://www.openstreetmap.org/way/1101600080) | building | 417 m² | 18.0 m (height) | 17.0 m | −1.0 m |
| [w1101853803](https://www.openstreetmap.org/way/1101853803) | building | 432 m² | 33.0 m (height) | 30.5 m | −2.5 m |
| [w1103913569](https://www.openstreetmap.org/way/1103913569) | building | 15 m² | 12.0 m (height) | 4.0 m | −8.0 m |
| [w1103914594](https://www.openstreetmap.org/way/1103914594) | building | 45 m² | 20.0 m (height) | 8.5 m | −11.5 m |
| [w1103914595](https://www.openstreetmap.org/way/1103914595) | building | 41 m² | 12.0 m (height) | 5.0 m | −7.0 m |
| [w1104961641](https://www.openstreetmap.org/way/1104961641) | building | 473 m² | 15.0 m (height) | 30.5 m | +15.5 m |
| [w1105991071](https://www.openstreetmap.org/way/1105991071) | building | 1475 m² | 5.0 m (height) | 12.5 m | +7.5 m |
| [w1110322095](https://www.openstreetmap.org/way/1110322095) | building | 872 m² | 20.0 m (height) | 13.0 m | −7.0 m |
| [w1110322096](https://www.openstreetmap.org/way/1110322096) | building | 4379 m² | 20.0 m (height) | 17.0 m | −3.0 m |
| [w1110322097](https://www.openstreetmap.org/way/1110322097) | building | 1477 m² | 20.0 m (height) | 16.5 m | −3.5 m |
| [w1110322098](https://www.openstreetmap.org/way/1110322098) | building | 3587 m² | 20.0 m (height) | 16.0 m | −4.0 m |
| [w1110322099](https://www.openstreetmap.org/way/1110322099) | building | 217 m² | 7.0 m (height) | 6.0 m | −1.0 m |
| [w1110322100](https://www.openstreetmap.org/way/1110322100) | building | 29 m² | 15.6 m (height) | no building seen |  |
| [w1110964375](https://www.openstreetmap.org/way/1110964375) | building | 382 m² | 11.7 m (3 floors) | 17.5 m | +5.8 m |
| [w1113388548](https://www.openstreetmap.org/way/1113388548) | building | 153 m² | 5.1 m (1 floors) | 8.0 m | +2.9 m |
| [w1113397776](https://www.openstreetmap.org/way/1113397776) | building | 1502 m² | 11.7 m (3 floors) | 18.5 m | +6.8 m |
| [w1116281359](https://www.openstreetmap.org/way/1116281359) | building | 685 m² | 28.2 m (8 floors) | 29.5 m | +1.3 m |
| [w1117159577](https://www.openstreetmap.org/way/1117159577) | building | 195 m² | 15.6 m (height) | 12.5 m | −3.1 m |
| [w1117159578](https://www.openstreetmap.org/way/1117159578) | building | 188 m² | 15.6 m (height) | 12.0 m | −3.6 m |
| [w1117159579](https://www.openstreetmap.org/way/1117159579) | building | 196 m² | 20.0 m (height) | 15.5 m | −4.5 m |
| [w1122698469](https://www.openstreetmap.org/way/1122698469) | building | 665 m² | 6.8 m (height) | 6.0 m | −0.8 m |
| [w1125417359](https://www.openstreetmap.org/way/1125417359) | building | 548 m² | 18.3 m (5 floors) | 14.0 m | −4.3 m |
| [w1125417360](https://www.openstreetmap.org/way/1125417360) | building | 882 m² | 18.3 m (5 floors) | 7.0 m | −11.3 m |
| [w1125417361](https://www.openstreetmap.org/way/1125417361) | building | 971 m² | 34.8 m (10 floors) | 20.5 m | −14.3 m |
| [w1125417362](https://www.openstreetmap.org/way/1125417362) | building | 560 m² | 18.3 m (5 floors) | 6.0 m | −12.3 m |
| [w1125417366](https://www.openstreetmap.org/way/1125417366) | building | 1202 m² | 18.3 m (5 floors) | no building seen |  |
| [w1125417367](https://www.openstreetmap.org/way/1125417367) | building | 532 m² | 18.3 m (5 floors) | 14.0 m | −4.3 m |
| [w1125417368](https://www.openstreetmap.org/way/1125417368) | building | 112 m² | 18.3 m (5 floors) | 9.0 m | −9.3 m |
| [w1125417369](https://www.openstreetmap.org/way/1125417369) | building | 219 m² | 18.3 m (5 floors) | 8.5 m | −9.8 m |
| [w1125417370](https://www.openstreetmap.org/way/1125417370) | building | 879 m² | 18.3 m (5 floors) | 9.0 m | −9.3 m |
| [w1125417371](https://www.openstreetmap.org/way/1125417371) | building | 84 m² | 18.3 m (5 floors) | no building seen |  |
| [w1125417372](https://www.openstreetmap.org/way/1125417372) | building | 707 m² | 18.3 m (5 floors) | 19.0 m | +0.7 m |
| [w1125417373](https://www.openstreetmap.org/way/1125417373) | building | 536 m² | 18.3 m (5 floors) | 24.0 m | +5.7 m |
| [w1125417374](https://www.openstreetmap.org/way/1125417374) | building | 379 m² | 18.3 m (5 floors) | 12.0 m | −6.3 m |
| [w1125417375](https://www.openstreetmap.org/way/1125417375) | building | 388 m² | 18.3 m (5 floors) | 15.5 m | −2.8 m |
| [w1133024374](https://www.openstreetmap.org/way/1133024374) | building | 3961 m² | 18.3 m (5 floors) | 22.0 m | +3.7 m |
| [w1134330819](https://www.openstreetmap.org/way/1134330819) | building | 394 m² | 67.8 m (20 floors) | 44.0 m | −23.8 m |
| [w1134399096](https://www.openstreetmap.org/way/1134399096) | building | 504 m² | 8.4 m (2 floors) | 13.5 m | +5.1 m |
| [w1134722667](https://www.openstreetmap.org/way/1134722667) | building | 599 m² | 11.7 m (3 floors) | 8.5 m | −3.2 m |
| [w1134877530](https://www.openstreetmap.org/way/1134877530) | building | 689 m² | 21.6 m (6 floors) | 23.0 m | +1.4 m |
| [w1149570178](https://www.openstreetmap.org/way/1149570178) | building | 291 m² | 8.4 m (2 floors) | 9.5 m | +1.1 m |
| [w1156810903](https://www.openstreetmap.org/way/1156810903) | building | 1551 m² | 74.4 m (22 floors) | 33.5 m | −40.9 m |
| [w1163534475](https://www.openstreetmap.org/way/1163534475) | building | 1403 m² | 34.8 m (10 floors) | 6.5 m | −28.3 m |
| [w1164173577](https://www.openstreetmap.org/way/1164173577) | building | 1329 m² | 51.3 m (15 floors) | 63.5 m | +12.2 m |
| [w1184253791](https://www.openstreetmap.org/way/1184253791) | building | 1655 m² | 44.7 m (13 floors) | 64.5 m | +19.8 m |
| [w1223809514](https://www.openstreetmap.org/way/1223809514) | building | 285 m² | 8.4 m (2 floors) | 5.5 m | −2.9 m |
| [w1249400902](https://www.openstreetmap.org/way/1249400902) | building | 491 m² | 18.3 m (5 floors) | 14.0 m | −4.3 m |
| [w1329486637](https://www.openstreetmap.org/way/1329486637) | museum | 906 m² | 5.1 m (1 floors) | 7.0 m | +1.9 m |
| [w1356234323](https://www.openstreetmap.org/way/1356234323) | building | 1112 m² | 67.8 m (20 floors) | 70.0 m | +2.2 m |
| [w1379118696](https://www.openstreetmap.org/way/1379118696) | building | 1292 m² | 15.0 m (4 floors) | 18.0 m | +3.0 m |
| [w1389909663](https://www.openstreetmap.org/way/1389909663) | building | 216 m² | 17.0 m (height) | 12.0 m | −5.0 m |
| [w1419358677](https://www.openstreetmap.org/way/1419358677) | building | 158 m² | 25.0 m (height) | 22.5 m | −2.5 m |
| [w1419358679](https://www.openstreetmap.org/way/1419358679) | building | 318 m² | 20.0 m (height) | 15.0 m | −5.0 m |
| [w1419358695](https://www.openstreetmap.org/way/1419358695) | building | 123 m² | 30.0 m (height) | 22.5 m | −7.5 m |
| [w1419374464](https://www.openstreetmap.org/way/1419374464) | building | 350 m² | 10.0 m (height) | 9.5 m | −0.5 m |
| [w1419374473](https://www.openstreetmap.org/way/1419374473) | building | 163 m² | 24.0 m (height) | 13.5 m | −10.5 m |
| [w1419374474](https://www.openstreetmap.org/way/1419374474) | building | 117 m² | 25.0 m (height) | 12.0 m | −13.0 m |
| [w1419374480](https://www.openstreetmap.org/way/1419374480) | building | 298 m² | 26.0 m (height) | 11.5 m | −14.5 m |
| [w1419374481](https://www.openstreetmap.org/way/1419374481) | building | 291 m² | 23.0 m (height) | 13.0 m | −10.0 m |
| [w1424934124](https://www.openstreetmap.org/way/1424934124) | building | 81 m² | 42.0 m (height) | 19.0 m | −23.0 m |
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
| [w1426152705](https://www.openstreetmap.org/way/1426152705) | building | 846 m² | 18.3 m (5 floors) | 21.5 m | +3.2 m |
| [w1426162166](https://www.openstreetmap.org/way/1426162166) | building | 302 m² | 51.3 m (15 floors) | 37.5 m | −13.8 m |
| [w1426162167](https://www.openstreetmap.org/way/1426162167) | building | 315 m² | 21.6 m (6 floors) | 23.0 m | +1.4 m |
| [w1426162168](https://www.openstreetmap.org/way/1426162168) | building | 300 m² | 34.8 m (10 floors) | 18.5 m | −16.3 m |
| [w1426162169](https://www.openstreetmap.org/way/1426162169) | building | 369 m² | 16.0 m (height) | 38.0 m | +22.0 m |
| [w1426162170](https://www.openstreetmap.org/way/1426162170) | building | 369 m² | 16.0 m (height) | 37.5 m | +21.5 m |
| [w1426348297](https://www.openstreetmap.org/way/1426348297) | building | 873 m² | 51.3 m (15 floors) | 60.0 m | +8.7 m |
| [w1426448350](https://www.openstreetmap.org/way/1426448350) | building | 818 m² | 44.7 m (13 floors) | 43.5 m | −1.2 m |
| [w1426448351](https://www.openstreetmap.org/way/1426448351) | building | 526 m² | 81.0 m (24 floors) | 35.5 m | −45.5 m |
| [w1426448352](https://www.openstreetmap.org/way/1426448352) | building | 818 m² | 44.7 m (13 floors) | 42.0 m | −2.7 m |
| [w1426448354](https://www.openstreetmap.org/way/1426448354) | tower | 8113 m² | 15.0 m (4 floors) | at the raster's cap |  |
| [w1426563414](https://www.openstreetmap.org/way/1426563414) | building | 24 m² | 105.0 m (height) | 45.0 m | −60.0 m |
| [w1426563418](https://www.openstreetmap.org/way/1426563418) | building | 25 m² | 105.0 m (height) | no building seen |  |
| [w1429371890](https://www.openstreetmap.org/way/1429371890) | building | 243 m² | 34.8 m (10 floors) | 29.5 m | −5.3 m |
| [w1429371891](https://www.openstreetmap.org/way/1429371891) | building | 233 m² | 34.8 m (10 floors) | 32.0 m | −2.8 m |
| [w1429371892](https://www.openstreetmap.org/way/1429371892) | building | 431 m² | 34.8 m (10 floors) | 30.5 m | −4.3 m |
| [w1429371893](https://www.openstreetmap.org/way/1429371893) | building | 407 m² | 34.8 m (10 floors) | 18.5 m | −16.3 m |
| [w1429371894](https://www.openstreetmap.org/way/1429371894) | building | 762 m² | 34.8 m (10 floors) | 23.0 m | −11.8 m |
| [w1429371895](https://www.openstreetmap.org/way/1429371895) | building | 495 m² | 34.8 m (10 floors) | 33.0 m | −1.8 m |
| [w1429371898](https://www.openstreetmap.org/way/1429371898) | building | 314 m² | 18.3 m (5 floors) | 18.0 m | −0.3 m |
| [w1429371899](https://www.openstreetmap.org/way/1429371899) | building | 239 m² | 15.0 m (4 floors) | 14.5 m | −0.5 m |
| [w1429371900](https://www.openstreetmap.org/way/1429371900) | building | 523 m² | 15.0 m (4 floors) | 13.5 m | −1.5 m |
| [w1429371904](https://www.openstreetmap.org/way/1429371904) | building | 910 m² | 44.7 m (13 floors) | 35.5 m | −9.2 m |
| [w1429371905](https://www.openstreetmap.org/way/1429371905) | building | 863 m² | 44.7 m (13 floors) | 43.0 m | −1.7 m |
| [w1429371907](https://www.openstreetmap.org/way/1429371907) | building | 1488 m² | 51.3 m (15 floors) | 50.0 m | −1.3 m |
| [w1429371908](https://www.openstreetmap.org/way/1429371908) | building | 1130 m² | 133.8 m (40 floors) | at the raster's cap |  |
| [w1429371909](https://www.openstreetmap.org/way/1429371909) | building | 529 m² | 18.3 m (5 floors) | 18.0 m | −0.3 m |
| [w1441657709](https://www.openstreetmap.org/way/1441657709) | building | 403 m² | 11.7 m (3 floors) | 10.5 m | −1.2 m |
| [w1463965677](https://www.openstreetmap.org/way/1463965677) | building | 708 m² | 18.3 m (5 floors) | 19.5 m | +1.2 m |
| [w1463965678](https://www.openstreetmap.org/way/1463965678) | building | 430 m² | 21.6 m (6 floors) | 22.0 m | +0.4 m |
| [w1463965679](https://www.openstreetmap.org/way/1463965679) | building | 260 m² | 15.0 m (4 floors) | 13.5 m | −1.5 m |
| [w1463965680](https://www.openstreetmap.org/way/1463965680) | building | 205 m² | 15.0 m (4 floors) | 12.0 m | −3.0 m |
| [w1463965683](https://www.openstreetmap.org/way/1463965683) | building | 211 m² | 24.9 m (7 floors) | 16.5 m | −8.4 m |
| [w1463965695](https://www.openstreetmap.org/way/1463965695) | building | 574 m² | 18.3 m (5 floors) | 12.0 m | −6.3 m |
| [w1463965796](https://www.openstreetmap.org/way/1463965796) | building | 185 m² | 11.7 m (3 floors) | 12.0 m | +0.3 m |
| [w1463965798](https://www.openstreetmap.org/way/1463965798) | building | 236 m² | 28.2 m (8 floors) | 24.0 m | −4.2 m |
| [w1463965800](https://www.openstreetmap.org/way/1463965800) | building | 503 m² | 18.3 m (5 floors) | 16.0 m | −2.3 m |
| [w1465562032](https://www.openstreetmap.org/way/1465562032) | building | 226 m² | 5.1 m (1 floors) | 5.5 m | +0.4 m |
| [w1465562033](https://www.openstreetmap.org/way/1465562033) | building | 117 m² | 5.1 m (1 floors) | no building seen |  |
| [w1466334331](https://www.openstreetmap.org/way/1466334331) | building | 329 m² | 28.2 m (8 floors) | 24.5 m | −3.7 m |
| [w1466334333](https://www.openstreetmap.org/way/1466334333) | building | 755 m² | 15.0 m (4 floors) | 16.0 m | +1.0 m |
| [w1466334338](https://www.openstreetmap.org/way/1466334338) | building | 13 m² | 5.1 m (1 floors) | no building seen |  |
| [w1466334356](https://www.openstreetmap.org/way/1466334356) | building | 1288 m² | 5.1 m (1 floors) | no building seen |  |
| [w1466334362](https://www.openstreetmap.org/way/1466334362) | building | 57 m² | 5.1 m (1 floors) | 9.0 m | +3.9 m |
| [w1466334365](https://www.openstreetmap.org/way/1466334365) | building | 196 m² | 5.1 m (1 floors) | 8.5 m | +3.4 m |
| [w1466334382](https://www.openstreetmap.org/way/1466334382) | building | 171 m² | 5.1 m (1 floors) | no building seen |  |
| [w1474042996](https://www.openstreetmap.org/way/1474042996) | building | 512 m² | 21.6 m (6 floors) | 25.5 m | +3.9 m |
| [w1474042997](https://www.openstreetmap.org/way/1474042997) | building | 399 m² | 21.6 m (6 floors) | 22.0 m | +0.4 m |
| [w1474042998](https://www.openstreetmap.org/way/1474042998) | building | 457 m² | 21.6 m (6 floors) | 19.0 m | −2.6 m |
| [w1474042999](https://www.openstreetmap.org/way/1474042999) | building | 499 m² | 11.7 m (3 floors) | 20.0 m | +8.3 m |
| [w1474043000](https://www.openstreetmap.org/way/1474043000) | building | 524 m² | 18.3 m (5 floors) | 16.5 m | −1.8 m |
| [w1474043002](https://www.openstreetmap.org/way/1474043002) | building | 660 m² | 21.6 m (6 floors) | 22.5 m | +0.9 m |
| [w1474043003](https://www.openstreetmap.org/way/1474043003) | building | 322 m² | 15.0 m (4 floors) | 12.5 m | −2.5 m |
| [w1474043009](https://www.openstreetmap.org/way/1474043009) | building | 311 m² | 31.5 m (9 floors) | 20.0 m | −11.5 m |
| [w1474236143](https://www.openstreetmap.org/way/1474236143) | building | 170 m² | 5.1 m (1 floors) | no building seen |  |
| [w1474236156](https://www.openstreetmap.org/way/1474236156) | building | 101 m² | 5.1 m (1 floors) | 3.5 m | −1.6 m |
| [w1474236175](https://www.openstreetmap.org/way/1474236175) | building | 171 m² | 18.3 m (5 floors) | 13.0 m | −5.3 m |
| [w1474236177](https://www.openstreetmap.org/way/1474236177) | building | 429 m² | 21.6 m (6 floors) | 10.0 m | −11.6 m |
| [w1474236181](https://www.openstreetmap.org/way/1474236181) | building | 785 m² | 11.7 m (3 floors) | 12.5 m | +0.8 m |
| [w1474236182](https://www.openstreetmap.org/way/1474236182) | building | 604 m² | 21.6 m (6 floors) | 25.0 m | +3.4 m |
| [w1474236189](https://www.openstreetmap.org/way/1474236189) | building | 1750 m² | 5.1 m (1 floors) | 9.5 m | +4.4 m |
| [w1475159065](https://www.openstreetmap.org/way/1475159065) | tower | 362 m² | 15.0 m (4 floors) | 11.0 m | −4.0 m |
| [w1540980162](https://www.openstreetmap.org/way/1540980162) | building | 666 m² | 15.0 m (4 floors) | 16.5 m | +1.5 m |
| [w1564933109](https://www.openstreetmap.org/way/1564933109) | building | 428 m² | 18.3 m (5 floors) | 14.0 m | −4.3 m |
| [w1564933110](https://www.openstreetmap.org/way/1564933110) | building | 323 m² | 18.3 m (5 floors) | 11.0 m | −7.3 m |
| [w1564933111](https://www.openstreetmap.org/way/1564933111) | building | 440 m² | 21.6 m (6 floors) | 14.0 m | −7.6 m |
| [w1564933112](https://www.openstreetmap.org/way/1564933112) | building | 561 m² | 8.4 m (2 floors) | 8.5 m | +0.1 m |
| [w1564933113](https://www.openstreetmap.org/way/1564933113) | building | 347 m² | 8.4 m (2 floors) | 7.0 m | −1.4 m |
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
| [r16868326](https://www.openstreetmap.org/relation/16868326) | museum | 23840 m² | 20.0 m (height) | 22.5 m | +2.5 m |
| [r19540751](https://www.openstreetmap.org/relation/19540751) | civic | 4595 m² | 18.0 m (height) | 19.5 m | +1.5 m |
