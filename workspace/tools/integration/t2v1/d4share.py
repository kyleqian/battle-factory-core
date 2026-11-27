#!/usr/bin/env python3
"""t2v1: D4 share (|step| <= 2) per scene from t2k11/detail.py outputs. usage: d4share.py DETAIL_FILE... -> per file: mass / windows by |step| bucket, summed over its classes."""
import re, sys
for f in sys.argv[1:]:
    t = {}
    for ln in open(f):
        m = re.match(r"\s*\|step\| (<=2|3-5|>5)\s*: mass\s+(\d+) win\s+(\d+)", ln)
        if m:
            a = t.setdefault(m.group(1), [0, 0]); a[0] += int(m.group(2)); a[1] += int(m.group(3))
    tot = sum(v[0] for v in t.values())
    print(f, {k: tuple(v) for k, v in t.items()}, "total", tot, "D4 share %.0f%%" % (100 * t.get("<=2", [0])[0] / max(tot, 1)))
