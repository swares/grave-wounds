// Builds the travel maps for The Medieval Wars II's Burgundian Wars battles: data/maps/murten-1476.yaml and nancy-1477.yaml,
// at 1 km a hex. Run from this folder after editing: npm ci && node make_burgundian_travel.mjs
//
// Sources, all plain fact, and the drawing is ours (project doc "swiss-ii-research"): Murten, Charles marched from
// Lausanne, 72 km in 14 days, and besieged the town; the Confederates gathered by Bern and joined at Gümmenen on 21
// June, and came on from Ulmiz; Nancy, Charles besieged the town from 22 October 1476 and stood south of it between the
// Meurthe and the wood of Saurupt; René came from the south. Towns at their modern places, lakes, rivers and roads by hand.
import { buildCampaign } from "./campaign_lib.mjs";

const common = { calendar: "julian", latitude: 47, hexKm: 1, marsh: [], hills: [], mountains: [], fords: [], streams: [] };

buildCampaign({ ...common,
  id: "murten-1476", script: "make_burgundian_travel.mjs", title: "The Murten campaign, June 1476, from Avenches to Bern", name: "Murten, 1476 (Avenches to Bern)",
  start_date: "1476-06-21", climate: "continental", climate_shift: 0, bounds: [6.98, 47.02, 7.50, 46.82], midLat: 46.92,
  header: ["Towns and villages at their modern places; Lake Murten, the Saane, the woods and the roads drawn by hand and approximate.", "",
    "What happened, briefly: Charles the Bold, beaten at Grandson, marched from Lausanne with a new army and besieged",
    "Murten in June 1476. The Confederates gathered by Bern and joined at Gümmenen on 21 June; on the 22nd they came",
    "on through the woods from Ulmiz and destroyed his army. Numbers below are round figures for play."],
  places: { murten: [46.928, 7.117], avenches: [46.881, 7.044], gummenen: [46.944, 7.240], ulmiz: [46.931, 7.200], salvenach: [46.913, 7.163], bern: [46.948, 7.447],
    laupen: [46.902, 7.239], fribourg: [46.806, 7.161] },
  names: { murten: "Murten", avenches: "Avenches", gummenen: "Gümmenen", ulmiz: "Ulmiz", salvenach: "Salvenach (the Grünhag)", bern: "Bern", laupen: "Laupen", fribourg: "Fribourg" },
  notes: { murten: "Besieged by Charles; held by Adrian von Bubenberg with 1,500 men", gummenen: "Where the Zürich men joined the Confederate army on 21 June", salvenach: "The Grünhag, Charles's palisade and guns facing the relief, ran by here" },
  water: [[[46.960, 7.040], [46.990, 7.090], [46.960, 7.140], [46.930, 7.120], [46.900, 7.060], [46.920, 7.030]]],
  woods: [[[46.925, 7.190], 2], [[46.900, 7.200], 2]],
  rivers: { saane: [[46.800, 7.160], [46.870, 7.220], [46.944, 7.240], [47.000, 7.250]] }, majorRivers: ["saane"], bridges: ["gummenen", "laupen", "fribourg"],
  roads: [["avenches", "murten", "salvenach", "ulmiz", "gummenen", "bern"], ["murten", "fribourg"], ["laupen", "bern"], ["laupen", "ulmiz"]],
  towns: ["murten", "avenches", "bern", "fribourg", "laupen"], villages: ["gummenen", "ulmiz", "salvenach"],
  kinds: { murten: "objective", salvenach: "objective" }, depots: { bern: ["Confederates"], avenches: ["Burgundians"] },
  forces: [
    { name: "The Confederate army", type: "foot", side: "Confederates", men: 22500, tools: true, at: "gummenen" },
    { name: "The knights of Lorraine and Alsace", type: "mounted", side: "Confederates", men: 1500, tools: false, at: "gummenen" },
    { name: "Bubenberg's garrison", type: "foot", side: "Confederates", men: 1500, tools: true, at: "murten" },
    { name: "Charles's foot and guns", type: "foot", side: "Burgundians", men: 10100, tools: true, at: "salvenach" },
    { name: "Charles's men-at-arms", type: "mounted", side: "Burgundians", men: 3500, tools: false, at: "avenches" },
  ],
});

buildCampaign({ ...common,
  id: "nancy-1477", script: "make_burgundian_travel.mjs", title: "The relief of Nancy, January 1477", name: "Nancy, 1477 (Saint-Nicolas-de-Port to Nancy)",
  start_date: "1477-01-04", climate: "continental", climate_shift: -1, bounds: [6.05, 48.75, 6.40, 48.58], midLat: 48.66,
  header: ["Towns and villages at their modern places; the Meurthe, the woods and the roads drawn by hand and approximate.", "",
    "What happened, briefly: Charles the Bold besieged Nancy from 22 October 1476. In early January René of Lorraine",
    "came to relieve it with his Lorrainers and the Swiss, through the snow, and on the morning of 5 January reached",
    "Charles's army south of the town. Numbers below are round figures for play."],
  places: { nancy: [48.693, 6.184], stnicolas: [48.633, 6.300], jarville: [48.668, 6.203], laneuveville: [48.655, 6.225], vandoeuvre: [48.657, 6.172],
    rene: [48.630, 6.240] },
  names: { nancy: "Nancy", stnicolas: "Saint-Nicolas-de-Port", jarville: "Jarville", laneuveville: "Laneuveville", vandoeuvre: "Vandœuvre" },
  notes: { nancy: "Lorraine's capital, besieged by Charles from 22 October 1476", jarville: "Near where Charles drew up, between the Meurthe and the wood of Saurupt (our placing)" },
  water: [],
  woods: [[[48.670, 6.170], 2], [[48.640, 6.190], 3]],
  rivers: { meurthe: [[48.600, 6.330], [48.633, 6.300], [48.660, 6.230], [48.693, 6.200], [48.740, 6.190]] }, majorRivers: ["meurthe"], bridges: ["stnicolas", "nancy"],
  roads: [["stnicolas", "rene", "laneuveville", "jarville", "nancy"], ["vandoeuvre", "nancy"], ["vandoeuvre", "laneuveville"]],
  towns: ["nancy", "stnicolas"], villages: ["jarville", "laneuveville", "vandoeuvre"],
  kinds: { nancy: "objective", jarville: "objective" }, depots: { stnicolas: ["Lorraine and the Swiss"], jarville: ["Burgundians"] },
  forces: [
    { name: "René's Swiss and Lorrainers", type: "foot", side: "Lorraine and the Swiss", men: 15800, tools: true, at: "rene" },
    { name: "René's horse", type: "mounted", side: "Lorraine and the Swiss", men: 2000, tools: false, at: "rene" },
    { name: "Charles's army", type: "foot", side: "Burgundians", men: 4200, tools: true, at: "jarville" },
    { name: "Charles's horse", type: "mounted", side: "Burgundians", men: 900, tools: false, at: "jarville" },
  ],
});
