// Builds data/maps/formigny-1450.yaml: Kyriell's march from Carentan toward Bayeux, April 1450, on the travel map at
// 1 km a hex. Run from this folder after editing: npm ci && node make_formigny.mjs
//
// Sources, all plain fact, and the drawing is ours (project doc "hundred-years-ii-research", after Wikipedia,
// longbow-archers.com and britishbattles.com): Kyriell, marching east for Bayeux, camped near Formigny, about 10
// miles from Bayeux, on 14 April; Clermont followed from Carentan, 15 miles west, with 3,000; Richemont reached
// Saint-Lô from the south the same day with about 2,000 Bretons. The coastline is Natural Earth's; towns at their
// modern places; the Aure, the Vire and the roads drawn by hand.
import { buildCampaign } from "./campaign_lib.mjs";

const P = {
  formigny: [49.3369, -0.8983], bayeux: [49.2764, -0.7024], carentan: [49.3036, -1.2483], saintlo: [49.1158, -1.0906],
  isigny: [49.3175, -1.1033], trevieres: [49.3092, -0.9061],
  clermont: [49.310, -1.180],   // where Clermont stands on the 14th, out of Carentan (not a place)
};
const RIVERS = {
  vire: [[49.080, -1.110], [49.115, -1.095], [49.200, -1.110], [49.280, -1.110], [49.330, -1.120]],
  aure: [[49.250, -0.740], [49.280, -0.760], [49.300, -0.850], [49.310, -0.905], [49.320, -0.990], [49.330, -1.050], [49.320, -1.100]],
};
const BRIDGES = ["saintlo", "isigny"];
const ROADS = [
  ["carentan", "clermont", "isigny", [49.330, -1.000], "formigny", [49.320, -0.800], "bayeux"],
  ["saintlo", [49.200, -1.000], "trevieres", "formigny"], ["saintlo", [49.200, -0.850], "bayeux"],
];
const NAMES = { formigny: "Formigny", bayeux: "Bayeux", carentan: "Carentan", saintlo: "Saint-Lô", isigny: "Isigny", trevieres: "Trévières" };
const notes = {
  formigny: "Where Kyriell camped on 14 April, about 10 miles from Bayeux, and the battlefield",
  carentan: "Where Clermont stayed until he followed Kyriell east, with 3,000",
  saintlo: "Reached by Richemont from the south on 14 April",
  bayeux: "Kyriell's goal; Matthew Gough escaped here after the battle",
};
const map = buildCampaign({
  id: "formigny-1450", script: "make_formigny.mjs", title: "The Formigny campaign, April 1450, from Carentan to Bayeux",
  name: "Formigny, 1450 (Carentan to Bayeux)",
  start_date: "1450-04-14", calendar: "julian", latitude: 49, climate: "maritime", climate_shift: 0,
  bounds: [-1.30, 49.42, -0.66, 49.06], midLat: 49.24, hexKm: 1,
  header: [
    "The coastline is Natural Earth's (public domain); towns and villages are at their modern places; the",
    "Aure, the Vire and the roads are drawn by hand and approximate. The Vire can be crossed only at its",
    "towns' bridges.",
    "",
    "What happened, briefly: Kyriell landed at Cherbourg on 15 March 1450, took Valognes and marched past",
    "Carentan for Bayeux. Clermont followed him from Carentan; Richemont came north to Saint-Lô. On the 15th",
    "Clermont caught the English at Formigny, and in the evening Richemont came up and the English army was",
    "destroyed. Numbers below are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["vire"], streams: [], bridges: BRIDGES, fords: [],
  water: [], marsh: [], woods: [], hills: [], mountains: [], roads: ROADS, towns: ["bayeux", "carentan", "saintlo", "isigny"], villages: ["formigny", "trevieres"],
  kinds: { formigny: "objective", bayeux: "objective" },
  depots: { carentan: ["French"], saintlo: ["French"], bayeux: ["English"] },
  forces: [
    { name: "Kyriell's archers", type: "foot", side: "English", men: 2900, tools: true, at: "formigny" },
    { name: "Kyriell's men-at-arms", type: "foot", side: "English", men: 1000, tools: true, at: "formigny" },
    { name: "Clermont's army", type: "foot", side: "French", men: 3000, tools: true, at: "clermont" },
    { name: "Richemont's Breton horse", type: "mounted", side: "French", men: 1200, tools: false, at: "saintlo" },
    { name: "Richemont's foot", type: "foot", side: "French", men: 800, tools: true, at: "saintlo" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
