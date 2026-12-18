#!/usr/bin/env python3
"""snd4: engine-only sweep over labCompare captures. usage: snd4_sweep.py ROMROOT OUT TAG SCENE LAB... [--seeds A:B] [--fix SEEDFILE]
For each LAB (ROMROOT/<lab>/ holds the ROM capture of labCompare --scene both) run the engine with ENGINE_RNG_SEED n (--reuse-rom) until its SE rows pair with the ROM's with 0 missing / 0 extra
(the ROM's contact-ability proc roll is its own: the engine seed only has to make the same roll); --fix reuses the chosen seeds (the before run). One JSON line per lab to OUT/TAG.jsonl:
seed, SUMMARY / PRINTS counts + mass, and the rows SE_FAINT / the status animation SE / the next tray (SE 114) with ROM, ENG and ENG-ROM."""
import json, os, re, subprocess, sys

ROW = re.compile(r"^\s*se\s+(\d+)\s+ROM\s+(\S+)\s+ENG\s+(\S+)")
SUM = re.compile(r"SUMMARY \S+: exact (\d+) / offset (\d+) / missing (\d+) / extra (\d+), mass (\d+)")
PRT = re.compile(r"PRINTS \S+: exact (\d+) / offset (\d+) / missing (\d+) / extra (\d+), mass (\d+)")


def num(x):
    return None if x == "--" else int(x)


def run(rom, out, lab, scene, seed):
    d = os.path.join(out, f"{lab}.{scene}.s{seed}")
    cmd = ["nice", "-n", "10", "tools/integration/labCompare.sh", "--scene", scene, "--engine-seed", str(seed), "--reuse-rom", "--rom-from", os.path.join(rom, lab), "--out", d, "--ignore-ids", "", "--frames", "2600", lab]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    t = os.path.join(d, f"{lab}.{scene}.table.txt")
    txt = open(t).read() if os.path.exists(t) else ""
    s = open(os.path.join(d, "summary.txt")).read() if os.path.exists(os.path.join(d, "summary.txt")) else ""
    m, p = SUM.search(s), PRT.search(s)
    if not m:
        return None
    rows = []
    for line in txt.splitlines():
        r = ROW.match(line)
        if r:
            rows.append((int(r.group(1)), num(r.group(2)), num(r.group(3))))
    return {"seed": seed, "summary": [int(x) for x in m.groups()], "prints": [int(x) for x in p.groups()] if p else None, "rows": rows}


def digest(rows):
    out = {}
    faint = next((r for r in rows if r[0] == 16), None)
    if faint:
        out["faint"] = [faint[1], faint[2]]
    for r in rows:
        if faint and r[0] not in (5, 15, 16, 114) and (r[1] or r[2] or 0) > (faint[1] or 0) and "status" not in out:
            out["status"] = [r[0], r[1], r[2]]
        if r[0] == 114 and "tray" not in out and faint and (r[1] or 0) > faint[1]:
            out["tray"] = [r[1], r[2]]
    return out


def main():
    a = sys.argv[1:]
    seeds = range(0, 24)
    fix = {}
    if "--seeds" in a:
        i = a.index("--seeds"); lo, hi = a[i + 1].split(":"); seeds = range(int(lo), int(hi) + 1); del a[i:i + 2]
    if "--fix" in a:
        i = a.index("--fix"); fix = {(j["lab"], j["scene"]): j["seed"] for j in map(json.loads, open(a[i + 1]))}; del a[i:i + 2]
    rom, out, tag, scene, labs = a[0], a[1], a[2], a[3], a[4:]
    os.makedirs(out, exist_ok=True)
    path = os.path.join(out, f"{tag}.jsonl")
    done = {(j["lab"], j["scene"]) for j in map(json.loads, open(path))} if os.path.exists(path) else set()
    with open(path, "a") as f:
        for lab in labs:
            if (lab, scene) in done:
                continue
            best = None
            for n in ([fix[(lab, scene)]] if (lab, scene) in fix else seeds):
                r = run(rom, out, lab, scene, n)
                if r is None:
                    continue
                fa = digest(r["rows"]).get("faint")
                key = (r["summary"][2] + r["summary"][3], abs(fa[1] - fa[0]) if fa and None not in fa else 9999, r["summary"][4])
                if best is None or key < best[0]:
                    best = (key, r)
                if key[0] == 0 and key[1] == 0 and (lab, scene) not in fix and "--first" not in a:
                    break
            if best:
                r = best[1]
                f.write(json.dumps({"lab": lab, "scene": scene, "seed": r["seed"], "summary": r["summary"], "prints": r["prints"], **digest(r["rows"])}) + "\n"); f.flush()


main()
