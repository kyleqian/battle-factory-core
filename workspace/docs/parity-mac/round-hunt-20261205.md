# Round hunt 2026-12-05: the 4 needs-worker rounds, re-driven (step rht5)

The triage (`.integration/evidence/round-hunt-triage/20261205/triage.md`, re-drive caps 260,000) counted needs-worker 4, stall 4, cap-artifact 11.
The 4 needs-worker rounds were re-driven with their `rerun.txt` lines into `.integration/evidence/rht5/` (git-ignored): `redrive/` (default
caps) and `redrive-b/` (2021418 with 260,000-frame caps).

| class | rounds |
|---|---|
| Real engine difference, fixed, MATCH after the ROM re-drive | 1 (2020053) |
| Replay-tool limit (`constructionCursor`), not an engine difference | 2 (2021214, 2021976) |
| Stall mislabelled needs-worker by the default caps: engine = ROM state for state up to the ROM frame-cap | 1 (2021418) |

The 4 `stall` and 11 `cap-artifact` rounds need no worker: they are Struggle loops that match to the cap and finite battles that MATCH once the
caps are raised (the same two classes as `round-hunt-20261203.md`). Their rows are in `triage.md`.

## The real difference (2020053, battle 1)

`BattleTurnPassed` / `HandleEndTurn` (`battle_main.c:3982-3983`) zeroes `gBattleMoveDamage` and `gMoveResultFlags` when the turn closes. The
engine's end-turn tail (`runEndTurnTail` in `src/engine/factoryBattleScriptFullTurnDecision.ts`) carried them into the next turn's rules
context. A Future Sight hit (`BattleScript_MonTookFutureAttack`, `HandleWishPerishSongOnTurnEnd`) leaves its damage in `gBattleMoveDamage`.
The next turn's first King's Rock check (`battle_util.c:3768-3786`, gated by `if (gBattleMoveDamage)`) then read the stale damage and
drew a flinch Random() the ROM never makes. The engine's RNG ran one draw ahead from there (first diff: engine rng 893191319, ROM
1360119857 at frame about 10,921).

Fixed in `a54de9021` (`battleMoveDamage: 0, moveResultFlags: 0` in the continuing state). Tier-1 test `tests/rht5FutureAttackTurnPassedDamage.test.ts`
(fails without the fix). `tests/factoryBattleScriptFullTurnDecision.test.ts`: the burn-tick boundary pin moved from `battleMoveDamage` to
`hpDealt` (the tick's damage is in `hpDealt`; `gBattleMoveDamage` is zero at turn end), `f43ac9cc5`. Round fixture
`future-sight-hit-turn-passed-damage` (`tests/parityMacRoundReplayFixtures.test.ts`). Re-drive MATCH (`redrive/2020053-power-v1-cancel-c1-on-r3.*`).

Scene-ON census (seeds 0..199, WORKTREE vs base `cc34f78d8`): 83 seeds change `eventsDigest` (1, 2, 4, 10, 11, 12, 16, 18, 19, 20 and 73 more; all in
`.integration/evidence/rht5/census/`). The only difference is one status-move animation request argument (`payload.arguments[3]`, for example
seed 2: -10 and -3 become 0) and, in the census's `soundAnim` column 12 (the request damage class), `0`/`1`/`2` becoming `z` for 111 rows. The old
value was the previous turn's end-turn residual (a heal or tick) leaking into the next turn's first status animation; the ROM has 0 there. `sound`,
`soundDigest`, `commands` and `error` are identical on all 200 seeds, and scene OFF is identical 200/200.

## One row per round

| id | class | first diff | cause / fix |
|---|---|---|---|
| 2020053-power-v1-cancel-c1-on-r3 | real, fixed | battle 1, state 17 of 21 (frame 10,922): engine rng 893191319, ROM 1360119857 | stale `gBattleMoveDamage` after a Future Sight hit drew a King's Rock Random(); `a54de9021`. MATCH |
| 2021214-ai-v1-cancel-c1 | replay-tool limit | the engine stopped before battle 1: "no RNG cursor produces personality 1389700086" | the ROM's VBlank `Random()` (`main.c:365-366`) landed between the two words of that personality, so the words are not consecutive; `constructionCursor` (`tools/integration/soundCensusRomReplay.ts:196-202`) assumes they are. Not editable here (PAPERCUT) |
| 2021976-power-v1-random-c2-r3 | replay-tool limit | the engine stopped before battle 3: "no RNG cursor produces personality 429331753" | same cause |
| 2021418-random-v1-cancel-c4-r3 | stall (not needs-worker) | default caps: first divergence at frame 65,914, below the 72,000 threshold; with 260,000 caps no state differs | Struggle (165) vs Struggle loop; 322 of 322 compared states match to the ROM frame-cap. The ROM's Struggle turns run about 165 frames longer than the engine's, so the ROM cap is reached first (not investigated further; `redrive-b/`) |

## Follow-ups (report only)

- `constructionCursor` should search for a personality as two words with at most one Random() between them (or take the draw from the ROM trace),
  which would unblock 2021214 and 2021976.
- The triage's early-shape test labels a stall `needs-worker` whenever the default-cap divergence frame is below 72,000 (2021418).
