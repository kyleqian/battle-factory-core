# ibx1: the player's healthbox in the locked turns after a switch

Step ibx1, integration lane (Battle Scene ON :8012, OFF :8014 as control). Handoff item 4b (i), Kyle 2026-11-12:
the player switches on the turn the foe starts a locked move (Ice Ball); in the next two locked turns the
player's healthbox disappears through the foe's text and animation, and is back once the resolution ends.

## Result: it no longer reproduces; the fix landed incidentally in hpb1

- The report was made at e2cd1f1cd (2026-11-12). hpb1 (30fee6b57, 2026-11-20) made the render view replay an
  earlier segment's `switch-in` (sprite and healthbox visibility) in
  `createBattleResolutionPresentationRenderView` (`src/engine/battleResolutionPresentationRender.ts`, the
  earlier-segments loop). That is exactly the missing piece: the locked turns are appended as segments 1 and 2 of the
  SAME resolution as the switch (`appendBattleResolutionLockedActionContinuation`, `sourceDecision` still
  `{kind: "switch"}`), the switch's recall hid the box in segment 0, and nothing in the later segments re-sent it.
- No production change was needed or made. The lead (`retainedLockedActionPresentationOwner` / `sourceDecision`)
  is fine: no later segment contains a player recall, so the box is only hidden between the switch's own recall and
  send-in (segment 0).

## Labs (committed fixtures)

`tools/battle-lab/ibx1-{iceball,rollout}-switch-{on,off}.json` (+ `tools/compare/traces/ibx1-*.json`).
Staged with mechanicLab `overrides.parties` (player BEEDRILL lead with a bench mon, foe lvl 47 species 225
DELIBIRD, foe move 301 Ice Ball or 205 Rollout, seed 2 so the second locked hit lands and the foe faints on turn 3).
Inputs: switch turn (DOWN, A party menu, DOWN slot 1, A, A SHIFT), then two more turns of A, A (Fight, first
move; the foe is locked).

## Evidence (ROM lab dense captures vs engine, player healthbox present per frame)

Dense captures (every frame, chunked 256 per oracle run) over the locked turns, both scenes, both moves, compared
with the engine's rendered box (body colour 255,255,222 in x126..240, y86..120):

| lab | frames compared | ROM present | engine present | ROM present / engine absent | ROM absent / engine present |
|---|---|---|---|---|---|
| ibx1-iceball-switch-on | 1601 | 1601 | 1601 | 0 | 0 |
| ibx1-iceball-switch-off | 1441 | 1441 | 1441 | 0 | 0 |
| ibx1-rollout-switch-on | 1601 | 1601 | 1601 | 0 | 0 |
| ibx1-rollout-switch-off | 1441 | 1441 | 1441 | 0 | 0 |

Frame windows (lab frames, engine segment 1 = the first locked turn, segment 2 = the second): ON seg 1 about
1299-1932, seg 2 about 2321-2850; OFF seg 1 about 1308-1699, seg 2 about 2330-2655. The dense compare covers
the whole 1250-3100 range around them.

Negative control (hpb1's four-line `switch-in` block removed from the render view): the engine loses the box in
96 of 232 sampled Ice Ball ON frames, in exactly the reported pattern (gone through the foe's locked turns). The
new test fails on all four labs in that state and passes with the block (checked this session; the file was
restored and `git diff -- src` is empty).

Real-route scan (RandomPlayer soak driver, seeds 0..119, both scenes): no unexpected hidden-box frame in any
retained locked continuation.

## Tier-1 pin

`tests/ibx1LockedTurnHealthbox.test.ts`: runs the four labs through the production `tick` (lab-backed stage) and
requires, for every frame of segments 1 and 2 (source decision `switch`), both
`createBattleResolutionPresentationRenderView(res).visibility.player.healthbox === true` and, at every third
frame, at least 200 box-body pixels in the rendered frame. It also pins that segments 1 and 2 exist and are long
enough, and (ON) that the locked move's animation plays in the continuation.

## Gates

Census 0..199, both scenes: no `src/` change, so eventsDigest is identical by construction (presentation only).
Gates run are in the step report (new test, hpb1 test, `tests/randomRoundSoak*.test.ts`, `tests/lbrd.test.ts`,
typecheck, `test:gate`, build).

## Not claimed

- Whole-frame match for the locked turns (only the player's healthbox presence is compared).
- Exactness for arbitrary histories (e.g. a player recall inside a later retained segment, which no current route
  produces).

Evidence (not in git): `.integration/evidence/ibx1/` (`gen.py` lab generator, `dense.sh`, `boxpresence.py`,
`scan.ts`, `out-dense-*`, `out-undo-iceball-on`, `scan-*.txt`).
