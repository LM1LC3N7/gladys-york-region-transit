// -----------------------------------------------------------------------------
// The stop table (gtfs/) and the script that generates it.
// -----------------------------------------------------------------------------

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import {
  fold,
  normalizeRoute,
  routeLabel,
  searchStops,
  stopByCode,
  stopsNear,
} from '../src/api/stops.js';
import {
  buildRoutes,
  buildStops,
  parseCsv,
  routeLabel as gtfsRouteLabel,
  zipEntries,
} from '../scripts/update-stops.mjs';
import { tidyName } from '../src/network.js';

test('a stop code gives its name, its position and its GTFS stop_ids', () => {
  const stop = stopByCode('4461');
  assert.equal(stop.name, 'Richmond Hill Centre Platform 8');
  assert.deepEqual(stop.ids, ['4461']);
  assert.equal(stop.scheduleOnly, false);
  // A terminal has a code of its own, standing for its platforms; Transitous
  // is asked for the station.
  const station = stopByCode('10');
  assert.equal(station.name, 'Richmond Hill Centre');
  assert.ok(['4461', '9723', '4453'].every((id) => station.ids.includes(id)));
  assert.deepEqual(station.query, ['10']);
  assert.equal(stopByCode('00000'), null);
});

test('route ids become the labels riders use', () => {
  assert.equal(routeLabel('99'), '99');
  // The Viva routes have a colour for short name.
  assert.equal(routeLabel('601'), 'Viva Blue');
  assert.equal(routeLabel('60102'), 'Viva Blue B');
  // The late night Yonge route, "098|099": "|" separates the routes of a filter.
  assert.equal(routeLabel('9899'), '98-99');
  // The short names map too, with their zeros.
  assert.equal(routeLabel('099'), '99');
  assert.equal(routeLabel('nope'), null);
  assert.equal(normalizeRoute(' 099 '), '99');
  assert.equal(normalizeRoute('0'), '0');
  assert.equal(normalizeRoute('viva blue'), 'VIVA BLUE');
});

test('the stops near a point come closest first, within the radius', () => {
  const near = stopsNear({ lat: 43.840199, lon: -79.425598 }, 150);
  assert.ok(near.length > 0);
  assert.ok(near.every((stop) => stop.distance <= 150));
  assert.deepEqual(
    near.map((stop) => stop.distance),
    [...near.map((stop) => stop.distance)].sort((a, b) => a - b),
  );
  assert.equal(near[0].code, '10');
});

test('the search matches every word of the query, or the code itself', () => {
  assert.deepEqual(
    // Two stops of a crossing share a name, not a code.
    searchStops('yonge elgin mills')
      .slice(0, 2)
      .map((stop) => stop.code),
    ['9787', '9788'],
  );
  assert.equal(searchStops('4461')[0].code, '4461');
  assert.deepEqual(searchStops('   '), []);
  assert.equal(fold('Côte-des-Neiges'), 'cote des neiges');
});

test('the feed names, in capitals, read in mixed case; acronyms stay', () => {
  assert.equal(tidyName('YONGE / ELGIN MILLS'), 'Yonge / Elgin Mills');
  assert.equal(tidyName('AURORA GO STATION'), 'Aurora GO Station');
  assert.equal(tidyName('MAJOR MACKENZIE/HWY 404 (EAST)'), 'Major Mackenzie/Hwy 404 (East)');
  // A name already in mixed case is the operator's choice.
  assert.equal(tidyName('Yonge St / Elgin St'), 'Yonge St / Elgin St');
  assert.equal(stopByCode('15').name, 'Aurora GO Station');
  assert.equal(
    gtfsRouteLabel({ route_id: '603', route_short_name: 'purple', route_long_name: 'VIVA PURPLE' }),
    'Viva Purple',
  );
  assert.equal(
    gtfsRouteLabel({ route_id: '9899', route_short_name: '098|099', route_long_name: 'YONGE' }),
    '98-99',
  );
});

test('the CSV parser handles quotes, commas in fields and a byte order mark', () => {
  const rows = parseCsv('﻿stop_id,stop_name\r\n1,"Main St, ""North"""\n2,Plain\n');
  assert.deepEqual(rows, [
    { stop_id: '1', stop_name: 'Main St, "North"' },
    { stop_id: '2', stop_name: 'Plain' },
  ]);
});

test('the stop table groups the platforms of a station under its code', () => {
  const rows = parseCsv(
    [
      'stop_id,stop_code,stop_name,stop_lat,stop_lon,location_type,parent_station',
      'S,3009,RIDEAU,45.4262,-75.6917,1,',
      'A,3009,RIDEAU A,45.4261,-75.6916,0,S',
      'B,3009,RIDEAU B,45.4263,-75.6918,0,S',
      'E,,RIDEAU ENTRANCE,45.4263,-75.6918,2,S',
      'X,0513,WOODROFFE / STRANDHERD,45.27,-75.75,0,',
      'Y,0513,STRANDHERD / WOODROFFE,45.27,-75.75,0,',
      'Z,,NO CODE,45,-75,0,',
    ].join('\n'),
  );
  const stops = buildStops(rows, (row) => row.stop_name);
  assert.deepEqual(stops, [
    ['0513', 'WOODROFFE / STRANDHERD', 45.27, -75.75, ['X', 'Y'], ['X', 'Y']],
    ['3009', 'RIDEAU', 45.4262, -75.6917, ['S', 'A', 'B'], ['S']],
  ]);
  assert.equal(gtfsRouteLabel({ route_id: '1', route_short_name: '099' }), '99');
  // A network versioning its route_ids (ETS): the short name maps too.
  assert.deepEqual(
    buildRoutes([
      { route_id: '201-20786', route_short_name: '201' },
      { route_id: '201-20801', route_short_name: '201' },
      { route_id: '7', route_short_name: '7' },
    ]),
    { 7: '7', 201: '201', '201-20786': '201', '201-20801': '201' },
  );
  assert.equal(
    gtfsRouteLabel({ route_id: '2', route_short_name: '', route_long_name: 'Expo Line' }),
    'Expo Line',
  );
});

test('the ZIP reader finds a deflated file in an archive', () => {
  const name = Buffer.from('stops.txt');
  const content = Buffer.from('stop_id\n1\n');
  const data = deflateRawSync(content);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(8, 8);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(content.length, 22);
  local.writeUInt16LE(name.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(8, 10);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(content.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt32LE(0, 42);
  const centralOffset = local.length + name.length + data.length;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + name.length, 12);
  end.writeUInt32LE(centralOffset, 16);
  const zip = Buffer.concat([local, name, data, central, name, end]);
  const entries = zipEntries(zip);
  assert.equal(entries.get('stops.txt')().toString(), 'stop_id\n1\n');
  assert.throws(() => zipEntries(Buffer.alloc(40)), /Not a ZIP/);
});
