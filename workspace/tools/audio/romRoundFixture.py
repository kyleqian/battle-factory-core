"""Round replay fixture (docs/parity-mac/round-replay.md, tests/parityMacRoundReplayFixtures.test.ts): one recorded real-ROM run, kept small enough for git.

Usage (cwd = workspace/): python3 tools/audio/romRoundFixture.py RUN NAME --note TEXT [--symbols 0|1|2] [--heard S,G] [--draft first|strongest] [--swap-override N:LIST] [--lobby 1] [--goon N:ITEM] [--battle N]
  RUN is a tools/audio/romRoundReplay.sh output prefix (RUN.drive.json, RUN.d/setup-N.json, RUN.d/engine.json, RUN.cmp.json).
  Writes tests/fixtures/round-replay/NAME.json.gz.

--battle N (tlp7, tlp9): cut the fixture to ONE battle of the run (index N) so a one-battle regression does not pay for the whole round. N = 0 keeps
battle 0 alone (the consumer builds it from its lab `descriptor`). N > 0 (tlp9): a later battle is built from the engine's own round flow out of the end state
of the battle before it (swap record, rentals, excluded trainer ids, rent count, the round orchestrator's schedule), so the consumer still plays battles 0..N-1
on the engine, but `round` never reads the ROM's drive (only `round-compare` does), so the cut keeps the setups 0..N (+ knownK / playerVariants, which make that
replay deterministic and search-free) and the ROM's drive rows of battle N alone. A battle before N has `drive: null` (the compare then runs only its start
check and that the engine won it: `engineOnly`) and keeps its `between` (the ROM's swap record and Noland's lines) only for battle N-1, the one battle N's
speech compare reads. The cut records `recordedFrom.battle`; `expect.battles` is N + 1 (battles replayed), and the ROM turns are compared for battle N only.

Kept: the run's options; per battle the setup fields the engine reads (`soundCensusRomReplay.ts round`: the snapshot's RNG, both active battlers' HP and
status, both parties, the turn number, the opponent's reply and simulated AI RNG, the last moves, the round facts, battle 1's lab descriptor); per battle
the ROM drive fields `round-compare` reads (the wide states, the final wide state, the stop reason, the outcome, the swap record) and, of the ROM timeline,
every row the turn compare could align an engine state to: the rows the recorded engine's turn states were found at plus every row between actions (currentMove 0: the
ROM's state after each action and turn) and the last row (cdg1). `compareBattle` looks the engine's states up in order among the ROM rows and ignores ROM rows no engine state
matches, so a fixture holding more ROM states than the engine shows is fine, and a later engine that shows one more real ROM state (dig5c: never-swap battle 5, the
state held between a Dig charge and release) still finds it. The alignment k and the try of every battle are kept too (so the replay needs no search). The recording must match
in every check but the known one (finding 47, fixed by fop1: none expected now). Fixtures made before cdg1 hold only the matched rows; they keep their bytes until re-recorded.
"""
import gzip, json, sys
from pathlib import Path

SETUP_KEYS = ("randomTurnNumber", "opponentReply", "opponentAiSimulatedRng", "lastMoves", "round")
DRIVE_KEYS = ("wide", "finalWide", "stop", "outcome", "frames")


def matched_rom_rows(engine_timeline, rom_timeline):
    key = lambda r: tuple(r[2:7])  # noqa: E731  (soundCensusRomReplay.ts compareBattle)
    at, keep = 0, set()
    for row in engine_timeline[1:]:
        found = next((i for i in range(at, len(rom_timeline)) if key(rom_timeline[i]) == key(row)), None)
        if found is None:
            raise SystemExit(f"romRoundFixture: an engine state is not on the ROM timeline: {row}")
        keep.add(found)
        at = found
    return keep


def fixture_rom_rows(engine_timeline, rom_timeline):
    keep = matched_rom_rows(engine_timeline, rom_timeline)
    keep |= {i for i, r in enumerate(rom_timeline) if r[1] == 0}  # currentMove 0: the ROM between actions
    if rom_timeline:
        keep.add(len(rom_timeline) - 1)
    return [rom_timeline[i] for i in sorted(keep)]


def main():
    run, name, rest = sys.argv[1], sys.argv[2], sys.argv[3:]
    opt = lambda k, d=None: rest[rest.index(k) + 1] if k in rest else d  # noqa: E731
    drive = json.loads(Path(f"{run}.drive.json").read_text())
    engine = json.loads(Path(f"{run}.d/engine.json").read_text())
    cmp = json.loads(Path(f"{run}.cmp.json").read_text())
    if not cmp.get("matchExceptKnown"):
        raise SystemExit("romRoundFixture: the run does not match (but for the known difference); not a fixture")
    battles = engine["battles"]
    if len(battles) != len(drive["battles"]):
        raise SystemExit("romRoundFixture: engine and ROM battle counts differ")
    only = opt("--battle")
    last = None
    if only is not None:
        if not only.isdigit() or int(only) >= len(battles):
            raise SystemExit(f"romRoundFixture: --battle N: N must be a battle index of the run (0..{len(battles) - 1}), got {only}")
        last = int(only)
        battles, cmp = battles[:last + 1], {**cmp, "battles": cmp["battles"][:last + 1]}
    setups, rom = [], []
    for n, (b, d) in enumerate(zip(battles, drive["battles"])):
        s = json.loads(Path(f"{run}.d/setup-{n}.json").read_text())
        snap = s["snapshot"]
        kept = {"snapshot": {"rngValue": snap["rngValue"], "parties": snap["parties"],
                             "battlers": {side: {k: snap["battlers"][side][k] for k in ("hp", "maxHp", "status1")} for side in ("player", "opponent")}},
                **{k: s[k] for k in SETUP_KEYS}}
        if n == 0:
            kept["descriptor"] = s["descriptor"]
        setups.append(kept)
        between = d.get("between") or {}
        if last is not None and n < last:  # tlp9: played on the engine only; battle N's speech compare reads the `between` of N-1
            between = between if n == last - 1 else {}
            rom.append({"drive": None, "between": {k: between[k] for k in ("newRound", "swap", "swapPrompt", "brainTexts", "epilogue", "reachedDraft", "afterRound", "lobby", "goon") if k in between} or None})
            continue
        rom.append({"drive": {**{k: d["drive"][k] for k in DRIVE_KEYS}, "timeline": fixture_rom_rows(b["timeline"], d["drive"]["timeline"])},
                    "between": {k: between[k] for k in ("newRound", "swap", "swapPrompt", "brainTexts", "epilogue", "reachedDraft", "afterRound", "lobby", "goon") if k in between} or None})
    fixture = {
        "schema": "round-replay-fixture/v1", "name": name, "note": opt("--note", ""),
        "recordedFrom": {"run": Path(run).name, "engineSeconds": None, **({"battle": last} if last is not None else {})},
        "options": {"seed": drive["seed"], "scene": drive["scene"], "policy": drive["policy"], "swap": drive["swap"], "challenge": drive["challenge"],
                    "symbols": int(opt("--symbols", "0")), "heard": opt("--heard", ""), "draft": opt("--draft", "first"), "swapOverride": opt("--swap-override", ""),
                    # rwr1: only when the run used them (REPLAY_LOBBY / REPLAY_GOON), so the older fixtures keep their bytes
                    **({"lobby": 1} if opt("--lobby") == "1" else {}), **({"goon": opt("--goon")} if opt("--goon") else {})},
        "knownK": [b["engineDrawsBeforeActionMenu"] for b in battles], "playerVariants": [b.get("playerVariant", 0) for b in battles],
        "expect": {"battles": len(battles), "knownDifferences": sum(1 for b in cmp["battles"] if b.get("knownDifference"))},
        "setups": setups, "rom": rom,
    }
    out = Path("tests/fixtures/round-replay") / f"{name}.json.gz"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(gzip.compress(json.dumps(fixture, separators=(",", ":")).encode(), mtime=0))
    print(f"{out}: {len(battles)} battles, {out.stat().st_size} bytes")


if __name__ == "__main__":
    main()
