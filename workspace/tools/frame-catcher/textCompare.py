#!/usr/bin/env python3
"""Frame catcher, battle text check (fcl1): the battle messages the ROM prints (rom/timeline.json "texts": gDisplayedStringBattle when
the message window's printer starts, from the first action menu on) against the engine's (engineStates.mjs's .texts.json: each resolution's
command lines), as word streams. Prints the differing stretches. Exit status 1 when the streams differ.

  python3 tools/frame-catcher/textCompare.py ENGINE_STATES.json RUNDIR"""
import difflib, json, re, sys
from pathlib import Path

PUNCT = {0x00: " ", 0xAB: "!", 0xAC: "?", 0xAD: ".", 0xAE: "-", 0xB4: "'", 0xB8: ",", 0xBA: "/", 0xF0: ":", 0x1B: "é", 0xB0: "…", 0xB1: '"', 0xB2: '"',
         0xB5: "♂", 0xB6: "♀", 0xB7: "$", 0xB9: "÷", 0xAF: "·", 0xB3: "'", 0x5C: "(", 0x5D: ")"}


def decode(raw):
    out = []
    for v in raw:
        if v == 0xFF: break
        if v in PUNCT: out.append(PUNCT[v])
        elif 0xA1 <= v <= 0xAA: out.append(str(v - 0xA1))
        elif 0xBB <= v <= 0xD4: out.append(chr(65 + v - 0xBB))
        elif 0xD5 <= v <= 0xEE: out.append(chr(97 + v - 0xD5))
        elif v in (0xFA, 0xFB, 0xFE): out.append(" ")
        elif v == 0xFC: out.append(" ")  # a control code and its argument(s): colour / pause; rare in battle messages
        else: out.append(f"<{v:02X}>")
    return "".join(out)


def words(s):
    s = s.replace("’", "'").replace("‘", "'")
    return re.findall(r"\S+", s)


eng_texts = json.loads(Path(sys.argv[1].replace(".json", "") + ".texts.json").read_text())
eng_states = json.loads(Path(sys.argv[1]).read_text())
rom = json.loads((Path(sys.argv[2]) / "rom" / "timeline.json").read_text())
fr = lambda m: m["frame"] if isinstance(m, dict) else m[0]  # (fcl2: a state is an object; the fcl1 files held arrays)
rom_first = fr(rom["actionMenuStates"][0]) if rom["actionMenuStates"] else 0
# The engine's resolution keeps the lines of the turn before it when it is caught again, so an episode that begins with the one before it
# is either a carry-over (only its tail is new) or a turn that happens to repeat the same lines. The ROM decides: the turn's window
# (between its action menus) prints all the repeated lines again, in order, only when the turn is a repeat.
import bisect
menus = [fr(m) for m in eng_states]
rom_menus = [fr(m) for m in rom["actionMenuStates"]]
rom_lines = [(f, decode(bytes.fromhex(h)).strip()) for f, h in rom["texts"]]


def repeats_on_rom(frame, lines):
    k = bisect.bisect_right(menus, frame)
    lo = rom_menus[k - 1] if 0 < k <= len(rom_menus) else 0
    hi = rom_menus[k] if k < len(rom_menus) else 10**9
    it = iter(t for f, t in rom_lines if lo <= f < hi)
    return all(any(t == line.replace("’", "'") for t in it) for line in lines)


eng_w = []
prev, prev_frame = [], 0
for frame, cmds in eng_texts:
    grew = prev and cmds[:len(prev)] == prev
    if grew and any(prev_frame < m <= frame for m in menus) and repeats_on_rom(frame, [c for c in prev if c]): grew = False
    new = cmds[len(prev):] if grew else cmds
    prev, prev_frame = cmds, frame
    for c in new:
        eng_w += [(w, frame) for w in words(c)]
rom_w = []
last = None
for frame, h in rom["texts"]:
    if frame < rom_first: continue
    s = decode(bytes.fromhex(h))
    # the ROM's printer restarts on the same string (a button wait re-prints it); a send-out line starts with control codes; the forfeit
    # prompt and the "Items can't be used" line are menus, not battle messages
    if last is not None and bisect.bisect_right(rom_menus, frame) != last[1]: last = None  # a repeat only counts inside one turn
    if (last and s == last[0]) or "<" in s or "forfeit" in s or "Items can't" in s or re.match(r"What will .* do\?", s.strip()): last = (s, bisect.bisect_right(rom_menus, frame)); continue
    last = (s, bisect.bisect_right(rom_menus, frame))
    rom_w += [(w, frame) for w in words(s)]
a, b = [w for w, _ in eng_w], [w for w, _ in rom_w]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
bad = 0
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal": continue
    bad += 1
    ctx = " ".join(a[max(0, i1 - 6):i1])
    print(f"{tag}: ours f{eng_w[i1][1] if i1 < len(eng_w) else '-'} {' '.join(a[i1:i2])!r} / ROM f{rom_w[j1][1] if j1 < len(rom_w) else '-'} {' '.join(b[j1:j2])!r}   after: ...{ctx}")
print(f"{len(a)} words ours, {len(b)} words ROM, {bad} differing stretches")
if "--line" in sys.argv:  # one line for report.md (run.sh): the verdict, and where the stretches are
    Path(sys.argv[sys.argv.index("--line") + 1]).write_text(
        (f"same, {len(a)} words" if not bad else f"{bad} differing stretches in {len(a)} words (text.txt; the README lists the known noise: speeches, the cut last turn, menu refusals)") + "\n")
sys.exit(1 if bad else 0)
