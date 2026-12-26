// Builds data/maps/waterloo-1815.yaml: the last two days of the Waterloo campaign, 17 and 18 June 1815,
// on the travel map, at 1 km a hex, from Quatre Bras and Ligny north to Waterloo and Wavre. Run from
// this folder after editing: npm ci && node make_waterloo.mjs
//
// Sources, all public domain or plain fact, and the drawing is ours:
// - towns, villages and farms are placed at their modern coordinates (facts), the farms approximately;
// - the Dyle, the brooks, the Forest of Soignes and the roads are drawn by hand through those places,
//   after the line of the modern river and roads, with the course of the campaign told in our own
//   words. They are approximate.
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  waterloo: [50.716, 4.399], msj: [50.690, 4.405], hougoumont: [50.671, 4.391], lhs: [50.679, 4.412],
  belle: [50.672, 4.414], plancenoit: [50.661, 4.432], braine: [50.683, 4.368], genappe: [50.611, 4.451],
  quatrebras: [50.571, 4.452], nivelles: [50.598, 4.324], wavre: [50.717, 4.601], ligny: [50.514, 4.578],
  sombreffe: [50.528, 4.600], ohain: [50.700, 4.469], lasne: [50.686, 4.483], ottignies: [50.665, 4.569],
  stlambert: [50.697, 4.510], frischermont: [50.676, 4.446],
};

// ---------- rivers (impassable but at a bridge, a ford or a town) and brooks ----------
const RIVERS = {
  dyle: [[50.500, 4.520], [50.560, 4.540], [50.620, 4.560], "ottignies", "wavre", [50.780, 4.620], [50.840, 4.640]],
};
const STREAMS = [
  [[50.650, 4.440], "lasne", "stlambert", [50.730, 4.560], [50.770, 4.600]],   // the Lasne brook, in its valley
  [[50.505, 4.530], "ligny", "sombreffe"],                                     // the Ligny brook
  [[50.640, 4.455], "genappe", [50.580, 4.480]],                                // the Dyle's head stream by Genappe, approximate
];

// ---------- woods and marsh (centre, radius km) ----------
const WOODS = [[[50.760, 4.430], 5], [[50.740, 4.360], 3], [[50.690, 4.450], 1.2], [[50.640, 4.400], 2], [[50.560, 4.410], 1.5]];   // the Forest of Soignes, and the woods by Paris and Frischermont
const MARSH = [];
const HILLS = [[[50.690, 4.405], 1.5]];   // the ridge of Mont-Saint-Jean

// ---------- roads (through places, in order) ----------
const ROADS = [
  ["quatrebras", "genappe", "plancenoit", "belle", "lhs", "msj", "waterloo", [50.780, 4.410], [50.840, 4.380]],   // the Brussels road
  ["nivelles", "braine", "hougoumont", "msj"], ["nivelles", "quatrebras"], ["quatrebras", "sombreffe", "ligny"],
  ["sombreffe", "ottignies", "wavre"], ["wavre", "stlambert", "lasne", "plancenoit"], ["stlambert", "ohain", "msj"],
  ["genappe", "ottignies"], ["lasne", "frischermont", "belle"],
];

const TOWNS = ["wavre", "nivelles"];
const VILLAGES = ["waterloo", "msj", "plancenoit", "braine", "genappe", "quatrebras", "ligny", "sombreffe", "ohain", "lasne", "ottignies", "stlambert"];

const NAMES = { waterloo: "Waterloo", msj: "Mont-Saint-Jean", hougoumont: "Hougoumont", lhs: "La Haye Sainte", belle: "La Belle Alliance",
  plancenoit: "Plancenoit", braine: "Braine-l'Alleud", genappe: "Genappe", quatrebras: "Quatre Bras", nivelles: "Nivelles", wavre: "Wavre",
  ligny: "Ligny", sombreffe: "Sombreffe", ohain: "Ohain", lasne: "Lasne", ottignies: "Ottignies", stlambert: "Chapelle-Saint-Lambert",
  frischermont: "Frischermont" };
const notes = {
  quatrebras: "Where Wellington's army fought Ney on 16 June, and from where it fell back north on the 17th",
  ligny: "Where Napoleon beat Blücher on 16 June",
  wavre: "Where the Prussians gathered on the 17th; on the 18th they marched west to join Wellington",
  msj: "The ridge where Wellington drew up his army on the night of the 17th",
  hougoumont: "The walled farm in front of Wellington's right, attacked all day on the 18th",
  lhs: "The farm on the Brussels road in front of Wellington's centre, which fell in the evening",
  belle: "The inn on the Brussels road by Napoleon's line",
  plancenoit: "The village on Napoleon's right flank where the Prussians attacked",
  genappe: "Where the French horse caught up with the allied rearguard on the 17th",
};

const map = buildCampaign({
  id: "waterloo-1815", script: "make_waterloo.mjs", title: "The last two days of the Waterloo campaign, June 1815, from Quatre Bras to Waterloo",
  name: "Waterloo campaign, 1815 (Quatre Bras to Waterloo)",
  start_date: "1815-06-17", calendar: "gregorian", latitude: 51, climate: "maritime", climate_shift: -1,
  bounds: [4.28, 50.80, 4.68, 50.49], midLat: 50.64, hexKm: 1,
  header: [
    "Towns and villages are at their modern places, the farms approximately; the river, the brooks,",
    "the forest and the roads are drawn by hand and are approximate.",
    "",
    "What happened, briefly: on 16 June 1815 Napoleon beat Blücher's Prussians at Ligny while Ney",
    "fought Wellington to a standstill at Quatre Bras. On the 17th, in heavy rain, Wellington fell",
    "back north up the Brussels road to the ridge of Mont-Saint-Jean, south of Waterloo, with the",
    "French horse at his heels through Genappe; the Prussians gathered at Wavre, and Grouchy followed",
    "them. On the 18th Napoleon attacked Wellington: Hougoumont, d'Erlon's corps, the great cavalry",
    "charges and the fall of La Haye Sainte. In the afternoon the Prussians came in on his right at",
    "Plancenoit, and in the evening the Imperial Guard was thrown back and the French army broke.",
    "Numbers below are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["dyle"], streams: STREAMS,
  woods: WOODS, marsh: MARSH, hills: HILLS, roads: ROADS, towns: TOWNS, villages: VILLAGES,
  kinds: { msj: "objective", hougoumont: "objective", quatrebras: "camp" },
  depots: { waterloo: ["Allies"], wavre: ["Allies"], genappe: ["French"] },   // where each side resupplies
  forces: [
    { name: "Wellington's foot", type: "foot", side: "Allies", men: 54000, tools: true, at: "quatrebras" },
    { name: "Wellington's cavalry", type: "mounted", side: "Allies", men: 14000, tools: false, at: "quatrebras" },
    { name: "Blücher's Prussians", type: "foot", side: "Allies", men: 80000, tools: true, at: "wavre" },
    { name: "Napoleon's foot", type: "foot", side: "French", men: 55000, tools: true, at: "ligny" },
    { name: "Napoleon's cavalry", type: "mounted", side: "French", men: 15000, tools: false, at: "ligny" },
    { name: "Grouchy's wing", type: "foot", side: "French", men: 33000, tools: true, at: "sombreffe" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
