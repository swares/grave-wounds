// Builds travel maps for Korea and Vietnam II at 1 km a hex. Run from this folder after editing:
// npm ci && node make_kv2_travel.mjs
//
// Sources, all plain fact, and the drawing is ours (project doc "korea-vietnam-ii-research"). Places at their modern sites,
// approximate; rivers and roads drawn by hand.
import { buildCampaign } from "./campaign_lib.mjs";

buildCampaign({
  id: "imjin-1951", script: "make_kv2_travel.mjs", title: "The Imjin River, April 1951: the 29th Brigade's front", name: "Imjin River, 1951",
  start_date: "1951-04-22", calendar: "gregorian", latitude: 38, climate: "korea", climate_shift: 0, hexKm: 1,
  bounds: [126.84, 38.02, 127.06, 37.88], midLat: 37.95,
  header: ["The Imjin and the roads drawn by hand; places at their sites, approximate.", "",
    "What happened, briefly: on the night of 22 April 1951 the Chinese 63rd Army waded the Imjin against the British 29th",
    "Brigade, holding a 12-mile front on the road to Seoul. The Glosters, on the left, were cut off on Hill 235 and held it",
    "until the morning of the 25th. Numbers below are round figures for play."],
  places: { gloster: [37.9425, 126.9392], castle: [37.965, 126.935], choksong: [37.975, 126.945], ford: [37.985, 126.935], solmari: [37.935, 126.945],
    brigade: [37.925, 127.000] },
  names: { gloster: "Hill 235 (Gloster Hill)", castle: "Castle Hill", choksong: "Choksong", ford: "Gloster Crossing (the ford)", solmari: "Solma-ri",
    brigade: "29th Brigade headquarters" },
  notes: { gloster: "Where the Glosters held out until the morning of 25 April", ford: "Where the Chinese waded the river on the night of 22 April" },
  rivers: { imjin: [[38.00, 126.84], [37.99, 126.90], "ford", [37.99, 126.98], [38.01, 127.02], [38.02, 127.06]] }, majorRivers: ["imjin"],
  streams: [[[37.97, 126.945], [37.94, 126.955], [37.90, 126.96]]], bridges: [], fords: ["ford"],
  water: [], marsh: [], woods: [], hills: [[[37.9425, 126.9392], 0.8], [[37.965, 126.935], 0.6]], mountains: [],
  roads: [["choksong", "solmari", "brigade"], ["ford", "choksong"]],
  towns: [], villages: ["choksong", "solmari"],
  kinds: { gloster: "objective" }, depots: { brigade: ["United Nations"], ford: ["Chinese"] },
  forces: [
    { name: "1st Battalion, the Gloucestershire Regiment", type: "foot", side: "United Nations", men: 800, tools: true, at: "gloster" },
    { name: "The Chinese 187th Division", type: "foot", side: "Chinese", men: 9000, tools: true, at: "ford" },
  ],
});

buildCampaign({
  id: "wolmido-1950", script: "make_kv2_travel.mjs", title: "Inchon, September 1950: the harbour and the landing beaches", name: "Inchon, 1950",
  start_date: "1950-09-15", calendar: "gregorian", latitude: 37, climate: "korea", climate_shift: 1, hexKm: 0.5,
  bounds: [126.56, 37.51, 126.68, 37.43], midLat: 37.47, coast: "drawn",
  header: ["The harbour, the island and the shore drawn by hand as boxes; the tidal mud flats not told apart from the sea.", "",
    "What happened, briefly: on 15 September 1950 the 3rd Battalion, 5th Marines took Wolmi-do on the morning tide; the 5th",
    "Marines landed at Red Beach and the 1st Marines at Blue Beach on the evening tide, and Seoul was retaken on 29 September.",
    "Numbers below are round figures for play."],
  places: { wolmido: [37.4745, 126.5975], red: [37.4790, 126.6160], blue: [37.4560, 126.6420], inchon: [37.4730, 126.6250], sowolmi: [37.4670, 126.5990] },
  names: { wolmido: "Wolmi-do", red: "Red Beach", blue: "Blue Beach", inchon: "Inchon", sowolmi: "So-Wolmi-do" },
  notes: { wolmido: "Green Beach on its north-west face; taken by 3/5 Marines on the morning of 15 September" },
  water: [[[37.43, 126.56], [37.51, 126.56], [37.51, 126.608], [37.488, 126.608], [37.488, 126.590], [37.462, 126.590], [37.462, 126.62], [37.43, 126.62]]],
  marsh: [], woods: [], hills: [[[37.4745, 126.5975], 0.4]], mountains: [],
  rivers: {}, majorRivers: [], streams: [], bridges: [], fords: [],
  roads: [["wolmido", "inchon"], ["red", "inchon", "blue"]],
  towns: ["inchon"], villages: [],
  kinds: { wolmido: "objective", inchon: "objective" }, depots: { wolmido: ["United Nations"], inchon: ["North Koreans"] },
  forces: [
    { name: "3rd Battalion, 5th Marines", type: "foot", side: "United Nations", men: 1250, tools: true, at: "wolmido" },
    { name: "The Inchon garrison", type: "foot", side: "North Koreans", men: 2000, tools: true, at: "inchon" },
  ],
});

buildCampaign({
  id: "naktong-1950", script: "make_kv2_travel.mjs", title: "The Naktong Bulge, August 1950", name: "Naktong Bulge, 1950",
  start_date: "1950-08-17", calendar: "gregorian", latitude: 35, climate: "korea", climate_shift: 1, hexKm: 1,
  bounds: [128.38, 35.52, 128.60, 35.38], midLat: 35.45,
  header: ["The Naktong and the roads drawn by hand; places at their sites, approximate.", "",
    "What happened, briefly: on the night of 5-6 August 1950 the North Korean 4th Division crossed the Naktong near Yongsan",
    "into the bulge of the river; the 24th Division and then the 1st Provisional Marine Brigade drove it back across by 19",
    "August. Numbers below are round figures for play."],
  places: { yongsan: [35.448, 128.530], obongni: [35.445, 128.480], cloverleaf: [35.455, 128.490], ohang: [35.455, 128.430], tugok: [35.438, 128.470] },
  names: { yongsan: "Yongsan", obongni: "Obong-ni Ridge", cloverleaf: "Cloverleaf Hill", ohang: "Ohang ferry", tugok: "Tugok" },
  notes: { obongni: "The strongpoint of the North Korean bridgehead; attacked by the Marines on 17 August", ohang: "Where the North Koreans crossed on the night of 5-6 August" },
  rivers: { naktong: [[35.52, 128.44], [35.48, 128.425], "ohang", [35.42, 128.43], [35.38, 128.46]] }, majorRivers: ["naktong"],
  streams: [], bridges: [], fords: ["ohang"],
  water: [], marsh: [], woods: [], hills: [[[35.445, 128.480], 0.8], [[35.455, 128.490], 0.6]], mountains: [],
  roads: [["ohang", "tugok", "obongni", "yongsan"], ["cloverleaf", "yongsan"]],
  towns: ["yongsan"], villages: ["tugok"],
  kinds: { obongni: "objective" }, depots: { yongsan: ["United Nations"], ohang: ["North Koreans"] },
  forces: [
    { name: "The 1st Provisional Marine Brigade", type: "foot", side: "United Nations", men: 4000, tools: true, at: "yongsan" },
    { name: "The North Korean 4th Division", type: "foot", side: "North Koreans", men: 7000, tools: true, at: "obongni" },
  ],
});

buildCampaign({
  id: "hook-1953", script: "make_kv2_travel.mjs", title: "The Hook, May 1953: the Commonwealth Division's front by the Samichon", name: "The Hook, 1953",
  start_date: "1953-05-28", calendar: "gregorian", latitude: 38, climate: "korea", climate_shift: 0, hexKm: 1,
  bounds: [126.76, 38.08, 126.94, 37.98], midLat: 38.03,
  header: ["The Samichon and the roads drawn by hand; places at their sites, approximate.", "",
    "What happened, briefly: in the last months of the war the Hook, a ridge on the 1st Commonwealth Division's front, was",
    "fought over three times; on the night of 28-29 May 1953 the Duke of Wellington's Regiment held it. Numbers below are",
    "round figures for play."],
  places: { hook: [38.0291, 126.8425], yongdong: [38.015, 126.860], samichon: [38.040, 126.800], chinese: [38.050, 126.845], rear: [38.000, 126.880] },
  names: { hook: "The Hook", yongdong: "Yong Dong", samichon: "The Samichon valley", chinese: "The Chinese hills", rear: "Brigade rear" },
  notes: { hook: "Held by the Dukes on the night of 28-29 May 1953" },
  rivers: { samichon: [[38.08, 126.79], [38.04, 126.80], [38.00, 126.79], [37.98, 126.78]] }, majorRivers: [],
  streams: [], bridges: [], fords: [],
  water: [], marsh: [], woods: [], hills: [[[38.0291, 126.8425], 0.6], [[38.015, 126.860], 0.5], [[38.050, 126.845], 0.8]], mountains: [],
  roads: [["rear", "yongdong", "hook"]],
  towns: [], villages: [],
  kinds: { hook: "objective" }, depots: { rear: ["United Nations"], chinese: ["Chinese"] },
  forces: [
    { name: "1st Battalion, the Duke of Wellington's Regiment", type: "foot", side: "United Nations", men: 800, tools: true, at: "hook" },
    { name: "The Chinese 133rd Division", type: "foot", side: "Chinese", men: 6500, tools: true, at: "chinese" },
  ],
});

buildCampaign({
  id: "longtan-1966", script: "make_kv2_travel.mjs", title: "Long Tan, August 1966: Nui Dat and the plantation", name: "Long Tan, 1966",
  start_date: "1966-08-18", calendar: "gregorian", latitude: 11, climate: "tropical", climate_shift: 0, hexKm: 0.5,
  bounds: [107.20, 10.62, 107.32, 10.52], midLat: 10.57,
  header: ["Places at their sites, approximate; the plantation's edges and the tracks drawn by hand.", "",
    "What happened, briefly: on 17 August 1966 the 1st Australian Task Force base at Nui Dat was mortared from the east; next",
    "day D Company, 6 RAR, sent out to find the firing positions, ran into the Viet Cong in the Long Tan rubber plantation.",
    "Numbers below are round figures for play."],
  places: { nuidat: [10.583, 107.236], plantation: [10.570, 107.262], longtan: [10.560, 107.282], vc: [10.585, 107.290] },
  names: { nuidat: "Nui Dat", plantation: "Long Tan rubber plantation", longtan: "Long Tan village", vc: "The Viet Cong's camp (supposed)" },
  notes: { nuidat: "The 1st Australian Task Force base", plantation: "Where D Company fought on 18 August 1966" },
  rivers: {}, majorRivers: [], streams: [], bridges: [], fords: [],
  water: [], marsh: [], woods: [[[10.570, 107.262], 1.2], [[10.590, 107.300], 1.5]], hills: [[[10.583, 107.236], 0.3]], mountains: [],
  roads: [["nuidat", "plantation", "longtan"]],
  towns: [], villages: ["longtan"],
  kinds: { plantation: "objective" }, depots: { nuidat: ["Australians"], vc: ["Viet Cong"] },
  forces: [
    { name: "6th Battalion, Royal Australian Regiment", type: "foot", side: "Australians", men: 800, tools: true, at: "nuidat" },
    { name: "The 275th Regiment and D445 Battalion", type: "foot", side: "Viet Cong", men: 2000, tools: true, at: "vc" },
  ],
});

buildCampaign({
  id: "apbac-1963", script: "make_kv2_travel.mjs", title: "Ap Bac, January 1963: the 7th Division's operation in Dinh Tuong", name: "Ap Bac, 1963",
  start_date: "1963-01-02", calendar: "gregorian", latitude: 10, climate: "tropical", climate_shift: 0, hexKm: 1,
  bounds: [106.12, 10.49, 106.28, 10.39], midLat: 10.44,
  header: ["The canals and the roads drawn by hand; places at their sites, approximate.", "",
    "What happened, briefly: on 2 January 1963 the ARVN 7th Division moved on Tan Thoi, where an American aircraft had traced",
    "a Viet Cong radio, and found the Viet Cong dug in along the canal at Ap Bac. Numbers below are round figures for play."],
  places: { apbac: [10.4383, 106.1953], tanthoi: [10.4560, 106.1930], mytho: [10.40, 106.27], landing: [10.4400, 106.1800] },
  names: { apbac: "Ap Bac", tanthoi: "Tan Thoi", mytho: "Road to My Tho", landing: "The reserve's landing zone" },
  notes: { apbac: "Where the Viet Cong held the tree line along the canal on 2 January 1963" },
  rivers: {}, majorRivers: [], streams: [[[10.49, 106.192], [10.456, 106.193], [10.438, 106.196], [10.39, 106.20]]], bridges: [], fords: [],
  water: [], marsh: [[[10.44, 106.20], 4]], woods: [], hills: [], mountains: [],
  roads: [["mytho", "apbac"]],
  towns: [], villages: ["apbac", "tanthoi"],
  kinds: { apbac: "objective" }, depots: { mytho: ["South Vietnamese"], tanthoi: ["Viet Cong"] },
  forces: [
    { name: "The 7th Division's task forces", type: "foot", side: "South Vietnamese", men: 1400, tools: true, at: "mytho" },
    { name: "The 261st and 514th Battalions", type: "foot", side: "Viet Cong", men: 350, tools: true, at: "apbac" },
  ],
});

buildCampaign({
  id: "albany-1965", script: "make_kv2_travel.mjs", title: "The Ia Drang valley, November 1965: X-Ray, Albany and Columbus", name: "Ia Drang, 1965 (Albany)",
  start_date: "1965-11-17", calendar: "gregorian", latitude: 14, climate: "central_highlands", climate_shift: 0, hexKm: 1,
  bounds: [107.62, 13.62, 107.78, 13.52], midLat: 13.57,
  header: ["Places at their sites, approximate; the Ia Drang and the Chu Pong massif drawn by hand.", "",
    "What happened, briefly: after the three days at LZ X-Ray, on 17 November 1965 the 2/5th Cavalry marched to LZ Columbus and",
    "the 2/7th Cavalry toward LZ Albany, to clear the area for B-52 strikes; the 2/7th was ambushed short of the clearing.",
    "Numbers below are round figures for play."],
  places: { xray: [13.567, 107.715], albany: [13.598, 107.700], columbus: [13.585, 107.735], chupong: [13.545, 107.705] },
  names: { xray: "LZ X-Ray", albany: "LZ Albany", columbus: "LZ Columbus", chupong: "The Chu Pong massif" },
  notes: { albany: "Where the 2/7th Cavalry was ambushed on 17 November 1965", xray: "Fought for from 14 to 16 November" },
  rivers: { iadrang: [[13.62, 107.64], [13.61, 107.70], [13.615, 107.78]] }, majorRivers: [],
  streams: [], bridges: [], fords: [],
  water: [], marsh: [], woods: [[[13.59, 107.70], 2]], hills: [], mountains: [[[13.545, 107.705], 1.2]],
  roads: [["xray", "albany"], ["xray", "columbus"]],
  towns: [], villages: [],
  kinds: { albany: "objective" }, depots: { columbus: ["Americans"], chupong: ["North Vietnamese"] },
  forces: [
    { name: "2nd Battalion, 7th Cavalry", type: "foot", side: "Americans", men: 400, tools: true, at: "xray" },
    { name: "8th Battalion, 66th Regiment", type: "foot", side: "North Vietnamese", men: 1000, tools: true, at: "chupong" },
  ],
});

buildCampaign({
  id: "anloc-1972", script: "make_kv2_travel.mjs", title: "Binh Long, April 1972: An Loc, Loc Ninh and Highway 13", name: "An Loc, 1972",
  start_date: "1972-04-13", calendar: "gregorian", latitude: 12, climate: "tropical", climate_shift: 0, hexKm: 1,
  bounds: [106.52, 11.74, 106.72, 11.58], midLat: 11.66,
  header: ["Places at their sites, approximate; Highway 13 drawn by hand.", "",
    "What happened, briefly: in April 1972 three North Vietnamese divisions came over the border into Binh Long; the 5th took",
    "Loc Ninh, the 7th cut Highway 13 south of An Loc, and the 9th attacked An Loc, held by the ARVN 5th Division until the",
    "siege was lifted in June. Numbers below are round figures for play."],
  places: { anloc: [11.6560, 106.6060], quanloi: [11.6760, 106.6380], windy: [11.6300, 106.6100], north: [11.7300, 106.6000], south: [11.5900, 106.6000] },
  names: { anloc: "An Loc", quanloi: "Quan Loi airstrip", windy: "Windy Hill", north: "Highway 13 north, to Loc Ninh", south: "Highway 13 south, to Chon Thanh" },
  notes: { anloc: "Capital of Binh Long province; first attacked on 13 April 1972", quanloi: "Overrun by the 9th Division on 7 April" },
  rivers: {}, majorRivers: [], streams: [], bridges: [], fords: [],
  water: [], marsh: [], woods: [[[11.66, 106.62], 3]], hills: [[[11.6300, 106.6100], 0.5]], mountains: [],
  roads: [["north", "anloc", "south"], ["anloc", "quanloi"]],
  towns: ["anloc"], villages: [],
  kinds: { anloc: "objective" }, depots: { anloc: ["South Vietnamese"], north: ["North Vietnamese"] },
  forces: [
    { name: "The ARVN 5th Division in An Loc", type: "foot", side: "South Vietnamese", men: 3500, tools: true, at: "anloc" },
    { name: "The 9th Division", type: "foot", side: "North Vietnamese", men: 9000, tools: true, at: "north" },
  ],
});
