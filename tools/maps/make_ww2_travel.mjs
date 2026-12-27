// Builds travel maps for The World Wars II at 1 km a hex. Run from this folder after editing:
// npm ci && node make_ww2_travel.mjs
//
// Sources, all plain fact, and the drawing is ours (project doc "world-wars-ii-research"). Le Cateau: II Corps stood on
// the open ground west of the town on 26 August 1914, the 5th Division on the right by Le Cateau, the 3rd and 4th to the
// west; the Germans came from the north and north-east. Towns and villages at their modern places; the Selle and the
// roads drawn by hand.
import { buildCampaign } from "./campaign_lib.mjs";

buildCampaign({
  id: "le-cateau-1914", script: "make_ww2_travel.mjs", title: "Le Cateau, 26 August 1914: II Corps' stand", name: "Le Cateau, 1914 (Caudry to Le Cateau)",
  start_date: "1914-08-26", calendar: "gregorian", latitude: 50, climate: "maritime", climate_shift: 1, hexKm: 1,
  bounds: [3.30, 50.20, 3.66, 49.98], midLat: 50.09,
  header: ["Towns and villages at their modern places; the Selle and the roads drawn by hand and approximate.", "",
    "What happened, briefly: two days after Mons, Smith-Dorrien's exhausted II Corps stood to fight west of Le Cateau on",
    "26 August 1914 rather than retreat with the Germans on its heels. It held them for hours and then fell back south,",
    "with 7,812 casualties of 40,000 and 38 guns lost. Numbers below are round figures for play."],
  places: { lecateau: [50.104, 3.544], caudry: [50.125, 3.411], troisvilles: [50.102, 3.470], reumont: [50.080, 3.515], inchy: [50.120, 3.465],
    busigny: [50.035, 3.470], bertry: [50.087, 3.444], solesmes: [50.184, 3.500], german_n: [50.170, 3.540], german_ne: [50.140, 3.600] },
  names: { lecateau: "Le Cateau", caudry: "Caudry", troisvilles: "Troisvilles", reumont: "Reumont", inchy: "Inchy", busigny: "Busigny", bertry: "Bertry", solesmes: "Solesmes" },
  notes: { lecateau: "The town on the Selle; the 5th Division stood on the spur west of it", caudry: "Where the 3rd and 4th Divisions held the British left", reumont: "Smith-Dorrien's line of retreat ran south past here (ours)" },
  water: [], marsh: [], hills: [], mountains: [], woods: [[[50.010, 3.520], 2]],
  rivers: { selle: [[49.990, 3.560], [50.060, 3.550], [50.104, 3.548], [50.184, 3.505], [50.200, 3.500]] }, majorRivers: [], streams: [], bridges: [], fords: [],
  roads: [["caudry", "inchy", [50.110, 3.500], "lecateau"], ["lecateau", "reumont", "busigny"], ["caudry", "bertry", "busigny"], ["solesmes", "german_n", "lecateau"], ["german_ne", "lecateau"], ["troisvilles", "reumont"]],
  towns: ["lecateau", "caudry", "solesmes"], villages: ["troisvilles", "reumont", "inchy", "busigny", "bertry"],
  kinds: { lecateau: "objective", busigny: "camp" }, depots: { busigny: ["British"], solesmes: ["Germans"] },
  forces: [
    { name: "The 5th Division", type: "foot", side: "British", men: 12000, tools: true, at: "troisvilles" },
    { name: "The 3rd Division", type: "foot", side: "British", men: 12000, tools: true, at: "inchy" },
    { name: "The 4th Division and 19th Brigade", type: "foot", side: "British", men: 16000, tools: true, at: "caudry" },
    { name: "German IV Corps", type: "foot", side: "Germans", men: 25000, tools: true, at: "german_n" },
    { name: "German cavalry", type: "mounted", side: "Germans", men: 6000, tools: false, at: "german_ne" },
  ],
});

buildCampaign({
  id: "v-beach-1915", script: "make_ww2_travel.mjs", title: "Cape Helles, 25 April 1915: the landings at the toe of Gallipoli", name: "Cape Helles, 1915 (the landing beaches)",
  start_date: "1915-04-25", calendar: "gregorian", latitude: 40, climate: "mediterranean", climate_shift: 0, hexKm: 1,
  bounds: [26.10, 40.12, 26.32, 40.02], midLat: 40.07, coast: "drawn",
  header: ["The coastline is drawn by hand (the land data is too coarse here); places at their sites, the beaches approximate; the roads drawn by hand.", "",
    "What happened, briefly: on 25 April 1915 the 29th Division landed at five beaches round Cape Helles. At V Beach,",
    "below Sedd el Bahr, the Dublins in open boats and the men in the River Clyde were shot down by a company of the",
    "Ottoman 26th Regiment; at W Beach the Lancashire Fusiliers fought their way off the wired beach. Numbers below",
    "are round figures for play."],
  places: { seddelbahr: [40.0472, 26.1836], vbeach: [40.0520, 26.1830], wbeach: [40.0580, 26.1760], krithia: [40.0950, 26.2100], achibaba: [40.0900, 26.2450],
    xbeach: [40.0680, 26.1650], ottoman: [40.0800, 26.2000] },
  names: { seddelbahr: "Sedd el Bahr", vbeach: "V Beach", wbeach: "W Beach", krithia: "Krithia", achibaba: "Achi Baba", xbeach: "X Beach" },
  notes: { seddelbahr: "The village and ruined castle on the bluff above V Beach", vbeach: "Where the River Clyde was run aground", krithia: "The village the landing aimed to take on the first day, and never did" },
  water: [[[40.02, 26.10], [40.02, 26.32], [40.085, 26.32], [40.047, 26.205], [40.043, 26.175], [40.055, 26.150], [40.120, 26.135], [40.120, 26.10]]], marsh: [], woods: [], mountains: [], hills: [[[40.0900, 26.2450], 2]],
  rivers: {}, majorRivers: [], streams: [], bridges: [], fords: [],
  roads: [["seddelbahr", "krithia"], ["wbeach", "krithia"], ["vbeach", "seddelbahr"], ["xbeach", "krithia"], ["krithia", "achibaba"]],
  towns: [], villages: ["seddelbahr", "krithia"],
  kinds: { seddelbahr: "objective", krithia: "objective" }, depots: { vbeach: ["British"], krithia: ["Ottomans"] },
  forces: [
    { name: "The covering force at V Beach", type: "foot", side: "British", men: 2750, tools: true, at: "vbeach" },
    { name: "The Lancashire Fusiliers at W Beach", type: "foot", side: "British", men: 950, tools: true, at: "wbeach" },
    { name: "3rd Battalion, 26th Regiment", type: "foot", side: "Ottomans", men: 800, tools: true, at: "ottoman" },
  ],
});

buildCampaign({
  id: "douaumont-1916", script: "make_ww2_travel.mjs", title: "Verdun, 24 October 1916: the French offensive on the right bank", name: "Verdun, 1916 (Souville to Douaumont)",
  start_date: "1916-10-24", calendar: "gregorian", latitude: 49, climate: "maritime", climate_shift: 0, hexKm: 1,
  bounds: [5.30, 49.27, 5.55, 49.14], midLat: 49.20,
  header: ["Places at their modern sites; the Meuse and the roads drawn by hand and approximate.", "",
    "What happened, briefly: on 24 October 1916 three French divisions attacked in fog on the right bank of the Meuse",
    "north-east of Verdun, retook Fort Douaumont and the village, and took some 6,000 prisoners; Fort Vaux held out until",
    "the Germans left it on 2 November. Numbers below are round figures for play."],
  places: { verdun: [49.160, 5.384], douaumont: [49.2172, 5.4378], souville: [49.1900, 5.4280], vaux: [49.2006, 5.4706], fleury: [49.1960, 5.4180],
    bras: [49.2170, 5.3900], german: [49.240, 5.440] },
  names: { verdun: "Verdun", douaumont: "Fort Douaumont", souville: "Fort Souville", vaux: "Fort Vaux", fleury: "Fleury (destroyed)", bras: "Bras-sur-Meuse" },
  notes: { douaumont: "Taken by the Germans almost without a fight on 25 February 1916, retaken by the French on 24 October", souville: "The French attacked from the direction of Souville", vaux: "Held out against the attack of 24 October; abandoned by the Germans on 2 November" },
  water: [], marsh: [], woods: [[[49.230, 5.410], 2], [[49.200, 5.500], 2]], hills: [], mountains: [],
  rivers: { meuse: [[49.140, 5.370], [49.160, 5.382], [49.200, 5.380], [49.240, 5.360], [49.270, 5.340]] }, majorRivers: ["meuse"], streams: [], bridges: ["verdun", "bras"], fords: [],
  roads: [["verdun", "souville", "douaumont"], ["souville", "vaux"], ["verdun", "bras", "douaumont"], ["douaumont", "german"], ["fleury", "souville"]],
  towns: ["verdun"], villages: ["bras", "fleury"],
  kinds: { douaumont: "objective", vaux: "objective", verdun: "camp" }, depots: { verdun: ["French"], german: ["Germans"] },
  forces: [
    { name: "Guyot de Salins' division", type: "foot", side: "French", men: 12000, tools: true, at: "souville" },
    { name: "The other two attacking divisions", type: "foot", side: "French", men: 24000, tools: true, at: "fleury" },
    { name: "The German line before Douaumont", type: "foot", side: "Germans", men: 15000, tools: true, at: "german" },
  ],
});

buildCampaign({
  id: "vimy-1917", script: "make_ww2_travel.mjs", title: "Vimy Ridge, April 1917: the Canadian Corps' attack", name: "Vimy Ridge, 1917 (Neuville to Vimy)",
  start_date: "1917-04-09", calendar: "gregorian", latitude: 50, climate: "maritime", climate_shift: -1, hexKm: 1,
  bounds: [2.68, 50.42, 2.90, 50.30], midLat: 50.36,
  header: ["Places at their modern sites, the ridge and the roads drawn by hand and approximate.", "",
    "What happened, briefly: on 9 April 1917 the four Canadian divisions attacked the seven-kilometre ridge side by side;",
    "most of it fell by noon, Hill 145 on the 10th and the Pimple on the 12th. Numbers below are round figures for play."],
  places: { hill145: [50.3797, 2.7739], pimple: [50.3940, 2.7580], vimy: [50.3720, 2.8100], neuville: [50.3530, 2.7660], thelus: [50.3530, 2.8000],
    givenchy: [50.3930, 2.7810], souchez: [50.3920, 2.7420], canadian: [50.3650, 2.7450], german: [50.3800, 2.8300] },
  names: { hill145: "Hill 145", pimple: "The Pimple", vimy: "Vimy", neuville: "Neuville-Saint-Vaast", thelus: "Thélus", givenchy: "Givenchy-en-Gohelle", souchez: "Souchez" },
  notes: { hill145: "The highest point of the ridge; held out until the morning of 10 April; the Canadian National Vimy Memorial stands on it", pimple: "The knoll at the ridge's northern tip, taken on 12 April" },
  water: [], marsh: [], woods: [[[50.385, 2.790], 1.5]], hills: [[[50.380, 2.775], 2], [[50.394, 2.758], 1]], mountains: [],
  rivers: {}, majorRivers: [], streams: [[[50.400, 2.700], [50.392, 2.742], [50.385, 2.760]]], bridges: [], fords: [],
  roads: [["neuville", "thelus", "vimy"], ["souchez", "givenchy", "vimy"], ["canadian", "hill145", "vimy"], ["vimy", "german"]],
  towns: [], villages: ["vimy", "neuville", "thelus", "givenchy", "souchez"],
  kinds: { hill145: "objective", pimple: "objective" }, depots: { neuville: ["Canadians"], vimy: ["Germans"] },
  forces: [
    { name: "The Canadian Corps' four divisions", type: "foot", side: "Canadians", men: 60000, tools: true, at: "canadian" },
    { name: "Three divisions of the German 6th Army", type: "foot", side: "Germans", men: 30000, tools: true, at: "german" },
  ],
});

buildCampaign({
  id: "passchendaele-1917", script: "make_ww2_travel.mjs", title: "Passchendaele, October 1917: the Canadian Corps in the salient", name: "Passchendaele, 1917 (Ypres to Passchendaele)",
  start_date: "1917-10-30", calendar: "gregorian", latitude: 51, climate: "maritime", climate_shift: 0, hexKm: 1,
  bounds: [2.85, 50.94, 3.10, 50.82], midLat: 50.88,
  header: ["Places at their modern sites; the ridges, the streams and the roads drawn by hand and approximate. The ground",
    "between them is mud.", "",
    "What happened, briefly: the Canadian Corps relieved II Anzac Corps on 18 October 1917 and attacked on 26 and 30",
    "October and 6 and 10 November, taking Passchendaele village on the 6th. Numbers below are round figures for play."],
  places: { passchendaele: [50.9000, 3.0200], crestfarm: [50.8960, 3.0090], bellevue: [50.9060, 2.9960], ypres: [50.8510, 2.8850], zonnebeke: [50.8720, 2.9870],
    gravenstafel: [50.8930, 2.9650], canadian: [50.8900, 2.9800], german: [50.9100, 3.0400] },
  names: { passchendaele: "Passchendaele", crestfarm: "Crest Farm", bellevue: "Bellevue Spur", ypres: "Ypres", zonnebeke: "Zonnebeke", gravenstafel: "Gravenstafel" },
  notes: { crestfarm: "The outer fort of Passchendaele, taken by the 4th Canadian Division on 30 October", bellevue: "The spur west of the village, taken by the 3rd Division on 26-27 October" },
  water: [], marsh: [[[50.895, 2.990], 2.5], [[50.880, 2.960], 2.5]], woods: [], hills: [[[50.900, 3.018], 1.5]], mountains: [],
  rivers: {}, majorRivers: [], streams: [[[50.880, 2.970], [50.895, 2.995], [50.905, 3.010]]], bridges: [], fords: [],
  roads: [["ypres", "zonnebeke", "passchendaele"], ["gravenstafel", "bellevue", "passchendaele"], ["canadian", "crestfarm", "passchendaele"], ["passchendaele", "german"]],
  towns: ["ypres"], villages: ["passchendaele", "zonnebeke", "gravenstafel"],
  kinds: { passchendaele: "objective", crestfarm: "objective" }, depots: { ypres: ["Canadians"], german: ["Germans"] },
  forces: [
    { name: "The 3rd and 4th Canadian Divisions", type: "foot", side: "Canadians", men: 24000, tools: true, at: "canadian" },
    { name: "The German defenders of the ridge", type: "foot", side: "Germans", men: 15000, tools: true, at: "german" },
  ],
});

buildCampaign({
  id: "belleau-wood-1918", script: "make_ww2_travel.mjs", title: "Belleau Wood, June 1918: the Marines before Château-Thierry", name: "Belleau Wood, 1918 (Lucy to Château-Thierry)",
  start_date: "1918-06-06", calendar: "gregorian", latitude: 49, climate: "maritime", climate_shift: 1, hexKm: 1,
  bounds: [3.18, 49.12, 3.46, 48.99], midLat: 49.06,
  header: ["Places at their modern sites; the Marne, the woods and the roads drawn by hand and approximate.", "",
    "What happened, briefly: on 1 June 1918 Château-Thierry and Vaux fell and the Germans moved into Belleau Wood. The US",
    "2nd Division held the line from Hill 142 to Bouresches; on 6 June its Marines took Hill 142 and attacked the wood, which",
    "was cleared only on 26 June. Numbers below are round figures for play."],
  places: { belleau_wood: [49.0790, 3.2900], lucy: [49.0640, 3.2760], bouresches: [49.0640, 3.3050], hill142: [49.0800, 3.2650], torcy: [49.0920, 3.2700],
    belleau: [49.0900, 3.3050], vaux: [49.0420, 3.3500], chateau: [49.0460, 3.4030], american: [49.0550, 3.2600], german: [49.1000, 3.3200] },
  names: { belleau_wood: "Belleau Wood", lucy: "Lucy-le-Bocage", bouresches: "Bouresches", hill142: "Hill 142", torcy: "Torcy", belleau: "Belleau", vaux: "Vaux", chateau: "Château-Thierry" },
  notes: { belleau_wood: "An old hunting reserve of oaks surrounded by wheat; cleared by the Marines on 26 June", hill142: "Taken by the 1st Battalion, 5th Marines, on the morning of 6 June", bouresches: "Taken by the 96th Company on the evening of 6 June" },
  water: [], marsh: [], woods: [[[49.0790, 3.2900], 1]], hills: [[[49.0800, 3.2650], 0.6]], mountains: [],
  rivers: { marne: [[49.030, 3.180], [49.040, 3.300], [49.046, 3.400], [49.035, 3.460]] }, majorRivers: ["marne"], streams: [], bridges: ["chateau"], fords: [],
  roads: [["american", "lucy", "bouresches", "vaux", "chateau"], ["lucy", "hill142", "torcy"], ["torcy", "belleau", "bouresches"], ["belleau", "german"]],
  towns: ["chateau"], villages: ["lucy", "bouresches", "torcy", "belleau", "vaux"],
  kinds: { belleau_wood: "objective", bouresches: "objective" }, depots: { american: ["Americans"], german: ["Germans"] },
  forces: [
    { name: "The 4th Marine Brigade", type: "foot", side: "Americans", men: 8000, tools: true, at: "lucy" },
    { name: "The 237th Division", type: "foot", side: "Germans", men: 8000, tools: true, at: "belleau" },
  ],
});

buildCampaign({
  id: "amiens-1918", script: "make_ww2_travel.mjs", title: "Amiens, 8 August 1918: the black day of the German army", name: "Amiens, 1918 (Villers-Bretonneux to Harbonnières)",
  start_date: "1918-08-08", calendar: "gregorian", latitude: 50, climate: "maritime", climate_shift: 1, hexKm: 1,
  bounds: [2.45, 49.93, 2.78, 49.78], midLat: 49.86,
  header: ["Places at their modern sites; the Somme, the Luce and the roads drawn by hand and approximate.", "",
    "What happened, briefly: on 8 August 1918 the Australian and Canadian Corps, with British III Corps on the left and the",
    "French First Army on the right, attacked east of Amiens on a 13.5 km front and advanced about 11 km. Numbers below are",
    "round figures for play."],
  places: { villers: [49.8690, 2.5150], harbonnieres: [49.8500, 2.6670], hangard: [49.8350, 2.5150], warfusee: [49.8640, 2.5850], cerisy: [49.8930, 2.6200],
    caix: [49.8140, 2.6450], allies: [49.8550, 2.4900], german: [49.8600, 2.7200] },
  names: { villers: "Villers-Bretonneux", harbonnieres: "Harbonnières", hangard: "Hangard", warfusee: "Warfusée", cerisy: "Cerisy", caix: "Caix" },
  notes: { villers: "Where the German advance on Amiens was halted on 4 April; the Australians attacked east from here", hangard: "The first German wounded were brought in from Hangard Wood at 6.30 a.m." },
  water: [], marsh: [], woods: [[[49.8380, 2.5250], 1]], hills: [], mountains: [],
  rivers: { somme: [[49.910, 2.450], [49.900, 2.550], [49.905, 2.650], [49.920, 2.780]], luce: [[49.810, 2.700], [49.825, 2.600], [49.835, 2.520], [49.840, 2.450]] }, majorRivers: ["somme"], streams: [], bridges: [], fords: [],
  roads: [["allies", "villers", "warfusee", "harbonnieres", "german"], ["hangard", "caix", "harbonnieres"], ["cerisy", "warfusee"]],
  towns: ["villers"], villages: ["harbonnieres", "hangard", "warfusee", "cerisy", "caix"],
  kinds: { harbonnieres: "objective", villers: "camp" }, depots: { villers: ["Allies"], german: ["Germans"] },
  forces: [
    { name: "The Australian Corps", type: "foot", side: "Allies", men: 40000, tools: true, at: "allies" },
    { name: "The Canadian Corps", type: "foot", side: "Allies", men: 40000, tools: true, at: "hangard" },
    { name: "The German Second Army's front divisions", type: "foot", side: "Germans", men: 30000, tools: true, at: "german" },
  ],
});

buildCampaign({
  id: "pegasus-bridge-1944", script: "make_ww2_travel.mjs", title: "The Orne bridges, 6 June 1944", name: "The Orne bridges, 1944 (Ouistreham to Ranville)",
  start_date: "1944-06-06", calendar: "gregorian", latitude: 49, climate: "maritime", climate_shift: 0, hexKm: 1,
  bounds: [-0.36, 49.30, -0.18, 49.20], midLat: 49.25,
  header: ["The coastline is Natural Earth's; places at their modern sites; the canal, the Orne and the roads drawn by hand.", "",
    "What happened, briefly: just after midnight on 6 June 1944 Howard's glider force took the Caen canal and Orne river",
    "bridges intact; the 7th Parachute Battalion came to reinforce them, and the commandos from Sword Beach relieved them",
    "later that day. Numbers below are round figures for play."],
  places: { pegasus: [49.2422, -0.2744], horsa: [49.2410, -0.2640], benouville: [49.2420, -0.2830], ranville: [49.2310, -0.2580], ouistreham: [49.2800, -0.2590],
    caen: [49.2050, -0.3600], german: [49.2150, -0.2900] },
  names: { pegasus: "Pegasus Bridge", horsa: "Horsa Bridge", benouville: "Bénouville", ranville: "Ranville", ouistreham: "Ouistreham" },
  notes: { pegasus: "The Caen canal bridge, taken by the glider force at 00:16", horsa: "The Orne river bridge, a few hundred yards east, taken the same night", ouistreham: "Behind Sword Beach, where the commandos landed" },
  water: [], marsh: [], woods: [], hills: [], mountains: [],
  rivers: { canal: [[49.200, -0.330], [49.242, -0.275], [49.280, -0.250]], orne: [[49.200, -0.320], [49.241, -0.264], [49.280, -0.240]] }, majorRivers: ["canal", "orne"], streams: [], bridges: ["pegasus", "horsa"], fords: [],
  roads: [["benouville", "pegasus", "horsa", "ranville"], ["ouistreham", "benouville"], ["benouville", "german"]],
  towns: ["ouistreham"], villages: ["benouville", "ranville"],
  kinds: { pegasus: "objective", horsa: "objective" }, depots: { ranville: ["British"], german: ["Germans"] },
  forces: [
    { name: "Howard's glider force", type: "foot", side: "British", men: 181, tools: true, at: "horsa" },
    { name: "The bridge guards and the 736th Grenadiers' nearby companies", type: "foot", side: "Germans", men: 400, tools: true, at: "german" },
  ],
});

buildCampaign({
  id: "pointe-du-hoc-1944", script: "make_ww2_travel.mjs", title: "Pointe du Hoc, 6-8 June 1944", name: "Pointe du Hoc, 1944 (Omaha Beach to Grandcamp)",
  start_date: "1944-06-06", calendar: "gregorian", latitude: 49, climate: "maritime", climate_shift: 0, hexKm: 1,
  bounds: [-1.08, 49.42, -0.82, 49.32], midLat: 49.37,
  header: ["The coastline is Natural Earth's; places at their modern sites; the coast road drawn by hand.", "",
    "What happened, briefly: on 6 June 1944 three companies of the 2nd Rangers climbed Pointe du Hoc, four miles west of",
    "Omaha Beach, destroyed the guns inland, cut the coast road and held out until relieved from Omaha on 8 June. Numbers",
    "below are round figures for play."],
  places: { pointe: [49.3960, -0.9890], stpierre: [49.3880, -0.9720], grandcamp: [49.3880, -1.0450], vierville: [49.3790, -0.9020], omaha: [49.3720, -0.8800],
    german: [49.3600, -1.0000] },
  names: { pointe: "Pointe du Hoc", stpierre: "Saint-Pierre-du-Mont", grandcamp: "Grandcamp", vierville: "Vierville-sur-Mer", omaha: "Omaha Beach (Dog Green)" },
  notes: { pointe: "The point with its 155 mm battery; the guns had been moved about a mile inland", omaha: "Where the rest of the Rangers landed, and the relief came from on 8 June" },
  water: [], marsh: [], woods: [], hills: [], mountains: [],
  rivers: {}, majorRivers: [], streams: [], bridges: [], fords: [],
  roads: [["grandcamp", "stpierre", "vierville", "omaha"], ["pointe", "stpierre"], ["stpierre", "german"]],
  towns: ["grandcamp"], villages: ["stpierre", "vierville"],
  kinds: { pointe: "objective" }, depots: { omaha: ["Americans"], german: ["Germans"] },
  forces: [
    { name: "Force A: Companies D, E and F, 2nd Rangers", type: "foot", side: "Americans", men: 225, tools: true, at: "pointe" },
    { name: "The 5th Rangers and the rest of the 2nd, from Omaha", type: "foot", side: "Americans", men: 700, tools: true, at: "vierville" },
    { name: "The 914th Grenadiers", type: "foot", side: "Germans", men: 1500, tools: true, at: "german" },
  ],
});

buildCampaign({
  id: "arnhem-bridge-1944", script: "make_ww2_travel.mjs", title: "Arnhem, September 1944: the road to the bridge", name: "Arnhem, 1944 (Wolfheze to the road bridge)",
  start_date: "1944-09-17", calendar: "gregorian", latitude: 52, climate: "maritime", climate_shift: 0, hexKm: 1,
  bounds: [5.72, 52.02, 5.96, 51.90], midLat: 51.96,
  header: ["Places at their modern sites; the Nederrijn and the roads drawn by hand and approximate.", "",
    "What happened, briefly: the 1st Airborne Division dropped about eight miles west of Arnhem on 17 September 1944. Only",
    "Frost's force reached the road bridge, by the riverside road; the rest were blocked and fell back to Oosterbeek.",
    "Numbers below are round figures for play."],
  places: { bridge: [51.9780, 5.9120], oosterbeek: [51.9870, 5.8370], wolfheze: [52.0000, 5.7900], heelsum: [51.9930, 5.7550], dz: [51.9980, 5.7700],
    elst: [51.9180, 5.8460], arnhem: [51.9850, 5.9100], german: [51.9950, 5.9300] },
  names: { bridge: "Arnhem road bridge", oosterbeek: "Oosterbeek", wolfheze: "Wolfheze", heelsum: "Heelsum", dz: "The drop zones", elst: "Elst", arnhem: "Arnhem" },
  notes: { bridge: "The north end held by Frost's force from the evening of 17 September to the 21st", dz: "Where the 1st Parachute Brigade landed, about eight miles west of the bridge" },
  water: [], marsh: [], woods: [[[52.000, 5.800], 2], [[51.990, 5.860], 1.5]], hills: [], mountains: [],
  rivers: { nederrijn: [[51.975, 5.720], [51.978, 5.800], [51.975, 5.860], [51.978, 5.912], [51.970, 5.960]] }, majorRivers: ["nederrijn"], streams: [], bridges: ["bridge"], fords: [],
  roads: [["dz", "heelsum", [51.982, 5.800], "oosterbeek", "arnhem", "bridge", "elst"], ["dz", "wolfheze", "oosterbeek"], ["arnhem", "german"]],
  towns: ["arnhem", "oosterbeek"], villages: ["wolfheze", "heelsum", "elst"],
  kinds: { bridge: "objective", dz: "camp" }, depots: { dz: ["British"], german: ["Germans"] },
  forces: [
    { name: "Frost's force", type: "foot", side: "British", men: 740, tools: true, at: "dz" },
    { name: "The 1st and 3rd Parachute Battalions", type: "foot", side: "British", men: 1200, tools: true, at: "heelsum" },
    { name: "The 9th SS reconnaissance battalion", type: "mounted", side: "Germans", men: 400, tools: false, at: "elst" },
    { name: "SS battle groups in Arnhem", type: "foot", side: "Germans", men: 2000, tools: true, at: "german" },
  ],
});

