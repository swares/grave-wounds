// Builds data/maps/arsuf-1191.yaml: Richard's march down the coast to Arsuf, September 1191, on the travel map
// at 1 km a hex, from Caesarea to Jaffa. Run from this folder after editing: npm ci && node make_arsuf.mjs
//
// Sources, all plain fact, and the drawing is ours (project doc "arsuf-mansourah-research", after Wikipedia and the
// Warfare History Network): the coastline is Natural Earth's 1:50m land (public domain, via the world-atlas
// package); Caesarea, Arsuf and Jaffa at their sites; the Rochetaillée (Nahr el-Falik) camp only approximate.
// The forest of Arsuf ran parallel to the shore for more than 20 km, with a plain 1.5 to 3 km wide between it
// and the sea for the last 10 km to Arsuf; the forest, the streams and the coast road are drawn by hand.
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  caesarea: [32.500, 34.892], arsuf: [32.2025, 34.8125], jaffa: [32.0539, 34.7514],
  rochetaillee: [32.285, 34.845], hadera: [32.435, 34.900],
  saladin: [32.255, 34.880],   // where Saladin's army stands in the forest on the 6th (not a place)
};

// ---------- streams, the forest (centre, radius km) ----------
const STREAMS = [
  [[32.280, 34.920], [32.283, 34.880], "rochetaillee", [32.288, 34.832]],   // the Nahr el-Falik, by the camp and its marsh
  [[32.440, 34.960], [32.437, 34.920], [32.435, 34.885]],                   // the Hadera stream
  [[32.100, 34.900], [32.095, 34.840], [32.098, 34.785]],                   // the Yarkon, north of Jaffa
];
const WOODS = [
  [[32.400, 34.930], 4], [[32.340, 34.915], 4], [[32.280, 34.905], 4], [[32.225, 34.880], 3], [[32.180, 34.880], 3],   // the forest of Arsuf
];
const MARSH = [[[32.290, 34.855], 1.5]];                                          // the marsh by the Rochetaillée camp
const HILLS = [[[32.300, 35.000], 5], [[32.200, 34.990], 5], [[32.400, 35.020], 4]];   // the foothills inland
const ROADS = [["caesarea", "hadera", "rochetaillee", [32.240, 34.825], "arsuf", [32.130, 34.790], "jaffa"]];   // the coast road

const NAMES = { caesarea: "Caesarea", arsuf: "Arsuf", jaffa: "Jaffa", rochetaillee: "The Rochetaillée camp (approximate)", hadera: "The Dead River (approximate)" };
const notes = {
  caesarea: "Richard's army left Caesarea on 1 September",
  rochetaillee: "The camp of 6 September by the Nahr el-Falik, covered by a marsh; 10 km from Arsuf",
  arsuf: "The army marched into Arsuf after the battle",
  jaffa: "Richard's goal, 15 miles beyond Arsuf: reached on 9 September",
};

const map = buildCampaign({
  id: "arsuf-1191", script: "make_arsuf.mjs", title: "Richard's march to Arsuf, September 1191, from Caesarea to Jaffa",
  name: "Arsuf, 1191 (Caesarea to Jaffa)",
  start_date: "1191-09-06", calendar: "julian", latitude: 32, climate: "mediterranean", climate_shift: 0,
  bounds: [34.70, 32.52, 35.06, 32.02], midLat: 32.27, hexKm: 1,
  header: [
    "The coastline is Natural Earth's (public domain); Caesarea, Arsuf and Jaffa are at their sites, the",
    "Rochetaillée camp only approximate; the forest of Arsuf, the streams, the marsh and the coast road are",
    "drawn by hand and approximate.",
    "",
    "What happened, briefly: after Acre fell, Richard marched south on 22 August 1191, the army in a",
    "close column with the sea on its right, harassed all the way by Saladin's horse archers. On 6",
    "September it camped by the Rochetaillée. On the 7th, on the plain between the forest of Arsuf and",
    "the sea, Saladin attacked in force; in the afternoon the Hospitallers charged, Richard sent in the",
    "rest, and Saladin's army was driven into the forest. Richard reached Jaffa on the 9th. Numbers below",
    "are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: {}, majorRivers: [], streams: STREAMS, bridges: [], fords: [],
  water: [], marsh: MARSH, woods: WOODS, hills: HILLS, mountains: [], roads: ROADS, towns: ["caesarea", "arsuf", "jaffa"], villages: [],
  kinds: { arsuf: "objective", jaffa: "objective", rochetaillee: "camp" },
  depots: { caesarea: ["Crusaders"], arsuf: ["Ayyubids"] },   // the army's last base behind it, and the town ahead (ours)
  forces: [
    { name: "Richard's knights", type: "mounted", side: "Crusaders", men: 1200, tools: false, at: "rochetaillee" },
    { name: "Richard's foot and crossbowmen", type: "foot", side: "Crusaders", men: 10000, tools: true, at: "rochetaillee" },
    { name: "Saladin's horse", type: "mounted", side: "Ayyubids", men: 22700, tools: false, at: "saladin" },
    { name: "The Bedouin and Nubian foot", type: "foot", side: "Ayyubids", men: 2500, tools: false, at: "saladin" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
