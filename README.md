# York Region Transit for Gladys

External integration for [Gladys Assistant](https://gladysassistant.com) that
brings York Region Transit (YRT, Ontario) into your smart home:

- **next YRT and Viva departures in real time** for every stop;
- **status of the Viva lines** (Blue, Purple, Orange, Yellow), from the YRT
  service alerts.

**Nothing to configure, no key, no account:** the integration reads the
location of the house from Gladys and offers the closest stops in the
Discover tab, named the way people know them ("YRT – Richmond Hill Centre
Platform 8 (99 → Bernard Terminal - NB)").

**Unofficial**: not affiliated with, nor endorsed by, York Region Transit or
the Regional Municipality of York. YRT and Viva are their names; no YRT or
Viva logo is used (the YRT Open Data Licence does not cover logos and
trademarks). Contains public transit Information made available under YRT's
Open Data Licence.

User documentation: [français](docs/fr.md) · [English](docs/en.md).

## What you get in Gladys

| Kind                  | Content                                                                                  |
| --------------------- | ---------------------------------------------------------------------------------------- |
| Devices               | one per stop (minutes to wait, route, summary), one for Viva (status + message per line) |
| Dashboard widgets     | departures board, Viva line status                                                       |
| Scene triggers        | departure approaching (1–15 min), line disrupted / restored / notice                     |
| Scene actions         | read the next departures of a stop, read the status of a line                            |
| Configuration buttons | find a stop by name                                                                      |

Requires Gladys **5.3.0** or later.

## How it works

- **The stop table** (`gtfs/stops.json`, `gtfs/routes.json`) is generated
  from the YRT static GTFS by `npm run update-stops` and ships with the
  image. YRT hands its archive out behind a form; the script reads the copy
  the [Mobility Database](https://mobilitydatabase.org/feeds/gtfs/mdb-728)
  keeps of the same feed. The table answers the stop search and the "near my
  home" suggestions without any request.
- **Departures**: the YRT GTFS-Realtime TripUpdates
  (`rtu.york.ca/gtfsrealtime/TripUpdates`, open, no key), read once a minute
  for every watched stop at once. Same stop, trip and route ids as the static
  GTFS.
- **Line status**: the YRT GTFS-Realtime service alerts
  (`rtu.york.ca/gtfsrealtime/ServiceAlerts`), every 2 minutes.
- **Directions and stop descriptions**: [Transitous](https://transitous.org/sources/).
- **Politeness**: a User-Agent naming the integration, one read of each feed
  per interval whatever the number of stops, bodies bounded (8 MB), and a
  pause per source after a 429, a 5xx or no answer (1 minute doubling up to
  6 hours, `Retry-After` kept), saved in `/data/pauses.json`.

## Development

```bash
npm install
npm test               # node --test, no network access
npm run lint           # ESLint
npm run format:check   # Prettier, as the CI runs it
npm run update-stops   # regenerate gtfs/ from the YRT static GTFS
node scripts/mutants.mjs   # the mutants of scripts/mutants.json, each must fail a test
npx github:GladysAssistant/integration-store .   # store admission checks
```

The project follows the official
[integration template](https://github.com/GladysAssistant/integration-template-js):
Node 22+, ES modules, the Gladys SDK as the only runtime dependency, a Docker
image published to GHCR by the Release workflow. It shares its code with
[gladys-stm](https://github.com/LM1LC3N7/gladys-stm),
[gladys-translink](https://github.com/LM1LC3N7/gladys-translink),
[gladys-octranspo](https://github.com/LM1LC3N7/gladys-octranspo),
[gladys-rtc-quebec](https://github.com/LM1LC3N7/gladys-rtc-quebec),
[gladys-ttc](https://github.com/LM1LC3N7/gladys-ttc),
[gladys-calgary-transit](https://github.com/LM1LC3N7/gladys-calgary-transit) and
[gladys-edmonton-transit](https://github.com/LM1LC3N7/gladys-edmonton-transit):
the network lives in `src/network.js`. See [CLAUDE.md](CLAUDE.md) for the
architecture and the conventions.

### Publishing a version

1. In GitHub: **Actions → Release → Run workflow**. It bumps the version
   everywhere, rolls the changelog, tags, builds the multi-arch image
   (`linux/amd64`, `linux/arm64`) and creates the GitHub Release.
2. The first time only: make the GHCR package **public**
   (`github.com/LM1LC3N7/gladys-york-region-transit/pkgs/container/gladys-york-region-transit`
   → Package settings → Change visibility). The store refuses an image it
   cannot pull.
3. Add the topic `gladys-assistant-integration` to the repository: the store
   indexer picks the integration up within the hour.

## Data and licences

- Stop list, real time and alerts: York Region Transit data, under the
  [YRT Open Data Licence 2.0](https://www.yrt.ca/en/about-us/open-data-licence-agreement.aspx)
  (use, adaptation and redistribution allowed, commercial use included; no
  endorsement implied; no logo or trademark granted; provided "as is").
- Directions and stop descriptions: [Transitous](https://transitous.org/sources/)
  (free community service; the integration sends a User-Agent naming it and
  caches every description for a day).
- Code: Apache License 2.0. Parts of `src/devices/` are adapted from
  [prohand/gladys-transport-commun-lyonnais](https://github.com/prohand/gladys-transport-commun-lyonnais)
  (Apache-2.0), see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
