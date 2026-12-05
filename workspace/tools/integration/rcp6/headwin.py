import sys, os
# usage: headwin.py SCENE  (T2K4_DIR=an dir) -> windows whose changing row is a pre-move asleep head (SE 197 / SLP) with the previous cause
__file__ = os.path.abspath("tools/integration/t2k4/step.py")
exec(open(__file__).read().split("if __name__")[0])
sc = sys.argv[1]
for r in steps(sc):
    c = cause(r, sc)
    if r["step"] and ("197" in c or "SNORE" in c or "SLP" in c or "ASLEEP" in c.upper()):
        print(r["seed"], r["si"], "step", r["step"], "off", r["off"], "cause", c, "prev", r.get("prevc"))
