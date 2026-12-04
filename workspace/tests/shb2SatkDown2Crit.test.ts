// shb2 (docs/aud251-s11-scoreboard-refresh.md "shb2", t2k27 lead 4; T2Z s235 d2 ON + OFF, Overheat after a neutral crit hit): `critmessage; waitmessage LONG` hands `BattleScript_SAtkDown2` its stat-change
// animation 85 rows after the crit print's waitmessage row; the engine opened the stats-change command 5 rows early (SE 245 -5, the stat print -5, the faint SE -6). Window proof (ROM probes of the corpus
// seed, engine-only re-run): SE 245 ON 848 / OFF 409 = ROM, stat print OFF 499 = ROM. No lab pins the frames: the ROM's Overheat-vs-Seismic-Toss labs' move order does not reproduce in the engine (12 ROM seeds scanned).
import { describe, expect, it } from "vitest";
import { satkDown2AfterCritMessage } from "../src/engine/battleResolutionPresentation.ts";

type Row = [kind: string, label: string, extra?: Record<string, unknown>];
const events = (rows: Row[]) => rows.map(([kind, sourceLabel, extra], sequence) => ({ sequence, payload: { kind, ...extra }, provenance: { sourceLabel, instructionExecution: sequence } })) as never;
const HIT = "BattleScript_HitFromAtkAnimation";
const crit: Row = ["message", HIT, { messageId: "STRINGID_CRITICALHIT" }];
const statsChange = (label: string): Row => ["animation", label, { animationId: "STATS_CHANGE", battler: 1 }];

describe("shb2: Overheat / Superpower self-drop after a crit print", () => {
  it("matches the self-drop animation that directly follows the crit print", () => {
    expect(satkDown2AfterCritMessage(events([crit, statsChange("BattleScript_SAtkDown2")]), 1)).toBe(true);
    expect(satkDown2AfterCritMessage(events([crit, statsChange("BattleScript_AtkDefDown")]), 1)).toBe(true);
    expect(satkDown2AfterCritMessage(events([crit, ["set-battler-pp-data", HIT], statsChange("BattleScript_SAtkDown2")]), 2)).toBe(true);
  });
  it("does not match a result print between (the fmh1 rule's), another script, a hit's own hp row, or a crit from another script", () => {
    expect(satkDown2AfterCritMessage(events([crit, ["message", HIT, { messageId: "STRINGID_SUPEREFFECTIVE" }], statsChange("BattleScript_SAtkDown2")]), 2)).toBe(false);
    expect(satkDown2AfterCritMessage(events([crit, statsChange("BattleScript_StatDown")]), 1)).toBe(false);
    expect(satkDown2AfterCritMessage(events([crit, ["hp-change", HIT], statsChange("BattleScript_SAtkDown2")]), 2)).toBe(false);
    expect(satkDown2AfterCritMessage(events([["message", "BattleScript_DoMultiHit", { messageId: "STRINGID_CRITICALHIT" }], statsChange("BattleScript_SAtkDown2")]), 1)).toBe(false);
    expect(satkDown2AfterCritMessage(events([["hp-change", HIT], statsChange("BattleScript_SAtkDown2")]), 1)).toBe(false);
  });
});
