# aac2 (docs/aac2-apple-aac.md): every new SE twin vs its lossless recording: the Ogg, the old twin (OLD dir) and the new twin, Apple decode.
import sys, os, json, glob
from multiprocessing import Pool
import numpy as np
sys.path.insert(0, os.path.dirname(__file__)); from aac2Decode import ff, ca, lead, snr
AUD, OLD, WAV = sys.argv[1:4]
def one(w):
    st = os.path.basename(w)[:-4]; ref = ff(w, 32000); r = {"st": st}
    o = ff(f"{AUD}/{st}.ogg", 32000); r["ogg"] = snr(ref, o, lead(ref, o))
    n = ca(f"{AUD}/aac/{st}.m4a", 32000); r["new"] = snr(ref, n, lead(ref, n))
    if os.path.exists(f"{OLD}/aac/{st}.m4a"):
        x = ca(f"{OLD}/aac/{st}.m4a", 32000); r["old"] = snr(ref, x, lead(ref, x))
    return r
if __name__ == "__main__":
    with Pool(8) as p: rows = p.map(one, sorted(glob.glob(f"{WAV}/*.wav")), chunksize=8)
    json.dump(rows, open(os.environ.get("AAC2_OUT", "/tmp/aac2-selossless.json"), "w"))
    both = [r for r in rows if "old" in r]
    md = lambda k, rs: round(float(np.median([r[k] for r in rs])), 1)
    print("all", len(rows), "ogg", md("ogg", rows), "new", md("new", rows), "| with old", len(both), "old", md("old", both), "new", md("new", both))
    print("new below old:", sum(r["new"] < r["old"] for r in both), " new below ogg:", sum(r["new"] < r["ogg"] for r in rows), [ (r["st"], round(r["ogg"],1), round(r["new"],1)) for r in rows if r["new"] < r["ogg"]][:12])
    for st in ("se-176-panp63", "se-176-panm64", "se-005-nopan", "se-196-panp00"):
        r = next(r for r in rows if r["st"] == st); print(st, {k: round(v, 1) for k, v in r.items() if k != "st"})
