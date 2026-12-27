// Builds data/maps/mansourah-1250.yaml: the crusaders' crossing of the Ashmum canal before Mansourah, February 1250,
// on the travel map at 1 km a hex. Run from this folder after editing: npm ci && node make_mansourah.mjs
//
// Sources, all plain fact, and the drawing is ours (project doc "arsuf-mansourah-research", after historyofwar.org,
// WarHistory.org and Wikipedia): the crusaders, marching up the Nile from Damietta, were stopped for weeks on
// the canal of Ashmum (the Bahr as-Saghir) opposite Mansourah, until a local man showed them a ford; the
// Egyptian camp was at Gideila, two miles from the town across the canal. Mansourah is at its modern place;
// the Damietta branch of the Nile and the canal are drawn by hand after their modern courses; the crusader
// camp, the ford and Gideila are only approximate.
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  mansourah: [31.040, 31.380], talkha: [31.053, 31.372], gideila: [31.048, 31.415], camp: [31.074, 31.425],
  ford: [31.067, 31.462], sherbin: [31.193, 31.522], dikirnis: [31.089, 31.595],
};

// ---------- the Nile and the canal (crossed only at the ford, or the Nile at its towns) ----------
const RIVERS = {
  nile: [[30.970, 31.330], [31.010, 31.355], [31.040, 31.375], [31.075, 31.400], [31.120, 31.440], [31.160, 31.490], [31.195, 31.520]],
  ashmum: [[31.046, 31.381], [31.055, 31.410], [31.062, 31.440], [31.067, 31.462], [31.075, 31.510], [31.085, 31.560], [31.090, 31.600]],
};
const FORDS = ["ford"];
const ROADS = [
  ["sherbin", [31.140, 31.470], [31.100, 31.420], "camp"],                     // the road down the Nile from Damietta
  ["camp", [31.070, 31.440], "ford"], ["ford", [31.058, 31.445], "gideila", "mansourah"],
  ["mansourah", [31.000, 31.400], [30.970, 31.420]],                           // on toward Cairo
  ["gideila", [31.060, 31.520], "dikirnis"],
];

const NAMES = { mansourah: "Mansourah", talkha: "Talkha", gideila: "The camp at Gideila (approximate)", camp: "The crusader camp (approximate)",
  ford: "The ford (approximate)", sherbin: "Sherbin", dikirnis: "Dikirnis" };
const notes = {
  mansourah: "The town on the Nile where the Egyptian army stood; Robert of Artois was killed in its streets",
  gideila: "The Egyptian camp, two miles from the town: surprised at sunrise on 8 February, and Fakhr al-Din killed",
  camp: "Where the crusaders were stopped by the canal for weeks; a small force guarded it while the army crossed",
  ford: "Shown to the crusaders by a local man; deeper than they expected, so the horses swam midstream",
};

const map = buildCampaign({
  id: "mansourah-1250", script: "make_mansourah.mjs", title: "The crossing before Mansourah, February 1250",
  name: "Mansourah, 1250 (the Ashmum canal)",
  start_date: "1250-02-07", calendar: "julian", latitude: 31, climate: "egypt_coast", climate_shift: 0,
  bounds: [31.30, 31.21, 31.62, 30.96], midLat: 31.08, hexKm: 1, coast: "drawn",
  header: [
    "Mansourah is at its modern place; the Nile's Damietta branch and the Ashmum canal are drawn by hand",
    "after their modern courses; the crusader camp, the ford and Gideila are only approximate. The canal can",
    "be crossed only at the ford.",
    "",
    "What happened, briefly: King Louis IX took Damietta in 1249 and marched up the Nile toward Cairo. The",
    "canal of Ashmum stopped him before Mansourah for weeks, until a local man showed him a ford. Before",
    "first light on 8 February 1250 the Templars and Robert of Artois's knights crossed; at sunrise Robert",
    "charged the camp at Gideila against orders, then pursued into Mansourah and was killed there with most",
    "of his men. Louis held the south bank all day. Numbers below are ours: no total for either army on the",
    "day was found, beyond one account's 70,000 Egyptians.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["nile"], streams: [], bridges: [], fords: FORDS,
  water: [], marsh: [], woods: [], hills: [], mountains: [], roads: ROADS, towns: ["mansourah", "talkha", "sherbin", "dikirnis"], villages: [],
  kinds: { mansourah: "objective", camp: "camp", gideila: "camp" },
  depots: { camp: ["Crusaders"], mansourah: ["Egyptians"] },
  forces: [
    { name: "The vanguard: Templars, Artois and the English", type: "mounted", side: "Crusaders", men: 600, tools: false, at: "camp" },
    { name: "The king's knights", type: "mounted", side: "Crusaders", men: 1400, tools: false, at: "camp" },
    { name: "The crossbowmen and foot", type: "foot", side: "Crusaders", men: 6000, tools: true, at: "camp" },
    { name: "The Egyptian army at Gideila", type: "mounted", side: "Egyptians", men: 10000, tools: false, at: "gideila" },
    { name: "The Bahriyya and the town", type: "foot", side: "Egyptians", men: 5000, tools: true, at: "mansourah" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
