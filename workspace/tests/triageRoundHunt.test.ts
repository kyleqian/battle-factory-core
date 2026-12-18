import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// tools/replay-hunt/triageRoundHunt.py (docs/parity-mac/round-replay.md, "Night triage tool"): the pure classification helpers, on trimmed rows and
// compares of the round hunts of 2026-12-03 and 2026-12-04 (tests/fixtures/round-hunt-triage/cases.json; the stall and finite timelines keep every
// 15th / 4th row). No ROM and no re-drive.
const root = fileURLToPath(new URL("..", import.meta.url));
const fixture = `${root}tests/fixtures/round-hunt-triage/cases.json`;
const cutFixture = `${root}tests/fixtures/round-hunt-triage/cut-at-budget.json`;

const script = `
import json, sys, copy
sys.path.insert(0, sys.argv[1] + "tools/replay-hunt")
import triageRoundHunt as t
c = json.load(open(sys.argv[2]))
R = c["rows"]
out = {}
out["shapes"] = {k: t.shape_of_row(r)[0] for k, r in R.items()}
out["shapes"]["rc16"] = t.shape_of_row({"rc": 16})[0]
out["shapeReasons"] = {k: t.shape_of_row(R[k])[1] for k in ("2010067", "2010235")}
rr = t.parse_rerun("\\n".join(c["rerun"]))
out["rerun"] = {s: {"env": v["env"], "argv": v["argv"], "script": v["script"]} for s, v in rr.items()}
st, fin, mt = c["stall"], c["finiteTimeline"], c["match"]
cls = lambda cmp, drive, shape, cap: t.classify_redrive(cmp, drive, shape, cap)[0]
out["stall"] = cls(st["cmp"], st["drive"], "cap", 260000)
out["stallDetail"] = t.classify_redrive(st["cmp"], st["drive"], "cap", 260000)[1]["struggle"]["rows"]
out["stallRaisedFurther"] = cls(st["cmp"], st["drive"], "cap", 400000)
fin_drive = copy.deepcopy(fin); fin_drive["battles"][0]["battleIndex"] = 2
out["finiteLongBattleDiffers"] = cls(st["cmp"], fin_drive, "cap", 260000)
out["stallNoDrive"] = cls(st["cmp"], None, "cap", 260000)
noerr = copy.deepcopy(st["cmp"]); noerr["battles"][-1]["engineError"] = None; noerr["battles"][-1]["romStop"] = "party menu without a switch decision"
out["stallNotCapped"] = cls(noerr, st["drive"], "cap", 260000)
early_div = copy.deepcopy(st["cmp"]); early_div["battles"][-1]["turns"]["divergence"]["engine"][0] = 1000; early_div["battles"][-1]["turns"]["matched"] = 100
out["stallEarlyDivergence"] = cls(early_div, st["drive"], "cap", 260000)
prior = copy.deepcopy(st["cmp"]); prior["battles"][0]["match"] = False; prior["battles"][0]["matchExceptKnown"] = False
out["stallPriorBattleDiffers"] = cls(prior, st["drive"], "cap", 260000)
para = [[i * 10, 0, 90, 145, i, *[(65535, 65535), (65535, 165), (165, 165), (165, 65535), (65535, 78), (165, 165), (65535, 165)][i % 7]] for i in range(400)]
out["paralysedStruggleLoop"] = cls(st["cmp"], {"battles": [{"battleIndex": 2, "drive": {"timeline": para}}]}, "cap", 260000)
late = [[i * 10, 0, 150, 150, i, *((165, 165) if (i >= 300 or 200 <= i < 254) else (10, 20))] for i in range(400)]
out["lateEnteredStruggleLoop"] = cls(st["cmp"], {"battles": [{"battleIndex": 2, "drive": {"timeline": late}}]}, "cap", 260000)
out["matchCap"] = cls(mt["cmp"], None, "cap", 260000)
out["matchEarly"] = cls(mt["cmp"], None, "early", 80000)
out["earlyDiffers"] = cls(st["cmp"], st["drive"], "early", 80000)
out["noCmp"] = cls(None, None, "cap", 260000)
out["firstDiff"] = t.first_diff_summary(st["cmp"])
wide = {"index": 8, "decision": {"kind": "move", "slot": 2}, "diffs": [{"path": "parties.0.2.species", "engine": 122, "rom": 36960}, {"path": "parties.0.2.pp.0", "engine": 10, "rom": 16}, {"path": "parties.0.2.item", "engine": 186, "rom": 15343}]}
art = {"match": False, "matchExceptKnown": False, "battles": [
    {"battleIndex": 0, "romStop": "outcome", "match": False, "matchExceptKnown": False, "turns": {"matched": 11, "engineStates": 11, "divergence": None, "wideDiffPoints": 1, "wideFirst": wide}},
    {"battleIndex": 1, "romStop": "outcome", "match": True, "matchExceptKnown": True, "turns": {"matched": 9, "engineStates": 9, "divergence": None, "wideDiffPoints": 0, "wideFirst": None}}]}
out["readerArtifact"] = cls(art, None, "early", 80000)
real = copy.deepcopy(art); real["battles"][0]["turns"]["wideFirst"]["diffs"][0]["rom"] = 150
out["validRomSpecies"] = cls(real, None, "early", 80000)
hp = copy.deepcopy(art); hp["battles"][0]["turns"]["wideFirst"]["diffs"].append({"path": "battlers.0.hp", "engine": 4, "rom": 5})
out["alsoBattlerDiff"] = cls(hp, None, "early", 80000)
dv = copy.deepcopy(art); dv["battles"][0]["turns"]["divergence"] = {"engine": [100, 1, 2, 3, 4, 5]}; dv["battles"][0]["turns"]["matched"] = 5
out["stateDiverges"] = cls(dv, None, "early", 80000)
later = copy.deepcopy(art); later["battles"][1]["match"] = later["battles"][1]["matchExceptKnown"] = False
out["laterBattleDiffers"] = cls(later, None, "early", 80000)
ppw = {"index": 8, "decision": {"kind": "move", "slot": 0}, "diffs": [{"path": "parties.0.0.pp.1", "engine": 8, "rom": 129}, {"path": "parties.0.0.pp.2", "engine": 3, "rom": 192}, {"path": "parties.0.0.pp.3", "engine": 18, "rom": 77}]}
ppart = {"match": False, "matchExceptKnown": False, "battles": [
    {"battleIndex": 0, "romStop": "outcome", "match": False, "matchExceptKnown": False, "turns": {"matched": 15, "engineStates": 15, "divergence": None, "wideDiffPoints": 1, "wideFirst": ppw}},
    {"battleIndex": 1, "romStop": "outcome", "match": True, "matchExceptKnown": True, "turns": {"matched": 15, "engineStates": 15, "divergence": None, "wideDiffPoints": 0, "wideFirst": None}}]}
out["ppArtifact"] = cls(ppart, None, "early", 80000)
ppreal = copy.deepcopy(ppart); ppreal["battles"][0]["turns"]["wideFirst"]["diffs"][1]["rom"] = 40
ppreal["battles"][0]["turns"]["wideFirst"]["diffs"][0]["rom"] = 129
out["ppOneImpossibleOthersReal"] = cls(ppreal, None, "early", 80000)
ppok = copy.deepcopy(ppart)
for d, v in zip(ppok["battles"][0]["turns"]["wideFirst"]["diffs"], (7, 64, 12)): d["rom"] = v
out["ppPossible"] = cls(ppok, None, "early", 80000)
ppmax = copy.deepcopy(ppart); ppmax["battles"][0]["turns"]["wideFirst"]["diffs"] = [{"path": "parties.0.0.pp.1", "engine": 8, "rom": 65}]
out["ppJustOverMax"] = cls(ppmax, None, "early", 80000)
ppitem = copy.deepcopy(ppart); ppitem["battles"][0]["turns"]["wideFirst"]["diffs"].append({"path": "parties.0.0.species", "engine": 122, "rom": 150})
out["ppGarbageRealSpecies"] = cls(ppitem, None, "early", 80000)
ppbat = copy.deepcopy(ppart); ppbat["battles"][0]["turns"]["wideFirst"]["diffs"].append({"path": "battlers.0.hp", "engine": 4, "rom": 5})
out["ppAlsoBattlerDiff"] = cls(ppbat, None, "early", 80000)
lim = lambda e, later=None: {"match": False, "matchExceptKnown": False, "romError": e, "roundError": e, "battles": [
    {"battleIndex": 0, "romStop": "outcome", "match": True, "matchExceptKnown": True, "turns": {"matched": 11, "engineStates": 11, "divergence": None, "wideDiffPoints": 0, "wideFirst": None}}]}
e = "the engine stopped before battle 3: battle 3: Error: no RNG cursor produces personality 1824416757"
out["noCursor"] = cls(lim(e), None, "early", 80000)
out["noCursorCapShaped"] = cls(lim(e), None, "cap", 260000)
out["otherEngineStop"] = cls(lim("the engine stopped before battle 3: battle 3: Error: something else"), None, "early", 80000)
bad = lim(e); bad["battles"][0]["match"] = bad["battles"][0]["matchExceptKnown"] = False; bad["battles"][0]["turns"]["divergence"] = {"engine": [100, 1, 2, 3, 4, 5]}; bad["battles"][0]["turns"]["matched"] = 5
out["noCursorAfterADifferingBattle"] = cls(bad, None, "early", 80000)
mv = "the engine replayed battle 0 differently on a later run (not deterministic)"
undriven = {"battleIndex": 1, "romStop": None, "match": False, "matchExceptKnown": False, "turns": {"matched": 0, "engineStates": 14, "divergence": None, "wideDiffPoints": 0, "wideFirst": None}}
mvu = lim(mv); mvu["battles"].append(undriven)
out["movedSrc"] = cls(mvu, None, "cap", 260000)
out["movedSrcNoTrailingBattle"] = cls(lim(mv), None, "cap", 260000)
out["movedSrcNote"] = t.evidence_note(*t.classify_redrive(mvu, None, "cap", 260000))
mvb = copy.deepcopy(mvu); mvb["battles"][0]["match"] = mvb["battles"][0]["matchExceptKnown"] = False; mvb["battles"][0]["turns"]["divergence"] = {"engine": [100, 1, 2, 3, 4, 5]}; mvb["battles"][0]["turns"]["matched"] = 5
out["movedSrcAfterADifferingBattle"] = cls(mvb, None, "early", 80000)
cb = json.load(open(sys.argv[3]))
c260, c180, d260 = cb["cmp260k"], cb["cmp180k"], cb["drive260k"]
out["cutBudget260"] = t.classify_redrive(c260, d260, "cap", 260000)
out["cutBudget180"] = cls(c180, None, "cap", 180000)
out["cutBudgetNote"] = t.evidence_note(*t.classify_redrive(c260, d260, "cap", 260000))
out["cutBudgetEarlyShape"] = cls(c260, d260, "early", 80000)
out["cutBudgetCapTooLarge"] = cls(c260, d260, "cap", 400000)
def mut(f):
    c = copy.deepcopy(c260); f(c["battles"][0]); return cls(c, d260, "cap", 260000)
def earlier(b): b["turns"]["matched"] = 200; b["turns"]["divergence"]["engine"][0] = 100000
out["cutBudgetEarlierDivergence"] = mut(earlier)
def threeStates(b): b["turns"]["matched"] = 256
out["cutBudgetThreeUnmatched"] = mut(threeStates)
def twoStates(b): b["turns"]["matched"] = 257
out["cutBudgetTwoUnmatchedNoRomCap"] = mut(lambda b: (twoStates(b), b.update(romStop="outcome")))
def noErr(b): b["engineError"] = None
out["cutBudgetNoBudgetError"] = mut(noErr)
def wide(b): b["turns"]["wideDiffPoints"] = 1
out["cutBudgetWideDiff"] = mut(wide)
def start(b): b["startDiffs"] = [{"path": "parties.0.0.hp"}]
out["cutBudgetStartDiff"] = mut(start)
t2, t2d = cb["cmp260kTwoUnmatched"], cb["drive260kTwoUnmatched"]
out["cutTwo"] = t.classify_redrive(t2, t2d, "cap", 260000)
out["cutTwoNote"] = t.evidence_note(*out["cutTwo"])
out["cutTwo"] = out["cutTwo"][0:2]
def mut2(f):
    c = copy.deepcopy(t2); f(c["battles"][0]); return cls(c, t2d, "cap", 260000)
out["cutTwoNoRomCap"] = mut2(lambda b: b.update(romStop="outcome"))
out["cutTwoNoStruggle"] = cls(t2, {"battles": [{"battleIndex": 0, "drive": {"timeline": [[i * 10, 0, 90, 90, i, 10, 20] for i in range(400)]}}]}, "cap", 260000)
out["cutTwoNoDrive"] = cls(t2, None, "cap", 260000)
out["cutTwoThree"] = mut2(lambda b: b["turns"].update(matched=379))
out["cutTwoEarlier"] = mut2(lambda b: (b["turns"].update(matched=200), b["turns"]["divergence"]["engine"].__setitem__(0, 100000)))
out["cutTwoWide"] = mut2(lambda b: b["turns"].update(wideDiffPoints=1))
out["cutTwoCap600"] = cls(t2, t2d, "cap", 600000)
prior_b = copy.deepcopy(c260); prior_b["battles"].insert(0, {"battleIndex": 0, "romStop": "outcome", "match": False, "matchExceptKnown": False, "turns": {"matched": 3, "engineStates": 9, "divergence": {"engine": [50, 1, 2, 3, 4, 5]}}})
prior_b["battles"][1]["battleIndex"] = 1
out["cutBudgetPriorBattleDiffers"] = cls(prior_b, d260, "cap", 260000)
print(json.dumps(out))
`;

describe("round-hunt triage classification", () => {
  const cases = JSON.parse(readFileSync(fixture, "utf8"));
  const out = JSON.parse(execFileSync("python3", ["-c", script, root, fixture, cutFixture], { encoding: "utf8" }));

  it("calls a first divergence at the frame cap cap-shaped and everything else early", () => {
    expect(out.shapes).toEqual({
      "2010067": "cap", // engine "frame budget", first divergence at frame 79,891 of an 80,000 cap
      "2010235": "cap", // ROM "frame-cap", divergence at 79,670
      "2011240": "early", // party menu without a switch decision, divergence at frame 9
      "2001518": "early", // no error text at all
      "2000953": "early",
      synthetic: "early", // a frame-budget error but the first divergence at frame 4,000
      rc16: "error",
    });
    expect(out.shapeReasons["2010067"]).toContain("engine frame budget");
    expect(out.shapeReasons["2010235"]).toContain("ROM frame-cap");
    expect(Object.keys(cases.rows)).toHaveLength(6);
  });

  it("parses the exact command of a round from rerun.txt", () => {
    expect(out.rerun["2010003"].env).toMatchObject({ REPLAY_SCENE: "on", REPLAY_PROMPT_DELAY: "216@1" });
    expect(out.rerun["2011240"].argv).toEqual(["2011240", "power-v1", "random", "5"]);
    expect(out.rerun["2011240"].script).toBe("tools/audio/romRoundReplay.sh");
  });

  it("a Struggle loop that agrees with the ROM to the raised cap is a stall", () => {
    expect(out.stall).toBe("stall");
    expect(out.stallDetail).toBeGreaterThanOrEqual(200);
    expect(out.lateEnteredStruggleLoop).toBe("stall"); // 2041272 battle 1: Struggle-only on 39 % of the rows but 89 % of the last quarter (400,000-frame re-drive: still looping, 366 of 368 states match)
    expect(out.paralysedStruggleLoop).toBe("stall"); // one side often has no last move (paralysis): the (165, 165) pair is only 29 % of the rows
  });

  it("anything else at the raised cap stays a difference", () => {
    expect(out.stallRaisedFurther).toBe("still-differ"); // the last states are not within 95 % of a 400,000-frame cap
    expect(out.finiteLongBattleDiffers).toBe("still-differ"); // a long battle without a Struggle loop
    expect(out.stallNoDrive).toBe("still-differ");
    expect(out.stallNotCapped).toBe("still-differ");
    expect(out.stallEarlyDivergence).toBe("still-differ");
    expect(out.stallPriorBattleDiffers).toBe("still-differ");
  });

  it("a round whose only differing state is the engine's last one, cut by the frame budget, is a cap artifact; a divergence before it stays a difference (trg1)", () => {
    expect(out.cutBudget260[0]).toBe("cap-artifact"); // 2100857 (round hunt 20261213): 258 of 259 states match, the last at frame 257,859 of a 260,000 budget; Struggle share 36 %, last quarter 64 %: not a stall
    expect(out.cutBudget260[1]).toMatchObject({ matched: 258, engineStates: 259, divergenceFrame: 257859, cutAtBudget: true });
    expect(out.cutBudget180).toBe("cap-artifact"); // the same round at a 180,000 budget: 186 of 187, the divergence moved to frame 179,275
    expect(out.cutBudgetNote).toContain("258 of 259");
    expect(out.cutBudgetNote).toContain("moves with the budget");
    expect(out.cutBudgetEarlyShape).toBe("needs-worker");
    expect(out.cutBudgetCapTooLarge).toBe("still-differ"); // the last state is not within 95 % of the cap
    expect(out.cutBudgetEarlierDivergence).toBe("still-differ");
    expect(out.cutBudgetThreeUnmatched).toBe("still-differ"); // the divergence plus two more states
    expect(out.cutBudgetTwoUnmatchedNoRomCap).toBe("still-differ"); // two unmatched states count only when the ROM stopped at its frame cap
    expect(out.cutBudgetNoBudgetError).toBe("still-differ");
    expect(out.cutBudgetWideDiff).toBe("still-differ");
    expect(out.cutBudgetStartDiff).toBe("still-differ");
    expect(out.cutBudgetPriorBattleDiffers).toBe("still-differ");
  });

  it("a budget-cut round with the engine's last two states unmatched and the ROM stopped at its frame cap is a cap artifact; the same shape with another stop, a third unmatched state, an earlier divergence or a wide difference stays a difference (rhd4)", () => {
    // 2140295 (round hunt 20261217): 380 of 382 at the 260,000 budget, Struggle share 45 %, last quarter 63 % (below the stall rule); re-driven at 600,000 it matched 798 of 803, still looping
    expect(out.cutTwo[0]).toBe("cap-artifact");
    expect(out.cutTwo[1]).toMatchObject({ matched: 380, engineStates: 382, divergenceFrame: 257641, cutAtBudget: true });
    expect(out.cutTwoNote).toContain("380 of 382");
    expect(out.cutTwoNote).toContain("last 2");
    expect(out.cutTwoNoRomCap).toBe("still-differ");
    expect(out.cutTwoNoStruggle).toBe("still-differ"); // no Struggle loop on the timeline
    expect(out.cutTwoNoDrive).toBe("still-differ");
    expect(out.cutTwoThree).toBe("still-differ");
    expect(out.cutTwoEarlier).toBe("still-differ");
    expect(out.cutTwoWide).toBe("still-differ");
    expect(out.cutTwoCap600).toBe("still-differ"); // the divergence at 257,641 is not within 95 % of a 600,000 cap
  });

  it("a wide party-box difference with an impossible ROM species is a reader artifact; anything else in the round stays needs-worker", () => {
    expect(out.readerArtifact).toBe("reader-artifact"); // 2030946 battle 0: ROM species 36960 on a 122 (the box was caught half decrypted)
    expect(out.validRomSpecies).toBe("needs-worker"); // a real species on the ROM side could be a real difference
    expect(out.alsoBattlerDiff).toBe("needs-worker");
    expect(out.stateDiverges).toBe("needs-worker");
    expect(out.laterBattleDiffers).toBe("needs-worker");
  });

  it("an impossible ROM PP (above 64: base 40 with three PP Ups) on a party record is a reader artifact too; a possible one is not", () => {
    expect(out.ppArtifact).toBe("reader-artifact"); // 2041330 battle 0: ROM PP 129 / 192 / 77 on engine 8 / 3 / 18, species and item right
    expect(out.ppOneImpossibleOthersReal).toBe("reader-artifact"); // one impossible value is enough; a possible PP beside it is the same mis-decoded box
    expect(out.ppPossible).toBe("needs-worker"); // 7 / 64 / 12 could be real PP counts
    expect(out.ppJustOverMax).toBe("reader-artifact");
    expect(out.ppGarbageRealSpecies).toBe("needs-worker"); // a real ROM species 150 in the same box is a real difference
    expect(out.ppAlsoBattlerDiff).toBe("needs-worker");
  });

  it("the constructionCursor stop (no RNG cursor produces personality) after matching battles is a tool limit; any other engine stop or a differing battle is not", () => {
    expect(out.noCursor).toBe("tool-limit"); // 2041198 stopped before battle 3, battles 0..2 MATCH
    expect(out.noCursorCapShaped).toBe("tool-limit");
    expect(out.otherEngineStop).toBe("needs-worker");
    expect(out.noCursorAfterADifferingBattle).toBe("needs-worker");
  });

  it("a battle replayed differently on a later engine run after matching battles is a tool error to redo (src moved under the re-drive); with a differing battle it is not", () => {
    expect(out.movedSrc).toBe("tool-error"); // 2050335 (round hunt 20261208): battles 0..8 MATCH, the n=9 engine run saw rcp12 (a)'s edit of battleResolutionPresentation.ts
    expect(out.movedSrcNoTrailingBattle).toBe("tool-error");
    expect(out.movedSrcNote).toContain("--redo-errors");
    expect(out.movedSrcAfterADifferingBattle).toBe("needs-worker");
  });

  it("a MATCH is a cap artifact for a cap-shaped round and fixed-since for an early one; an early difference needs a worker", () => {
    expect(out.matchCap).toBe("cap-artifact");
    expect(out.matchEarly).toBe("now-match");
    expect(out.earlyDiffers).toBe("needs-worker");
    expect(out.noCmp).toBe("tool-error");
    expect(out.firstDiff).toContain("battle 2");
    expect(out.firstDiff).toContain("425/427 states");
  });
});

describe("round-hunt triage default directory", () => {
  it("lands next to the round-hunt dir (<parent>-triage/<day>), absolute, wherever the tool runs; --out still wins", () => {
    const tmp = mkdtempSync(join(tmpdir(), "triage-default-"));
    try {
      const day = join(tmp, "evidence", "round-hunt", "20261299");
      mkdirSync(day, { recursive: true });
      writeFileSync(join(day, "rows.json"), "[]");
      const run = (...extra: string[]) =>
        execFileSync("python3", [`${root}tools/replay-hunt/triageRoundHunt.py`, day, "--dry-run", ...extra], { encoding: "utf8", cwd: tmp });
      expect(run()).toContain(`triage dir ${join(tmp, "evidence", "round-hunt-triage", "20261299")}`);
      expect(run("--out", join(tmp, "elsewhere"))).toContain(`triage dir ${join(tmp, "elsewhere")}`);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
  it("re-drives a round with its rerun.txt line from the tool's own checkout (a real, non-dry run; 2026-12-11 day job: NameError, nothing driven)", () => {
    const tmp = mkdtempSync(join(tmpdir(), "triage-drive-"));
    try {
      const day = join(tmp, "round-hunt", "20261299");
      mkdirSync(day, { recursive: true });
      writeFileSync(join(day, "rows.json"), JSON.stringify([{ id: "1234567-power-v1-cancel-c1", rc: 16 }]));
      writeFileSync(join(day, "rerun.txt"), "REPLAY_SCENE=off /bin/true 1234567 power-v1 cancel 1\n");
      const log = execFileSync("python3", [`${root}tools/replay-hunt/triageRoundHunt.py`, day, "--jobs", "1"], { encoding: "utf8", cwd: tmp });
      expect(log).not.toContain("internal error");
      const res = JSON.parse(readFileSync(join(tmp, "round-hunt-triage", "20261299", "results", "1234567.json"), "utf8"));
      expect(res.redriveRc).toBe(0);
      expect(res.class).toBe("tool-error"); // /bin/true writes no compare
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
