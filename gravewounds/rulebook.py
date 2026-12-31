"""The rule book (dist/rules.html). The chapters are in templates/rules/*.md, in our own
words. Every number in them is a placeholder filled from the data when the book is built:
{{name}} for a value (values()), {{table:name}} for a table (tables()), and {{ex.name}} for
the running example, which is worked out here with the game's own rules (example()). So the
book says what the pages do, and a change to the data changes the book. A placeholder with
no value stops the build."""
from __future__ import annotations

import math

import re
from pathlib import Path

from . import combat as C
from . import rulebook_later as LATER
from . import book_examples as BOOKEX
from .engine import armor_at, armor_steps, compose_wound, reduce_severity
from .model import Data

PLACE = re.compile(r"\{\{\s*([a-z_:.0-9]+)\s*\}\}")


def _band_rows(bands: list) -> list:
    """[[span, name]] for bands given by their `from`: '0', '1-25', ..., '76+'."""
    rows = []
    for k, b in enumerate(bands):
        if k + 1 == len(bands):
            span = f"{b['from']}+"
        elif bands[k + 1]["from"] - 1 == b["from"]:
            span = str(b["from"])
        else:
            span = f"{b['from']}-{bands[k + 1]['from'] - 1}"
        rows.append([span, b["name"]])
    return rows

def _pct(x: float) -> str:
    return f"{round(x * 100)}%"



def _money_vars(d) -> dict:
    """The money rules' figures (money.yaml), with the medieval Day and a three-term purse in
    English money as the worked example."""
    from .money import equipment, fmt
    M, E = d.money, equipment(d, "medieval")
    cur = E["currencies"].get(E["currency"].get("default")) if E["currencies"] else None
    per = M.get("purse_days_per_term", 0)
    W = M.get("work") or {"terms": {"week": 7, "month": 30}, "failure": 0.5, "fumble_from": 96}
    return {"purse_days": per, "earn_days": M.get("earn_days_per_day", 0), "purse_three": 3 * per,
            "w_week": W["terms"]["week"], "w_month": W["terms"]["month"], "w_fail": _pct(W["failure"]), "w_fumble": W["fumble_from"],
            "w_eras": len(d.jobs) - 1,
            "day_coin": fmt(cur, cur["day"]) if cur and cur.get("day") else "a day's pay",
            "purse_three_coin": fmt(cur, 3 * per * cur["day"]) if cur and cur.get("day") else "",
            **_keep_vars(d, cur)}


def _keep_vars(d, cur) -> dict:
    """A day's keep for an English archer: in Days, and in pence where the coin has a Day."""
    from .money import keep_days, days_text_q, fmt
    k = keep_days(d, "medieval", "england") if "medieval" in d.equipment else None
    if not k:
        return {"keep_food": "a day's food", "keep_bed": "a night's bed"}
    say = lambda x: (f"{fmt(cur, int(x * cur['day'] + 0.5))} ({days_text_q(x)})" if cur and cur.get("day") else days_text_q(x))
    return {"keep_food": say(k["food"]), "keep_bed": say(k["bed"])}


def _army_money_rows(d: Data, eid: str) -> tuple[list, list]:
    """An era's armies: [era, army, coin, a Day, its source] rows, and [army, pay by rank] rows."""
    from .money import coin_text, region_currency
    from .ranks import ladder, pay_of
    E, T, days, pays = d.equipment[eid], d.teams[eid], [], []
    for reg in T["regions"]:
        cur = E["currencies"].get(region_currency(d, eid, reg["id"]) or "")
        if not cur:
            continue
        note = cur.get("day_note", "") + (" (an estimate)" if cur.get("day_approx") else "")
        days.append([T["name"], reg["name"], cur["name"], coin_text(d, eid, reg["id"], 1) or "no Day", note])
        if ladder(d, eid) and cur.get("day"):
            pays.append([reg["name"], " · ".join(f"{r['name']} {coin_text(d, eid, reg['id'], pay_of(d, eid, reg['id'], 'x', r['id']))}" for r in ladder(d, eid))])
    return days, pays


def _price_rows(d: Data, eid: str) -> list:
    """An era's price list: [item, when, price in its coin, about so many Days]."""
    from .money import days_text_q, price_text, row_days
    E, rows = d.equipment[eid], []
    for r in E["items"]:
        cur = E["currencies"][r.get("in") or E["currency"]["default"]]
        span = row_days(d, eid, r)
        days = "—" if span is None else days_text_q((span[0] + span[1]) / 2)
        per = f" ({r['per']})" if r.get("per") else ""
        rows.append([r["name"] + per, str(r.get("when", "")), price_text(cur, r["price"]), days])
    return rows


def _money_tables(d: Data, only: set | None = None) -> dict:
    """The money chapter's tables: each army's coin and its Day, pay by rank in that coin, and each
    era's price list in its coin with the Days it comes to."""
    out, day_rows, pay_rows = {}, [], []
    for eid in [e for e in d.teams if e in d.equipment and (only is None or e in only)]:
        days, pays = _army_money_rows(d, eid)
        day_rows += days
        pay_rows += pays
        out[f"prices_{eid}"] = _md(["Item", "When", "Price", "About"], _price_rows(d, eid))
    out["money_days"] = _md(["Era", "Army", "Coin", "A Day", "From"], day_rows)
    out["rank_pay"] = _md(["Army", "A day's pay by rank, before stoppages"], pay_rows)
    return out


def _talk_values(d: Data) -> dict:
    """The tongues', patrons', haggling's and march skills' numbers the chapters quote."""
    LG, PT, U = d.languages or {}, d.patrons or {}, d.uses or {}
    tongues = LG.get("tongues", {})
    sell = ((d.checks or {}).get("haggle") or {}).get("sell") or {"win": 0.1, "critical": 0.25, "fumble": -0.25}
    return {"sell_win": round(sell["win"] * 100), "sell_crit": round(sell["critical"] * 100), "sell_fumble": round(-sell["fumble"] * 100),
            "hunt_deer": (U.get("hunt") or {}).get("deer", 5), "hunt_buffalo": (U.get("hunt") or {}).get("buffalo", 40),
            "way_slow": (U.get("way") or {}).get("slow", 1.4),
            "lg_native": LG.get("native", 90), "lg_place_km": f"{LG.get('place_km', 10) / 1.609:.0f} miles ({LG.get('place_km', 10):g} km)", "lg_max": LG.get("max", 85), "lg_book": LG.get("phrase_book", 25),
            "lg_pidgin": (tongues.get("bamboo_english") or {}).get("cap", 35), "lg_sign": (tongues.get("plains_sign") or {}).get("cap", 75),
            "pt_start": PT.get("start", 30), "pt_persuade": PT.get("persuade_div", 10), "pt_offended": PT.get("offended", -10),
            "pt_promotion": PT.get("promotion_bonus", 20), "pt_season": (PT.get("events", {}).get("season") or {}).get("add", 2),
            **_fight_values(d), **_campaign_values(d)}


def _supply_values(d: Data) -> dict:
    """Supplies between fights, night marches and Strain on the march: the numbers the chapters quote."""
    SP, NT = d.supplies or {}, (d.uses or {}).get("night") or {}
    need = [b["l"] for b in (SP.get("water") or {}).get("need", [])] + [0, 0, 0, 0]
    TR, ST = SP.get("train") or {}, d.stress or {}
    return {"nt_hours": NT.get("hours", 4), "nt_lost": NT.get("lost_hours", 2), "nt_min": NT.get("min_hours", 2),
            "st_leader": ((ST.get("sources") or {}).get("leader_down") or {}).get("strain", 3), "st_trusted": ST.get("leader_command", 60),
            "sp_cool": need[0], "sp_warm": need[1], "sp_hot": need[2], "sp_vhot": need[3], "sp_cases": (SP.get("medical") or {}).get("cases", 10),
            "sp_train_rations": TR.get("rations", 10), "sp_train_ammo": TR.get("ammo", 2), "sp_train_med": TR.get("medical", 2), "sp_serves": f"{TR.get('serves', 1000):,}"}


def _campaign_values(d: Data) -> dict:
    """Interpreters, captives, bought commissions and weights: the numbers the chapters quote."""
    I = (d.languages or {}).get("interpreters") or {}
    K = (d.prisoners or {}).get("captives") or {}
    P = (d.ranks or {}).get("purchase") or {"prices": {}}
    W = d.weights or {}
    fig = I.get("figure", [50, 85])
    pounds = lambda f: f"£{round(f / 960):,}"
    AE, PR = (d.ageing or {}).get("enlist") or {}, (d.ranks or {}).get("presence") or {}
    return {**_supply_values(d), **_camp_values(d),
            "en_under": AE.get("under_years", 3), "en_older": AE.get("older_from", 38), "en_over": AE.get("over_years", 6),
            "en_found": AE.get("found_out", 10), "en_wear": AE.get("older_wear", 2), "pres_rank": PR.get("per_rank", 2), "pres_cap": PR.get("cap", 6),
            "int_lo": fig[0], "int_hi": fig[1], "int_unrel": I.get("unreliable", 28), "int_err": I.get("error_from", 90),
            "int_wage": (I.get("wage") or {}).get("default", 1), "int_wage_modern": (I.get("wage") or {}).get("modern", 0.4),
            "int_hazard": (I.get("hazard") or {}).get("default", 0.5), "int_hazard_modern": (I.get("hazard") or {}).get("modern", 1),
            "cap_keep": K.get("keep", 0.5), "cap_stealth": K.get("stealth", 50), "cap_crowded": K.get("crowded", 10), "cap_officer": K.get("officer_pay", 3),
            "buy_ensign": pounds(P["prices"].get("ensign", 432000)), "buy_captain": pounds(P["prices"].get("captain", 1728000)),
            "wt_off_road": round(W.get("off_road", 0.75) * 100), "wt_mud": round(W.get("mud", 0.5) * 100)}


def _camp_values(d: Data) -> dict:
    """Camp events' numbers the chapters quote (events.yaml camp, locals, flogging)."""
    C, L = (d.events or {}).get("camp") or {}, (d.events or {}).get("locals") or {}
    dr, mods = (C.get("season") or {}).get("draws") or {}, L.get("mods") or {}
    return {"cv_week": C.get("week", 7), "cv_draw_out": dr.get("out", 3), "cv_draw_near": dr.get("near", 2), "cv_draw_in": dr.get("in", 2),
            "cv_reach": f"{L.get('reach_km', 5) / 1.609:.0f} miles ({L.get('reach_km', 5):g} km)",
            "cv_good": _sign(mods.get("good", 10)), "cv_hostile": _sign(mods.get("hostile", -10)), "cv_mend": L.get("mend_days", 28),
            "cv_pay_after": (C.get("season") or {}).get("pay_after", 2)}


def _fight_values(d: Data) -> dict:
    """Rank in a fight: the numbers the Heroes section quotes."""
    H = (d.units or {}).get("heroes") or {}
    coup = ((d.ranks or {}).get("honours") or {}).get("coup") or [3]
    return {"f_rank_step": H.get("rank_step", 3), "f_rank_cap": H.get("rank_cap", 12), "f_officer": H.get("officer_exposure", 2), "f_coup": coup[0]}


def values(d: Data) -> dict:
    """The rule numbers the chapters quote, by name."""
    T, CB = d.wounds["tracking"], d.wounds["combat"]
    SC, MV, CH, MO = CB["stop_check"], CB["move"], CB["characteristics"], CB["morale"]
    E, DZ, RC = d.teams["medieval"], d.disease, d.disease["recovery"]
    res = SC["results"]
    v = {
        "council_low": d.council.get("low_rations", 2),
        "pain_step": CB["pain_step"], "pain_cap": T["pain_cap"], "pain_cap_pct": T["pain_cap"] * CB["pain_step"],
        "cap": CB["cap"], "crit_tenth": round(1 / CB["critical_fraction"]), "graze": CB["graze_margin"],
        "band_serious": CB["margin_bands"]["default"]["serious"], "band_critical": CB["margin_bands"]["default"]["critical"],
        "choose_weapons": _choose_weapons(d),
        "aim_cost": CB["aim"]["cost"],
        "crit_stop": SC["critical_penalty"], "fail1": res[0]["upto"], "fail2": res[1]["upto"], "rounds1": res[0]["rounds"],
        "stunned_def": CB["states"]["stunned"]["defence"],
        "blood_pool": T["blood_pool"], "blood_per": CH["blood"]["per"],
        "blood_lo": T["blood_pool"] + (15 - 50) // CH["blood"]["per"], "blood_hi": T["blood_pool"] + (95 - 50) // CH["blood"]["per"],
        "init_die": CH["initiative"]["die"], "init_per": CH["initiative"]["agi_per"],
        "advance": MV["advance"], "run": MV["run"], "crawl": MV["crawl"], "hex_yd": round(MV["hex_m"] * 1.0936), "hex_m": MV["hex_m"],
        "morale_trigger": _pct(MO["trigger"]), "morale_heavy": _pct(MO["heavy"]), "leader_present": MO["leader_present"],
        "leader_down": MO["leader_down"], "heavy_losses": MO["heavy_losses"], "presence_per": CH["presence"]["per"],
        "bind_skilled": CB["first_aid"]["bind"],
        "toil_light": CH["toil"]["blows"]["light"], "toil_medium": CH["toil"]["blows"]["medium"], "toil_heavy": CH["toil"]["blows"]["heavy"],
        "stat_lo": E["stat_range"][0], "stat_hi": E["stat_range"][1], "array": ", ".join(map(str, E["array"])),
        "origin_gain": E["gain"], "first_term": E["first_term"], "term_main": E["term_main"], "term_second": E["term_second"],
        "event_gain": E["gain"], "age_start": E["age"]["start"], "age_term": E["age"]["per_term"], "skill_max": E["skill_max"],
        "deed_bonus": d.ranks.get("deed_bonus", 20), "literate": d.ranks.get("literate", 20), "sack_bonus": d.ranks.get("sack_bonus", 15),
        "st_base": d.stress.get("base", 115), "st_every": d.stress.get("check_every", 10), "st_toll": round(d.stress.get("toll_share", 0.4) * 100), "st_fail_from": d.stress.get("fail_from", 99),
        "st_rest": d.stress.get("rest_day", 3.5),
        "chk_crit": round(d.checks.get("critical_fraction", 0.1) * 100), "chk_fumble": d.checks.get("fumble_from", 96),
        **_ask_values(d),
        "haggle_seller": (d.checks.get("haggle") or {}).get("seller", 50), "haggle_win": round(-(d.checks.get("haggle") or {}).get("win", -0.1) * 100),
        "haggle_crit": round(-(d.checks.get("haggle") or {}).get("critical", -0.25) * 100),
        **_talk_values(d),
        "fortune_max": len(d.experience.get("fortune", {}).get("earned_by", [])) * d.experience.get("fortune", {}).get("per_roll", 1), "xp_lo": d.experience.get("gain", [1, 3])[0], "xp_hi": d.experience.get("gain", [1, 3])[1], "xp_season": d.experience.get("season_days", 91),
        "scar_upto": E["old_wound"][0]["to"], "lasting": E["lasting"], "origins": len(E["origins"]), "careers": len(E["careers"]),
        "eras": len(d.teams), **_money_vars(d),
        "big": RC["big"], "care_none": RC["care"]["none"], "care_shelter": RC["care"]["shelter"],
        "marched": RC["activity"]["marched"], "rest": RC["activity"]["rest"], "wet_cold": RC["wet_cold"], "filth": RC["filth"],
        "wound_every": DZ["wounds"]["wound"]["every"], "wound_easier": -DZ["wounds"]["wound"]["virulence"],
        "fever_lo": DZ["wounds"]["fever_after"][0], "fever_hi": DZ["wounds"]["fever_after"][1],
        "fever_low": DZ["wounds"]["fever_chance"]["low"], "fever_medium": DZ["wounds"]["fever_chance"]["medium"],
        "fever_high": DZ["wounds"]["fever_chance"]["high"], "fever_nocamp": DZ["wounds"]["fever_care"]["none"],
        "fever_quarters": -DZ["wounds"]["fever_care"]["shelter"], "fever_harder": DZ["wounds"]["fever"]["virulence"],
        "blood_night": DZ["named_blood_per_day"], "leech_per": 10,
        "stop_sev": " or ".join(SC["severities"]),
    }
    v.update(_field_values(d), **_travel_values(d), **LATER.values(d))
    v["ex"] = example(d)
    v.update(BOOKEX.values(d))   # the period books' worked examples (gx, bx, wx, mx)
    return v


def ask_tables(d: Data) -> tuple[list[list], list[list]]:
    """Ask the dice (checks.yaml `ask`): the chances and the d10 complications, as rows."""
    A = (d.checks or {}).get("ask") or {}
    return ([[o["name"], o["chance"]] for o in A.get("odds", [])],
            [[i + 1, c] for i, c in enumerate(A.get("complications", []))])


def _ask_values(d: Data) -> dict:
    """The rule book's Ask the dice tables, in Markdown, from the one data."""
    odds, comp = ask_tables(d)
    return {"ask_within": ((d.checks or {}).get("ask") or {}).get("within", 5),
            "ask_odds": "\n".join(["| How likely | Roll at or under |", "| --- | --- |"] + [f"| {n} | {c} |" for n, c in odds]),
            "ask_complications": "\n".join(["| d10 | Complication |", "| --- | --- |"] + [f"| {i} | {c} |" for i, c in comp])}


def _yd(m: float) -> str:
    """'11 yards (10 m)' from metres, as the pages say it."""
    return f"{round(m * 1.0936):,} yards ({m:g} m)"


def _field_values(d: Data) -> dict:
    """The field map's numbers (units.yaml)."""
    U, M = d.units, d.units["melee"]
    MO, H = U["morale"], U["heroes"]
    return {
        "f_hex": _yd(U["hex_m"]), "ev_wagon": U["aftermath"]["medevac"]["kinds"]["wagon"]["hours"], "ev_motor": U["aftermath"]["medevac"]["kinds"]["motor"]["hours"],
        "ev_heli": U["aftermath"]["medevac"]["kinds"]["helicopter"]["hours"], "ev_heli_min": U["aftermath"]["medevac"]["kinds"]["helicopter"]["minutes"], "ammo_burn": round(U["ammunition"]["burn"] * 100), "ammo_low": round(U["ammunition"]["low"] * 100), "ammo_reach": U["ammunition"]["reach"],
        "ammo_bow": round(U["ammunition"]["loads"]["longbow"] / (U["missile"]["rate"]["longbow"] * U["ammunition"]["burn"])), "ammo_rifle": round(U["ammunition"]["loads"]["rifle_service"] / (U["missile"]["rate"]["rifle_service"] * U["ammunition"]["burn"])),
        "ammo_mg": round(U["ammunition"]["loads"]["machine_gun"] / (U["missile"]["rate"]["machine_gun"] * U["ammunition"]["burn"])), "ammo_morale": U["morale"]["mods"]["no_ammo"], "worn_hungry": U["morale"]["mods"].get("hungry", -10), "worn_beaten": U["morale"]["mods"].get("beaten", -10), "beaten_days": U["morale"].get("beaten_days", 7), "f_see_into": U["line_of_fire"].get("see_into", 1), "f_crest": U["line_of_fire"].get("crest_clear", 1), "f_rounds": U["exchange_rounds"], "f_tempo": round(1 / M["tempo"]),
        "f_flank": M["flank"]["attack"], "f_rear": M["rear"]["attack"], "f_charge": M["charge"]["attack"], "f_shaken": -M["shaken"]["attack"],
        "f_pikes": M["pikes"]["attack"], "f_charge_move": U["charge_move"], "f_mounted": U["mounted_move"],
        "f_trigger": _pct(MO["trigger"]), "f_shock": _pct(MO["shock"]), "f_shaken_by": MO["shaken_by"], "f_flank_weight": _pct(MO["flank_weight"]) if MO.get("flank_weight") else None,
        "f_rout": U["rout"]["attack"], "f_rout_x": U["rout"]["exchanges"],
        "f_esc_pen": f"−{U['escalade']['penalty']}%", "f_esc_cross": U["escalade"]["cross"], "f_thrown": f"{U['siege']['thrown']['struck']}%", "f_range_scale": U["range_scale"],
        "f_ground": U["to_ground"]["cover"], "f_tempo_h": f"{H['tempo']:g}", "f_exposure": f"{H['exposure']:g}", "f_duel": H["duel"],
        "f_bearers": H["bearers"], "f_back": H["back_after"], "f_first_aid": H["first_aid"],
        "f_post_pace": H["aid_post"]["pace"], "f_post_aid": H["aid_post"]["first_aid"],
        "f_saved_min": U["aftermath"]["saved"]["minutes"], "f_saved_field": U["aftermath"]["saved"]["hours"]["field"],
        "f_saved_shelter": U["aftermath"]["saved"]["hours"]["shelter"],
        "f_bow_rate": U["missile"]["rate"]["longbow"], "f_aimed": round(1 / U["missile"]["tempo"]),
        "c_remember": U["commander"]["remember"], "c_obj_radius": U["commander"]["objective"]["radius"],
        "c_obj_hold": U["commander"]["objective"]["hold"],
        "c_sp_held": U["commander"]["self_play"]["held"], "c_sp_limit": U["commander"]["self_play"]["limit"], "c_sp_after": U["commander"]["self_play"]["after_phases"], "c_sp_most": U["commander"]["self_play"]["most"], "c_sp_secure": LATER._field(d, U["commander"]["self_play"]["secure"]),
        "n_words": U["narrator"]["words"], "c_spot_moves": U["commander"]["spot"]["moves"],
        "c_sap_clear": U["commander"]["sappers"]["clear_of"],
        "c_keep_off": U["commander"]["keep_off"],
        "c_displace_shift": U["indirect"]["displace_shift"],
    }


def _travel_values(d: Data) -> dict:
    """The travel map's, camps' and the weather's numbers."""
    T, DZ, W, WX = d.terrain, d.disease, d.works, d.weather
    S = W["surprise"]
    return {
        "cmd_out": f'{(T.get("commander") or {}).get("outnumbered", 1.5):g}', "cmd_near": (T.get("commander") or {}).get("near_hexes", 6),
        "cmd_rest": (T.get("commander") or {}).get("rest_nights", 2), "cmd_camp": W["camps"][(T.get("commander") or {}).get("camp", "watched")]["name"].lower(),
        "cmd_beaten": d.units["morale"].get("beaten_days", 7),
        "t_hours": T["hours_per_day"], "t_within": T["fight_within"], "t_start": f"{WX['daylight']['start_after_sunrise']:g}",
        "t_stop": f"{WX['daylight']['stop_before_sunset']:g}", "t_evening": W["evening_hours"], "t_share": _pct(W["work_share"]),
        "s_base": S["base"], "s_none": S["none"], "s_dark": S["dark"], "s_fog": S["fog"], "s_per": S["per"], "s_lo": S["range"][0], "s_hi": S["range"][1],
        "d_bearers": DZ["litters"]["bearers"], "d_march": DZ["litters"]["march"], "d_short": DZ["litters"]["short"],
        "d_unfit": DZ["unfit_from"], "d_carried": DZ["carried_from"], "d_end": DZ["endurance"],
        "sc_weeks": DZ["scurvy"]["after_days"] // 7, "sc_chance": DZ["scurvy"]["chance"], "sc_per": DZ["scurvy"]["per_week"], "sc_heal": DZ["scurvy"]["heal"],
        "fb_below_f": round(DZ["frostbite"]["below"] * 9 / 5 + 32), "fb_below": DZ["frostbite"]["below"],
        "w_deep": WX["ground"]["deep"], "w_flood": WX["ground"]["flood_days"],
        "t_foot_day": f"{T['forces']['foot']['kmh'] * T['hours_per_day'] / 1.609:.0f} miles ({T['forces']['foot']['kmh'] * T['hours_per_day']:g} km)",
        "w_snow_f": round(WX["snow_at_or_below"] * 9 / 5 + 32), "w_snow": WX["snow_at_or_below"],
        **_wind_cold(d),
    }


# The tables whose rows are each era's: the Rules point to them, and each period book (or the Rules'
# Other periods, for the eras no book holds yet) shows its own eras' rows. {{era:name}} in a chapter.
ERA_TABLES = {"tongue_armies": "Each army's tongues", "courses": "Training courses", "patron_fate": "What becomes of a patron",
              "prisoners": "Prisoners: what captors did", "kit_life": "How long boots and clothing last",
              "supplies": "Rations and water carried", "women": "Women under arms", "money_days": "The Day in each army's coin",
              "rank_pay": "Pay by rank", "prices": "Prices", "camp_events": "Camp events",
              "courts_martial": "Courts-martial", "punishments": "Punishments without flogging", "camp_choices": "Choices in camp"}


def tables(d: Data, only: set | None = None) -> dict:
    """Generated tables, as Markdown, by name. only: the eras whose rows the era tables (ERA_TABLES)
    show, for a period book or the Rules' Other periods (None: every era)."""
    keep = (lambda e: True) if only is None else (lambda e: e in only)
    T, CB, U, V = d.wounds["tracking"], d.wounds["combat"], d.units, d.wounds["vocabulary"]
    res, out = CB["stop_check"]["results"], {}
    out["qualities"] = _md(["Quality", "Attack", "Defence", "Nerve"],
                           [[q.capitalize(), f"{x['attack']}%", f"{x['defence']}%", x["nerve"]] for q, x in U["quality"].items()])
    lo, rows = 0, []
    for r in res:
        span = f"{lo + 1}–{r['upto']}" if "upto" in r else f"more than {lo}"
        st = CB["states"][r["state"]]
        rounds = f"for {r['rounds']} rounds" if r.get("rounds") else "until helped or the fight ends"
        rows.append([f"Failed by {span}", f"**{st['name']}** {rounds}", _state_text(st)])
        lo = r.get("upto", lo)
    out["stop"] = _md(["Result", "He is", "Which means"], [["Equal or under", "Fighting on", "No change"]] + rows)
    out["blood"] = _md(["Blood left", "Effect"], [[f"{_pct(t['at'])} or less" if t["at"] else "None", t["effect"]]
                                                 for t in sorted(T["thresholds"], key=lambda t: -t["at"])])
    out["bleed"] = _md(["Bleed", "Blood lost", "What it is"],
                       [[f"B{k}", _per_round(v), V["bleed"][k].replace(" - ", ": ") if k in V["bleed"] else ""]
                        for k, v in sorted(((int(k), v) for k, v in T["bleed_per_round"].items()))])
    out["impair"] = _md(["Impairment", "What it does", "Attack", "Defence"], _impair_rows(d))
    out["track"] = _md(["Step", "In a fight"], _track_rows(d))
    LT = d.wounds["lethality"]
    out["lethality"] = _md(["Setting", "Fate a season", "Blood", "Stop check", "What it feels like"], [
        [p["name"] + (" (the pages' default)" if k == LT["default"] else ""), str(p["fate"]), f"×{p['blood']:g}",
         "only for critical wounds" if p["stop_critical_only"] else (f"+{p['stop_bonus']} Nerve" if p["stop_bonus"] else "as anyone"),
         p["desc"]] for k, p in LT["presets"].items()])
    R = d.disease["recovery"]
    out["recovery"] = _md(["What", "To the roll"], [
        ["Care: no camp", f"{R['care']['none']:+d}"], ["Care: a camp", f"{R['care']['field']:+d}"], ["Care: quarters in houses", f"{R['care']['shelter']:+d}"],
        ["He marched that day", f"{R['activity']['marched']:+d}"], ["He rested", f"{R['activity']['rest']:+d}"],
        ["A night harder than the shelter (cold, wet)", f"{R['wet_cold']:+d}"], ["Poor hygiene", f"{R['filth']:+d}"],
        ["A leech with the force", "+ his Leechcraft ÷ 10"],
        ["Battle wounds heal easily", f"+{-d.disease['wounds']['wound']['virulence']}"],
        ["Wound fever is hard", f"−{d.disease['wounds']['fever']['virulence']}"]])
    out.update(team_tables(d, "medieval"))
    out.update(_field_tables(d), **_travel_tables(d), **LATER.tables(d, only))
    if d.events.get("camp"):
        out.update(_camp_tables(d, keep))
    if d.checks:
        out["difficulty"] = _md(["Difficulty", "Modifier", "When"], [[x["name"], _sign(x["mod"]) if x["mod"] else "±0", x.get("what", "")] for x in d.checks["difficulty"]])
    if d.ranks:
        out["finds"] = _md(["d100", "He finds", "Worth (Days)"], [[f"{lo}–{f['to']}" if lo != f["to"] else str(f["to"]), f["what"], "—" if not f["days"][1] else f"{f['days'][0]}–{f['days'][1]}"]
                                                              for f, lo in zip(d.ranks["finds"], [1] + [x["to"] + 1 for x in d.ranks["finds"][:-1]])])
    if d.languages:
        LG = d.languages
        tn = {k: v["name"] for k, v in LG["tongues"].items()}
        rows = []
        for eid, armies in LG["armies"].items():
            if not keep(eid):
                continue
            regions = {r["id"]: r["name"] for r in d.teams[eid]["regions"]}
            for rid, A in armies.items():
                own = ", ".join(f"{tn[t]} {s}%" for t, s in A["own"])
                others = ", ".join(f"{tn[t]} {ch}% ({lo}-{hi})" for t, ch, (lo, hi) in A.get("others", []))
                rows.append([regions[rid], own, others or "—"])
        out["tongue_armies"] = _md(["Army", "His own tongue (d100)", "Others he may have: chance (figure)"], rows)
        bands = LG["bands"]
        out["tongue_bands"] = _md(["Figure", "Reads as"], _band_rows(bands))
    if d.equipment:
        out.update(_money_tables(d, only))
    PU = ((d.units or {}).get("aftermath") or {}).get("pursuit")
    if PU:
        span = lambda r: f"{r[0]:g}-{r[1]:g} times" if r[1] else "none"
        out["pursuit"] = _md(["Wars", "Killed in the pursuit", "Taken prisoner"],
                             [[", ".join(PU[k]["conflicts"]), span(PU[k]["killed"]), span(PU[k]["prisoners"])] for k in ("melee", "black_powder", "modern")])
    SM = (d.stress or {}).get("mods")
    if SM:
        out["strain_mods"] = _md(["", "Strain"], [[m["name"][0].upper() + m["name"][1:], f"{m['add'] * 100:+.0f}%"] for m in SM.values()])
    if (d.training or {}).get("courses"):
        names = {e: d.teams[e]["name"].split(" (")[0] for e in d.teams}
        rows = []
        for k in d.training["courses"]:
            if not any(keep(e) for e in k["eras"]):
                continue
            gains = ", ".join(f"{s} +{n}" for s, n in k.get("gains", {}).items())
            rows.append([k["name"], ", ".join(names[e] for e in k["eras"]), f"{k['weeks']} weeks", gains + (f"; opens {k['rank'].replace('_', ' ')}" if k.get("rank") else "")])
        out["courses"] = _md(["Course", "Eras", "Away", "Gains"], rows)
    if d.patrons:
        PT = d.patrons
        pb = PT["bands"]
        out["patron_bands"] = _md(["Standing", "He is"], _band_rows(pb))
        dn = {x["id"]: x["name"] for x in d.checks["difficulty"]}

        def _gives(f):
            bits = []
            if f.get("days"):
                bits.append(f"{f['days']} Days")
            if f.get("served"):
                bits.append(f"{f['served']} days served")
            if f.get("promotion"):
                bits.append(f"+{PT['promotion_bonus']} for the next vacancy")
            if f.get("ransom"):
                bits.append("his ransom")
            return ", ".join(bits) or "the GM's word"
        out["favours"] = _md(["Favour", "Difficulty", "Costs", "Gives"], [[f["name"], dn[f["difficulty"]], f"{f['cost']} Standing", _gives(f)] for f in PT["favours"]])

        def _ev(e):
            if "to" in e:
                return "Standing 0, and the patron is his enemy" if e.get("enemy") else f"Standing {e['to']}"
            if "dice" in e:
                return f"+1d{e['dice'][1]}"
            if "per_days" in e:
                return f"+1 for each {e['per_days']} Days"
            if "per" in e:
                return f"+{e['per']} a horse"
            return f"{e['add']:+d}"
        out["standing_events"] = _md(["Event", "Standing"], [[e["name"], _ev(e)] for e in PT["events"].values()])
        names = {e: d.teams[e]["name"] for e in d.teams}
        out["patron_fate"] = _md(["Era", "d100"], [[names[e], ", ".join(f"{r['chance']}% {r.get('name') or PT['fates'][r['id']]['name']}" for r in rows)]
                                                   for e, rows in PT["fate"].items() if keep(e)])
    if d.hazards:
        HZ = d.hazards
        sev = HZ["falls"]["severities"]

        def bands_text(bands):
            lo, out = 1, []
            for k, b in enumerate(bands + [100]):
                if b >= lo:
                    out.append(f"{lo}-{b} {sev[k]}" if b > lo else f"{b} {sev[k]}")
                    lo = b + 1
            return ", ".join(out)
        out["falls"] = _md(["Height", "d100"], [[r["name"], bands_text(r["bands"])] for r in HZ["falls"]["heights"]])
        out["swim_mods"] = _md(["", "Swimming"], [["A non-swimmer / basic / strong", " / ".join(f"{v:+d}" for v in HZ["swim"]["ability"].values())],
                                                  ["Load band, Unburdened to Immobile", " / ".join(f"{v:+d}" for v in HZ["swim"]["load"])],
                                                  ["Armour, light / medium / heavy", " / ".join(f"{v:+d}" for v in HZ["swim"]["armour"].values())],
                                                  ["Current, slow / moderate / fast / spate", " / ".join(f"{v:+d}" for v in HZ["swim"]["current"].values())],
                                                  ["Something to float on", f"+{HZ['swim']['flotation']}"]])
    if d.prisoners:
        en = {"medieval": "Medieval", "thirty_years": "Thirty Years' War", "horse_musket": "1700-1815", "crimea": "Crimea", "civil_war": "Civil War",
              "plains_nations": "Plains", "wwi": "1914-18", "wwii": "1939-45", "korea": "Korea", "vietnam": "Vietnam", "modern": "1982-2014"}
        rows = []
        for eid, cs in d.prisoners["eras"].items():
            if not keep(eid):
                continue
            for c in cs:
                extra = [x for x, on in (("ransom", c.get("ransom")), ("parole", c.get("parole")), ("service", c.get("service"))) if on]
                rows.append([en.get(eid, eid), c["name"], f"{c['capture'][0]}", f"{c['capture'][1]}", f"{c['release']}%", f"{c['hazard']:g}%" + (f" (then {c['after']:g}%)" if "after" in c else ""), ", ".join(extra) or "—"])
        out["prisoners"] = _md(["Era", "Captors", "Killed at or under", "Stripped at or under", "Released a season", "Dies a season", "Also"], rows)
    if d.stress:
        SX = d.stress
        out["strain"] = _md(["What", "Strain"], [[v["name"], f"+{v['strain']:g}"] for v in SX["sources"].values()])
        out["treatment"] = _md(["Where", "Days", "Strain off", "Back to duty: shaken", "strained", "broken down", "severely"],
                               [[t["name"] + (" (from 1916)" if "forward" == k else " (before 1914)" if k == "furlough" else ""), t["days"],
                                 "all" if t["strain"] == "all" else t["strain"],
                                 *[f"{t['rtd'][x]}%" for x in ("shaken", "strained", "exhaustion", "severe")]] for k, t in SX["treatment"].items()])
    if d.loads:
        LB = d.loads["bands"]
        lo = [0] + [b["upto"] for b in LB[:-1]]
        out["loads"] = _md(["Band", "Load (share of his weight)", "March (% of the usual)", "Dodge", "Blisters (20 km)", "Extra fatigue"],
                           [[b["name"], f"{round(a * 100)}–{round(b['upto'] * 100)}%" if b["upto"] < 2 else f"over {round(a * 100)}%", f"{b['march']}%",
                             f"−{b['dodge']}" + (", no run" if b.get("run") is False else ""), f"{b['blister']}%",
                             f"a step every {b['fatigue_km']} km" if b.get("fatigue_km") else "—"] for b, a in zip(LB, lo)])
    if d.hazards and "currents" in (d.hazards.get("fords") or {}):
        F, lo = d.hazards["fords"], 0
        rows = []
        for b in F["currents"]:
            span = f"{lo:g}–{b['upto']:g} m/s" if b["upto"] < 90 else f"over {lo:g} m/s"
            rows.append([b["id"].capitalize(), span, b["difficulty"].replace("_", " ").capitalize(), b["rounds"], f"{b['horse']}%"])
            lo = b["upto"]
        out["ford_currents"] = _md(["Current", "Speed", "Agility (Ride)", "Minutes to the bank", "His horse drowns"], rows)
    if d.kit:
        K, names = d.kit, {e: T["name"].split(" (")[0] for e, T in d.teams.items()}
        out["kit_life"] = _md(["Era", "Boots (marching days)", "Clothing (days)"],
                              [[names[e], f"{K['boots']['life'][e]:g}", f"{K['clothing']['life'][e]:g}"] for e in d.teams if keep(e)])
    if d.supplies:
        SP = d.supplies
        names = {e: T["name"].split(" (")[0] for e, T in d.teams.items()}
        out["supplies"] = _md(["Era", "Rations carried (days)", "Water carried (L a man)"],
                              [[names[e], f"{SP['rations']['carried'][e]:g}", f"{SP['water']['carried'][e]:g}"] for e in d.teams if keep(e)])
    if d.weights:
        out["pack_animals"] = _md(["Animal or vehicle", "Carries", "Fodder or fuel a night", "Wheels"],
                                  [[a["name"], f"{a['load']:,} kg", f"{a['forage']} Days" + (" (fuel)" if a.get("fuel") else "") if a["forage"] else "—",
                                    "yes" if a.get("wheels") else "—"] for a in d.weights.get("animals", [])])
    if d.ageing:
        names = {"str": "Strength", "agi": "Agility", "end": "Endurance", "wits": "Wits"}

        def dice(v):
            if not v:
                return "—"
            n = v[0] if v[0] > 1 else ""
            return f"−{n}d{v[1]}"
        bands = d.ageing["decline"]
        out["ageing"] = _md(["Age (middle of the 4 years)", *names.values()],
                            [[f"{b['from']}–{nb['from'] - 1}" if nb else f"{b['from']} and over", *[dice(b.get(k)) for k in names]]
                             for b, nb in zip(bands, bands[1:] + [None]) if b["from"] > 0]
                            )
    return out


def team_tables(d: Data, eid: str) -> dict:
    """An era's own team tables: careers, followers' quality, ranks, work between fights and its
    trouble, and the uses of its skills. The Rules show the medieval era's; each period book its own."""
    E, U = d.teams[eid], d.units
    names = {s["id"]: s["name"] for s in E["skills"]}
    out = {"careers": _md(["Career", "Main skill", "Second skill"], [[c["name"], names[c["main"]], names[c["second"]]] for c in E["careers"]]),
           "fq": _md(["Quality table", *[q.capitalize() for q in U["quality"]]],
                     [[k.capitalize(), *_ranges(rows)] for k, rows in E["followers"]["quality"].items()])}
    if d.checks:
        from .checks import use_rows
        ur = use_rows(d, eid)
        out["skill_uses"] = _md(ur[0], ur[1:])
    if d.ranks:
        RE = (d.ranks.get("eras") or {}).get(eid) or {}
        if RE.get("ladder"):
            out["ranks"] = _md(["Rank", "Pay (× a soldier's)", "Least years in the rank below", "Command check"],
                               [[r["name"], f"{r['pay']:g}", f"{r.get('years', 0):g}" if i else "—", (next((x["name"] for x in d.checks.get("difficulty", []) if x["id"] == r.get("diff")), "") + (", only after a deed" if r.get("deed_only") else "")) if i else "—"]
                                for i, r in enumerate(RE["ladder"])])
    if eid in d.jobs:
        from .jobs import job_rows, trouble_rows
        jr, tr = job_rows(d, eid), trouble_rows(d, eid)
        out["jobs"], out["job_trouble"] = _md(jr[0], jr[1:]), _md(tr[0], tr[1:])
    return out


def _field_tables(d: Data) -> dict:
    U, M = d.units, d.units["morale"]["mods"]
    forms = [[f["name"], f["per_hex"], f["abreast"], f["ranks"], f["move"], f"×{f['missile_factor']:g}"] for k, f in U["formations"].items() if k not in ("armour",)]
    mods = [["Still steady, ranks closed", f"+{M['in_order']}"], ["A named leader with it, up", f"+{M['leader']}"], ["Its leader down", _sign(M["leader_down"])],
            ["Half its men down", _sign(M["heavy"])], ["Struck in flank or rear", _sign(M["flank"])], ["A steady friendly unit beside it", f"+{M['veteran_friends']}"],
            ["Dug in: gone to ground or in a bunker", f"+{M['dug_in']}"], ["Lost the exchange", f"−{M['losing_per_man']} a man more lost than it put down (at most −{M['losing_cap']})"]]
    return {"formations": _md(["Formation", "Men a hex", "Abreast", "Ranks", "Move (hexes)", "Shots at it count"], forms),
            "morale": _md(["Modifier", ""], mods)}


def _travel_tables(d: Data) -> dict:
    T, W, DZ = d.terrain, d.works, d.disease
    sp = [[f["name"], f"{f['kmh'] / 1.609:.1f} mph ({f['kmh']:g} km/h)", f"{f['kmh'] * T['hours_per_day'] / 1.609:.0f} miles ({f['kmh'] * T['hours_per_day']:g} km)"] for f in T["forces"].values()]
    ter = [[t["name"], f"×{t['cost']:g}" if t.get("cost") else "cannot enter"] for t in T["terrain"].values()]
    camps = [[c["name"], c["desc"], _needs(c), _sign(c["surprise"]), c["rest"]] for c in W["camps"].values() if not c.get("found")]
    dis = [[x["name"], x["caught"], f"{x['incubation'][0]}–{x['incubation'][1]} days", f"{x['deaths']:g}%"] for x in DZ["diseases"].values()]
    works = [[w["name"], _off(w.get("cover")), _cross(w.get("cross"), w), "yes" if w.get("blocks_melee") else "—"] for w in W["edge_works"].values()]
    works += [[w["name"], _off(w.get("cover_here") or w.get("cover_behind")), _cross(w.get("enter"), w), "—"] for w in W["hex_works"].values()]
    return {"speeds": _md(["Force", "Road speed", "A day on the road"], sp), "terrain": _md(["Terrain", "Time against a road"], ter),
            "camps": _md(["Camp", "What it is", "Needs", "Surprise", "Rest"], camps),
            "diseases": _md(["Disease", "Caught from", "Shows after", "Deaths per case (records)"], dis),
            "works": _md(["Work", "Cover", "Crossing", "Blocks close combat"], works), **_weather_tables(d), **_reliability_tables(d)}


def _span(lo: int, to: int) -> str:
    """'01-10', '11', on a d100."""
    return f"{lo:02d}–{to:02d}" if to > lo else f"{to:02d}"


def _cm_text(v) -> str:
    """A court-martial effect in words: a row's own, or a choice's (the chooser or another man)."""
    if v is True:
        return "a court-martial"
    return "the chooser is tried" if v == "chooser" else "another man is tried"


def _rest_text(n: int) -> str:
    return "a day's rest" if n == 1 else f"{n} days' rest"


def _lose_text(v) -> str:
    return f"{v[0]}–{v[1]} men lost" if isinstance(v, list) else f"{v} man lost"


def _money_text(v: int) -> str:
    return f"{abs(v)} Days {'from' if v < 0 else 'to'} his purse"


def _camp_effects(d: Data, r: dict) -> str:
    """A camp row's or a choice's effects in words, for the paper tables."""
    SX = (d.stress or {}).get("sources") or {}
    words = (("court_martial", _cm_text), ("stress", lambda v: f"Strain: {SX.get(v, {}).get('name', v).lower()}"),
             ("rest", _rest_text), ("fatigue", lambda v: "a step of fatigue"), ("lose", _lose_text),
             ("unpaid", lambda v: "pay in arrears" if v else "paid"), ("hungry", lambda v: "short of food"),
             ("locals", lambda v: f"the people a step {'better' if v > 0 else 'worse'}"), ("money", _money_text),
             ("halve", lambda v: "half the lashes"))
    return "; ".join(f(r[k]) for k, f in words if r.get(k) or (k == "unpaid" and k in r))


def _camp_when(d: Data, r: dict) -> str:
    """When a camp row comes: its wars, its kind of force, its size, the people's standing, its pay, its weather and time of year."""
    wars = " or ".join(d.service[w]["name"].split(" (")[0] for w in r.get("wars") or [] if w in d.service)
    paid = {True: "while the pay is in arrears", False: "while the men are paid"}
    bits = [wars + " only" if r.get("wars") else "",
            " or ".join(r.get("types") or []) + " forces only" if r.get("types") else "",
            f"{r['min_men']} men or more" if r.get("min_men") else "",
            f"{r['max_men']} men or fewer" if r.get("max_men") else "",
            "among " + " or ".join(r["if_locals"]) + " people" if r.get("if_locals") else "",
            paid.get(r.get("if_unpaid"), ""),
            " or ".join({"cold_wet": "cold and wet", "warm": "warm", "hot": "hot"}[w] for w in r.get("if_weather") or []) + " weather" if r.get("if_weather") else "",
            "in " + " or ".join(r["if_when"]) if r.get("if_when") else ""]
    return "; ".join(b for b in bits if b)


def _camp_state_table(d: Data, rows: list) -> str:
    out, lo = [], 1
    for r in rows:
        text = r["text"] + (f" *{r['hook']}*" if r.get("hook") else "")
        choice = "; a choice (below)" if r.get("choice") else ""
        eff = "nothing" if r.get("quiet") else _camp_effects(d, r) + choice
        out.append([_span(lo, r["to"]), text, eff.strip("; ") or "a hook for the GM", _camp_when(d, r) or "—"])
        lo = r["to"] + 1
    return _md(["d100", "Event", "What it does", "Only"], out)


def _choice_option(d: Data, o: dict, default: str) -> str:
    """One option of a choice: its label, effects, check and rolls."""
    bits = [_camp_effects(d, o)]
    c = o.get("check")
    if c:
        fail = _camp_effects(d, c.get("failure") or {})
        bits.append(f"{c['skill'].capitalize()}, {c['diff']}: success {_camp_effects(d, c.get('success') or {}) or 'nothing'}" + (f", failure {fail}" if fail else ""))
    for r in o.get("rolls") or []:
        yes, no = _camp_effects(d, r.get("yes") or {}), _camp_effects(d, r.get("no") or {})
        bits.append(f"{r['chance']}%: {yes or 'nothing'}" + (f", else {no}" if no else ""))
    eff = "; ".join(b for b in bits if b)
    return f"**{o['label']}**{' (default)' if o['id'] == default else ''}{': ' + eff if eff else ''}"


def _camp_tables(d: Data, keep) -> dict:
    """The camp events' paper tables: each era's three tables and its courts-martial and choices
    (era tables, for the period books), and the flogging bands (the Rules')."""
    E, names = d.events, {e: d.teams[e]["name"] for e in d.teams}
    eras = {e: x for e, x in E["eras"].items() if keep(e)}
    out = {f"camp_events_{e}": _camp_era_events(d, x["camp"]) for e, x in eras.items() if x.get("camp")}
    out["courts_martial"] = _md(["Era", "d100", "Offence", "Flogged", "Lashes sentenced", "Otherwise"],
                                [[names.get(e, e), *row] for e, x in eras.items() if x.get("court_martial") for row in _cm_rows(x["court_martial"])])
    out["punishments"] = _md(["Era", "d100", "Punishment", "Strain"],
                             [[names.get(e, e), *row] for e, x in eras.items() for row in _punish_rows(d, (x.get("court_martial") or {}).get("punishments") or [])])
    out["camp_choices"] = _md(["Era", "When", "The question", "Options"],
                              [[names.get(e, e), c.get("when") or _choice_row_text(x, cid), c["ask"], "<br>".join(_choice_option(d, o, c["default"]) for o in c["options"])]
                               for e, x in eras.items() for cid, c in (x.get("choices") or {}).items()])
    if E.get("flogging"):
        out["flogging"] = _flogging_table(E["flogging"])
    return out


def _camp_era_events(d: Data, camp: dict) -> str:
    """An era's three camp tables, each with its chance."""
    st, parts = d.events["camp"]["states"], []
    for k in ("out", "near", "in"):
        T = camp.get(k)
        if T:
            every = "once a week" if k == "out" else "each night"
            parts.append(f"**{st[k]['name']}**: {T['chance']}% {every}, then d100:\n\n{_camp_state_table(d, T['rows'])}")
    return "\n\n".join(parts)


def _cm_rows(cm: dict) -> list:
    """An era's offences, d100, with its flogged chance and what else a trial ends in."""
    rows, lo = [], 1
    for o in cm["offences"]:
        lashes = f"{o['lashes'][0]}–{o['lashes'][1]}" if o.get("lashes") else "—"
        other = "a punishment (below)" if cm.get("punishments") else cm.get("otherwise", "not flogged")
        rows.append([_span(lo, o["to"]), o["name"].capitalize(), f"{cm['flogged']}%" if cm["flogged"] else "—", lashes, other])
        lo = o["to"] + 1
    return rows


def _punish_rows(d: Data, pun: list) -> list:
    """An era's punishments without flogging, d100, with the Strain each gives the man."""
    SX, rows, lo = (d.stress or {}).get("sources") or {}, [], 1
    for p in pun:
        strain = f"+{SX[p['stress']]['strain']:g}" if p.get("stress") in SX else "—"
        rows.append([_span(lo, p["to"]), p["text"][:1].upper() + p["text"][1:], strain])
        lo = p["to"] + 1
    return rows


def _flogging_table(flog: dict) -> str:
    lo, rows = 1, []
    for b in flog["bands"]:
        rows.append([f"{lo}–{b['lashes']}", b["step"].capitalize(), b["inf"]])
        lo = b["lashes"] + 1
    return _md(["Lashes given", "His back on the wound track", "Infection risk"], rows)


def _choice_row_text(x: dict, cid: str) -> str:
    """The camp row that offers a choice."""
    for T in (x.get("camp") or {}).values():
        for r in T["rows"]:
            if r.get("choice") == cid:
                return r["text"]
    return cid


def _reliability_tables(d: Data) -> dict:
    """Stoppages and unfit vehicles by war (units.yaml reliability)."""
    R = d.units.get("reliability") or {}
    S, unfit = R.get("stoppage") or {}, R.get("unfit") or {}
    def fire(rates):
        own = [f"{d.weapons[w]['name'].lower()} {rates[w]}%" for w in S.get("weapons", []) if w in rates]
        return f"{rates.get('all', 0)}%" + (f" ({'; '.join(own)})" if own else "")
    wars = list(dict.fromkeys([*(S.get("by_war") or {}), *unfit]))
    rows = [[w, fire((S.get("by_war") or {}).get(w) or {}), f"{unfit[w]}%" if w in unfit else "—"] for w in wars]
    return {"reliability": _md(["War", "Automatic fire lost to stoppages", "Vehicles unfit as the battle begins"], rows)}


def _weather_tables(d: Data) -> dict:
    WX = d.weather
    wet = WX["battle"]["string_wet"]
    conds = [[c["name"], _sight(c.get("visibility")), _off(wet[c["wet"]])] for c in WX["conditions"].values()]
    winds = [[w["name"], _off(w["missile"]), _off(w["firearm"]), f"±{w['reach']}%" if w["reach"] else "—"] for w in WX["winds"]]
    mf = WX["battle"]["misfire"]
    fire = [[k.capitalize(), *[f"{v}%" if v else "—" for v in mf[k]]] for k in mf]
    fat = [[f["name"], _off(f["penalty"]), f"{f['march']}%"] for f in WX["fatigue"]["levels"]]
    light = [[x["name"], _sight(x["sight"]), _off(x["aim"])] for x in WX["light"]["levels"].values()]
    return {"conditions": _md(["Weather", "Can aim to", "Bows and crossbows"], conds),
            "winds": _md(["Wind", "Bows, slings, thrown", "Firearms", "Range bands with or into it"], winds),
            "misfire": _md(["Ignition", "Dry", "Rain or snow", "Heavy rain, storm, blizzard"], fire),
            "fatigue": _md(["Fatigue", "Attack and defence", "Marching speed"], fat),
            "light": _md(["Light", "Can see to aim", "Aimed fire"], light)}


def _needs(c: dict) -> str:
    """What a camp needs: tools, a village or town, or nothing."""
    if c.get("tools"):
        return "tools"
    return ", ".join(c["terrain"]) if c.get("terrain") else "—"


def _off(x) -> str:
    """'−20%' for a penalty, '—' for none."""
    return f"−{x}%" if x else "—"


def _sign(x: int) -> str:
    """+10, −20, 0."""
    if x > 0:
        return f"+{x}"
    return f"−{-x}" if x < 0 else "0"


def _sight(hexes) -> str:
    """Battle-map hexes (2 m) a man can see to aim, in yards and metres; '—' for no limit."""
    return "no limit" if hexes is None else f"{round(hexes * 2 * 1.0936):,} yards ({hexes * 2:,} m)"


def _cross(x, w: dict | None = None) -> str:
    """How a work is crossed: its movement cost, or how it is opened when it cannot be."""
    if x is not None:
        deep = (w or {}).get("deep")
        return (f"+{x} movement" if x else "free") + (f" (+{deep} where marked deep, without ladders)" if deep else "")
    w = w or {}
    if w.get("breach"):
        return "cannot be crossed (breach it)"
    if w.get("charge") or w.get("shelled"):
        return "cannot be crossed (ladders" + (", not short ones" if w.get("tall") else "") + "; from 1914, charges or heavy shells)"
    return "cannot be crossed"


def _state_text(st: dict) -> str:
    if st.get("out"):
        return "Takes no part: no attack, no defence"
    if st.get("defence"):
        return f"No attack; −{st['defence']}% to his defence"
    return "No attack; he may move and defend"


def _per_round(v: float) -> str:
    if not v:
        return "none"
    if v < 1:
        return f"{round(v * 10)} a minute"
    return f"{v:g} a round"


def _impair_rows(d: Data) -> list:
    V, rows = d.wounds["vocabulary"]["impair"], []
    for k, r in d.wounds["combat"]["impair"].items():
        if "weapon_arm" in r or "shield_arm" in r:
            for arm in ("weapon_arm", "shield_arm"):
                e = r.get(arm, {})
                rows.append([f"{k.replace('_', ' ').capitalize()} ({arm.replace('_', ' ')})", V.get(k, ""), _neg(e.get("attack")), _neg(e.get("defence"))])
        else:
            rows.append([k.replace("_", " ").capitalize(), V.get(k, ""), _neg(r.get("attack")), _neg(r.get("defence"))])
    return rows


def _neg(x) -> str:
    return f"−{x}%" if x else "—"


def _track_rows(d: Data) -> list:
    F, rows = d.disease["in_fight"], []
    for s in d.disease["steps"]:
        r = F.get(s, {})
        bits = ([f"−{r['penalty']}% to attack and defence"] if r.get("penalty") else []) + (["cannot run"] if r.get("no_run") else []) \
            + (["crawls only"] if r.get("crawl") else []) + (["defends only"] if r.get("defend_only") else []) + (["too ill to fight"] if r.get("out") else [])
        rows.append([s.capitalize(), ", ".join(bits) or "—"])
    return rows


def _ranges(rows: list) -> list:
    out, lo = [], 1
    for r in rows:
        out.append(f"{lo:02d}–{r['to'] % 100:02d}")
        lo = r["to"] + 1
    return out


def _md(head: list, rows: list) -> str:
    return "\n".join(["| " + " | ".join(map(str, head)) + " |", "|" + "---|" * len(head)]
                     + ["| " + " | ".join(map(str, r)) + " |" for r in rows])


# ---------- the running example ----------

def example(d: Data) -> dict:
    """The retinue on the Towton road: a team made with seeded dice, and one fight worked
    through with the game's own rules and chosen dice (each die is given in the text)."""
    from .team import make_team
    from .units import SeededDice
    team = make_team(d, "medieval", "england", "retinue", "roll", SeededDice(3))
    lead, arch = team[0], next(c for c in team if c["career"] == "archer")
    leech = max(team, key=lambda c: c["skills"].get("leechcraft", 0))
    names = {s["id"]: s["name"] for s in d.teams["medieval"]["skills"]}
    ex = {"lead": lead["name"], "arch": arch["name"], "arch_first": arch["name"].split()[0], "leech": leech["name"],
          "leech_skill": leech["skills"]["leechcraft"], "leech_career": _career(d, leech)}
    s = arch["stats"]
    ex.update({f"a_{k}": v for k, v in s.items()}, a_bow=arch["attack"], a_def=arch["defence"], a_terms=arch["terms"], a_age=arch["age"],
              a_origin=arch["origin"].lower(), a_trait=arch["trait"].lower(), a_drawback=arch["drawback"].lower(),
              a_blood=d.wounds["tracking"]["blood_pool"] + (s["end"] - 50) // d.wounds["combat"]["characteristics"]["blood"]["per"],
              a_init=s["agi"] // d.wounds["combat"]["characteristics"]["initiative"]["agi_per"],
              a_events=" and ".join(e.rstrip(".").lower() for e in arch["events"]),
              a_skills=", ".join(f"{names[k]} {arch['skills'][k]}" for k in ("bow", "dodge", "fieldcraft", "stealth")))
    pool = d.wounds["tracking"]["blood_pool"]
    ex["a_blood_note"] = (f"His Endurance is low, and it shows in a fight: his **Blood** is {ex['a_blood']}, not the usual {pool}"
                          if ex["a_blood"] < pool else
                          f"His Endurance is {'high' if ex['a_blood'] > pool else 'ordinary'}: his **Blood** is {ex['a_blood']}"
                          + (f", above the usual {pool}" if ex["a_blood"] > pool else ", the usual pool"))
    surgeon = leech["career"] == "barber_surgeon"
    ex["leech_who"] = (f"its barber-surgeon's, {leech['name']}'s" if surgeon
                       else f"not its barber-surgeon's but {leech['name']}'s, the {ex['leech_career']}")
    if not 19 <= ex["leech_skill"] < 41:
        raise ValueError(f"rule book example: the tourniquet rolls 41 (fails) and 19 (holds), but the leech's skill is {ex['leech_skill']}")
    ex["a_origin"] = _article(ex["a_origin"])
    ex["qs_men"] = _quick_men(d, team)
    ex.update(_shot(d, arch), **_cut(d, arch), **_camp(d, arch, leech))
    return ex


def _wind_cold(d: Data) -> dict:
    """Shooting into the wind and fighting in the cold (weather.yaml winds, cold)."""
    W = {w["id"]: w for w in d.weather["winds"]}
    L = d.weather["cold"]["levels"]
    out = {"w_into_strong": W["strong"]["into_wind"], "w_into_gale": W["gale"]["into_wind"]}
    for k in ("hard", "bitter"):
        out.update({f"w_{k}": L[k]["below"], f"w_{k}_f": round(L[k]["below"] * 9 / 5 + 32), f"w_{k}_name": L[k]["name"].lower(),
                    f"w_{k}_jam": L[k]["jam"], f"w_{k}_move": L[k]["move"]})
    return out


def _article(phrase: str) -> str:
    """'novice who left the cloister' -> 'a novice who left the cloister' (unless it has one)."""
    first = phrase.split()[0] if phrase else ""
    if first in ("a", "an", "the") or first.endswith("'s"):
        return phrase
    return ("an " if first[:1] in "aeiou" else "a ") + phrase


def _choose_weapons(d: Data) -> str:
    """The cut-and-thrust weapons (weapons.yaml choose), named for the text: 'sword, bill or spear'."""
    names = sorted({w.get("short", w["name"]).lower() for w in d.weapons.values() if w.get("choose")})
    return ", ".join(names[:-1]) + " or " + names[-1] if len(names) > 1 else "".join(names)


def _quick_men(d: Data, team: list) -> str:
    """The quick start's six men (the running example's retinue), as a Markdown table: what the
    roller shows on their cards."""
    per, pool = d.wounds["combat"]["characteristics"]["blood"]["per"], d.wounds["tracking"]["blood_pool"]
    rows = ["| Man | Career | Weapon | Attack | Defence | Blood |", "| --- | --- | --- | --- | --- | --- |"]
    for c in team:
        lead = " (leads)" if c.get("leader") else ""
        rows.append(f"| {c['name']}{lead} | {_career(d, c).capitalize()} | {d.weapons[c['weapon']]['name'].split(' (')[0]} | "
                    f"{c['attack']} | {c['defence']} | {pool + (c['stats']['end'] - 50) // per} |")
    return "\n".join(rows)


def _career(d: Data, c: dict) -> str:
    return next(x["name"] for x in d.teams["medieval"]["careers"] if x["id"] == c["career"]).lower()


def _severity(d: Data, margin: int, critical: bool = False) -> str:
    b = d.wounds["combat"]["margin_bands"]["default"]
    if critical or margin >= b["critical"]:
        return "critical"
    return "serious" if margin >= b["serious"] else "light"


def _shot(d: Data, arch: dict) -> dict:
    """His arrow at a Lancastrian billman: a hit, the jack, the stop check."""
    q, roll, droll = d.units["quality"]["regular"], 21, 61
    margin = arch["attack"] - roll
    sev = _severity(d, margin)
    loc, mech, kit = "chest_l", "pierce", "jack_sallet"
    layers = armor_at(d, kit, loc)
    steps = sum(armor_steps(d, m, mech, arch["weapon"]) for m, _, _ in layers)
    raw = sum(armor_steps(d, m, mech, None) for m, _, _ in layers)
    sev2 = reduce_severity(sev, steps)
    fx = compose_wound(d, loc, mech, sev2)
    SC, sroll = d.wounds["combat"]["stop_check"], 47
    st = C.stop_check(d, q["nerve"], sev2, fx["pain"], sroll, 1.0, bool(fx.get("shock")))
    target = st["target"]
    return {"s_roll": roll, "s_margin": margin, "s_sev": sev, "s_def": q["defence"], "s_droll": droll, "s_loc": d.loc[loc]["name"].lower(),
            "s_raw": raw, "s_steps": steps, "s_after": sev2, "s_bleed": fx["bleed"], "s_pain": fx["pain"],
            "s_impair": ", ".join(fx["impair"]) or "none", "s_lethal": fx["lethal"], "s_nerve": q["nerve"], "s_target": target,
            "s_sroll": sroll, "s_by": st["fail_by"], "s_state": d.wounds["combat"]["states"][st["state"]]["name"].lower(),
            "s_rounds": next(r["rounds"] for r in SC["results"] if r["state"] == st["state"]),
            "s_attack": q["attack"]}


def _cut(d: Data, arch: dict) -> dict:
    """A billman's blow on him: the thigh opened, the tourniquet, what it costs him."""
    q, roll, droll = d.units["quality"]["regular"], 22, 58
    margin = q["attack"] - roll
    sev = _severity(d, margin)
    loc, mech = "thigh_r", "cut"
    fx = compose_wound(d, loc, mech, reduce_severity(sev, 0))
    T = d.wounds["tracking"]
    blood = d.wounds["tracking"]["blood_pool"] + (arch["stats"]["end"] - 50) // d.wounds["combat"]["characteristics"]["blood"]["per"]
    per = T["bleed_per_round"][fx["bleed"]]
    left = blood - 2 * per
    p = C.penalties(d, [{"loc": loc, "fx": fx}], left / blood, "R")
    th = next(t for t in sorted(T["thresholds"], key=lambda t: t["at"]) if left / blood <= t["at"]) if left / blood <= max(t["at"] for t in T["thresholds"]) else None
    MV = d.wounds["combat"]["move"]
    return {"c_attack": q["attack"], "c_roll": roll, "c_margin": margin, "c_sev": sev, "c_droll": droll, "c_loc": d.loc[loc]["name"].lower(),
            "c_bleed": fx["bleed"], "c_pain": fx["pain"], "c_impair": ", ".join(fx["impair"]) or "none", "c_lethal": fx["lethal"],
            "c_shock": "does not" if not fx.get("shock") else "does", "c_per": f"{per:g}", "c_rounds_dead": math.ceil(blood / per),
            "c_left": f"{left:g}", "c_blood": blood, "c_th": th["effect"].split(":")[0].lower() if th else "steady",
            "c_patt": p["attack"], "c_pdef": p["defence"], "c_adv": MV["advance"] // 2, "c_run": MV["run"] // 2,
            "c_infection": fx["infection"]}


def _camp(d: Data, arch: dict, leech: dict) -> dict:
    """Carried to camp: the wound on the track and its weekly checks."""
    DZ, R = d.disease, d.disease["recovery"]
    end, bonus = arch["stats"]["end"], leech["skills"]["leechcraft"] // 10
    target = end + R["care"]["field"] + R["activity"]["rest"] + bonus - DZ["wounds"]["wound"]["virulence"]
    big = R["big"]                                    # a success by this much is two steps
    r1 = target - big // 2                            # week one: one step (serious to mending)
    r2 = min(30, target)                              # week two: mending to healed
    if not (0 <= target - r1 < big and 1 <= r1 <= 100 and 0 <= target - r2 and 1 <= r2):
        raise ValueError(f"rule book example: the camp checks no longer fit their text (target {target})")
    fever = DZ["wounds"]["fever_chance"]["medium"] + DZ["wounds"]["fever_care"]["field"] - bonus
    blood = d.wounds["tracking"]["blood_pool"] + (end - 50) // d.wounds["combat"]["characteristics"]["blood"]["per"]
    return {"k_end": end, "k_bonus": bonus, "k_target": target, "k_r1": r1, "k_m1": target - r1, "k_r2": r2, "k_m2": target - r2,
            "k_start": DZ["wounds"]["start"]["serious"], "k_fever": fever, "k_froll": 64, "k_blood": blood}


# ---------- building the page ----------

def _fill(text: str, vals: dict, tabs: dict, where: str) -> str:
    def one(m):
        key = m.group(1)
        if key.startswith("table:"):
            if key[6:] not in tabs:
                raise ValueError(f"{where}: no table {key[6:]}")
            return tabs[key[6:]]
        node = vals
        for part in key.split("."):
            if not isinstance(node, dict) or part not in node:
                raise ValueError(f"{where}: no value for {{{{{key}}}}}")
            node = node[part]
        return str(node)
    return PLACE.sub(one, text)


def render(d: Data, root: Path) -> str:
    """dist/rules.html: the Rules (books.render_rules: the chapters, with each era's figures in
    its period book or Other periods)."""
    from . import books
    return books.render_rules(d, root, books.load_books(d, root))


HEAD = re.compile(r'<h([12]) id="([^"]+)">(.*?)</h\1>', re.S)
EXAMPLE = re.compile(r'<div class="admonition example">.*?</div>', re.S)
BOLD = re.compile(r"<strong>(.*?)</strong>", re.S)


def index_terms(html: str) -> dict:
    """{term: [(section id, section title)]}: each term set in bold in the book's text (not in
    the worked examples), under the nearest chapter or section heading before it. Numbers,
    dice and lead-ins of more than five words are left out; a lead-in's full stop, a step's
    number ("2. Origin.") and a leading article are dropped."""
    text = EXAMPLE.sub("", html)
    marks = sorted([(m.start(), "h", m.group(2), re.sub("<[^>]+>", "", m.group(3)).strip()) for m in HEAD.finditer(text)]
                   + [(m.start(), "b", re.sub("<[^>]+>", "", m.group(1)).strip(), None) for m in BOLD.finditer(text)])
    out, here = {}, None
    for _, kind, a, b in marks:
        if kind == "h":
            here = (a, b)
            continue
        term = _term(a)
        if term and here and here not in out.setdefault(term, []):
            out[term].append(here)
    return out


def _term(raw: str) -> str | None:
    """A bold run as an index term, or None (numbers, dice, long phrases)."""
    t = re.sub(r"^(\d+\.\s*|(a|an|the)\s+)", "", raw.strip(), flags=re.I).strip().rstrip(".:").strip()
    if not t or len(t.split()) > 5 or re.fullmatch(r"[\d%+\-–—\s,.d×x/()]+", t) or (t[0] == "d" and t[1:2].isdigit()):
        return None
    return t[0].upper() + t[1:]


def index_html(html: str) -> str:
    """The book's index: its terms (index_terms), A to Z, each linking to the sections it is in."""
    terms = index_terms(html)
    if not terms:
        return ""
    rows, letter = [], None
    for term in sorted(terms, key=lambda t: (t.casefold(), t)):
        if term[0].upper() != letter:
            letter = term[0].upper()
            rows.append(f'<h3 class="ix-letter">{letter}</h3>')
        links = ", ".join(f'<a href="#{sid}">{title}</a>' for sid, title in terms[term])
        rows.append(f'<p class="ix"><b>{term}</b>: {links}</p>')
    return '\n<h1 id="index">Index</h1>\n<div class="index">\n' + "\n".join(rows) + "\n</div>\n"
