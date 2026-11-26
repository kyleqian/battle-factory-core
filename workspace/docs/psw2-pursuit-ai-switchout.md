# psw2 - Pursuit on a switching AI

Step psw2, integration lane (Battle Scene ON :8012, OFF :8014). Handoff item 4b (h) remainder of psw1: the OPPONENT switches out while the
player's mon uses Pursuit. Base `0dbc8a7ac`. Presentation only: kernel event order, RNG, damage and AI decisions are unchanged.

## Source order (ROM)

`BattleScript_ActionSwitch` (the foe's withdraw line) -> `jumpifnopursuitswitchdmg` loop -> `BattleScript_PursuitDmgOnSwitchOut` (pause, attackstring, animTurn 1 body,
hit, health bar, moveend) -> `BattleScript_DoSwitchOut` (`returnatktoball`, summary, "sent out" print, send-in). The kernel emits this order for the AI
too (checked on the lab's events: no stop-and-report); `withSynthesizedAiSwitchRecallEvents` had put the synthesized recall before the Pursuit body.

## What changed (all in `battleResolutionPresentation.ts`)

| change | where | ROM row it matches |
|---|---|---|
| Withdraw line (-4) first, recall (-3) after the interception, before the summary draw; detected by `BattleScript_PursuitDmgOnSwitchOut` provenance | `withSynthesizedAiSwitchRecallEvents` | `BattleScript_ActionSwitch+0x5`, `DoSwitchOut+0x9` (SE 15) |
| Withdraw hold +33 rows (psw1 `PURSUIT_INTERCEPT_PAUSE_ROWS`, `returnMonPursuitPause`), body animTurn 1 (psw1), no new code | existing | `PursuitDmgOnSwitchOut+0x4` |
| Recall visuals 12 rows into a 44-row switch-out command (`PURSUIT_INTERCEPT_AI_RECALL_LEAD_ROWS`; the player's is 17 / 48) | switch-out command creation | `DoSwitchOut+0x9` ROM 2497 ON / 1985 OFF; SE 114 `+0xc`, "sent out" `+0x18`, send-in SE 15 `+0x1d` follow exactly |
| hp tail +1 row, the effectiveness print's hold -1 row (`PURSUIT_INTERCEPT_AI_HP_TAIL_ROWS`) | after `applyHpHitTails` | `PursuitDmgOnSwitchOut+0x18` first glyph (pixels: app was one frame early) |
| Turn end 3 rows past the generic block (`PURSUIT_INTERCEPT_AI_TURN_END_ROWS`; the player's intercepted switch is -5) | the turn-end push | "What will X do?" ROM 2247 OFF / 2795 ON |

No fade gate was needed: the opponent recall runs on its own clock (ais2), and no early pink flash shows in the dense frames.

## Staging

`tools/battle-lab/psw2-pursuit-ai-{switch,stay}-{on,off}.json` (+ `tools/compare/traces/psw2-pursuit-ai-*`): `overrides.parties`, player EXPLOUD (Soundproof, so Perish Song
does not faint it) with four Pursuit, opponent REGISTEEL lead the Factory AI switches out of at turn 4 (perish count 0); A is mashed to the turn-4 selection. The stay labs
are the no-switch control (turns 1..3 only). `appStage.rngSeed` 16 (harness seed, not a rules change) makes the Pursuit rolls equal the ROM's (-6 -7 -6, intercept -12).

## ROM vs engine (dense, every frame, lab frames)

| lab | window | frames exact before -> after |
|---|---|---|
| psw2-pursuit-ai-switch-off | 1690..2300 (withdraw line .. prompt) | 10 / 611 -> 548 / 611 |
| psw2-pursuit-ai-switch-on | 2130..2880 | 35 / 751 -> 673 / 751 |
| psw2-pursuit-ai-stay-off / -on | 1100..1699 / 1500..2099 | unchanged (OFF 349 / 600, ON 486 / 600: standing Perish turn offsets in the stage, no interception) |
| psw1-pursuit-{switch,stay}-{on,off} (player side) | psw1 windows | ON 601 / 602, OFF 461 / 462, stay 584 / 584 and 315 / 315 (unchanged; OFF was 390 / 462 in psw1's doc, since improved elsewhere) |

Sound rows (`labCompare.sh`, ROM probe vs engine SE rows, SUMMARY): switch-off exact 3 / offset 4, mass 163 -> exact 6 / offset 1, mass 1; switch-on exact 5 / offset 6 / missing 1, mass 402 ->
exact 8 / offset 4 / missing 0, mass 6; stay labs identical. Print-row mass 100 -> 25 (OFF), 225 -> 25 (ON); the lab print probe now reads the effectiveness print +1 where the pixels are exact.
Damage: the first four hp changes equal the ROM's in every lab (the ROM's fifth is the switch-in +16 change the engine does not track).

## Residuals (not claimed)

- Scene OFF 2190..2212 (max 16.7 k px): the AI send-in's sparkle / ball effect and the foe healthbox slide phase (the ais2 class: the AI's ball effect pixels). Scene ON's send-in is pixel-exact.
- One box-clear frame at the effectiveness print (OFF 1883 / ON 2395, 715 px): the ROM shows an empty box for one frame before the first glyph, the engine clears and types in one frame.
- Prompt-entry menu frames (OFF 2253..2254, ON 2795..2796) and the idle bounce phase after the prompt: same classes as psw1's residuals; the stay control shows them too.
- The ROM's `DoSwitchOut+0x32` print after the send-in is the next prompt row (also in the ais5 AI-switch ROM probe without Pursuit): not an engine event. Predates psw2.

## Gates

`tests/psw2PursuitAiSwitchout.test.ts` (Tier 1, both scenes: event order, commands, 33 / 12 / 44 / +1 / +3 rows, 136 -> 124 and the stay control); `tests/psw1PursuitSwitchout.test.ts` unchanged and green.
Census 0..199 (`lsd194Census`), base `0dbc8a7ac` vs `f5df55e04`: eventsDigest identical 200 / 200 per scene and every command identical (no census battle holds an AI interception).
T2 (`rescoreAll.sh`, base vs after, both scenes): ON exact 4509 / offset 1368 / 0 / 0, mass 2500; OFF exact 950 / offset 183 / 0 / 0, mass 353; scoreboards identical.
