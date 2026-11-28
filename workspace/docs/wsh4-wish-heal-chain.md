# wsh4 (LANDED by rec1, `5067932d4`; the `END_TURN_PRINT_PREVIOUS_SCRIPTS` entry was dropped) (S11 sound timing; measurement only, engine frozen): the Wish heal chain after a hit

No `src/` or `tests/` change is committed. The edit is the ready recipe `tools/integration/wsh4/recipe.patch`
(applies from the repo root on `06ab647f8`: `git apply workspace/tools/integration/wsh4/recipe.patch`).

## Finding (ROM-measured, Scene ON and OFF)

When the Wish heal turn also carries a hit on the Wisher (hp bar, `HitFromAtkAnimation`, two `MoveEnd`, then `WishComesTrue`), the engine started the Wish command too early after a long hp bar.

- Scene ON ROM chain: hp end -> `HitFromAtkAnimation` +0xb..+0x13 -> `MoveEnd` +0x0 / +0x6 / +0x9 -> `WishComesTrue` +0x0 / +0x6 / +0xd.
  `+0xd` is hp end + 17. ROM SE 140 = playanimation A flag + 35, where the A flag is max(script row, hit SE 13 + 73).
  A short bar (<= ~28 rows) is hidden by the hp command floor of 28 and the hit-SE wait, so only long bars show the error (T2V s192 d13, T2 s3738 d30: SE 140 / 179 exactly 10 rows early).
- Scene OFF ROM chain: the same chain has `BattleScript_Pausex20` (33 rows) before `+0xd`, then the print (+0x10). The engine's hold after the hit lacked a 15-row lead (17-20 rows early before a Sandstorm tick).
- ENDTURN_WISH runs before the weather tick; with the edit the Sandstorm tick after the heal is exact on the s20 / s50 labs.

## Labs (`tools/battle-lab/wsh4-*.json`, generator `tools/integration/wsh4/genLabs.py`, 24 labs: 12 x on/off)

- `p{12,20,24,28,29}`: player Rattata L50 Wish, foe Seismic Toss of attacker level L (bar length L) on the heal turn.
- `f{12,28}`: the same with the Wisher on the foe side.
- `x{20,40,50}`: Snorlax Wisher; turn 2 the player's Sonic Boom / Dragon Rage / Seismic Toss hits the foe last, then the heal (bar 20 / 40 / 50).
- `s{20,50}`: as x with a Sandstorm turn first, so a weather tick follows the heal.
- Dropped: the level-50 p / f labs (same species + level -> speed tie, turn order differs from the ROM seed). Same-species same-level labs are not valid here.
- ROM rows: `python3 tools/integration/wsh4/romRows.py` / `wishTiming.py` (hp end, `WishComesTrue+0xd`, A flag, SE 140 per ROM capture).
- Weather in an engine lab must be Sandstorm (move 201); the engine mechanicLab does not run Sand Stream.

## The edit (`recipe.patch`, `src/engine/battleResolutionPresentation.ts` only, +24 / -6)

`hitWishHealFollows(events, index)`: an hp-change from `BattleScript_HitFromAtkAnimation`, two `B_SCR_OP_MOVEEND`, then a `WISH_SCRIPT` message / `WISH_HEAL` animation at index + 3.

- ON, `hpItemAnimationRows`: constant tail `HP_WISH_ANIMATION_TAIL_ROWS = 10` (the kernel's instructionExecution counts restart per script, so the tail is a constant, not exec arithmetic).
- ON, `hpItemAnimationSeGate`: `seAgeRows = HP_WISH_SE_FIXED_ROWS (55) + |hp.from - hp.to|`.
- ON, WISH_HEAL command frames: `WISH_HEAL_COMMAND_FRAMES - 1` (200) after a hit, so the print stays on the ROM row.
- OFF: new branch, hold command `{ minimumFrames: 0, tailFrames: HP_WISH_OFF_TAIL_ROWS (15) }` when the hit is followed by two sprite-visibility and a move-animation (`Leads.wishHealNext`).
- `END_TURN_PRINT_PREVIOUS_SCRIPTS` gains `WISH_SCRIPT`.

## Numbers

Labs (24): all exact with the edit, ON relative to the hit's own SE 13 + 2, OFF +0, including the weather tick after the heal. Before (baseline runs in `.integration/evidence/wsh4/lab*` / `offBase`, not re-tabulated here): ON the heal chain was early on long bars, OFF 15-20 rows early.

T2 corpora, Wish seeds only (every other seed has no Wish chain after a hit; ON, rescored with `tools/audio/rescoreAll.sh` machinery, per-corpus subsets):

| corpus | scene | mass base -> edit | note |
|---|---|---|---|
| T2 (6 Wish seeds 97 / 310 / 830 / 1415 / 3738 / 6912) | ON | 616 -> 598 | only seed 3738 moves (106 -> 88); its SE 140 / 179 -10 rows are gone |
| T2Y (2650), T2Z (1877 / 3815 / 5897 / 6454), T2W (2440 / 2705 / 3828) | ON | unchanged | cause not isolated: these seeds' Wish heals do not match `hitWishHealFollows` (not investigated per seed) |
| T2, T2X, T2Y, T2Z, T2W | OFF | unchanged | no Wish seed in any OFF corpus |
| T2V (held out, seed 192 ON, once) | ON | 832 -> 190 | move-animation SE 570 -> 147; delta p10 -13 -> -1; the -10 offset had shifted the rest of the chain |

Remaining SE 140 offsets on T2 ON (-6 / -4 / -2 / +1 / +2) are other chains (no hit before the heal), not this term.

Census seeds 0..199, `lsd194Census.sh` + `rst197CensusDelta.py --digest` (arm `WORKTREE` vs `HEAD`): eventsDigest + error identical 200 / 200 in Scene ON and Scene OFF, 0 type-sequence changes; 7 battles per scene carry a changed command timing
(seeds 19 / 58 / 68 / 192 hp hold 28 -> 0 + tail 10 ON / 15 OFF, and a WISH_HEAL command 201 -> 200 ON; seeds 100 / 106 / 148 get a +5 `used X!` message lead after the Wish print in both scenes, from the `END_TURN_PRINT_PREVIOUS_SCRIPTS` entry).
Caveat: the seed 100 / 106 / 148 +5 lead (`message,message` after the Wish end-turn print) has no ROM lab of its own; labs p / f / x / s end on the Wish print and do not run a following `used X!`. If a reviewer wants it ROM-checked first, drop the `WISH_SCRIPT` entry from `END_TURN_PRINT_PREVIOUS_SCRIPTS` (the other terms stand alone for the labs; the T2 gain does not depend on it).

## Tests the edit moves (targeted run, 26 files, 308 tests, 2 workers; the full suite was NOT run)

One failure: `tests/wsh1GeneralAnimCommands.test.ts` line 84, `["wsh1-wish-on", "WISH_HEAL", 201]` -> `200` (that lab's heal follows a hit; its SE-age pin [140,41] / [179,116] still passes).
Not run: the rest of the suite; the 26 files were wish / pause / end-turn print / held-item hp tail tests (wishOracleEvidence, animation/wishEvidence, msg2RoarWishMessages, wsh1, wsh2, pau2, pau3, off148, trn178, trn181, msg175, battleEndTurnOrchestration, aud242c / k, aud263, opr1, ihl1, hih1, sep1, hie4, shellBell*, sbr1, ptc2, sac2, liveBattlerX2History, spriteOrderEventTransform).

## Landing instructions

1. `git apply workspace/tools/integration/wsh4/recipe.patch` from the repo root.
2. `tests/wsh1GeneralAnimCommands.test.ts`: `201` -> `200` in the `wsh1-wish-on` row.
3. Add the 24 `wsh4-*` labs to whatever lab-pinning test the landing worker uses (they pass `labCompare.sh --scene on|off --match-damage`).
4. Re-run: the 26-file set above, then the full gate (this worker did not). Re-score T2 / T2X / T2Y / T2Z / T2W via `tools/integration/t2v1/score.sh NAME on|off`, expect T2 ON mass -18 on the Wish seeds and everything else unchanged; census 0..199 digest identical.

## Left (not in scope)

Scene OFF, the Wish cast turn's own weather tick is 47 rows early (the cast turn with a Sandstorm tick after the cast, no hit); no recipe yet.
