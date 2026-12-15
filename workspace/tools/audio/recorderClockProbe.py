#!/usr/bin/env python3
"""arc1 probe: what does a soundRecorder.py recording depend on besides the ROM sound? (docs/aac1-aac-quality.md "arc1")

  /srv/pokebench/vendor/mgba-venv/bin/python tools/audio/recorderClockProbe.py ASSET_LIST.json REF_RAW_DIR OUT.json
      [--clock ISO[,ISO...]] [--keys se:15:none,...] [--history] [--snap-frames 0,1,2,3] [--save DIR]

Every condition boots its own oracle (the recorder's Recorder class, unchanged) and records the keys exactly as soundRecorder.py main()
does. Conditions: `--clock` sets oracle.emerald_core.RTC_START (the emulated real-time clock the bootstrap runs under; aud244a ran before
rtc1 pinned it, so its clock was the process start time), `--history` records the keys in several orders / after idle frames inside one
session, `--snap-frames N` runs N extra frames after the silent baseline before the snapshot. Each recording is compared to REF_RAW_DIR
(the aud244a raw WAVs): bit-exact, or best aligned SNR within +-64 samples.
"""
import argparse, array, json, sys, wave
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import soundRecorder as sr  # noqa: E402  (redirects fd 1 to MGBA_LOG; sr.say writes the report)

DEFAULT_KEYS = "se:15:none,se:16:63,se:5:none,se:13:63,se:139:-63,cry:19:NORMAL,cry:95:WEAK"


def load_wav(path):
    with wave.open(str(path)) as w:
        n, ch = w.getnframes(), w.getnchannels()
        return np.frombuffer(w.readframes(n), dtype=np.int16).reshape(n, ch).astype(np.float64)


def snr_aligned(ref, test, maxlag=64):
    best = (None, -1e9)
    for lag in range(-maxlag, maxlag + 1):
        a, b = (ref[lag:], test) if lag >= 0 else (ref, test[-lag:])
        n = min(len(a), len(b))
        if n < 100:
            continue
        a, b = a[:n], b[:n]
        e = float(np.sum((a - b) ** 2))
        s = 99.0 if e == 0 else 10 * np.log10(float(np.sum(a ** 2)) / e)
        if s > best[1]:
            best = (lag, s)
    return best


def rows_of(assets, keys):
    out = {}
    for r in assets["se"]:
        out[sr.key_of("se", r)] = ("se", r)
    for r in assets["cry"]:
        out[sr.key_of("cry", r)] = ("cry", r)
    return [(k, *out[k]) for k in keys]


def capture(rec, kind, row, idle=0, pre=0):
    """One recording as soundRecorder.py main() makes it; `idle` frames are run between the state load and the call, `pre` frames before the state load."""
    rec.rate = sr.DEFAULT_RATE if kind == "se" else 13379
    if kind == "se":
        via = row["vias"][0]
        start = (lambda: rec.call("PlaySE", (row["id"],))) if via == "PlaySE" else (lambda: rec.call(via, (row["id"], row["pan"] & 0xFF)))
    else:
        start = lambda: rec.call("PlayCryInternal", (row["species"], 0, sr.CRY_VOLUME, sr.CRY_PRIORITY), (sr.CRY_MODE_ID[row["mode"]],))

    def start_after_idle():
        for _ in range(idle):
            rec.frame()
        start()

    for _ in range(pre):
        rec.frame()
    data, frame_samples, first_inactive, capped = rec.record(start_after_idle, players=kind == "se")
    trimmed, onset = sr.trim_tail(data)
    if kind == "se":
        pcm = np.array(trimmed, dtype=np.int16).reshape(-1, 2)
    else:
        pcm = np.array([(trimmed[i] + trimmed[i + 1]) // 2 for i in range(0, len(trimmed), 2)], dtype=np.int16).reshape(-1, 1)
    return pcm, {"onset": onset, "frames": first_inactive, "len": len(pcm)}


def make_recorder(clock, snap_frames=0):
    import emerald_core
    if clock:
        import datetime
        emerald_core.RTC_START = datetime.datetime.fromisoformat(clock)
    rec = sr.Recorder(sr.DEFAULT_RATE)
    rec.prepare()
    if snap_frames:
        # re-snapshot after N more silent frames; prepare() ended with the output already silent
        rec.core.load_raw_state(rec.clean)
        for _ in range(snap_frames):
            rec.frame()
        rec.clean = bytes(sr.ffi.buffer(rec.core.save_raw_state()))
    return rec


def compare(pcm, ref_dir, key):
    stem = sr.file_stem(key)
    p = Path(ref_dir) / f"{stem}.wav"
    if not p.exists():
        return None
    ref = load_wav(p)
    exact = ref.shape == pcm.shape and bool(np.array_equal(ref, pcm))
    lag, snr = snr_aligned(ref.sum(axis=1), pcm.astype(np.float64).sum(axis=1))
    return {"exact": exact, "refLen": len(ref), "lag": lag, "snr": round(snr, 2)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("assets")
    ap.add_argument("ref")
    ap.add_argument("out")
    ap.add_argument("--clock", default="")
    ap.add_argument("--keys", default=DEFAULT_KEYS)
    ap.add_argument("--history", action="store_true")
    ap.add_argument("--snap-frames", default="")
    ap.add_argument("--phases", type=int, default=0, help="record each key after 0..N-1 extra emulated frames run before the state load")
    ap.add_argument("--save", default="")
    a = ap.parse_args()
    assets = json.loads(Path(a.assets).read_text())
    keys = a.keys.split(",")
    jobs = rows_of(assets, keys)
    results = {}
    save = Path(a.save) if a.save else None
    if save:
        save.mkdir(parents=True, exist_ok=True)

    def run(cond, rec, order, idle=0, pre=0):
        for k, kind, row in order:
            pcm, meta = capture(rec, kind, row, idle, pre)
            meta["vsRef"] = compare(pcm, a.ref, k)
            sha = __import__("hashlib").sha256(pcm.tobytes()).hexdigest()[:12]
            meta["sha"] = sha
            results.setdefault(cond, {}).setdefault(k, []).append(meta)
            if save:
                import soundRecorder
                soundRecorder.write_wav(save / f"{cond.replace(':', '_').replace('/', '_')}-{sr.file_stem(k)}.wav", array.array("h", pcm.reshape(-1).tolist()), pcm.shape[1], 26758 if kind == "se" else 13379)
            sr.say(cond, k, meta["sha"], meta["len"], meta["onset"], meta["vsRef"])

    clocks = a.clock.split(",") if a.clock else [""]
    snaps = [int(x) for x in a.snap_frames.split(",")] if a.snap_frames else [0]
    for clock in clocks:
        for sf in snaps:
            cond = f"clock={clock or 'default'}" + (f"/snap+{sf}" if sf else "")
            rec = make_recorder(clock, sf)
            run(cond, rec, jobs)
            for pre in range(a.phases):
                run(cond + f"/pre{pre}", rec, jobs, 0, pre)
            if a.history:
                run(cond + "/reversed", rec, jobs[::-1])
                run(cond + "/again-after-others", rec, jobs[:1])
                for idle in (1, 2, 5):
                    run(cond + f"/idle{idle}", rec, jobs, idle)
            Path(a.out).write_text(json.dumps(results, indent=1))
    sr._REPORT.flush()
    import os
    os._exit(0)


if __name__ == "__main__":
    main()
