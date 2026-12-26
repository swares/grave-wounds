// Builds data/maps/breitenfeld-1631.yaml: the Breitenfeld campaign of September 1631 on the travel
// map, at 1 km a hex, from Düben on the Mulde to Leipzig. Run from this folder after editing:
// npm ci && node make_breitenfeld.mjs
//
// Sources, all public domain or plain fact, and the drawing is ours:
// - towns and villages are placed at their modern coordinates (facts);
// - rivers, brooks, woods and roads are drawn by hand through those places, after the line of
//   the modern rivers and the old road from Düben to Leipzig, with the course of the campaign told
//   in our own words. They are approximate.
import { buildCampaign } from "./campaign_lib.mjs";

// ---------- places (lat, lon) ----------
const P = {
  duben: [51.593, 12.585], eilenburg: [51.459, 12.633], leipzig: [51.340, 12.375], breitenfeld: [51.414, 12.360],
  podelwitz: [51.428, 12.378], seehausen: [51.396, 12.418], wiederitzsch: [51.393, 12.376], delitzsch: [51.526, 12.342],
  halle: [51.483, 11.970], schkeuditz: [51.396, 12.222], taucha: [51.381, 12.497], krostitz: [51.462, 12.452],
  merseburg: [51.355, 11.993], wurzen: [51.370, 12.739], lindenthal: [51.393, 12.334], bitterfeld: [51.623, 12.326],
  zschortau: [51.485, 12.355], hohenprießnitz: [51.522, 12.580],
};

// ---------- rivers (impassable but at a bridge, a ford or a town) and brooks ----------
const RIVERS = {
  mulde: [[51.255, 12.760], "wurzen", [51.420, 12.680], "eilenburg", "hohenprießnitz", "duben", [51.660, 12.520]],
  elster: [[51.255, 12.330], "leipzig", [51.375, 12.300], "schkeuditz", [51.410, 12.100], [51.440, 11.985]],
  saale: [[51.255, 11.960], "merseburg", [51.420, 11.975], "halle", [51.540, 11.920], [51.660, 11.900]],
};
const STREAMS = [
  [[51.385, 12.440], "seehausen", "podelwitz", [51.450, 12.380], "zschortau", "delitzsch", [51.580, 12.380], [51.640, 12.420]],   // the Loberbach
  [[51.330, 12.600], "taucha", [51.365, 12.430], "leipzig"],                                                                         // the Parthe
];

// ---------- woods and marsh (centre, radius km) ----------
const WOODS = [[[51.560, 12.640], 4], [[51.610, 12.470], 3], [[51.370, 12.320], 2], [[51.290, 12.420], 2.5], [[51.450, 12.700], 2.5]];
const MARSH = [[[51.430, 12.140], 2], [[51.500, 12.400], 1.5]];

// ---------- roads (through places, in order) ----------
const ROADS = [
  ["duben", "hohenprießnitz", "krostitz", "podelwitz", "breitenfeld", "wiederitzsch", "leipzig"],   // the road from Düben to Leipzig
  ["duben", "eilenburg", "taucha", "leipzig"], ["eilenburg", "wurzen"], ["leipzig", "schkeuditz", "halle"], ["halle", "merseburg", "leipzig"],
  ["leipzig", "lindenthal", "zschortau", "delitzsch", "bitterfeld"], ["delitzsch", "krostitz", "eilenburg"], ["halle", "delitzsch"],
  ["breitenfeld", "lindenthal"], ["podelwitz", "seehausen", "taucha"],
];

const TOWNS = ["duben", "eilenburg", "leipzig", "delitzsch", "halle", "merseburg", "wurzen", "bitterfeld"];
const VILLAGES = ["breitenfeld", "podelwitz", "seehausen", "wiederitzsch", "schkeuditz", "taucha", "krostitz", "lindenthal", "zschortau", "hohenprießnitz"];

const NAMES = { duben: "Düben", eilenburg: "Eilenburg", leipzig: "Leipzig", breitenfeld: "Breitenfeld", podelwitz: "Podelwitz",
  seehausen: "Seehausen", wiederitzsch: "Wiederitzsch", delitzsch: "Delitzsch", halle: "Halle", schkeuditz: "Schkeuditz",
  taucha: "Taucha", krostitz: "Krostitz", merseburg: "Merseburg", wurzen: "Wurzen", lindenthal: "Lindenthal",
  bitterfeld: "Bitterfeld", zschortau: "Zschortau", hohenprießnitz: "Hohenprießnitz" };
const notes = {
  duben: "Where the Swedes and Saxons met on 15 September and held their council of war; they marched on Leipzig two days later",
  leipzig: "Tilly took the city before the battle; the allies' object",
  breitenfeld: "Tilly drew up on the Galgenberg ridges near here on 17 September; the battle",
  podelwitz: "The Swedes crossed the marshy Loberbach here to draw up below Tilly's line",
  eilenburg: "Where the Elector of Saxony rode when his army broke",
  halle: "Where Pappenheim drew off after the battle",
};

const map = buildCampaign({
  id: "breitenfeld-1631", script: "make_breitenfeld.mjs", title: "The Breitenfeld campaign of September 1631, from Düben to Leipzig",
  name: "Breitenfeld campaign, 1631 (Düben to Leipzig)",
  start_date: "1631-09-15", calendar: "gregorian", latitude: 51, climate: "continental", climate_shift: -0.5,
  bounds: [11.90, 51.67, 12.78, 51.25], midLat: 51.46, hexKm: 1,
  header: [
    "Towns and villages are at their modern places; rivers, brooks, woods and roads are drawn by",
    "hand through them and are approximate.",
    "",
    "What happened, briefly (dates Gregorian; the Swedes' own calendar was ten days behind): in",
    "1631 Tilly sacked Magdeburg and invaded Saxony, and the Elector of Saxony joined Gustavus",
    "Adolphus. Tilly took Leipzig. The Swedes and Saxons met at Düben on 15 September, held a",
    "council of war and resolved to offer battle. On 17 September they marched down the Leipzig",
    "road and found Tilly drawn up on the Galgenberg ridges by Breitenfeld. They crossed the",
    "marshy Loberbach at Podelwitz and deployed below him. Tilly's horse broke the Saxons, but",
    "the Swedes turned to face his tercios, took his guns and destroyed his army by nightfall.",
    "Pappenheim drew off towards Halle; the next day Gustavus entered Leipzig. Numbers are",
    "disputed; those below are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["mulde", "elster", "saale"], streams: STREAMS,
  woods: WOODS, marsh: MARSH, roads: ROADS, towns: TOWNS, villages: VILLAGES,
  kinds: { duben: "camp", breitenfeld: "objective" },
  depots: { leipzig: ["Empire"], halle: ["Empire"], duben: ["Sweden"], eilenburg: ["Sweden"] },   // where each side resupplies
  forces: [
    { name: "Swedish foot", type: "foot", side: "Sweden", men: 15000, tools: true, at: "duben" },
    { name: "Swedish horse", type: "mounted", side: "Sweden", men: 8000, tools: false, at: "duben" },
    { name: "Saxon foot", type: "foot", side: "Sweden", men: 11000, tools: true, at: "duben" },
    { name: "Saxon horse", type: "mounted", side: "Sweden", men: 5000, tools: false, at: "duben" },
    { name: "Tilly's foot", type: "foot", side: "Empire", men: 21000, tools: true, at: "leipzig" },
    { name: "Imperial horse", type: "mounted", side: "Empire", men: 7000, tools: false, at: "leipzig" },
    { name: "Pappenheim's cuirassiers", type: "mounted", side: "Empire", men: 4000, tools: false, at: "leipzig" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
console.log(map.grid.map(r => r.join("")).join("\n"));
