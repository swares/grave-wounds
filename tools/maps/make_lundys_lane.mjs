// Builds data/maps/lundys-lane-1814.yaml: the Niagara campaign of July 1814 on the travel map,
// at 1 km a hex, from Lake Erie to Lake Ontario along the Niagara River. Run from this folder
// after editing: npm ci && node make_lundys_lane.mjs
//
// Sources, all public domain or plain fact, and the drawing is ours:
// - forts, villages and the battlefield are placed at their modern sites (facts), Chippawa,
//   Queenston and the forts at the river's mouth nudged a little off the river to their own bank
//   at this 1 km scale;
// - the lake shores (which the land data counts as land) and the river are drawn by hand, after
//   the line of the modern shores; the creeks, the escarpment, woods and roads too. All are
//   approximate. The river is crossed only by boat: the crossings are marked as fords.
import { buildCampaign } from "./campaign_lib.mjs";
import { P, WATER, RIVERS, STREAMS, FORDS, HILLS, WOODS, ROADS, TOWNS, VILLAGES, NAMES } from "./niagara_1814.mjs";

const notes = {
  chippawa: "The American camp from 24 July, behind the creek where they had won on 5 July",
  lundys: "The lane over a low hill above the falls, with its churchyard: the British line and guns on 25 July",
  forterie: "Taken by the Americans on 3 July; their way home over the river",
  crossing_q: "Boats over the river below the gorge, Queenston to Lewiston",
  crossing_g: "Boats over the river's mouth, Fort George to Fort Niagara",
  fortgeorge: "The British fort at the river's mouth, where Drummond landed from York",
  fortniagara: "Held by the British since December 1813",
  newark: "The town the Americans burned in December 1813",
  streets: "Where the Americans beat Riall at Chippawa on 5 July",
};

const map = buildCampaign({
  id: "lundys-lane-1814", script: "make_lundys_lane.mjs", title: "The Niagara campaign of July 1814, from Lake Erie to Lake Ontario",
  name: "Niagara campaign, 1814 (Fort Erie to Fort George)",
  start_date: "1814-07-24", calendar: "gregorian", latitude: 43, climate: "great_lakes", climate_shift: -1,
  bounds: [-79.32, 43.30, -78.86, 42.86], midLat: 43.08, hexKm: 1, water: WATER,
  header: [
    "Forts, villages and the battlefield are at their modern places; the lake shores, the river,",
    "the creeks, the escarpment, woods and roads are drawn by hand and approximate. The river can",
    "be crossed only by boat, at the crossings marked as fords.",
    "",
    "What happened, briefly: in July 1814 Major General Jacob Brown's American army crossed the",
    "Niagara, took Fort Erie and beat General Riall's British at Chippawa. It pushed north to",
    "Queenston, then fell back to Chippawa. On 25 July Riall's advance guard took post on the hill",
    "at Lundy's Lane above the falls, and Lieutenant General Drummond came up from Fort George with",
    "more men. Winfield Scott's brigade attacked late in the day and was cut up in front of the",
    "British guns; in the dark the 21st Infantry rushed and took them, and the British counter-",
    "attacked again and again until near midnight. Both armies were worn out; the Americans fell",
    "back, leaving the guns, and later to Fort Erie. Numbers below are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["niagara", "niagara_east"], streams: STREAMS, fords: FORDS,
  woods: WOODS, hills: HILLS, roads: ROADS, towns: TOWNS, villages: VILLAGES,
  kinds: { chippawa: "camp", fortgeorge: "objective", forterie: "objective", fortniagara: "objective" },
  depots: { fortgeorge: ["Britain"], fortniagara: ["Britain"], chippawa: ["United States"], forterie: ["United States"] },   // where each side resupplies (project doc "depots-research")
  forces: [
    { name: "Scott's brigade", type: "foot", side: "United States", men: 1100, tools: true, at: "chippawa" },
    { name: "Ripley's brigade", type: "foot", side: "United States", men: 1200, tools: true, at: "chippawa" },
    { name: "Porter's volunteers", type: "foot", side: "United States", men: 500, tools: false, at: "chippawa" },
    { name: "American dragoons", type: "mounted", side: "United States", men: 100, tools: false, at: "chippawa" },
    { name: "Riall's advance guard", type: "foot", side: "Britain", men: 1000, tools: true, at: "queenston" },
    { name: "British light dragoons", type: "mounted", side: "Britain", men: 200, tools: false, at: "queenston" },
    { name: "Drummond's column", type: "foot", side: "Britain", men: 1500, tools: true, at: "fortgeorge" },
    { name: "Fort Niagara garrison", type: "foot", side: "Britain", men: 600, tools: true, at: "fortniagara" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
