# slb1: Solar Beam's release ends with restorebg's fade (Scene ON)

Finding (fcs12, t26123-on): the player's TROPIUS Solar Beam on PLUSLE ends in the ROM with a BG fade through dark/black (ROM frames ~24836-24868); the engine cut from the sunlit beam BG straight to the arena.
Presentation only: no rule, damage, RNG, event-order or sound change (census below).

## The rule (ROM source)

`Move_SOLAR_BEAM` (data/battle_anim_scripts.s:5437) is `choosetwoturnanim SolarBeamSetUp, SolarBeamUnleash` (`Cmd_choosetwoturnanim`, battle_anim.c:1073: the unleash body when `gAnimMoveTurn & 1`).
`SolarBeamUnleash` (5486-) opens with `call SetSolarBeamBg` (10200-10217: `fadetobg`, `waitbgfadein`) and ends with `call UnsetSolarBeamBg` = `restorebg; waitbgfadein`.

`Cmd_restorebg` (battle_anim.c:1217) creates `Task_FadeToBg` (1148) with bgId -1:

1. `BeginHardwarePaletteFade(0xE8, 0, 0, 16, 0)`: BG3 + backdrop BLDY 0 -> 16;
2. `LoadDefaultBg()` / `DrawMainBattleBackground`: the arena replaces the beam BG on the plateau row;
3. `BeginHardwarePaletteFade(0xE8, 0, 16, 0, 1)`: BLDY 16 -> 0.

`AnimTask_BlendBattleAnimPal` 10 -> 0 on the target (the green tint) runs alongside. There is no condition that selects it: it is the end of every unleash body. The routes differ only in how they reach the unleash body (a charge turn first, or the one-turn release in sun) and in the side (mirrored geometry); the BG tail is identical on all four (receipts below).

ROM rows measured (docs/aud242-move-anim-sounds.md ~1527-1580): body is 237 rows, 39 idle head rows then the live window; BLDY 0 -> 16 rows 191..207, hold to 211, 16 -> 0 rows 212..227, BLDCNT = 0 at 228.
In the engine's age scale (live age = body row - 39): the fade starts at age 152 (`SOLAR_BEAM_RESTORE_START_AGE`), BLDY k = 1..16 over ages 153..168, plateau through 172 (arena swap at age 171 = start + 19), 15..1 over 173..187, 0 from 188.
The target leaves the mon BG at age 152; its tint holds 10 through 152, then decays 9 -> 1 over 153..171 (restore palette from 172); the small orbs live through the fade.

## Fix

- `src/animation/solarBeam.ts`: `restoreBldy`, `SOLAR_BEAM_RESTORE_START_AGE` / `_SWAP_AGE`, `SOLAR_BEAM_TARGET_RESTORE_AGE`, `SOLAR_BEAM_TARGET_PALETTE_RESTORE_AGE` / `_END_AGE`; `backgroundActive` ends at the swap, `bldy` carries the ramp, the tint decays, orbs no longer cut at age 150.
- `src/engine/battleScene.ts` `renderSceneOn_SOLAR_BEAM`: the arena branch draws the arena tilemap through `mgbaDarkenColor` (8-bit `c - floor(c*y/16)`, the ROM ramp; `blendPaletteBanksToward` is half a step off), the small-orb filter no longer special-cases age 151.

## Why the earlier acceptance missed it

The dense proof (`tools/compare/solarBeamActualCore.ts`, retained corpus `tools/compare/evidence/solar-beam-{player,opponent}-dense-state.json.gz`, Gloom vs Chansey) keeps 160 rows of the unleash window: frames 599.. with the idle head compressed, then frame 788 (age 150) jumps to frame 828 (retained row 151).
Frames 789..827, the whole restorebg fade, were never retained, so retained rows 151..159 are the post-fade arena (live ages 190..198) and the engine was fit to a hard BG switch at "151" with `bldy` pinned at 0.
The comparator now renders retained rows >= 151 at `age + 39` (`RETAINED_UNLEASH_FADE_GAP`), exact on all 536 rows again with the same `rowsSha256`; the fade itself is covered by the new oracle receipts. The small orbs, target tint and target OBJ return were also one row late for the same reason.

## Receipts (Scene ON oracle, `bin/oracle --profile battle-scene-on` labs, 3 legal mons a side)

Labs (`tools/integration/slb1/mklabs.py`): charge-plr (Gloom Solar Beam charge + release), charge-foe, sun-plr (Bellossom Sunny Day then one-turn release), sun-foe (foe Gloom release under the player's sun). Scans: `tools/integration/slb1/{scan.sh,probes.sh}` (two fresh probes per route per side of the change, step 2 over the whole release body incl. the end), `receipts.py` -> `tools/integration/fixtures/slb1/receipts.json`, read by `tests/slb1SolarBeamRestoreFade.test.ts`.

End window (the ~37 fade frames), whole-screen differing pixels vs the ROM:

| route | before (2 probes) max / sum | after (2 probes) max / sum |
|---|---|---|
| charge-plr | 19497 / 357644, 339711 | 0 / 0, 3 / 3 |
| charge-foe | 19824 / 362160, 344137 | 0 / 0, 0 / 0 |
| sun-plr | 19497 / 357644, 339711 | 0 / 0, 3 / 3 |
| sun-foe | 19824 / 346993, 365430 | 12 / 12, 10 / 12 |

Outside the head and end windows the body was and stays exact (`other` maxPx 0).

## Residuals

- The head fade (`SetSolarBeamBg`'s BLDY ramp over the 38 idle lead rows, about 17.9k px on ~5 early frames of the player routes) is still drawn as the old straight cut; the foe routes show 0 there. Not in this step.
- charge-plr / sun-plr: 3 px on one frame (1157 in the first lab) in the end window; sun-foe: 10-12 px on one frame (588), particles.
- The shake end (`targetOffset`, ages 22..150) is unchanged.

## Gates

- Census seeds 0..199 Scene ON, parent eac8a636a vs 08f1b03f9: flat events and sound identical 200/200, byte-identical shards 2/2 (`.integration/evidence/slb1/census-delta.txt`).
- Existing Solar Beam tests (`tests/animation/solarBeam*.test.ts`, ttb1, sbm1, lnd1, chg5, snd5SolarBeamReleaseFoeFirst, sth1 foe release tail, liveSpriteOrderHost, land82DollCells) pass; `tests/slb1SolarBeamRestoreFade.test.ts` fails on the parent's `solarBeam.ts` / `battleScene.ts` (three reducer/pixel tests) and passes here.
