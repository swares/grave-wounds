// Builds data/maps/chippawa-1814.yaml: the opening of the Niagara campaign, July 1814, on the travel map,
// at 1 km a hex, from Lake Erie to Lake Ontario along the Niagara River. Run from this folder after
// editing: npm ci && node make_chippawa.mjs
//
// The country is the same as make_lundys_lane.mjs draws (and copied from it), three weeks earlier: the
// sources and the drawing are as that file says. Forts, villages and the battlefields are placed at
// their modern sites; the lake shores, the river, the creeks, the escarpment, woods and roads are drawn
// by hand and are approximate. The river is crossed only by boat: the crossings are marked as fords.
import { buildCampaign } from "./campaign_lib.mjs";
import { P, WATER, RIVERS, STREAMS, FORDS, HILLS, WOODS, ROADS, TOWNS, VILLAGES, NAMES } from "./niagara_1814.mjs";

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
