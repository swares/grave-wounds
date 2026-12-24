"""A season of service's camp events, in a headless browser, served as the site is.

    python3 tools/service/campseason.py

A company of the British in the Peninsula serves a season: each of its war's states draws from its
contact state's camp table (winter quarters out of contact, a siege in contact), and the rows go to
the season's log and journal. On scripted dice: a court-martial tries the team's first man and his
flogging puts his back on his wound track; the pay-sergeant's choice takes its default (look away);
quiet rows give nothing. A war whose era has no camp tables draws none. Needs Python's playwright with
Chromium and a built site. Exits non-zero on any failure.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "campaign"))
from harness import check, main, serve   # noqa: E402

BASE, server = serve()
SEEDED = """seed => { let s = Math.max(1, seed % 2147483647);
  realDice.randint = (a, b) => { s = s * 16807 % 2147483647; return a + s % (b - a + 1) } }"""
SCRIPTED = """rolls => { const q = rolls.slice(); realDice.randint = () => (q.length ? q.shift() : 50) }"""
CAMP = """([state, wid]) => { const W = SVC.war(wid), s = W.seasons.find(x => x.state === state), lines = [], named = namedStore();
  const men = S.team.filter(c => svcServes(S.service, c));
  svcCamp(W, s, men, named, lines); return lines }"""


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
    pg.evaluate(SEEDED, 5)
    pg.click("#btn-serve")
    log = pg.inner_text("#service")
    journal = pg.evaluate("() => S.service.journal.at(-1).lines.join(' | ')")
    check("In camp, out of contact:" in log and "In camp, out of contact:" in journal,
          f"a season in quarters: its camp events in the season's log and its journal ({journal[journal.find('In camp'):][:160]!r})")

    first = pg.evaluate("() => S.team.filter(c => svcServes(S.service, c))[0].name")
    pg.evaluate(SCRIPTED, [5, 1, 1, 1, 1, 1, 1, 1, 1, 100, 1, 100, 100])
    lines = pg.evaluate(CAMP, ["quarters", "peninsula"])
    text = " | ".join(lines)
    check(f"{first}, tried for absence: flogged, 100 of 100 lashes" in text,
          f"a court-martial tries the team's first man and he is flogged ({text[:200]!r})")
    case = pg.evaluate("() => (S.team.filter(c => svcServes(S.service, c))[0].svcHealth?.cases || []).find(x => x.flogged) || null")
    check(case is not None and case["step"] == pg.evaluate("() => TD.service.rules.disease.steps.indexOf('serious')"),
          f"his back is on his wound track, serious at 100 lashes ({case})")
    check(sum(1 for x in lines if x.startswith("In camp")) == 1, "the quiet rows give nothing")

    pg.evaluate(SCRIPTED, [89, 100, 100])
    lines = pg.evaluate(CAMP, ["quarters", "peninsula"])
    text = " | ".join(lines)
    check("must choose: Lend him the money, report him, or look away?" in text and "falls to its default: look away" in text
          and "He is gone by morning, and the pay with him." in text and "The pay is in arrears." in text,
          f"the pay-sergeant's choice takes its default ({text[:300]!r})")

    pg.evaluate(SCRIPTED, [20, 100])
    lines = pg.evaluate(CAMP, ["siege", "peninsula"])
    check(any(x.startswith("In camp, in contact: The enemy's picket will sell brandy") for x in lines)
          and any("falls to its default: send them off" in x for x in lines),
          f"at a siege, in contact: the picket's brandy, sent off by default ({lines[:3]})")

    other = pg.evaluate("""() => { const W = SVC.war('western_front'), s = W.seasons[0], lines = [];
      svcCamp(W, s, S.team.slice(0, 2), namedStore(), lines); return lines }""")
    check(other == [], f"a war whose era has no camp tables draws none ({other})")
    check(not errors, f"no page errors ({errors[:2]})")
    br.close()


main(run, server)
