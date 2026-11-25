# sba1: the Scene OFF player send-in ball arc is species-keyed (and clamped)

Base: fold-20261125c `c21dc755f`. Follow-up to psw1 (`docs/psw1-pursuit-switchout.md`: BLASTOISE's OFF ball shaded a few pixels off).

## ROM rule

`SpriteCB_PlayerMonSendOut_1` (`pokeball.c:911`) sets `data[4] = GetBattlerSpriteCoord(battler, Y_PIC_OFFSET) + 24`, so the player ball lands at the incoming
mon's sprite y plus 32 for every species and in both scenes; `SpriteCB_PlayerMonSendOut_2` runs the arc from `InitAnimArcTranslation` (25 ticks).
`GetBattlerSpriteFinal_Y(..., TRUE)` clamps the player's y at `DISPLAY_HEIGHT - MON_PIC_HEIGHT + 8` = 104 (`battle_anim_mons.c`), i.e. engine monY
(`fieldArt.player.origin.y + 32` = 80 + y_offset) is clamped at 96. `playerSendOutBallArc(monY)` already ported the arc; Scene ON, the faint-replacement
path (pfb229 / pic7) and the intro (`battleScene.ts`) already keyed it. Only the generic `switch-in` command (voluntary switch, Pursuit-switch, other
non-faint send-ins) in Scene OFF kept the fitted `MID_BATTLE_SWITCH_BALL_MON_Y = 93`.

## Change

`src/engine/battleResolutionPresentationRender.ts`
- `PLAYER_MON_Y_CLAMP = 96`; `playerSendOutBallArc` starts with `monY = Math.min(monY, 96)`.
- the `switch-in` command branch keys `playerMonY` for `battler === 0` in both scenes (the `sceneOn` gate is gone there).

Presentation render only: no command, timing, RNG, event or gameplay change.

## Frame table (ROM dense capture vs the app, Scene OFF, `npm run compare`)

121-frame window [S-19, S+101] around the ball's first red pixel S, frames pixel-exact before -> after. Labs/traces: `tools/battle-lab/sba1-{switch,faint}-s<species>-off.json`,
`tools/compare/traces/sba1-*` (generator `tools/integration/sba1Labs.py`, window scorer `sba1Window.py`, sweep `sba1Run.sh`).

| species | monY | switch (voluntary) | faint replacement |
|---|---|---|---|
| ONIX 95 | 80 | 36 -> 120 | 120 -> 120 |
| CHARIZARD 6 | 84 | 39 -> 120 | 120 -> 120 |
| VENUSAUR 3 | 87 | 49 -> 121 | 121 -> 121 |
| BLASTOISE 9 | 88 | 50 -> 121 | 121 -> 121 |
| PIDGEOTTO 17 | 92 | 72 -> 121 | 121 -> 121 |
| RATICATE 20 (control, 93) | 93 | 120 -> 120 | 121 -> 121 |
| CAMERUPT 340 | 99 -> 96 | 55 -> 121 | 55 -> 121 |
| WAILORD 314 | 102 -> 96 | 55 -> 121 | 55 -> 121 |

No species window regressed. The faint path was already keyed, but unclamped: CAMERUPT / WAILORD were 55 / 121 on both paths until the clamp.
The one residual frame (S+62, 5-7 px, ONIX and CHARIZARD) is on both paths and in Scene ON; it is not arc related (not claimed).

Intro (existing traces, code path unchanged; window 540:670): `factory-arbitrary-intro-yoshi-off` (GRIMER, monY 92) 131/131 and
`factory-arbitrary-intro-magneton-off` (DELCATTY, 88) 131/131 before and after. The intro was already keyed in both scenes; the mechanicLab labs start at
the action menu and show no intro ball, so no new intro lab was added.

## Scene ON

ROM compare, per-frame diffs before vs after: ONIX and BLASTOISE, switch and faint, identical (Scene ON unchanged; those species were already keyed).
CAMERUPT in Scene ON improves 55 -> 120/121 because the clamp is the ROM's for both scenes (`sba1-*-s340-on`; ON labs for 95, 9, 340).

## Verification

- `tests/sba1OffSendInBallArc.test.ts` (Tier 1): fails on the base for the five non-93 species and the clamp, passes with the change; RATICATE (93) is the fitted draw.
- Census 0..199 (`lsd194Census.sh`, shards 0 1), `c21dc755f` vs `647e4a26c`: Scene ON and OFF eventsDigest identical 200/200, commands identical 0 changed (63,573 / 62,278 commands), no command timing change.
- All 93 test files importing the changed file, `tests/randomRoundSoak*.test.ts`, `tests/lbrd.test.ts`: green. `npm run typecheck`, `npm run test:gate` (361 files / 2,851 tests): green.
