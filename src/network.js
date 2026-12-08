// -----------------------------------------------------------------------------
// The transit network this integration serves: York Region Transit (YRT),
// with its Viva rapid transit lines.
//
// Everything that names the operator, its feeds or its lines lives here, so
// the rest of the code reads "the network", "the bike share", "the lines" —
// and the sister integrations (TransLink, OC Transpo, RTC Québec, TTC,
// Calgary Transit, ETS Edmonton) differ from this one by this file, their
// gtfs/ folder and their texts, not by their logic.
// -----------------------------------------------------------------------------

/** The YRT real-time server: open GTFS-Realtime feeds, no key. */
const FEEDS = 'https://rtu.york.ca/gtfsrealtime';

/** Words of the stop names that stay in capitals once tidied. */
const ACRONYMS = new Set(['GO', 'SS', 'HS', 'PS', 'YRT', 'VMC', 'TTC', 'II', 'III']);

/**
 * A name of the feed, written in capitals ("YONGE / ELGIN MILLS"), as riders
 * read it in the YRT app: "Yonge / Elgin Mills". A name already in mixed
 * case is kept.
 * @param {string} text
 */
export function tidyName(text) {
  const value = String(text ?? '').trim();
  if (/[a-z]/.test(value)) return value;
  return value
    .toLowerCase()
    .replace(/(^|[\s/(&-])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase())
    .replace(/\b\p{L}+\b/gu, (word) =>
      ACRONYMS.has(word.toUpperCase()) ? word.toUpperCase() : word,
    );
}

export const NETWORK = {
  /** The operator, as riders call it. */
  operator: 'YRT',
  /** The device names start with it: "YRT – Richmond Hill Centre". */
  stopPrefix: 'YRT – ',
  /** The language of the texts when the user did not choose one. */
  defaultLanguage: 'en',

  /**
   * The static GTFS the stop table (gtfs/stops.json, gtfs/routes.json) is
   * generated from, by `npm run update-stops`. YRT hands its own archive out
   * behind a form (yrt.ca, "YRT GTFS Data"); the Mobility Database keeps the
   * latest copy of the same feed (mdb-728) at a stable public address. The
   * YRT Open Data Licence 2.0 allows the copy and the redistribution.
   */
  gtfs: {
    url: 'https://files.mobilitydatabase.org/mdb-728/latest.zip',
    // The feed writes the names in capitals: tidied once, here.
    stopName: (row) => tidyName(row.stop_name),
    // Every stop of the feed is a YRT stop (stop_code equals stop_id).
    keepStop: () => true,
    // Every route, Viva included, is in the TripUpdates.
    scheduleOnlyRoutes: [],
    /**
     * The label riders read: the Viva routes have a colour for short name
     * ("blue", "purple A"), shown "Viva Blue", "Viva Purple A"; the late
     * night Yonge route ("098|099") becomes "98-99", as "|" separates the
     * routes of a filter. Other routes take the default label.
     * @param {Record<string, string>} route a row of routes.txt
     * @returns {string | null}
     */
    routeLabel: (route) => {
      const short = (route.route_short_name ?? '').trim();
      if (/^viva\b/i.test(route.route_long_name ?? '') && /^[a-z]/i.test(short)) {
        return `Viva ${short.charAt(0).toUpperCase()}${short.slice(1)}`;
      }
      if (short.includes('|')) {
        return short
          .split('|')
          .map((part) => part.replace(/^0+(?=.)/, ''))
          .join('-');
      }
      return null;
    },
  },

  /** Transitous ids are the GTFS ids behind this prefix: `ca-on-York-Region-Transit_9700`. */
  transitousPrefix: 'ca-on-York-Region-Transit_',

  /**
   * The YRT real time, open: no key, no account. The GTFS-Realtime
   * TripUpdates cover every route with the stop_ids, trip_ids and route_ids
   * of the static GTFS; the service alerts come from `ServiceAlerts`.
   */
  realtime: {
    keyless: true,
    keyLabel: null,
    portal: 'https://www.yrt.ca/en/about-us/open-data.aspx',
    tripUpdatesUrl: `${FEEDS}/TripUpdates`,
    alertsUrl: `${FEEDS}/ServiceAlerts`,
    /**
     * The request of one feed: nothing to add.
     * @param {string} url
     */
    authorize: (url) => ({ url, headers: {} }),
  },

  /**
   * The Viva rapid transit lines whose alerts make the "lines" device.
   * `routeIds` are the GTFS route_id values (a branch has a route of its
   * own: 60102 is Viva Blue B). The `id` keys are forever: Gladys keys the
   * features, the history and the scenes on them.
   */
  lines: [
    { id: 'blue', routeIds: ['601', '60102'], name: { en: 'Viva Blue', fr: 'Viva Bleue' } },
    { id: 'purple', routeIds: ['603', '60301'], name: { en: 'Viva Purple', fr: 'Viva Violette' } },
    { id: 'orange', routeIds: ['605'], name: { en: 'Viva Orange', fr: 'Viva Orange' } },
    { id: 'yellow', routeIds: ['607'], name: { en: 'Viva Yellow', fr: 'Viva Jaune' } },
  ],
  /** "Viva" in the device and widget names. */
  linesName: { en: 'Viva', fr: 'Viva' },

  /** York Region has no docked bike share. */
  bike: null,

  /** The search example of the "Find a stop" answers: a network landmark. */
  examples: { search: 'Richmond Hill Centre' },
};
