# TODO

## Decisions

- **Outage** (2026-12-31, from gladys-edmonton-transit): 3 failed reads in a row
  and 170 s since the first; the approaches are forgotten after 5 min of
  failures. The pauses of `src/api/http.js` (1, 2, 4… min after a 429 or a 5xx)
  make a failure of 4 min last about 7 min here: some thresholds are still lost
  then.
- **"Departure approaching" (2026-12-31)**: `src/scenes/triggers.js` follows a
  passage: one run, its calls less than 10 minutes apart when the code covers
  several stops. The memory is lost at a restart. An event Gladys refuses is not
  sent again. The recorded feed (2026-12-31) numbers every call
  (`stop_sequence`), always the same way.
- **Version 0.1.0** set by hand in package.json, the lock, the manifest and
  `docker_image` (first release; the Release workflow takes over after).
- **Base**: gladys-edmonton-transit rather than gladys-ttc (the neighbour
  named by the lot): both share one code base, and Edmonton is the sister
  with an open GTFS-Realtime TripUpdates + alerts feed and no bike share,
  which is the YRT case. Only `src/network.js`, `gtfs/`, the texts and the
  shared guards below differ.
- **No logo, no cover logo**: the YRT Open Data Licence (no version number on its
  page: none is quoted) excludes "public
  sector logos, trademarks, slogans or crests" and forbids suggesting
  official status or endorsement. The cover is a plain generated card with
  the descriptive name; the docs, README and notices say "unofficial, not
  affiliated nor endorsed".
- **Name**: "York Region Transit" in the store (19 characters), descriptive;
  the licence reserves no name, it only forbids implying endorsement.
- **Static GTFS from the Mobility Database copy** (`mdb-728/latest.zip`):
  `yrt.ca/google/google_transit.zip` answers 404 and YRT hands its archive
  out behind a form (licence acceptance, personal data). The licence allows
  redistribution, which is what the Mobility Database does. Checked
  2026-12-08: stop_code equals stop_id for every stop, and the 637 stop time
  updates of the live TripUpdates all named stop_ids, trip_ids and route_ids
  of that static GTFS.
- **Real time**: `rtu.york.ca/gtfsrealtime/TripUpdates` and `ServiceAlerts`
  answer 200 without key (`application/x-google-protobuf`); `Alerts` is a 404. The feed is rebuilt about every 30 s (header timestamp 07:36:29
  then 07:36:59 on two reads 25 s apart): default interval 60 s, minimum
  30 s, never faster than the data.
- **Route labels**: Viva routes have colour short names ("blue", "purple A"):
  shown "Viva Blue", "Viva Purple A" (`NETWORK.gtfs.routeLabel`). The late
  night Yonge route `098|099` is shown "98-99", as `|` separates the routes
  of a filter. A filter with a space ("Viva Blue") ends in the external id
  of the device: allowed, the id is plain text in Gladys.
- **Stop names** are upper case in the feed: tidied to mixed case
  (`tidyName`), GO/SS/VMC kept in capitals; a name already mixed is kept.
- **Lines device** "YRT – Viva": ids `blue`, `purple`, `orange`, `yellow`
  (forever). Viva Pink and Silver are not in the GTFS of 2026-11.
- **Shared guards added here first** (to port to the sisters): pause per
  source in `src/api/http.js` (429/5xx/no answer, 60 s doubling to 6 h,
  `Retry-After` in seconds or HTTP date read against the server `Date`,
  capped at 6 h; monotonic clock; saved in `/data/pauses.json` dated on the
  wall clock, a date past now + 6 h dropped; unreadable file read again every
  10 s, never blocking a request); bodies bounded at 8 MB (errors at 64 KB);
  `getConfig()` on `connected` tried again (5 s doubling to 5 min) in
  `src/configLoader.js`.
- **Monotonic clock** for the read throttle (`src/devices/pollSchedule.js`)
  and the age of the TripUpdates cache (`mono` option of `getTripUpdates` /
  `fetchDepartures`); the wall clock stays for the countdowns (the feed gives
  absolute times) and the dates in /data. The other caches (Transitous
  descriptions, lines reading, state cache republication) still age on the
  wall clock, as in the sisters: a clock set back keeps them up to their age
  longer (a day for a stop description); a clock jumping forward ages them
  at once, so Transitous or the widget may be asked once sooner. No guard
  depends on them (the read throttle and the pauses are monotonic).
- **Dockerfile**: copies `gtfs/`, `LICENSE` and `THIRD_PARTY_NOTICES.md`.
  The template workflows are unchanged.
- **No `keywords`** in the manifest.
- **Category `transport`** (review r1, I4): checked in the store validator
  (`~/code/ref/integration-store` src/constants.js, added with `vehicles`,
  `servers`, `leisure`) and in the core constants.
- **Review r1 (2026-12-08)**:
  - alerts feed: an empty body or one without a header timestamp is a decode
    error (never "every line normal"); a header older than 10 min
    (`STALE_FEED_SECONDS`) makes every line `unknown` (`src/api/lines.js`);
  - outage (`src/devices/outage.js`): 3 failed reads in a row (and 3 min since
    the first, since 2026-12-31) publish 999 / empty route / "No data right now" (stops)
    and `Unknown` (lines), drop the scene memory of the device (no event
    across the hole), and the status line says it (not "connected" when every
    created device is down). 999 is the existing "no departure" sentinel: an
    integer feature cannot hold "unknown", the summary says the data is
    missing;
  - wiring moved to `src/app.js`, tested on a fake Gladys (getConfig failing
    in `connected` then the recovery, `disconnected`, pauses at start and
    shutdown); polls and device events ignored until the configuration is
    read; a configuration saved again unchanged drops no cache; a device
    update (rename) is not read out of its interval;
  - a body cut after the headers (timeout, reset) pauses its source, growing
    with the cuts in a row; the TripUpdates feed is never read again under
    30 s (`FEED_REBUILD_MS`), whatever the tick tolerance.

## Open questions for Louis

- YRT's open data page asks to "complete the YRT GTFS Data online form" to
  receive the feeds (acceptance of the licence). The feeds answer without it,
  and the licence lets anyone use the data; filling the form once for the
  project (Louis's name and e-mail) would be the cautious move. Not done:
  it takes personal data.

## Next

- Not done from review r1: a 200 whose body does not decode does not pause
  the source (the last good read stands in for TripUpdates); a body cut by
  the timeout still reaches the user as "unreachable" without a bilingual
  message; the alerts are read without the 30 s floor (lines minimum 30 s,
  0.9 tolerance).
- To port to the sisters (edmonton, ttc, stm, calgary… same code base):
  category `transport` (edmonton/ttc/stm still declare `services`), the
  alerts header/stale check, `src/devices/outage.js`, `src/app.js` with its
  test, the body-cut pause, `FEED_REBUILD_MS`, the unchanged-config and
  device-update reads, the refresh overlap test.

- Port the pause, the bounded bodies and the configuration retry to the
  seven sister repositories.
- Check the route_id a Viva alert names when one comes (none was live on
  2026-12-08).

## Next patch

Review r2 minors: scene doc note that 999 also means outage, live next-retry delay, bilingual error for a cut body, frozen TripUpdates header (> 10 min) treated as stale.

- Port from gladys-mississauga-transit review r1 (5c0f60c): reading age and describeStop on the monotonic clock (a 1 h wall-clock step back served a stale board), line message bounded to 500 characters, headsign cut to 200 before the regexes (linear time), with their tests.

Next patch: retry once an event Gladys refuses (rule 3 of _lots/lot33/regle-scenes.md); a restart forgets the thresholds already sent

Next patch: say in the docs (EN, FR) that after an outage a threshold may start late, and advise {{minutes}} in the message
