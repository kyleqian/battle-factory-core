# shn1: the pixel presentation of shiny Pokemon (ts lane, base master e1e367ea3 with msp1 + par2 folded; Scene ON :8012 and OFF :8014)

msp1 / par2 built the shiny send-in's sound and timing (SE_SHINY, the star-controller hold). The pictures were missing: a shiny mon drew its normal palette and no stars.

## What the ROM draws

- **Palette.** `GetMonSpritePalFromSpeciesAndPersonality` (pokemon.c:6541) returns `gMonShinyPaletteTable[species]` when `GET_SHINY_VALUE(otId, personality) < 8`, for the front pic and the back pic alike. Every Factory mon carries the player's trainer id (416049562) as OT id, so shininess is a function of the personality only (`sendInShiny`).
- **Stars.** `TryShinyAnimation` -> `Task_ShinyStars` (battle_anim_throw.c) makes two tasks, ENCIRCLE then DIAGONAL. Each waits 60 task calls (and `numBallParticles == 0`), then creates a star every 4 frames, 5 per task: index 0 is the big 16x16 `gWishStarSpriteTemplate`, 1..3 the 8x8 tile 4, 4 the 8x8 tile 5 (`gMiniTwinklingStarSpriteTemplate`), OAM priority 2. The anchor is the battler coordinate (player (72,80), opponent (176,40)). ENCIRCLE: offset `(Sin(p,24), Cos(p,24))`, `p += 12` per callback, 21 drawn callbacks. DIAGONAL: starts at (-32,+32), 4 waiting callbacks, then 12 drawn at 5 px per callback along the anti-diagonal. The last star is drawn at age 37. SE_SHINY plays at the diagonal task's first creation. `SwitchIn_ShowHealthbox` waits for `finishedShinyMonAnim`, so the foe's healthbox slide starts SE_SHINY + 35 elapsed.
- Overlap order follows `SortSprites` (sprite.c:372): ascending top row, a tie draws the later-created star above (fitted, 161 / 161 on par2-pv).

## What landed

| Commit | Change |
| --- | --- |
| `03ebb36bf` | `src/engine/shinyMon.ts` (`sendInShiny`, `monShinyPalette`); `src/assets/gen/battle-shiny-palettes.json` (37,858 B, 376 species, `npm run extract:battle-shiny-palettes`); `battleCommandFieldArt.ts` `speciesPic(side, symbol, shiny)` for the foe and the player front / back pics (also the SPINDA spotted pic) |
| `f4d16e9cf` | `src/engine/shinyStars.ts` (`shinyStarsAt(age, anchor)`), `src/assets/gen/shiny-stars.json` (1,181 B: 6 tiles + palette, `npm run extract:shiny-stars`), `battleScene.ts` `drawShinyStars` (render age = SE_SHINY elapsed - 1), `MidBattleSwitchInView.shinyStarAge` for the foe `switch-in` command, the player voluntary switch and the player faint replacement (party send-out clock), and the foe healthbox slide held to SE_SHINY + 35 (`SHINY_FOE_HEALTHBOX_SLIDE_AFTER_SE_SHINY`) |

Pins: `tests/shn1ShinyPalette.test.ts` (3: palette choice by personality / OT id, expansion, a non-shiny pic unchanged), `tests/shn1ShinyStars.test.ts` (4: the 10-star timeline, encircle and diagonal positions, last age 37, draw order). Presentation only: no battle-rule, damage, RNG or event-order change.

**Bundle.** `battle-shiny-palettes.json` is imported from `shinyMon.ts` via `battleCommandFieldArt.ts` (37,858 B raw); `shiny-stars.json` (1,181 B) only from `battleScene.ts` (renderer side). No ROM read at runtime. The headless-graph tests (`bnd256cPixelProvider`, `dl3PerSpeciesPictures`, `dl4AnimAssets`, `engineBuildHash`, `factoryLibrary`, `factoryLibraryFrontier`, `libTypesParity`) pass. `npm run build` was not run (supervisor).

## Compare numbers (`npm run compare -- shn1-<lab>-<scene> --summary`, captures that differ of 161, before -> after)

Traces: `tools/compare/traces/shn1-{msp1-rat,par2-pv,par2-pf}-{shiny,ctl}-{on,off}.json` (made by `tools/integration/shn1/mktraces.py`). Evidence: `.integration/evidence/shn1/*.base.txt` / `*.after.txt`, contact sheets `*.png`.

| Lab | before | after | first diff after |
| --- | --- | --- | --- |
| msp1-rat shiny OFF | 132 | 0 | - |
| msp1-rat shiny ON | 127 | 7 | 999 |
| par2-pv shiny OFF | 126 | 0 | - |
| par2-pv shiny ON | 126 | 28 | 1708 |
| par2-pf shiny OFF | 126 | 5 | 1035 |
| par2-pf shiny ON | 126 | 36 | 1021 |
| controls (non-shiny): msp1-rat ctl ON / OFF, par2-pv ctl ON / OFF, par2-pf ctl ON / OFF | 10 / 49, 84 / 0, 92 / 13 | unchanged | - |

Sound rows (labCompare, ROM vs engine, `--match-damage`): msp1-{rat,star}-shiny ON 17 / 17 and OFF 6 / 6 exact, controls exact; par2-pf shiny ON 14 / 14, OFF 6 / 6, controls exact; par2-pv shiny OFF 3 / 3 (ON 3 of 12: the 9 missing are Splash body SEs, `no live body adapter for mv150`, identical in the control). Evidence `.integration/evidence/shn1/labcmp{,-msp1}/`.

Census 0..199, both scenes: eventsDigest + error identical 200 / 200 vs `f7f10ca18`; vs the fold base `e1e367ea3` the command streams are byte-identical (200 / 200 battles, no shiny send-in occurs in those seeds). Evidence `delta-{on,off}.txt`, `delta-vs-fold-{on,off}.txt`.

## Residuals (every one attributed)

- The stars themselves are pixel exact in every window (foe switch-in, player voluntary switch, player faint replacement; both scenes).
- msp1-rat ctl OFF 49 (from 1189), msp1-rat shiny / ctl ON 996..1005 (7 / 10): Scene ON foe RATTATA front-animation frames; the non-shiny control has them too, not shiny.
- par2-pv shiny ON 28 from 1708 and ctl ON 84 (from 1652): Scene ON foe-print / back-animation family, pre-existing in the control.
- par2-pf ctl OFF 13 and ctl ON 92 (foe idle-animation flicker, player back animation), pre-existing. pf shiny ON 36 from 1021 (the frame after the stars end at 1018) is the same band as ctl ON.
- par2-pf shiny OFF 5: 1035..1037 the action menu appears 3 frames before the ROM (the blank / menu spacing is calibrated on the non-shiny chain; shifting the prompt by +3 broke the blank message, so it needs a menu-only shift field in `PartySendOutTiming`); 1046 and 1055 foe idle animation. `PLAYER_SHINY_TURN_END_AFTER_BALL_OPEN` 115 -> 118 was tried and was worse (new diffs at 1029..1031), reverted.

## Left

1. **Shiny palette on the Factory draft / swap / summary / rental screens** (`monPicRender.frontSprite` and its callers, `factorySwapRender`, `summaryInfoPage`). The ROM builds them with `CreateMonPicSprite_HandleDeoxys(species, otId, personality)` from the mon's real OT id and personality, so a shiny rental shows the shiny palette. The engine passes only a personality (Spinda spots), and the swap screen's post-summary redraw passes the OT id in that slot (the non-BUGFIX swapped call), so `sendInShiny` of that value would be wrong; it needs both values threaded through. 1/8192 per mon, not attempted.
2. **Shiny lead in the opening send-in (battle intro).** The battle labs cannot reach the intro and no factoryLegal / mechanicLab trace with an explicit personality was found that does; the stars and the shiny palette on the intro are unverified (the palette change is not intro-specific: the lead pic uses `speciesPic` too, and the player's lead is `field.player.personality`).
3. Roar / Baton Pass / other shiny paths (as in par2), the par2-pf shiny OFF 3-frame action-menu lead above, and the Scene ON residuals above.

## shn2 (base master ee93595cb; commits `4e2725a99`, `97512dd9d`, `8f2147855`)

**What landed.**

- `4e2725a99`: the summary screen opened from battle draws the shiny palette on the portrait, the palette-5 portrait frame and dex colour 7. The live party identity (personality / OT id) is overlaid on the lab summaries.
- `97512dd9d`: the Factory draft / swap mon pics take the shiny palette (`rentalShiny`, `monPicRender.frontSprite(species, personality, shiny)`, `factoryDraftScreen`, `factorySwapRender`). The swap screen's non-BUGFIX swapped-argument call (`battle_factory_screen.c:4092`) is matched by `picSpecies === selected.species && sendInShiny(selected.personality)`. State pins only (`tests/shn2DraftPicShiny.test.ts`, `tests/shn2SummaryShiny.test.ts`).
- `8f2147855`: the shiny send-in (SE_SHINY, the 11-frame hold, stars, the foe healthbox wait) on a forced drag-in (the foe's Roar of the player, the player's Roar of a shiny foe) and on the player's Baton Pass (the party-menu send-out; the ball-open SE is 3 frames earlier, `BATON_PASS_PARTY_SEND_OUT_SOUND_LEAD_FRAMES`, also added to the star age). Minimum-after-ball-open constants: player forced 102, foe forced ON 123 / OFF 124. Sound rows ROM vs engine exact for rpl / rfo / bp in both scenes (`tests/shn2DragBatonPass.test.ts`, 6 cases; the controls have no SE 102). Labs `tools/battle-lab/shn2-*.json`, traces `tools/compare/traces/shn2-{rpl,rfo,bp}-*.json`, generators `tools/integration/shn2/`.

**Compare numbers** (`npm run compare -- shn2-<lab>-<scene> --summary`, captures that differ of 161, before -> after; evidence `.integration/evidence/shn2/drag.{base,final,ctl}.txt`):

| Lab | OFF | ON |
| --- | --- | --- |
| rpl (player Roar, shiny foe) | 100 -> 1 (5 px, frame 411) | 152 -> 95 (control 152) |
| rfo (foe Roar, shiny player) | 61 -> 45 (control 55) | 117 -> 103 (control 126) |
| bp (Baton Pass) | 129 -> 76 (control 85) | 139 -> 86 (control 119) |

The summary-screen traces (`shn2-par2-pv-*-sum`) go 1446..1620 max 6185 px -> 1470 px (shiny and control have the same 156 / 222 differing captures; the lab summaries use default rental records).

**Census** 0..199, both scenes: eventsDigest + error identical 200 / 200 vs `f7f10ca18`; commands byte-identical to the shn1 base `ee93595cb` (200 / 200 battles, both scenes). Evidence `delta-{on,off}.txt`, `delta-vs-shn1base-{on,off}.txt`.

**Residuals (attributed).**

- rpl / rfo / bp ON and the remaining OFF bands are equal to the non-shiny controls (Scene ON ball arc / back animation, bp 2185..2226, foe animation flicker); bp ON frame 2237 (1025 px) is extra and not attributed.
- par2-pf shiny OFF stays at 5 differing captures (1035..1037 action menu, 1046, 1055 foe idle). Measured: the menu is 1 frame early (engine 1035, ROM 1036), not 3. `readyAt + 1` for a Scene OFF shiny party send-out fixes the menu (5 -> 1 captures) but moves the turn-end start 1021 -> 1022 (pinned by `tests/par2PlayerShinySendIn.test.ts`, ROM release 1029) and the blank message on frame 1029 (382 px), so it was reverted. It needs a menu-only lag on the turn-end command (`TURN_END_TIMING` is shared), not a span shift. par2-pf shiny ON 36 from 1021 is the control-ON band.
- Draft / swap shiny pics and the shiny frame / dex colour on swap screens are ROM-unverified.

**Slice 4 (draft / rental screens): not reachable.** A draft trace only presses buttons from a fixed boot state; the rental personalities come from the RNG, so a shiny rental needs about 1 / 1365 per draft and no lab / trace override reaches the draft screen. No ROM state with a shiny rental was found, so the pin is state-only.

**Left.** The par2-pf OFF 1-frame menu lag (menu-only turn-end lag); the shiny lead in the opening send-in; the Scene ON residuals above; ROM verification of the draft / swap shiny pics; lab summaries use default rental records.
