// Round replay, the swap screen's SUMMARY and the refused pick (rwr2, docs/parity-mac/round-replay.md "The swap screen's SUMMARY and refusal"). Tier 1, no ROM:
// the option parsing, which pick is refused, what the engine says the screen did, the compare with what the ROM drive recorded, the engine's own screen frames,
// and that the shell/driver plumbing adds nothing when the options are off.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { engineScreens, refusedSwapTargets, romSummaryInputFrame, screenOptionBattle, screenOptionStage, screensCompare, type EngineScreenFrames } from "../tools/integration/swapScreenReplay.ts";
import { measureEngineSwapScreen } from "../tools/integration/swapScreenFrames.ts";

const mon = (species: number, statTotal = 300) => ({ species, statTotal });
const FRAMES: EngineScreenFrames = { summaryAToInput: 63, summaryBToMenuInput: 42, refuseAToInput: 24, refuseDismissToPicker: 23 };

describe("rwr2 option parsing", () => {
  it("reads a battle number, nothing when absent", () => {
    expect(screenOptionBattle(undefined)).toBe(-1);
    expect(screenOptionBattle("")).toBe(-1);
    expect(screenOptionBattle("0")).toBe(0);
    expect(screenOptionBattle("13")).toBe(13);
    expect(screenOptionBattle("2:stage")).toBe(2);
    expect(() => screenOptionBattle("x")).toThrow(/battle number/);
    expect(() => screenOptionBattle("-1")).toThrow(/battle number/);
    expect(() => screenOptionBattle("1:rest")).toThrow(/battle number/);
  });
  it("sees :stage only on the refuse form", () => {
    expect(screenOptionStage("2:stage")).toBe(true);
    expect(screenOptionStage("2")).toBe(false);
    expect(screenOptionStage(undefined)).toBe(false);
  });
});

describe("rwr2 which pick is refused", () => {
  it("is the species a kept Pokemon holds, the complement of the accepted targets", () => {
    const player = [mon(1), mon(2), mon(3)];
    expect(refusedSwapTargets(player, [mon(9), mon(2), mon(8)], 0)).toEqual([1]);
    // the Pokemon given up does not count: its species is no longer held
    expect(refusedSwapTargets(player, [mon(9), mon(2), mon(8)], 1)).toEqual([]);
    expect(refusedSwapTargets(player, [mon(1), mon(3), mon(8)], 2)).toEqual([0]);
    expect(refusedSwapTargets(player, [mon(7), mon(8), mon(9)], 0)).toEqual([]);
  });
});

describe("rwr2 what the engine says the screen did", () => {
  const player = [mon(1), mon(2), mon(3)];
  const accept = { type: "accept", playerPartyIndex: 0, opponentPartyIndex: 2 } as const;
  it("says nothing for a battle with no option", () => {
    expect(engineScreens(3, 0, 1, accept, player, [mon(9), mon(8), mon(7)])).toBeUndefined();
    expect(engineScreens(0, -1, -1, accept, player, [mon(9), mon(8), mon(7)])).toBeUndefined();
  });
  it("views the own Pokemon the policy gives up", () => {
    expect(engineScreens(0, 0, -1, accept, player, [mon(9), mon(8), mon(7)])).toEqual({ summary: { applies: true, slot: 0 } });
  });
  it("opens nothing when there is no swap, a kept team or a cancelled swap", () => {
    for (const choice of [null, { type: "decline" } as const, { type: "cancel", at: "enemy", playerPartyIndex: 1 } as const]) {
      const out = engineScreens(0, 0, 0, choice, player, [mon(9), mon(8), mon(7)])!;
      expect(out.summary).toMatchObject({ applies: false });
      expect(out.refuse).toMatchObject({ applies: false });
      expect(out.summary!.why).toMatch(/swap/);
    }
  });
  it("refuses the first pick a kept Pokemon's species makes illegal, then the policy chooses", () => {
    const out = engineScreens(0, -1, 0, accept, player, [mon(9), mon(3), mon(2)])!;
    expect(out.refuse).toEqual({ applies: true, playerPartyIndex: 0, opponentPartyIndex: 1, species: 3, refused: [1, 2] });
  });
  it("says so when no pick exists (the normal swap goes on); :stage then names the first pick", () => {
    const opponent = [mon(9), mon(8), mon(7)];
    expect(engineScreens(0, -1, 0, accept, player, opponent)!.refuse).toMatchObject({ applies: false, refused: [], why: expect.stringMatching(/no pick to refuse/) });
    expect(engineScreens(0, -1, 0, accept, player, opponent, true)!.refuse).toEqual({ applies: true, staged: true, playerPartyIndex: 0, opponentPartyIndex: 0, species: 9, refused: [0] });
    // a natural pick wins over the stage
    expect(engineScreens(0, -1, 0, accept, player, [mon(9), mon(3), mon(8)], true)!.refuse).toMatchObject({ applies: true, opponentPartyIndex: 1 });
    expect(engineScreens(0, -1, 0, accept, player, [mon(9), mon(3), mon(8)], true)!.refuse!.staged).toBeUndefined();
  });
});

describe("rwr2 compare", () => {
  const summaryRom = { slot: 1, done: true, phase: "done", aFrame: 1000, openFrame: 1025, bFrame: 1180, menuInputFrame: 1222, menuCursorBack: 0, slotBack: 1, fadeChanges: [[1025, 0], [1027, 1], [1063, 0], [1177, 1], [1198, 0]] };
  const summaryEngine = { summary: { applies: true, slot: 1 } };
  it("reads the summary's first input from the fade-in's end, not the fade-out's", () => {
    expect(romSummaryInputFrame(summaryRom)).toBe(63);
    expect(romSummaryInputFrame({ aFrame: 1, fadeChanges: [] })).toBeNull();
    expect(romSummaryInputFrame({ aFrame: 1, fadeChanges: [[5, 0]] })).toBeNull();
  });
  it("matches a summary whose decisions and frames agree", () => {
    const out = screensCompare(summaryEngine, { summary: summaryRom }, FRAMES);
    expect(out.match).toBe(true);
    expect(out.summary).toMatchObject({ checked: true, timed: true, aToInput: { engine: 63, rom: 63, match: true }, bToMenuInput: { engine: 42, rom: 42, match: true } });
  });
  it("names the differing row", () => {
    const out = screensCompare(summaryEngine, { summary: { ...summaryRom, menuInputFrame: 1223 } }, FRAMES);
    expect(out.match).toBe(false);
    expect(out.summary.bToMenuInput).toEqual({ engine: 42, rom: 43, match: false });
    expect(out.summary.aToInput.match).toBe(true);
  });
  it("leaves the timing rows out without engine frames", () => {
    const out = screensCompare(summaryEngine, { summary: summaryRom }, null);
    expect(out.match).toBe(true);
    expect(out.summary.timed).toBe(false);
    expect(out.summary.aToInput).toBeUndefined();
  });
  it("is a mismatch when only one side did the screen", () => {
    expect(screensCompare(summaryEngine, {}, FRAMES).match).toBe(false);
    expect(screensCompare(undefined, { summary: summaryRom }, FRAMES).match).toBe(false);
    const none = { summary: { applies: false, why: "the policy keeps the team: no swap screen opens" } };
    expect(screensCompare(none, {}, FRAMES)).toMatchObject({ match: true, summary: { applies: false, checked: false, match: true } });
    expect(screensCompare(none, { summary: summaryRom }, FRAMES).match).toBe(false);
  });
  it("compares the refusal's pick, the kept slot, the dismissal and the frames", () => {
    const engine = { refuse: { applies: true, staged: true, playerPartyIndex: 1, opponentPartyIndex: 0, species: 9, refused: [0] } };
    const rom = { refuse: { opponentPartyIndex: 0, done: true, playerMonId: 1, stagedSlot: 0, aFrame: 1147, refusedFrame: 1148, inputFrame: 1172, dismissFrame: 1175, chooseInputFrame: 1198, cursorBack: 0 } };
    const out = screensCompare(engine, rom, FRAMES);
    expect(out.refuse).toMatchObject({ checked: true, refused: { match: true }, pick: { match: true }, staged: { match: true }, dismissed: { match: true }, cursorBack: { match: true },
      aToInput: { engine: 24, rom: 25, match: false }, dismissToPicker: { engine: 23, rom: 23, match: true } });
    expect(out.match).toBe(false);
    expect(screensCompare(engine, { refuse: { ...rom.refuse, notRefused: true } }, FRAMES).refuse.refused.match).toBe(false);
  });
});

describe("rwr2 engine screen frames", () => {
  it("measures the srt1 summary numbers and the refusal's two segments on the engine", () => {
    expect(measureEngineSwapScreen()).toEqual(FRAMES);
  }, 60_000);
});

describe("rwr2 plumbing is opt-in", () => {
  const sh = readFileSync(new URL("../tools/audio/romRoundReplay.sh", import.meta.url), "utf8");
  it("adds an ID suffix and an argument only when the env is set", () => {
    expect(sh).toContain('[ -n "${REPLAY_SUMMARY:-}" ] && ID="$ID-sum$REPLAY_SUMMARY"');
    expect(sh).toContain('[ -n "${REPLAY_REFUSE:-}" ] && ID="$ID-ref${REPLAY_REFUSE/:/-}"');
    expect(sh).toContain('${REPLAY_SUMMARY:+--summary "$REPLAY_SUMMARY"} ${REPLAY_REFUSE:+--refuse "$REPLAY_REFUSE"}');
  });
  it("the driver reads the options as absent by default and passes them to the engine only when given", () => {
    const py = readFileSync(new URL("../tools/audio/romRoundDriver.py", import.meta.url), "utf8");
    expect(py).toContain('"summary": None if opt("--summary") in (None, "")');
    expect(py).toContain('if args["summary"] is not None:\n        cmd.append(f"--summary={args[\'summary\']}")');
    expect(py).toContain('if args["refuse"] is not None:');
  });
});
