// Builds data/maps/little-bighorn-1876.yaml: the valley of the Little Bighorn in June 1876 on the travel
// map, at 1 km a hex, from the Crow's Nest in the Wolf Mountains to the river's mouth on the Bighorn. Run
// from this folder after editing: npm ci && node make_little_bighorn.mjs
//
// Sources, all public domain or plain fact, and the drawing is ours:
// - Last Stand Hill and the Reno-Benteen defence site are placed at the battlefield monument's coordinates
//   (approximately); the village, the fords, the Crow's Nest and the rivers' mouth only approximately;
// - the Little Bighorn, the Bighorn, the creeks, the hills and the trails are drawn by hand through those
//   places, after the line of the modern rivers. They are approximate.
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  laststand: [45.571, -107.428], renohill: [45.535, -107.386], renoford: [45.522, -107.418], medicinetail: [45.560, -107.440],
  village: [45.555, -107.455], crowsnest: [45.418, -107.200], lonetipi: [45.495, -107.330], mouth: [45.745, -107.600],
  bighorn: [45.600, -107.630], divide: [45.440, -107.240],
};

// ---------- rivers (impassable but at a bridge, a ford or a town) and creeks ----------
const RIVERS = {
  bighorn: [[45.380, -107.640], "bighorn", [45.700, -107.620], "mouth", [45.785, -107.610]],
  littlebighorn: [[45.380, -107.400], [45.460, -107.410], "renoford", [45.545, -107.445], "medicinetail", [45.600, -107.470], [45.680, -107.540], "mouth"],
};
const STREAMS = [
  [[45.425, -107.215], "divide", "lonetipi", [45.510, -107.380], "renoford"],    // Reno (Ash) Creek, down from the divide
  [[45.540, -107.380], [45.552, -107.410], "medicinetail"],                       // Medicine Tail Coulee
];
const FORDS = ["renoford", "medicinetail", "mouth"];

// ---------- the country: open grass and sage, with hills (centre, radius km) ----------
const HILLS = [[[45.418, -107.200], 3], [[45.460, -107.250], 3], [[45.540, -107.380], 1.5], [[45.570, -107.425], 1]];
const WOODS = [[[45.540, -107.445], 1.2], [[45.600, -107.475], 1.2], [[45.650, -107.520], 1.5]];   // the cottonwoods along the river

// ---------- trails (through places, in order) ----------
const ROADS = [
  ["crowsnest", "divide", "lonetipi", "renoford", "village"],   // the regiment's way down Reno Creek
  ["lonetipi", "renohill", "medicinetail", "laststand"], ["village", "mouth"], ["renohill", "renoford"],
];

const TOWNS = [];
const VILLAGES = ["village"];

const NAMES = { laststand: "Last Stand Hill", renohill: "The Reno-Benteen hill", renoford: "Reno's ford", medicinetail: "Medicine Tail Ford",
  village: "The great village", crowsnest: "The Crow's Nest", lonetipi: "The Lone Tipi", mouth: "Mouth of the Little Bighorn",
  bighorn: "The Bighorn River", divide: "The divide (the Wolf Mountains)" };
const notes = {
  village: "About 7,000 Lakota, Cheyenne and Arapaho, with 1,500 to 2,000 warriors, camped along the west bank",
  crowsnest: "Where Custer's scouts looked down on the valley at dawn on 25 June",
  renoford: "Where Reno crossed to attack the south end of the village",
  renohill: "The bluff where Reno's and Benteen's companies held out until the 27th",
  medicinetail: "The ford Custer's companies came down to before they were driven back onto the ridge",
  laststand: "Where Custer and the last of his men were killed",
  mouth: "Where Terry and Gibbon came up on 27 June",
};

const map = buildCampaign({
  id: "little-bighorn-1876", script: "make_little_bighorn.mjs", title: "The valley of the Little Bighorn, June 1876",
  name: "Little Bighorn, 1876 (the Crow's Nest to the Bighorn)",
  start_date: "1876-06-25", calendar: "gregorian", latitude: 46, climate: "continental", climate_shift: -0.5,
  bounds: [-107.66, 45.79, -107.15, 45.38], midLat: 45.58, hexKm: 1,
  header: [
    "Last Stand Hill and the Reno-Benteen hill are at the monument's places, approximately; the village,",
    "the fords and the Crow's Nest only approximately; the rivers, creeks, hills and trails are drawn by",
    "hand and are approximate.",
    "",
    "What happened, briefly: in June 1876 three Army columns converged on the Lakota and Cheyenne who had",
    "refused to go onto the reservations. Custer's 7th Cavalry, sent ahead, crossed the divide in the",
    "night, and at dawn on the 25th his scouts saw the great village from the Crow's Nest. Fearing it",
    "would scatter, Custer attacked that day. Reno crossed the river and attacked its south end and was",
    "driven back onto the bluffs, where Benteen joined him. Custer's five companies went north along the",
    "bluffs and were destroyed. Reno and Benteen held out until the village moved away on the 26th, and",
    "Terry and Gibbon came up on the 27th. Numbers below are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["bighorn"], streams: STREAMS, fords: FORDS,
  woods: WOODS, hills: HILLS, roads: ROADS, towns: TOWNS, villages: VILLAGES,
  kinds: { laststand: "objective", crowsnest: "camp" },
  depots: { mouth: ["US Army"] },   // where each side resupplies; the village needs none on this map
  forces: [
    { name: "Custer's 7th Cavalry", type: "mounted", side: "US Army", men: 600, tools: false, at: "crowsnest" },
    { name: "The pack train", type: "foot", side: "US Army", men: 130, tools: true, at: "divide" },
    { name: "Terry and Gibbon", type: "foot", side: "US Army", men: 450, tools: true, at: "mouth" },
    { name: "The warriors of the great village", type: "mounted", side: "Lakota and Cheyenne", men: 1800, tools: false, at: "village" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
