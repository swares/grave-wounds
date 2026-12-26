// Builds data/maps/salamanca-1812.yaml: the last days of the Salamanca campaign, July 1812, on the
// travel map, at 1 km a hex, south and east of Salamanca on the Tormes. Run from this folder after
// editing: npm ci && node make_salamanca.mjs
//
// Sources, all public domain or plain fact, and the drawing is ours:
// - towns and villages are placed at their modern coordinates (facts); the two Arapiles hills are
//   placed approximately;
// - the Tormes, the brooks, the woods and the roads are drawn by hand through those places, after the
//   line of the modern river and roads, with the course of the campaign told in our own words. They
//   are approximate.
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  salamanca: [40.965, -5.664], losarapiles: [40.895, -5.645], miranda: [40.887, -5.690], aldeatejada: [40.917, -5.690],
  calvarisa: [40.904, -5.588], alba: [40.825, -5.512], huerta: [40.990, -5.543], carbajosa: [40.933, -5.648],
  santamarta: [40.948, -5.627], calvarrasa: [40.947, -5.553], garcia: [40.893, -5.428], pelagarcia: [40.900, -5.620],
  encina: [40.960, -5.480], tejares: [40.955, -5.690],
};

// ---------- rivers (impassable but at a bridge, a ford or a town) and brooks ----------
const RIVERS = {
  tormes: [[40.800, -5.500], "alba", [40.880, -5.495], [40.950, -5.505], "encina", "huerta", [40.965, -5.590], "santamarta", "salamanca", "tejares", [40.990, -5.745]],
};
const STREAMS = [
  [[40.870, -5.600], "pelagarcia", [40.930, -5.615], "santamarta"],    // the Ribera de Pelagarcía, behind the British line on 21 July
  [[40.870, -5.720], "miranda", "aldeatejada", "tejares"],              // the brook by Aldeatejada
];
const FORDS = ["huerta", "encina", "alba", "santamarta"];

// ---------- woods and marsh (centre, radius km) ----------
const WOODS = [[[40.880, -5.610], 2], [[40.860, -5.560], 2.5], [[40.850, -5.470], 2.5], [[40.920, -5.520], 1.5]];
const MARSH = [];
const HILLS = [[[40.889, -5.640], 0.6], [[40.896, -5.632], 0.5], [[40.888, -5.670], 1.2]];   // the Greater and Lesser Arapiles, and the ridge west of them

// ---------- roads (through places, in order) ----------
const ROADS = [
  ["salamanca", "tejares", "aldeatejada", "miranda"],              // towards Ciudad Rodrigo
  ["salamanca", "carbajosa", "losarapiles"], ["salamanca", "santamarta", "calvarrasa", "huerta"], ["huerta", "encina", "alba"],
  ["calvarrasa", "calvarisa", "losarapiles"], ["losarapiles", "miranda"], ["calvarisa", "alba"], ["alba", "garcia"],
];

const TOWNS = ["salamanca", "alba"];
const VILLAGES = ["losarapiles", "miranda", "aldeatejada", "calvarisa", "huerta", "carbajosa", "santamarta", "calvarrasa", "garcia", "encina", "tejares"];

const NAMES = { salamanca: "Salamanca", losarapiles: "Los Arapiles", miranda: "Miranda de Azán", aldeatejada: "Aldeatejada",
  calvarisa: "Calvarisa de Arriba", alba: "Alba de Tormes", huerta: "Huerta", carbajosa: "Carbajosa de la Sagrada",
  santamarta: "Santa Marta de Tormes", calvarrasa: "Calvarrasa de Abajo", garcia: "Garcihernández", pelagarcia: "Ribera de Pelagarcía",
  encina: "La Encina", tejares: "Tejares" };
const notes = {
  salamanca: "The city Wellington had taken in June; the 3rd Division was north of the Tormes here until the 22nd",
  losarapiles: "The village between the two Arapiles hills, where Leith's division waited in the dead ground",
  miranda: "Where Thomières was marching when Pakenham fell on him",
  aldeatejada: "Where Pakenham's 3rd Division waited unseen by 14:00 on the 22nd",
  calvarisa: "Marmont's camp on the morning of the 22nd",
  huerta: "Where Marmont crossed the Tormes on the 21st",
  alba: "The ford the French escaped by in the night; the Spanish detachment meant to hold it had been withdrawn",
  garcia: "Where the King's German Legion dragoons broke two French squares on the 23rd",
};

const map = buildCampaign({
  id: "salamanca-1812", script: "make_salamanca.mjs", title: "The last days of the Salamanca campaign, July 1812, on the Tormes",
  name: "Salamanca campaign, 1812 (the Tormes)",
  start_date: "1812-07-21", calendar: "gregorian", latitude: 41, climate: "mediterranean", climate_shift: -1,
  bounds: [-5.75, 41.02, -5.40, 40.80], midLat: 40.91, hexKm: 1,
  header: [
    "Towns and villages are at their modern places, the two Arapiles approximately; the river, brooks,",
    "woods and roads are drawn by hand and are approximate.",
    "",
    "What happened, briefly: through July 1812 Wellington and Marmont manoeuvred along the Douro and",
    "then south. On 21 July Marmont crossed the Tormes at Huerta and La Encina; the British held a",
    "line behind the Ribera de Pelagarcía, south-east of Salamanca. After a stormy night, on the",
    "22nd the French seized the Greater Arapile and marched west along the ridge beyond it, meaning",
    "to cut Wellington off from the Ciudad Rodrigo road. Their divisions strung out, and Wellington",
    "attacked: Pakenham from Aldeatejada against the head of the column, Leith and Le Marchant's",
    "dragoons against Maucune, Cole and Pack against the Arapiles. The French army broke and escaped",
    "in the night by the ford at Alba de Tormes. Numbers below are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["tormes"], streams: STREAMS, fords: FORDS,
  woods: WOODS, marsh: MARSH, hills: HILLS, roads: ROADS, towns: TOWNS, villages: VILLAGES,
  kinds: { losarapiles: "objective", calvarisa: "camp" },
  depots: { salamanca: ["Allies"], huerta: ["French"] },   // where each side resupplies
  forces: [
    { name: "Wellington's foot", type: "foot", side: "Allies", men: 36000, tools: true, at: "losarapiles" },
    { name: "Pakenham's 3rd Division", type: "foot", side: "Allies", men: 5800, tools: true, at: "salamanca" },
    { name: "Allied cavalry", type: "mounted", side: "Allies", men: 4000, tools: false, at: "pelagarcia" },
    { name: "Marmont's foot", type: "foot", side: "French", men: 41000, tools: true, at: "calvarisa" },
    { name: "Boyer's dragoons and Curto's light horse", type: "mounted", side: "French", men: 3400, tools: false, at: "calvarisa" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
