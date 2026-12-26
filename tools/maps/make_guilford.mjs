// Builds data/maps/guilford-1781.yaml: the Guilford Courthouse campaign of March 1781 on the travel
// map, at 1 km a hex, in the North Carolina Piedmont between the Deep River and the Haw. Run from
// this folder after editing: npm ci && node make_guilford.mjs
//
// Sources, all public domain or plain fact, and the drawing is ours:
// - the places are placed at their modern sites where they are known (the Guilford Courthouse
//   battlefield, the New Garden meeting house) and only approximately where they are not (the
//   Deep River meeting house, Bell's Mill, the Troublesome Creek iron works, High Rock Ford);
// - the Haw and the Deep River, the creeks, the woods and the roads are drawn by hand through
//   those places, after the line of the modern rivers and roads. They are approximate.
// The country was mostly forest then, with scattered farms, so the map is forest with clearings.
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  guilford: [36.131, -79.842], newgarden: [36.090, -79.892], deepriver: [36.035, -79.968], bellsmill: [35.880, -79.800],
  troublesome: [36.355, -79.665], highrock: [36.275, -79.585], reedyfork: [36.215, -79.805], buffalo: [36.115, -79.700],
  salisburyroad: [35.900, -80.050], alamance: [36.030, -79.590],
};

// ---------- rivers (impassable but at a bridge, a ford or a town) and creeks ----------
const RIVERS = {
  haw: [[36.400, -79.820], [36.330, -79.680], "highrock", [36.180, -79.560], "alamance", [35.900, -79.560]],
  deep: [[36.080, -80.080], "deepriver", [35.960, -79.900], "bellsmill", [35.860, -79.760]],
};
const STREAMS = [
  [[36.250, -80.000], [36.230, -79.900], "reedyfork", [36.200, -79.700], [36.200, -79.600]],   // Reedy Fork
  [[36.070, -79.930], "newgarden", [36.120, -79.870], [36.170, -79.830], "reedyfork"],             // Horsepen Creek
  [[36.090, -79.840], "buffalo", [36.130, -79.620]],                                               // Buffalo Creek
  [[36.380, -79.760], "troublesome", [36.320, -79.640]],                                           // Troublesome Creek
];
const FORDS = ["highrock", "alamance", "deepriver", "bellsmill"];

// ---------- the country: forest, with clearings and farms; low ridges (centre, radius km) ----------
const CLEARINGS = [[[36.131, -79.842], 1.4], [[36.090, -79.892], 1.0], [[36.035, -79.968], 1.0], [[36.355, -79.665], 1.0]];
const FARMS = [[[35.880, -79.800], 1.8], [[36.215, -79.805], 1.4], [[36.115, -79.700], 1.6], [[36.000, -79.700], 2]];
const HILLS = [[[36.300, -79.900], 3]];

// ---------- roads (through places, in order) ----------
const ROADS = [
  ["deepriver", "newgarden", "guilford"],                         // the road the British came up on 15 March
  ["salisburyroad", "deepriver"], ["bellsmill", "deepriver"], ["bellsmill", "buffalo", "guilford"],
  ["guilford", "reedyfork", "troublesome"], ["troublesome", "highrock"], ["guilford", "buffalo", "alamance"],
];

const TOWNS = [];
const VILLAGES = ["guilford", "newgarden"];

const NAMES = { guilford: "Guilford Courthouse", newgarden: "New Garden Meeting House", deepriver: "Deep River Meeting House (approximate)",
  bellsmill: "Bell's Mill (approximate)", troublesome: "Troublesome Creek iron works (approximate)", highrock: "High Rock Ford (approximate)",
  reedyfork: "Reedy Fork crossing", buffalo: "Buffalo Creek", salisburyroad: "Toward Salisbury", alamance: "Alamance crossing" };
const notes = {
  guilford: "A county seat of fewer than a hundred people, where Greene drew up his army on 15 March",
  newgarden: "A Quaker meeting house where Lee's Legion and Tarleton's dragoons skirmished at dawn on 15 March",
  deepriver: "Cornwallis's camp until the morning of 15 March (approximate)",
  bellsmill: "Where Cornwallis left his baggage under Hamilton (approximate)",
  troublesome: "Where Greene fell back after the battle (approximate)",
  highrock: "Greene's camp before he marched to Guilford (approximate)",
};

const map = buildCampaign({
  id: "guilford-1781", script: "make_guilford.mjs", title: "The Guilford Courthouse campaign of March 1781, between the Deep River and the Haw",
  name: "Guilford Courthouse campaign, 1781 (the Deep River to the Haw)",
  start_date: "1781-03-14", calendar: "gregorian", latitude: 36, climate: "carolina", climate_shift: -1,
  bounds: [-80.10, 36.41, -79.54, 35.85], midLat: 36.13, hexKm: 1, base: "F",
  header: [
    "Guilford Courthouse and the New Garden meeting house are at their modern sites; the other",
    "places are only approximate; rivers, creeks, woods and roads are drawn by hand and approximate.",
    "",
    "What happened, briefly: after Cowpens, Cornwallis burned his baggage and chased Greene across",
    "North Carolina to the Dan. Greene crossed into Virginia, gathered militia and came back. On 12",
    "March he marched about 4,400 men to Guilford Courthouse. Cornwallis, camped on the Deep River",
    "with about 2,000, learned where he was on the 14th and marched before breakfast on the 15th.",
    "Lee's Legion met Tarleton's dragoons at the New Garden meeting house at dawn. Greene drew up",
    "in three lines; Cornwallis broke them one after another and Greene withdrew, but the British",
    "lost about a quarter of their army. Cornwallis left on the 18th, and Greene fell back to the",
    "iron works on Troublesome Creek. Numbers below are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["haw", "deep"], streams: STREAMS, fords: FORDS,
  clearings: CLEARINGS, farms: FARMS, hills: HILLS, roads: ROADS, towns: TOWNS, villages: VILLAGES,
  kinds: { guilford: "objective", deepriver: "camp" },
  depots: { troublesome: ["Americans"], guilford: ["Americans"], bellsmill: ["British"] },   // where each side resupplies
  forces: [
    { name: "Greene's Continentals", type: "foot", side: "Americans", men: 1700, tools: true, at: "guilford" },
    { name: "North Carolina militia", type: "foot", side: "Americans", men: 1060, tools: false, at: "guilford" },
    { name: "Virginia militia and riflemen", type: "foot", side: "Americans", men: 1600, tools: false, at: "guilford" },
    { name: "Lee's Legion and Washington's dragoons", type: "mounted", side: "Americans", men: 250, tools: false, at: "guilford" },
    { name: "Cornwallis's foot", type: "foot", side: "British", men: 1800, tools: true, at: "deepriver" },
    { name: "Tarleton's Legion", type: "mounted", side: "British", men: 160, tools: false, at: "deepriver" },
    { name: "Hamilton with the baggage", type: "foot", side: "British", men: 120, tools: true, at: "bellsmill" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
