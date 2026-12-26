// Builds data/maps/antietam-1862.yaml: the last days of the Maryland campaign, September 1862, on the
// travel map, at 1 km a hex, from Boonsboro and Harpers Ferry to Sharpsburg on Antietam Creek. Run from
// this folder after editing: npm ci && node make_antietam.mjs
//
// Sources, all public domain or plain fact, and the drawing is ours:
// - towns and villages are placed at their modern coordinates (facts); the battlefield's landmarks
//   (the Sunken Road, the Dunker Church, the bridges and fords) approximately;
// - the Potomac, Antietam Creek, the woods, South Mountain and the roads are drawn by hand through
//   those places, after the line of the modern rivers and roads, with the course of the campaign told
//   in our own words. They are approximate.
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  sharpsburg: [39.458, -77.749], keedysville: [39.486, -77.700], boonsboro: [39.508, -77.653], shepherdstown: [39.430, -77.804],
  harpersferry: [39.325, -77.739], sunkenroad: [39.471, -77.739], dunker: [39.474, -77.747], pry: [39.483, -77.719],
  burnside: [39.450, -77.730], boteler: [39.423, -77.786], middlebridge: [39.474, -77.727], upperbridge: [39.500, -77.719],
  turners: [39.484, -77.620], creekmouth: [39.418, -77.732], antietamfurnace: [39.420, -77.730], bakersville: [39.528, -77.770],
};

// ---------- rivers (impassable but at a bridge, a ford or a town) and brooks ----------
const RIVERS = {
  potomac: [[39.560, -77.840], "bakersville", [39.500, -77.810], [39.460, -77.800], "shepherdstown", "boteler", [39.410, -77.760], "creekmouth", [39.360, -77.735], "harpersferry", [39.320, -77.700]],
  antietam: [[39.560, -77.715], "upperbridge", "middlebridge", "burnside", [39.432, -77.732], "creekmouth"],
};
const STREAMS = [];
const FORDS = ["boteler", "upperbridge", "middlebridge", "burnside", "harpersferry"];

// ---------- woods, hills (centre, radius km) ----------
const WOODS = [[[39.478, -77.748], 0.8], [[39.480, -77.737], 0.6], [[39.360, -77.700], 2.5], [[39.400, -77.770], 2]];   // the West and East Woods, and the hills by Harpers Ferry
const HILLS = [[[39.480, -77.620], 2.5], [[39.440, -77.625], 2.5], [[39.380, -77.650], 2.5], [[39.335, -77.720], 1.5]];   // South Mountain and Maryland Heights

// ---------- roads (through places, in order) ----------
const ROADS = [
  ["turners", "boonsboro", "keedysville", "middlebridge", "sharpsburg", "shepherdstown"],   // the Boonsboro turnpike
  ["sharpsburg", "dunker", [39.520, -77.745], [39.560, -77.735]],                           // the Hagerstown turnpike
  ["sharpsburg", "burnside"], ["sharpsburg", "antietamfurnace", "harpersferry"], ["keedysville", "pry", "upperbridge"],
  ["sharpsburg", "boteler"], ["sharpsburg", "sunkenroad", "pry"], ["boonsboro", [39.420, -77.660], "harpersferry"], ["dunker", "bakersville"],
];

const TOWNS = ["sharpsburg", "boonsboro", "shepherdstown", "harpersferry"];
const VILLAGES = ["keedysville", "bakersville"];

const NAMES = { sharpsburg: "Sharpsburg", keedysville: "Keedysville", boonsboro: "Boonsboro", shepherdstown: "Shepherdstown",
  harpersferry: "Harpers Ferry", sunkenroad: "The Sunken Road", dunker: "The Dunker Church", pry: "The Pry house",
  burnside: "The Lower (Burnside's) Bridge", boteler: "Boteler's Ford", middlebridge: "The Middle Bridge", upperbridge: "The Upper Bridge",
  turners: "Turner's Gap", creekmouth: "Mouth of the Antietam", antietamfurnace: "Antietam Furnace", bakersville: "Bakersville" };
const notes = {
  sharpsburg: "Where Lee drew up his army behind Antietam Creek on 15 September",
  sunkenroad: "The old farm lane where D.H. Hill's men held the Confederate centre on 17 September",
  pry: "McClellan's headquarters",
  harpersferry: "Taken by Jackson on 15 September; A.P. Hill's division marched from here to the battle on the 17th",
  boteler: "The ford over the Potomac by which Lee withdrew on the night of the 18th",
  turners: "One of the South Mountain gaps fought for on 14 September",
};

const map = buildCampaign({
  id: "antietam-1862", script: "make_antietam.mjs", title: "The last days of the Maryland campaign, September 1862, on Antietam Creek",
  name: "Antietam campaign, 1862 (South Mountain to the Potomac)",
  start_date: "1862-09-15", calendar: "gregorian", latitude: 39, climate: "continental", climate_shift: -0.5,
  bounds: [-77.85, 39.56, -77.60, 39.31], midLat: 39.44, hexKm: 1,
  header: [
    "Towns and villages are at their modern places, the battlefield's landmarks approximately; the",
    "rivers, woods, hills and roads are drawn by hand and are approximate.",
    "",
    "What happened, briefly: in September 1862 Lee invaded Maryland and split his army to take",
    "Harpers Ferry. McClellan, holding a copy of Lee's orders, forced the South Mountain gaps on the",
    "14th. Lee drew up behind Antietam Creek at Sharpsburg with the Potomac at his back, and Jackson",
    "took Harpers Ferry on the 15th and hurried most of his men north. On the 17th McClellan attacked",
    "in three separate blows: at dawn in the Cornfield on Lee's left, in the morning at the Sunken",
    "Road in his centre, and in the afternoon over the Lower Bridge on his right, where A.P. Hill's",
    "division arrived from Harpers Ferry just in time. It was the bloodiest single day in American",
    "history. Lee withdrew over the Potomac on the night of the 18th. Numbers below are round figures.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["potomac"], streams: STREAMS, fords: FORDS,
  woods: WOODS, hills: HILLS, roads: ROADS, towns: TOWNS, villages: VILLAGES,
  kinds: { sharpsburg: "objective", keedysville: "camp" },
  depots: { boonsboro: ["Union"], keedysville: ["Union"], shepherdstown: ["Confederates"], harpersferry: ["Confederates"] },   // where each side resupplies
  forces: [
    { name: "Army of the Potomac", type: "foot", side: "Union", men: 70000, tools: true, at: "keedysville" },
    { name: "Pleasonton's cavalry", type: "mounted", side: "Union", men: 4000, tools: false, at: "boonsboro" },
    { name: "Longstreet and D.H. Hill at Sharpsburg", type: "foot", side: "Confederates", men: 18000, tools: true, at: "sharpsburg" },
    { name: "Stuart's cavalry", type: "mounted", side: "Confederates", men: 4500, tools: false, at: "sharpsburg" },
    { name: "Jackson's command at Harpers Ferry", type: "foot", side: "Confederates", men: 20000, tools: true, at: "harpersferry" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
