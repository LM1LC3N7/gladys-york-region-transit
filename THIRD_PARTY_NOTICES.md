# Third-party notices

York Region Transit for Gladys (gladys-york-region-transit)
Copyright 2026 the gladys-york-region-transit contributors, Apache License 2.0
(see LICENSE).

## Code

This product includes software adapted from:

- gladys-transport-commun-lyonnais
  (https://github.com/prohand/gladys-transport-commun-lyonnais), licensed
  under the Apache License 2.0: src/devices/pollSchedule.js, stateCache.js,
  readings.js, featureRange.js, publish.js, refreshLoop.js, and the
  structure of index.js, src/devices/index.js, src/scenes/ and src/widgets/.
- integration-template-js
  (https://github.com/GladysAssistant/integration-template-js), licensed
  under the Apache License 2.0: the GitHub workflows, the release script, the
  Dockerfile and the lint configuration.
- gladys-stm (https://github.com/LM1LC3N7/gladys-stm) and its sister
  integrations (gladys-edmonton-transit, gladys-ttc…), licensed under the
  Apache License 2.0: the rest of the code.

The only runtime dependency, @gladysassistant/integration-sdk, is licensed
under the Apache License 2.0.

## Data

This product includes data derived from the York Region Transit static GTFS
(gtfs/stops.json, gtfs/routes.json).

Contains public transit Information made available under YRT's Open Data
Licence (version 2.0,
https://www.yrt.ca/en/about-us/open-data-licence-agreement.aspx). The
Information is provided "as is", without warranty. Its use here does not
imply any official status, nor any endorsement by York Region Transit or the
Regional Municipality of York. The licence does not cover their logos,
trademarks, slogans or crests: none is used.

The static GTFS is read from the copy kept by the Mobility Database
(https://mobilitydatabase.org/feeds/gtfs/mdb-728) of the YRT feed.

Data sources (not distributed with this software):

- YRT GTFS-Realtime trip updates and service alerts
  (https://rtu.york.ca/gtfsrealtime/), under the same licence.
- Transitous (https://transitous.org/sources/), community routing service
  built on the YRT timetables and OpenStreetMap (© OpenStreetMap
  contributors, ODbL).

## Trademarks

YRT, York Region Transit and Viva are names of the Regional Municipality of
York; this integration is unofficial, not affiliated with nor endorsed by it.
