# TODO

## Decisions

- **Version 0.1.0** set by hand in package.json, the lock, the manifest and
  `docker_image` (first release; the Release workflow takes over after).
- **Base**: gladys-edmonton-transit rather than gladys-ttc (the neighbour
  named by the lot): both share one code base, and Edmonton is the sister
  with an open GTFS-Realtime TripUpdates + alerts feed and no bike share,
  which is the YRT case. Only `src/network.js`, `gtfs/`, the texts and the
  shared guards below differ.
- **No logo, no cover logo**: the YRT Open Data Licence 2.0 excludes "public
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
  descriptions, lines reading) still age on the wall clock, as in the
  sisters: a clock set back keeps them up to their age longer (a day for a
  stop description), never reads faster.
- **Dockerfile**: copies `gtfs/`, `LICENSE` and `THIRD_PARTY_NOTICES.md`.
  The template workflows are unchanged.
- **No `keywords`** in the manifest.

## Open questions for Louis

- YRT's open data page asks to "complete the YRT GTFS Data online form" to
  receive the feeds (acceptance of the licence). The feeds answer without it,
  and the licence lets anyone use the data; filling the form once for the
  project (Louis's name and e-mail) would be the cautious move. Not done:
  it takes personal data.

## Next

- Port the pause, the bounded bodies and the configuration retry to the
  seven sister repositories.
- Check the route_id a Viva alert names when one comes (none was live on
  2026-12-08).
