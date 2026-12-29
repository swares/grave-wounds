// Builds travel maps for The Late Wars II at 0.5 km a hex. Run from this folder after editing:
// npm ci && node make_lw2_travel.mjs
//
// Sources, all plain fact, and the drawing is ours (the book chapters, templates/books/late_wars_2/fields/). Places at
// their modern sites, approximate; rivers, canals and roads drawn by hand. The Falklands battles use the Tumbledown map
// and Grozny 1996 the Grozny map.
import { buildCampaign } from "./campaign_lib.mjs";

buildCampaign({
  id: "medina-1991", script: "make_lw2_travel.mjs", title: "Medina Ridge, February 1991", name: "Medina Ridge, 1991",
  start_date: "1991-02-27", calendar: "gregorian", latitude: 30, climate: "arid", climate_shift: 0, hexKm: 0.5, base: ".",
  bounds: [46.86, 30.23, 47.01, 30.12], midLat: 30.175,
  header: ["Flat, hard desert; the ridge and the positions placed after the accounts, approximate.", "",
    "What happened, briefly: on 27 February 1991 the US 1st Armored Division met the 2nd Brigade of the Medina Division dug in",
    "behind a low ridge west of Basra and destroyed it. Numbers below are round figures for play."],
  places: { ridge: [30.1742, 46.9350], west: [30.175, 46.880], east: [30.175, 46.995] },
  names: { ridge: "Medina Ridge", west: "The 2nd Brigade's approach", east: "Toward Basra" },
  notes: { ridge: "The Medina Division's 2nd Brigade dug in behind it" },
  rivers: {}, majorRivers: [], streams: [], bridges: [], fords: [], water: [], marsh: [], woods: [],
  hills: [[[30.1742, 46.9350], 0.4]], mountains: [], roads: [["west", "ridge", "east"]], towns: [], villages: [],
  kinds: { ridge: "objective" }, depots: { west: ["Americans"], east: ["Iraqis"] },
  forces: [
    { name: "2nd Brigade, 1st Armored Division", type: "wagons", side: "Americans", men: 1200, tools: true, at: "west" },
    { name: "2nd Brigade, Medina Division", type: "wagons", side: "Iraqis", men: 1000, tools: true, at: "ridge" },
  ],
});

buildCampaign({
  id: "nasiriyah-2003", script: "make_lw2_travel.mjs", title: "An Nasiriyah, March 2003: the eastern bridges", name: "An Nasiriyah, 2003",
  start_date: "2003-03-23", calendar: "gregorian", latitude: 31, climate: "arid", climate_shift: 0, hexKm: 0.5, base: ".",
  bounds: [46.21, 31.11, 46.34, 31.00], midLat: 31.055,
  header: ["The Euphrates, the Saddam Canal and the road between them drawn by hand; places approximate.", "",
    "What happened, briefly: on 23 March 2003 Task Force Tarawa took the eastern bridges over the Euphrates and the Saddam",
    "Canal; Company C, 1/2 Marines fought through the city to the canal bridge. Numbers below are round figures for play."],
  places: { euphrates: [31.040, 46.275], canal: [31.075, 46.277], south: [31.010, 46.290], north: [31.100, 46.280], city: [31.055, 46.255] },
  names: { euphrates: "The Euphrates bridge", canal: "The Saddam Canal bridge", south: "Highway 7, south", north: "The road north", city: "An Nasiriyah" },
  notes: { canal: "Company C, 1/2 Marines held its north end under fire on 23 March 2003" },
  rivers: { euphrates: [[31.035, 46.21], [31.038, 46.25], "euphrates", [31.042, 46.30], [31.045, 46.34]],
    canal: [[31.072, 46.21], [31.074, 46.25], "canal", [31.077, 46.30], [31.079, 46.34]] }, majorRivers: ["euphrates"],
  streams: [], bridges: ["euphrates", "canal"], fords: [], water: [], marsh: [], woods: [], hills: [], mountains: [],
  roads: [["south", "euphrates", "canal", "north"]], towns: ["city"], villages: [],
  kinds: { canal: "objective", euphrates: "objective" }, depots: { south: ["Marines"], city: ["Iraqis"] },
  forces: [
    { name: "1st Battalion, 2nd Marines", type: "wagons", side: "Marines", men: 900, tools: true, at: "south" },
    { name: "Iraqi 11th Infantry Division and Fedayeen", type: "foot", side: "Iraqis", men: 2000, tools: true, at: "city" },
  ],
});

buildCampaign({
  id: "najaf-2004", script: "make_lw2_travel.mjs", title: "Najaf, August 2004", name: "Najaf, 2004",
  start_date: "2004-08-05", calendar: "gregorian", latitude: 32, climate: "arid", climate_shift: 0, hexKm: 0.5, base: ".",
  bounds: [44.25, 32.06, 44.38, 31.96], midLat: 32.01,
  header: ["The cemetery, the old city and the shrine placed after the accounts, approximate.", "",
    "What happened, briefly: in August 2004 the Mahdi Militia fought the 11th MEU and two Army cavalry battalions for Najaf,",
    "from the Wadi al-Salam cemetery and the old city round the Imam Ali shrine, until a ceasefire on 27 August. Numbers below",
    "are round figures for play."],
  places: { cemetery: [32.010, 44.300], shrine: [31.996, 44.314], police: [32.003, 44.318], hotel: [31.990, 44.340] },
  names: { cemetery: "The Wadi al-Salam cemetery", shrine: "The Imam Ali shrine", police: "The main police station", hotel: "Forward Operating Base Hotel" },
  notes: { cemetery: "The largest cemetery in the world; the Marines went into it on 5 August 2004" },
  rivers: {}, majorRivers: [], streams: [], bridges: [], fords: [], water: [], marsh: [], woods: [], hills: [], mountains: [],
  roads: [["hotel", "police", "cemetery"], ["police", "shrine"]], towns: ["shrine"], villages: [],
  kinds: { cemetery: "objective", shrine: "objective" }, depots: { hotel: ["Marines"], shrine: ["Mahdi Militia"] },
  forces: [
    { name: "Battalion Landing Team 1/4", type: "foot", side: "Marines", men: 1000, tools: true, at: "police" },
    { name: "The Mahdi Militia", type: "foot", side: "Mahdi Militia", men: 2000, tools: true, at: "cemetery" },
  ],
});

buildCampaign({
  id: "takurghar-2002", script: "make_lw2_travel.mjs", title: "Takur Ghar and the Shah-i-Kot, March 2002", name: "Takur Ghar, 2002",
  start_date: "2002-03-04", calendar: "gregorian", latitude: 33, climate: "hindu_kush", climate_shift: 0, hexKm: 0.5, base: "M",
  bounds: [69.14, 33.39, 69.29, 33.29], midLat: 33.34,
  header: ["The mountains and the valley drawn by hand; places approximate.", "",
    "What happened, briefly: in Operation Anaconda, early on 4 March 2002, al-Qaeda fighters on Takur Ghar shot down a",
    "SEAL team's helicopter and then the Ranger quick reaction force's; the Rangers took the top by mid-morning. Seven",
    "Americans were killed. Numbers below are round figures for play."],
  places: { takurghar: [33.3417, 69.2161], lz: [33.343, 69.226], valley: [33.330, 69.180], gardez: [33.38, 69.15] },
  names: { takurghar: "Takur Ghar", lz: "Razor 02's landing zone", valley: "The Shah-i-Kot valley", gardez: "Toward Gardez" },
  notes: { takurghar: "About 3,190 m; the Rangers took its top at about 10:30 on 4 March 2002" },
  rivers: {}, majorRivers: [], streams: [], bridges: [], fords: [], water: [], marsh: [], woods: [],
  hills: [], mountains: [[[33.3417, 69.2161], 1.5]], roads: [["gardez", "valley"]], towns: [], villages: ["valley"],
  kinds: { takurghar: "objective" }, depots: { gardez: ["Americans"], valley: ["Al-Qaeda"] },
  forces: [
    { name: "The Ranger quick reaction force", type: "foot", side: "Americans", men: 23, tools: true, at: "lz" },
    { name: "Al-Qaeda on Takur Ghar", type: "foot", side: "Al-Qaeda", men: 35, tools: true, at: "takurghar" },
  ],
});

buildCampaign({
  id: "musaqala-2006", script: "make_lw2_travel.mjs", title: "Musa Qala, summer 2006", name: "Musa Qala, 2006",
  start_date: "2006-08-26", calendar: "gregorian", latitude: 32, climate: "arid", climate_shift: 0, hexKm: 0.5, base: ".",
  bounds: [64.71, 32.42, 64.84, 32.31], midLat: 32.365,
  header: ["The town, the river bed and the district centre placed after the accounts, approximate.", "",
    "What happened, briefly: from July to September 2006 British, Danish and Afghan police garrisons held Musa Qala's",
    "district centre against the Taliban, until a ceasefire on 12 September. Numbers below are round figures for play."],
  places: { dc: [32.364, 64.770], market: [32.364, 64.775], wadi: [32.360, 64.790], north: [32.40, 64.77], south: [32.32, 64.77] },
  names: { dc: "Musa Qala district centre", market: "The bazaar", wadi: "The Musa Qala river bed", north: "Toward Now Zad", south: "Toward Camp Bastion" },
  notes: { dc: "A walled compound in the middle of the town: police headquarters, prison and clinic" },
  rivers: { musaqala: [[32.42, 64.795], [32.38, 64.792], [32.36, 64.790], [32.33, 64.788], [32.31, 64.785]] }, majorRivers: [],
  streams: [], bridges: [], fords: [], water: [], marsh: [], woods: [], hills: [], mountains: [],
  roads: [["north", "dc", "south"], ["dc", "market"]], towns: ["dc"], villages: [],
  kinds: { dc: "objective" }, depots: { dc: ["British"], north: ["Taliban"] },
  forces: [
    { name: "Easy Company (Royal Irish and 3 Para)", type: "foot", side: "British", men: 88, tools: true, at: "dc" },
    { name: "The Taliban round Musa Qala", type: "foot", side: "Taliban", men: 300, tools: true, at: "market" },
  ],
});

buildCampaign({
  id: "ganjgal-2009", script: "make_lw2_travel.mjs", title: "The Ganjgal valley, September 2009", name: "Ganjgal, 2009",
  start_date: "2009-09-08", calendar: "gregorian", latitude: 35, climate: "hindu_kush", climate_shift: 0, hexKm: 0.5, base: "M",
  bounds: [71.09, 34.84, 71.23, 34.74], midLat: 34.79,
  header: ["The valley and the hills drawn by hand; places approximate.", "",
    "What happened, briefly: on 8 September 2009 American trainers and Afghan soldiers and police walked up the Ganjgal",
    "valley to meet the elders and were ambushed from three sides. Numbers below are round figures for play."],
  places: { ganjgal: [34.790, 71.158], rally: [34.785, 71.140], joyce: [34.82, 71.10], shakani: [34.76, 71.12] },
  names: { ganjgal: "Ganjgal", rally: "The rally point", joyce: "Toward Forward Operating Base Joyce", shakani: "Shakani" },
  notes: { ganjgal: "Where four Americans were cut off and killed on 8 September 2009" },
  rivers: {}, majorRivers: [], streams: [[[34.795, 71.17], [34.788, 71.15], [34.782, 71.13]]], bridges: [], fords: [],
  water: [], marsh: [], woods: [], hills: [], mountains: [[[34.800, 71.170], 1.0], [[34.775, 71.165], 1.0]],
  roads: [["joyce", "rally"], ["shakani", "rally"]], towns: [], villages: ["ganjgal", "shakani"],
  kinds: { ganjgal: "objective" }, depots: { joyce: ["Americans and Afghans"], ganjgal: ["Taliban"] },
  forces: [
    { name: "Embedded Training Team 2-8 with the Afghan army and border police", type: "foot", side: "Americans and Afghans", men: 106, tools: true, at: "rally" },
    { name: "The Taliban in the Ganjgal valley", type: "foot", side: "Taliban", men: 150, tools: true, at: "ganjgal" },
  ],
});
