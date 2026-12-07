#!/usr/bin/env python3
"""score9 corpus registry reader (corpora.tsv next to this file). usage: corpora.py {all|fresh|dirs|expect KEY SCENE|registry-line}
all: default score9 corpus list for SCORE9_HELDOUT (env, default t2h; t2r / t2q = the old modes); fresh: the fresh tuning keys, comma separated; dirs [GROUP]: 'key=dir' lines;
expect KEY SCENE: expected aligned seeds per scene (reads dir/{on,off}.seeds under $SCORE9_EVIDENCE for 'seeds')."""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))


def load(path=None):
    rows = []
    for ln in open(path or os.path.join(HERE, "corpora.tsv")):
        if not ln.strip() or ln.startswith("#"):
            continue
        k, d, e, g = ln.rstrip("\n").split("\t")
        rows.append({"key": k, "dir": d, "expect": e, "group": g})
    if len({r["key"] for r in rows}) != len(rows):
        raise ValueError("duplicate corpus key in corpora.tsv")
    return rows


def keys(group, rows=None):
    return [r["key"] for r in (rows or load()) if r["group"] == group]


def default_list(heldout, rows=None):
    rows = rows or load()
    return [r["key"] for r in rows if r["group"] in ("base", "one", "main") or (heldout in ("t2q", "t2h") and r["group"] in ("tune", "fresh"))]


def expect(key, scene, evidence=None, rows=None):
    r = next(r for r in (rows or load()) if r["key"] == key)
    e = r["expect"]
    if e == "seeds":
        try:
            return sum(1 for ln in open(os.path.join(evidence or os.environ.get("SCORE9_EVIDENCE", ""), r["dir"], f"{scene}.seeds")) if ln.strip())
        except OSError:
            return 28
    if "/" in e:
        on, off = e.split("/")
        return int(on if scene == "on" else off)
    return int(e)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "all":
        print(",".join(default_list((os.environ.get("SCORE9_HELDOUT") or "t2h").lower())))
    elif a[0] == "fresh":
        print(",".join(keys("fresh")))
    elif a[0] == "dirs":
        print("\n".join(f"{r['key']}={r['dir']}" for r in load() if len(a) < 2 or r["group"] == a[1]))
    elif a[0] == "expect":
        print(expect(a[1], a[2]))
    else:
        sys.exit("usage: corpora.py all|fresh|dirs|expect KEY SCENE")
