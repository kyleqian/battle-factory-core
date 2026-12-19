// rsd2 item 4 (docs/parity-mac/round-replay.md, "The rental screen's SUMMARY"): REPLAY_DRAFT_SUMMARY2=slot:rents, a second view in the same draft after more rentals, opt-in on top of
// REPLAY_DRAFT_SUMMARY. Tier 1, no ROM: the option's parsing and the plumbing that keeps everything unchanged when it is unset.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { draftSummaryCompare, parseDraftSummary, parseDraftSummary2 } from "../tools/integration/draftSummaryReplay.ts";

const first = parseDraftSummary("2:2:0");

describe("rsd2 --draft-summary2 parsing", () => {
  it("absent is null; slot:rents takes the first view's round", () => {
    expect(parseDraftSummary2(undefined, first)).toBeNull();
    expect(parseDraftSummary2("", first)).toBeNull();
    expect(parseDraftSummary2("3:1", first)).toEqual({ round: 2, slot: 3, rents: 1 });
    expect(parseDraftSummary2("5:2", parseDraftSummary("3:3:1"))).toEqual({ round: 3, slot: 5, rents: 2 });
  });
  it("wants the first view, both numbers, slot 0..5 and rents 1..2 above the first view's", () => {
    expect(() => parseDraftSummary2("3:1", null)).toThrow(/no first view/);
    for (const bad of ["3", "3:", ":1", "3:1:0", "x:1", "6:1", "3:0", "3:3"]) expect(() => parseDraftSummary2(bad, first)).toThrow();
    expect(() => parseDraftSummary2("3:1", parseDraftSummary("2:2:1"))).toThrow(/range/);
    expect(() => parseDraftSummary2("3:2", parseDraftSummary("2:2:2"))).toThrow(/range/);
  });
  it("the second view's compare is the first view's compare with its own option and record", () => {
    const opt = parseDraftSummary2("3:1", first)!;
    expect(draftSummaryCompare(opt, null, null)).toMatchObject({ checked: false, applies: false, match: true, matchExceptKnown: true });
    expect(draftSummaryCompare(opt, { done: true, round: 2, slot: 4, rents: 1 }, null)).toMatchObject({ match: false });
  });
});

describe("rsd2 second view plumbing", () => {
  const sh = readFileSync(new URL("../tools/audio/romRoundReplay.sh", import.meta.url), "utf8");
  const py = readFileSync(new URL("../tools/audio/romRoundDriver.py", import.meta.url), "utf8");
  const ts = readFileSync(new URL("../tools/integration/soundCensusRomReplay.ts", import.meta.url), "utf8");
  it("the shell adds an ID suffix and arguments only when REPLAY_DRAFT_SUMMARY2 is set", () => {
    expect(sh).toContain('[ -n "${REPLAY_DRAFT_SUMMARY2:-}" ] && ID="$ID-v2-${REPLAY_DRAFT_SUMMARY2//:/-}"');
    expect(sh).toContain('${REPLAY_DRAFT_SUMMARY2:+--draft-summary2 "$REPLAY_DRAFT_SUMMARY2"}');
    expect(sh).toContain('${REPLAY_DRAFT_SUMMARY2:+--draft-summary2="$REPLAY_DRAFT_SUMMARY2"}');
  });
  it("the driver builds the second script only with a first, starts it when the first is done, and records it only when built", () => {
    expect(py).toContain('"draftSummary2": None if opt("--draft-summary2") in (None, "")');
    expect(py).toContain("if ds2 is not None and draft_summary is not None else None");
    expect(py).toContain('ds_now = draft_summary2 if draft_summary is not None and draft_summary.phase == "done" else draft_summary');
    expect(py).toContain("if draft_summary2 is not None:\n        progress[\"draftSummary2\"] = draft_summary2.record()");
    expect(py).toContain("needs --draft-summary, with more rents than the first view's");
  });
  it("the compare adds no row and no top-level key without the option, and counts the second view's class", () => {
    expect(ts).toContain("draftSummary2 === null ? {} : { draftSummary2Option:");
    expect(ts).toContain("draftSummary2Row === null ? {} : { draftSummary2: draftSummary2Row }");
    expect(ts).toContain("knownDraftSummary2: draftSummary2Row.knownDifference");
    expect(readFileSync(new URL("../tools/audio/romRoundSummary.py", import.meta.url), "utf8")).toContain('for k in ("knownDraftSummary", "knownDraftSummary2")');
  });
});
