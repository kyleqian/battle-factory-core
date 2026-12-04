import { describe, expect, it } from "vitest";
import { generatedCommandAnimationReplay } from "../tools/integration/generatedCommandAnimationReplay.ts";
import { hit1SeWaitRows, hpd4BodyRows, iu120Ages, iu120Extra } from "./helpers/iu120Rows.ts";

describe("ordinary contact animation command lifecycle", () => {
  it("renders each Twineedle hit, then KO/replacement before the next target's hits", () => {
    const replay = generatedCommandAnimationReplay(52, "on", [0, 0]);
    const hits = replay.animations.filter(a => a.moveId === 41);
    expect(hits.map(a => a.opponent)).toEqual(["CACNEA", "CACNEA", "PONYTA", "PONYTA"]);
    // hit1: each hit's command also holds Cmd_end's SE_M_HORN_ATTACK wait (17 rows; ROM: 63 rows from the activation to the fall, every hit).
    // mhl1 (mhm1): Twineedle is a shape-A multi-hit body: hit 1 presents the used-print lead 15 + the hit tail (hpd4BodyRows), hit 2 the loop's lead 12 (labs mhs1-twineedle-pfirst-on: bodyLeadFrames 15 / 12).
    const rows = [37 + 10 + hit1SeWaitRows(41) + iu120Extra(41) + hpd4BodyRows(41), 37 + 10 + hit1SeWaitRows(41) + iu120Extra(41) + hpd4BodyRows(41, 12)];
    expect(rows).toEqual([85, 82]);
    expect(hits.every((a, i) => a.ages.length === rows[i % 2]! && a.ages[0] === 0 && a.ages.at(-1) === rows[i % 2]! - 1)).toBe(true);
    expect(replay.requests.filter(r => r.moveId === 41).map(r => [r.turn, r.multihit])).toEqual([
      [0, 2], [1, 1], [0, 2], [1, 1],
    ]);
    const types = replay.commands.map(c => c.type);
    expect(types.indexOf("faint")).toBeGreaterThan(types.indexOf("move-animation"));
    expect(types.indexOf("switch-in")).toBeGreaterThan(types.indexOf("faint"));
    expect(replay.state.battleCommandPresentation?.lifecycle.phase).toBe("action-menu");
  }, 60000);

  it("completes all three Fury Swipes bodies and preserves the remaining-hit counters", () => {
    const replay = generatedCommandAnimationReplay(71, "on", [0]);
    const hits = replay.animations.filter(a => a.moveId === 154);
    expect(hits).toHaveLength(3);
    // lead3 B2: hit 1 carries the shape-A lead and tail (hpd4BodyRows). rec7 (rcp2 b): Fury Swipes joined the shape-A loop (labs rcp2-fsp-on-s{3,5,6}),
    // so hits 2+ take the loop lead 12 like Twineedle (mhl1).
    const rows = [48 + iu120Extra(154) + hpd4BodyRows(154), 48 + iu120Extra(154) + hpd4BodyRows(154, 12)];
    expect(rows).toEqual([69, 66]);
    expect(hits.every((a, i) => { const n = rows[i === 0 ? 0 : 1]!; return a.ages.length === n && a.ages.at(-1) === n - 1; })).toBe(true);
    expect(replay.requests.filter(r => r.moveId === 154).map(r => [r.turn, r.multihit])).toEqual([
      [0, 3], [1, 2], [2, 1],
    ]);
    expect(replay.commands.filter(c => c.type === "hp").length).toBeGreaterThanOrEqual(3);
    expect(replay.state.battleCommandPresentation?.lifecycle.phase).toBe("action-menu");
  }, 60000);

  it.each([
    { seed: 7, moveId: 242, player: "MAWILE", opponent: "VOLBEAT", frames: 142 },
    { seed: 36, moveId: 163, player: "CHARMELEON", opponent: "PHANPY", frames: 46 },
  ])("restarts $moveId on a subsequent ordinary command with current field art", row => {
    const replay = generatedCommandAnimationReplay(row.seed, "on", [0, 0]);
    const effects = replay.animations.filter(a => a.moveId === row.moveId);
    expect(effects).toHaveLength(2);
    for (const effect of effects) {
      expect(effect).toMatchObject({ attacker: 0, player: row.player, opponent: row.opponent });
      expect(effect.ages).toEqual(iu120Ages(row.moveId, row.frames));
    }
    expect(replay.boundaries).toHaveLength(3);
    expect(replay.state.battleCommandPresentation?.lifecycle.phase).toBe("action-menu");
  }, 60000);
});
