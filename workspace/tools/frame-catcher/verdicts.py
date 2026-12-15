#!/usr/bin/env python3
"""Frame catcher: one verdict line per trace of a run.sh batch (tlp8): trace id, gameplay verdict, menus compared, sound differences.
  verdicts.py OUTDIR      prints the lines and writes them to OUTDIR/verdicts.txt (run.sh calls it after summary.py)."""
import json, sys
from pathlib import Path


def read_json(path):
    return json.loads(path.read_text()) if path.exists() else None


def verdict_line(d):
    f, g = read_json(d / "findings.json"), read_json(d / "gameplay.json")
    if f is None:
        why = next(((d / n).read_text().strip().splitlines()[0] for n in ("skipped.txt", "failed.txt") if (d / n).exists() and (d / n).read_text().strip()), "no findings.json")
        return f"verdict {d.name}: {'skipped' if (d / 'skipped.txt').exists() else 'FAILED'} ({why})"
    if g is None:
        gameplay = "gameplay not run"
    elif g["verdict"] == "nothing compared":
        gameplay = "gameplay nothing compared"
    elif g["verdict"] == "different":
        gameplay = f"gameplay DIFFERENT ({g['differingMenus']} differing)"
    else:
        gameplay = f"gameplay {g['verdict']}"
    menus = f"{g['compared']}/{g['engineMenus']} menus compared" if g is not None else f"{f['driver']['anchors'][0]}/{f['driver']['anchors'][1]} menus followed"
    pics = len([x for x in f["pictureDifferences"] if x["pixels"] > 8])
    return f"verdict {d.name}: {gameplay}; {menus}; sound differences {len(f['soundDifferences'])}; picture diffs {pics}"


def verdict_lines(out):
    return [verdict_line(d) for d in sorted(p for p in Path(out).iterdir() if p.is_dir() and not p.name.startswith("."))]


if __name__ == "__main__":
    lines = verdict_lines(sys.argv[1])
    (Path(sys.argv[1]) / "verdicts.txt").write_text("\n".join(lines) + ("\n" if lines else ""))
    print("\n".join(lines))
