// Round replay, the gap between two battles (rpa3, docs/parity-mac/round-replay.md "The gap between two battles"). Tier 1, no ROM: the dwell parsing, the ROM
// record's normalisation, the rows, the plumbing that adds nothing when the options are off. The engine's selection cursor against the ROM's numbers is in
// tests/rpa3GapRoll.test.ts.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { compareGap, gapVerdict, lcgDistance, lcgNext, lcgSignedDistance, normalizeRomGap, parseDwell, type GapSide } from "../tools/integration/gapReplay.ts";

const romRecord = {
  anchor: 187, goonMenu: 557, roll: { frame: 561, draws: 5 }, prompt: 865, swapScreen: null, nextBattle: 1500, anchorToRollSteps: 381,
  presses: [[15, ["A"]], [191, ["A"]], [207, ["A"]], [559, ["A"]]] as [number, string[]][],
};
const engineSide = (over: Partial<GapSide> = {}): GapSide => ({
  events: { goonMenu: 371, roll: 373, prompt: 600, swapScreen: null, nextBattle: 1400 }, anchorToRollSteps: 381, anchorToSelectionSteps: 382,
  presses: [{ offset: 4, buttons: ["A"] }, { offset: 372, buttons: ["A"] }], ...over,
});

describe("rpa3 dwell parsing", () => {
  it("reads K@N:screen", () => {
    expect(parseDwell("8@2:goon")).toEqual({ k: 8, battle: 2, screen: "goon" });
    expect(parseDwell("0@0:postwin")).toEqual({ k: 0, battle: 0, screen: "postwin" });
    expect(parseDwell("17@5:room")).toEqual({ k: 17, battle: 5, screen: "room" });
    expect(parseDwell("200@1:intro")).toEqual({ k: 200, battle: 1, screen: "intro" });
  });
  it("refuses anything else", () => {
    for (const bad of ["", "8", "8@2", "8@2:menu", "-1@0:goon", "a@0:goon", "8@x:goon", "8@2:goon:x"]) expect(() => parseDwell(bad)).toThrow(/dwell/);
  });
});

describe("rpa3 LCG distance", () => {
  it("counts forward steps and signs the backward ones", () => {
    let x = 0x1234_5678;
    for (let i = 0; i < 5; i += 1) x = lcgNext(x);
    expect(lcgDistance(0x1234_5678, x)).toBe(5);
    expect(lcgSignedDistance(0x1234_5678, x)).toBe(5);
    expect(lcgSignedDistance(x, 0x1234_5678)).toBe(-5);
    expect(lcgDistance(0x1234_5678, x, 3)).toBeNull();
  });
});

describe("rpa3 the ROM record", () => {
  it("is counted from the anchor; presses before it belong to the battle's end", () => {
    const side = normalizeRomGap(romRecord)!;
    expect(side.events).toEqual({ goonMenu: 370, roll: 374, prompt: 678, swapScreen: null, nextBattle: 1313 });
    expect(side.presses.map((p) => p.offset)).toEqual([4, 20, 372]);
    expect(side.anchorToSelectionSteps).toBe(382);
  });
  it("is nothing when the anchor was never seen", () => {
    expect(normalizeRomGap({ ...romRecord, anchor: null })).toBeNull();
  });
});

describe("rpa3 the rows", () => {
  const rom = normalizeRomGap(romRecord)!;
  it("match when the events differ by the measured read-off constants and the steps agree", () => {
    const rows = compareGap(rom, engineSide());
    for (const r of rows.filter((x) => x.phase === "pre-roll")) expect(r.verdict, r.row).toBe("MATCH");
    expect(gapVerdict(rows, false)).toBe("MATCH");
  });
  it("a selection cursor that does not move with the presses is a DIFF (the engine before the fix)", () => {
    const rows = compareGap(rom, engineSide({ anchorToSelectionSteps: -2 }));
    expect(rows.find((r) => r.row === "anchorToSelectionSteps")).toMatchObject({ rom: 382, engine: -2, verdict: "DIFF" });
    expect(gapVerdict(rows, false)).toBe("DIFF");
  });
  it("one frame more between the menu and the roll is a DIFF", () => {
    const rows = compareGap(rom, engineSide({ events: { ...engineSide().events, roll: 372 } }));
    expect(rows.find((r) => r.row === "rollFrame")?.verdict).toBe("DIFF");
  });
  it("the post-roll rows judge only when the engine played the ROM's next trainer", () => {
    const rows = compareGap(rom, engineSide({ events: { ...engineSide().events, prompt: 700 } }));
    expect(rows.find((r) => r.row === "promptFrame")?.verdict).toBe("DIFF");
    expect(gapVerdict(rows, false)).toBe("MATCH");
    expect(gapVerdict(rows, true)).toBe("DIFF");
  });
  it("an event only one side saw is ONE-SIDED", () => {
    const rows = compareGap(rom, engineSide({ events: { ...engineSide().events, swapScreen: 677 } }));
    expect(rows.find((r) => r.row === "swapScreenFrame")?.verdict).toBe("ONE-SIDED");
  });
});

describe("rpa3 plumbing is opt-in", () => {
  const sh = readFileSync(new URL("../tools/audio/romRoundReplay.sh", import.meta.url), "utf8");
  const py = readFileSync(new URL("../tools/audio/romRoundDriver.py", import.meta.url), "utf8");
  it("adds an ID suffix and arguments only when the env is set", () => {
    expect(sh).toContain('[ "${REPLAY_GAP:-0}" = 1 ] && ID="$ID-gap"; [ -n "${REPLAY_DWELL:-}" ] && ID="$ID-dw${REPLAY_DWELL/:/-}"');
    expect(sh).toContain('$([ "${REPLAY_GAP:-0}" = 1 ] && echo --gap 1) ${REPLAY_DWELL:+--dwell "$REPLAY_DWELL"}');
  });
  it("the driver records and holds presses only when asked, and the dwell screens are the parser's", () => {
    expect(py).toContain('DWELL_SCREENS = ("goon", "postwin", "room", "intro")');
    expect(py).toContain("gap_rec = dwell_rec = None");
    expect(py).toContain('gap = opt("--gap") == "1" or dwell is not None');
    expect(py).toContain("if gap_rec is not None and buttons:");
  });
});
