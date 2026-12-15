#!/usr/bin/env python3
"""mvs1 (docs/mvs1-called-move-sounds.md): ROM sound labs for the bodies Cmd_attackanimation animates under HITMARKER_NO_ANIMATIONS, Substitute and
Transform, in both scenes (Will-O-Wisp's are aud260's: tools/battle-lab/aud260-willowisp-<side>-on.json). Template =
snd3's (hpf4m-firespin-on: Lv50 Rattata vs Lv50 Rattata, overrides.parties). `player` = the player's Lv50 Rattata uses the move (four slots);
`opp` = the foe's Lv50 Rattata does. The other side's lead is a Lv25 Rattata with Seismic Toss x4 (always slower, so the move is the turn's
first body). ONE source of truth for the other side, mvs1-other-side.json (read here and by tools/integration/mvs1OtherSide.ts for the appTrace
stages): the default move/level, DERIVED: a move whose priority (src/data/gen/moves.json) is below `samePriorityBelow` (0) is the turn's last body
against a Seismic Toss foe, so the slower foe uses the same move (Vital Throw -1; Counter / Mirror Coat / Focus Punch / Roar / Whirlwind would too);
and `exceptions[<name>]` ({move?, level?}): Morning Sun's / Slack Off's foe is a Lv51 (faster), so its Seismic Toss damages the user first and the
heal has HP to restore. Add a new exception there, never in this file or appTrace.ts. One turn: A, A, 1100 frames. Writes tools/battle-lab/mvs1-<move>-<side>-<scene>.json; the app stages of the same names are
tools/compare/appTrace.ts mvs1Stages.  usage: mvs1Labs.py
"""
import json, os
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
tpl = json.load(open(os.path.join(root, "tools/battle-lab/hpf4m-firespin-on.json")))
OTHER = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "mvs1-other-side.json")))
PRIORITY = {m["id"]: m["priority"] for m in json.load(open(os.path.join(root, "src/data/gen/moves.json")))["moves"]}


def other_side(name: str, move: int) -> tuple:
    """(move, level) of the side that is not using the called move: the JSON default, the user's own move when its priority is below
    samePriorityBelow (a Seismic Toss foe would go first), then the JSON's per-name exception (tools/integration/mvs1OtherSide.ts is the TS twin)."""
    exc = OTHER["exceptions"].get(name, {})
    derived = move if PRIORITY.get(move, 0) < OTHER["samePriorityBelow"] else OTHER["default"]["move"]
    return exc.get("move", derived), exc.get("level", OTHER["default"]["level"])


MOVES = {"substitute": (164, ("on", "off")), "transform": (144, ("on", "off")), "eggbomb": (121, ("on",)), "bonerush": (198, ("on",)), "bubble": (145, ("on",)), "mudsport": (300, ("on",)), "assist": (274, ("on",)), "imprison": (286, ("on",)), "charge": (268, ("on",)), "lockon": (199, ("on",)), "sacredfire": (221, ("on",)), "blastburn": (307, ("on",)), "hydrocannon": (308, ("on",)), "frenzyplant": (338, ("on",)), "skullbash": (130, ("on",)), "leechlife": (141, ("on",)), "aeroblast": (177, ("on",)), "psychoboost": (354, ("on",)), "mindreader": (170, ("on",)), "bide": (117, ("on",)), "morningsun": (234, ("on",)), "pound": (1, ("on",)), "strength": (70, ("on",)), "tackle": (33, ("on",)), "cut": (15, ("on",)), "boneclub": (125, ("on",)), "hornattack": (30, ("on",)), "poisonsting": (40, ("on",)), "poisonpowder": (77, ("on",)), "jumpkick": (26, ("on",)), "constrict": (132, ("on",)), "scratch": (10, ("on",)), "vinewhip": (22, ("on",)), "armthrust": (292, ("on",)), "vitalthrow": (233, ("on",)), "poisongas": (139, ("on",)), "sharpen": (159, ("on",)), "meditate": (96, ("on",)), "slackoff": (303, ("on",)), "splash": (150, ("on",)), "camouflage": (293, ("on",)), "mist": (54, ("on",)), "conversion": (160, ("on",)), "growl": (45, ("on",)), "rage": (99, ("on",)), "furyattack": (31, ("on",)), "wingattack": (17, ("on",)), "iciclespear": (333, ("on",)), "thundershock": (84, ("on",)), "stringshot": (81, ("on",)), "kinesis": (134, ("on",)), "volttackle": (344, ("on",)), "powdersnow": (181, ("on",)), "bulletseed": (331, ("on",)), "watersport": (346, ("on",)), "waterfall": (127, ("on",)), "twister": (239, ("on",)), "weatherballnormal": (311, ("on",)), "weatherballfire": (311, ("on",)), "weatherballwater": (311, ("on",)), "weatherballsandstorm": (311, ("on",)), "weatherballice": (311, ("on",))}
TURN = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]


def weather_turns(side: str, turn1_frames: int = 1000) -> list:
    """Two turns: the player picks the 4th slot (the weather move) first; on turn 2 the player user goes back to slot 1 (the move), the player foe repeats the 4th."""
    seg = lambda n, b=(): {"frames": n, "buttons": list(b)}
    turn1 = [seg(2, ["A"]), seg(18), seg(2, ["RIGHT"]), seg(10), seg(2, ["DOWN"]), seg(10), seg(2, ["A"]), seg(turn1_frames)]
    turn2 = [seg(2, ["A"]), seg(18), seg(2, ["LEFT"]), seg(10), seg(2, ["UP"]), seg(10), seg(2, ["A"]), seg(600)] if side == "player" else [seg(2, ["A"]), seg(18), seg(2, ["A"]), seg(600)]
    return turn1 + turn2


def build(name: str, side: str, scene: str) -> str:
    sid = f"mvs1-{name}-{side}-{scene}"
    lab = json.loads(json.dumps(tpl))
    lab["profile"] = "battle-scene-on" if scene == "on" else "battle-scene-off"
    lab["seed"] = 1
    user, other = ("player", "opponent") if side == "player" else ("opponent", "player")
    for index, mon in enumerate(lab["overrides"]["parties"][user]):
        mon["moves"] = [MOVES[name][0]] * 4
        if index == 0 and name in OTHER.get("sharedMove", {}):
            mon["moves"][3] = OTHER["sharedMove"][name]
        teammate = OTHER.get("teammates", {}).get(name, {}).get(user)
        if index > 0 and teammate is not None:
            mon["moves"] = [teammate] * 4
        if name in OTHER.get("carriers", {}):
            mon["species"] = OTHER["carriers"][name]
    other_move, other_level = other_side(name, MOVES[name][0])
    lab["overrides"]["parties"][other][0]["moves"] = [other_move] * 4
    if name in OTHER.get("otherLastMove", {}):
        lab["overrides"]["parties"][other][0]["moves"][3] = OTHER["otherLastMove"][name]
    lab["overrides"]["parties"][other][0]["level"] = other_level
    lab["trace"]["segments"] = TURN
    if name in OTHER.get("weatherSetters", {}):
        lab["overrides"]["parties"]["player"][0]["moves"][3] = OTHER["weatherSetters"][name]
        lab["trace"]["segments"] = weather_turns(side, OTHER.get("weatherTurn1Frames", {}).get(name, 1000))
    json.dump(lab, open(os.path.join(root, f"tools/battle-lab/{sid}.json"), "w"))
    return sid


if __name__ == "__main__":
    for n, (_, scenes) in MOVES.items():
        for side in ("player", "opp"):
            for scene in scenes:
                print(build(n, side, scene))
