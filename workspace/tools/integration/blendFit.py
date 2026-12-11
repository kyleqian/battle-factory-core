"""Pure-Python fit of the ROM's uniform palette blend (no emulator needed; imported by blendProbe.py and tools/test_blend_probe.py).

BlendPalette (src/palette.c) writes gPlttBufferFaded[i] from gPlttBufferUnfaded[i] and one blend colour:
    chan = base + (((target - base) * coeff) >> 4)         per 5-bit channel, coeff 0..16, arithmetic shift
BeginNormalPaletteFade / BlendPalettes use the same formula. Colours are RGB555 words (r = bits 0-4, g = 5-9, b = 10-14).
"""
from __future__ import annotations

CHANNELS = 3


def split(color: int) -> tuple[int, int, int]:
    return color & 31, (color >> 5) & 31, (color >> 10) & 31


def join(r: int, g: int, b: int) -> int:
    return (r & 31) | ((g & 31) << 5) | ((b & 31) << 10)


def blend_channel(base: int, target: int, coeff: int) -> int:
    return base + (((target - base) * coeff) >> 4)


def blend_color(base: int, target: int, coeff: int) -> int:
    return join(*(blend_channel(b, t, coeff) for b, t in zip(split(base), split(target))))


def blend_palette(base: list[int], target: int, coeff: int) -> list[int]:
    return [blend_color(c, target, coeff) for c in base]


def channel_targets(bases: list[int], currents: list[int], coeff: int) -> set[int]:
    """Every 5-bit target t with blend_channel(b, t, coeff) == c for all (b, c)."""
    return {t for t in range(32) if all(blend_channel(b, t, coeff) == c for b, c in zip(bases, currents))}


def candidates(base: list[int], current: list[int]) -> dict[int, tuple[set[int], set[int], set[int]]]:
    """coeff (1..16) -> per-channel target sets, for every coeff under which `current` is a uniform blend of `base`."""
    base_ch = [split(c) for c in base]
    cur_ch = [split(c) for c in current]
    found = {}
    for k in range(1, 17):
        sets = tuple(channel_targets([b[i] for b in base_ch], [c[i] for c in cur_ch], k) for i in range(CHANNELS))
        if all(sets):
            found[k] = sets
    return found


def fit_series(frames: list[tuple[list[int], list[int]]]) -> dict:
    """Fit one palette slot over a run of (base, current) frames that share one blend target.

    Returns {"target": [r, g, b] (a list of values where a channel is under-determined), "targetColor": RGB555 or None,
    "frames": [per-frame {"coeff": int | None, "alt": [other fitting coeffs]}]}. coeff 0 = current == base;
    coeff None = no uniform blend of the shared target explains the frame.
    """
    per_frame = [candidates(b, c) if b != c else {} for b, c in frames]
    shared = [set(range(32)) for _ in range(CHANNELS)]
    votes = [[0] * 32 for _ in range(CHANNELS)]
    for (b, c), cand in zip(frames, per_frame):
        if b == c or not cand:
            continue
        for i in range(CHANNELS):
            union = set().union(*(s[i] for s in cand.values()))
            for t in union:
                votes[i][t] += 1
            shared[i] &= union
    for i in range(CHANNELS):  # a frame that is not a uniform blend must not empty the intersection: fall back to the most-voted targets
        if not shared[i]:
            best = max(votes[i])
            shared[i] = {t for t in range(32) if votes[i][t] == best} if best else set(range(32))
    out = []
    for (b, c), cand in zip(frames, per_frame):
        if b == c:
            out.append({"coeff": 0, "alt": []})
            continue
        ok = sorted(k for k, s in cand.items() if all(s[i] & shared[i] for i in range(CHANNELS)))
        out.append({"coeff": ok[0] if ok else None, "alt": ok[1:]})
    if not any(f["coeff"] for f in out):  # no frame differs from its base through a blend: there is no target to report
        return {"target": None, "targetColor": None, "frames": out}
    unique = [sorted(s) for s in shared]
    determined = all(len(u) == 1 for u in unique)
    return {
        "target": [u[0] if len(u) == 1 else ("any" if len(u) == 32 else u) for u in unique],
        "targetColor": join(*(u[0] for u in unique)) if determined else None,
        "frames": out,
    }
