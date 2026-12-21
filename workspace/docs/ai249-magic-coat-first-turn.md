# ai249: AI_CV_MagicCoat's first-turn branch was inverted (ISSUES #249)

**Status: a post-freeze carry. This branch (`worker/side-20261221-020816`) is NOT merged this run; merge after carry/pcm1 next run.** Source-proven AI rule fix (docs/factory-finish-scope.md).

## The C

`data/battle_ai_scripts.s:2407-2421`:

```
AI_CV_MagicCoat2:
	is_first_turn_for AI_USER
	if_equal FALSE, AI_CV_MagicCoat4     ; isFirstTurn == 0 (NOT the user's first turn) -> the <30 roll
	if_random_less_than 150, AI_CV_MagicCoat_End
	score +1                              ; isFirstTurn != 0 -> <150 roll, FALL-THROUGH +1
	goto AI_CV_MagicCoat_End
AI_CV_MagicCoat4:
	if_random_less_than 30, AI_CV_MagicCoat_End
	score -1
```

`Cmd_is_first_turn_for` (`battle_ai_script_commands.c:2102-2113`) writes `funcResult = gDisableStructs[battler].isFirstTurn`. `isFirstTurn` is set to 2 at battle start / switch-in (`battle_main.c:3051,3220,3312`) and decremented in `TurnValuesCleanUp` (`battle_main.c:4875`). In the ROM lab the foe reads **1 at the first action menu and 0 from the second turn on** (`gDisableStructs[1].isFirstTurn` = base + 0x1C + 0x16, read by `tools/audio/romAiTurns.py`).

So: first turn (nonzero) = the `<150` roll (101 or 100); every later turn (0) = the `<30` roll (100 or 99). Same ordinals either way: one draw, `magic-coat-roll-2` (<150) or `-3` (<30).

## The fix

`src/engine/factoryAiCheckViability.ts` `runCvMagicCoat`: the branch was `attackerIsFirstTurn !== 0 -> <30` (MagicCoat4); now `=== 0 -> <30`, else `<150`. Draw count, kinds, ordinals and `funcResultAfter` (= isFirstTurn) are unchanged. `tests/factoryAiCheckViability.test.ts` (Magic Coat describe) now encodes the ROM's semantics (first turn = isFirstTurn 2 / 1 -> roll-2; not first turn = 0 -> roll-3; the old comments and the `isFirstTurn: 0`/`1` values were inverted). `tools/report/ability-item-parity-census.ts`: two pinned line numbers in `factoryAiCheckViability.ts` moved by +2 (8579/8585 -> 8581/8587; the doc comment grew two lines).

## The ROM proof (twin mechanicLab)

`tools/battle-lab/ai249-mc-s{1..13}-off.json` (`tools/battle-lab/ai249_gen.py`): challengeNum 7 (mask CheckBadMove + TryToFaint + CheckViability), battle-scene OFF, foe Machamp L50 [Magic Coat, Splash, Splash, Splash] vs player Lileep [Splash] (both full HP: only the `isFirstTurn` rolls move Magic Coat's score; Splash stays 100). `tools/audio/romAiTurns.py` keeps pulsing A after the first action menu and logs, per frame, `isFirstTurn`, the foe's `score[4]` and every `gRngValue` change, so each turn's Magic Coat roll (the 5th draw after the turn's 4 simulatedRNG draws; the 6th is the tie draw) can be recomputed.

Result, 13 seeds x ~8 turns = **104 ROM AI evaluations**: the fixed engine's score (`isFirstTurn` 1 -> `roll<150 ? 100 : 101`; 0 -> `roll<30 ? 100 : 99`) matches the ROM in **104/104**; the pre-fix engine matches 13/104 (it only agrees when the roll lands where both rules coincide). ROM score histogram: first turn 100 x10, **101 x3** (seeds 7, 11, 12), 99 x0; later turns 100 x10, 99 x81, 101 x0.

The choice depends on it: ROM `romAiDecision.py` at seeds 7 / 11 shows scores `[101,100,100,100]`, reply slot 0 (Magic Coat forced); seed 1 `[100,100,100,100]`, reply slot 3 (a tie among the four). On later turns Magic Coat is 99 w.p. 226/256, so the foe takes a Splash. The pre-fix engine gives Magic Coat 99 on turn 1 (`<30` roll) and 100/101 on later turns, the opposite.

Test: `tests/ai249MagicCoatFirstTurn.test.ts` (Tier 1, 4 tests): four ROM rows (seed 7 turn 1 -> 101; seed 1 turn 1 -> 100, turn 2 -> 99, turn 4 -> 100 via the roll<30 jump), each fed the ROM's rng just before the roll through `runCheckViability`; asserts the draw kind, the roll value and the score.

Receipts: `.integration/evidence/ai249/` (`s{1..13}.json`, `d{1,7,11}.json`, `analyze.py`, `importers.log`, `gate.log`, `typecheck.log`; gitignored main-tree evidence).

## Gates

- `tests/factoryAiCheckViability.test.ts`: 614 passed.
- Importers of `factoryAiCheckViability.ts` (`tools/test/importers.sh run ... --budget 400`): 64 files, 0 failed, nothing re-pinned.
- `npm run test:gate`: green after the census line pins (the only red was `abilityItemParityCensus`, from the +2 line shift).
- `npm run typecheck`: see `.integration/evidence/ai249/typecheck.log`.

## Out of scope, noticed

`src/engine/factoryBattleStart.ts:189` initialises `isFirstTurn: 1` for the live-engine battler while the ROM sets 2 at battle start and shows 1 at the first menu (after the intro's `TurnValuesCleanUp`); the engine's value at the first AI call is what matters and it matches (1). Other `is_first_turn_for` sites (`runCvPursuit`, Fake Out CBM, Sleep Talk-style `> 0` at :9128) were not re-audited here.

**Merge after carry/pcm1 next run.**
