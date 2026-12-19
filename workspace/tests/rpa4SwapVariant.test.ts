// rpa4: the swap screen's player actions no replay drove (docs/parity-mac/round-replay.md "Swap-screen actions"). Tier 1: the option parsing, the pure compare, the
// shell wiring, and the engine's own swap screen played through each variant against the frames the ROM showed (rpa4 batches, Scene off and on, seeds 2995001..).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { measureEngineSwap, sessionAtSwapScreen } from "../tools/integration/swapVariantEngine.ts";
import { compareVariant, holdRecord, parseSwapVariant, planFor, segments, SWAP_VARIANTS, type Row } from "../tools/integration/swapVariantReplay.ts";

const row = (t: number, kind: Row[1], ready: number, cursor: number, menu: number, yesno: number, draws: number, buttons: string[] = []): Row => [t, kind, ready, cursor, menu, yesno, 0, draws, buttons];

describe("rpa4 option parsing", () => {
  it("parses N:variant and the hold forms", () => {
    expect(parseSwapVariant("2:no-accept")).toEqual({ battle: 2, variant: "no-accept", hold: 0, delay: 0 });
    expect(parseSwapVariant("0:updown")).toEqual({ battle: 0, variant: "updown", hold: 0, delay: 0 });
    expect(parseSwapVariant("1:updown:hold")).toEqual({ battle: 1, variant: "updown", hold: 80, delay: 0 });
    expect(parseSwapVariant("1:updown:hold:60:4")).toEqual({ battle: 1, variant: "updown", hold: 60, delay: 4 });
  });
  it("refuses a malformed value", () => {
    for (const bad of ["", "x:no-accept", "0:nope", "0:no-quit:hold", "0:updown:hold:x", "0:updown:held", "0:updown:hold:1:2:3"]) expect(() => parseSwapVariant(bad), bad).toThrow();
  });
  it("the shell option, the ID suffix and the Python variant list agree with the TS one", () => {
    const sh = readFileSync("tools/audio/romRoundReplay.sh", "utf8");
    expect(sh).toContain('[ -n "${REPLAY_SWAP_VARIANT:-}" ] && ID="$ID-swv${REPLAY_SWAP_VARIANT//[:,]/-}"');
    expect(sh).toContain('${REPLAY_SWAP_VARIANT:+--swap-variant "$REPLAY_SWAP_VARIANT"}');
    const py = readFileSync("tools/audio/romSwapVariant.py", "utf8");
    const listed = /SWAP_VARIANTS = \(([^)]*)\)/.exec(py)![1]!.split(",").map((s) => s.trim().replace(/"/g, ""));
    expect(listed).toEqual([...SWAP_VARIANTS]);
  });
});

describe("rpa4 the pure compare", () => {
  const rows: Row[] = [
    row(0, "picker-own", 1, 0, 0, 0, 0, ["A"]),
    row(1, "transition", 0, 0, 0, 0, 1),
    row(59, "menu", 1, 0, 0, 0, 59, ["DOWN"]),
    row(60, "menu", 1, 0, 1, 0, 60),
    row(63, "menu", 1, 0, 1, 0, 63, ["DOWN"]),
    row(64, "menu", 1, 0, 2, 0, 64),
    row(66, "menu", 1, 0, 2, 0, 66, ["A"]),
    row(67, "transition", 0, 0, 2, 0, 67),
    row(122, "picker-own", 1, 0, 2, 0, 122),
  ];
  it("takes frames and draws from each press to its response, the cursors after", () => {
    expect(segments(rows, planFor("rechoose"))).toEqual([
      { step: 0, button: "A", frames: 59, draws: 59, after: [0, 0, 0] },
      { step: 1, button: "DOWN", frames: 1, draws: 1, after: [0, 1, 0] },
      { step: 2, button: "DOWN", frames: 1, draws: 1, after: [0, 2, 0] },
      { step: 3, button: "A", frames: 56, draws: 56, after: [0, 2, 0] },
    ]);
  });
  it("a missing press or response gives null segments, never a throw", () => {
    expect(segments([], planFor("menu-b")).every((s) => s.frames === null)).toBe(true);
    expect(segments(rows.slice(0, 4), planFor("rechoose"))[3]).toEqual({ step: 3, button: "A", frames: null, draws: null, after: null });
  });
  it("lists the frame rows first and names the one frame that differs", () => {
    const engine = rows.map((r) => (r[0] >= 122 ? ([r[0] + 1, ...r.slice(1, 7), r[7] + 1, r[8]] as Row) : r));
    const c = compareVariant({ battle: 0, variant: "rechoose", hold: 0, delay: 0 }, rows, engine);
    expect(c.match).toBe(false);
    expect(c.rows.map((r) => r.row.split(".").pop())).toEqual(["frames", "frames", "frames", "frames", "draws", "draws", "draws", "draws", "cursorsAfter", "cursorsAfter", "cursorsAfter", "cursorsAfter"]);
    const bad = c.rows.filter((r) => !r.match).map((r) => r.row);
    expect(bad).toEqual(["step3.A@menu.frames", "step3.A@menu.draws"]);
    expect(compareVariant({ battle: 0, variant: "rechoose", hold: 0, delay: 0 }, rows, rows).match).toBe(true);
  });
  it("a held DOWN: the cursor's change frames, the span and the draws", () => {
    const hold: Row[] = [];
    for (let t = 0; t < 12; t += 1) hold.push(row(t, "picker-own", 1, t >= 1 ? 1 : 0, 0, 0, t, ["DOWN"]));
    hold.push(row(12, "picker-own", 1, 1, 0, 0, 12));
    expect(holdRecord(hold)).toMatchObject({ changes: [1], pressed: 12, cursorAfter: 1, draws: 12 });
  });
});

describe("rpa4 the engine's swap screen against the frames the ROM showed", () => {
  const frames = (variant: string, hold = 0) => {
    const spec = parseSwapVariant(`0:${variant}${hold ? `:hold:${hold}` : ""}`);
    const m = measureEngineSwap(sessionAtSwapScreen(28, "off"), spec);
    expect(m.error).toBeNull();
    return m.rows;
  };
  const got = (rows: Row[], variant: Parameters<typeof planFor>[0]) => segments(rows, planFor(variant)).map((s) => [s.button, s.frames, s.draws]);
  it("no-quit: B to the prompt 36, A on NO back to the list 39 (the ROM's 36 / 39)", () => {
    expect(got(frames("no-quit"), "no-quit")).toEqual([["B", 36, 36], ["DOWN", 1, 1], ["A", 39, 39]]);
  }, 120_000);
  it("rechoose: A to the popup 58, A on RECHOOSE back 56, draws one more (ROM 58 / 56 / 59)", () => {
    expect(got(frames("rechoose"), "rechoose")).toEqual([["A", 58, 58], ["DOWN", 1, 1], ["DOWN", 1, 1], ["A", 56, 59]]);
  }, 120_000);
  it("menu-b: A to the popup 58, B back 56, draws one more (ROM 58 / 56 / 59)", () => {
    expect(got(frames("menu-b"), "menu-b")).toEqual([["A", 58, 58], ["B", 56, 59]]);
  }, 120_000);
  it("no-accept: DOWN, A on NO back to the beaten trainer's list 68 (ROM 68)", () => {
    expect(got(frames("no-accept"), "no-accept")).toEqual([["DOWN", 1, 1], ["A", 68, 68]]);
  }, 120_000);
  it("updown: every press moves the cursor on the next advance (ROM 1, 1, 1, 1)", () => {
    expect(got(frames("updown"), "updown")).toEqual([["UP", 1, 1], ["UP", 1, 1], ["DOWN", 1, 1], ["DOWN", 1, 1]]);
  }, 120_000);
  it("a held DOWN: the cursor moves at 1, 41, then every 5 after a cheap landing and every 6 after a costly one (the reference game's own ball 0 is MURKROW, 90 px: costly; rpa4bSwapLagFrame pins the ROM's own balls)", () => {
    const h = holdRecord(frames("updown", 60));
    expect(h).toMatchObject({ changes: [1, 41, 47, 52, 58], pressed: 60, cursorAfter: 3, draws: 60 });
  }, 120_000);
});
