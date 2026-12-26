// Builds data/maps/chippawa-1814.yaml: the opening of the Niagara campaign, July 1814, on the travel map,
// at 1 km a hex, from Lake Erie to Lake Ontario along the Niagara River. Run from this folder after
// editing: npm ci && node make_chippawa.mjs
//
// The country is the same as make_lundys_lane.mjs draws (and copied from it), three weeks earlier: the
// sources and the drawing are as that file says. Forts, villages and the battlefields are placed at
// their modern sites; the lake shores, the river, the creeks, the escarpment, woods and roads are drawn
// by hand and are approximate. The river is crossed only by boat: the crossings are marked as fords.
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  chippawa: [43.058, -79.064], lundys: [43.091, -79.094], falls: [43.079, -79.076], queenston: [43.162, -79.062],
  lewiston: [43.172, -79.030], fortgeorge: [43.248, -79.075], fortniagara: [43.262, -79.050], forterie: [42.903, -78.927],
  blackrock: [42.935, -78.888], stdavids: [43.157, -79.110], schlosser: [43.077, -79.005], decou: [43.115, -79.205],
  streets: [43.036, -79.045], newark: [43.256, -79.088], crossing_q: [43.165, -79.047], crossing_g: [43.250, -79.062],
};

// ---------- the lakes (hand-drawn shores; the map runs past them to its edges) ----------
const WATER = [
  [[43.32, -79.32], [43.200, -79.320], [43.205, -79.250], [43.225, -79.150], [43.250, -79.085], [43.262, -79.068],
   [43.268, -79.040], [43.272, -78.960], [43.282, -78.870], [43.32, -78.86]],          // Lake Ontario
  [[42.84, -79.32], [42.882, -79.320], [42.870, -79.200], [42.875, -79.060], [42.893, -78.955], [42.898, -78.930],
   [42.890, -78.900], [42.880, -78.870], [42.84, -78.86]],                              // Lake Erie
];

// ---------- the river (impassable but by boat) and creeks ----------
const RIVERS = {
  niagara: [[42.898, -78.922], [42.940, -78.925], [42.980, -78.968], [43.030, -79.010], [43.055, -79.048], [43.075, -79.066],
            [43.100, -79.062], [43.130, -79.046], "crossing_q", [43.200, -79.052], "crossing_g", [43.266, -79.062]],
  niagara_east: [[42.925, -78.905], [43.000, -78.885], [43.040, -78.930], [43.062, -78.990], [43.072, -79.040]],   // the channel east of Grand Island
  chippawa_creek: [[43.030, -79.320], [43.045, -79.200], [43.050, -79.100], [43.054, -79.055]],
};
const STREAMS = [
  [[43.190, -79.260], [43.160, -79.230], "decou", [43.140, -79.180]],                     // Twelve Mile Creek country, approximate
  [[43.200, -79.130], [43.230, -79.100], "newark"],                                       // Four Mile Creek, approximate
];
const FORDS = ["crossing_q", "crossing_g", "forterie"];   // the crossings by boat

// ---------- the Niagara escarpment (hills) and woods (centre, radius km) ----------
const HILLS = [[[43.150, -79.060], 1.2], [[43.152, -79.100], 1.5], [[43.145, -79.150], 1.8], [[43.140, -79.200], 1.8], [[43.135, -79.260], 1.8],
  [[43.150, -79.020], 1.0]];
const WOODS = [[[43.100, -79.150], 2.5], [[43.010, -79.120], 3], [[42.960, -79.050], 2.5], [[43.050, -79.250], 2.5], [[43.110, -79.000], 2],
  [[42.990, -78.980], 2]];

// ---------- roads (through places, in order) ----------
const ROADS = [
  ["forterie", [42.960, -78.950], [43.010, -79.005], "streets", "chippawa", "falls", "lundys", [43.120, -79.070], "queenston", [43.210, -79.072], "fortgeorge", "newark"],  // the Portage road
  ["lundys", [43.100, -79.150], "decou"], ["queenston", "stdavids", "decou"], ["stdavids", [43.200, -79.110], "newark"],
  ["chippawa", [43.066, -79.150], [43.062, -79.300]], ["blackrock", [42.990, -78.900], [43.050, -78.950], "schlosser", [43.110, -79.020], "lewiston", [43.230, -79.040], "fortniagara"], ["queenston", "crossing_q", "lewiston"], ["fortgeorge", "crossing_g", "fortniagara"],
];

const TOWNS = [];
const VILLAGES = ["chippawa", "queenston", "lewiston", "stdavids", "newark", "blackrock"];

const NAMES = { chippawa: "Chippawa", lundys: "Lundy's Lane", falls: "Niagara Falls", queenston: "Queenston", lewiston: "Lewiston",
  fortgeorge: "Fort George", fortniagara: "Fort Niagara", forterie: "Fort Erie", blackrock: "Black Rock", stdavids: "St. Davids",
  schlosser: "Fort Schlosser", decou: "DeCou's (approximate)", streets: "Street's Creek", newark: "Newark (burned)",
  crossing_q: "Queenston crossing", crossing_g: "Fort George crossing" };
const notes = {
  chippawa: "The British post behind Chippawa Creek, with its bridge; Riall's base until 5 July",
  lundys: "The lane over a low hill above the falls, with its churchyard: the British line and guns on 25 July",
  forterie: "Held by two weak companies; the Americans landed and took it on 3 July",
  crossing_q: "Boats over the river below the gorge, Queenston to Lewiston",
  crossing_g: "Boats over the river's mouth, Fort George to Fort Niagara",
  fortgeorge: "The British fort at the river's mouth, where Drummond landed from York",
  fortniagara: "Held by the British since December 1813",
  newark: "The town the Americans burned in December 1813",
  streets: "The Americans' camp behind the creek on 4 July; the battle was fought on the plain north of it on 5 July",
};

const map = buildCampaign({
  id: "chippawa-1814", script: "make_chippawa.mjs", title: "The opening of the Niagara campaign, July 1814, from Lake Erie to Lake Ontario",
  name: "Niagara campaign, 1814 (Fort Erie to Chippawa)",
  start_date: "1814-07-03", calendar: "gregorian", latitude: 43, climate: "great_lakes", climate_shift: -1,
  bounds: [-79.32, 43.30, -78.86, 42.86], midLat: 43.08, hexKm: 1, water: WATER,
  header: [
    "Forts, villages and the battlefield are at their modern places; the lake shores, the river,",
    "the creeks, the escarpment, woods and roads are drawn by hand and approximate. The river can",
    "be crossed only by boat, at the crossings marked as fords.",
    "",
    "What happened, briefly: on 3 July 1814 Major General Jacob Brown's American army crossed the",
    "Niagara and took Fort Erie, held by two weak companies. On the 4th Scott's brigade marched north",
    "along the portage road, drove back a British covering force, and found Riall's defences behind",
    "Chippawa Creek; he fell back to Street's Creek for the night. On the 5th Riall, thinking the",
    "Americans fewer than they were and mostly militia, crossed the Chippawa and attacked. Scott's",
    "brigade beat him on the plain between the creeks, and Riall fell back over the Chippawa and",
    "soon to Fort George. Numbers below are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["niagara", "niagara_east"], streams: STREAMS, fords: FORDS,
  woods: WOODS, hills: HILLS, roads: ROADS, towns: TOWNS, villages: VILLAGES,
  kinds: { forterie: "camp", chippawa: "objective", fortgeorge: "objective" },
  depots: { fortgeorge: ["Britain"], fortniagara: ["Britain"], chippawa: ["Britain"], forterie: ["United States"], blackrock: ["United States"] },   // where each side resupplies
  forces: [
    { name: "Scott's brigade", type: "foot", side: "United States", men: 1300, tools: true, at: "forterie" },
    { name: "Ripley's brigade", type: "foot", side: "United States", men: 1100, tools: true, at: "forterie" },
    { name: "Porter's volunteers and Iroquois", type: "foot", side: "United States", men: 1100, tools: false, at: "blackrock" },
    { name: "American artillery and dragoons", type: "mounted", side: "United States", men: 300, tools: false, at: "forterie" },
    { name: "Riall's regulars", type: "foot", side: "Britain", men: 1400, tools: true, at: "chippawa" },
    { name: "19th Light Dragoons", type: "mounted", side: "Britain", men: 70, tools: false, at: "chippawa" },
    { name: "Lincoln militia and Six Nations warriors", type: "foot", side: "Britain", men: 700, tools: false, at: "chippawa" },
    { name: "Fort George and Fort Niagara garrisons", type: "foot", side: "Britain", men: 800, tools: true, at: "fortgeorge" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
