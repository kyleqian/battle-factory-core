#!/usr/bin/env python3
"""pin1b: ROM-side send-in -> stat-down SE (245) deltas over a corpus dir. usage: romIntimidate.py CORPUS_DIR [SCENE...] ; reads <seed>-<scene>.snd.json only (ROM events); prints per 245 row preceded by an SE 15 / cry within 300 frames."""
import json, glob, os, sys
D = sys.argv[1]; scenes = sys.argv[2:] or ["on", "off"]
for sc in scenes:
    for f in sorted(glob.glob(f"{D}/*-{sc}.snd.json")):
        seed = os.path.basename(f).split("-")[0]
        try: ev = json.load(open(f))["events"]
        except Exception: continue
        for i, e in enumerate(ev):
            if e["kind"] == "se" and e["id"] == 245:
                prev = [x for x in ev[:i] if x["frame"] >= e["frame"] - 400 and ((x["kind"] == "se" and x["id"] == 15) or x["kind"] == "cry")]
                # last SE15 and last cry
                s15 = [x for x in prev if x["kind"] == "se"]; cr = [x for x in prev if x["kind"] == "cry"]
                print(sc, seed, "f", e["frame"], "pan", e.get("pan"),
                      "se15", (e["frame"] - s15[-1]["frame"]) if s15 else None,
                      "cry", ((e["frame"] - cr[-1]["frame"]), cr[-1].get("id")) if cr else None,
                      "nxt", [(x["frame"] - e["frame"], x["kind"], x["id"]) for x in ev[i+1:i+4]])
