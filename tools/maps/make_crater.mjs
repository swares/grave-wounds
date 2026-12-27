// Builds data/maps/crater-1864.yaml: the siege lines east of Petersburg in July 1864 on the travel map, at
// 1 km a hex, from Petersburg to City Point. Run from this folder after editing: npm ci && node make_crater.mjs
//
// Sources, all public domain or plain fact, and the drawing is ours:
// - Petersburg, City Point and Blandford Church are placed at their modern coordinates (facts); the
//   siege lines, the salient and the camps only approximately;
// - the Appomattox, the brooks, the woods and the roads are drawn by hand through those places, after
//   the line of the modern river and roads. They are approximate.
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  petersburg: [37.228, -77.402], salient: [37.219, -77.378], blandford: [37.224, -77.389], citypoint: [37.305, -77.288],
  unionix: [37.214, -77.366], unionv: [37.195, -77.375], mahone: [37.180, -77.415], globe: [37.172, -77.432],
  jerusalem: [37.170, -77.385], prince: [37.232, -77.330], bermuda: [37.300, -77.330], ettrick: [37.240, -77.425],
};

// ---------- rivers (impassable but at a bridge, a ford or a town) and brooks ----------
const RIVERS = {
  appomattox: [[37.230, -77.500], "ettrick", [37.236, -77.405], [37.250, -77.360], [37.275, -77.320], [37.300, -77.300], "citypoint"],
};
const STREAMS = [
  [[37.150, -77.395], "jerusalem", [37.200, -77.380], [37.235, -77.372]],   // Poor Creek and Taylor's branch, approximate
];
const FORDS = ["ettrick", "citypoint"];

// ---------- woods (centre, radius km) ----------
const WOODS = [[[37.190, -77.340], 3], [[37.150, -77.440], 3], [[37.270, -77.360], 2], [[37.160, -77.330], 2.5]];
const HILLS = [[[37.224, -77.389], 0.8]];   // the high ground at Blandford Church

// ---------- roads (through places, in order) ----------
const ROADS = [
  ["petersburg", "blandford", "salient", "unionix", "prince", "citypoint"],   // towards City Point
  ["petersburg", "jerusalem"], ["petersburg", "globe"], ["unionix", "unionv", "jerusalem"], ["mahone", "globe"], ["mahone", "petersburg"],
  ["prince", "bermuda"],
];

const TOWNS = ["petersburg"];
const VILLAGES = ["citypoint", "ettrick"];

const NAMES = { petersburg: "Petersburg", salient: "Elliott's Salient", blandford: "Blandford Church", citypoint: "City Point",
  unionix: "The IX Corps lines", unionv: "The V Corps lines", mahone: "Mahone's division (the Confederate right)", globe: "Globe Tavern",
  jerusalem: "The Jerusalem Plank Road", prince: "Prince George Court House road", bermuda: "Toward Bermuda Hundred", ettrick: "Ettrick" };
const notes = {
  salient: "The bulge in the Confederate line on high ground, where the 48th Pennsylvania's mine was sprung on 30 July",
  blandford: "The high ground behind the salient that the Union attack meant to reach",
  citypoint: "Grant's headquarters and the Union depot, where the Appomattox meets the James",
  mahone: "Where Mahone's division lay, on the Confederate right, before it was sent to the crater",
  petersburg: "The railroad city Grant besieged from June 1864",
};

const map = buildCampaign({
  id: "crater-1864", script: "make_crater.mjs", title: "The siege lines east of Petersburg, July 1864",
  name: "Petersburg, 1864 (the siege lines)",
  start_date: "1864-07-29", calendar: "gregorian", latitude: 37, climate: "carolina", climate_shift: -0.5,
  bounds: [-77.50, 37.32, -77.27, 37.13], midLat: 37.22, hexKm: 1,
  header: [
    "Petersburg, City Point and Blandford Church are at their modern places; the siege lines and",
    "camps only approximately; the river, brooks, woods and roads are drawn by hand and approximate.",
    "",
    "What happened, briefly: in June 1864 Grant failed to take Petersburg by storm and settled into a",
    "siege. Miners of the 48th Pennsylvania dug a gallery under Elliott's Salient in the Confederate",
    "line and packed it with powder. Grant drew Lee's troops north of the James with a diversion, and",
    "at 04:44 on 30 July the mine was sprung. The IX Corps went into the crater and jammed there, and",
    "Mahone's division, sent from the Confederate right, retook it by early afternoon. The siege went",
    "on until April 1865. Numbers below are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["appomattox"], streams: STREAMS, fords: FORDS,
  woods: WOODS, hills: HILLS, roads: ROADS, towns: TOWNS, villages: VILLAGES,
  kinds: { salient: "objective", unionix: "camp" },
  depots: { citypoint: ["Union"], petersburg: ["Confederates"] },   // where each side resupplies
  forces: [
    { name: "IX Corps", type: "foot", side: "Union", men: 15000, tools: true, at: "unionix" },
    { name: "V and XVIII Corps", type: "foot", side: "Union", men: 25000, tools: true, at: "unionv" },
    { name: "Bushrod Johnson's division", type: "foot", side: "Confederates", men: 6000, tools: true, at: "blandford" },
    { name: "Mahone's division", type: "foot", side: "Confederates", men: 6000, tools: true, at: "mahone" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
