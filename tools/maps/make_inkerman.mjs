// Builds data/maps/inkerman-1854.yaml: the country east of Sevastopol in November 1854 on the travel map,
// at 1 km a hex, from the city to the Tchernaya and Balaklava. Run from this folder after editing:
// npm ci && node make_inkerman.mjs
//
// Sources, all public domain or plain fact, and the drawing is ours:
// - the city, Inkerman and Balaklava are placed at their modern coordinates (facts); Home Ridge, Shell
//   Hill, the camps and the heights only approximately;
// - the roadstead (which the land data may count as land at this scale) is drawn by hand; the
//   Tchernaya, the ravines, the heights and the roads are drawn by hand through those places. All are
//   approximate.
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  sevastopol: [44.612, 33.525], inkerman: [44.613, 33.608], balaklava: [44.500, 33.600], kadikoi: [44.515, 33.590],
  homeridge: [44.588, 33.582], shellhill: [44.598, 33.576], britishcamp: [44.575, 33.565], sapoune: [44.560, 33.585],
  mackenzie: [44.630, 33.650], chorgun: [44.530, 33.720], traktir: [44.545, 33.680], bridge: [44.608, 33.612],
  siege: [44.590, 33.530], fedyukhin: [44.555, 33.650],
};

// ---------- water: the roadstead of Sevastopol ----------
const WATER = [
  [[44.640, 33.440], [44.640, 33.605], [44.622, 33.605], [44.620, 33.540], [44.618, 33.440]],
];

// ---------- rivers (impassable but at a bridge, a ford or a town) and brooks ----------
const RIVERS = {
  tchernaya: [[44.520, 33.760], "chorgun", "traktir", [44.575, 33.640], [44.600, 33.618], "bridge", [44.621, 33.604]],
};
const STREAMS = [];
const FORDS = ["traktir", "bridge", "chorgun"];

// ---------- the heights (centre, radius km) ----------
const HILLS = [[[44.590, 33.580], 1.5], [[44.598, 33.576], 0.8], [[44.560, 33.585], 2.5], [[44.630, 33.650], 3], [[44.555, 33.650], 1.5]];
const WOODS = [[[44.620, 33.680], 2.5], [[44.585, 33.610], 1.2]];
const MARSH = [[[44.590, 33.640], 1.0]];

// ---------- roads (through places, in order) ----------
const ROADS = [
  ["mackenzie", "bridge", "homeridge", "britishcamp", "sapoune", "kadikoi", "balaklava"],   // the post road, by the Inkerman bridge
  ["sevastopol", "siege", "britishcamp"], ["mackenzie", "traktir", "kadikoi"], ["chorgun", "traktir"], ["sevastopol", "shellhill", "homeridge"],
];

const TOWNS = ["sevastopol", "balaklava"];
const VILLAGES = ["inkerman", "kadikoi", "chorgun"];

const NAMES = { sevastopol: "Sevastopol", inkerman: "Inkerman (ruins)", balaklava: "Balaklava", kadikoi: "Kadikoi", homeridge: "Home Ridge",
  shellhill: "Shell Hill", britishcamp: "The British camps", sapoune: "The Sapoune heights", mackenzie: "Mackenzie Heights",
  chorgun: "Chorgun", traktir: "Traktir bridge", bridge: "Inkerman bridge", siege: "The siege lines", fedyukhin: "Fedyukhin heights" };
const notes = {
  homeridge: "The British 2nd Division's camp, attacked in fog on 5 November",
  shellhill: "Where the Russians placed their heavy guns on 5 November",
  bridge: "The bridge over the Tchernaya where Pavlov's column was held up two hours for repairs",
  sevastopol: "The besieged city, from which Soimonov's column marched before dawn",
  sapoune: "Where Bosquet's French Corps of Observation lay, a mile south of the Guards",
  chorgun: "Where Gorchakov's force threatened Balaklava to hold the French back",
};

const map = buildCampaign({
  id: "inkerman-1854", script: "make_inkerman.mjs", title: "East of Sevastopol, November 1854, from the city to the Tchernaya",
  name: "Inkerman, 1854 (Sevastopol to the Tchernaya)",
  start_date: "1854-11-04", calendar: "gregorian", latitude: 45, climate: "continental", climate_shift: -1,
  bounds: [33.45, 44.66, 33.78, 44.48], midLat: 44.57, hexKm: 1, water: WATER,
  header: [
    "The city, Inkerman and Balaklava are at their modern places; Home Ridge, Shell Hill, the camps",
    "and the heights only approximately; the roadstead, the river, the heights and the roads are drawn",
    "by hand and are approximate.",
    "",
    "What happened, briefly (dates Gregorian; the Russians reckoned them twelve days earlier): in",
    "the autumn of 1854 the British and French besieged Sevastopol from the south, with too few men",
    "to hold the whole line. Menshikov, reinforced, planned to break the British right on the",
    "Inkerman ridge: Soimonov's column was to march from the city and Pavlov's from across the",
    "Tchernaya, while Gorchakov threatened Balaklava. On 5 November, in fog, the 2nd Division and",
    "the reinforcements sent to it held Home Ridge through a morning of confused fighting until",
    "Bosquet's French came up, and the Russians withdrew. Numbers below are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["tchernaya"], streams: STREAMS, fords: FORDS,
  woods: WOODS, marsh: MARSH, hills: HILLS, roads: ROADS, towns: TOWNS, villages: VILLAGES,
  kinds: { homeridge: "objective", britishcamp: "camp" },
  depots: { balaklava: ["Allies"], sevastopol: ["Russians"], mackenzie: ["Russians"] },   // where each side resupplies
  forces: [
    { name: "British 2nd Division", type: "foot", side: "Allies", men: 3000, tools: true, at: "homeridge" },
    { name: "The Guards and the 4th and Light Divisions", type: "foot", side: "Allies", men: 7000, tools: true, at: "britishcamp" },
    { name: "Bosquet's Corps of Observation", type: "foot", side: "Allies", men: 10000, tools: true, at: "sapoune" },
    { name: "Soimonov's column", type: "foot", side: "Russians", men: 19000, tools: true, at: "sevastopol" },
    { name: "Pavlov's column", type: "foot", side: "Russians", men: 16000, tools: true, at: "mackenzie" },
    { name: "Gorchakov's force", type: "foot", side: "Russians", men: 20000, tools: true, at: "chorgun" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
