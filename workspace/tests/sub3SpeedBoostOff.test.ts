// sub3 (docs/aud251-s11-scoreboard-refresh.md, section "sub3"): Scene OFF Speed Boost after a failed head (the foe's Teleport). ROM labs sub3-spbn-off (no doll) / sub3-spbt-off (doll):
// the stat animation starts 1 row later than the ofp1 dispatch rows; behind a doll the skipped STATS_CHANGE keeps a 1-row placeholder.
import { describe, expect, it } from "vitest";
import { runLab as run } from "./helpers/sub3LabRun.ts";

describe("sub3: Speed Boost after a failed head (Scene OFF)", () => {
  it("sub3-spbn-off: SE 239 at ROM 447, the Speed Boost print 521", { timeout: 180000 }, () => {
    const { se, messages } = run("sub3-spbn-off", "off");
    expect(se.get(239)).toContain(447);
    expect(messages).toContain(521);
  });

  it("sub3-spbt-off (behind a doll): the Speed Boost print on ROM 440", { timeout: 180000 }, () => {
    expect(run("sub3-spbt-off", "off").messages).toContain(440);
  });
});
