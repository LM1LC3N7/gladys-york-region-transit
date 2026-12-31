# York Region Transit

The **next YRT and Viva departures** in real time and the **status of the
Viva lines** near your home, in Gladys.

Unofficial integration: it is not affiliated with, nor endorsed by, York
Region Transit (YRT) or the Regional Municipality of York. It carries no YRT
or Viva logo: the YRT Open Data Licence does not cover them.

It was tested against the live YRT feeds, not yet in a real home: tell us on
the Gladys forum how it behaves for you.

## Get started in 3 steps

No technical knowledge is needed, and no account: there is **nothing to
create, no key**.

1. **Check the address of your house in Gladys**: _Settings → Houses_. The
   house must have a position on the map. The integration uses it to find the
   stops near you. The position stays in your Gladys.
2. **Install the integration** from the integration catalog, and accept the
   access to the house location. Open its configuration page and press
   **Save**, without filling anything in.
3. Open the **Discover** tab of the integration. The 3 stops closest to your
   home are offered there, with their name and the direction of their routes,
   e.g. "YRT – Richmond Hill Centre Platform 8 (99 → Bernard Terminal - NB)",
   as well as the **YRT – Viva** device. Press **Add** on each one you want.

That's it. You now get the **next departures** at each stop and the status of
the Viva lines.

The message at the top of the configuration page tells you what to do next.
For example: "Ready: 3 stops and the lines to add. Open the Discover tab…".

Device names start with **YRT –**, so they are easy to find in the device
list of Gladys. You can rename them freely in Gladys.

### Showing the departures on the dashboard

1. Open the dashboard, then press **Edit**.
2. Add a widget and choose **YRT departures**.
3. Choose the stop, then save.

The **Viva line status** widget is added the same way.

Departures tracked in real time are green. Scheduled times carry a **~** and
are grey: "~12 min" means "scheduled in 12 minutes".

## Where the departures come from

- **Buses and Viva**: the YRT real-time predictions (GTFS-Realtime, open, no
  key), read once a minute for all your stops at once.
- **Directions and stop descriptions**: Transitous, a free community
  service, asked about once a day per stop (a restart of the integration
  asks again).
- **Viva line status**: the YRT service alerts, read every 2 minutes.

When a YRT server answers with an error, is overloaded (HTTP 429, 5xx) or does
not answer, the integration leaves it alone for a minute, then 2, 4… up to 6
hours, or longer if the server asks for it (`Retry-After`, capped at 6 hours).
This pause survives a restart of the integration. One failed read changes
nothing on the devices; after about 3 minutes of failures (3 failed reads in a
row at least), they show 999 and an empty route (stops), `Unknown` (Viva lines)
and “No data right now” in the summary, and the status line of the integration
says when the next try is, until the next good read. The widgets and the scene
actions say it too.

## Watching other stops (work, school…)

For a stop far from home:

1. At the bottom of the configuration page, press **Find a stop**. Type a
   street, a terminal or the stop number, e.g. "Richmond Hill Centre" or
   "Yonge Elgin Mills".
2. The answer lists the stops with their number and the direction of their
   routes, e.g. `4461 — Richmond Hill Centre Platform 8 (99 → Bernard
Terminal - NB)`.
3. Copy the number (`4461`) in **Stops**, save, then add the stop in the
   **Discover** tab.

The number is the one written on the YRT stop sign. A terminal has a number
of its own for all its platforms (Richmond Hill Centre is `10`), and each
platform has its own (Platform 8 is `4461`).

### Going further

The **Stops** field accepts several numbers separated by commas, a route
filter after `@` and a name after `:`.

| Entry                 | Meaning                                   |
| --------------------- | ----------------------------------------- |
| `4461`                | every route calling at stop 4461          |
| `4461@99`             | route 99 only                             |
| `4461@99\|86`         | routes 99 and 86                          |
| `4461@99:Bus to work` | route 99, displayed as "Bus to work"      |
| `9723@Viva Blue`      | Viva Blue at Richmond Hill Centre (not B) |
| `4461@98-99`          | the late night Yonge route (98/99)        |

Viva routes are named the way they are signed: `Viva Blue`, `Viva Blue B`,
`Viva Purple`, `Viva Purple A`, `Viva Orange`, `Viva Yellow`.

## What each device holds

**Stop:**

- **Next departure**, **Departure 2**…: the minutes to wait. 999 means no
  departure is coming.
- **Next departure route**…: the route ("99", "Viva Blue").
- **Next departures**: a summary, e.g. `99 3 min · Viva Blue 11 min`.

**Viva:** for each line (Blue, Purple, Orange, Yellow), a **status**
(`Normal`, `Disrupted`, `Notice` or `Unknown`) and the **message** of the
YRT alert. No service, reduced service or major delays are a disruption; a
detour or any other announcement is a notice. Alerts about a single stop do
not change the status of a line. `Unknown`: the YRT alerts feed is more than
10 minutes old, or has not been read for a while.

## Scenes

**Triggers:**

- **Departure approaching**: a departure gets under 1, 2, 3, 5, 10 or 15
  minutes. Example: "when the 99 is 5 minutes away, turn the hall light on".
- **Line status changed**: a line is disrupted, gets back to normal, or
  receives a notice. Example: "if Viva Blue is disrupted, send me a message".

**Actions:**

- **Read the next departures**: e.g. a message every morning "Your 99 comes in
  {{minutes}} minutes".
- **Read a line status**: returns the status, the YRT message and `normal`
  (true or false).

## Troubleshooting

| Message or symptom                                | What to do                                                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| "set the address of your house"                   | _Settings → Houses_: place the house on the map, then save the configuration of the integration again. |
| "Gladys did not share the location of your house" | Reinstall the integration and accept the location access, or type stop numbers.                        |
| Nothing in the Discover tab                       | Read the message of the configuration page: it says what is missing.                                   |
| "Stop … is not in the YRT stop list"              | Check the number on the sign. A brand new stop comes with the next version of the integration.         |
| "YRT did not answer well lately: next try in …"   | Nothing to do: the integration tries again by itself at that time; the devices show 999 / `Unknown`.   |
| A stop stays at 999                               | No departure coming (at night), or a route filter matching no route of the stop.                       |

## Privacy, data and licences

- The house location is only used to look the nearby stops up, in the stop
  list shipped with the integration: it is sent nowhere.
- Contains public transit Information made available under YRT's Open Data
  Licence ([YRT Open Data Licence](https://www.yrt.ca/en/about-us/open-data-licence-agreement.aspx)):
  the stop list (from the YRT static GTFS, through the copy kept by the
  [Mobility Database](https://mobilitydatabase.org/feeds/gtfs/mdb-728),
  updated with every version), the real time and the alerts. The data comes
  "as is", without any guarantee from YRT.
- YRT and Viva are names of the Regional Municipality of York; this
  integration is unofficial, not affiliated with nor endorsed by it.
- Directions and stop descriptions: [Transitous](https://transitous.org/sources/),
  a free community service, from the YRT data.
- Integration code: Apache 2.0 licence.
