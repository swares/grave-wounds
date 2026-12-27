// Builds data/maps/poitiers-1356.yaml: the last days of the Black Prince's chevauchée, September 1356, on the travel
// map at 1 km a hex, from Chauvigny to Poitiers and Nouaillé. Run from this folder after editing:
// npm ci && node make_poitiers.mjs
//
// Sources, all plain fact, and the drawing is ours (project doc "hundred-years-ii-research", after historyofwar.org,
// britishbattles.com and Wikipedia): the Prince camped on the night of the 17th near Maupertuis, south of Poitiers,
// with King John's army close by; the battle was fought about 5 miles (8 km) south of Poitiers above the Miosson.
// Towns and villages at their modern places; the Clain, the Vienne, the Miosson and the roads drawn by hand.
import { buildCampaign } from "./campaign_lib.mjs";

const P = {
  poitiers: [46.5802, 0.3404], maupertuis: [46.515, 0.415], nouaille: [46.5108, 0.4253], chauvigny: [46.5686, 0.6467],
  lussac: [46.4040, 0.7270], savigny: [46.505, 0.480], vivonne: [46.4278, 0.2626], ligugé: [46.5208, 0.3317],
  french: [46.540, 0.390],   // where King John's army stands on the 18th (not a place)
};
const RIVERS = {
  clain: [[46.400, 0.270], [46.428, 0.262], [46.470, 0.300], [46.521, 0.332], [46.560, 0.335], [46.580, 0.345], [46.640, 0.360]],
  vienne: [[46.400, 0.740], [46.480, 0.690], [46.568, 0.650], [46.640, 0.600]],
};
const STREAMS = [[[46.470, 0.520], [46.495, 0.470], [46.508, 0.430], [46.525, 0.390], [46.545, 0.345]]];   // the Miosson, past Nouaillé to the Clain
const WOODS = [[[46.505, 0.440], 2], [[46.480, 0.400], 3], [[46.540, 0.520], 3]];
const ROADS = [
  ["chauvigny", [46.565, 0.520], [46.572, 0.430], "poitiers"], ["poitiers", "french", "maupertuis", "nouaille", "savigny", "lussac"],
  ["poitiers", "ligugé", "vivonne"], ["chauvigny", "lussac"],
];
const NAMES = { poitiers: "Poitiers", maupertuis: "Maupertuis (approximate)", nouaille: "Nouaillé", chauvigny: "Chauvigny", lussac: "Lussac",
  savigny: "Savigny-l'Évescault", vivonne: "Vivonne", ligugé: "Ligugé" };
const notes = {
  poitiers: "The city John's army came to; the battle was fought about 5 miles (8 km) to the south",
  maupertuis: "Where the Prince camped on the night of the 17th, and the battlefield",
  nouaille: "The abbey village on the Miosson, beside the Prince's position",
};
const map = buildCampaign({
  id: "poitiers-1356", script: "make_poitiers.mjs", title: "The Poitiers campaign, September 1356, from Chauvigny to Poitiers",
  name: "Poitiers, 1356 (Chauvigny to Nouaillé)",
  start_date: "1356-09-17", calendar: "julian", latitude: 47, climate: "maritime", climate_shift: 0,
  bounds: [0.22, 46.65, 0.76, 46.39], midLat: 46.52, hexKm: 1,
  header: [
    "Towns and villages are at their modern places, Maupertuis only approximate; the Clain, the Vienne, the",
    "Miosson, the woods and the roads are drawn by hand and approximate.",
    "",
    "What happened, briefly: in August 1356 the Black Prince rode north from Bordeaux on a great raid. Turning",
    "back toward Bordeaux in September with his plunder, he was overtaken south of Poitiers by King John's",
    "army, and camped on the night of the 17th near Maupertuis. On the 19th he beat the French there and took",
    "the King prisoner. Numbers below are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["vienne"], streams: STREAMS, bridges: [], fords: [],
  water: [], marsh: [], woods: WOODS, hills: [], mountains: [], roads: ROADS, towns: ["poitiers", "chauvigny", "lussac", "vivonne"], villages: ["nouaille", "maupertuis", "savigny", "ligugé"],
  kinds: { maupertuis: "objective", poitiers: "camp" },
  depots: { nouaille: ["Anglo-Gascons"], poitiers: ["French"] },
  forces: [
    { name: "The Prince's men-at-arms", type: "foot", side: "Anglo-Gascons", men: 3600, tools: true, at: "maupertuis" },
    { name: "The Prince's archers", type: "foot", side: "Anglo-Gascons", men: 2000, tools: true, at: "maupertuis" },
    { name: "The Gascon horse", type: "mounted", side: "Anglo-Gascons", men: 160, tools: false, at: "nouaille" },
    { name: "King John's men-at-arms", type: "foot", side: "French", men: 13000, tools: true, at: "french" },
    { name: "The marshals' horse", type: "mounted", side: "French", men: 300, tools: false, at: "french" },
    { name: "The crossbowmen", type: "foot", side: "French", men: 2000, tools: false, at: "french" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
