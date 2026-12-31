// Builds data/maps/mars-la-tour-1870.yaml: the country west of Metz in August 1870 on the travel map, at 1 km a
// hex, from the Moselle to Mars-la-Tour. Run from this folder after editing: npm ci && node make_mars_la_tour.mjs
//
// Sources, all plain fact, and the drawing is ours: the towns and villages are at their modern places,
// approximately; the Moselle, the woods and the roads are drawn by hand through them and are approximate. On
// 15 and 16 August the German Second Army crossed the Moselle south of Metz (at Novéant among other places)
// and came up through Gorze onto the plateau, where III Corps ran into Bazaine's army on the road from Metz to
// Verdun by Gravelotte, Rezonville, Vionville and Mars-la-Tour (Wikipedia, "Battle of Mars-la-Tour").
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  metz: [49.120, 6.176], gravelotte: [49.111, 6.026], rezonville: [49.103, 5.985], vionville: [49.098, 5.920],
  flavigny: [49.088, 5.945], marslatour: [49.103, 5.873], tronville: [49.083, 5.880], gorze: [49.054, 6.000],
  noveant: [49.026, 6.050], ars: [49.075, 6.073], moulins: [49.100, 6.105],
};

// ---------- rivers (impassable but at a bridge, a ford or a town) and streams ----------
const RIVERS = {
  moselle: [[49.000, 6.075], "noveant", "ars", [49.095, 6.110], "metz", [49.170, 6.170]],
};
const STREAMS = [
  [[49.060, 5.990], "gorze", [49.045, 6.040], "noveant"],    // the Gorze brook, down its valley to the Moselle
  [[49.120, 6.020], "gravelotte", [49.100, 6.060], "ars"],   // the Mance ravine, down to the river at Ars
];
const FORDS = ["noveant", "ars"];   // the bridges at Novéant and Ars

// ---------- the country: open fields on the plateau, woods on the slopes above the Moselle (centre, radius km) ----------
const HILLS = [[[49.080, 6.040], 2], [[49.040, 6.020], 2]];
const WOODS = [[[49.075, 6.010], 2.5], [[49.040, 5.985], 2], [[49.085, 5.900], 1], [[49.120, 6.060], 1.5]];   // the Bois des Ognons and the woods round Gorze, the Tronville copses, the Bois de Génivaux

// ---------- roads (through places, in order) ----------
const ROADS = [
  ["metz", "moulins", "gravelotte", "rezonville", "vionville", "marslatour"],   // the road from Metz to Verdun
  ["noveant", "gorze", "flavigny", "vionville"], ["gorze", "rezonville"], ["noveant", "ars", "moulins"], ["marslatour", "tronville", "gorze"],
];
const TOWNS = ["metz"];
const VILLAGES = ["gravelotte", "rezonville", "vionville", "flavigny", "marslatour", "tronville", "gorze", "noveant", "ars", "moulins"];

const NAMES = { metz: "Metz", gravelotte: "Gravelotte", rezonville: "Rezonville", vionville: "Vionville", flavigny: "Flavigny",
  marslatour: "Mars-la-Tour", tronville: "Tronville", gorze: "Gorze", noveant: "Novéant", ars: "Ars-sur-Moselle", moulins: "Moulins-lès-Metz" };
const notes = {
  metz: "The fortress city, Bazaine's base; his army was marching out of it for Verdun",
  vionville: "Taken by III Corps on the morning of the 16th; Bredow's brigade formed in the valley north of it",
  flavigny: "Where the remnant of Bredow's brigade rallied under the German batteries",
  rezonville: "Behind the French line; the Rezonville ridge north-west of it held the French guns",
  gorze: "III Corps came up through it from the Moselle onto the plateau",
  noveant: "A bridge over the Moselle where the Germans crossed south of Metz",
  tronville: "The copses where a squadron of each of Bredow's regiments was left",
};

const map = buildCampaign({
  id: "mars-la-tour-1870", script: "make_mars_la_tour.mjs", title: "West of Metz, August 1870: the Moselle to Mars-la-Tour",
  name: "Mars-la-Tour, 1870 (Metz to Mars-la-Tour)",
  start_date: "1870-08-15", calendar: "gregorian", latitude: 49, climate: "continental", climate_shift: 0,
  bounds: [5.84, 49.17, 6.22, 49.00], midLat: 49.08, hexKm: 1,
  header: [
    "The towns and villages are at their modern places, approximately; the Moselle, the woods and the",
    "roads are drawn by hand and are approximate.",
    "",
    "What happened, briefly: after the defeats on the frontier Bazaine's Army of the Rhine fell back on",
    "Metz and on 15 August began to march west for Verdun. The German Second Army crossed the Moselle",
    "south of the fortress to cut the road. On the 16th Alvensleben's III Corps came up from Gorze and",
    "attacked what it took for a rearguard, and found the whole French army. It held on all day, with",
    "Bredow's charge in the afternoon, until X Corps came up; by evening the road to Verdun was cut, and",
    "Bazaine fell back toward Metz. Numbers below are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["moselle"], streams: STREAMS, fords: FORDS,
  woods: WOODS, hills: HILLS, roads: ROADS, towns: TOWNS, villages: VILLAGES,
  kinds: { vionville: "objective", gorze: "camp", metz: "objective" },
  depots: { metz: ["French"], noveant: ["Germans"] },   // where each side resupplies
  forces: [
    { name: "Alvensleben's III Corps", type: "foot", side: "Germans", men: 25000, tools: true, at: "gorze" },
    { name: "Rheinbaben's 5th Cavalry Division", type: "mounted", side: "Germans", men: 4000, tools: false, at: "tronville" },
    { name: "X Corps (coming up)", type: "foot", side: "Germans", men: 20000, tools: true, at: "noveant" },
    { name: "Frossard's II Corps", type: "foot", side: "French", men: 25000, tools: true, at: "rezonville" },
    { name: "Canrobert's VI Corps", type: "foot", side: "French", men: 25000, tools: true, at: "rezonville" },
    { name: "Forton's cavalry division", type: "mounted", side: "French", men: 2500, tools: false, at: "vionville" },
    { name: "The Guard and the rest of the army", type: "foot", side: "French", men: 60000, tools: true, at: "gravelotte" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
