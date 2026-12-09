#!/usr/bin/env python3
"""dd1: two fresh `npm run compare` runs (app engine vs the oracle :8012 replaying the Doom Desire battle-lab trace) per orientation -> receipt JSON.
usage: python3 tools/integration/dd1HitReceipt.py OUT.json SCRATCH_DIR  (run from workspace/; needs the oracle on :8012 and PIL)"""
import hashlib, json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageChops

TRACES = [
    ("dd1-hit-dense-on", "tools/compare/traces/dd1-hit-dense-on.json", (163, 41, 190, 71)),
    ("dd1-hit-dense-opp-on", "tools/compare/traces/dd1-hit-dense-opp-on.json", None),
]
out_path, scratch = Path(sys.argv[1]), Path(sys.argv[2])


def residuals(directory, mask):
    rows = []
    for oracle in sorted(directory.glob("oracle-*.png")):
        n = int(oracle.stem.split("-")[1])
        a = Image.open(oracle).convert("RGB")
        b = Image.open(directory / f"app-{n:05d}.png").convert("RGB")
        if mask:
            from PIL import ImageDraw
            for im in (a, b):
                ImageDraw.Draw(im).rectangle(mask, fill=(0, 0, 0))
        rows.append((n, sum(1 for v in ImageChops.difference(a, b).convert("L").getdata() if v)))
    return rows


receipt = {
    "schema": "dd1-doomdesire-hit-receipt/v1",
    "note": "General_DoomDesireHit (B_ANIM_DOOM_DESIRE_HIT) through the live Scene ON renderer: two fresh compare runs per orientation, per-frame residual pixels vs the ROM framebuffer. The opponent-target lab (dd1-dd-on) masks the foe's idle-bounce box (163,41,190,71): the compare route has no x2 history, the same pre-existing residual as wsh2.",
}
failed = False
for name, trace, mask in TRACES:
    runs = []
    for i in (1, 2):
        d = scratch / f"{name}-run{i}"
        d.mkdir(parents=True, exist_ok=True)
        subprocess.run(["nice", "-n", "10", "npm", "run", "compare", "--silent", "--", trace, str(d), "--summary"],
                       check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=590)
        runs.append(residuals(d, mask))
    digests = [hashlib.sha256(json.dumps(r).encode()).hexdigest() for r in runs]
    first = runs[0]
    exact = sum(1 for _, c in first if c == 0)
    receipt[name] = {
        "trace": trace, "mask": mask, "frames": len(first), "firstFrame": first[0][0], "lastFrame": first[-1][0],
        "exactFrames": exact, "residualFrames": [[n, c] for n, c in first if c], "freshRuns": 2,
        "digest": digests[0], "identical": digests[0] == digests[1],
    }
    print(name, f"{exact}/{len(first)} exact", "identical" if digests[0] == digests[1] else "DIFFER")
    failed = failed or digests[0] != digests[1]
out_path.write_text(json.dumps(receipt, indent=1) + "\n")
sys.exit(1 if failed else 0)
