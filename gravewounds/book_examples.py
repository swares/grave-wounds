"""The period books' worked examples (templates/books/<book>/example.md): a team made with seeded
dice in each book's own era, and a fight worked through with the game's rules and chosen dice
(each die is given in the text). The Vietnam squad is rulebook_later.example; the Rules' own
retinue runs through the Rules. Values: gx (the Medieval Wars), hx (the Medieval Wars II), bx (the
Black-Powder Wars), ax (the Black-Powder Wars II), wx (the World Wars), rx (the World Wars II),
kx (Korea and Vietnam II), mx (the Late Wars), px (the Late Wars II)."""
from __future__ import annotations

from . import combat as C
from .engine import armor_at, armor_steps, compose_wound, cover_digit, meets_layer, reduce_severity
from . import rulebook_later as LATER
from .model import Data

LETHAL = {"none": "would not kill him by itself", "days": "would kill him in days", "hours": "would kill him in hours",
          "minutes": "would kill him in minutes", "rounds": "would kill him in a few rounds", "instant": "kills him outright"}
STATES = {"defend_only": "only defend", "stunned": "do nothing, stunned,", "out": "take no more part in the fight"}


def values(d: Data) -> dict:
    return {"gx": medieval(d), "hx": medieval_2(d), "bx": black_powder(d), "ax": black_powder_2(d), "wx": world_wars(d), "rx": world_wars_2(d), "kx": korea_vietnam_2(d), "mx": late_wars(d), "px": late_wars_2(d)}


# ---------- shared ----------

def _team(d: Data, era: str, region: str, template: str, careers: tuple, avoid: tuple = ()) -> tuple[dict, list]:
    """The first seeded team that has every named career and whose named men's first names
    and surnames all differ, none of them in `avoid` (names the battle's own leaders bear):
    (its template's entry, [leader, then one man per career])."""
    from .team import make_team
    from .units import SeededDice
    for seed in range(3, 300):
        team = make_team(d, era, region, template, "roll", SeededDice(seed))
        men = [team[0]] + [next((c for c in team[1:] if c["career"] == k), None) for k in careers]
        if None in men:
            continue
        if any(part in avoid for m in men for part in m["name"].split()):
            continue
        if all(len({m["name"].split()[i] for m in men}) == len(men) for i in (0, -1)):
            T = next(t for t in d.teams[era]["templates"] if t["id"] == template)
            if max(c["skills"].get("leechcraft", 0) for c in team) > men[-1]["skills"].get("leechcraft", 0):
                continue                              # the text has the last named man treat, as the best Leechcraft on the side
            return T, men
    raise ValueError(f"book example: no seeded {era} {template} has {careers} with different names")


def _place(d: Data, loc: str) -> str:
    """'Thigh (left)' -> 'left thigh'; 'Chest (left)' -> 'chest, on the left'."""
    name = d.loc[loc]["name"].lower()
    for side in ("left", "right"):
        if name.endswith(f" ({side})"):
            base = name[: -len(side) - 3]
            return f"{base}, on the {side}" if base in ("skull", "chest") else f"{side} {base}"
    return name


def _material(d: Data, mid: str) -> str:
    """'Steel helmet (M1, Brodie)' -> 'steel helmet'; 'Soft Kevlar (...)' -> 'soft Kevlar'."""
    name = d.armor["materials"][mid]["name"].split(" (")[0]
    return name[:1].lower() + name[1:]


def _steps(n: int) -> str:
    return "nothing" if not n else f"{n} step{'s' if n > 1 else ''}"


def _man(c: dict, key: str) -> dict:
    return {key: c["name"], f"{key}_first": c["name"].split()[0], f"{key}_terms": c["terms"], f"{key}_age": c["age"],
            f"{key}_att": c["attack"], f"{key}_def": c["defence"], f"{key}_nerve": c["nerve"]}


def _career(d: Data, era: str, cid: str) -> str:
    return next(x["name"] for x in d.teams[era]["careers"] if x["id"] == cid)


def _hit(d: Data, p: str, attack: int, roll: int, droll: int, defence: int, wid: str, loc: str, mech: str,
         kit: str | None, man: dict, sroll: int) -> dict:
    """One blow worked through: the attack, the defence, the armour, the wound, the stop check
    and the Blood, as keys `p`_... for the text."""
    hit = C.attack_roll(d, attack, roll)
    if not hit["hit"] or C.defence_roll(defence, droll)["defended"]:
        raise ValueError(f"book example {p}: the blow must hit and not be defended ({attack}/{roll}, {defence}/{droll})")
    zone = d.loc[loc]["zone"]
    sev = C.margin_severity(d, hit["margin"], hit["critical"], wid, zone)
    if C.is_graze(d, hit["margin"], hit["critical"]):
        raise ValueError(f"book example {p}: the blow only grazes")
    layers = armor_at(d, kit, loc)
    digit = cover_digit(roll, None)[0]
    layer = meets_layer(layers, digit) if layers else None
    steps = armor_steps(d, layer[0], mech, wid) if layer else 0
    after = reduce_severity(sev, steps)
    out = {"attack": attack, "roll": roll, "margin": hit["margin"], "sev": sev, "droll": droll, "def": defence,
           "loc": _place(d, loc), "digit": digit, "steps": steps, "after": after,
           "armour": _material(d, layer[0]) if layer else "nothing", "steps_text": _steps(steps)}
    band = d.wounds["combat"]["margin_bands"]
    b = next(x for x in band["ballistic"] if zone in x["zones"]) if d.weapons[wid].get("threat") else band["default"]
    out["band"] = b["serious"]
    if after != "stopped":
        fx = compose_wound(d, loc, mech, after)
        blood = C.blood_pool(d, man["stats"]["end"])
        per = d.wounds["tracking"]["bleed_per_round"][fx["bleed"]]
        st = C.stop_check(d, man["nerve"], after, fx["pain"], sroll, 1.0, bool(fx.get("shock")))
        out.update(bleed=fx["bleed"], pain=fx["pain"], lethal=LETHAL[fx["lethal"]],
                   fracture="It breaks the bone. " if fx.get("fracture") else "", impair=" and ".join(fx["impair"]) or "nothing", blood=blood, per=f"{per:g}",
                   rounds=int(blood // per) if per else 0, shock=bool(st), nerve=man["nerve"], sroll=sroll)
        if st:
            out.update(target=st["target"], passed=st["passed"],
                       result=("passes: he fights on" if st["passed"] else
                               f"fails by {st['fail_by']}: he can {STATES[st['state']]}"
                               + (f" for {st['rounds']} rounds" if st.get("rounds") else "")))
    return {f"{p}_{k}": v for k, v in out.items()}


def _expect(book: str, v: dict, **want) -> None:
    """The text tells these outcomes; fail the build if the rules or data now give others."""
    bad = {k: v.get(k) for k, x in want.items() if v.get(k) != x}
    if bad:
        raise ValueError(f"book example, {book}: the text expects {want}, the rules now give {bad}")


def _bind(d: Data, p: str, loc: str, mech: str, sev: str, how: str, skill: int, roll: int) -> dict:
    fx = compose_wound(d, loc, mech, sev)
    r = C.first_aid(d, how, fx, d.loc[loc]["zone"] in ("arms", "legs"), skill, roll)
    return {f"{p}_roll": roll, f"{p}_skill": skill, f"{p}_done": r["done"], f"{p}_from": fx["bleed"], f"{p}_after": r["bleed"],
            f"{p}_steps": d.wounds["combat"]["first_aid"]["bind"]}


# ---------- the Medieval Wars: a Gotland farmers' muster at Visby, 1361 ----------

def medieval(d: Data) -> dict:
    T, (lead, young, arch, fore) = _team(d, "medieval", "baltic", "muster", ("spearman", "archer", "forester"))
    U, Q, F = d.units, d.units["quality"], d.units["formations"]
    kit = d.armor["kits"][lead["kit"]]
    v = {**_man(lead, "lead"), **_man(young, "yng"), **_man(arch, "arc"), **_man(fore, "for"),
         "lead_cmd": lead["skills"]["command"], "lead_polearm": lead["skills"]["polearm"], "arc_bow": arch["skills"]["bow"],
         "for_skill": fore["skills"]["leechcraft"],
         "followers": sum(n for _, n in T["followers"]), "team": T["name"].lower(), "kit": kit["name"].split(": ")[-1].replace(", ", " and a "),
         "x_close": F["close"]["per_hex"], "x_xbow": U["missile"]["rate"]["crossbow"], "x_bow": U["missile"]["rate"]["bow"],
         "q_green": Q["green"]["nerve"], "q_vet": Q["veteran"]["attack"]}
    if armor_at(d, lead["kit"], "lower_leg_r"):
        raise ValueError("book example, the Medieval Wars: the text has the levy's legs bare")
    # A Danish bolt through the archer's mail coif, before the lines meet.
    v.update(_hit(d, "c", Q["regular"]["attack"], 23, 62, arch["defence"], "crossbow", "skull_l", "pierce", arch["kit"], arch, 40))
    # A man-at-arms' sword on the leader's head: the same coif turns the cut.
    v.update(_hit(d, "h", Q["veteran"]["attack"], 14, 88, lead["defence"], "sword", "skull_r", "cut", lead["kit"], lead, 30))
    # The same sword below the shield, into the youngest man's bare shin.
    v.update(_hit(d, "s", Q["veteran"]["attack"], 4, 81, young["defence"], "sword", "lower_leg_r", "cut", young["kit"], young, 55))
    v.update(_bind(d, "m", "lower_leg_r", "cut", v["s_after"], "bind", fore["skills"]["leechcraft"], 8))
    _expect("the Medieval Wars", v, c_steps=0, c_after="serious", c_shock=True, h_after="stopped", s_sev="critical",
            s_shock=True, m_done=True)
    return v


# ---------- the Medieval Wars II: a pilgrims' escort on the road to Hattin, 1187 ----------

def medieval_2(d: Data) -> dict:
    T, (lead, xb, sgt, bs) = _team(d, "medieval", "latin_east", "escort", ("crossbowman", "mounted_sergeant", "barber_surgeon"),
                                   avoid=("Raymond", "Guy", "Balian", "Gerard", "Reynald"))
    from . import prisoners as P
    Q, WX, SU = d.units["quality"], d.weather, d.supplies
    # The morning of 4 July: no water since Tur'an, a day's march in the heat, a night of fires and drums.
    heat = max((h["add"] for h in WX["fatigue"]["heat"] if 32 >= h["high_at_or_over"]), default=0)
    steps = SU["water"]["thirst_fatigue"] + heat + WX["fatigue"]["night"]["bad"]
    level = WX["fatigue"]["levels"][min(steps, len(WX["fatigue"]["levels"]) - 1)]
    pen = level["penalty"]
    v = {**_man(lead, "lead"), **_man(xb, "xb"), **_man(sgt, "sgt"), **_man(bs, "bs"),
         "lead_cmd": lead["skills"]["command"], "xb_skill": xb["skills"]["crossbow"], "bs_skill": bs["skills"]["leechcraft"],
         "followers": sum(n for _, n in T["followers"]), "team": T["name"].lower(),
         "sgt_kit": d.armor["kits"][sgt["kit"]]["name"].split(" (")[0].lower(), "xb_kit": d.armor["kits"][xb["kit"]]["name"].lower(),
         "f_thirst": SU["water"]["thirst_fatigue"], "f_heat": heat, "f_night": WX["fatigue"]["night"]["bad"], "f_steps": steps,
         "f_level": level["name"].lower(), "f_pen": pen, "f_march": level["march"], "water": SU["water"]["carried"]["medieval"],
         "water_need": next(w["l"] for w in SU["water"]["need"] if 32 <= w["upto"])}
    # A horse archer's arrow in the crossbowman's arm: he dodges tired.
    v.update(_hit(d, "a", Q["veteran"]["attack"], 26, 14, xb["defence"] - pen, "bow", "upper_arm_r", "pierce", xb["kit"], xb, 30))
    # Another at the sergeant's chest: the mail takes a step.
    v.update(_hit(d, "k", Q["veteran"]["attack"], 19, 30, sgt["defence"] - pen, "bow", "chest_l", "pierce", sgt["kit"], sgt, 44))
    v.update(_bind(d, "m", "upper_arm_r", "pierce", v["a_after"], "bind", bs["skills"]["leechcraft"], 17))
    cap = P.capture(d, "medieval", "ayyubid", ["wounded"], 63)
    ctx, CI = P.context(d, "medieval", "ayyubid"), d.prisoners["circumstances"]
    v.update(c_roll=cap["roll"], c_total=cap["total"], c_result=cap["result"], c_kill=ctx["capture"][0], c_strip=ctx["capture"][1],
             c_mod=CI["wounded"]["mod"], c_noq=CI["no_quarter"]["mod"],
             c_text={"killed": "killed out of hand", "stripped": "stripped and robbed, but alive", "held": "held, with his things"}[cap["result"]])
    _expect("the Medieval Wars II", v, a_after="serious", a_shock=False, k_steps=1, k_after="light", m_done=True, c_result="stripped")
    if pen <= 0 or not (v["a_def"] < v["a_droll"] <= xb["defence"]):
        raise ValueError("book example, the Medieval Wars II: the text has the crossbowman tired, and dodging the arrow fresh")
    return v


# ---------- the Black-Powder Wars: a British company at Albuera, 1811 ----------

def black_powder(d: Data) -> dict:
    T, (lead, sgt, line, surgeon) = _team(d, "horse_musket", "british_pen", "company", ("sergeant", "line", "surgeon"))
    WX, Q = d.weather, d.units["quality"]
    mf = WX["battle"]["misfire"][d.weapons["musket_smoothbore"]["ignition"]]
    storm = WX["conditions"]["storm"]
    v = {**_man(lead, "lead"), **_man(sgt, "sgt"), **_man(line, "line"), **_man(surgeon, "sur"),
         "lead_cmd": lead["skills"]["command"], "line_bayonet": line["skills"]["bayonet"],
         "sur_skill": surgeon["skills"]["leechcraft"], "sur_career": _career(d, "horse_musket", "surgeon").lower(),
         "followers": sum(n for _, n in T["followers"]), "team": T["name"].lower(),
         "mf_rain": mf[1], "mf_storm": mf[2], "storm_sight": LATER._sight(d, storm["visibility"]),
         "lance_reach": d.weapons["lance"]["reach"], "bayonet_reach": d.weapons["bayonet"]["reach"], "kit": d.armor["kits"][line["kit"]]["name"].lower()}
    # The lancer's thrust at the sergeant, from behind as the line breaks.
    v.update(_hit(d, "l", Q["veteran"]["attack"], 14, 47, sgt["defence"], "lance", "back_upper", "pierce", sgt["kit"], sgt, 31))
    # A French musket ball in the line man's thigh, at the volley before the storm.
    v.update(_hit(d, "b", Q["regular"]["attack"], 12, 71, line["defence"], "musket_smoothbore", "thigh_l", "ballistic", line["kit"], line, 40))
    v.update(_bind(d, "m", "thigh_l", "ballistic", v["b_after"], "bind", surgeon["skills"]["leechcraft"], 11))
    _expect("the Black-Powder Wars", v, l_shock=False, b_shock=True, m_done=True)
    return v


# ---------- the Black-Powder Wars II: a Confederate squad in the Sunken Road, Antietam, 1862 ----------

ANTIETAM = ("William", "Max", "Dwight", "Nathan", "Israel", "Thomas", "John", "Francis", "Robert", "George", "Richard",
            "Winfield", "Alfred", "Daniel", "Hill", "Gordon", "Rodes", "Anderson", "French", "Weber", "Morris", "Kimball",
            "Meagher", "Caldwell", "Barlow", "Richardson", "Lightfoot", "Colquitt", "Hancock")


def black_powder_2(d: Data) -> dict:
    T, (lead, inf, st) = _team(d, "civil_war", "confederacy", "squad", ("infantry", "steward"), avoid=ANTIETAM)
    Q, W = d.units["quality"], d.works["hex_works"]["trench"]
    v = {**_man(lead, "lead"), **_man(inf, "inf"), **_man(st, "st"),
         "lead_cmd": lead["skills"]["command"], "st_skill": st["skills"]["leechcraft"], "inf_rifle": inf["attack"],
         "followers": sum(n for _, n in T["followers"]), "team": T["name"].lower(),
         "x_cover": W["cover_here"], "x_rate": d.units["missile"]["rate"]["rifle_musket"]}
    bands = d.wounds["combat"]["margin_bands"]["ballistic"]
    v["band_limb"] = next(b["serious"] for b in bands if "legs" in b["zones"])
    # A Union ball in the line man's face as he rises over the bank to fire.
    v.update(_hit(d, "f", Q["regular"]["attack"], 27, 80, inf["defence"], "rifle_musket", "face", "ballistic", inf["kit"], inf, 40))
    # Barlow's men fire along the lane: a ball in the sergeant's shoulder.
    v.update(_hit(d, "e", Q["veteran"]["attack"], 8, 61, lead["defence"], "rifle_musket", "shoulder_r", "ballistic", lead["kit"], lead, 40))
    v.update(_bind(d, "m", "face", "ballistic", v["f_after"], "bind", st["skills"]["leechcraft"], 12))
    _expect("the Black-Powder Wars II", v, f_sev="serious", f_shock=True, f_passed=True, e_sev="serious", e_shock=True,
            e_passed=False, m_done=True)
    if v["f_margin"] >= v["band_limb"]:
        raise ValueError("book example, the Black-Powder Wars II: the text has the face ball too light to be serious in a limb")
    return v


# ---------- the World Wars II: an airborne stick at the Arnhem road bridge, 1944 ----------

ARNHEM = ("John", "Frost", "Digby", "Freddie", "Gough", "Viktor", "Gräbner", "Gerald", "Lathbury", "Eric", "Mackay")


def world_wars_2(d: Data) -> dict:
    from . import prisoners as P
    T, (lead, para, at, med) = _team(d, "wwii", "commonwealth", "airborne", ("paratrooper", "grenadier", "medic"), avoid=ARNHEM)
    Q, U = d.units["quality"], d.units
    A = U["aftermath"]
    v = {**_man(lead, "lead"), **_man(para, "para"), **_man(at, "at"), **_man(med, "med"),
         "lead_cmd": lead["skills"]["command"], "med_skill": med["skills"]["leechcraft"],
         "followers": sum(n for _, n in T["followers"]), "team": T["name"].lower(),
         "kit": d.armor["kits"][lead["kit"]]["name"].split(" (")[0].lower().removesuffix(" only"),
         "ev_motor": A["medevac"]["kinds"]["motor"]["hours"]}
    # A half-track's machine gun at the paratrooper in an upper window.
    v.update(_hit(d, "g", Q["veteran"]["attack"], 22, 85, para["defence"], "machine_gun", "upper_arm_l", "ballistic", para["kit"], para, 40))
    # A panzergrenadier's rifle at the lieutenant crossing the street.
    v.update(_hit(d, "r", Q["veteran"]["attack"], 19, 63, lead["defence"], "rifle_service", "thigh_r", "ballistic", lead["kit"], lead, 40))
    v.update(_bind(d, "m", "thigh_r", "ballistic", v["r_after"], "bind", med["skills"]["leechcraft"], 30))
    # Three days later, the truce: the wounded go to the Germans.
    CI = d.prisoners["circumstances"]
    cap = P.capture(d, "wwii", "west", ["surrendered", "wounded"], 47)
    ctx = P.context(d, "wwii", "west")
    v.update(c_roll=cap["roll"], c_total=cap["total"], c_result=cap["result"], c_kill=ctx["capture"][0],
             c_strip=ctx["capture"][1], c_sur=-CI["surrendered"]["mod"], c_wnd=CI["wounded"]["mod"], c_ctx=ctx["name"],
             c_hazard=f"{ctx['hazard']:g}")
    _expect("the World Wars II", v, g_sev="serious", g_shock=True, g_passed=True, r_sev="serious", r_shock=True,
            r_passed=False, m_done=True, c_result="held")
    return v


# ---------- the World Wars: a Newfoundland section at Beaumont-Hamel, 1916 ----------

def world_wars(d: Data) -> dict:
    T, (lead, rif, bomber, sb) = _team(d, "wwi", "newfoundland", "section", ("rifleman", "bomber", "stretcher_bearer"))
    U, Q = d.units, d.units["quality"]
    MG = U["machine_guns"]
    v = {**_man(lead, "lead"), **_man(rif, "rif"), **_man(bomber, "bomb"), **_man(sb, "sb"),
         "lead_cmd": lead["skills"]["command"], "sb_skill": sb["skills"]["leechcraft"],
         "sb_career": _career(d, "wwi", "stretcher_bearer").lower(), "followers": sum(n for _, n in T["followers"]),
         "team": T["name"].lower(), "kit": d.armor["kits"][rif["kit"]]["name"].split(" (")[0].lower(),
         "x_mg": U["missile"]["rate"]["machine_gun"], "x_aimed": round(1 / MG["tempo"]),
         "x_ext": U["formations"]["extended"]["per_hex"], "x_move": U["formations"]["extended"]["move"],
         "i_attack": U["indirect"]["attack"], "x_prone": U["suppression"]["prone"]}
    # A machine-gun round into the rifleman's thigh as he crosses the open.
    v.update(_hit(d, "g", Q["veteran"]["attack"], 9, 66, rif["defence"], "machine_gun", "thigh_r", "ballistic", rif["kit"], rif, 45))
    # A shell fragment on the bomber's helmet (and what it would have done to his face).
    v.update(_hit(d, "s", U["indirect"]["attack"], 31, 88, bomber["defence"], "mortar_artillery", "skull_l", "ballistic", bomber["kit"], bomber, 20))
    v["s_crit"] = next(b["critical"] for b in d.wounds["combat"]["margin_bands"]["ballistic"] if "head" in b["zones"])
    raw = C.margin_severity(d, U["indirect"]["attack"] - 31, False, "mortar_artillery", "head")
    v["s_rifle"] = _steps(armor_steps(d, "steel_helmet", "ballistic", "rifle_service"))
    v["s_raw"] = raw
    v.update(_bind(d, "m", "thigh_r", "ballistic", v["g_after"], "bind", sb["skills"]["leechcraft"], 23))
    _expect("the World Wars", v, g_shock=True, s_shock=True, s_sev="critical", s_after="serious", m_done=True)
    return v


# ---------- Korea and Vietnam II: a Gloster section on Hill 235, the Imjin, 1951 ----------

IMJIN = ("James", "Carne", "Mike", "Harvey", "Anthony", "Farrar-Hockley", "Tom", "Brodie")


def korea_vietnam_2(d: Data) -> dict:
    T, (lead, mg, rif, med) = _team(d, "korea", "commonwealth", "squad", ("machine_gunner", "rifleman", "medic"), avoid=IMJIN)
    Q, U = d.units["quality"], d.units
    L, H = d.weather["light"]["levels"], U["heroes"]
    v = {**_man(lead, "lead"), **_man(mg, "mg"), **_man(rif, "rif"), **_man(med, "med"),
         "lead_cmd": lead["skills"]["command"], "med_skill": med["skills"]["leechcraft"],
         "followers": sum(n for _, n in T["followers"]), "team": T["name"].lower(),
         "kit": d.armor["kits"][lead["kit"]]["name"].split(" (")[0].lower().removesuffix(" only"),
         "n_sight": LATER._sight(d, L["night"]["sight"]), "n_aim": L["night"]["aim"], "n_dusk_aim": L["dusk"]["aim"],
         "i_attack": U["indirect"]["attack"], "h_bearers": H["bearers"], "h_quarter": H["quarter"]["Korea"]}
    # A Chinese grenade into the Bren pit: a fragment in the gunner's forearm.
    v.update(_hit(d, "g", Q["veteran"]["attack"], 24, 90, mg["defence"], "hand_grenade", "forearm_r", "ballistic", mg["kit"], mg, 35))
    # The battalion's own guns, called down on the hill: a fragment in the section leader's leg.
    v.update(_hit(d, "s", U["indirect"]["attack"], 28, 95, lead["defence"], "mortar_artillery", "lower_leg_r", "ballistic", lead["kit"], lead, 35))
    v.update(_bind(d, "m", "lower_leg_r", "ballistic", v["s_after"], "bind", med["skills"]["leechcraft"], 22))
    _expect("Korea and Vietnam II", v, g_sev="serious", g_passed=True, s_sev="serious", s_passed=True, m_done=True)
    if "leg" not in v["s_impair"] or "leg" not in H["lamed"]:
        raise ValueError("book example, Korea and Vietnam II: the text has the section leader lamed")
    return v


# ---------- the Late Wars II: a 3 Para section on Mount Longdon, 1982 ----------

LONGDON = ("Hew", "Pike", "Mike", "Argue", "David", "Collett", "Ian", "McKay", "Carlos", "Carrizo-Salvadores", "Jonathan",
           "Shaw", "Juan", "Baldini", "Enrique", "Neirotti", "Raúl", "González", "Castañeda", "Milne")


def late_wars_2(d: Data) -> dict:
    T, (lead, mg, rif, med) = _team(d, "modern", "uk_1982", "section", ("machine_gunner", "rifleman", "medic"), avoid=LONGDON)
    Q, U, L = d.units["quality"], d.units, d.weather["light"]
    dark, star = L["levels"]["night"], L["night_vision"]["devices"]["starlight"]
    A = U["aftermath"]
    v = {**_man(lead, "lead"), **_man(mg, "mg"), **_man(rif, "rif"), **_man(med, "med"),
         "lead_cmd": lead["skills"]["command"], "med_skill": med["skills"]["leechcraft"],
         "followers": sum(n for _, n in T["followers"]), "team": T["name"].lower(),
         "kit": d.armor["kits"][lead["kit"]]["name"].split(" (")[0].lower().removesuffix(" only"),
         "n_sight": LATER._sight(d, dark["sight"]), "n_aim": dark["aim"], "s_name": star["name"].split(" (")[0].lower(),
         "s_sight": LATER._sight(d, star["sight"]), "s_aim": star["aim"],
         "ev_heli": A["medevac"]["kinds"]["helicopter"]["hours"], "ev_camp": A["saved"]["hours"]["field"]}
    # The marines' heavy machine gun, through a starlight scope, at the rifleman.
    v.update(_hit(d, "g", Q["regular"]["attack"] - star["aim"], 17, 90, rif["defence"], "machine_gun", "chest_r", "ballistic", rif["kit"], rif, 30))
    v["g_base"] = Q["regular"]["attack"]
    # A conscript's bayonet in the trenches on Fly Half.
    v.update(_hit(d, "b", Q["green"]["attack"], 12, 77, lead["defence"], "bayonet", "forearm_l", "pierce", lead["kit"], lead, 30))
    v.update(_bind(d, "m", "chest_r", "ballistic", v["g_after"], "bind", med["skills"]["leechcraft"], 14))
    _expect("the Late Wars II", v, g_sev="serious", g_passed=True, g_lethal=LETHAL["hours"], b_sev="serious", b_shock=False, m_done=True)
    return v


# ---------- the Late Wars: a US section at Combat Outpost Keating, 2009 ----------

def late_wars(d: Data) -> dict:
    T, (lead, mg, gren, medic) = _team(d, "modern", "us_2005", "section", ("machine_gunner", "grenadier", "medic"))
    U, Q = d.units, d.units["quality"]
    I = U["indirect"]
    GS, G = I["kinds"]["gunship"], I["air"]["ground_fire"]
    kit = mg["kit"]
    layers = armor_at(d, kit, "chest_l")
    v = {**_man(lead, "lead"), **_man(mg, "mg"), **_man(gren, "gren"), **_man(medic, "med"),
         "lead_cmd": lead["skills"]["command"], "med_skill": medic["skills"]["leechcraft"],
         "followers": sum(n for _, n in T["followers"]), "team": T["name"].lower(), "kit": d.armor["kits"][kit]["name"].split(" (")[0],
         "plate_cover": layers[0][2] // 10, "x_seen": U["hidden"]["seen"], "x_mg_seen": U["hidden"]["mg_seen"],
         "a_gs_rate": GS["rate"], "a_gs_rounds": GS["rounds"], "a_mg": f"{G['mg']:g}", "a_exposed": GS["exposed"],
         "a_danger": f"{I['air']['fac']['danger']} hexes ({I['air']['fac']['danger'] * 2} m)",
         "ev_heli": U["aftermath"]["medevac"]["kinds"]["helicopter"]["hours"]}
    # A PKM round at the gunner's chest: the 3 of the roll meets the plate.
    v.update(_hit(d, "p", Q["regular"]["attack"], 23, 52, mg["defence"], "machine_gun", "chest_l", "ballistic", kit, mg, 50))
    # The same round read at a 7 would have met the soft vest beside the plate.
    soft = meets_layer(layers, 7)
    v["p_soft"] = _material(d, soft[0])
    n = armor_steps(d, soft[0], "ballistic", "machine_gun")
    v["p_soft_steps"] = _steps(n)
    v["p_soft_after"] = reduce_severity(v["p_sev"], n)
    # An RPG's fragment into the grenadier's leg, below the vest.
    v.update(_hit(d, "r", Q["regular"]["attack"], 8, 74, gren["defence"], "rpg", "thigh_l", "ballistic", gren["kit"], gren, 61))
    v.update(_bind(d, "t", "thigh_l", "ballistic", v["r_after"], "tourniquet", medic["skills"]["leechcraft"], 19))
    _expect("the Late Wars", v, p_after="stopped", r_shock=True, t_done=True, t_after=0)
    if v["p_soft_after"] == "stopped":
        raise ValueError("book example, the Late Wars: the text has the soft vest fail to stop the round")
    return v
