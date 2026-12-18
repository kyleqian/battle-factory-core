# Every iPhone file: Apple (CoreAudio) decode lead must equal the manifest's leadSamples (the ffmpeg-measured bias the player applies);
# SNR vs the Ogg for the old file (git HEAD) and the new one.
import sys, os, json
from multiprocessing import Pool
import numpy as np
sys.path.insert(0, os.path.dirname(__file__)); from aac2Decode import ff, ca, lead, snr
AUD, OLD, BEFORE = sys.argv[1], sys.argv[2], sys.argv[3]
m = json.load(open(f"{AUD}/manifest.json")); before = json.load(open(BEFORE))
R = m["alt"]["sampleRates"]
def kind(f): return "cry" if f.startswith("cry-") else "se" if f.startswith("se-") else "song"
def one(f):
    rate = R[kind(f)]; a = ff(f"{AUD}/{f}", rate); p = "aac/" + f[:-4] + ".m4a"
    c = ca(f"{AUD}/{p}", rate); lc = lead(a, c)
    r = {"f": f, "kind": kind(f), "lead": m["alt"]["files"][p]["leadSamples"], "leadCA": lc, "new": snr(a, c, lc)}
    if os.path.exists(f"{OLD}/{p}"):
        o = ca(f"{OLD}/{p}", rate); lo = lead(a, o); r["old"] = snr(a, o, lo); r["oldLead"] = before["alt"]["files"][p]["leadSamples"]
    return r
if __name__ == "__main__":
    with Pool(8) as pool: rows = pool.map(one, sorted(m["files"]), chunksize=8)
    json.dump(rows, open(os.environ.get("AAC2_OUT", "/tmp/aac2-verify.json"), "w"))
    bad = [r for r in rows if abs(r["lead"] - r["leadCA"]) > 3]
    print("lead mismatches (Apple decode vs manifest, >3 samples):", len(bad), [(r["f"], r["lead"], r["leadCA"]) for r in bad[:10]])
    for k in ("se", "cry", "song"):
        rs = [r for r in rows if r["kind"] == k]; both = [r for r in rs if "old" in r]
        print(k, len(rs), "median old", round(float(np.median([r["old"] for r in both])), 1) if both else "-", "new", round(float(np.median([r["new"] for r in rs])), 1),
              "worse-than-old", sum(1 for r in both if r["new"] < r["old"] - 0.5), "min new", round(min(r["new"] for r in rs), 1))
