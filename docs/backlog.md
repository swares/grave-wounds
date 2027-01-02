# Backlog

Known gaps and deferred work, so they are not lost. Each entry says what happens now, why
it falls short, and one way to fix it. Open design decisions (stop-check calibration, how
much the book leans on the roller, disease sets for later eras) are tracked in the
checklist at the end of [design.md](design.md), not here.

When an item is done, delete it here and note it in the pull request that closes it.

## Playtests and release

Work that is not a rule or a page. Most of the detail is kept elsewhere; this section says where,
so that the backlog is the one place to start. Items in a project doc are in the Claude project,
not this repository.

- **Ways to play: where each stands** (reviewed 7 November 2026; revisit after the first table playtest).
  More ways to play reach more people. Five are aimed at:

  | Way to play | Support | What works | The main gap |
  | --- | --- | --- | --- |
  | Online head to head (PvP): commander against commander | First cut | The field map's Play online (a seat a side, room codes; each player sees his side's view and moves on his side's move; the GM's page hosts); two people on one screen with the side's view; the commander against itself to check a battlefield | Two commanders can each command a side on the travel map from the campaign console's Players online (orders given at once, Ready marks), with a GM running the clock or with none (No GM: the clock runs when both are ready, each attacks from his page, a battle on a battlefield is set up, run and sent back by itself; one commander may host from a second tab, on trust); a fight on open ground still needs hands at the console to set out the units; the TURN relay is built but off until its key is added (worker/README.md, The relay); the log is filtered by name; set-up is the GM's |
  | Online: you against the commander (solo) | Strong | The enemy commander on the field map (sees only what its units see, reserves, guns, objectives), Beat history and its scorecard, the GM's script on the roller, the rules' chapter on playing alone, the commander running the travel map's day, and moving a side on it (Moved by); a war played alone season by season (posture, journal, promotion, the season's fights; played through end to end in solo play tests 16 and 17) | Runs in the browser with no connection needed; a force's fatigue, hunger and a recent beating now carry from the march into a field battle (#625), and the commander now moves a side on the travel map from what it has seen and sends its own fights when the stronger (#627, #629); on the field map it can choose its own stance (#632), and on the roller a side whose leader falls checks morale (#631). Never played by a person end to end |
  | Online with a GM: a GM and his party (VTT) | First cut | The GM hosts from the roller or the campaign console; players join by room code and see their men, the public news and their fights (on the roller, and on the field map for a player whose man is a hero there), propose orders, and see only what their side has seen; watchers, by the GM's leave, on the roller, field map and campaign page (#651-#653) | The travel map is not shared online for moving forces; the TURN relay for strict networks waits on its key; no voice or chat (groups bring their own); tested only with scripted players |
  | At the table: an RPG with a GM | Good on paper, untested | The rule book and five period books, the team builder's sheets, the roller as the GM's aid, the council card, the tables | The 309-page tables PDF is a reference; the armoury and making a man on paper print one era each, but are not yet tried with pencil and dice; never played at a table |
  | At the table: print-and-play modules | Three modules | Ferrybridge (the playtest packet 0.3.0, with wound cards and a Blood and pain tracker on each sheet), *The king's baggage* (Agincourt, #644) and *The escalade* (Badajoz, #649): characters, map, counters, roster and reference, laid out for printing on both sides; the two later ones also on the roller (#645, #650) | None yet played at a table; no battle-scale module; the plan for more is under *Print-and-play modules* |

  What would widen the reach most, in order: the Ferrybridge playtest (it tests both table rows);
  the first solo playtest by a person (below: *A solo war, played by a person*);
  the field map online (first cut: the field page hosts, a seat a side, and the campaign console
  relays it for a GM's party); the TURN relay switched on (built: it needs its Cloudflare key) before strangers are asked to play online. Solo is the
  strongest today, which suits itch.io's Solo RPG category.
- **A solo war, played by a person** (planned 24 November 2026: the user, first). Every solo war so
  far is scripted (solo play tests 16 and 17, about 150 whole-war test runs); whether the season
  loop is fun, or only numbers, is the open question. Play Italy (8 seasons) or the Western Front
  (18) in an evening, as the rule book's *A war, season by season* (`#alone-war`) says: Standard
  or Gritty, the posture chosen each season, some small fights played on the roller, and **Save
  the journal** at the end. Note:
  - which seasons dragged, or were only pressing buttons;
  - whether the posture was a real choice;
  - whether the season's log read clearly;
  - which small fights were played and which rolled;
  - deaths, deeds and promotions that felt too common or too rare.

  The journal and the notes go to a project doc, as the play tests do.
- **Table playtests.** None has been recorded: every result so far is self-play. The four to run
  are in the README's *Next steps*, and `design.md` has the disease numbers to try over a few weeks
  of camp. The playability review (project doc `claude/playability-review.md`) ranks this first.
- **The playtest packet, version 0.2** (`dist/playtest-packet.html`, the module `data/modules/ferrybridge.yaml`
  built by `gravewounds/playtest.py`, its words in `templates/modules/ferrybridge/` and the pages every module shares in `templates/modules/shared/`). Wars of the Roses, four pregenerated men with camp roles, a
  fight at the Aire crossing and a week in camp, played on the roller or on paper, with feedback
  through the feedback form (`feedback.html`, which forwards to it; from 0.2.4 the packet prints no email address). Version 0.2 adds the kit to play it on paper, at the back: a one-page quick reference, a hex map
  of the ford printed true to size (2 yards a hex, with an approach track for the enemy's first 18 hexes),
  counters to cut out (the nine men, and Down, Stopped, Bound, Prisoner, Bleed, Aimed, Fate and Round
  markers), the GM's roster of Clifford's five with Blood to tick off, and a blank character sheet. The
  ford's rule (the river too deep elsewhere; advance only in the ford) is the scenario's own. Not yet run by people. Its scenario pages are ours and untested at the table; the weekly
  rules are simplified for paper (the flux alone, at Endurance 50, and a fixed week's weather). Project
  doc *Grave Wounds: playtest packet outline* holds the three rounds of testing, the publishing path
  and the formats to consider (itch.io, Foundry VTT, desktop, Android).
- **Phones.** The roller, team builder and campaign console have a phone layout with full-size taps, checked in a phone-sized browser (`tools/campaign/phone.py`), not yet on a real phone. The field and travel maps have full-size taps and zoom (−, +, Fit and two-finger pinch; `templates/mapzoom.js`). On a phone the field page has an order bar at the foot of the screen for the selected unit (◀ ▶ through the units, Show, More, Turn left and right, Undo, and Start the battle / Next). Zoomed in, the field map follows the fighting: after each exchange it scrolls to the units in contact nearest the view (a "follow the fighting" tick under the map turns it off). On a phone the field page is in four tabs (Map, Battle, Units, Story), with the phase or latest message under them. The travel map is in four tabs too (Map, Forces, Camp, Day), with a bar for the selected force and the clock. Watchers (the roller's and the field map's Play online, `tools/net/watch.py`; the campaign page's Players online, `tools/net/campwatch.py`) get a watching page with no controls, in tabs on a phone.
- **Print-and-play modules.** More ways to play reach more people: the plan is to publish print-and-play
  adventures like the old modules, each a scenario with its pregenerated men, map, counters, roster, the
  tables it needs and a quick reference, playable on paper or on the pages. Ferrybridge (the playtest
  packet) is the first. Done since: each era's common weapons and armour on one printed page (the
  armoury, `armoury.html`, #620 and #621), Ask the dice on the printed tables (#619), and making a man on
  paper (`makeaman.html` and the period books' Making a team tables, #622; with his age at enlistment and ageing every 4 years, #646). The second module (#644): *The king's baggage* (`dist/module-agincourt-baggage.html`), Agincourt 1415: four men with the English baggage at Maisoncelles, the raid on it (Monstrelet; Barker), a plunder rule, and the march to Calais; the four, the ground and the raiders' numbers are ours, and on the roller (`team.html#baggage`, #645) the script playing both sides has the four hold in 6 of 12 (`tools/campaign/modulefight.py baggage`), against Ferrybridge's 5 of 12, so the raiders stand as they are; the script knows nothing of the plunder rule. The third (#649): *The escalade* (`dist/module-badajoz-escalade.html`), Badajoz 1812: four men of a company of foot up a ladder onto the rampart of San Vicente at night (historyofwar; Napier; Stanhope; Kincaid), the sack and the week after; the first module with muskets (reloading, shot wounds, night and firelight on paper), its French four after the script's runs (`tools/campaign/modulefight.py escalade`, team.html#escalade). The shared pages take their weapon words from the module (`playtest.SHARED`). Still to come: further modules; field battles, travel and the campaign on paper are
  further off, since the pages do their arithmetic. The plan, if the Ferrybridge playtest goes well:
  - **Fix the shared parts first.** What the playtest finds slow or unclear on paper is fixed in what every
    module shares (the quick reference, the table booklet, the counters and map style) before it is copied.
  - **Skirmish modules next**, like Ferrybridge: a small action at the edge of a battle already researched,
    with four pregenerated men, a hex map, counters, the enemy's roster and a quick reference. One or two
    more, from other periods, so the series reaches medieval, Napoleonic and modern players (candidates:
    the baggage raid at Agincourt, a breach at Badajoz, a patrol on Tumbledown, the ditch at Dornach).
    `gravewounds/playtest.py` is now a module generator (24 November 2026): each module a data file in
    `data/modules/` (its men, foes, tables, map, weather and words) built to its own page and PDF; Ferrybridge
    is the first, and comes out as before. A second module is a new data file and its text. The printed
    map is the module's too: its ground in blocks of rows and columns, each with its colour, its words
    placed by hex and row, and the approach track only if it has one (#639), so any ground can be drawn.
  - **Then a battle module:** a battle such as Towton or Albuera on paper, with unit counters, a printed
    battlefield and paper rules for formations, morale and losses, which the field page now works out.
    Start small, a wing or a few units a side, to learn whether battle-scale play is quick enough at a table.
- **Comments from visitors.** A private Google Form, linked from the signup block, the Rules and books, and the packet. There is no public comment section yet.
- **Feedback on the core rules.** The review's next step after a table playtest: post the core
  rules, not the whole book, to r/RPGdesign, BRP Central and the Hârn community, then the wider
  wargame, solo and video-game audiences. Check each community's self-promotion rules first.
- **Crowdfunding preparation, paused on purpose** (November 2026). The human work ledger, the
  mailing-list signup, Kickstarter planning and the title art. The state and to-do list are in
  project doc `claude/human-ledger-handoff.md`, with the evidence in
  `claude/human-ledger-evidence.md`.
  The visit counter is in (Cloudflare Web Analytics, on the start page, How to play and the books; see
  `templates/privacy.html`). The news signup (`templates/signup.html`) is on the start page, under a battle's Beat history result and at the end of How to play, posting straight to Kit with no script; the books and the printed tables link to it.
- **The email to The Fat Electrician: yet to send.** The draft, the one-page overview and the World
  Wars book copy were made on 25 October 2026. Before sending, rebuild the book from current main
  and fill in its share link. Then one follow-up after about two weeks.
- **Battlefield source disputes** (`docs/battlefield-open-questions.md`). Each is a dispute no
  official history settles, or a point resting on one report; the data stands until better
  evidence turns up. New ones go there, not here.
- **The book pictures' licences.** None of the 68 picture slots in `data/pictures/` has its file
  yet, and each licence must be checked before its picture goes in.
- **Sources and Methods: the infringement check.** Before release, check every source for what may
  be reprinted and what must be cited or re-derived. The play books can ship without waiting for it.
  Quotations, checked 24 November 2026 (`tools/release/quotes.py` lists every one in the books and the
  Rules, longest first): the longest is 14 words, and only four reach 12, so the books quote a line,
  not passages. Still to check: the wound tables and figures built from modern studies (the facts are
  free to use, but each table's layout and selection should be ours, and each cited), and the period
  pictures' licences (above).

## Deferred work

- **The Late Wars II: what its battlefields lack** (data/books.yaml `late_wars_2`; the project's late-wars-ii-research
  doc). Gaps, as found:
  - Ganjgal: the Taliban's split and the helicopters' arrival are ours; the artillery refused is left off (no American guns on the field); the gun trucks' five trips are not scripted.
  - Grozny 1996: the first morning only, at the government offices (not the airfields, the relief columns or the counter-offensive); drawn as a grid; every number is ours; the travel map is Grozny 1995's.
  - Mount Longdon: the ridge is drawn by hand; the platoons' strengths, the guns and every time but the 02:00 counter-attack are ours; C Company in reserve is left out; the travel map is Tumbledown's.
  - Medina Ridge: one task force's slice of the front; every number is ours; the counter-battery fire that destroyed two Iraqi artillery battalions is folded into the American guns.
  - Musa Qala: one attack of the 40 days (26 August); the town is drawn by hand and the wall as works round the yard; the split of garrison and attackers is ours; the Danes' and the Pathfinders' weeks are left out.
  - Najaf: the evening assault of 5 August only (not the police station, the downed Huey or the weeks after); the companies' strengths and every militia number are ours; the restrictions on fire into the cemetery are a note, not a rule.
  - Nasiriyah: the fight at the Saddam Canal bridge only (not the 507th's ambush or Ambush Alley); Company C's split, its AAVs and every Iraqi number are ours; the A-10s' friendly fire is a phase note, not modelled.
  - Takur Ghar: from Razor 01's crash only (not the SEALs' two landings); the al-Qaeda split and the second chalk's arrival time are ours; the AC-130 and the Predator are left out; the climb is not played.
  - Two Sisters: the peaks are drawn by hand; the companies' and platoons' strengths and the guns are ours; HMS Glamorgan's Exocet hit is a note, not on the field; the travel map is Tumbledown's.
  - Wireless Ridge: the ridge is drawn by hand; the companies' strengths and every time but the 21:45 start are ours; C (Patrols) Company is left out; the travel map is Tumbledown's.
  - The enemy commander's self-play (36 runs each, on GitHub, run 52410074926): as fought in Mount Longdon 7 runs, Two
    Sisters 24, Wireless Ridge 29, Medina Ridge 36, Grozny 36 (35), Takur Ghar 11, Nasiriyah 2, Najaf 0, Musa Qala 36 and
    Ganjgal 36. Mismatches: Longdon (3 Para loses 42% to the Argentines' 49%); Takur Ghar (the Americans lose 90%: the
    seven Rangers at the wreck break before the second chalk comes); Nasiriyah (Company C is driven off the bridge,
    losing 37%); Najaf (the Marines clear the tombs, where they pulled back at dark, losing 7% to the militia's 36%);
    Ganjgal (as fought, but the Americans and Afghans lose 94%, against 13 killed in about 106). Recorded, not tuned.
  - The mismatch study (28 December 2026): Ganjgal's 94% was our error, a 50-man machine-gun unit on the southern
    hillside, now riflemen (and Musa Qala's 50-man RPG group riflemen with an RPG team of 6); Takur Ghar's bunker was
    a 10-man machine-gun unit, now 6 fighters and a 4-man PKM team; Najaf's Marines pull back at dark (orders) and the
    tombs are cellars (the catacombs). Left: Takur Ghar's tiny Ranger units break once both chalks are up (a question of
    small-unit morale); Nasiriyah's Company C breaks (hold orders and fewer Iraqis changed little); Longdon's losses
    (RI 7's mortars, ours, but they were there). Fetterman gets fight_on for the US side (all 81 killed). On the
    benchmark (run 52431429935): Najaf as fought in 32 (was 0); Ganjgal 32 (36), its force now losing 53% (was 94%);
    Musa Qala 33 (36); Takur Ghar 0 (was 11; the Americans lose 71%: with the bunker as riflemen the Rangers live
    longer but never take the top). Fetterman unchanged.
  - The second study (29 December 2026; the project's small-units-nasiriyah-study.md): Nasiriyah's four Iraqi tanks
    knocked out every AAV and shelled Company C, and nothing of the Marines' could hurt them; the three Marine tanks that
    joined the company at the bridge (USMC History Division; the time ours) now arrive, and it goes as fought in 25
    (was 2). Takur Ghar's Rangers broke on one man down (a tenth of seven) and two (a quarter); a minimum count for the
    checks changed little, as the commander then sent them up at the PKM. Razor 01 and the controllers now hold by the
    wreck (orders): as fought in 6 (0), the Americans losing 52% (71%); Razor 02 still fails on the bunkers (run 52458764222).
  - Late Wars II pictures: Medina Ridge (Abrams in Desert Storm, not at the ridge itself), Takur Ghar (Razor 01's wreck)
    and Nasiriyah (a destroyed AAV) have one each from US government sources; none of the files is in images/books/late_wars_2/
    yet. The Falklands photographs are still Crown copyright; nothing with a clear licence was found for Grozny, Najaf, Musa
    Qala or Ganjgal.
- **Korea and Vietnam II: what its battlefields lack** (data/books.yaml `korea_vietnam_2`; the project's
  korea-vietnam-ii-research doc). Gaps, as found:
  - Imjin (Gloster Hill): the last night on Hill 235 only (not the crossings of the 22nd, Castle Hill, or the breakout); the 350's split between the companies, the guns on call and every Chinese number are ours; the air strikes and the bugle calls are not on the field.
  - Wolmi-do: the morning landing only (not Red and Blue Beaches on the evening tide); the companies' strengths and the garrison's split are ours; the air strikes are folded into the naval gunfire; the travel map draws the harbour as boxes.
  - Naktong Bulge: the Marines' attack of 17 August on Obong-ni Ridge only (not the 9th Infantry at Cloverleaf Hill, nor the night counter-attack and the ridge's fall on the 18th); every number but the four T-34s is ours; the air strikes are not on the field, and a Corsair's kill of the last T-34 is the Pershings'.
  - The Hook: the night of 28-29 May only (not the earlier shelling or the Black Watch's battle of November 1952); every number is ours; the ridge's shape follows its name; the fourth attack is folded into the flank battalion, and the King's who repulsed it are not on the field.
  - Long Tan: the platoons' split, the APCs' load and every Viet Cong number are ours; the helicopters' ammunition drop is a phase note, not a resupply; the Phantoms, which could not find their target in the rain, are left out; the rubber plantation is woods with gaps.
  - Ap Bac: the helicopters are not on the field (the reserve comes on where it landed, and the five shot down are a phase note); the 8th Airborne's drop at dusk is left out; the government forces' split is ours; the wound table is the 1965-70 one, borrowed for 1963.
  - LZ Albany: the ambush on the march only; the companies' split, the guns and every North Vietnamese number are ours; the column is drawn as companies in line along the way, not in single file; the killing of the wounded in the grass and the night are not modelled beyond dusk.
  - An Loc: the first assault of 13 April only (not the attacks of 15 April and 11 May, nor the siege); the M72 LAW plays as the rules' rocket launcher; the air is two batteries (Cobras from the start, tactical air from the Air strikes phase), the B-52 strikes left out, and the advisers stand in for the controllers overhead; the wound table is the 1965-70 one, borrowed for 1972; the town's plan is drawn as a grid.
  - The enemy commander's self-play (36 runs each, on GitHub): as fought in Naktong Bulge 26 runs, Wolmi-do 36,
    Imjin 28, the Hook 6, Ap Bac 17, LZ Albany 2, Long Tan 20 and An Loc 3. Mismatches: the Hook (the Chinese take
    the Hook in 30, though they lose 19% to the Dukes' 33%); LZ Albany (the Americans are gone in 33, losing 78% to the
    North Vietnamese 14%: the column is wiped out rather than holding the clearing); An Loc (the ARVN are gone in 30,
    losing 57% to the North Vietnamese 2%: the tanks are not stopped by the LAWs); Ap Bac, Long Tan and Naktong are
    near even. Recorded, not tuned.
  - The mismatch study (the project's korea-vietnam-ii-mismatch-study), four fixes picked from it: Long Tan's guns
    get a defensive fire plan (they had never fired: no Viet Cong in sight in the rubber and the rain); the Hook gets
    two parties of Dukes in the tunnels; LZ Albany gets B Company, 2/7 Cavalry flown into the clearing at dusk; An
    Loc's houses and rubble are cellars. On the benchmark: the Hook as fought in 35 (was 6; each side loses about
    15%), LZ Albany 18 (was 2; the Americans still lose 68% to the North Vietnamese 30%), Long Tan 23 (was 20; but
    the Australians lose 49%, near the Viet Cong's 49%, far above history's 42 of 108), An Loc 12 (was 3; the North
    Vietnamese still lose only 3%, because the air strikes barely land). Left: the Viet Cong mortars at Long Tan
    still get planned fire on the platoons' starting places, the attacker's rule, in an encounter battle; An Loc's
    air power.
  - Then (28 December 2026) hold and fight_on orders for Imjin, the Hook, Ap Bac, LZ Albany, Long Tan and An Loc
    (data/orders.yaml; Naktong and Wolmi-do none), and Long Tan's Viet Cong mortars marked `unplanned` (an
    encounter: they fired in the fight, but with no fix on D Company before it). On the benchmark: Imjin as fought
    in 35 (was 28), Ap Bac 27 (was 17), LZ Albany 19 (was 18), the Hook 32 (was 35), Long Tan 36 (was 23; the
    Australians lose 37% to the Viet Cong's 29%, still far above history's 42 of 108), An Loc 12 (unchanged). The
    other 89 battlefields came out exactly as before, so the new flag changes nothing where it is not set.
  - An Loc's air power, studied: its one air battery spends its rounds on the leading tanks in the first seven
    exchanges. Fighter-bombers brought on with the Air strikes phase (a phase's `arrive` already takes a battery)
    never fire: by then every North Vietnamese unit is in contact, inside danger-close and scatter; on earlier, they
    add 1-2% to the North Vietnamese losses. The air struck attackers massing in the north and on the approaches; the
    field closes them at once. Not changed then. The rules already have the close air: aircraft may strike near friends
    when a forward air controller (fac) sees the aim, and An Loc had none. Now (28 December) six US advisers with the
    division are its controller (they adjusted the strikes with the USAF controllers overhead), and the air is split:
    Cobras from the start, tactical air from the Air strikes phase: An Loc as fought in 33 of 36 (was 12), the ARVN losing 38%
    (was 44%) and the North Vietnamese 8% (was 3%: still light against the sources' far heavier losses).
  - Long Tan's losses, studied: the Australians' 37% (history 42 of 198, 21%, wounded included) is nearly all rout,
    10 and 12 Platoons broken and cut down as they run. Withdraw orders at the sourced times (10 Platoon at 5.05 pm, 11
    and 12 at 6.05 pm, battleoflongtan.com) made it no better: 10 Platoon breaks before its order comes, and the others
    are cut down moving. Not changed.
  - Korea and Vietnam II pictures: every battle has one, named from the Naval History and Heritage Command, the
    Australian War Memorial, the US Air Force museum, Wikimedia Commons and US Indo-Pacific Command; none of the files is
    in images/books/korea_vietnam_2/ yet, so the book shows captioned slots. Two are not of the fight itself, and their
    captions say so: the Hook's was taken from the air two months after the Dukes' battle, and LZ Albany's shows the
    wounded lifted out of X-Ray, the fight the column had just left; nothing of Albany itself with a clear licence was
    found.
- **The World Wars II: what its battlefields lack** (data/books.yaml `world_wars_2`; the project's
  world-wars-ii-research doc). Gaps, as found:
  - Le Cateau: the battalions' strengths and every German number on the field are ours; the British guns in
    the open are a battery on call with a place, not units that can be overrun and lost (38 were).
  - V Beach: the River Clyde cannot stand on the water, so her men come on at the bow as they got ashore;
    the defenders' numbers and their guns (Maxims or Nordenfelts) are disputed; the navy's fire is left out.
  - Douaumont: the recapture of 24 October is the field (the February capture had almost no fight); every
    number on both sides is ours.
  - Vimy: the field is one division's front, below Hill 145; every number is ours; the Canadians' wider
    success that morning is not on it.
  - Passchendaele: Crest Farm's attack only (the 3rd Division's on Bellevue Spur is not a field); the pillboxes
    are our placing and every number is ours.
  - Belleau Wood: the 5 p.m. attack only (not Hill 142 in the morning); the battalions' strengths and the German
    regiment's split are ours.
  - Amiens: one slice of the Australian front, with every number ours; the tanks are the rules' generic tanks
    (machine guns, heavy armour), not Mark Vs with 6-pounders.
  - Pegasus Bridge: the darkness is not modelled; the guard's numbers and its defences are ours; the later
    counter-attacks are not on the field.
  - Pointe du Hoc: the climb plays as a steep slope (the ropes are taken as given); the German garrison's numbers
    are ours; the two days of counter-attacks are not on the field.
  - Arnhem bridge: the morning of 18 September only; Gräbner's vehicles and men are ours (the rules' armoured
    carriers stand for armoured cars and half-tracks).
  - Bastogne: the Champs-Hemroulle attack of Christmas morning only; the tank destroyers play as the rules' tanks;
    every number but the 18 German tanks is ours.
  - Pavlov's House: one attack stands for the 58 days; the square, the house and the mines' rows are drawn by
    hand; the garrison's 25 and its weapons are the sources', the men at the mill and every German number ours;
    the house's four storeys play as tall buildings with a cellar, so men on the roof and upper floors are not
    told apart; the civilians in the basement are not on the field.
  - Prokhorovka: the 29th Tank Corps' attack on Hill 252.2 only (not the 18th Tank Corps by the Psel nor Das Reich's
    front); the ditch's line, the hill and the embankment are drawn by hand; T-34s, Panzer IVs and Tigers are all the
    rules' generic tanks, so the Tigers' long reach and the T-34s' speed are not told apart; the 120, 55, 7 and 4
    tanks are the sources', every other number ours; the Stukas are left out.
  - Betio: the first day's landing on the north shore only; the tractors cannot float, so the first 1,500 start at
    the seawall and the boat waves on the reef flat (marsh); the seawall is an earth bank; the Shermans landed that
    day and the destroyers' fire on Shibasaki's gathering are not on the field; the split between the beaches and
    every Japanese number but the reserve's are ours; the travel map draws the islands as boxes.
  - Iwo Jima: the 28th Marines' crossing of the neck on D-Day only (not the other beaches, nor Suribachi itself);
    every number is ours; the ash plays as rough ground and the terraces as a slope; the bunkers and minefields are our
    placing; the tunnels are not modelled; the tanks that crossed at 1400 come after the field ends; the travel map's
    coast is drawn roughly and its climate is the tropical one, a step cooler.
  - The enemy commander's self-play (36 runs each, on GitHub): as fought in Le Cateau 19 runs, V Beach 4,
    Douaumont 19, Vimy 1, Passchendaele 33, Belleau Wood 36, Amiens 34, Pavlov's House 36, Prokhorovka 32,
    Betio 0, Pegasus Bridge 11, Pointe du Hoc 28, Arnhem bridge 36, Bastogne 36 and Iwo Jima 9. Mismatches:
    V Beach (the British take the objective in 31 runs, though they lose fewer than the Ottomans' 74%); Vimy
    (Hill 145 falls on the day in 35, the Germans losing 75% to the Canadians' 4%); Betio (no beachhead held at
    the time limit in any run, the Marines losing 11% to the Japanese 3%); Pegasus Bridge (the guard holds or
    both sides wear down in 25, the British losing 65%: the surprise of the gliders is not modelled); Iwo Jima
    (the western beach reached in only 9). Some losses look too light: the British at Arnhem lose none and the
    Australians at Amiens 0.1%. Recorded, not tuned.
  - After the mismatch study (the project's world-wars-ii-mismatch-study doc), three fixes were chosen: V Beach
    starts with only those who reached the shore (190 Dublins, 21 Munsters); Vimy gets deep dugouts and the
    unscathed 90-metre strongpoint on the crest; Betio's objective is the strip behind the seawall. Pegasus Bridge
    and Iwo Jima are left: a dark night and a sleeping guard made Pegasus worse (the platoons do not close in the
    dark), and at Iwo the second battalion has nothing on its way to attack (it was to turn on Suribachi) while the
    first breaks at about 30% down. On the benchmark (36 runs each): V Beach goes as fought in 14 (was 4; the British
    still take the trenches in 22), Betio in 21 (was 0; the Marines lose 18% to the Japanese 2%), and Vimy in 2 (was 1:
    the Germans still break in 34, losing 76% to the Canadians' 4%, so the dugouts and the strongpoint do not hold
    Hill 145). Hold and fight_on orders since (28 December 2026) for Vimy, Belleau Wood, Pavlov's House, Prokhorovka,
    Betio, Arnhem Bridge, Bastogne and Iwo Jima (data/orders.yaml; the other five fields' defenders were driven off):
    Vimy as fought in 3 (was 2), Belleau Wood 34 (36), Pavlov's House 36, Prokhorovka 26 (32: holding, Peiper's men
    fight where they stand instead of falling back on the hill), Betio 22 (21), Arnhem 36, Bastogne 36, Iwo Jima 11
    (9). Lightening the barrage does not do it either: with 30 field guns and 12 heavies, or 15 and none, no
    one holds Hill 145 and the Germans still lose 44-73% (one seed each, 27 December 2026). Recorded, not tuned further.
  - Tank and anti-tank gun models (29 December 2026; units.yaml vehicles.models): a main gun's hit between two models
    goes by penetration against the plate it meets, as line-of-sight thickness (the bands and percentages ours), on the
    nine battlefields where guns meet tanks. On the benchmark (run 52455567810; no other battlefield changed): Prokhorovka
    as fought in 28 (26), the Soviets now losing 28% to the Germans' 25% (was 10% to 45%); Naktong 28 (26); Snipe 24 (25),
    the British losing 32% (18%); 73 Easting 32 (34). Tank high explosive at men still reaches 1 km at full effect.
  - Since (29 December 2026): Prokhorovka's T-70s drawn apart from the T-34s by brigade (the 29th Tank Corps' report of
    11 July, Dupuy Institute), Snipe's Crusaders from the Shermans (a third, ours) and four Semoventi from Stiffelmayer's
    M14s (ours); models on every other tank battlefield (Amiens, Cassino, Kapyong, Chipyong-ni, Heartbreak, the Hook,
    Hue, An Loc, Grozny, Fallujah, Debecka), with plates only where no gun meets them; a Model list on the field page.
    Left: Najaf's and Nasiriyah's tanks (their type is not in the fields' sources), An Loc's PT-76s among the T-54s,
    Chipyong-ni's M46s among the Shermans, Snipe's Crusader IIIs. Snipe's British losses, traced over 32 paired seeds:
    24.6% with the models against 22.3% without, the same 19 wins; the benchmark's 18% before came from an older entry.
    On the benchmark (run 52550623235; no other battlefield changed): Prokhorovka as fought in 28 (28), the Soviets
    losing 27% to the Germans' 20%; Snipe 23 (24), the British losing 17% (32%) to the Axis 30%.
  - Since (29 December 2026; the project's tank-he-snipe-takurghar-study.md): a tank's high explosive at men lands at
    the gun's hit % for the range, as at a vehicle (a miss does nothing); Chipyong-ni's M46s drawn apart from the
    M4A3s (half each, ours); Takur Ghar's al-Qaeda reinforcements keep to their ridgeline (data/plans.yaml: air
    from an Australian post kept them off). The Snipe split traced: B Company's guns knock out more of the
    southern groups once they are two units, and the Axis breaks before the 17:00 counter-stroke more often.
    Left: An Loc's PT-76s and Snipe's Crusader IIIs (no counts found).
    On the benchmark (run 52585938380; 2,903 of 3,744 runs as fought, was 2,892): Takur Ghar 17 (6), Snipe 32 (23),
    Debecka 36 (28), 73 Easting 34 (32), An Loc 35 (33); Prokhorovka 25 (28) though the Germans now lose 16% to the
    Soviets' 29% (20% and 27%); Betio 17 (22), Naktong 23 (28), Hue 13 (17), Nasiriyah 21 (25), the Hook 30 (32).
    The drops are recorded, not tuned.
  - The drops traced (29 December 2026; the project's he-drops-takurghar-study.md): Nasiriyah, Hue, the Hook and
    Prokhorovka within the run-to-run spread (left); Naktong given the Marine Corsairs its account names (four on call,
    ours, the machine-gun group with the air control party); Takur Ghar's Razor 02 now waits by the wreck for 10:30 and
    a last air strike on the bunkers (two aircraft, ours). On the benchmark (run 52635608310): Naktong 28 (23),
    Takur Ghar 28 (17). Betio traced: the 75 mm guns' HE now hits the Marines less, and the runs differ only where the
    Japanese reserve happens to sit by the beachhead and denies the hold; within the spread (left).
  - Air near friends and the light (29 December 2026; the project's air-light-small-units-study.md): the air rule was not
    at fault at Takur Ghar; the field had dusk and falling snow all morning, so the combat controllers never saw the
    bunkers. Now day from sunrise (06:18) and no falling snow (snow on the ground only). The light audited on the
    battlefields whose fight runs past dawn or dusk without a change: Keating, Wanat, Goose Green, Kapyong, Pork Chop,
    Mogadishu, the Monastery and the Hook, with sunrise and sunset calculated for each place (NOAA method). The
    small-unit morale minimum was measured (small effects) and left recorded.
    On the benchmark (run 52660505347): Takur Ghar 30 (28), al-Qaeda now losing 69% to the Americans' 26% (17% and
    43%); the Hook 35 (30), the Chinese losing 27% to the Dukes' 1%; Pork Chop 35 (34); Kapyong, Keating and the
    Monastery unchanged; Wanat 30 (31) and Mogadishu 29 (30), with the Americans losing more by day (55%, 42%); Goose
    Green 8 (14), the Argentines losing 31% (49%) in daylight. Goose Green's drop recorded, not tuned.
  - Ten mismatches traced (claude/ten-mismatches-study, 30 December 2026): musket foot now charge a target that is
    shaken or 10% down (commander.bayonet); at night, foot armed for storming close on an enemy they cannot see
    (commander.night); from 1914 the rout is struck by the front rank at the melee's own rate (rout.modern); Pegasus
    Bridge is fought at night. An objective its defenders have left going to the attacker (commander.objective.left)
    was built and measured, and waits off: it cost Bosworth, V Beach and the Redan. Goose Green (daylight, no flanking
    move or anti-tank fire on the trenches) and Iwo Jima (the Marines brittle under the Suribachi mortars) recorded.
    On the benchmark (run 52775580003): 2,984 of 3,744 as fought (2,919). Salamanca 33 (0), the French losing 66% to
    the Allies' 17%; Pegasus Bridge 22 (11), British losses 15% (65%); Antietam 28 (21); Two Sisters 29 (24); Guilford
    4 (0); Iwo Jima 15 (11); the Monastery 26 (22). Down: Bull Run 21 (26), Cassino (the Poles) 10 (15), the Imjin 30
    (35), the Hook 31 (35), Keating 28 (32). The defenders' losses: An Loc 21% (39%), Chipyong-ni 26% (28%), Long Tan
    37% (unchanged): the modern rout helps only part of the loss-shape gap.
  - Follow-up (claude/ten-mismatches-study, follow-ups 5-8, 30 December 2026). The five drops after #753 (Bull Run,
    Cassino the Poles, the Imjin, the Hook, Keating) were run with each new rule off and on other seeds: the same rules
    on seeds 37-72 moved 18 battlefields by 4 or more, so drops of 4-5 are within the spread; Bull Run follows the
    bayonet (26 without it), the Imjin partly the night rule. Dug-in defenders holding on shaken (morale.stand) was
    built and measured: 2,901 from 2,984 (Amiens 0, Douaumont 3, Grozny 1996 23), so it waits off. Guilford's British
    broke on a wall of militia that in the accounts had gone: the North Carolina militia now leave at their phase and the
    Virginians at the third line (orders.yaml), Guilford 10 (4). Goose Green gets 2 Para's Milan teams on the western
    trenches from noon, 16 (11). Benchmark (run 52844804004): 2,995 of 3,744, only those two changed.
  - The Russo-Japanese War (30 December 2026; claude/port-arthur-research, claude/gap-leads-research): a new war, its
    wound table from the Japanese Third Army's figures (Norregaard 1906, p. 155: head, body, arms and legs by rifle, shell
    and other weapons, pooled by the war's weapon mix), and 203 Metre Hill on 5 December 1904 as the prologue of The
    World Wars II. Numbers but the 9th Company's are ours; the two keeps' places and the saps are drawn by hand. The
    bayonet's charge (commander.bayonet) now goes on the unit's own men's odds (Bull Run). The 1870/71 Sanitäts-Bericht
    vol. III is digitised by the Bayerische Staatsbibliothek (urn:nbn:de:bvb:12-bsb11484574-6, with parts 3,1 and 3,2) but
    could not be opened from the session; its regional table is still to read. On the benchmark (run 52874408167): 203
    Metre Hill goes as fought in 5 of 36, the Japanese losing 7% and the Russians 30%: the storming columns stop on the
    crest's edge with the keeps steady and the supports behind them (the attackers far lighter than the accounts'
    8,000), recorded, not tuned. Bull Run unchanged within the spread (the bayonet's own odds); the other fields 2,990
    of 3,744 (2,995), Antietam 25 (28).
  - Follow-up (30 December 2026; claude/benchmark-overview-dec30, claude/franco-prussian-wounds-research): storming in
    bounds only from 1914 (commander.bounds_from) and units a plan sends to a hex stay there (commander.plans.sent_stay),
    for 203 Metre Hill; a second Port Arthur battlefield, 30 November 1904 (the summit broken into and retaken), on the
    same ground; the Franco-Prussian War as a war with its wound table from the German medical report (vol. III, pp.
    94-95: 51,047 wounded by region, read in the Bayerische Staatsbibliothek's scan), no battlefield yet. On the
    benchmark (run 52895619169): 30 November goes as fought in 34 of 36 (Japanese 28%, Russians 16%); 5 December still
    5 (the Japanese now lose 18%, from 7%, the Russians 43%: the columns go in but break about a quarter down); the
    Little Bighorn 28 (14), Custer's companies now losing 91%; the existing battlefields 3,009 of 3,708 (2,995).
  - Follow-up (31 December 2026; claude/mars-la-tour-research, claude/gap-leads-research, claude/ten-mismatches-study,
    follow-ups 9-11): the Franco-Prussian War's battlefield, Mars-la-Tour on 16 August 1870 (von Bredow's charge), in The
    Black-Powder Wars II, with a travel map west of Metz; the German squadrons, their losses and the French batteries and
    regiments hit are the accounts', the French strengths and every place ours. Sides that fight on checking attrition only
    from half down (morale.fight_on), for 203 Metre Hill, was built and measured and waits off: 5 December went to 7 of 36
    (5), within the spread, while Iwo Jima fell to 1 (15), X-Ray 26 (34), Hue 9 (15), Bougainville 31 (36) and Albany 18
    (22) (run 53001762998). Vimy's front and support garrisons now hold their lines and the crest strongpoint is as
    shell-proof as the dugouts (the trace had the garrisons falling back up the hill and the barrage shelling the 30
    gunners down to 4). The Boer War lead is dropped for now: Stevenson 1905 has no regional distribution. On the
    benchmark (run 53021527377): Vimy as fought in 34 of 36 (4), but by the wrong shape: the Canadian waves break at the
    wire about 9% down (the Germans lose 5.5%), where the accounts have the front lines taken quickly and Hill 145 holding
    out; Mars-la-Tour 36 of 36, but the charge dies at the battery out in front, the Germans losing all (the field counts
    men who ride off as lost) and the French 0.9%; the other battlefields unchanged (3,122 of 3,816 with Vimy, from
    3,092). Recorded, not tuned. Guilford keeps #763's benchmark.
  - Follow-up (1 January 2027; claude/ten-mismatches-study, follow-ups 12-13): Bredow's charge and Vimy's waves traced.
    At Mars-la-Tour the French cavalry rode out at once and met the charge on the slope, and the 93rd walked up onto the
    plateau and shot the uhlans down at 360 m: the cavalry now waits in the hollows until the counter-charge phase, the
    93rd holds where it was re-forming, and a fold (dead ground, a new ground kind that blocks sight past it) between the
    regiments hides the cuirassiers from the fire on their right. Benchmark (run 53080946358): still 36 of 36, the French
    losing 1.6% (0.9%), the Germans 94% (100%, riders who leave counted); locally the charge now reaches the gun line in
    some runs and the Germans lose 38-54%. At Vimy the 2,400 of the first wave broke losing by a man or two an exchange
    with about 180 in contact: losing the fight by a share of the men in contact over three exchanges (morale.losing, the
    morale redesign's rule) was built and measured and waits off (run 53058532239): Vimy kept 34 of 36 with the accounts'
    shape (Canadians 22%, Germans 25%), the battlefields from 1914 unchanged (1,868 to 1,869), but those before 1914 fell
    from 1,247 to 1,016 (Nancy, Tewkesbury, Jacob's Ford, Breitenfeld, Murten and Barnet to 0). A trial with it from
    1914 only (losing-1914-trial branch, run 53081231983): 3,174 of 3,852 against 3,173, Vimy 34 with the accounts'
    shape, Chipyong-ni's UN losses 21% (26%), Keating 34 (28), Pegasus Bridge 28 (22), Le Cateau 24 (19), Iwo Jima 10
    (15), Two Sisters 25 (29). The other battlefields unchanged; Guilford keeps #765's
    benchmark (re-run locally under this branch's stamp: 30 of 36, as on main).
  - Follow-up (1 January 2027; claude/five-traces-jan01): morale.losing on from 1914 (run
    53160111526: 3,180 of 3,852, from 3,173; Vimy 34 with Canadians 22% and Germans 25%, Keating 34, Pegasus Bridge 28,
    Le Cateau 24, Iwo Jima 10, Two Sisters 25). Four traces with data fixes from the accounts: at Cassino the Poles held
    593 to the end, the German parties (numbers ours) dying against four companies: they now withdraw on the accounts'
    times (the 18th Battalion at 13:10, the 1st at 15:00, the last men off 593 at 19:30), 13 to 31 of 36. At Longdon A
    Company went for Full Back alone from the start and broke against the engineers: it now waits for its phase, then
    clears Full Back (and Castañeda's platoon if it stands there), 8 to 20. At 203 Metre Hill two more waves of the 7th
    Division come up by phase ("until the whole division was engaged", Norregaard; strengths and times ours) and go for
    the crest: 5 to 6, the waves seldom getting into the fight. At Arsuf the knights held in the column until their
    phases were worn down before their charge (10 of 36, the crusaders losing 77%): taken out, the plan kept as a
    comment in plans.yaml. Agincourt re-traced and recorded: the French break under 1% down while the English archers
    are routed (900 to 119 in one wedge); the options left (horses recoiling, the press) are new mechanics. Benchmark
    (run 53171552999): 3,207 of 3,852 with Arsuf's plan; after #767 merged, without it (run 53188982976): 3,211.
  - Follow-up (1 January 2027; claude/jan01-four-traces): Hue, Goose Green, Douaumont, Le Cateau and Hill 203's waves
    traced. At Goose Green 2 Para's machine guns put 18 of B Company down through their beaten zone as it closed on the
    Argentine guns (the beaten zone strikes friend or foe): a gun now holds its fire at a target with its own side's unit
    in the beaten zone past it (machine_guns.beaten.hold_over_friends). It changed one run in twelve at Goose Green
    locally and no battlefield's figures on the benchmark (run 53214941454: 3,211 of 3,852, as before; Chipyong-ni,
    Naktong and Pegasus Bridge moved by a fraction of a point; after #769 merged, run 53230195261: 3,227, V Beach 36 from
    #769, Betio re-run locally under this branch's stamp after #770: 17 of 36, as on main). Douaumont's 8th Battalion stands at the edge of the fog
    and never goes on; a plan sending it in at its phase took the task but did not move it (likely the fog: no rule
    closes on unseen enemies except at night), so it was taken out. Recorded: Hue's H Company loses 49 of 52 to the North
    Vietnamese mortars, whose 8 tubes are ours; Le Cateau's German masses break at about 5% down (the check not traced);
    Hill 203's new waves break steady to broken in one check when flanked by a small melee (the whole-unit flank and
    losing checks before 1914).
  - Pictures: fourteen battles have one each (Amiens and Passchendaele two), named from Wikimedia Commons mirrors, the
    Australian War Memorial and the IWM's records; none of the files is in images/books/world_wars_2/ yet, so the
    book shows captioned slots. Le Cateau has none: no picture with a clear licence was found.
- **The Medieval Wars II: what its battlefields lack** (data/books.yaml `medieval_2`; the project's
  hattin-research, arsuf-mansourah-research and
  hundred-years-ii-research, roses-ii-research and
  swiss-ii-research docs). Gaps, as found:
  - Hattin: no source read gives clock times for 4 July, so every phase time is an estimate; the Horns,
    the plateau and Hattin village are drawn by hand to the accounts' shape. The Franks' thirst and the
    smoke of the fires are not modelled. The wound tables are Sidon's (1253), borrowed.
  - Arsuf: the crusaders now hold the column (Saladin's objective) rather than both sides attacking, as
    chosen after the self-play study; the battle's turn (the charge held back until the horse archers
    tire) is still not modelled. The accounts give no clock times. Wound tables borrowed from Sidon.
  - Mansourah: no source read describes the town, so its wall, gate, streets and palace are drawn for
    play; the Egyptian numbers on the field and both armies' on the travel map are ours. Louis's fight on
    the bank is not a field. Wound tables borrowed from Sidon.
  - Poitiers: no source read splits the Anglo-Gascons between archers and men-at-arms; the split is ours.
    The battle's times are estimates inside "early morning" and "about seven hours".
  - Formigny: the accounts disagree whether the archers had stakes; none are drawn. The English
    men-at-arms' and Clermont's divisions' numbers are ours inside the accounts' totals.
  - Castillon: the camp is a plain rectangle after Drouyn's reading (its site is disputed); Bureau's wavy
    line, which let the guns enfilade, is not drawn, and the 300 guns' split between the faces is ours.
  - Formigny and Castillon roll on Dornach's wound tables (the nearest with guns); Poitiers on Towton's.
  - The Roses: no source read splits the battles between archers and bills, so the split is ours; Barnet's
    fog is one weather for the morning, lifting at the last phase. Bosworth has no guns (the Towton tables
    have none) and leaves Lord Stanley's men off. Bosworth has no picture yet.
  - Murten's Grünhag is now a hedge and ditch, not a palisade: the Swiss stalled against the palisade
    (chosen after the study). Bosworth is left as it is: it ends as fought, mostly at the time limit.
  - Murten and Nancy: the ground is drawn by hand (no plan was traced); the Burgundian corps' numbers at
    Murten and every division's at Nancy are ours. Murten's and Nancy's pictures are
    named from Wikipedia and museum records. Both roll on Dornach's wound tables.
  - The enemy commander's self-play (36 runs each, on GitHub): Hattin goes as fought in 29 runs, Mansourah
    35, Poitiers 35, Formigny 26 and Castillon 36. Arsuf went as fought in none with no objective (both
    sides attacked and Saladin's horse archers won every run); with the column as the crusaders' objective
    it goes as fought in 14 (13 end with the column held, 14 at the time limit, 9 with an army gone), the
    crusaders still losing 63% against Saladin's 9%.
  - The Roses' self-play (36 runs each, on GitHub): Barnet goes as fought in 20 runs, Tewkesbury 28 and
    Bosworth 36, though at Bosworth 31 of the 36 end at the time limit with Henry still standing rather than
    with Richard killed. Recorded, not tuned.
  - Murten and Nancy's self-play (36 runs each, on GitHub): Nancy goes as fought in 31 runs. Murten went as fought
    in only 5 with the Grünhag a palisade; as a hedge and ditch it goes as fought in 1: 35 of 36 end at the
    time limit with the Swiss losing 20% to the Burgundians' 6%, short of Charles's camp. The palisade was
    not what held them. A second try, chosen after it: the camp's men-at-arms, Lombards and guard come on only at the
    second phase, as the Swiss break the Grünhag (Charles expected no fight that day). In a local test the Swiss took
    the camp in 1 of 2 runs; on the benchmark it goes as fought in 24 of 36
    (was 1): the Swiss lose 15% to the Burgundians' 60%, and 14 runs end with the Burgundians gone.
  - Pictures: none of the files is in images/books/medieval_2/ yet, so the book shows captioned slots.
    Commons could not be fetched from the session; the licences were read on mirrors. Mansourah and Bosworth
    have none yet (the Mansourah miniatures found are behind picture libraries' terms). Poitiers', Castillon's,
    Murten's and Nancy's are named from Wikipedia and museum records, without their Commons pages read.
  - Breitenfeld's fronts stood some 5 km long, too wide for a 220-column field, so its lines are
    drawn closer together; the Düben road's ditches are not drawn. Salamanca, Waterloo, Antietam and
    the Little Bighorn are one sector each, as agreed. The Sunken Road is drawn as a trench, the Crater
    with west at the top, and the Little Bighorn's troopers have no revolvers (the arrow table offers
    none).
  - No count of guns by division was found for Salamanca, nor strengths for most of Hougoumont's
    garrison; the figures are estimates, said so in each field and chapter. The sizes of Hougoumont's
    buildings, garden, orchard and wood are estimates too.
  - Several phase times are estimates, marked "(est.)" in the phase notes.
  - Pictures: none of the files is in images/books/black_powder_2/ yet, so the book shows captioned
    slots. Commons could not be fetched from the session; most licences were read on mirrors, the
    Sunken Road's on the Library of Congress's own page.
  - No clock times survive for Custer's fight: all the Little Bighorn's phase times are estimates, and
    its deployment is one reading of movements the NPS says have never been determined.
  - The enemy commander's self-play does not reproduce the as-fought result at Guilford Courthouse
    (the Americans win all 36 runs) or Salamanca (the French win all 36). Inkerman, the Crater and the
    Sunken Road go as fought (the Union takes the lane in 58% of runs). Recorded, not tuned.
  - The Little Bighorn (studied in the project doc "little-bighorn-study"): the warrior bands shot out
    their arrows in about three exchanges and then shuttled to their map edge for more, and troopers out
    of cartridges were never charged, so Custer's companies won all 36 runs. Two changes, as chosen: the
    warriors' camps by the river refill them (two dumps on the field's west side), and an attacking
    unit out of ammunition closes with an enemy that is out or pinned rather than falling back
    (units.yaml commander.close_on_empty; units.js and commander.py). The bigger arrow load was not
    made: the one source found gives 10 to 20 arrows a quiver. The warriors now win 14 of 36 (was 0).
    Across all 60 fields the rule moved eight results by more than 8%: closer to the accounts at
    Breitenfeld (the Swedes win 25 of 36, was 18), Cisterna (36, was 31), Wanat (31, was 24) and the
    Little Bighorn; further at Bull Run (26, was 35), Mons (25, was 34), Cassino's Polish attack (15, was
    21) and Tumbledown (20, was 23). In all, six more runs go as fought. Recorded, not tuned.
  - The fields have no *Playing time* lines in docs/units.md yet (selfplay-review.md's method).

- **Camp events by contact state: the rest of the design** (project doc "camp-events-design";
  docs/travel.md, *Events on the march*). In: the three states, the map's suggestion and the
  GM's Contact box, the roll (out of contact weekly, near and in contact nightly), and the
  horse-and-musket tables from the Peninsula, with Strain, rest, fatigue, men lost, pay and food
  as their only effects; courts-martial with flogging on the wound track (the trial and the
  flogging live with the camp events, not the hazards, since only a camp event rolls them); and
  the people of each town and village, good, uneasy or hostile toward each side; and the first
  choices (the pay-sergeant's £31, the picket's brandy, a plea against a flogging); and the season
  roll drawing camp events into the season's log and journal (3 rows out of contact, 2 near and in
  contact, by each war state's `contact`), its choices and pleas on the season panel (the pay-sergeant, the picket's brandy, the billet,
  the courting man, the loaf, the sack, the plea); and the paper tables (each era's camp tables,
  courts-martial and choices in its period book, the flogging bands and how to roll it all in the
  Rules' *Camp events in full*). Patron standing
  is in the team builder's own state, out of the travel map's reach, so no choice moves it yet. Still
  to come, as decided with the user:
  - at season scale, fatigue is in the log only (a march-day effect), and the man of best Command
    always answers (the travel map's council leader has no season counterpart). The rest is kept:
    pay, the people's standing per war (`locals` on each war file, ours), hunger (next season's
    follower desertion), a follower's flogged back, and detention and reduction;
  - the other eras' tables: the medieval is in (Henry V's war and the Roses, no courts-martial:
    no count of punishments under the ordinances survives in what was read); the Civil War is in
    (courts with camp punishments, no wound; the offence shares and punishment odds ours); the Western
    Front is in (its courts with the war's own shares; detention keeps a named man out of seasons, or
    off his force on the travel map; reduction drops his rank in the team builder, and from the travel
    map through his named record, the next time the team builder opens); Italy is in (no
    courts: no count of British courts in Italy was found), and a season holding the line on the
    Western Front or in Italy draws by turns (`rotation`), so their rest tables come up;
  - the people near the front: after play test 18's fix (rows that bring them back up) a force
    near contact still rolls far more plunder than amends (about 25 rows in 100 down against 6
    up), so a village by a long-held front still drifts hostile, more slowly. Left so, as the
    sources describe the front's villages stripped; a lead if play shows it too harsh. Play test 19
    showed it in seasons too (Lee's own Virginians hostile within a few seasons), so a season's
    standing now comes a step back toward the war's start at each End of season, and on the
    travel map a place left alone comes a step back each 28 days (`mend_days`, ours);
  - weather: a row's `if_weather` asks for cold and wet, warm or hot (the disease track's factors).
    Tagged: trench foot, frozen works, the freezing night, the snowball battle, flooded trenches,
    Italy's rain and mud, the medieval rain on the lines (cold_wet), the summer flux (warm, hot);
    march incidents too: the blizzard, Korea's frostbite and icy roads (cold_wet), Vietnam's heat
    and paddies (warm, hot). Storms are left untagged (the July 1812 storm killed horses with
    cold). A season that names no weather takes its time of year's (`camp.season.weather`, ours:
    spring neither, summer warm, autumn and winter cold and wet);

  Play test 18 (project doc "solo-playtest-18", a winter in quarters) found and fixed: the travel
  map's named men carried only five skills (no Persuade for billets and pleas, no Craft for
  mending); the plea was made by the chooser, so a man could plead for himself and most pleas
  rolled near 0 (now the best Persuade, never the accused); pay came up "at last" when it was
  never late (now `if_unpaid`, and the season keeps the team's pay); the people never got better.

  Play test 22 (project doc "solo-playtest-22", every service war, 178 seasons) checked the fixes
  (no repeats, weather rows in season, arrears paid, new people in France) and found and fixed: the
  Civil War's seasons thin (the Union one camp line a season, 6 of 16 empty; its in-contact table
  67% quiet with only river-picket rows): now Petersburg's trench rows (mortars, sharpshooters,
  flooded trenches, heat, a shell at supper, half rations, the hog pen; Civil War Monitor's trench
  voices) and digging in on the march (36% and 41% quiet); a snowball battle in a Virginia autumn
  (now `if_when: [winter]`).

  Play test 21 (project doc "solo-playtest-21", the Peninsula and Italy, 112 seasons) found and
  fixed: Italy's seasons nearly empty (3-5 camp lines in 8 seasons: a row that does not fit a
  season is now drawn again, 5-11 lines); the Peninsula's pay in arrears for four years (now paid
  at the end of `camp.season.pay_after` seasons owed). The WWII in-contact table was 59% quiet with
  one row for a warm season (hard tack): it now has Italy's summer in the line (dust, flies and
  heat; choking dust off the road; the Liri's dust cloud), 38% quiet. A war may now name its own spring
  weather (`season_weather`: Italy's spring is warm, so the Liri's dust row comes in it). The Peninsula's people in France, 1813-14,
  now start afresh at uneasy (a season's own `locals`: Wellington forbade pillage and sent the
  Spanish troops home; Maguire 1907).

  Play test 20 (project doc "solo-playtest-20", the Roses and Henry V, 192 seasons) found and
  fixed: Henry V's Normandy rows in the Roses (the king's bullette, its bailiff, the 1415 wine, the
  ordinances cried through the host: now `wars: [henry_v]`; the prisoner shares stay for both);
  the same row twice in a season (now drawn again, `camp.season.redraws`). The Roses then had no
  camp row that brought the people up (the bailiff was Henry V's): now the sheriff's replevin (out
  of contact, both sides; Paston no. 583), Edward's orders of March 1461 (near, York) and the
  queen's letters to the towns (near, Lancaster). Their effect on the people is ours.

  Play test 19 (project doc "solo-playtest-19", the Western Front and Virginia, 98 seasons) found
  and fixed: trench foot and freezing nights in summer seasons and summer flux in spring (now
  `if_weather`); the Confederates' own people hostile from foraging rows with no way back between
  seasons (now a step back at each End of season). Courts and punishments played as meant: field
  punishment, detention (a man away three months and back), barrel shirt, bucked and gagged.

  Until then most rows end in a hook for the GM.

- **Between the battles: seasons of service, first cut** (`data/service/`; docs/team.md, *A season
  with the battalion*; project doc "between-battles-design"). The Peninsula is in: a line
  battalion's 24 seasons, its actions' shares lost, sickness on the disease track, hits sent to the
  roller. Done since for solo play (posture, journal, vacancies, known to his officers, deadly
  season wounds): see *Playing alone*. Still to do:
  - **The edge of a battle (layer 3).** Badajoz, Culp's Hill, and (27 November 2026) the first day
    on the Somme at Beaumont-Hamel, Barnet, the Crater, Agincourt, Towton, Cassino, and (28 November)
    Loos, Albuera, Salamanca and Anzio have one:
    scenes before the battle, the choices and checks setting where each man stands at it. A choice
    may carry a reward for its men who come through (known to his officers; a promised promotion,
    the forlorn hope's). Every war now has at least one.
    The ditch's, the craters' and Barnet's ground are laid by hand on the roller.
  - **More wars.** The Civil War in the East for a Union regiment (and, from the other side, the
    4th Virginia of the Stonewall Brigade: no Confederate wound-cause count; men taken prisoner are
    rolled now, from the missing, which also counts stragglers who came back) and Henry V's war
    for an English retinue are in. For Henry V's war, Curry's sick-list totals, Wylie and Waugh, and the
    garrison muster totals of 1420-22 were not reached, and more is ours (the weapon mix, most
    shares). The Western Front for a Regular battalion is in too; for it, Dunn's The War the
    Infantry Knew, the Statistics of the Military Effort's casualty tables and a mean strength were
    not reached, and most battle shares are ours (divisions at 18,000). Sicily and Italy for a
    British battalion is in; for it, Mellor's British wound causes, the official medical history's
    unreadable tables (Salerno, Sicily's 50th Division, XIII Corps in the Liri) and an average
    strength were not reached. Its `medicine` (20) is ours, and the earlier wars have none: the
    Western Front might take some (anti-tetanus serum, the Carrel-Dakin wound treatment). The Wars
    of the Roses with Edward of March is in; for it, no Yorkist loss better than chroniclers' and
    modern guesses was found (Goodman's The Wars of the Roses, Boardman's Towton, Gravett's Osprey
    titles and the Arrivall itself were not reached), so most shares are ours (the dead times four).
    The northern Lancastrians (1459-64) are in too, a beaten side's share its dead times two (ours); a Neville calendar (Warwick's men, against Edward in 1469-71) or Somerset's to Tewkesbury could follow. Still to come: the
    Confederates (their counts are thinner), the West (Shiloh to Atlanta, sicker), and the World
    Wars; each needs a calendar, its actions' shares and its small fights from the sources. For
    the Civil War, Livermore's tables, the Official Records returns and the Medical and Surgical
    History's monthly sick rates were not reached; disease runs about 1.1% a season against 0.72%.
  - **The small war, more of it.** The Peninsula's eight small fights are in (played on the roller,
    the end in words). Still left: a British foraging party attacked (only the French side was
    found), and ends the roller cannot
    count (a general taken, getting in and back out, a deed of arms): it now calls the rounds, the
    men down, the position held (the hexes the defenders start in, not the ground itself: a
    bridge's own hexes would be more exact) and men got away by their own edge. Night on the roller is in (the field map's light levels: sight and aim for missiles);
    moving slower and losing the way in the dark are still the field map's alone.
  - **How often the small fights came (28 November 2026).** Counted from Simmons's journal
    (1/95th, Gutenberg 50744): a season with at least one fight of the rifles' own in 3 of 6 in
    quarters, 6 of 6 on campaign (about 4.6 each), 3 of 4 at a siege; an affair took 1 to 3 of 10
    companies, so about 15 / 75 / 40% for one team of a light battalion (the share ours). The line
    battalion's chances are about half that (ours): quarters 15 → 10, the rest as they were. Checked
    against Leach's *Rough Sketches* (Gutenberg 79419), counted the same way (29 November 2026):
    quarters 2 of 5 (3 of 6 with winter 1813-14), campaign 9 of 9 (about 3.4 each), siege 2 of 2,
    march 0 of 3. The same shape, so the values stay (the user's choice). A light-battalion choice
    on the season panel, with the rifles' own rates, was offered and not taken.
  - **The 1/57th's own calendar.** Its winters and 1812 were not found (the Napoleon Series'
    "Wellington's Regiments" pages and Oman were not reached).
  - **Sourcing the Peninsula's shares against Oman.** None was checked against him; Burgos and
    San Sebastián have no engaged figure.
  - **Sickness a little high**: about 2.1% dead a season against the records' 1.6%. Bamford,
    *Sickness, Suffering, and the Sword* (2013), is the likeliest source for sick rates by season.
  - **From the third solo playtest** (project doc "solo-playtest-3"): one health for the man (the
    season roll reads and writes his shared record, and a wound from the roller mends on his
    track), a small fight's party never smaller than the team, a man saved by fate keeping his
    season, a shorter panel, and a small fight's end called by the roller (rounds and men down;
    the GM's script stops there) are done. From the fourth (the Roses, both sides): the foes at the
    rolled odds, men retaken when their side wins, a season's hit no longer called a stray shot,
    and fights from another season marked "as in" are done. Found when the odds were kept, and done: a
    broken scripted side took every man down or next to a foe (Edward's six all at Newnham Bridge);
    now only the down beside an enemy are taken, the held break away on their Agility or Dodge
    (ours), the down with no enemy by are left, and the rest run. Done since: a new muster is cut to what its leader's Presence keeps (a
    third of rolled leaders, under 45, keep three-quarters; not only the company), so no one drifts
    at the start. Followers now serve the season too
    (hit, sick, taken, a hit's severity for his fate), desert at each war's rate and are replaced by
    drafts in winter quarters (project doc "follower-drift-research"); followers lost on the roller
    and the field map now come off too (sent back by the GM once the fight is settled); from the fifth (the ACW, both sides): a
    season's small fight now brings the followers and named men the team builder has serving (the
    lost no longer fight, recruits join), and the last season's small fight can still be played;
    drafts by the army's way of the time (a way's `from` date) and
    followers' names never repeated in a team are done; still left: a
    light wound leaves no mark on a follower, and the medieval desertion rates are ours (no count found; bounded by Warner's 1415 retinues).

- **Camp roles, first cut** (`data/council.yaml`; docs/campaign.md, *The council*). Roles and the
  evening council are on the campaign page. Still left out: the travel map played on its own has no
  council and does not stop for one, the council records decisions by word only (its orders and
  settings are still given in the usual places), and only human play can say if it is worth the
  table's time.
- **Visby's evidence table is still a placeholder** (`data/tables/visby-1361-evidence.yaml`). Its
  weights are fitted to published summaries. Replace them with Ingelmark's per-bone counts
  (Thordeman, *Armour from the Battle of Wisby 1361*, vol. I, ch. IV, p. 149ff.), which have not
  been read. The adjusted table derives from it, so it needs refitting too. A library copy, or the
  Chivalry Bookshelf reprint of 2001, is the likeliest route.
- **Overfitting to the benchmark** (measured 24 November 2026, `tools/selfplay/overfit.py`). The
  self-play benchmark is also what gets tuned against. On the benchmark as it stands, the 14
  battlefields added from 20 October match the battle as fought in 79% of runs (pooled, ±3.6%),
  against 87% (±1.8%) for the 35 before: a real gap of about 8 points. How often a battlefield's
  own file was changed does not explain it (changed 4 times or fewer, 84%; 8 or more, 82%), so the
  gap is more likely the shared rules fitting the first set, or the newer battlefields being
  harder: the sieges (Badajoz 53%, Ciudad Rodrigo 72%) and Tumbledown (36%), Babuna (67%) and Snipe
  (69%) are most of it. Next: rerun the tool after each rule change measured on the benchmark, and
  look at Tumbledown and Babuna first, the two least worked on. **Since:** Tumbledown 64% with
  danger close at night (#648); Babuna 78% (28 November 2026) with the Bulgarian field guns the
  Serbian official history gives (*Veliki rat Srbije*, vol. 11, 1-3 November 1915: 7
  quick-firing guns, from prisoners), 1,558 to 1,562 of 1,836, Babuna the only field changed. The
  14 newer fields now match in 82% of runs (±3.3%) against 87.5%. Babuna's day is 15 November
  (vol. 12, found on velikirat.rs): about three companies of the 2nd Regiment, 70 border guards
  and 300 3rd-call men on the Babuna front against a Bulgarian regiment and a field battery, two
  more battalions, and a second regiment round the flank; withdrawal ordered at 13:45, the main
  bodies off at 22:30. The field now follows it (the Serbian line as sourced, one field battery of
  4 guns (ours), the end at 22:30): measured one at a time on the full benchmark, the battery 1,562
  to 1,567 and the line 1,562 to 1,568 (Babuna 28 to 33 and 34 of 36); the 22:30 end changes
  nothing (every run is decided by about 17:00 game time). All three together: **1,562 to 1,567**,
  Babuna 28 to **33 of 36** (92%), no other field changed.

- **The campaign, first cut** (`docs/campaign.md`). A console page over the others: the phase,
  what to do, where things stand, the campaign's log, and save and load of the whole game as a
  file. Still left out: it runs the travel map's day, the roller's script and the field map's
  moves, but a person's moves and strikes are made on the roller, and units placed and ordered by
  hand on the field map; it notices fights sent and won, named men felled, units broken, deaths, prisoners,
  outbreaks, supplies running out, new ranks and the end of a day or season; the pages' state is
  still per page (campaigns are kept side by side as whole sets of it, in IndexedDB); players online join the campaign on one link each (their men, their force, the public news, their fights on the console's roller, and orders they propose for the GM to accept). The travel map's
  rules and its day are now out of the page (`templates/travelrules.js`, checked against the
  Python; `templates/travelday.js`, played with no page), and the console runs the march's clock
  (Run the march), gives routes, orders and camps, sets up the fights on offer and takes a
  battle's result back. Still on the travel map: columns, the forces' own settings, adding forces
  and painting. A travel map open in another tab follows the day when it changes elsewhere; the
  roller and the team builder open in another tab still keep what they loaded until reloaded.
  The day still keeps the named men, purses and experience in the browser's storage as the other
  pages do (a campaign's slot and save file carry every one of those keys, so nothing is lost; the
  pages simply share them). The Strain checks on the march and at a ford now take the day's dice
  (1 November 2026; before, the browser's own, which mattered only to a seeded day run with no page).
- **Virtual GM, first cut.** The roller's strike is decided with no page (`templates/strike.js`),
  each strike, wound and scripted move goes into an event log tagged with who may see it
  (`templates/gamelog.js`), and Run the fight plays each side as a player, the GM by hand, or the
  GM's script (`templates/fighter.js`), with Step, Play to my turn and Undo. Its men give first
  aid out of contact (themselves when bleeding badly; comrades by the side's stance) and surrender
  (a man down beside an enemy asks for quarter; a broken side's down beside an enemy are taken,
  its men held in close combat break away on their Agility or are taken, the rest run; a player's
  named man is never surrendered by the script: down he is left, held he breaks away, and taking
  him is the GM's call). Still left out: the script does not aim at a zone, use works, drop packs, swim or
  climb, and its priorities are guesses with nothing to calibrate them against; men with no
  sheet take their side's quality, with no per-man setting; a side's Screen hides the enemy's
  state on the cards, roll form, result, messages and logs, but it is a filter anyone at the
  page can switch off, and the after-fight, hazards and tongues panels still show whoever is
  chosen in full; every roll on the roller now
  goes into the event log (strikes, wounds, initiative, bleeding, morale, first aid, pain stop
  checks, hazards, tongues, deeds, loot); the log is a record, not yet the save (the last 500 events); a strike's
  public part is fixed, not a GM setting; the field and travel pages have no log. Play online
  (first cut): the GM's page is the host over WebRTC; the campaign console's players can use
  room codes through a small Cloudflare Worker (`worker/`, deployed), others pass codes by hand. The TURN relay for
  strict networks is built (the Worker's `GET /turn`, Cloudflare's TURN, used by the pages when the room
  server has it) and waits on its key. Still left out: room codes for the roller's own Play online,
  rejoining without passing a new link and reply by hand (a lost player is invited again to the
  same seat, his page keeping his last screen; a blinked connection mends itself), sending changes of the whole picture (the panels that changed go as their changed tags, but a turn that lights every hex still sends them all), a player's
  works and the other panels from his page (first aid he gives, on his side's turn), and the travel
  page online for two commanders. The field page's own Play online (first cut, docs/units.md *Play
  online*): a seat a side, room codes or codes by hand, his side's view, his clicks made by the host
  on his side's move; the campaign console relays it to its players (a player plays the side of
  his hero). Still left: set-up by the players, the log's side tags (its filter is by name), and a console player whose named man is not a hero there (a
  follower unit of his, say) has no seat.
- **Fog of war on the travel map, third cut** (`docs/travel.md`, `docs/fog-of-war-research.md`).
  A side sees enemy forces within a distance in km (3 on foot, 8 mounted, 2 with wagons; cut by the
  weather, dusk and the dark; outposts find any enemy within 1 km; woods and towns hide a force
  beyond that) and remembers where it last saw them; a player's map online shows only that, and the
  GM's travel map can show any side's view. By period: a map lists the sides with aircraft up
  (by day in fair or overcast weather they see every enemy force in the open on the map) and the
  sides' night sights (a thermal sees 3 km in the dark, goggles 1.5, a Starlight scope 1), set
  battle by battle on the 27 20th-century maps (project doc fog-of-war-period-research). Still
  left out: campfires at night, dust, height, field glasses (by day the ground limits sight, not
  the eye), scouting orders and patrols, and the delay of reports; the weather factor (5), the
  flying weather and several distances are judgments, not sourced, and several maps' air notes
  are our reading.
- **Lethality, first cut.** Gritty | Standard | Heroic for player characters (wounds.yaml
  lethality): fate a season, Blood and the stop check, on every page. Fate now saves a man from
  drowning (the roller's **Spend fate: pulled out**; a ford on the travel map spends it at once) and
  lowers a fall's wound as a blow's (1 November 2026), and `python3 -m gravewounds team --lethality`
  sets the CLI's sheets. A named man's deadly season or skirmish wound spends fate to live, at once
  (#606, #607). Still left out: the roller offers fate only on the wound just applied (not
  on old wounds or a later pain check); fate comes back every season, so in a solo war a named man
  almost never dies under Standard (see *Playing alone*). By design, not a gap: the field map's heroes, like every
  page that runs on its own, spend fate only to save a life, so never on a stop check (design.md);
  self-play has no player characters, so it needs no setting.
- **The rule book, still left out.** `dist/rules.html` covers the whole game in
  eleven core chapters and four modules, with a medieval retinue followed through. Five period
  books hold every era's figures and battlefields (`dist/book-medieval.html`,
  `dist/book-black-powder.html`, `dist/book-world-wars.html`, `dist/book-korea-vietnam.html` and
  `dist/book-late-wars.html`), and each has a second book of more battlefields (`dist/book-*-2.html`). Each period book, first and second, ends with a worked example: a team
  followed through one of its battles (the Rules' own medieval retinue is a Yorkist one, so the
  medieval books follow a Gotland muster at Visby and an escort to Hattin), worked by
  `gravewounds/book_examples.py` and `rulebook_later.example`. Still to come: the pictures' files, and Sources and Methods.
  It summarises rather than repeats the docs: the travel map's battle set-up and the
  battlefields are covered in the docs and on the pages, not in the book. It ends with an index of the terms set in bold, each linked to its sections, and prints page numbers (in Chrome and Edge; other browsers may leave them off). The index has no page numbers of its own, only section names.
- **Playing alone, first cut.** The Rules' *Playing alone* chapter (`templates/rules/15-alone.md`)
  says how one person runs a session with the pages, and adds **Ask the dice**, a yes-or-no table
  on the one roll with a d10 of complications for the GM's judgement calls. Still left out (the rules
  audit of 26 October 2026): the printed tables do not carry Ask the dice. (Done since: the virtual
  GM's first aid and surrender, and Beat history on the field map with its scorecard.)
  - **A solo war, season by season** (23 November 2026; PRs #599-#607; docs/team.md, *A season with
    the battalion*; project docs "solo-campaign-posture", "solo-playtest-16" and "solo-playtest-17").
    Done: the season's **posture** (keep their heads down, do their duty, volunteer:
    `data/posture.yaml`, ours) scales the small fight chance, the hit chance at actions, the skill
    ticks and the promotion roll; the **journal** keeps each season's log and saves as a text file,
    the war's end included; **vacancies from the battalion's losses** (`season_vacancies`, ours) so
    a solo team can rise; **known to his officers** (`known`, ours: +20 and half the years in rank,
    at least a year); the team's comrades in a season's fight are armed; a named man's deadly
    wound (a season's hit, a season's fight, a travel skirmish) faces the hours after as a field
    hero's does, and a named man down on a lost field in a travel skirmish is taken. Played through
    end to end: a Peninsular war (play test 16) and the Western Front (17), no page errors.
  - **Still left:**
    - *Fate a term* (done 24 November 2026, the user's choice: `fate_back: term` in `data/experience.yaml`).
      Back each season, a named man died only of two deadly wounds in one season: 1 death in 48
      test wars, against about 1.1 a war (Peninsula) and 2.0 (Western Front) under Gritty.
    - *A posture per man*, rather than one for the team.
    - *The medieval wars under each posture* (tested 24 November 2026, Henry V and the Roses with
      Edward of March, 8 seeds a posture; project doc "solo-campaign-posture"): the posture works as
      elsewhere (volunteering about half again duty's hits and skill, and the most promotions: 0.5
      a war in Henry V, 1.8 in the Roses). But no one rose above man-at-arms in 48 wars, and *a
      knight never came in solo play*: knighthood is by a deed only (`deed_only`), and a deed was
      the GM's to tick. Since: deeds in a season's rolled parts (`season_deeds`, ours: an action
      rolled 10% thick, 3% line; a small fight rolled 5%; times the posture), and a deed opens a
      `deed_only` rank by itself (docs/team.md).
    - *A promotion roll against 0*: done (27 November 2026): a man who cannot win the roll makes none.
    - *Lying low and capture:* the posture scales the hit chance, not the chance of being taken
      (left so by choice: capture came with being overrun).
    - *The Western Front's deadly share* is 9% of hits (most are the line's wastage, which rolls
      lighter), against the Peninsula's 15% (the sources' 1 killed outright in 6 hit). Left so (27
      November 2026, the user's choice): under Gritty it already kills about 2.0 of a section of 5 a
      war against about 1 in 5 of the infantry sent there, because named men are hit about 4.4 times
      a war (the team stands at every main action, and the line's wastage). The low share offsets
      part of that high hit rate; deaths a war, not the share, are the measure. Raising the share
      would make it about 3 a war.
    - *Volunteering on the Western Front* promoted fast (6.1 promotions a war for a section, a
      private to captain in 1 of 8 wars). Since 27 November 2026 a second lieutenant must read and
      write, and from 1916 a commission from the ranks goes through an officer cadet battalion, two
      seasons away (docs/team.md). Not yet measured over whole wars.
    - *The posture rule in the play tests* (lie low after any hit) kept the Western Front team down
      12 seasons in 18: a player's choice, but a solo player may want a suggested rule.
- **The enemy commander, beyond the second cut.** A scripted commander moves one side on
  the field map. It attacks or holds by its units' quality, knows only what its units see
  (remembering last sightings for a few exchanges), picks targets by threat and weakness,
  holds back and commits a reserve (sending it to plug the gap a broken unit left), steers round minefields it knows of, turns its guns and
  calls its off-map batteries, limbers, tows, moves up and pulls back its guns, puts its men aboard its carriers and sets them down, storms works with black-powder infantry, charges through its own waiting units, sets its sappers to lay or lift mines, and takes or holds an
  objective hex the GM marks (and a second it goes on to, or falls back to); Undo puts
  its move back. What a unit sees from where it has just moved, the units ordered after it know. Attacking, it smokes enemies
  shooting at men who cannot reply, calls its aircraft, puts one battery on counter-battery fire and displaces batteries under it (moving a placed one along its map edge), and in the dark lights an enemy it has lost sight of. Its sappers lay one row at a time (no deep belts), and work a lane through a known belt
  row by row along their straight way, one lane as wide as their front; the other units are not held back for it. Its creeping barrages start on the enemy and lift a fixed 3 lines, and it plans none
  for riflemen who stop at range. Its foot units ride its carriers up and get down once an enemy is in reach. Its aircraft prefer a target its air controllers see and come closer there. Holding, by day or at dusk, it lays its machine guns' fixed lines on the nearest enemy it knows of in reach, or else ahead toward one (or along its facing), shifting a line laid ahead once onto an enemy that comes into reach. It digs its foot units in where they stand when safe: at the objective, holding with none, and in reserve. Attacking, an air controller with nothing better to do moves up to see a target for its aircraft (up to three moves away; holding, it stays). An attacking air controller with nothing better to do goes up to three moves to see a target, preferring a spot out of reach, and not while it has a fight of its own. Still left out: a controller moving past three moves, fixed lines across its front or interlocking with each other, and works other than digging in (no field works are built during a battle); any plan beyond two
  objectives (phase lines across the front, feints, scouting; no battlefield marks a second;
  plans give phase lines, pinning, envelopments, reserves and withdrawals on a trigger where a
  battlefield's plan says so: units.md, *Plans*; six battlefields have one so far; a procedural planner writes
  the commander's own plan for battles with no account, once, from five templates: units.md,
  *The procedural planner*; measured one side at a time, a plan helps holding sides (14 better, 5 worse of 43);
  the attacks it made worse were traced and fixed (the plan left units in reserve alone), which also
  took away most attacking gains: when a plan should send the reserve in is open (by the odds was
  tried and refuted on open ground, tools/selfplay/odds.js: it likely turns on the ground; on that open ground a plan
  wins no more than no plan, and less at even odds, a figure the planner should not make worse; by
  whether the enemy holds works was tried too and not kept: its gains were on the battlefields it
  was drawn from, units.md);
  pinning from the medium band was tried and not kept (no modern side gained, medieval storms
  lost); planning again when a plan fails was tried and not kept (5 sides better, 7 worse);
  feints and scouting were measured first (a planner that sees everything, and Godinot's feint at
  Albuera) and not built: units.md; the planner work pauses here); ladders only where the GM or a battlefield marks them (the Great Redan's ladder parties put them down into its deep ditch: units.md, *A deep ditch*). It does
  not play the travel map. Later, by the choice made: an optional narrator, using a model
  with a key the player supplies, to explain its orders in prose.

- **Works and ground on the field map.** Height has three steps (flat, slope, high) and no
  contour lines, so dead ground comes only from those steps: a fold of ground lower than a
  slope hides no one, and a long gentle rise is drawn as a strip of high ground. Tall buildings give a view and a height, but
  not separate floors: there is no fighting room to room or stair by stair, and men upstairs
  are not safer from shells. Scrub and orchards thin aimed fire and block sight past 3 hexes,
  but calling fire has no roll for them to cost (only the block), and the roller's 2-yard
  battle map does not thin sight at all (its woods and brush only give cover). There is no
  seeing through a building's open windows.
- **Heroes on the field map.** First aid comes from the unit's best Leechcraft or its
  medics, with tourniquets and (before 1914) cautery. A lamed hero slows his unit until he
  is carried back or left behind. Bearers carry him to his side's aid post across the map
  (or off it, with none), walking wounded go back alone, and a hero left lying is picked up
  by a friendly unit or found by an enemy one. Still left out: only shellfire can catch parties, not aimed
  fire (no figures for it); the rank and file have no aid post (their wounded are reckoned after the battle);
  prisoners have no exchange, ransom or
  escape; and there is no two-handed great sword among the weapons, so no sword is barred
  to a one-armed hero.
- **Indirect fire, simplified.** A battery placed off the map stands straight out from the
  edge nearest where it was placed, not anywhere behind it. Counter-battery fire does not need to see a placed battery: it
  finds it by flash and sound once located, wherever it stands within range.
- **Campaign and battle maps for the other campaigns.** Sidon (1253), Visby (1361),
  Jacob's Ford (1179), Crécy (1346), Aljubarrota (1385), Agincourt (1415), Towton (1461), Dornach (1499), Lützen (1632), Albuera (1811), Cowpens (1781), Lundy's
  Lane (1814), Sevastopol (1855, two battlefields), First Bull Run (1861), Fort Phil Kearny (1866-67, with two battlefields), Mons
  (1914), Beaumont-Hamel (1916), Snipe at El Alamein (1942), the Serbian retreat (1915-16, the Babuna pass, Topolčani and Mojkovac), Hill 700 on Bougainville (1944), Anzio and Cisterna (1944), Osan (1950), Chipyong-ni
  (1951), the Ia Drang (1965), Mogadishu (1993), Wanat (2008), Cassino (1944, three battlefields), the Chosin Reservoir (1950), Kapyong (1951), Heartbreak Ridge (1951), Pork Chop Hill (1953), Hue (1968), Khe Sanh (1968), Dak To (1967), Hamburger Hill (1969), Goose Green (1982), 73 Easting (1991), Grozny (1995), Fallujah (2004) and COP Keating (2009) have both a campaign map and a battlefield. The rest of Italy, the rest of the Gulf War (1991) and Northern Ireland
  still play on the generic valley and open ground (the unit rules for them are in: machine
  guns, extended order, artillery and mortars on call, suppression). Each needs the same work: a spec for `tools/maps/campaign_lib.mjs` (places,
  rivers and roads drawn through public-domain facts) and one for `field_lib.mjs` (the
  battlefield and its armies).
- **Night, second cut.** Muzzle flashes, night vision, fixed lines, slower moves and losing
  direction are in. Night-vision devices (Starlight scope, goggles, thermal sight) are a
  unit's whole: a Starlight scope stands for the few rifles that had one. A vehicle firing by its
  infrared searchlight shows itself to enemy infrared and intensifier devices out to about
  1 km, through the next exchange (not while it only moves or watches), and image
  intensifiers and infrared sets wash out for a unit standing in a flare's light (not when the
  light only lies between it and what it looks at). A fixed line is laid on one hex, with no traverse limits or
  final protective fire called by flare. A lost unit strays only a hex along its wrong
  facing, never into its friends or the enemy, and no further. How long a lost unit stays put
  is decided (October 2026): it cannot move the next exchange (`light.lost_for: 2` counts the
  exchange it lost its way in), the same for every quality and light. Its chance of losing its
  way already depends on the light and its quality; we have no good figures for how much longer
  a lost unit took to recover on a darker night or with greener men, so that is not built. The moon is a simple model, good to an hour or so.
- **Air support, third cut.** Ground fire hits aircraft (bringing some down, sending the
  rest home damaged), anti-aircraft guns add to it, forward air controllers and smoke on the
  target cut the scatter, and an attack can be a round burst, a strafing run or a napalm
  strip along a line. Still left out: surface-to-air missiles; anti-aircraft guns firing at
  aircraft passing elsewhere (only those near the aim); a run's line passing over the men
  between its start and the target; napalm burning on, setting woods alight or reaching
  men in bunkers; heroes struck by napalm (only the rank and file are); and strafing or
  napalm against parties on their way back. Numbers are design estimates.
- **Landing by air, second cut.** Each side has a set number of helicopters with a load and a
  turnaround, at most 8 land at a zone in an exchange, hot zones hit them (damaged or
  downed, a wreck placed on the zone), and they bring supplies in and lift units out. Still
  left out: helicopters on the map as units (they are only ever landing or away), a downed
  crew to rescue, door gunners firing as they come in, landing zones that move or are cut by
  the GM mid-battle other than by hand, and helicopter numbers of each battlefield's own (a
  field can set them, `field.helos`, but none does: all use the defaults, which are X-Ray's).
- **Medevac, first cut.** A side's wounded get better after-the-battle figures from its war's
  ambulance wagons, motor ambulances or helicopters (helicopters needing a landing zone and a
  helicopter left), unless the GM unticks it. Still left out: medevac flights during the
  battle (using lift and landing zones, at risk at a hot zone), the wounded of the rank and
  file carried back during the battle at all, ambulances before 1860 (Larrey's flying
  ambulances of the 1790s, the Crimean War's few), and a side's medevac failing under fire.
- **Ammunition, beyond the first cut.** Units count their ammunition and resupply from their
  edge, a supply vehicle or a dump (air drops from 1944, helicopters from 1965). Still left out:
  riders resupplying aboard their carrier.
- **Reliability, first cut** (units.yaml `reliability`, weather.yaml misfires; project docs
  "reliability-weapons-research" and "reliability-vehicles-research"). Flintlocks misfire 15% even
  dry and percussion caps 0.6% (Woolwich, 1834); automatic weapons lose a share of their fire to
  stoppages by war (the M16 in Vietnam 10%); vehicles the GM or the travel map brings may be unfit
  as the battle begins (Cambrai's 15% for WWI, 5% after), a battlefield's armies as fought only by
  its own `unfit` %; WWI vehicles break down on the move. Self-play 422 of 576 (from 423): Albuera
  9 to 7, Mogadishu 8 to 12. Still left out:
  - wagons and harness breaking (horses already wear out by era on the travel map, events.yaml:
    four times as fast when hungry, and a force fed by its army is remounted at its depot);
  - no dry figure for matchlocks or wheellocks; the wet steps are design estimates;
  - no battlefield yet has the models the sources single out (the Panther's final drives, the
    Tiger's gearbox, the T-34's clutches of 1941) to carry its own `unfit`;
  - artillery duds and worn bores, radios and their batteries, bows and crossbows (the Crécy
    strings rest on one 1875 source).
- **Supplies between fights, first cut.** A travel-map force carries ammunition, rations, water
  and medical stores; a field battle takes its ammunition and sends back what is left; it refills
  at its depot, from its baggage train in the hex, and by buying rations in a village or town
  (project doc "supplies-research"). Still left out: the days carried are sourced for some eras
  only (medieval, Thirty Years' War, Plains and modern are estimates), the water needed by heat and
  the medical stores' reach are design figures (no dressings-per-wounded rule was found), a
  baggage train's stock is one size whatever its wagons and does not refill itself, the maps mark each side's depots
  where a source names one (project doc "depots-research"; many rest on Wikipedia, and a side that
  lived off the land, or whose base lay off the map, has only its starting place: the Chinese in
  Korea, the North Vietnamese, the Germans at Mons, the British at Cowpens, the Plains nations,
  Gotland's levy; the Hamburger Hill and Ia Drang maps were widened to take in Firebase Airborne and Plei Me camp, though the land drawn there is only the maps' plain forest), a force's own pack animals and the named men's
  carts do not carry its rations, the field map's own units do not eat or drink, rations bought
  are priced at the first army's keep for the era, and hunger and thirst only add to desertion,
  straggling, fatigue and the hard nights (no march-rate or heat-casualty rule).
- **A narrator, first cut.** The field page tells each exchange's turning points (phases,
  units breaking or fleeing, reserves committed, the objective taken or lost, the end) in plain
  words, and with the player's own key (Anthropic, or any OpenAI-compatible service, Gemini's
  free tier among them), or a model on the player's own computer with no key, a model
  retells each in a short passage in a voice for the war, using only the facts given. The key
  is kept only while the page is open unless the player ticks Remember. Still left out: only what changed
  over a whole exchange is told (a unit that broke and rallied within one is missed), no rally or hero turning points, no narration on the travel map, no streamed or
  regenerated passages. The GM can pick the voice for a battle (the war's by default); passages already written are
  not retold in a new voice.
- **Tumbledown and Pork Chop, fixed by planned fire** (27-28 October 2026; claude/tumbledown-study-2).
  Planned fire (`indirect.planned`): an attacker's guns may fire, unseen, within 3 hexes of a place
  the defenders held when the battle began (Tumbledown 0 to 8 of 12 as fought); a battery the
  battlefield marks with a defensive fire plan (`df: true`) may fire, unseen, within 12 hexes of
  its own side's start positions (Pork Chop's flash fire: 4 to 12 of 12). Given to every
  defender, the fire plan put Tumbledown back to 0 (and Grozny 2 to 7, Hue and Chipyong-ni -1), so
  it is marked by battlefield where a source gives one. On 12 runs of the 50 battlefields, planner off, 490 of 600 runs now match the battle as
  fought (Mojkovac and Topolčani added; reliability, 423 to 422; a bayonet front against horse,
  Albuera 7 to 12, Lundy's Lane 1 to 0; a closing volley before a charge home, both Redans +1;
  Cassino's sangars, the Monastery 0 to 3; trenches against shellfire at a fifth of lying, after
  Evans, and Snipe's six-pounders with no HE round, 431 to 435: Snipe 0 to 3, Babuna 6 to 10, the
  Monastery 3 to 6, Pork Chop 10 to 12, Mojkovac 11 to 12, but Tumbledown 8 to 3 and 73 Easting 4
  to 0; project doc "snipe-study"; proof armour takes no harm, a T-72's frontal hit neither
  immobilising an M1A1 nor putting its gun out, 435 to 443: 73 Easting 0 to 8; a cornered unit surrenders only to as many men as it has, 443
  to 449: Tumbledown 3 to 6, Dornach 7 to 10, Chipyong-ni 10 to 12, Agincourt and Mogadishu -1; plans, Snipe's evening
  German tanks pinning from range, 449 to 452: Snipe 3 to 6; plans for 73 Easting, Goose Green, Mons and the June Redan,
  452 to 462: 73 Easting 8 to 11, Goose Green 1 to 3, Mons 10 to 12, the June Redan 7 to 10; Jacob's Ford's storming
  column as four parties a breach wide, 462 to 470: Jacob's Ford 0 to 8; the Germans' posts on the massif held
  in May, 470 to 474: the Poles 0 to 4; Badajoz and Burgos added; held up at a gap in works a formed unit
  narrows further, 489 to 488 of 600: Aljubarrota 10 to 11, Jacob's Ford 8 to 6, Sidon's wall fought for but its
  attackers still losing under 1%; the gap rule's floor of 3 hexes, 488 to 490: Jacob's Ford 6 to 8). Still behind: Snipe 6 of 12 (the evening Italian tanks
  have no plan: the account names only the Germans drawing back; not traced since); Tumbledown 6 of 12, Left Flank walking
  into contact upright in the dark and broken at once by a handful at its flank (the flank check
  counts three men as a flanking force); Lundy's Lane 0, studied (project doc "lundys-lane-study"):
  Ripley's brigade stops 140 m off the guns and trades fire ("a shooter never charges"); made to
  storm them, it breaks 7 men down to the per-man rule for losing the exchange, and capping that
  rule by share cost Agincourt more than it gained. A closing volley before a charge home is
  now in (missile.closing_volley), but with the storm order it still gives 1 of 12: Ripley's
  brigade still loses the melee by the per-man rule. A planned charge (3 November 2026): `envelop` with
  `charge: true`, and Lundy's Lane's plan sends Ripley's brigade round below the crest and at the
  guns. Ripley now takes the guns (traced: about 155) and holds the crest against Hercules Scott's
  column for some 75 exchanges, then breaks (about 230) and is cut down in the rout: 0 to 1 of 12,
  American losses 58% to 63% (about 31% in 1814). Holding the crest once taken, looked at
  (3 November 2026): letting an attacker on the objective it took count as holding (morale.posture)
  changed nothing (12 runs: 1 of 12, the same runs): posture needs a bunker, cover to lie in or
  works, and the crest is open ground, for the British on it too. Ripley holds some 70 exchanges
  under Hercules Scott's fire, falls past a quarter down (900 to 626), checks every exchange and
  breaks at 228. What held it in 1814 is not on the map: the dark at point blank, and the American guns
  brought up among the captured British ones. (An earlier note here had the captured guns turned on
  their owners: no source says so; corrected.) Closed with no change (asked and answered). The
  American guns (3 November 2026): Hindman's six guns (Biddle's and Ritchie's companies) come up
  on the crest once the British guns are taken (a phase on `when: {broken}`, new; Wikipedia,
  HistoryNet). Traced: shot to pieces by Hercules Scott's column within 20 exchanges; Ripley holds
  some 20 exchanges longer. Still 1 of 12 in 12 local runs (asked and answered: kept as sourced).
- **Self-play against the battles as fought, first review** (`docs/selfplay-review.md`). Every
  battlefield was played with the commander on both sides and set against what happened; what has
  been changed since, and what was measured and not built, is in the review. To do, from the
  review and its traces:
  - 73 Easting: the fight at the crest is now the plan's (11 of 12); the troop still loses about 8%
    against none in fact;
  - the morale check a unit in contact takes when it loses more than it deals, however few are
    touching (it breaks blocks of thousands after a handful of losses: Agincourt), Agincourt and
    the June Redan under the losing check, and the losing check breaking a whole battalion over
    one man (the June Redan);
  - units breaking at lower losses (T1), which the rout's share (T3) waits on, and defenders that
    break in the longer runs where the accounts say they held (the constant morale drain, which
    the short decisive battles depend on: Keating, X-Ray and Pork Chop each lose a run);
  - Cassino town: men in rubble harder to shift, and holding units pulled off their ground to the
    attackers' objective;
  - Grozny: the Chechen ambush (the breakout 25 hours on is beyond a run) and its strengths (one
    witness);
  - the American rush on the guns at Lundy's Lane (the guns still hold);
  - Point 593: the paratroops now hold sangars and bunkers (the Monastery 0 to 3 of 12); May's
    counter-attacks are on the map with strengths of our own (none sourced); with the posts held,
    the Poles are thrown off in 4 of 12. The sourced Polish withdrawals (Kresowa 13:10, the 1st
    Battalion 15:00, Anders's order at 14:00) are not on the map: a shaken unit does not obey a
    withdraw order, and most are shaken by then;
  - Goose Green (3 of 12 with its plan: the trench platoons break, but the Argentine machine-gun
    nest, 10 men, holds the crest, while 2 Para's companies flee at about a quarter to a third
    down, the constant morale drain; 1 of 12 once the officers were named, since the plan left D
    Company free and the commander sent it over the open grass to the trenches at first light,
    where Neame went down and it broke in 11 of 12 runs; D now waits with A and B until the noon
    phase, as Wikipedia has it "temporarily halted" between them (4 November 2026): 1 to 7 of 12,
    no other field moved. Holding Jones's headquarters until about 10:00 as well, an estimate,
    gave 4 of 12 over 12 local runs and was left out), Keating (traced: not the bounds;
    and the Americans retaking the outpost, researched but with no clock times in the sources) and
    Wanat (no single fix; within the runs' spread);
  - Hue: the Marines' rockets (3.5-inch, LAW, 106), recoilless rifles and gas (no sourced counts).
    Traced 4 November 2026 (3 of 12): the North Vietnamese mortars are not the cause (2 tubes: 2 of
    12; none: 3, the Marine losses unchanged at 26%); the 4-6 February field's 3,301 exchanges were
    cut at self_play.most (1,200), 20 hours in, so the Marines had to take the headquarters two days
    early, their companies checking morale every minute of it and failing at 10-30% down. The field
    is now 6 February alone, 09:50 (H Company halted before the headquarters, 2/5's chronology) to
    the flag a little past 14:00 (Nolan), 256 exchanges, with the hospital drawn west of the
    headquarters (the order the Marines came to them; drawn the other way, G Company's rout ran past
    the headquarters' garrison and was cut to pieces). It did not move Hue (2 of 12 over 12 local
    runs, Marine losses 31% against a few dozen in the sources): H Company storms a bunkered
    garrison nothing has suppressed, loses a quarter to a third and flees, the tanks never breaking
    it. The sources credit an 81 mm mission with E-8 gas for silencing the weapons and getting H
    into the compound, and there is no gas rule: next;
  - Mogadishu: the Somali losses falling from 27% to 13% once a unit holding a position was no
    longer flanked for morale, and the American losses falling to 25% once the relief comes;
  - the September Redan, 4 of 4 to 3 since the shooters give way;
  - a sourced rate for how often a cut-off unit surrenders (none found; every cornered unit of a
    side that gives up does).
- **The enemy commander against itself, first cut.** Each side has its own commander choice;
  with both, Run plays on until Stop, a side with nothing left standing and none still to come,
  an attacking side holding the objective 5 exchanges running once every phase has begun (taken
  from the other side, with no standing enemy within 10 hexes of it), or the exchange limit, then ends the battle. The limit is 60
  exchanges, or for a battlefield with phases 30 past its last phase's start, or its account's
  length if longer, but never more than 1,200 (units.yaml `commander.self_play`). Python plays
  the same (`python -m gravewounds selfplay`), the turn now shared in the rules. Still left
  out: many-battle statistics beyond running `-n` battles, and a model-written summary
  (`selfplay --story` prints each battle's turning points; see the narrator).
- **Cold, first cut.** Frostbite is a sickness on the force's track (and a named man's), not a
  wound on a body part, and cold-weather clothing, warming tents and fires are only the camp's
  shelter. In battle, only automatic weapons jam; mortars, grenades and vehicles do not freeze.
- **Vehicles, third cut.** Flank and rear shots, turret and hull hits, immobilised vehicles
  and guns put out of action, riders, rockets and guided missiles, anti-tank guns (1939-53)
  and minefields (1939 on), gun shields (anti-tank and anti-aircraft guns, and machine guns
  the GM marks shielded; small arms from the front), guns emplaced before the battle, anti-tank guns' own rounds and gun tractors
  towing them, lorries, tank riders and sappers laying and lifting mines in battle are in. Field guns with shields (about
  1900 on) only fire from off the map, so no battery on the map has one. Sappers lay or lift
  only the row just ahead of them, and a unit that turns in place onto mines sets them off
  as if it had moved into them (except its own side's). The way a unit went is reckoned as
  the cheapest round known mines within its move, not the hexes actually clicked through (a
  hand move is a destination, not a route). No battlefield has minefields yet:
  to be laid only where the accounts name them. Crews who bail out simply leave the fight.
- **Grozny, traced 4 November 2026 (4 of 12).** After dark the Chechens knew of no Russian unit
  all night: the sight rule sees into a building only at its edge, and the 1st Battalion's middle
  and front ends were inside the station, so it was never seen, lit or not; the Chechen attackers
  stood at the objective's edge. An attacking side now knows where the enemy on its objective
  stands (commander.objective). The station is also lit all battle by the burning train and oil
  tank car of the Novaya Gazeta account (lit; where and the radii ours). 12 local runs: 4 to 8 of
  12 (7 without the light); full benchmark 4 to 8. Across every field a net 15 more runs as fought: Hue 5 to 8, the Cassino Poles 4 to 7, Babuna, Burgos, Ciudad Rodrigo, Mogadishu and the Monastery up 2, Chipyong and Keating up 1; Badajoz and Tumbledown down 2, Goose Green, Snipe and Topolčani down 1. Checked on 24 fresh seeds (13-36) with and without the rule: Badajoz 18 and 16 British wins, Tumbledown 8 and 10, so both drops are the dice's spread, not the rule (4 November 2026). The battalion now breaks within about half an hour, where it held the
  station into the next evening: the fight is short, not overnight. Six fields run past
  self_play.most (1,200): Bougainville (ends 4,171), Cassino town (10,801), Dak To (5,131),
  Grozny (1,531), Pork Chop (1,496) and X-Ray (1,556). Looked at 4 November 2026: in the five
  besides Grozny the result as fought is settled within the first 1,200 exchanges (Bougainville,
  Dak To and Pork Chop 12 of 12, X-Ray 11, Cassino town 12 of 12 locally under report.py's own count, though every run ends with one side gone, well before the cap, rather than in the stalemate), so they are left as they are, the
  cut documented in each field's units.md entry and by self_play.most; Grozny's breakout at
  1,531 is still past it (its fight is too short as it stands, above).
- **Grozny's short fight, traced 4 November 2026.** The 4 Chechen mortar tubes decide it, and no
  source supports them: the maker gives none, and neither the Novaya Gazeta account nor Russian
  Wikipedia's (which has fire from upper floors at vehicles that could not manoeuvre in the narrow
  streets) mentions mortars at the station. Through the roof they put about 34 men down in the first
  quarter hour, keep the battalion pinned and hit Khmelevsky; the Chechen fighters close, Klupov
  falls and the battalion breaks within half an hour (Chechens 8 of 12). Without them the Chechen
  attack on the station is beaten (Russians 8 of 12, 12 local runs). Neither is the history, in
  which the battalion held all night and was destroyed breaking out on 1 January (past
  self_play.most). Left as it is, by choice; a sourced account of what struck the battalion in the
  station overnight (Oliker's RAND study, Grau) would settle the mortars.
- **Wanat, traced 4 November 2026 (5 of 12).** In the losing runs the fighters took Topside and the
  run stopped at exchange 244, three after the second relief force (3rd Platoon, A Company and the
  scouts) came on at the map's south edge, more than 10 hexes from the post, so the post counted as
  secured. Holding the objective now ends a run only once the last phase is self_play.after_phases
  old, as the run's length already allowed. Full benchmark: Wanat 5 to 9, the June Redan 11 to 12,
  no field down. Wanat's American losses rose from 54% to 69%, against about 40% in the account (9
  killed and 27 wounded of about a hundred): the relief forces now fight, and lose men, where the
  run used to end.
- **Wanat's American losses, traced 4 November 2026** (69% against about 40% in the account, after
  the held stop above). The Afghan platoon on the base's west side (24 men; the account has 4
  wounded) breaks in the first minutes and, a broken unit running straight back from its facing,
  runs east across the base past the post into the fighters on the slopes: gone in 9 of 12 runs (as
  Hue's G Company before that map was redrawn). Two rout rules were measured and not built (branch
  rout-away): running straight away from the nearest enemy, net -10 on the benchmark (Wanat's
  losses 45%, but the Cassino Poles 7 to 3, Badajoz, the Monastery and Grozny down 2); running
  straight back unless that takes the unit nearer the nearest enemy, net -5 (Wanat 10 of 12 at 55%,
  but the Poles 7 to 4, the Monastery down 2: on a flipped seed the German paratroops on Point 593,
  breaking, turned from the Poles behind them, were cut down to the last man, and the Poles held
  the point at the end). Next: the Afghan platoon's position and facing from the Army's study
  (Combat Studies Institute, Wanat: Combat Action in Afghanistan, 2008), which no source reached
  gave (Wikipedia: 24 Afghans, 4 wounded; neither it nor Foreign Policy places them); the study
  was not reachable from here.
- **Cassino town, traced 4 November 2026.** Every run ended with the paratroops gone inside the
  first hour or two (German losses 66-91%), the week's stalemate never played: the barrage struck
  their ranks in the open rubble (only the middle of each front row was a cellar). Cellars under
  every hex they stand on stretched it only to about 110 exchanges: a bunker left its men 50% of
  shellfire's struck % (no `shell` of its own), worse than a trench's 20%. Bunkers at shell 10 cost
  9 runs as fought on the benchmark (Tumbledown 7 to 0: the Argentine crags all but shell-proof;
  Hue, the Poles and Goose Green down), so the cellars are their own hex work (works.yaml cellar:
  as a bunker, shell 10, an estimate; in assault.works), used only at Cassino town. 12 local runs:
  every run now ends with the New Zealanders holding Castle Hill at exchange 331, the paratroops
  about half down (35-58%), as fought. Full benchmark: only Cassino town moves (German losses 79% to 50%; still scored 12 of 12).
- **The Cassino Poles, traced 4 November 2026 (7 of 12).** In the runs the Poles win they still
  hold Point 593 at the end, and the German counter-attack parties (I./FJR 3's two from 569, the
  14th Company in the evening) mostly never fight: they come on with their phases but, on the
  holding side, have no order to go for 593. Measured on 12 local runs, none better than 7 of 12
  (branch poles-counterattacks, not merged): a German plan sending each party at 593 by an
  envelopment when its phase brings it on (6 of 12: the I./FJR 3 parties went in piecemeal, 30
  men against a Polish battalion, and were destroyed, or stood untouched); with a plan's
  envelopment whose last leg the enemy blocks counting as attacking (6 of 12: without it the
  route counted as blocked by the Poles round 593 and the unit, handed back to its holding
  stance, went to ground and stood there to the end). Still not found: why the 14th Company
  (80 men) and, in some runs, both I./FJR 3 parties still end untouched with the stance switch in.
- **Snipe, traced 4 November 2026 (5 of 12; British losses 42%, the account 72 killed and
  wounded of about 300).** Two blows. At about 07:30 (exchange 77) the long-gunned Panzers from
  the south come up on the carriers in the open middle of the hollow and knock out 21 of them in
  five exchanges, 640 to 760 m off (the account's first carrier losses come just before noon). So
  at 10:00 no carriers go out at the Bersaglieri, who cross the open almost untouched (200 to
  about 165-190: the six-pounders and riflemen hardly hurt them) and reach A Company's guns, which
  the overrun rule takes at once (19 crew). Then the 17:00 counter-attack breaks A Company's
  riflemen within four exchanges and the north-west guns after them. Measured and not built
  (branch snipe-panzers): a plan sending the long-gunned Panzers at 47th RTR, as the account has
  them ambush the 24th Armoured Brigade, made it worse, 2 of 12. Why the Bersaglieri cross unhurt
  (5 November 2026): the riflemen spent their rounds early, some 40 volleys at 400-600 m at men
  lying in the open they barely saw (seen 0.05-0.1), and were low by exchange 302. Fire discipline
  (`ammunition.hold_hidden`, a unit's `holds_fire`) is now on the three rifle companies: they fire
  only at men they see. Full benchmark: still 5 of 12, British losses 42% to 38%, the Axis's 18%
  to 30%; no other field moved. Measured and not built: the same hold for every unit (Snipe 10 of
  12 locally, but 21 runs lost as fought across the benchmark), and in the long band only (worse);
  Snipe's gain there came from the Axis infantry holding fire too, which no source gives. The
  07:30 carriers (5 November 2026): the hollow was flat open ground, and the long-gunned Panzers
  coming up from the south saw the carriers parked in its middle 740 m off, the only British
  vehicles in reach, and knocked out 16 of 22 in five exchanges, into their flank. The hollow's low
  middle is now drawn inside a narrow ring of slope (the rules have no low ground; its size is ours),
  dead ground from the flat outside: the Panzers fire at C Company's guns and 41st RTR instead, as
  the account has them go for 24th Armoured Brigade. Snipe 5 to 6 of 12 (12 runs, the benchmark's
  seeds; only Snipe's stamp moved), British losses 38% to 27% (the account 72 of about 300, 24%),
  the Axis's 30% to 27%. The 10:30 carriers (5 November 2026): the dozen Italian tanks and the
  Germans on their right, on the western ridge 590-660 m off, put every round into the carriers
  (a main gun took the nearest vehicle first) while A and C Companies' six-pounders knocked them
  out. Threat first is now the rule: a main gun takes first an enemy that fired at it the exchange
  before and could knock it out (`threat_by`), then vehicles, then the rest. The carriers come
  through 10:30 with 20 of 22. Full benchmark: Snipe 6 to 8 of 12 before the tank-crew table, 9 to
  10 with it (British losses 16% to 19%; the account 24%); no other field moved either time. Still
  left: the carriers never go out at the Bersaglieri, who break on their own; the evening attack.
- **Marks dropped at load, fixed 5 November 2026.** A field unit's `masks` and `holds_fire` were
  not copied onto the playing unit (battle.make_unit's list, makeUnit in the page), so Hue's
  Marines fought unmasked from the first gas cut. With them copied, Hue is unchanged (8 of 12,
  the same losses): the Marines were not in their own gas.
- **Tear gas, first cut** (`indirect.gas`, the `e8` kind; 4 November 2026). A CS launcher lays a
  cloud that thins and drifts as smoke does; unmasked men in it fire nothing and check Nerve or fall
  back out of it, masked men fire less (a unit's `masks`). On Hue's 6 February field: 2 to 5 of 12
  (full benchmark; Marine losses 31% to 24%, North Vietnamese 60% to 67%), no other field moved. Still left out: gas grenades thrown by the stormers, CS mortar rounds, gas
  drifting back on unmasked friends calling the launcher off, and masks on any other battlefield.
- **Fire at hidden men, first cut.** Men gone to ground, in bunkers or in buildings are now hit
  at 10% of aimed shots (machine guns 5%), and dug-in men hold better. A dug-in line left alone
  is tuned to hold for an hour and a half to two against five times its numbers (Osan) where
  the real fight took two and a half; the rest of that time went in the North Koreans moving
  round the flanks, which the static test does not play. Worth a second look once Osan has
  been played through by hand.
- **Siege warfare tables, first cut.** The Crimean War now has a wounded table for the siege
  of Sevastopol (British rank and file, April 1855 to the end of the war, from the 1858
  official medical history) and an all-hits blend, with the earlier period beside it in the
  conflict notes. Still left out:
  - siege tables for the other wars: the Peninsular War database's Zaragoza wounded (159) are
    not published by action, and no Civil War split between sieges and open battle was found;
  - the earlier Crimean period as its own table (its limb wounds are not split into arms and
    legs, and a third of its wounded have no record of region);
  - a French table: Chenu's Crimea report (1865) has no count of all wounded by region, only
    case notes on the pensioned wounded, by region (disabled survivors, so not used; see
    `docs/hitloc-reference.md`);
  - the `behind_cover` modifier's torso and leg factors, which whole-army totals cannot set
    (the head factor of 1.5 agrees with the Crimean returns);
  - on the Great Redan battlefields, the French attack on the Malakhov (the siege guns: the
    British batteries were silent during both assaults, so they stay off; the Russian guns in
    the work, a battery either side on 18 June and the Barrack Battery on 8 September are on
    the map: 31 October 2026);
  - a deep ditch that needs ladders: done (units.md, *A deep ditch*), with the cost without
    ladders our reading, as no figures were found for how much slower it was without them.
- **Sieges and ladders: to look at** (asked 29 October 2026). Gathered from the notes above and
  below; not yet studied as one subject.
  - **Ladders** work as escalade over a wall, palisade or barred gate (units.md, *Escalade*), and
    go down into a deep ditch (*A deep ditch*: the Great Redan, both battlefields; 30 October 2026).
    Badajoz 1812, the breaches and the castle, is a battlefield (a first cut: the town falls in 5 of
    12, by the castle, as it did, but the stormers wait at the ditch rather than dying in the breaches,
    so the losses are the wrong way round: units.md). Second cut (1 November 2026): fires light the breaches, the sword blades are chevaux de frise, escalade gains a footing, the castle is the objective; the breaches hold and the castle falls in 2 of 12. Still open: the brigades never come into the fight, so Allied losses are far too low (9% against nearly half). Surveyed (claude/sieges-ladders-survey.md in
    the project): still to do, what is behind a
    breach (a drop, a retrenchment, a mine: San Sebastián, Badajoz; Jacob's Ford's burning timber
    wall), and a siege phase on the travel map. The siege guns on the Redans: done (31 October
    2026). Ladders too short: done (31 October 2026: `ladders: short`, units.md *Escalade*, and
    the hornwork of San Miguel at Burgos as a battlefield, a first cut). Building it found that
    men touching across a wall no one fights over neither fought nor shot; they now shoot, with
    no cover at the foot of a wall against men on top of it (units.md, *Who shoots*).
  - **Siege defences** (1 November 2026): done. Spare loaded muskets, things thrown down and a
    sprung mine (units.md, *Siege defences*), on Badajoz's breaches. They change little there (Allied
    losses 30% without, 29-33% with): the loss gap is how long the stormers stay at the breaches
    (storming parties break after a few losses, the brigades wait behind them; Napier counts some
    forty attacks), not what is thrown at them. Traced the same day: an 8-wide brigade could not
    pass the 5-wide flooded way before the Trinidad, and stormers stood short of the sword blades
    trading fire. Fixed: half-brigades 4 wide (data), and storming now also goes for a target at or
    a hex behind a work that blocks hand to hand (`units.at_works`); Allied losses 35% to 40%,
    nothing else moved. Re-forming broken stormers: done for Badajoz only (`reform: true`; on every
    battlefield it cost 31 of 576 runs as fought, units.md *Broken, re-forming*). Still open:
    half-brigades queued behind others.
  - **Enemy inside a work, behind its defenders** (found at Burgos, 31 October 2026): done (31
    October 2026) without a new morale rule. The light companies' gorge attack is the battlefield's
    plan (an envelopment), and bayonet-armed units that have gone round on a plan charge a flank or
    rear at any odds; the existing rear-attack rules then break the half of the 34th they strike.
  - **Deep columns at Badajoz's castle** (1 November 2026): traced further, it was not turn cost.
    The brigade turned toward the flank guns 30 hexes off behind the walls (a battery scores high as
    a threat), and inside the outwork a 5-wide, 7-deep column had no room to turn to face the
    garrison. Fixed in data: the 3rd Division's brigades in halves of about 625; the castle falls in
    4 of 12 (from 1). A unit on a route turning toward a far target: measured and not built (1
    November 2026). The rule (a unit whose route is blocked goes for the enemy across its way, not
    the best-scoring one elsewhere) changed nothing on any of the 50 battlefields, to three
    decimals (run 41361333394): after the split the 3rd Division's halves target the garrison
    themselves, and no other battlefield has the case. Branch route-blocker, not merged.
  - **The 3rd Division's losses at Badajoz's castle** (26 November 2026; parked). On main the division loses
    about 3% (history over 500, about 580 by the regimental list) because nobody defends the wall it climbs:
    the garrison stands six hexes inside. Tried, each measured on 36 runs of every battlefield against main's 1,558
    of 1,836, and none merged:
    - the garrison split onto the outwork's wall;
    - that wall split into a defended stretch and the lower, unwatched one the 5th got in by
      (britishbattles.com);
    - ladders planted (`escalade.planted`: a unit at the foot of a wall its ladders reach climbs next move
      without `escalade.cross`), on main's map and on the new one: 1,553 either way (Badajoz 22 to 18, Burgos
      33 to 32), though French losses at Badajoz came to 47.5% (1812: about 47%) and Allied losses at Ciudad
      Rodrigo 3.9% to 6.3%.

    Branches `planted` and `bdj-map`. The trace and the tallies are in project doc `claude/way-round.md`. Left
    open: at the wall foot the columns crowd each other (36% of empty route orders); a climb costs a whole move
    (26%); a brigade that gets in breaks on the castle reserve touching its flank.
  - **The siege before the storm** is off every field map. Jacob's Ford's map starts at the
    storm (its mine, the outer wall and the days before are not played); the Redan's battlefields
    leave out the British siege guns, which were silent during both assaults.
  - **Siege phase, first cut** (2 November 2026): done on the travel map (travel.md, *Sieges*): a
    fortress place, investment, a breach clock counted in days of siege work, and no storm offered
    until the breach is practicable; Jacob's Ford's castle (4 days). Second cut (2 November 2026):
    fortress stores, and terms (summoned; answered by players or rolled; honours of war, or no
    quarter in the storm if refused after the breach). Third cut (2 November 2026): sorties (fought,
    then marked: a success undoes a day of work) and relief (unbesieged, the garrison repairs a day
    a day). Fourth cut (2 November 2026): disease in the siege lines (investing counts as a camp
    from the investment, poor hygiene with none made) and the unburied dead (flux and typhoid near a
    battle for two weeks until buried). Badajoz 1812 (2 November 2026): a second map on the Albuera
    ground, 16 March to the storm, the town a fortress of 21 days. Mines and countermines (2 November
    2026): a fortress broken by a mine is fired when dug (50% the wall comes down, else redig), and
    a garrison may countermine (15% a day to find it, a day lost); Jacob's Ford's castle is mined.
    The storm won and the sack (2 November 2026): the GM marks the storm won; the place changes
    hands, the garrison is taken, and where the era allows the stormers sack it for three days (halted,
    desertion and straggling doubled, the named men's loot rolled in the roller). Burgos 1812 (2
    November 2026): a third map, Celada to Briviesca, 19 September 1812; the castle is mined (10
    days, redig 5), Souham's relief at Briviesca. Ciudad Rodrigo 1812 (2 November 2026): a fourth map, the Águeda to
    Salamanca, 8 January 1812; the town broken by the guns in 11 days; Marmont off the map. The Ciudad
    Rodrigo battlefield (2 November 2026): the great and lesser breaches, with two commander rules
    it needed (hacking through works men can open by hand; turning to face an enemy touching only a
    flank). Columns filing
    through a gap (2 November 2026): a unit's ranks behind its front may lie across a wall and file
    after it. Guns overrun (2 November 2026): a battery or anti-tank guns
    touched hand to hand by as many enemy as its crews is overrun (Ciudad Rodrigo 4 to 10 of 12).
    Ciudad Rodrigo at its sourced breach widths (2 November 2026): with guns
    overrun the columns no longer stall inside. Re-forming with a leader (2 November 2026): on any
    battlefield, a broken unit whose leader is up re-forms (Nerve −20 plus his bonus). Leaders from
    the accounts (2 November 2026): Badajoz, Ciudad Rodrigo and Burgos name their leaders, each a
    leader hero of his unit (heroes.field_leaders); Badajoz's French losses 33% to 43% (1812: about
    47%), Burgos 10 to 9 of 12, the total 494 to 493. A field leader's rank bonus (3 November 2026):
    left at 12, as the rule already gives it (3 a step up the era's ladder, at most 12: an ensign is
    four steps up, so every officer is at the cap); asked and answered. Leaders on Albuera, Cowpens, Lundy's Lane and both
    Redans (3 November 2026): 38 named, from the orders of battle; as fought 493 to 494 of 588.
    Leaders on Bull Run, Lützen, Crécy, Dornach and
    Jacob's Ford (3 November 2026): 46 named; as fought 494 to 496. Held back at Agincourt, Towton
    and Aljubarrota (asked and answered): with their lords on, the losers' battles held together
    (7 to 2, 12 to 7, 12 to 9 of 12; without the losers' lords alone they came back to 7, 11, 11).
    Lords on great medieval battles, looked at (3 November 2026): with the lords on, each part of
    the rule turned off in turn (12 runs each, wins as fought): Towton 7, 10 without leaders
    re-forming, 9 without the bonus; Aljubarrota 9, 10, 10; Agincourt 2, 3, 1, and 5 with both
    off (7 with no leaders). Re-forming is most of it at Towton and Aljubarrota; Agincourt stays
    low whatever is off, within the runs' spread. The +22 and re-forming rest on Napoleonic
    sources and nothing found sizes a medieval lord's effect, so the three stay without leaders
    (asked and answered); closed. Leaders on 26 battlefields from Fetterman to
    Keating (3 November 2026): 99 commissioned officers from the accounts, at most two to a unit;
    as fought 496 to 496 (Tumbledown 6 to 9, X-Ray, Hue and Cisterna up 2; Wanat 8 to 5, Mons,
    Goose Green and Grozny down 2). None named yet on Babuna, Topolčani, the three Cassino fields,
    Bougainville and Heartbreak Ridge. Reinöhl at Mojkovac (3 November 2026): not killed there (promoted
    Feldmarschalleutnant in 1918, died in Prague that September; his Maria Theresa cross in 1922,
    after his death); the maker, the book and the phase note are corrected. Albuera's length (3 November 2026): `ends: 150` from the
    accounts (the Spaniards' hour and a half, Hoghton's half hour, the Fusiliers' half hour);
    Colborne's brigade is now ridden down as in 1811, Allied losses 19% to 23%, French 26% to 27%.
    The jam behind a broken unit (3 November 2026): `rout.through` 3 to 6, so Girard's division runs
    back through Gazan's and Werlé's; and Albuera's plan brings Cole on against the French left at
    91 (Oman). Albuera's French losses 27% to 40% (Soult's 5,936 to Oman's 7,900 are 29% to 38% of
    the French on the map), the Allies' 23% (about 27% in 1811); every other battlefield within its
    spread (Agincourt 7 to 9, Babuna 10 to 9, Chipyong-ni 12 to 11; 496 of 588 as before). Passage of
    lines (3 November 2026): a plan's `relieve` task (commander.plans.relieve: 3 exchanges, ours);
    at Albuera Hoghton's brigade relieves Zayas at 61. Only Albuera changed: Allied losses 23% to
    22%, French 40% to 43%. Hoghton's fight is still not the bloodbath of 1811 (about two thirds
    of his men down): Gazan's division breaks soon after Hoghton comes into line. Looked at
    (3 November 2026; 12 runs each): Hoghton loses 3-5% and Gazan 17-19%. Gazan's column of 4,000
    fires about 600 muskets against Hoghton's 1,400, and is shot at by Zayas, Cole and what is left
    of Colborne too; the 20 French guns stay 600 m back firing round shot, mostly at Zayas. Brought
    up within canister range they changed nothing for Hoghton (3%; they fired at Zayas and
    Colborne) and French losses rose to 47%. In 1811 the British were struck "mainly by grape-shot
    from their guns ... at close range" (britishbattles.com). Nothing found sizes a column's fire or
    the guns' share, so closed with no change (asked and answered). Still to do: Burgos's later
    storms.
  - **Wound tables:** the Crimean siege table is the only siege table (the Siege warfare tables
    item above).
  - To start: list the sieges and storms the game already touches (the two Redans, Jacob's Ford,
    Visby's walls, Cassino town, the towns of the travel map), what each needs that the rules lack,
    and the sources for ladders against ditches and banks.
- **Guns, still simplified.** The Thirty Years' War still borrows the Peninsula's gun wounds,
  because no 1618-48 artillery wound counts were found.
- **Character generation, beyond the first cut.** The medieval tables are a first draft for
  a team playtest. Its characteristics now count in the roller (Agility, Endurance,
  Strength, Presence), and Leechcraft, Fieldcraft, Watch and Stealth work outside a fight.
  Followers have one-line stat blocks, and the gunpowder eras (1618-1876) and the world wars
  (1914-18, 1939-45), Korea, Vietnam and the later wars (1982-2014) have their own tables.
- **Presence and followers, first cut.** A leader's Presence now caps how many of the
  template's followers stay (data/followers.yaml, a design table, as no period source gives
  one): shown on the team builder, with a warning over the cap, and half the excess, rounded up,
  drifting away at each End of season (deserting or going home). Still left out: the field
  map and the roller do not apply it.
- **Rank, pay and loot, first cut.** Ranks, promotion by vacancy, pay by rank, loot, prize money,
  ransom and the Plains nations' honours are on the team builder. A season with the battalion opens
  its own vacancies from its losses and marks a man known to his officers (#600, #602, #603; see
  *Playing alone*). Still left out:
  - the field map now counts a hero's hits and downs (a deed at two) and a Plains hero's
    close-combat downs as coups, but not who struck first, nor a hero of the roller's own;
  - the deed suggestion (two downs, or the enemy's leader) is a design choice, and a down
    credited is only one made by a wound applied in the roller (bleeding out later is not);
  - a raid for horses is rolled after a fight, not played on the travel map;
  - rank shows on the roller's card and the field map's heroes; the highest rank leads; a
    leader's rank steadies his unit and officers draw fire, but the step and the officers'
    exposure are design estimates, and only team-builder heroes carry a rank to the field map;
  - many figures are estimates: pay below the British and American ladders (the Thirty Years'
    War, the medieval vintenar's rises, German, French and Soviet armies by region), the share
    of pay kept after stoppages, the loot finds and ransoms, and the honours tiers;
  - no figures for demotion (it is the GM's), for how often looters were punished (only
    Seringapatam's four hanged), for the Soviet parcels (described, not rolled), or for Plains
    raiding (Ewers' pages on dividing horses and how often raids went out were not read);
  - every career draws the soldier's wage when fed by the army, the medieval clerk and servant
    included.
- **Skill checks, first cut.** The team builder rolls any check, opposed or not, and haggles at
  the price list. Still left out:
  - billets, hunting for the pot, finding the way (by day and, marching on by night, by night) and
    Mend kit (boots and clothing that wear out) work on the travel map (data/uses.yaml,
    data/kit.yaml; project doc "kit-wear-research"); but the night march's extra fatigue and the
    boot and clothing lives for the medieval, Thirty Years', Crimean, Civil War and later eras are
    estimates, a night march gives no concealment of its own (the dark cuts every side's sight
    alike, marching or not), only the named men's kit wears (a force's men are not shod or clothed), weapons, harness and radios do
    not wear, and Mend kit is rolled only on a day the force does not march;
  - the roller and the travel map have no checks panel of their own (only their built-in rolls:
    first aid, foraging, surprise);
  - a check out of a fight takes the roller's last word on the man (pain, blood, wounds,
    fatigue, sickness, Strain), so a man not seen in the roller since he healed still carries it
    until the roller is opened again;
  - haggling covers buying, selling loot and hiring, but not selling anything else (no
    inventory of goods is kept).
- **Patrons, first cut.** Standing per patron, favours, events, rival claims, the patron's fate
  and his clients' lot. Still left out: the fate chances and the Standing moves are design
  estimates; British commissions can now be bought and sold at the 1837 regulation prices (ranks.yaml
  `purchase`): the ensign's £450 is confirmed in a journal, the captain's £1,800 rests on Wikipedia
  alone, and the ladders have no lieutenant, major or lieutenant-colonel to buy; the over-regulation price is the GM's to ask, and
  private-income needs are not priced; the commission favour is still a +20 and the GM's word;
  patrons are not yet named people with their own rank, side and purse, nor do they appear on the
  field map or the roller; the medieval third of loot and of a captive's ransom now goes to a patron who takes thirds as
  a gift, but only to the first such patron, and a prisoner of rank is not handed up to the captain
  or the king (the team keeps him); no drift without events
  (Pendragon's winter check); and Visby, the Napoleonic marshals, Korea, Vietnam, the Falklands and
  Chechnya had no patronage sources.
- **Jacob's Ford and the Ayyubids, first cut.** The siege of 1179 on a 1 km map and the storm of
  the castle as a battlefield, on Sidon's tables, and the Ayyubids as a medieval army (project doc
  "jacobsford-research"). Still left out: no Ayyubid pay or dinar-dirham rate was found (the Acre
  crossbowman's third of a bezant a day stands in), no strength for Saladin's army or his camp's
  place, no source for how far Baldwin's relief came; the siege before the storm (the outer
  works, the mangonels, the two mines) is not played, nor the timber wall that burned behind the
  breach; the mine's place at the north-east corner rests on secondary sources; Raphael's full
  excavation report (the siege, the bones, the arrowheads) and Mitchell, Nagar and Ellenblum's
  paper were not read in full; the Ayyubid ranks (amir, mamluk, halqa) are not a ladder of their
  own; Kurdish and Persian are new tongues with estimated shares. The storming column goes in as
  four parties a breach wide (8 of 12 in self-play): as one column nine ranks deep it never got
  through. Still left out: units move as rigid blocks, so a deep unit cannot file through a gap
  narrower than its depth (a movement rule to study).
- **Snipe and Italy, first cut.** The El Alamein map of the northern sector (1 km, from 26 October
  1942), the Snipe battlefield (27 October, first light to dark, the 19 six-pounders by company
  sector against the German and Italian armour, 24th Armoured Brigade coming and going), a new
  Egyptian coast climate, and Italy (1940-1943) as a Second World War army: Italian names, the Owens
  WWII table, lire at about 0.96 a day (a private's $1.51 a month in the US Intelligence Bulletin of
  December 1942, at 5.26 cents a lira: our arithmetic), the next draft class as replacements, Italian
  as its tongue (project doc "snipe-research"). Still left out: no grid reference or survey for Kidney,
  Snipe or Woodcock (derived from Wikipedia's distances to Aqqaqir; Wikipedia's own Snipe point is 24
  km off); the guns one by one (only by company sector), the hollow's depth and the ridges; which way
  each Axis attack came and the strength of those the accounts do not number (ours); whether the
  armies moved their clocks back to GMT+2 at midnight on 26/27 October (the field keeps GMT+3,
  which the sources' times fit); the friendly fire of 47th RTR and the 11th RHA's Priests, the
  British artillery (its observer lost at 04:00), Toms's jeep run and the ammunition crisis (the
  rules' 40 rounds a gun, never refilled here); the Italian names and ranks are our reading, its ages
  take the British 18 to 41, its pay steps the American, its war supplement and any prices were not
  found; the M13s, M14s and Semoventi play as light armour and the Panzers as heavy, all with the
  tank kind's one gun; the camelthorn is not drawn (the rules' scrub keeps tanks out). No desert or
  desert tank-crew wound table: Chute's 1942 Eighth Army report on tank casualties (every casualty of
  one regiment by crew position, injury and cause; about 30% flash burns; 15-25% hit after bailing
  out) lies in an archive not reached. Knocked-out crews now roll on Wright's NW Europe 1944-45
  table (35% burnt inside vehicles, near Chute's 30%), so the desert is played as Normandy; men
  hit after bailing out are not counted. With it the commander's Snipe moves (24 seeds: British
  win 18 of 24 against 13 of 24 before, British losses about 18% against 30%; the Axis side is
  gone in 9 of 12 runs against 4): a struck crewman is now down more often (70% against 58%) and
  killed less often (5% against 7%). A lead for the self-play review, not tuned here.
  In self-play the battalion does not hold (0 of 3: every British unit gone by about 10:30, 40% of
  its men down to the Axis 14%; in fact 72 of under 300 hit and some 37 tanks and SP guns burnt
  out): the first use of anti-tank guns on a battlefield, a lead for the self-play review, not
  tuned here.
- **The tank-crew table, two follow-ups for later.** (1) *Korea.* Only the Second World War's
  tables carry `crew_table` today; the Korean tables (owens-korea, korea-1950-53-hospitalized) could point at
  tank-crews-nwe-1944-45 too, since the tanks and the armour-piercing shot were of the same
  generation (Shermans, Centurions and T-34/85s), but no Korean tank-crew source has been found and
  it would be a stretch, so it waits for one or for a decision to accept the stretch. (2) *Crews hit
  after bailing out.* The rest of a knocked-out crew bail out unhurt and the rules never take them
  on afterwards; Chute puts 15-25% of crews hit after bailing out, and Wright's Operation
  Veritable report (RAMC/1783/2) found 40% of 80 tank-crew casualties hit outside the tank, over
  a third of them out to brew up. Wright 1946 Table 52 has the regions for men outside (S.A.
  outside 5 / 11 / 14 / 17, multiple 10; H.E. outside 18 / 11 / 21 / 31, multiple 27) and for the
  partly exposed (head out of the hatch; S.A. 15 / 2 / 6 / 1). A rule would strike the bailed-out
  men on the battle table as small-arms or shellfire on the open ground round the wreck, and the
  partly exposed commander on the head line. Figures in project doc claude/tank-wounds-research.
- **Beaumont-Hamel and the Newfoundland Regiment, first cut.** The Somme map from Doullens to
  Bapaume (1 km, from 30 June 1916), the battlefield on the ground of the Newfoundland Park (the
  87th Brigade at 07:30, the Newfoundlanders at 09:15, the Essex at 09:55), and Newfoundland as a
  First World War army (outport names, $1.00 a day, a draft from home, ages 19 to 35, VAD nurses;
  a Logger origin for every army) (project doc "beaumont-research"). Still left out: RIR 119's
  companies and machine guns opposite the park, their places and count (none found: ours); the
  British battalions' strengths but the Inniskillings' and the Newfoundlanders'; St John's Road,
  the Danger Tree and the Mary Redan have no coordinates, and the lines are drawn to the sources'
  distances, not from a trench map; spot heights (the elevation services were blocked); whether
  RIR 119 had the Stahlhelm on 1 July; a German private's pay in 1916 (the game's 50 pfennigs stays
  an estimate); RIR 119 is the generic German army, not a Württemberg one (Swabian names, all
  German-speaking, hardened by twenty months in the line); the Hawthorn Ridge mine and the 86th
  Brigade (a second board) are not played; no wound locations for this sector were found (the
  First World War table stands, and no field weights machine-gun fire above the 1916 average of
  39% bullet); the Newfoundland ranks take the British pay steps; an Irish share of its tongues
  and the number of its nurses were not found. The Newfoundland Day is his $1.00, though his pay
  was about four times a British private's: the purse counts every army's Days alike, so his British-priced kit
  (the SMLE, the Mills bomb, the Brodie) shows at a shilling to his dollar, about four times too dear.
  In self-play the Germans hold but the British lose about 14% (in fact over half, the
  Newfoundlanders 88%): the first wave, gone to ground in no man's land, draws the German fire as
  the nearest target and screens the waves behind it (no unit shoots through another, even one
  lying down), so the Newfoundlanders cross almost untouched. A lead for the self-play review, not
  tuned here. No man's land plays as open ground (a slope hex would hide the forward slope). Done
  with it: a battlefield file can place supply dumps (`dumps`), and RIR 119's dugouts hold its
  ammunition.
- **Crécy, first cut.** The campaign map from the Somme to Crécy (1 km, from the crossing at
  Blanchetaque on 24 August 1346) and the battlefield on the traditional site (Cassini's, 1757)
  with Preston's steep bank along the east side of the Vallée des Clercs (project doc
  "crecy-research"). Only the battlefield's units wear 1346 kit (the coat of plates and mail,
  padded aketons, Genoese crossbows without pavises); the team builder's England and France are
  still c.1415. Still left out: the 1346 pay is not in the purse. The Calais muster roll (Todd,
  after the 1346 roll) has an earl at 6s 8d a day, a banneret 4s, a knight 2s, an esquire 12d, a
  mounted archer or hobelar 6d, a foot archer 3d and a Welsh spearman 2d; no French daily gages
  under Philip VI, no Genoese pay per man, and no sterling-tournois rate for 1346 were found. The
  battle: the bank plays as an earth bank (the rules have no edge that horses cannot cross, so it
  slows the French rather than stopping their horse); which way the French came into the valley is
  our reading of Preston, whose chapter was not read; the terraces on the English slope are from
  an unsourced guide; the English guns (about 100 ribalds under the carts, by Sumption) are not
  on the field; the Genoese are 6,000 by Villani and Sumption, against Schnerb's doubt of about
  2,000; the battle is cut at 21:00, where Knighton has the charges go on to midnight; no
  capture rule keeps prisoners near none while the Oriflamme was up; the fight on 27 August in
  the fog, against the late levies of Rouen and Beauvais, is not played; Livingston's site (2015),
  about 5 km south by Domvast, is a place on the map but not a battlefield; Wadicourt, the
  windmill and the ford have only approximate coordinates, and the 1346 coast, forest edge and
  roads are drawn by hand.
- **Dornach, the Swiss and the Landsknechte, first cut.** The medieval era runs to c.1500 for
  the Swabian War: the Dornach campaign map and battlefield, the ossuary crania as a bone-evidence
  table (Cooper 2010: 417 skull wounds by kind and side, the region of each our tally from her
  catalogue), a Dornach gameplay table (Towton's body, the skulls' left and right), and the Swiss
  Confederates and the Swabian League's Landsknechte as armies (project docs "dornach-research",
  "dornach-wounds-research"). Still left out: no Swiss pay for 1499 (papal pay of 1485 stands in;
  the Swiss and Rhenish gulden taken as equal), no prices for pikes, halberds, handguns or armour,
  St. Gallen prices for the rest, no ransom sums, no name counts (the names are our reading), no
  Landsknecht ages; the halberd and the handgun are their own weapons, with design-estimate figures (no wound count separates them); the ranks
  are the medieval ladder, not Hauptmann, Venner and Rottmeister. The battle: the imperial army's
  strength is 10,000 to 16,000 by source and its split among its parts is ours, the Ramstel and
  Blood Hill are not located, when the Welsche Garde and the Bernese main body came in is our
  reading, and the field does not play the camp's surprise or the rout over the Birs (in
  self-play the Swiss lose more men).
- **Portugal and Castile, first cut.** Two medieval armies for the Aljubarrota campaign
  (project docs "iberia1385-research", "aljubarrota-research"), its 1 km map and its battlefield,
  and the São Jorge ossuary as a bone-evidence table. Still left out: no Portuguese soldier's pay
  for 1383-85 was found (a blacksmith's day of 1380 stands in, and Portuguese prices are turned
  into 1380 money by the silver mark, the libra having lost two-thirds of its silver in 1384-85);
  Castile's day is a crossbowman's of 1338; no food, lodging, mule, sword or mail-coat prices for
  either kingdom in 1370-1400; Portugal's service ages are borrowed from 1468; no Castilian women
  recorded; the replacements' waits are guesses; no Galician, Catalan or Gascon tongue
  (Portuguese and French stand in); the ranks are the medieval ladder, not the Constable's,
  anadel's or almocadén's. The battle: Jardoeira, the first position and Chão da Feira have no
  coordinates; which valley is the Vale da Mata, which way the ginetes went and the Castilian
  wings' sides are our reading; the 52 cuts and stab wounds in the ossuary are not located by
  bone in what was published (its table is the 58 leg fractures only), and the paper's table of
  bone by side was not seen; the field plays the attack and not the rout and pursuit, where
  most of the Castilians died.
- **Tongues by place, first cut.** A map place can list its people's tongues (main first) and
  the map keeps a default (one or a list); the nearest place within `place_km` decides.
  Places set so far (project doc "tongues-research"): Serbia 1915 (38 towns), Calais and Guînes
  (English, Flemish, French), Olivenza and Elvas (Portuguese), Balaklava (Greek) and the Tatar
  villages by Sevastopol, Sidon's Franks, Visby's Low German, Grozny (Russian and Chechen), Tan Canh
  and Khe Sanh village (Vietnamese), Pashto in the Pech and Kamdesh valleys, Picard round Mons and
  Walloon at Binche, Chinese at Gia Hoi, and the Lakota, Cheyenne and Arapaho with the Plains sign
  language at Fort Phil Kearny. The map defaults: Picard and French at Crécy, Agincourt (its
  Norman towns French, standing in for Norman), Beaumont-Hamel and Mons, Portuguese at
  Aljubarrota, German at Dornach, Arabic at Jacob's Ford and Snipe (the coast's Bedouin), and
  Albanian on the Serbia map where no town names its own. Still left out: the Crow (towards the Bighorn, off the map), the
  Mohawk (the Grand River, off the Lundy's Lane map), German among the Niagara Mennonites (no source
  it was still spoken), Gujari in Kamdesh's herders' hamlets (none named on the map), Norman in the Caux and on the
  Seine (French stands in); the Picard and Walloon line at Binche is our reading,
  and Gia Hoi's Chinese in 1968 has no source for its size; Grozny's districts and Visby's German share are not sourced, nor Vietnamese in
  the highland district towns (inference); the Kosovo and Macedonian shares are from before the
  killings and flight of 1912-13, which made the towns more Serbian and Slavic by 1915 by an
  unknown amount; one tongue list a place, no shares within it.
- **Tongues, first cut.** Own tongue, others by army, bands, related tongues, talk caps, words
  across tongues, passing, phrase books, capture and escape, learning by use, lessons and living
  among speakers. Still left out: the shares of who spoke what are estimates throughout (no muster
  counts by tongue were found); the Thirty Years' War's camp German is inferred, not sourced, and
  the King's German Legion's language of command, Crimean interpreters, Peninsula Spanish among the
  British rank and file and interpreters' pay before 1990 were not found; a team hires one
  interpreter at a time, for a season, at an estimated wage before 1990 (Iraqi rates from $600 a
  month in 2005 set the modern one), with no Python mirror of the hire; he forages and talks for a
  force on the travel map, but the field map does not use him; dialects (Dari against Waziri, Flemish against French) are not told apart; the field map's
  orders do not yet check a shared tongue between a leader and a mixed unit; and reading a foreign
  hand is left to Letters and the GM.
- **Period money, first cut.** Every page shows money in the man's army's coin first, then Days;
  the rule book's money chapter gives the rules, and each era's Day, pay by rank and price list
  are in its period book (or the Rules' Other periods); 13 more
  coins have a Day (project doc "coin-days-research"). Still left out: five coins have no Day and
  their prices stand in coin alone (buffalo robes, North Korean won, North Vietnamese đồng, the 1982
  Argentine peso, AMG lire); several Days are stand-ins (the French livre of 1434 for 1415, a
  Swedish labourer's öre for Gotland, the 1850s franc for the Napoleonic, the WWI poilu's 5 sous
  unconfirmed, a Chinese Volunteer's pocket money below an officer's, the 1995 rouble as a ceiling);
  the Confederate dollar keeps its 1861 Day though it was worth a cent a day in gold by 1865; job
  pay is worked from Days, not each job's sourced wage; and Iraqi militia pay ($300 a month, Sons of
  Iraq 2008) is not a second Day.
- **Water, heights and pursuit, first cut.** Swimming and drowning, cold water, fords, climbing,
  falls and chases in the roller; fords on the travel map. Still left out: no era has a sound
  count of who could swim (the shares are estimates); drowning counts for the Rapido, Omaha, the
  Ebro and the Berezina, fording limits from the modern field manuals, swimming in armour, ladder
  climbing under fire and cavalry fall rates were not found; each travel-map ford now has its own depth and
  current (fixed by its place within its water's span, which are estimates, as are the horses'
  drowning chances; the Kabul River's 46 men and 13 horses is the one anchor), and its water is as
  cold as the week's air (no river temperatures were found); baggage wagons are stopped by a ford deeper than 2 ft 4 in on
  maps before 1914 (later the wagons type stands for tanks and lorries, which have no fording depth
  of their own yet), a map may set a ford's own depth and current but none does yet (no sourced
  depths for the fords on the maps), and only a mounted force's horses can drown; a fall's death is a critical head wound for the GM to rule on; and the pursuit on the
  field map (units.yaml aftermath.pursuit) takes its killed and prisoners from the units' men,
  but its shares are the research's ranges, not counts, the Python self-play does not apply it,
  and no named man runs his own chase from it.
- **Prisoners, first cut.** Capture, captivity by era and situation, release, escape, death,
  ransom, parole and service. Still left out: the release chances, escape modifiers and capture
  bands are calibrations, not figures (the death hazards are worked from the sourced totals); the
  1743, 1759 and 1780 cartels' tariffs were not found, nor Napoleonic parole-breakers' numbers,
  WWI deaths in Russian hands or the Plains nations' adoption of captives (deliberately left
  unnumbered); the cartels' exchange values are shown but not traded between armies (a release roll stands for
  them); the team now keeps captives of its own (keep, escape, ransom, exchange one for one, parole,
  release and questioning), and the field map's pursuit offers its prisoners to the team when the
  team's side chased (taking any other is the GM's word); the escape and keep figures are estimates, and the questioning results
  are design choices; and a man's captivity does not touch the travel map.
- **Strain, first cut.** Strain and Toll, Nerve checks, results by era name, treatment, rotation
  and homecoming, lasting-effect notes. Still left out: the calibration rests on Appel and Glass
  and Jones (Appel and Beebe 1946 and Swank and Marchand 1946 were not read in the original); no
  figures before 1850 (the medieval, Thirty Years' War and Crimean rates are the same rules, not
  data); cohesion, a trusted leader, a replacement and being on the move change a combat day's
  Strain (the research's quarter and half), and a leader killed now strikes each of his men (twice
  over for a trusted one: a design estimate), and "trusted" is a Command of 60, not a record of how he led; the field map's units have
  no Strain (their morale is their own), and its heroes take only the fight's when they come back
  to the roller; treatment away from the force is counted off on the travel map, but the roller and field map do not yet know he is away; and the Plains nations' homecoming is
  deliberately abstract.
- **Loads, first cut.** Load orders by era, bands by body weight and Strength, march pace and
  fatigue, blisters, Dodge and the run, dropped and lost packs. What a man buys now weighs
  (data/weights.yaml: sourced weights where found, the rest by name pattern and category
  estimates), and so does his coin; pack animals and carts bought from the price list carry kit off
  him, wheels slow the force off the road and in mud, and fodder or fuel is paid nightly where the
  army does not feed it. Still left out: kit he started with weighs only as his era's orders, not
  item by item; sourced transport prices are now on the price lists where found (a medieval cart and ox, Spanish
  mules for the Crimea, Union and Confederate mules, a horse at Bent's Fort, a Ford ambulance, a
  Japanese army remount, the Marines' Korean packhorse), but no wagon is priced in any era, nor any
  donkey or camel, nor anything for the Thirty Years' War, the Latin East or the Baltic (the US
  Quartermaster's price lists of 1861-76 and 1920 are the best leads);
  an animal that goes short of fodder is only logged; a force's load is its average man's, with no armour for its rank and file; the band steps,
  blister rule and the hardening of feet are design choices; the Plains nations' loads and most
  medieval and 17th-century body weights are estimates; the field map's units do not carry loads; and the terrain's extra
  cost to a loaded man (Pandolf's terrain factors) is left to the map's existing going.
- **Ageing, first cut.** Decline, maturity, Wear and the Worn Out check. Still left out: the
  decline dice are design choices scaled to the physiology (no game-scale figures exist); the best
  sources for British invaliding by age (Tulloch's tables, 1838-53; Nielsen's Chelsea
  applicants) and for breakdown by age in WWII (Stouffer vol. II; Beebe and Appel) were not read;
  enlistment ages by army now bound a new man's age, with boys under age and older recruits
  (found out at 10% a season: an estimate, as are the shares but the Union's tenth under 18 and
  Britain's WWI boys), and older recruits take twice the Wear (the Civil War's disease odds, not
  a measure of wear itself); the Thirty Years' War's limits are borrowed, the Plains nations have
  none, and the Python self-play does not send a boy home; Presence rises with promotion by a
  design estimate (no source); followers and men without a sheet do not age; age does not count in a
  fight beyond the characteristics it has changed.
- **Experience, first cut.** Skills used well are ticked (job checks, hits, parries and
  dodges, first aid, foraging, nursing, Stealth and Watch at a surprise) and roll to rise at
  End of season; days served add a career term (`docs/team.md`, *Experience*). Still left out:
  - the field map's battles tick a hero's weapon skill for his hits, but not his parries or the
    first aid he gives;
  - characteristics change in play only by ageing, wounds and the Presence a promotion adds: no
    training raises Strength or Endurance;
- **Training, first cut.** Masters for hire, teammates and drill in camp tick a skill. Still left
  out: the masters' fees are estimates apart from riding lessons (London, 1879), and a master's
  skill is always 60; drill ticks only the skill of the weapon a man
  carries in the roller, and only for named men; courses (data/training.yaml `courses`) are a
  set of examples with estimated gains and fees, the man is not missing from the team while away,
  and an apprenticeship is a year of its seven.
- **Austria-Hungary and Bulgaria in the First World War, first cut.** Both on the team builder,
  as Russia and Serbia are (project doc "central-armies-research"). Still left out: no wound table
  of their own (none by region or cause was found for either); rank pay for neither (Austria-
  Hungary's Day is a private's 36 Heller from one secondary source, Bulgaria's the poilu's, an
  estimate); prices only for Vienna's bread, meat, wine and beer in 1914, none for Bulgaria; the
  wartime Landsturm ages (the 50-55 often given is the war-labour law's) and the 1912 Wehrgesetz's
  terms unconfirmed; the Bulgarian army's tongues (Bulgarian, Turkish; Pomaks and Macedonians as
  Bulgarian) and its name for shell shock are estimates; Bulgarians in Entente hands have no
  death rate; an Austro-Hungarian's first name, surname and tongue are rolled apart, so a Polish name may come with a Hungarian tongue (no nationality is rolled first); and the Ottoman army is not an army here.
- **Russia and Serbia in the First World War, first cut.** Both armies are on the team builder
  (and so the roller, travel and field pages): names, careers, women, money, pay, prices,
  prisoners, tongues, enlistment ages and replacements (project doc "eastern-armies-research").
  Still left out: both fight on the shared WWI wound table (a Petrograd hospital series and a 1915
  Kiev Red Cross report count only survivors, and nothing was found for Serbia); no Serbian pay at
  any rank (the Day is the French poilu's, the dinar at par with the franc), and the Russian
  corporal's pay is an estimate; Russian stoppages (kit was issued free) are not modelled, so the
  era's kept share applies; prices are a handful for Russia (bread, meat, shoes, a suit, an army
  horse) and none for Serbia, and every era row is offered to both, as to every army; the
  prisoner hazards are worked from totals that conflict (Russians 8% or 20%) or lack a count of
  those taken (Austro-Hungarians in Serbian hands); the Russian army's tongues are the 1897
  census's (no muster counts); Serbia's boys of 1915 and old men of the third ban use the era's
  under- and over-age shares, not their own; the Russian and Serbian names for shell shock are not
  shown (the era's are British); and no Russian campaign map or battlefield.
- **Women under arms, first cut.** Women serve as cantinières with the French in the Crimea, in the
  Civil War (disguised in the ranks, openly as nurses and vivandières), the Soviet Union of
  1941-45, Vietnam (the ARVN, the North and the Viet Cong) and the later wars (the US, Britain and
  Russia); and now in the earlier eras and other roles: townswomen at medieval sieges, the Thirty
  Years' War's camp women, French vivandières, British soldiers' wives and the Continental Army's
  women (Margaret Corbin at the guns, Deborah Sampson in the line), nurses (Crimea, Civil War, both
  world wars, Korea, Vietnam), auxiliaries (WAAC and QMAAC, ATS and WAC), the Female Engagement
  Teams, and the Lakota and Cheyenne women who fought. A career may have its own share. Still left
  out: no women nurses for the Confederacy or Russia at Sevastopol (not
  in the research); the career shares of 100% are design choices (men nursed and sutled too); nurses and auxiliaries draw their army's recorded rates (project doc "prices-nurses-research"),
  but Nightingale's nurses' pay rests on an uncited figure and is not used (they draw a private's),
  the Commonwealth's WWII nurses take the American rate, and the Russian Sisters of Mercy (120 at
  Sevastopol, 17 dead) are not yet a career; their term events are written from the research, not
  rolled from records; and the Viet Cong's and the North's women have no reliable share, so they
  are chosen, never rolled.

- **Henry V's small fights are lost by the English** (play test 7, project doc "solo-playtest-7"):
  10 of 14 in the war, and 11 of 12 in a test of four fights even at 1 to 1 on the roller. A
  traced escort fight: the English took 62 wounds to the French 23, and only the French
  men-at-arms in melee were hit. Not yet known why: the longbow against plate, the archers in
  close combat (a longbow is their only weapon), or the followers' attack and defence against a
  comrade's. The French split (a third men-at-arms in plate) and the odds cap (3 to 2 for Henry V)
  are in, but did not change the outcome. Found since: every season's small fight was fought on
  the roller's first wound table (Sidon's mass graves), not its war's, so no longbows, bills or
  muskets: fixed (the handoff carries the war's table; the roller keeps its table between
  visits). With the right weapons the English still lose 11 of 12: the French crossbowmen loose
  about six shots to each English longbow shot (568 to 98 over nine fights), at the same 14% to
  wound. Found: the English archers spent half their turns on first aid (a steady side tends its
  men who are down, and the English went down out of reach, to crossbow fire); now a shooter with
  a target keeps shooting, and the archers shoot about twice as often. The English still lose
  10 of 12: the French spears in close combat (261 strikes, 25% to wound) against the English
  archers in jacks with no close-combat weapon of their own. Since: medieval archers and
  crossbowmen carry a sidearm (a sword) and strike with it next to their man; it is used, but
  their swords are stopped by plate or miss, and the English still lose 10 of 12. What is left
  is the plate itself and the crossbows' volume (about two French crossbowmen to each English
  archer).
  **Corrected (play test 8, project doc "solo-playtest-8"):** those tests ran fight after fight
  with no time between, so each fight's wounds came into the next; by the last fights most of the
  men started wounded. With a fresh team each fight the English win 17 of 27 (18 of 27 before the
  table fix). The exchange is still against them: 0.44 French down to each English man down, the
  worst of the eight wars. The 3 to 2 cap and the French split were chosen against the broken
  test; kept, as the user chose, with this noted. Since: the French split is sourced, two
  men-at-arms to each of the gens de trait (Curry; the 1415 musters of Vendôme and Berry), which
  takes the English to 18 of 27 and the exchange to 0.34. What drives it: English blows mostly
  stop on French plate (longbow and bill each wound about 8% of the time) while French blows
  wound English in jacks and brigandines (crossbow 18%, spear 26%). Next, as the user chose: a
  rate of shot for missile weapons (the roller has none: a crossbow looses every 6-second round,
  as a longbow does) and what English men-at-arms wore (brigandine here, full plate for the
  French).

  **Since (27 November 2026):** with the generic retinue the English won 63 of 108 (four seeded
  teams, each fighting all 27 fights; exchange 0.45, French down per English down), the raid 4 of
  12 and the ambush 1 of 12, both English wins in the sources (Valmont 1416; near Rouen 1418). A
  strike count showed French men-at-arms' spears wounding 27% of the time against about 3% for
  every English close-combat weapon: the rolled retinue had one man-at-arms in twenty. A new
  template, *A retinue indented for France (1415-22)*, has the indentures' 3 archers to 1
  man-at-arms (3 men-at-arms among its followers). With the same four teams it won 80 of 108
  (exchange 0.64), better for every team (22, 17, 20, 21 against 18, 14, 15, 16): the raid 10 of
  12, the sally 7 (was 3), the ford 11 (was 8), the ambush still only 2 of 12. Quarters taken by
  surprise (Ferrifontaine, an English disaster) is won 11 of 12: the surprise is not modelled. The
  lord's retinue stays for the Roses (1 to 9).
  **Since (28 November 2026), as Monstrelet tells them:** quarters' surprise now says the men were
  "all disarmed, fast asleep, and without any guard" (ch. XIX): caught, they lose the first 3
  rounds (ours) and fight out of their armour. Near Rouen the English came on warned, close enough
  to count the French, and "the greater part" fled before the fight (ch. XV): no surprise, and only
  the one ambush that formed up (half the French, ours). Four seeded teams, 6 seeds each (24
  fights): quarters 22 → 16 English wins, English down 10% → 25% (the sources: half); the ambush
  2 → 7, exchange 0.41 → 0.69. Halving the French changed little on the board, as the war's
  max_odds (1.5) already capped them. **Then the ambush (closed, 28 November 2026):** the French
  break once a tenth are down (ours; "the greater part ... turned their backs and fled") and the
  English come on as the attackers ("charged and routed them"). Same teams and seeds: as merged 7
  of 24 won, 28% of the English down; the break alone 11, 27%; the break and the charge 16, 22%
  (exchange 0.58). Shipped both. Left: the source's "very trifling loss"; the English still lose
  about a fifth of those here, in the first rounds of close fighting.

- **A season's small fight brought the team's men as the roller last left them** (play test 8):
  a follower's wounds, blood and state (out of the fight, defend only) stayed with him into the
  next season's fight, three months on. Done: as the user chose, the followers the team builder
  still has come to the next season's fight healed, rested and on their feet. A named man's
  wounds still heal only through the camp, as before.

- **Rate of shot, first cut** (docs/combat.md, *Reach and range*): muskets, rifles, matchlocks,
  pistols and crossbows reload on the battle map by their shots a minute; while reloading a man
  strikes the man next to him with his sidearm or his weapon's close weapon. Still left: the
  crossbow's three a minute rests on popular sources (h2g2 after Payne-Gallwey, History Hit);
  the wheellock and flintlock pistols' rates are ours; a revolver's cylinder: since, six shots
  then 90 seconds (15 rounds) to reload (the percussion revolvers of the ACW and Crimea); and the field map's units keep their own
  battle rates (units.yaml missile.rate, design estimates below the roller's sourced maxima; kept
  apart, as the user chose, and noted in docs/units.md). Since: the launchers
  reload (RPG 5 a minute, bazooka 6, recoilless rifle 5, ATGM 2; the ATGM's flight time is not
  modelled: under a second across the battle map). Minimum ranges: the RPG 3 hexes (5 m to
  arm) and the ATGM 33 (the TOW's 65 m). Since: the bazooka 2 (the 3.5-inch rocket M28A2 arms at
  10 ft, Army ammunition data sheets 1981; the rest of its family ours) and the recoilless rifle 8
  (none found for its rounds; the Carl Gustaf's HEDP arms at 15-40 m, its 15 m ours as a stand-in).

- **English men-at-arms in full plate** (from the Henry V exchange): the English region's
  men-at-arms wore brigandines and the French full plate, with no source for the difference;
  DeVries (2015, after Blair and Richardson) finds the two sides at Agincourt armoured alike. Now
  full plate for both (and so for the Roses). A paired test (the same team and fight sizes)
  shows it changes little: Henry V 17 of 27 won before, 16 after; Edward's 14 of 24 both; Lancaster's 17 of 27
  both. The English wounds fall mostly on the followers in jacks, not the three named men-at-arms.
  With the rate of shot (#562), paired: Henry V 21 of 27 won (0.45 French down to each English
  man down), 20 of 27 with the plate (0.49); the French crossbows wound 55 times, not 145. What
  drives the exchange now is close combat: French men-at-arms in plate with spears and poleaxes
  (27-30% to wound) against English archers and billmen in jacks (their bills 5%). Not tried:
  stakes or a first volley; checking the longbow's wounding against the period (project doc
  "henry-v-exchange-research").
  Since: the bill's top spike now takes a step off armour against its thrusts, as the
  halberd's (the spike sourced: a bill of c.1471, the Mary Rose bills; the step ours). Paired:
  Henry V's exchange 0.35 to 0.38, the English followers' bill wounds 36 to 48; Edward's side
  0.51 to 0.74; Lancaster's 0.64 to 0.65. The bill's hook is not modelled.

- **Roses foes in brigandines, mixed as a retinue** (play test 9): Edward's foray (Dunstanburgh's
  garrison) and Lancaster's breach (the Bamburgh storming party) had every foe in brigandine
  with a poleaxe, unsourced. Now one man-at-arms in nine in full plate with a poleaxe and the rest
  archers in jacks with longbows and swords (Spencer, TRHS 2025: 1:9 in 1450, 1:8 in 1475; the
  archers all bowmen is ours). A small fight's foes can carry a `sidearm`. Paired: the foray 1 to
  3 of 3 won, the breach 0 to 1; Edward's side 12 to 14 of 24, Lancaster's 18 to 19 of 27.

- **Skill growth the same a year in every era** (play test 6's "skills climb fast on the Western
  Front"): a term in play is now 4 years served in every era (`play_term_years`); the 1-year terms
  from 1914 count only at making a character. Before, a 20th-century man gained +10 a year from his
  terms alone, four times the older eras' rate. The Worn Out check takes a term's 4 years too.

- **Getting away** (play test 9): the `away` end (a side wins once half reach their own edge) was
  never met in script play, since the GM's script fought where it stood. Now a man of that side not
  held in contact makes for his own edge (`fighter.js` `makeAway`). Hellesdon's raid on the manor
  gets the end its aim names ("or get away with the household"); the house is still lost.
  Since (play test 10): a side getting off its own edge won in two or three rounds, unhurt, since
  each side started on its own edge. Now that side starts in the middle with the other 8 hexes
  off, and wins by holding together for the fight's rounds (6 if none): a fighting withdrawal.
  Since (play test 12): Hellesdon's household broke every time under 6 rounds, though the letters
  have it get away with four taken. Its `away` now has its own `rounds`, 3: a midnight scramble
  (ours, as the user chose); paired, it gets away 3 of 3 with 4-5 of 20 down.
