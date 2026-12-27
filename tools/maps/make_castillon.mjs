// Builds data/maps/castillon-1453.yaml: Talbot's march from Bordeaux to relieve Castillon, July 1453, on the travel map
// at 1 km a hex, from Libourne up the Dordogne to Castillon. Run from this folder after editing:
// npm ci && node make_castillon.mjs
//
// Sources, all plain fact, and the drawing is ours (project doc "hundred-years-ii-research", after Wikipedia,
// britishbattles.com and longbow-archers.com): Talbot left Bordeaux on 16 July and by sunset reached Libourne with
// about 1,300 of his men; Castillon on the Dordogne, about 30 miles east of Bordeaux, was besieged from Bureau's
// camp on the Lidoire, east of the town. Towns at their modern places; the Dordogne, the Lidoire and the roads
// drawn by hand; the camp only approximate (its place is disputed).
import { buildCampaign } from "./campaign_lib.mjs";

const P = {
  castillon: [44.8536, -0.0422], libourne: [44.9153, -0.2439], saintemilion: [44.8939, -0.1553], camp: [44.864, -0.008],
  lamothe: [44.850, 0.030], bretons: [44.878, 0.000],   // where the Breton horse stand, north of the camp (not a place)
  pujols: [44.805, -0.035], ruch: [44.780, -0.010],
};
const RIVERS = {
  dordogne: [[44.835, 0.100], [44.840, 0.040], [44.848, -0.010], [44.851, -0.042], [44.860, -0.100], [44.880, -0.180], [44.912, -0.245], [44.950, -0.300]],
  isle: [[45.000, -0.200], [44.960, -0.220], [44.918, -0.240]],
};
const STREAMS = [[[44.900, -0.010], [44.875, -0.012], [44.855, -0.015], [44.846, -0.012]]];   // the Lidoire, down to the Dordogne
const BRIDGES = ["libourne", "castillon"];
const ROADS = [["libourne", "saintemilion", [44.870, -0.100], "castillon", "camp", "lamothe"], ["castillon", "pujols", "ruch"]];
const NAMES = { castillon: "Castillon", libourne: "Libourne", saintemilion: "Saint-Émilion", camp: "Bureau's camp (approximate)",
  lamothe: "Lamothe-Montravel", pujols: "Pujols", ruch: "Ruch" };
const notes = {
  castillon: "The town on the Dordogne the French besieged; its garrison surrendered on 19 July",
  libourne: "Where Talbot came by sunset on 16 July with about 1,300 men, ahead of the rest",
  camp: "Jean Bureau's artillery park on the Lidoire, with up to 300 guns: its place is disputed",
};
const map = buildCampaign({
  id: "castillon-1453", script: "make_castillon.mjs", title: "The relief of Castillon, July 1453, from Libourne to Castillon",
  name: "Castillon, 1453 (Libourne to Castillon)",
  start_date: "1453-07-16", calendar: "julian", latitude: 45, climate: "maritime", climate_shift: 1,
  bounds: [-0.32, 45.00, 0.12, 44.76], midLat: 44.88, hexKm: 1,
  header: [
    "Towns and villages are at their modern places; the Dordogne, the Isle, the Lidoire and the roads are",
    "drawn by hand and approximate; Bureau's camp is only approximate, as its place is disputed. The",
    "Dordogne can be crossed only at its towns' bridges.",
    "",
    "What happened, briefly: in 1453 the French besieged Castillon from an entrenched artillery park on the",
    "Lidoire. Talbot marched from Bordeaux on 16 July, outran his army, and on the 17th attacked the camp with",
    "the men he had; the guns and then the Breton horse destroyed his army, and he was killed. Numbers below",
    "are round figures for play.",
  ],
  places: P, names: NAMES, notes, rivers: RIVERS, majorRivers: ["dordogne"], streams: STREAMS, bridges: BRIDGES, fords: [],
  water: [], marsh: [], woods: [], hills: [], mountains: [], roads: ROADS, towns: ["castillon", "libourne", "saintemilion"], villages: ["lamothe", "pujols", "ruch"],
  kinds: { camp: "objective", castillon: "objective" },
  depots: { libourne: ["Anglo-Gascons"], camp: ["French"] },
  forces: [
    { name: "Talbot's men-at-arms and mounted archers", type: "mounted", side: "Anglo-Gascons", men: 1300, tools: false, at: "libourne" },
    { name: "Lisle's men", type: "foot", side: "Anglo-Gascons", men: 3000, tools: true, at: "libourne" },
    { name: "Bureau's gunners and the camp's foot", type: "foot", side: "French", men: 6000, tools: true, at: "camp" },
    { name: "The Breton horse", type: "mounted", side: "French", men: 1000, tools: false, at: "bretons" },
  ],
});
console.log(`${map.cols} x ${map.rows} hexes`);
