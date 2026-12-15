import { describe, expect, it } from "vitest";
import type { BattleMoveAnimationRequest } from "../src/engine/battleMoveAnimation.ts";
import {
  C_LEAD_WINDOW_ADJUST, LSE4_WINDOW_SHORT_ROWS, STA5_STATUS_BODY_TAIL_ROWS, bodyCLeadRuleApplies, bodyGapPrintRuleApplies, bodyHitTailRuleApplies, bodyLeadOnlyRuleApplies,
  bodyLeadRuleApplies, bodyLse2RuleApplies, bodySLeadRuleApplies, bodyStatusTailRuleApplies,
} from "../src/engine/battleResolutionPresentation.ts";
import type { BattleResolutionDisplayedField } from "../src/engine/battleResolutionPresentation.ts";
import {
  HPD4_BODY_TAIL_ROWS, LIVE_MOVE_IDLE_LEAD_ROWS, LIVE_MOVE_LEADLESS_TAIL_ROWS, LIVE_MOVE_NO_PRE_ROW_SIDES, LIVE_MOVE_POST_ROWS, LIVE_MOVE_POST_ROW_SIDES,
  LIVE_MOVE_PRE_ROWS, LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS, LIVE_MOVE_UNMEASURED_UNIVERSAL_ROW_IDS, LSE2_BODY_TAIL_ROWS, liveMoveEndSeWaitRows,
} from "../src/engine/battleResolutionPresentationRender.ts";
import { LAND97_LEAD_ROWS } from "./helpers/land97LeadAges.ts";
import {
  C_LEAD_RULE_IDS, HIT1_CMD_END_SE_WAIT_ROWS, IU120_BODY_RULES, IU120_NO_PRE_ROW_SIDES, IU120_POST_ROWS, IU120_POST_ROW_SIDES, IU120_PRE_ROWS,
  IU120_UNMEASURED_IDS, LIVE_MOVE_LEADLESS_TAIL_ROWS as HELPER_LEADLESS_TAIL_ROWS, ONT193_SCRIPT_TAIL_FRAMES, SHAPE_A_WINDOW_SHORT_ROWS, S_LEAD_RULE_IDS, STA5_STATUS_TAIL_IDS,
} from "./helpers/iu120Rows.ts";

// cln18 (docs/cln18-iu120-mirror.md): tests/helpers/iu120Rows.ts (and land97LeadAges.ts) keep their own, test-side copies of the production timing
// tables so a frame pin never reads the code it checks. A copy goes stale whenever a worker folds a new ROM row into production; the 73 live adapter
// tests that import the helper then fail far from the change. This fast test compares every copy with production and names the table to update.
const stale = (table: string, source: string, diffs: readonly string[]): string =>
  `tests/helpers/iu120Rows.ts ${table} is out of date with ${source}: ${diffs.join("; ")}. Update tests/helpers/iu120Rows.ts ${table} to the new ROM row (or, if production's row is the mistake, fix production).`;
const mapDiffs = (helper: ReadonlyMap<number, number>, production: ReadonlyMap<number, number>): string[] => {
  const ids = [...new Set([...helper.keys(), ...production.keys()])].sort((a, b) => a - b);
  return ids.filter((id) => helper.get(id) !== production.get(id)).map((id) => `move ${id}: helper ${helper.get(id) ?? "absent"} / production ${production.get(id) ?? "absent"}`);
};
const setDiffs = (helper: ReadonlySet<number>, production: ReadonlySet<number>): string[] => {
  const ids = [...new Set([...helper, ...production])].sort((a, b) => a - b);
  return ids.filter((id) => helper.has(id) !== production.has(id)).map((id) => `move ${id}: helper ${helper.has(id) ? "in" : "out"} / production ${production.has(id) ? "in" : "out"}`);
};
// Known, deliberate helper gaps: the helper's value is not a copy of production's (an explicit rule, or a ROM lead nobody measured). An entry must still diverge:
// when the helper is brought in line, delete it here (the test fails on a stale exemption too).
const EXEMPT: ReadonlyMap<string, ReadonlyMap<number, string>> = new Map([
  ["IU120_BODY_RULES (tail \"shape-a\")", new Map([[71, "Absorb is carried as the explicit rule { defaultLead 5, tail 5 } (shape-A 3 + 2 window-short rows)"]])],
  ["SHAPE_A_WINDOW_SHORT_ROWS", new Map([[71, "Absorb: carried by its explicit tail-5 rule, see IU120_BODY_RULES"]])],
  ["C_LEAD_RULE_IDS", new Map([[186, "Sweet Kiss: production's window adjust 2 is cfs1's; the helper has no ROM-measured lead for it (no helper user)"]])],
  ["IU120_BODY_RULES / S_LEAD_RULE_IDS", new Map([[186, "Sweet Kiss: no helper rule, see C_LEAD_RULE_IDS"]])],
  ["IU120_BODY_RULES tails of the c-lead bodies", new Map([[186, "Sweet Kiss: no helper rule, see C_LEAD_RULE_IDS"]])],
]);
const withoutExempt = (table: string, diffs: readonly string[]): string[] => {
  const exempt = EXEMPT.get(table);
  if (exempt === undefined) return [...diffs];
  const live = new Set(diffs.map((d) => Number(/^move (\d+)/.exec(d)![1])));
  const expired = [...exempt.keys()].filter((id) => !live.has(id)).map((id) => `move ${id}: the exemption for ${table} no longer diverges, delete it from EXEMPT (${exempt.get(id)})`);
  return [...diffs.filter((d) => !exempt.has(Number(/^move (\d+)/.exec(d)![1]))), ...expired];
};
const MOVE_IDS = Array.from({ length: 360 }, (_, id) => id);
const idsWhere = (predicate: (id: number) => boolean): ReadonlySet<number> => new Set(MOVE_IDS.filter(predicate));

describe("iu120Rows mirror: universal rows (battleResolutionPresentationRender.ts)", () => {
  it("IU120_PRE_ROWS / IU120_POST_ROWS", () => {
    expect([IU120_PRE_ROWS, IU120_POST_ROWS], stale("IU120_PRE_ROWS / IU120_POST_ROWS", "LIVE_MOVE_PRE_ROWS / LIVE_MOVE_POST_ROWS", [])).toEqual([LIVE_MOVE_PRE_ROWS, LIVE_MOVE_POST_ROWS]);
  });
  it("IU120_NO_PRE_ROW_SIDES", () => {
    const diffs = mapDiffs(IU120_NO_PRE_ROW_SIDES, LIVE_MOVE_NO_PRE_ROW_SIDES);
    expect(diffs, stale("IU120_NO_PRE_ROW_SIDES", "LIVE_MOVE_NO_PRE_ROW_SIDES", diffs)).toEqual([]);
  });
  it("IU120_POST_ROW_SIDES", () => {
    const diffs = mapDiffs(IU120_POST_ROW_SIDES, LIVE_MOVE_POST_ROW_SIDES);
    expect(diffs, stale("IU120_POST_ROW_SIDES", "LIVE_MOVE_POST_ROW_SIDES", diffs)).toEqual([]);
  });
  it("IU120_UNMEASURED_IDS", () => {
    const diffs = setDiffs(IU120_UNMEASURED_IDS, LIVE_MOVE_UNMEASURED_UNIVERSAL_ROW_IDS);
    expect(diffs, stale("IU120_UNMEASURED_IDS", "LIVE_MOVE_UNMEASURED_UNIVERSAL_ROW_IDS", diffs)).toEqual([]);
  });
  it("LAND97_LEAD_ROWS (tests/helpers/land97LeadAges.ts)", () => {
    const diffs = mapDiffs(LAND97_LEAD_ROWS, LIVE_MOVE_IDLE_LEAD_ROWS);
    expect(diffs, `tests/helpers/land97LeadAges.ts LAND97_LEAD_ROWS is out of date with LIVE_MOVE_IDLE_LEAD_ROWS: ${diffs.join("; ")}. Update tests/helpers/land97LeadAges.ts LAND97_LEAD_ROWS to the new ROM row.`).toEqual([]);
  });
});

describe("iu120Rows mirror: Cmd_end SE-wait rows (liveMoveEndSeWaitRows)", () => {
  const field = {
    player: { species: 53, name: "MON", side: "player", battler: 0, partyIndex: 0, level: 50, hp: 100, maxHP: 100, gender: "male", status: "none", moveIds: [0, 0, 0, 0], currentPP: [0, 0, 0, 0], ppBonuses: 0 },
    opponent: { species: 80, name: "MON", side: "trainer", battler: 1, partyIndex: 0, level: 50, hp: 100, maxHP: 100, gender: "male", status: "none", moveIds: [0, 0, 0, 0], currentPP: [0, 0, 0, 0], ppBonuses: 0 },
  } as unknown as BattleResolutionDisplayedField;
  const req = (moveId: number, attacker: 0 | 1): BattleMoveAnimationRequest =>
    ({ moveId, attacker, target: attacker === 0 ? 1 : 0, turn: 0, power: 50, damage: 30, friendship: 255, multihit: 0 }) as BattleMoveAnimationRequest;

  it("HIT1_CMD_END_SE_WAIT_ROWS: every move's rows, both sides (a duration-keyed body is checked by its own test)", () => {
    const diffs: string[] = [];
    for (const id of MOVE_IDS) {
      for (const attacker of [0, 1] as const) {
        const production = liveMoveEndSeWaitRows(req(id, attacker), field);
        const helper = HIT1_CMD_END_SE_WAIT_ROWS.get(id) ?? 0;
        if (production !== helper) diffs.push(`move ${id} ${attacker === 0 ? "player" : "opponent"}: helper ${helper} / production ${production}`);
      }
    }
    expect(diffs, stale("HIT1_CMD_END_SE_WAIT_ROWS", "liveMoveEndSeWaitRows", diffs)).toEqual([]);
  });
});

describe("iu120Rows mirror: script tails and body rules", () => {
  it("LIVE_MOVE_LEADLESS_TAIL_ROWS", () => {
    const diffs = mapDiffs(HELPER_LEADLESS_TAIL_ROWS, LIVE_MOVE_LEADLESS_TAIL_ROWS);
    expect(diffs, stale("LIVE_MOVE_LEADLESS_TAIL_ROWS", "LIVE_MOVE_LEADLESS_TAIL_ROWS (incl. HIE5_RESTORE_HP_BODY_TAIL_ROWS)", diffs)).toEqual([]);
  });

  it("SHAPE_A_WINDOW_SHORT_ROWS: LSE4_WINDOW_SHORT_ROWS of the shape-a bodies", () => {
    const production = new Map([...LSE4_WINDOW_SHORT_ROWS].filter(([id]) => bodyHitTailRuleApplies(id)));
    const diffs = withoutExempt("SHAPE_A_WINDOW_SHORT_ROWS", mapDiffs(SHAPE_A_WINDOW_SHORT_ROWS, production));
    expect(diffs, stale("SHAPE_A_WINDOW_SHORT_ROWS", "LSE4_WINDOW_SHORT_ROWS", diffs)).toEqual([]);
  });

  it("ONT193_SCRIPT_TAIL_FRAMES: every move with tail frames has a known trail in production (a post-row side or LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS)", () => {
    const diffs = [...ONT193_SCRIPT_TAIL_FRAMES.keys()].filter((id) => !LIVE_MOVE_POST_ROW_SIDES.has(id) && !LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS.has(id))
      .map((id) => `move ${id}: helper tail ${ONT193_SCRIPT_TAIL_FRAMES.get(id)} but production has no trail`);
    expect(diffs, stale("ONT193_SCRIPT_TAIL_FRAMES", "LIVE_MOVE_POST_ROW_SIDES / LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS", diffs)).toEqual([]);
  });

  it("rule classes: shape-a / s-lead / c-lead / status-tail membership", () => {
    const helperShapeA = new Set([...IU120_BODY_RULES].filter(([, rule]) => rule.tail === "shape-a").map(([id]) => id).concat([59, 274, 286, 354, 170, 268, 199, 221, 307, 308, 338, 141, 177, 344, 181, 311, 130]));
    const classes: ReadonlyArray<readonly [string, ReadonlySet<number>, (id: number) => boolean]> = [
      ["IU120_BODY_RULES (tail \"shape-a\")", helperShapeA, bodyHitTailRuleApplies],
      ["S_LEAD_RULE_IDS", S_LEAD_RULE_IDS, bodySLeadRuleApplies],
      ["C_LEAD_RULE_IDS", C_LEAD_RULE_IDS, bodyCLeadRuleApplies],
      ["STA5_STATUS_TAIL_IDS", STA5_STATUS_TAIL_IDS, bodyStatusTailRuleApplies],
    ];
    for (const [table, helper, applies] of classes) {
      const diffs = withoutExempt(table, setDiffs(helper, idsWhere(applies)));
      expect(diffs, stale(table, "BODY_LEAD_RULE (battleResolutionPresentation.ts)", diffs)).toEqual([]);
    }
  });

  it("IU120_BODY_RULES knows a rule for exactly the moves production gives a body-lead rule", () => {
    const helper = new Set([...IU120_BODY_RULES.keys(), ...S_LEAD_RULE_IDS]);
    const diffs = withoutExempt("IU120_BODY_RULES / S_LEAD_RULE_IDS", setDiffs(helper, idsWhere(bodyLeadRuleApplies)));
    expect(diffs, stale("IU120_BODY_RULES / S_LEAD_RULE_IDS", "BODY_LEAD_RULE (battleResolutionPresentation.ts)", diffs)).toEqual([]);
    const gapOrLeadOnly = idsWhere((id) => bodyGapPrintRuleApplies(id) || bodyLeadOnlyRuleApplies(id) || bodyLse2RuleApplies(id));
    const missing = [...gapOrLeadOnly].filter((id) => !IU120_BODY_RULES.has(id)).map((id) => `move ${id}: no helper rule`);
    expect(missing, stale("IU120_BODY_RULES", "the lse2 / gap-print / lead-only classes", missing)).toEqual([]);
  });

  it("IU120_BODY_RULES tails: lead-table (HPD4), status-tail (STA5), lse2, c-lead (window adjust)", () => {
    const tails = (ids: Iterable<number>): Map<number, number> => new Map([...ids].map((id) => [id, IU120_BODY_RULES.get(id)?.tail as number]));
    const tables: ReadonlyArray<readonly [string, ReadonlyMap<number, number>, ReadonlyMap<number, number>]> = [
      ["IU120_BODY_RULES tails of the lead-table bodies", tails(HPD4_BODY_TAIL_ROWS.keys()), HPD4_BODY_TAIL_ROWS],
      ["IU120_BODY_RULES tails of the status-tail bodies", tails(STA5_STATUS_BODY_TAIL_ROWS.keys()), STA5_STATUS_BODY_TAIL_ROWS],
      ["IU120_BODY_RULES tails of the lse2 bodies", tails(idsWhere(bodyLse2RuleApplies)), new Map([...idsWhere(bodyLse2RuleApplies)].map((id): [number, number] => [id, LSE2_BODY_TAIL_ROWS.get(id) ?? 0]))],
      ["IU120_BODY_RULES tails of the c-lead bodies", tails(C_LEAD_WINDOW_ADJUST.keys()), C_LEAD_WINDOW_ADJUST],
    ];
    for (const [table, helper, production] of tables) {
      const diffs = withoutExempt(table, mapDiffs(helper, production));
      expect(diffs, stale(table, "HPD4_BODY_TAIL_ROWS / STA5_STATUS_BODY_TAIL_ROWS / LSE2_BODY_TAIL_ROWS / C_LEAD_WINDOW_ADJUST", diffs)).toEqual([]);
    }
  });
});
