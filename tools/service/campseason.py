"""A season of service's camp events, in a headless browser, served as the site is.

    python3 tools/service/campseason.py

A company of the British in the Peninsula serves a season: each of its war's states draws from its
contact state's camp table (winter quarters out of contact, a siege in contact), and the rows go to
the season's log and journal. On scripted dice: a court-martial tries the team's first man, his
flogging waits on the plea on the season panel, and pleaded and won his back goes on his wound track
at half the lashes; the pay-sergeant waits on the panel, lending closed to a chooser without the
money, and reported another man is tried; the picket's brandy left open takes its default at End of
season; quiet rows give nothing. A medieval war draws its own war's rows. A war whose era has no camp
tables draws none. Needs Python's playwright with
Chromium and a built site. Exits non-zero on any failure.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "campaign"))
from harness import check, main, serve   # noqa: E402

BASE, server = serve()
CLEAR_CHOICES = "() => { S.svcChoices = [] }"
SEEDED = """seed => { let s = Math.max(1, seed % 2147483647);
  realDice.randint = (a, b) => { s = s * 16807 % 2147483647; return a + s % (b - a + 1) } }"""
SCRIPTED = """rolls => { const q = rolls.slice(); realDice.randint = () => (q.length ? q.shift() : 50) }"""
CAMP = """([state, wid]) => { const W = SVC.war(wid), s = W.seasons.find(x => x.state === state), lines = [], named = namedStore();
  const men = S.team.filter(c => svcServes(S.service, c));
  svcCamp(W, s, men, named, lines); return lines }"""


def season_state(pg):
    """What a season keeps: the people's standing, hunger for next season's desertion, detention and
    reduction, a follower's flogged back."""
    pg.evaluate(SEEDED, 11)
    loc = pg.evaluate("""() => { const W = SVC.war('peninsula'), V = S.service, s = W.seasons.find(x => x.state === 'quarters'), men = svcMenNow();
      const hosts = () => { let n = 0; for (let i = 0; i < 200; i++){ const l = []; svcCampDraws(W, 'out', 3, men, namedStore(), l); n += l.filter(x => /almost considered as members of the family|as members of the family/i.test(x) || /Good hosts|good hosts/.test(x)).length; V.locals = V._pin } return n };
      delete V.locals; const start = svcLocals(W); const lines = []; svcSeasonState(W, { locals: -1 }, lines);
      const moved = [start, V.locals, lines[0] || ''];
      V._pin = 'hostile'; V.locals = 'hostile'; const hostile = hosts(); V._pin = 'good'; V.locals = 'good'; const good = hosts(); delete V._pin; delete V.locals;
      return { moved, hostile, good, war: W.locals } }""")
    check(loc["moved"][0] == "good" and loc["moved"][1] == "uneasy" and "uneasy now" in loc["moved"][2],
          f"a season starts from the war's own standing (the Peninsula's good) and an outrage moves it ({loc['moved']})")
    check(loc["hostile"] == 0 and loc["good"] > 0, f"and good hosts come only among good people ({loc['hostile']} hostile, {loc['good']} good)")
    drift = pg.evaluate("""() => { const V = S.service, out = []; V.locals = 'hostile';
      for (let i = 0; i < 3; i++){ const l = []; svcLocalsDrift(V, l); out.push([V.locals, l.length]) } delete V.locals; return out }""")
    check(drift == [["uneasy", 1], ["good", 1], ["good", 0]], f"at each End of season the people come a step back toward the war's start, and stop there ({drift})")
    wx = pg.evaluate("""() => { const W = SVC.war('western_front'), men = svcMenNow(), count = sid => { const s = W.seasons.find(x => x.id === sid); let n = 0;
        for (let i = 0; i < 300; i++){ const l = []; svcCampDraws(W, 'in', 2, men, namedStore(), l, s); n += l.filter(x => x.includes('trench foot in the section')).length } return n };
      return { summer: count('1916-summer'), winter: count('1916-winter'), sf: W.seasons.find(x => x.id === '1916-summer').factors, wf: W.seasons.find(x => x.id === '1916-winter').factors } }""")
    check(wx["summer"] == 0 and wx["winter"] > 0, f"trench foot comes in a cold, wet season, never in summer ({wx})")
    rep = pg.evaluate("""() => { let reps = 0, rows = 0; for (let i = 0; i < 300; i++){ const o = evSeason(TD.events, TD.service.rules.disease, 'medieval', 'out', { men: 20, named: 4, wars: ['roses_edward'], draws: 6 }, svcD100);
        rows += o.length; reps += o.length - new Set(o.map(x => x.row)).size } return { reps, rows } }""")
    check(rep["reps"] == 0 and rep["rows"] > 300, f"a season never draws the same row twice (redraws) ({rep})")
    roses = pg.evaluate("""() => { const t = []; for (let i = 0; i < 300; i++) for (const o of evSeason(TD.events, TD.service.rules.disease, 'medieval', 'out', { men: 20, named: 4, wars: ['roses_edward'], draws: 3 }, svcD100)) t.push(o.row.text); return t.filter(x => x.includes('bullette')).length }""")
    check(roses == 0, f"the king's bullette is Henry V's Normandy, never the Roses ({roses})")
    summer = pg.evaluate("""() => { let n = 0; for (let i = 0; i < 300; i++) n += evSeason(TD.events, TD.service.rules.disease, 'wwii', 'in', { men: 10, named: 4, wars: ['italy_british'], draws: 2, weather: ['warm', 'hot'] }, svcD100).length; return n / 300 }""")
    check(0.6 < summer < 0.9, f"a warm season in contact in Italy: its summer rows and hard tack, redrawing the cold-weather rows ({summer:.2f} events a season of 2 draws)")
    owed = pg.evaluate("""() => { const V = { unpaid: true }, l = []; svcArrears(V, l); const one = [V.unpaid, V.owed, l.length]; svcArrears(V, l); const two = [V.unpaid, V.owed, l.length];
      V.unpaid = false; svcArrears(V, l); return { one, two, paid: [V.unpaid, V.owed, l.length], last: l.at(-1) } }""")
    check(owed["one"] == [True, 1, 0] and owed["two"] == [False, 0, 1] and owed["paid"] == [False, 0, 1], f"pay owed at the end of two seasons comes up at last ({owed})")
    sp = pg.evaluate("""() => { const W = SVC.war('italy_british'), P = SVC.war('peninsula'); return [svcWeather(W.seasons.find(x => x.id === '1944-spring'), W), svcWeather(P.seasons.find(x => x.id === '1814-spring'), P)] }""")
    check(sp == [["warm"], []], f"a war may name its own spring weather: Italy's May battles warm; the Peninsula's spring still neither ({sp})")
    fr = pg.evaluate("""() => { const V = S.service, keep = { war: V.war, locals: V.locals, start: V.localsStart }, P = SVC.war('peninsula'), l = [];
      V.war = 'peninsula'; V.locals = 'good'; delete V.localsStart;
      svcLocalsHere(P, P.seasons.find(x => x.id === '1813-summer'), l); const spain = [V.locals, l.length];
      svcLocalsHere(P, P.seasons.find(x => x.id === '1813-autumn'), l); const france = [V.locals, l.length, svcLocals(P)];
      V.locals = 'hostile'; svcLocalsDrift(V, l); const drift = V.locals;
      svcLocalsHere(P, P.seasons.find(x => x.id === '1813-winter'), l); const still = [V.locals, l.length];
      Object.assign(V, { war: keep.war, locals: keep.locals, localsStart: keep.start }); return { spain, france, drift, still } }""")
    check(fr == {"spain": ["good", 0], "france": ["uneasy", 1, "uneasy"], "drift": "uneasy", "still": ["uneasy", 2]},
          f"across the Bidassoa the people start afresh, uneasy, and time brings them back to that, not to Spain's good ({fr})")
    snow = pg.evaluate("""() => { const n = when => { let k = 0; for (let i = 0; i < 300; i++) for (const o of evSeason(TD.events, TD.service.rules.disease, 'civil_war', 'out', { men: 20, named: 4, wars: ['acw_confederate_east'], draws: 3, weather: ['cold_wet'], when }, svcD100)) if (o.row.text.startsWith('A snowball battle')) k++; return k };
      return { autumn: n('autumn'), winter: n('winter') } }""")
    check(snow["autumn"] == 0 and snow["winter"] > 0, f"the snowball battle comes only in winter, not a cold, wet autumn (if_when) ({snow})")
    siege = pg.evaluate("""() => { let n = 0; for (let i = 0; i < 300; i++) n += evSeason(TD.events, TD.service.rules.disease, 'civil_war', 'in', { men: 10, named: 4, wars: ['acw_union_east'], draws: 2, weather: ['warm'], when: 'summer' }, svcD100).length; return n / 300 }""")
    check(1.0 < siege < 1.5, f"a summer at Petersburg: mortars, sharpshooters, heat and the hog pen, about the Western Front's share of quiet ({siege:.2f} events a season of 2 draws)")
    mend = pg.evaluate("""() => { const up = (war, st) => { const t = new Set(); for (let i = 0; i < 400; i++) for (const o of evSeason(TD.events, TD.service.rules.disease, 'medieval', st, { men: 20, named: 4, wars: [war], draws: 3, standing: 'hostile' }, svcD100)) if (o.row.locals > 0) t.add(o.row.text.split(':')[0]); return [...t].sort() };
      return { edOut: up('roses_edward', 'out'), edNear: up('roses_edward', 'near'), lanNear: up('roses_lancaster', 'near') } }""")
    check(mend["edOut"] == ["The sheriff's replevin comes"] and mend["edNear"] == ["The king's orders are cried"] and mend["lanNear"] == ["Letters from the queen"],
          f"the Roses can win the people back: the sheriff's replevin; Edward's orders of 1461; the queen's letters ({mend})")
    sw = pg.evaluate("""() => [svcWeather({ id: '1916-spring', factors: { filth: 1 } }), svcWeather({ id: '1862-autumn', factors: {} }),
      svcWeather({ id: '1416-summer' }), svcWeather({ id: '1943-autumn', factors: { warm: 1, cold_wet: 1, marsh: 2 } })]""")
    check(sw == [[], ["cold_wet"], ["warm"], ["warm", "cold_wet"]], f"a season naming no weather takes its time of year's: spring neither, autumn cold and wet, summer warm; its own when named ({sw})")
    hun = pg.evaluate("""() => { const W = SVC.war('peninsula'), V = S.service, l = []; delete V.hungry; svcSeasonState(W, { hungry: true }, l);
      return { days: V.hungry, line: l[0], pct5: svcHungryPct(5, 2), pct5none: svcHungryPct(5, 0) } }""")
    check(hun["days"] == 2 and hun["pct5none"] == 5 and 5.5 < hun["pct5"] < 7.5, f"two days short of food raise next season's 5% desertion a little ({hun})")
    sent = pg.evaluate("""() => { const V = S.service, men = svcMenNow(), c = men[0], lines = [];
      const lad = rkLadder(); c.rank = lad[Math.min(2, lad.length - 1)].id; const was = rkIndex(c.rank);
      svcSentence(c, { text: "three months' detention", away: 1 }, lines);
      svcSentence(c, { text: "reduced in rank", reduce: true }, lines);
      const out = !svcServes(V, c), tag = (renderService(), document.querySelector('#service').innerHTML.includes('In detention')), now = rkIndex(c.rank);
      return { lines, out, tag, was, now, left: V.detained[c.pid] } }""")
    check(sent["out"] and sent["tag"] and sent["left"] == 2 and sent["now"] == sent["was"] - 1 and any("detention" in x for x in sent["lines"]),
          f"detention keeps him out of the next season, shown on the panel, and reduction drops him a rank ({sent})")
    red = pg.evaluate("""() => { const c = S.team[1] || S.team[0], lad = rkLadder(); c.rank = lad[Math.min(2, lad.length - 1)].id; const was = rkIndex(c.rank);
      const all = namedStore(); let n = namedOf(all, c);
      if (!n){ all['t-' + c.pid] = { name: c.name, pid: c.pid }; n = all['t-' + c.pid] }
      n.reduce = 1; localStorage.setItem(NAMED_STORE, JSON.stringify(all));
      const did = pullReductions(), again = pullReductions();
      return { did, again, was, now: rkIndex(c.rank), left: namedOf(namedStore(), c)?.reduce ?? null, msg: S.msg } }""")
    check(red["did"] and not red["again"] and red["now"] == red["was"] - 1 and red["left"] is None and "court on the travel map" in red["msg"],
          f"a reduction from the travel map lowers his rank here, once ({red})")
    pg.click("#btn-season")
    back = pg.evaluate("() => { const c = svcMenNow()[0] || S.team[0]; return [S.service.detained[S.team[0].pid] || 0, svcServes(S.service, S.team[0])] }")
    check(back == [1, False], f"after this End of season he is still away for the next ({back})")
    fol = pg.evaluate("""() => { if (!S.crew.length) S.crew.push({ name: 'Follower Test', svcHealth: null }); const men = svcMenNow(), f = S.crew[0], lines = [];
      const had = (f.svcHealth?.cases || []).filter(c => c.flogged).length;
      svcTrial('horse_musket', { who: null, k: men.length, offence: 'theft', flogged: true, sentenced: 100, given: 60, case: { d: 'wound', step: 2, flogged: true } }, men, lines, { accused: null, follower: svcFollowerTried({ who: null, k: men.length }, men), plea: false });
      return { lines, cases: (f.svcHealth?.cases || []).filter(c => c.flogged).length - had, name: f.name } }""")
    check(fol["cases"] == 1 and any(fol["name"] in x for x in fol["lines"]), f"a follower flogged carries his back on his own record, by name ({fol})")


def other_eras(pg):
    """The medieval and Civil War seasons: each war its own rows; the Civil War's courts punish, never flog."""
    pg.evaluate(SEEDED, 7)   # dice again, after the scripted ones
    med = pg.evaluate("""() => { const tagged = w => TD.events.eras.medieval.camp.out.rows.filter(r => (r.wars || []).some(x => x.startsWith(w))).map(r => r.text.replace(/[.]$/, ''));
      const seen = wid => { const W = SVC.war(wid), s = W.seasons.find(x => W.states[x.state].contact === 'out'), all = [];
        for (let i = 0; i < 150; i++){ const lines = []; svcCamp(W, s, S.team.slice(0, 2), namedStore(), lines); all.push(...lines) } return all.join(' | ') };
      const hv = seen('henry_v'), ro = seen('roses_edward');
      return { hvOwn: tagged('henry_v').some(t => hv.includes(t)), hvRoses: tagged('roses').some(t => hv.includes(t)),
               roOwn: tagged('roses').some(t => ro.includes(t)), roHenry: tagged('henry_v').some(t => ro.includes(t)), sample: hv.slice(0, 120) } }""")
    check(med["hvOwn"] and not med["hvRoses"] and med["roOwn"] and not med["roHenry"],
          f"medieval seasons draw their own war's rows: Normandy's in Henry V's garrisons, the Pastons' England in the Roses ({med})")
    pg.evaluate(CLEAR_CHOICES)
    acw = pg.evaluate("""() => { const rows = TD.events.eras.civil_war.camp.out.rows, tagged = w => rows.filter(r => (r.wars || []).includes(w)).map(r => r.text.replace(/[.]$/, ''));
      const seen = wid => { const W = SVC.war(wid), s = W.seasons.find(x => W.states[x.state].contact === 'out'), all = [];
        for (let i = 0; i < 150; i++){ const lines = []; svcCamp(W, s, S.team.slice(0, 2), namedStore(), lines); all.push(...lines) } return all.join(' | ') };
      const u = seen('acw_union_east'), c = seen('acw_confederate_east');
      const has = (txt, w) => tagged(w).some(t => txt.includes(t));
      return { uOwn: has(u, 'acw_union_east'), uOther: has(u, 'acw_confederate_east'), cOwn: has(c, 'acw_confederate_east'), cOther: has(c, 'acw_union_east'),
               punished: /tried for [^|]*: (bucked and gagged|marched through camp|tied up|knapsack drill|hard labour|a month's pay|the Black List|the guardhouse)/.test(u + c), flogged: /flogged/.test(u + c) } }""")
    check(acw["uOwn"] and not acw["uOther"] and acw["cOwn"] and not acw["cOther"], f"each Civil War army draws its own rows: the sutler for the Union, the barefoot winter for Lee's ({acw})")
    check(acw["punished"] and not acw["flogged"], "its courts give a camp punishment, never a flogging")
    wf = pg.evaluate("""() => { const W = SVC.war('western_front'), s = W.seasons.find(x => x.state === 'trenches'), all = [];
      for (let i = 0; i < 200; i++){ const lines = []; svcCamp(W, s, S.team.slice(0, 2), namedStore(), lines); all.push(...lines) }
      const txt = all.join(' | ');
      return { own: /estaminet|concert party|crown-and-anchor|Blighty/.test(txt), court: /tried for [^|]*: (three months|Field Punishment|a fine|six months|reduced in rank|another punishment)/.test(txt), flogged: /flogged/.test(txt) } }""")
    check(wf["own"] and wf["court"] and not wf["flogged"], f"the Western Front's rest billets draw its rows, and its courts give the war's punishments ({wf})")
    pun = pg.evaluate("""() => { const W = SVC.war('acw_union_east'), men = svcMenNow(), c = men[0], lines = [];
      svcTrial('civil_war', { who: 0, offence: 'disobedience', flogged: false, punishment: { text: 'bucked and gagged', stress: 'punished' } }, men, lines, { accused: c, plea: true });
      return { lines, more: (((readXp()[c.pid] || {}).stressLog || [])[0] || {}).source === 'punished' ? 1 : 0, open: (S.svcChoices || []).length } }""")
    check(any("tried for disobedience: bucked and gagged" in x for x in pun["lines"]) and pun["more"] == 1 and pun["open"] == 0,
          f"bucked and gagged: the Strain of it for him, and no plea, as no flogging ({pun})")


def run(pw):
    br = pw.chromium.launch()
    pg = br.new_page(viewport={"width": 1300, "height": 1000})
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("dialog", lambda d: d.accept())
    pg.goto(BASE + "team.html")
    pg.evaluate("() => localStorage.clear()")
    pg.reload()
    pg.select_option("#sel-era", "horse_musket")
    pg.select_option("#sel-region", "british_pen")
    pg.select_option("#sel-template", "company")
    pg.click("#btn-roll")
    pg.wait_for_selector("#h-service")

    states = pg.evaluate("() => Object.fromEntries(Object.entries(SVC.war('peninsula').states).map(([k, v]) => [k, v.contact]))")
    check(states == {"quarters": "out", "campaign": "near", "march": "near", "siege": "in"},
          f"the Peninsula's states draw from quarters out of contact, campaign and march near, a siege in contact ({states})")

    q = pg.evaluate("() => SVC.war('peninsula').seasons.findIndex(s => s.state === 'quarters')")
    pg.select_option("#sv-season", str(q))
    pg.evaluate(SEEDED, 6)
    pg.click("#btn-serve")
    log = pg.inner_text("#service")
    journal = pg.evaluate("() => S.service.journal.at(-1).lines.join(' | ')")
    check("In camp, out of contact:" in log and "In camp, out of contact:" in journal,
          f"a season in quarters: its camp events in the season's log and its journal ({journal[journal.find('In camp'):][:160]!r})")

    first = pg.evaluate("() => S.team.filter(c => svcServes(S.service, c))[0].name")
    pg.evaluate(CLEAR_CHOICES)
    pg.evaluate(SCRIPTED, [5, 1, 1, 1, 1, 1, 1, 1, 1, 100, 1, 100, 100])
    lines = pg.evaluate(CAMP, ["quarters", "peninsula"])
    text = " | ".join(lines)
    check(f"{first}, tried for absence: sentenced to 100 lashes." in text and "must choose: Plead for him with the colonel" in text,
          f"a court-martial tries the team's first man; his flogging waits on the plea ({text[:240]!r})")
    check(sum(1 for x in lines if x.startswith("In camp")) == 1, "the quiet rows give nothing")
    pg.evaluate("() => render()")
    panel = pg.inner_text("#service")
    check("Choices in camp" in panel and "Plead for him" in panel and "Let it stand (default)" in panel,
          "the plea waits on the season panel, a button an option")
    talker = pg.evaluate("""() => { const men = svcMenNow(); men[0].skills.persuade = 95;   // the accused, the best talker of all: he may not plead for himself
      const chooser = svcChooser(men), c = men.find((m, k) => k > 0 && m !== chooser); c.skills.persuade = 70; for (const m of men) if (m !== men[0] && m !== c) m.skills.persuade = 10; return c.name }""")
    pg.evaluate(SCRIPTED, [1, 1])
    pg.click("button[data-svchoice='0'][data-opt='plead']")
    log = pg.evaluate("() => S.svclog.join(' | ')")
    check(f"plead for him; {talker} speaks for him (Persuade 50," in log, f"the best talker but the accused speaks for him, at Persuade 70 less 20 ({log[-200:]!r})")
    check("plead for him" in log and "The colonel remits half the lashes." in log and f"{first}, tried for absence: flogged, 50 of 100 lashes" in log,
          f"pleaded and won: half the lashes ({log[-260:]!r})")
    case = pg.evaluate("() => (S.team.filter(c => svcServes(S.service, c))[0].svcHealth?.cases || []).find(x => x.flogged) || null")
    check(case is not None and case["step"] == pg.evaluate("() => TD.service.rules.disease.steps.indexOf('serious')"),
          f"then his back goes on his wound track, serious at 50 lashes ({case})")
    check(pg.evaluate("() => S.service.journal.at(-1).lines.some(l => l.includes('remits half'))"), "the answer goes into the journal")

    pg.evaluate(SCRIPTED, [89, 100, 100])
    lines = pg.evaluate(CAMP, ["quarters", "peninsula"])
    pg.evaluate("() => render()")
    lend = pg.locator("button[data-svchoice='0'][data-opt='lend']")
    check(any("must choose: Lend him the money, report him, or look away?" in x for x in lines) and lend.is_disabled()
          and "it costs 620 Days" in (lend.get_attribute("title") or ""),
          f"the pay-sergeant waits on the panel; lending is closed to a chooser without 620 Days ({lend.get_attribute('title')})")
    pg.evaluate(SCRIPTED, [1, 1, 1, 1, 1, 1, 1, 1, 100, 1])
    pg.click("button[data-svchoice='0'][data-opt='report']")
    log = pg.evaluate("() => S.svclog.join(' | ')")
    check(": report him. He is tried; the company knows who spoke." in log and "a man of the company, tried for absence: flogged, 100 of 100 lashes" in log,
          f"reported: another man of the company tried and flogged at once ({log[-220:]!r})")

    pg.evaluate(SCRIPTED, [20, 100])
    lines = pg.evaluate(CAMP, ["siege", "peninsula"])
    check(any(x.startswith("In camp, in contact: The enemy's picket will sell brandy") for x in lines) and pg.evaluate("() => S.svcChoices.length") == 1,
          f"at a siege, in contact: the picket's brandy waits ({lines[:2]})")
    pg.click("#btn-season")
    done = pg.evaluate("() => [S.svcChoices.length, S.service.journal.at(-1).lines.join(' | ')]")
    check(done[0] == 0 and ": send them off. You send them back across the stream." in done[1],
          f"End of season takes the default of a choice left open ({done[1][-160:]!r})")

    pay = pg.evaluate("""() => { const W = SVC.war('peninsula'), s = W.seasons.find(x => x.state === 'quarters'), men = svcMenNow(), got = {};
      for (const owed of [false, true]){ S.service.unpaid = owed; const lines = [];
        const was = realDice.randint; realDice.randint = (() => { const q = [22, 100, 100]; return () => (q.length ? q.shift() : 50) })();
        svcCamp(W, s, men, namedStore(), lines); realDice.randint = was; got[owed] = [lines.join(' | '), S.service.unpaid] }
      return got }""")
    check("Pay comes up at last" not in pay["false"][0] and pay["false"][1] is False,
          f"pay does not come up 'at last' to men who were paid ({pay['false'][0][:80]!r})")
    check("Pay comes up at last" in pay["true"][0] and pay["true"][1] is False, f"owed, it comes, and they are paid ({pay['true'][0][:80]!r})")

    rolls = pg.evaluate("""() => { const o = TD.events.eras.horse_musket.choices.paysergeant.options.find(x => x.id === 'lend');
      return [evResolve(o, null, () => 1).effects, evResolve(o, null, () => 100).effects] }""")
    check(rolls[0][1].get("money") == 620 and rolls[0][2].get("court_martial") == "chooser" and rolls[1][1].get("text") == "He never pays it back.",
          f"an option's rolls give their yes and no effects: repaid and found out on low rolls, never repaid on a high one ({rolls})")

    sack = pg.evaluate("""() => { S.svcChoices = []; const W = SVC.war('peninsula'), men = svcMenNow(), lines = [];
      const was = realDice.randint; realDice.randint = () => 100;   // the draws quiet, the provost's roll missed
      svcCamp(W, W.seasons.find(x => x.id === '1812-spring'), men, namedStore(), lines);
      const offered = (S.svcChoices || []).map(c => c.id);
      const quiet = W.seasons.find(x => x.id === '1812-summer'); svcCamp(W, quiet, men, namedStore(), lines);
      const after = (S.svcChoices || []).map(c => c.id), panel = svcChoicesHtml();
      svcChoose(0, 'join'); realDice.randint = was;
      return { offered, after, panel: panel.includes('the town is sacked'), log: S.svclog.slice(-2).join(' | ') } }""")
    check(sack["offered"] == ["sack"] and sack["after"] == ["sack"] and sack["panel"]
          and "join the sack" in sack["log"] and "twenty-six dollars" in sack["log"],
          f"Badajoz's season puts the sack to the team, a season with no storm does not, and joined, his share ({sack})")
    pg.evaluate(CLEAR_CHOICES)
    choices = pg.evaluate("""() => { const E = TD.events.eras.horse_musket, rowsWith = id => ['out', 'near', 'in'].some(k => E.camp[k].rows.some(r => r.choice === id));
      return ['billet', 'courting', 'loaf'].map(id => [id, rowsWith(id), E.choices[id].default]) }""")
    check(choices == [["billet", True, "find"], ["courting", True, "quiet"], ["loaf", True, "leave"]],
          f"the billet, the courting man and the loaf come from their camp rows, each with its default ({choices})")

    other_eras(pg)
    season_state(pg)

    it = pg.evaluate("""() => { const W = SVC.war('italy_british'), s = W.seasons.find(x => x.state === 'line'), all = [], kinds = { out: 0, near: 0, in: 0 };
      for (let i = 0; i < 150; i++){ const lines = []; svcCamp(W, s, S.team.slice(0, 2), namedStore(), lines); all.push(...lines) }
      for (const l of all) for (const [k, w] of [['out', 'out of contact'], ['near', 'near contact'], ['in', 'in contact']]) if (l.startsWith('In camp, ' + w + ':')) kinds[k] += 1;
      const txt = all.join(' | '); return { kinds, own: /ENSA|black market|airgraph|D-Day Dodgers/.test(txt), court: /tried for/.test(txt) } }""")
    check(it["own"] and not it["court"] and all(v > 40 for v in it["kinds"].values()),
          f"a season holding the line in Italy draws by turns, in the line, behind it and at rest (Bari, the black market), with no courts ({it})")
    other = pg.evaluate("""() => { const W = { ...SVC.war('italy_british'), era: 'korea' }, s = W.seasons[0], lines = [];   // an era with no camp tables
      svcCamp(W, s, S.team.slice(0, 2), namedStore(), lines); return lines }""")
    check(other == [], f"a war whose era has no camp tables draws none ({other})")
    check(not errors, f"no page errors ({errors[:2]})")
    br.close()


main(run, server)
