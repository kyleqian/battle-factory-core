# cln18 — `tests/helpers/iu120Rows.ts` mirror guard

Problem (PAPERCUTS 2026-11-24): `tests/helpers/iu120Rows.ts` (and `tests/helpers/land97LeadAges.ts`) keep test-side copies of production timing tables.
73 test files import the helper (`tests/animation/live*`, `iu120*`, `land97*`, `hit1*`, ...). Whenever a worker folds a new ROM row into a production table, the copy goes
stale and those tests fail later, outside the worker's importer set (five times in the 2026-11-24 run).

## Decision

The copies stay copies. Each one is the ROM expectation the pins hold production against (`tests/iu120UniversalRows.test.ts` and `tests/hit1MoveHitTiming.test.ts`
compare production with the helper's `IU120_NO_PRE_ROW_SIDES` / `IU120_POST_ROW_SIDES` / `hit1SeWaitRows` on purpose), so importing them from production would turn those
pins into `x === x`. Instead:

- `tests/iu120RowsMirror.test.ts` (12 tests, about 0.2 s plus the 10 s module import) compares every table that has a production counterpart and fails with
  `tests/helpers/iu120Rows.ts <TABLE> is out of date with <production source>: move N: helper a / production b. Update tests/helpers/iu120Rows.ts <TABLE> to the new ROM row`.
- The mirror test is always in `tools/test/test-gate.list` (`tools/test/generateTestGate.ts` adds it next to the gate self-check; it is not in `gate-durations.tsv`, so it could not be
  picked by the budget rules). Every worker's `npm run test:gate` therefore catches a stale copy. Regenerating the list leaves it in.
- Production source change: only `export` added to existing consts in `src/engine/battleResolutionPresentationRender.ts` (`LIVE_MOVE_PRE_ROWS`, `LIVE_MOVE_POST_ROWS`,
  `LIVE_MOVE_IDLE_LEAD_ROWS`, `LIVE_MOVE_NO_PRE_ROW_SIDES`, `LIVE_MOVE_POST_ROW_SIDES`, `LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS`, `LIVE_MOVE_UNMEASURED_UNIVERSAL_ROW_IDS`,
  `HPD4_BODY_TAIL_ROWS`, `LSE2_BODY_TAIL_ROWS`, `LIVE_MOVE_LEADLESS_TAIL_ROWS`). No behaviour change: census seeds 0..199, Scene ON and OFF, eventsDigest 200/200 and commands
  200 battles identical / 0 changed (ON 63,530 commands, OFF 62,235), byte-identical shards 2/2 (base `53435dc31`, arms in `/tmp/cln18-cen`).
- The helper is also exported more widely (`ONT193_SCRIPT_TAIL_FRAMES`, `IU120_BODY_RULES`, `S_LEAD_RULE_IDS`, `C_LEAD_RULE_IDS`, `STA5_STATUS_TAIL_IDS`,
  `SHAPE_A_WINDOW_SHORT_ROWS`, `SHAPE_A_LEADS`, `LIVE_MOVE_LEADLESS_TAIL_ROWS`, `Iu120BodyRule`) so the mirror test can read them.

Real drift the mirror found on first run (helper brought in line; none is used by any of the 73 files, before / after pass counts identical): Magnitude 222 and Focus Punch 264
were missing from the shape-A ids (production: `LSE4_SHAPE_A_MOVE_IDS` / `HIT1_SHAPE_A_MOVE_IDS`); Grasswhistle 320's c-lead tail was 0, production's window adjust is -2.
Two gaps stay as explicit, self-expiring exemptions in the test's `EXEMPT` map (the test fails when an exemption stops diverging): Absorb 71 (the helper carries it as the
explicit rule `{ defaultLead 5, tail 5 }` = shape-A 3 + 2 window-short rows, not as a shape-A id) and Sweet Kiss 186 (production c-lead adjust 2 from cfs1; the helper has no
ROM-measured lead for it and no helper user).

## Inventory

Class: **a** pure copy, import from production; **b** independent ROM expectation kept in the helper, guarded by the mirror test; **c** helper-only logic.
No table ended up in class a: every copy is also a ROM expectation a pin compares production against (see Decision).

| Name (tests/helpers/iu120Rows.ts unless noted) | Class | Production counterpart | Mirror check |
|---|---|---|---|
| `IU120_PRE_ROWS`, `IU120_POST_ROWS` | b | `LIVE_MOVE_PRE_ROWS`, `LIVE_MOVE_POST_ROWS` (Render) | equal |
| `IU120_NO_PRE_ROW_SIDES` | b | `LIVE_MOVE_NO_PRE_ROW_SIDES` | map equal |
| `IU120_POST_ROW_SIDES` | b | `LIVE_MOVE_POST_ROW_SIDES` | map equal |
| `IU120_UNMEASURED_IDS` | b | `LIVE_MOVE_UNMEASURED_UNIVERSAL_ROW_IDS` | set equal |
| `HIT1_CMD_END_SE_WAIT_ROWS` (id keys) | b | `liveMoveEndSeWaitRows` (derived from `animEndSeWait.ts` + se-song-rows) | every move 0..359, both sides, plain request; `"id@D"` keys (Sky Attack, Scary Face windows) are checked by `hit1MoveHitTiming` only |
| `hit1SeWaitRows`, `iu120Pre`, `iu120Post`, `iu120Extra` | c | the formulas of `liveMoveUniversalRows` | covered by `iu120UniversalRows` (slow) |
| `ONT193_SCRIPT_TAIL_FRAMES`, `ont193ScriptTail` | b / c | `liveMoveScriptTailFrames` = `scriptTailRows + trail - post`; `scriptTailRows` is script-derived | partial: every move with tail frames has a trail (post-row side or `LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS`); the frame counts are pinned by `ont193SceneOnTails` |
| `SHAPE_A_RULE_IDS` (via `IU120_BODY_RULES`) | b | `BODY_LEAD_RULE` "shape-a" (`bodyHitTailRuleApplies`) | set equal over ids 0..359 (71 exempt) |
| `S_LEAD_RULE_IDS` | b | `LEAD4_S_LEAD_MOVE_IDS` (`bodySLeadRuleApplies`) | set equal |
| `C_LEAD_RULE_IDS` | b | `C_LEAD_WINDOW_ADJUST` keys (`bodyCLeadRuleApplies`) | set equal (186 exempt) |
| `IU120_BODY_RULES` tails | b | `HPD4_BODY_TAIL_ROWS`, `STA5_STATUS_BODY_TAIL_ROWS`, `LSE2_BODY_TAIL_ROWS`, `C_LEAD_WINDOW_ADJUST` | map equal per class; the rule set equals "every id with a production body-lead rule" |
| `IU120_BODY_RULES` leads, `SHAPE_A_LEADS`, `HPD4_BODY_LEAD_ROWS` | b | none: production's lead is the kernel's instruction counter, not a table | not mirrorable; pinned by the lead / hpd tests against ROM labs |
| `STA5_STATUS_TAIL_IDS` | b | keys of `STA5_STATUS_BODY_TAIL_ROWS` | set equal (`bodyStatusTailRuleApplies`) |
| `SHAPE_A_WINDOW_SHORT_ROWS` | b | `LSE4_WINDOW_SHORT_ROWS` restricted to shape-a ids | map equal (71 exempt) |
| `LIVE_MOVE_LEADLESS_TAIL_ROWS` | b | `LIVE_MOVE_LEADLESS_TAIL_ROWS` (incl. `HIE5_RESTORE_HP_BODY_TAIL_ROWS`) | map equal |
| `shapeA`, `cLead`, `hpd4BodyTail`, `defaultBodyLead`, `hpd4BodyRows`, `iu120Ages`, `iu120EffectAges` | c | none (age / row-count composition) | none |
| `tests/helpers/land97LeadAges.ts` `LAND97_LEAD_ROWS` | b | `LIVE_MOVE_IDLE_LEAD_ROWS` | map equal |
| `land97Ages` | c | none | none |

## Brief advice (replaces PAPERCUTS "grep tests/helpers/iu120Rows.ts for every table you touch")

- Changing a production timing table: run `npm run test:gate` (or `npx vitest run tests/iu120RowsMirror.test.ts`, about 15 s). A stale copy fails there with the table's name; update that
  table in `tests/helpers/iu120Rows.ts` (or `land97LeadAges.ts`) to the new ROM row in the same commit. No need to grep for it first.
- A new class membership, tail or window-short row that has no helper rule yet fails `IU120_BODY_RULES ... is out of date`; add the helper rule with the ROM-measured lead, or an `EXEMPT`
  entry with the reason if the helper has no user for it.
- Adding a NEW production table that the helper must copy: export it from `src`, add its comparison to `tests/iu120RowsMirror.test.ts`.
- Values the mirror cannot see (leads, ONT193 frame counts, the `"id@D"` HIT1 keys) are still caught only by the slow `tests/animation/live*` files: run the adapters of the moves you touched.

## Verification (2026-11-25, base 53435dc31)

- The 73 files importing `tests/helpers/iu120Rows.ts`, before and after: 36 files 480 tests + 37 files 540 tests, 0 failed both times (1,020 tests); no pin edited.
- A deliberately stale helper value (`LIVE_MOVE_LEADLESS_TAIL_ROWS` 120: 9 -> 10) makes the mirror fail with the table named and the update step.
- Census 0..199 both scenes: see above (digest and commands identical).
