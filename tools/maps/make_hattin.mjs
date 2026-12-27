// Builds data/maps/hattin-1187.yaml: the Hattin campaign, July 1187, on the travel map at 1 km a hex,
// from the springs of Saforie to Tiberias and the Sea of Galilee. Run from this folder after editing:
// npm ci && node make_hattin.mjs
//
// Sources, all plain fact, and the drawing is ours (project doc "hattin-research", after the Hattin staff
// ride on archive.org, Wikipedia, WarHistory.org and the Crusades Atlas): the towns and villages at their
// modern sites (Maskana and Hattin village only approximate), the Horns by their summit (32.8036 N,
// 35.4444 E); the lake, the hills and the roads are drawn by hand and approximate. The water the
// accounts name is at Saforie, Kafr Sabt, Tur'an, Hattin and the lake; the plateau between is dry.
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  saforie: [32.7530, 35.2797], nazareth: [32.7019, 35.3033], cresson: [32.712, 35.322], kana: [32.7469, 35.3394],
  turan: [32.7769, 35.3725], maskana: [32.787, 35.418], horns: [32.8036, 35.4444], hattin: [32.817, 35.452],
  kafrsabt: [32.742, 35.468], tiberias: [32.7944, 35.5333], lubiya: [32.784, 35.432],
  saladin: [32.750, 35.480],   // where Saladin's army stands on the 3rd (not a place)
};

// ---------- the lake (the land data counts it as land) ----------
const WATER = [
  [[32.887, 35.585], [32.870, 35.640], [32.820, 35.655], [32.770, 35.645], [32.705, 35.590], [32.720, 35.565], [32.770, 35.540], [32.810, 35.528], [32.850, 35.535], [32.875, 35.560]],   // the Sea of Galilee
];

// ---------- hills (centre, radius km) ----------
const HILLS = [
  [[32.700, 35.400], 5], [[32.690, 35.340], 3],              // the hills of Nazareth and Mount Tabor's country
  [[32.830, 35.380], 4], [[32.850, 35.440], 3],              // the Galilee hills north of the Tur'an valley
  [[32.803, 35.444], 1],                                     // the Horns of Hattin
  [[32.760, 35.500], 2],                                     // the scarp above Tiberias
];
const MOUNTAINS = [];
const WOODS = [];
const MARSH = [];

// ---------- roads (through places, in order) ----------
const ROADS = [
  ["saforie", "kana", "turan", "maskana", "lubiya", [32.790, 35.480], "tiberias"],   // the road to Tiberias the army took
  ["lubiya", "horns", "hattin", [32.830, 35.500], [32.840, 35.535]],                 // down by Hattin to the lake shore
  ["saforie", "nazareth"], ["nazareth", "cresson", "kana"],
  ["kafrsabt", [32.770, 35.500], "tiberias"], ["kafrsabt", "lubiya"], ["kafrsabt", [32.700, 35.440], [32.680, 35.420]],
];

const TOWNS = ["tiberias", "nazareth"];
const VILLAGES = ["saforie", "kana", "turan", "hattin", "kafrsabt", "lubiya", "maskana"];

const NAMES = { saforie: "Saforie (Sepphoris)", nazareth: "Nazareth", cresson: "The springs of Cresson", kana: "Kafr Kanna",
  turan: "Tur'an and its springs", maskana: "Maskana (approximate)", horns: "The Horns of Hattin", hattin: "Hattin and its springs (approximate)",
  kafrsabt: "Kafr Sabt", tiberias: "Tiberias", lubiya: "Lubiya" };
const notes = {
  saforie: "The springs where King Guy gathered the whole army of the kingdom, and where the council of 2 July was held",
  nazareth: "Near the springs of Cresson, where the Templars were beaten on 1 May 1187",
  cresson: "Where Gökböri's horse beat Gerard de Ridefort's Templars on 1 May 1187: about 150 knights and 300 foot lost",
  turan: "The springs the army passed on 3 July; not enough water for it",
  maskana: "Where the army camped on the night of 3 July, on the dry plateau, surrounded",
  horns: "Twin hilltops, an extinct volcano, beside the pass on the road down to the lake; the foot fled up them and the king's tent fell here",
  hattin: "The springs the army turned toward at midday on the 3rd, about 6 miles off, and never reached",
  kafrsabt: "Where Saladin's main army waited while he assaulted Tiberias",
  tiberias: "Raymond of Tripoli's town: Saladin took it on 2 July; his wife Eschiva held the citadel",
  lubiya: "On the road across the plateau, between Maskana and the Horns",
};

const map = buildCampaign({
  id: "hattin-1187", script: "make_hattin.mjs", title: "The Hattin campaign, July 1187, from Saforie to Tiberias",
  name: "Hattin, 1187 (Saforie to Tiberias)",
  start_date: "1187-07-03", calendar: "julian", latitude: 33, climate: "jordan_valley", climate_shift: 0,
  bounds: [35.22, 32.90, 35.66, 32.66], midLat: 32.78, hexKm: 1, coast: "drawn",
  header: [
    "Towns and villages are at their modern places, Maskana and Hattin village only approximate; the",
    "lake, the hills and the roads are drawn by hand and approximate. Water is at Saforie, Kafr Sabt,",
    "Tur'an, Hattin and the lake; the plateau between is dry.",
    "",
    "What happened, briefly: Saladin crossed the Jordan on 30 June 1187 with about 40,000 men (Wikipedia),",
    "waited at Kafr Sabt and on 2 July took Tiberias; Raymond of Tripoli's wife held the",
    "citadel. That night at Saforie Raymond argued against marching across the dry plateau; Gerard de",
    "Ridefort and Reynald of Châtillon called him a coward, and King Guy marched on the 3rd. Harassed",
    "all day, the army passed the springs of Tur'an, turned at midday toward the springs of Hattin,",
    "was barred from them and camped on the plateau without water. On the 4th it was destroyed at the",
    "Horns of Hattin. Numbers below are round figures for play inside the accounts' wide ranges.",
  ],
  places: P, names: NAMES, notes, rivers: {}, majorRivers: [], streams: [], bridges: [], fords: [],
  water: WATER, marsh: MARSH, woods: WOODS, hills: HILLS, mountains: MOUNTAINS, roads: ROADS, towns: TOWNS, villages: VILLAGES,
  kinds: { horns: "objective", tiberias: "objective", saforie: "camp", kafrsabt: "camp" },
  depots: { saforie: ["Kingdom of Jerusalem"], nazareth: ["Kingdom of Jerusalem"], kafrsabt: ["Ayyubids"], tiberias: ["Ayyubids"] },   // the springs and the lake: water as much as food
  forces: [
    { name: "The knights of the kingdom and the orders", type: "mounted", side: "Kingdom of Jerusalem", men: 1200, tools: false, at: "saforie" },
    { name: "Turcopoles and mounted sergeants", type: "mounted", side: "Kingdom of Jerusalem", men: 3000, tools: false, at: "saforie" },
    { name: "The foot of the kingdom", type: "foot", side: "Kingdom of Jerusalem", men: 10000, tools: true, at: "saforie" },
    { name: "Saladin's horse", type: "mounted", side: "Ayyubids", men: 26000, tools: false, at: "saladin" },
    { name: "Saladin's foot at Tiberias", type: "foot", side: "Ayyubids", men: 4000, tools: true, at: "tiberias" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
