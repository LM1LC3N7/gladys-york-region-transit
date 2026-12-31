# CLAUDE.md

Guidance for Claude Code (and any other contributor) working in this repository.

## What this project is

An **external Gladys Assistant integration** for York Region Transit (YRT,
Ontario: buses and the Viva rapid transit). It runs as a Docker container
next to a Gladys instance, talks to Gladys through the official SDK
(`@gladysassistant/integration-sdk`, v0.16), and publishes **read-only**
devices: one per watched stop, one for the line status (Viva Blue, Purple,
Orange, Yellow).

Unofficial: not affiliated with nor endorsed by YRT or the Regional
Municipality of York. Data: the YRT static GTFS (shipped as a stop table in
`gtfs/`), the YRT GTFS-Realtime TripUpdates and service alerts (keyless),
under the YRT Open Data Licence 2.0, and Transitous (directions, stop
descriptions). **No key anywhere. No YRT or Viva logo** (the licence does
not cover them; see TODO.md "Decisions").

**Inactive shared code.** York Region has no docked bike share
(`NETWORK.bike` is null): `src/api/bikes.js` and
`src/devices/bikeStation.js` stay, unused, to keep the code identical to the
sister repositories, and so do the `stopFeed` and `lineAlerts` paths of the
TTC, the `tidyAlerts` hook of Calgary and the `scheduleOnly` timetable path
(no YRT route is left out of the real time). `NETWORK.realtime.keyless`
hides every key setting, button and message.

**Design goal: usable by somebody who is not technical.** Nothing to type to
start: the house location (`location: true`) gives the suggested stops, there
is no key, and the connection status line (`src/status.js`) says what to do
next. Keep it that way: every new setting needs a default that works, and
every failure a message that says what to do.

**Sister integrations.** `gladys-translink` (Vancouver), `gladys-octranspo`
(Ottawa), `gladys-rtc-quebec` (Québec), `gladys-ttc` (Toronto),
`gladys-calgary-transit` (Calgary), `gladys-edmonton-transit` (Edmonton) and
this one share this code base, derived from `gladys-stm` (Montréal).
Everything that names the network lives in `src/network.js`, its data in
`gtfs/`, its texts in the manifest and the docs. This repository added three
shared guards first (`src/api/http.js` pauses and bounded bodies,
`src/configLoader.js`): they belong in the sisters too.

## Commands

```bash
npm ci
npm test               # node --test --test-timeout=60000, no network access
npm run lint           # eslint
npm run format         # prettier --write .
npm run format:check   # what CI checks
npm run update-stops   # regenerate gtfs/ from the YRT static GTFS (network)
node scripts/mutants.mjs   # mutants of scripts/mutants.json: each must fail the suite
npx github:GladysAssistant/integration-store .   # store admission checks
```

Run `npm test`, `npm run lint` and `npm run format:check` before every commit:
CI (`.github/workflows/ci.yml`) runs the three. The CI minutes are counted:
batch the pushes (one push a day at most, unless asked otherwise).

## Layout

```
index.js                      builds the SDK object, starts src/app.js
src/app.js                    SDK wiring: handlers, lifecycle, status (tested on a fake Gladys)
src/network.js                the network: operator, feeds, key, lines, bike share
src/config.js                 defaults, type coercion, watch-list mini-syntax, request estimate
src/configLoader.js           getConfig() on `connected`, tried again until it answers
src/api/http.js               fetch with timeout, User-Agent, pause per source (/data), bounded bodies
src/api/stops.js              the stop table (gtfs/): code → stop_ids, search, nearby, route labels
src/api/gtfsRealtime.js       minimal GTFS-Realtime decoder (watched stops only; alerts)
src/api/realtime.js           operator feeds (key or open): departures, feed caches, errors
src/api/lines.js              line status from the service alerts (GTFS-RT or translated JSON)
src/api/bikes.js              bike share GBFS client, per-cycle cache, station search
src/api/transitous.js         Transitous: departures of a stop code, descriptions
src/status.js                 the connection status line: what the user must do next
src/devices/index.js          device registry (typed + suggested + created) + manifest actions
src/devices/suggestions.js    the stops and bike stations closest to the house
src/devices/stop.js           one device per watched stop
src/devices/lineStatus.js     the line status device
src/devices/bikeStation.js    one device per watched bike station
src/devices/pollSchedule.js   drops the poll ticks inside the configured interval
src/devices/stateCache.js     drops the states that did not move since the last read
src/devices/publish.js        publishes only to the features the created device has
src/devices/readings.js       last reading per device, shared with the widgets
src/devices/refreshLoop.js    the container's own ticker over the created devices
src/devices/outage.js         3 failed reads and 3 min: unknown states, status line
src/scenes/triggers.js        scene events, computed between two polls of a device
src/scenes/actions.js         scene actions: a fresh read handed to the scene
src/widgets/index.js          dashboard widgets
scripts/update-stops.mjs      generates gtfs/ from the static GTFS (ZIP + CSV, no dependency)
gtfs/                         the stop table, shipped with the image
test/                         node:test suites; helpers: fake SDK, fetch stub, GTFS-RT encoder, fixtures
docs/en.md, docs/fr.md        user documentation (re-hosted by Gladys)
gladys-assistant-integration.json   the store manifest
```

Keep the separation: `index.js` holds no transit logic, `src/api/` only reads
the sources, `src/devices/` only turns a reading into features, `src/scenes/`
and `src/widgets/` only turn a blueprint's `read` into events, outputs and
cards.

## Data sources: what is known and how

- **Static GTFS**: YRT hands it out behind a form (yrt.ca, "YRT GTFS Data");
  `yrt.ca/google/google_transit.zip` is a 404. `npm run update-stops` reads
  the Mobility Database copy (`files.mobilitydatabase.org/mdb-728/latest.zip`),
  which the licence allows. Checked on the GTFS of 2026-11 (feed version
  `2026.11.01_November`): 4,827 stops, `stop_code` equals `stop_id`, 18
  stations (`location_type` 1: terminals such as Richmond Hill Centre, code 10) whose platforms have codes of their own (Platform 8 is 4461). Names are
  upper case: `tidyName` (src/network.js) writes them in mixed case.
- **Routes**: `route_id` is a number ("99", "601"), the short name keeps its
  zeros ("099") or is a colour for Viva ("blue", "purple A"). Labels:
  "99", "Viva Blue", "Viva Purple A"; the late night `098|099` is "98-99"
  (`NETWORK.gtfs.routeLabel`; `|` separates the routes of a filter).
- **Real time**: `rtu.york.ca/gtfsrealtime/TripUpdates`, keyless,
  `application/x-google-protobuf`, rebuilt about every 30 s, every route
  (Viva included). Same stop_ids, trip_ids and route_ids as the static GTFS
  (2026-12-08: 637 of 637 stop time updates matched). VehiclePositions
  exists, unused.
- **Line status**: `rtu.york.ca/gtfsrealtime/ServiceAlerts` (`/Alerts` is a
  404), standard GTFS-RT. It was empty when this was written: check the
  route_id a Viva alert names when one comes (601/60102, 603/60301, 605,
  607 expected).
- **The decoder** (`src/api/gtfsRealtime.js`) is the sisters' one,
  cross-checked against `gtfs-realtime-bindings` 2.2.0. Re-run such a check
  if you touch the wire-format code.
- **Transitous**: ids are `ca-on-York-Region-Transit_<stop_id>`, YRT real
  time included (`realTime: true`); headsigns are mixed case already
  ("Newmarket Terminal - NB"). Usage policy: open-source non-commercial,
  User-Agent with a contact, stay light — keep the caches.
- **Politeness** (`src/api/http.js`): every request names the integration;
  a 429, a 5xx or no answer pauses that source (origin + path) for 1 minute
  doubling to 6 hours, never shorter than `Retry-After` (capped at 6 h);
  pauses run on the monotonic clock and are saved in `/data/pauses.json`
  dated on the wall clock; bodies are read up to 8 MB (errors 64 KB).
- Requests in flight together that fail together are one failure
  (`failuresInARow`: only a request sent after the last failure adds to the
  count); a good answer already on its way keeps the pause and puts the count back
  to one.
- "Departure approaching" fires once per passage (`passage` of a departure: its
  trip and its call at the stop) and threshold; the thresholds fired survive
  a long outage (5 min) and a configuration change (`forgetSceneReading`), not a
  restart.

## Conventions

- ES modules, Node >= 22, no runtime dependency besides the SDK. Do not add
  one without a strong reason (the 256 MB sandbox is why the GTFS-RT decoder is
  hand-written).
- Prettier decides formatting; ESLint decides the rest.
- Comments explain **why**, in full sentences, in English.
- Every user-visible string in the manifest, actions and widgets is bilingual
  (`{ en, fr }`); text features follow the `language` setting.
- **External ids, feature keys, manifest keys are forever**: Gladys keys the
  devices, their history, the scenes and the dashboards on them. The line ids
  of `src/network.js` (`blue`, `purple`, `orange`, `yellow`) are feature keys.
- **Features follow the core model.** Every feature has a numeric `min` and
  `max` (0/0 for text, `src/devices/featureRange.js`), `read_only` and
  `has_feedback`: Gladys answers HTTP 422 otherwise
  (`test/helpers/coreFeature.js` checks every device kind). Every device
  carries `poll_frequency` and `should_poll: true`: Gladys 5.3 polls them,
  and `src/devices/refreshLoop.js` covers the devices created before.
- **Created devices** are rebuilt from their params (`stop_code`, `routes`,
  `station_id`): never rename those params.
- **Versions belong to the Release workflow**: never edit `version` in
  `package.json` / the manifest, nor the `docker_image` tag, by hand.
- **Changelog**: every user-visible change adds a line under
  `## [Unreleased]` in `CHANGELOG.md`.
- **Never commit a personal stop**: use network landmarks in examples and
  tests (Richmond Hill Centre: terminal 10, Platform 8 = 4461 with the 99,
  Platform 5 = 4453, Platforms 4 and 3 = 9723 and 9819 with Viva Blue;
  Richmond Hill Centre as the house).
- Tests never touch the network: `test/helpers/stubFetch.js` routes `fetch`.
  They do read the real `gtfs/` table: a regeneration that drops a landmark
  shows there.

## Roadmap ideas

- Vehicle positions (`rtu.york.ca/gtfsrealtime/VehiclePositions`), if a
  "where is my bus" feature is wanted.
- Port the guards of `src/api/http.js` and `src/configLoader.js` to the
  sister repositories.
- Ask the Transitous team for an explicit OK before the integration gets many
  users (their policy asks to be contacted for heavy use).
- Screenshots in the user documentation.
