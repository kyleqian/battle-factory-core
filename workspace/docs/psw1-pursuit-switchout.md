# psw1 - Pursuit on a switching player

Step psw1, integration lane (Battle Scene ON :8012, OFF :8014). Handoff item 4b (h): "Pursuit on a switching target draws no animation".
Engine base fold-20261125b `f4d6237c9`. Presentation only: the kernel event order, RNG, damage, turn order and facility state are unchanged.

## Source order (ROM)

`BattleScript_ActionSwitch` prints STRINGID_RETURNMON ("RATTATA, that's enough! Come back!"), sets `sDMG_MULTIPLIER` 2, then loops
`jumpifnopursuitswitchdmg`; `Cmd_jumpifnopursuitswitchdmg` sets `animTurn = 1`. `BattleScript_PursuitDmgOnSwitchOut` runs `pause B_WAIT_TIME_SHORT`,
attackstring, ppreduce, attackanimation, effectiveness sound, hit animation, health bar, `datahpupdate`, moveend (no accuracycheck).
Only then `BattleScript_DoSwitchOut`: `returnatktoball` (the recall), the party summary, "Go! BLASTOISE!". The kernel already emits exactly
this (psw1 only checked); the presentation had put the synthesized recall before the Pursuit loop.

## What changed

| change | where | ROM fact |
|---|---|---|
| Live `animTurn 1` Pursuit body in Scene ON (no decline; same 103 rows, impact scale 303 instead of 372) | `liveMoveAnimation.ts` case 228, `liveOamMoves.ts` `livePursuitInputs` branch | `src/animation/pursuit.ts` switch-out branch |
| Recall (return-to-ball) moved after the Pursuit loop, before the summary draw, both scenes; detected by `BattleScript_PursuitDmgOnSwitchOut` provenance | `withSynthesizedSwitchRecallEvents` | `battle_scripts_1.s:3093-3101` |
| RETURNMON hold +33 rows before the body (`PURSUIT_INTERCEPT_PAUSE_ROWS`) | `returnMonPursuitPause` | the script's `pause B_WAIT_TIME_SHORT` plus its dispatch |
| Recall visuals start 17 rows into the switch-out command (`PURSUIT_INTERCEPT_RECALL_LEAD_ROWS`, command length 48) | switch-out command creation | measured (frame scan: 16 starts a frame early, full length shifts the tail a frame) |
| Ball-fade clock held until the recall starts (`nextResolutionFadeTick`, `recallPending` gate in the render) | orchestrator `withResolutionLifecycle`, render view | without it the pink recall flash showed through the extended hold |
| Turn end 5 rows sooner when the turn ends at the intercepted send-in (`PURSUIT_INTERCEPT_TURN_END_TRIM_ROWS`) | the turn-end push | the foe's action is consumed (`B_ACTION_TRY_FINISH`); box clear / prompt measured 5 rows early |

## Staging

`tools/battle-lab/psw1-pursuit-{switch,stay}-{on,off}.json` (+ `tools/compare/traces/psw1-pursuit-*`): mechanicLab `overrides.parties`, opponent DELIBIRD with four
Pursuit moves, player RATTATA (-> BLASTOISE on the switch lab). The stay labs are the no-switch control.
The engine kernel RNG stream is not the ROM's (`tests/issue135PursuitSwitchReceipt.test.ts`), so the traces pin `appStage.rngSeed` (switch 356, stay 3)
to the seed whose 85..100% roll gives the ROM's damage (switch 105 -> 61, stay 105 -> 81). This is a harness seed, not a rules change.

## ROM vs engine (dense, every frame, lab frames)

| lab | window | frames exact |
|---|---|---|
| psw1-pursuit-switch-on | 240..841 (withdraw line, interception body, hit, recall, summary, Go!, box clear, prompt) | 601 / 602 |
| psw1-pursuit-switch-off | 240..701 | 390 / 462 (see ball arc below) |
| psw1-pursuit-stay-on | 40..623 | 584 / 584 |
| psw1-pursuit-stay-off | 40..354 | 315 / 315 |

## Residuals (not claimed)

- Frame 693 (both scenes): the first menu-bounce frame after the prompt (one frame; OFF 693 equals OFF 692 in the ROM). Same class as the stay control's prompt-entry frames (ON 624..625).
- Idle bounce phase after the prompt: the engine's bounce starts 9 frames before the ROM's. The no-switch stay control shows the identical 9-frame offset, so it predates psw1 and is unrelated to Pursuit. Not touched.
- Scene OFF 559..639 (max 160 px): the player send-in ball arc. Scene OFF keeps the fitted species-93 arc (`playerMonY` is only species-keyed in Scene ON, pfb229); BLASTOISE's ROM arc differs by a few pixels of ball shading. With the species-keyed arc enabled in OFF, 540..660 is 121 / 121 exact, so this is the cause. Not applied: it changes every Scene OFF player send-in and there is no OFF control for other species in this step (the brief keeps OFF unchanged except the recall order). A one-line follow-up (`command.battler === 0 ? ...` at the `playerMonY` line of `battleResolutionPresentationRender.ts`).
- AI-side interception (the opponent switching while the player holds Pursuit): `withSynthesizedAiSwitchRecallEvents` does not recall around it; no withdraw line / recall order work or ROM capture done. **LANDED by psw2** (`docs/psw2-pursuit-ai-switchout.md`).
- The sprite-order host history after the interception body is unproved beyond what the first body needs; later Pursuit bodies after it keep their existing approximate/decline rules.

## Gates

`tests/psw1PursuitSwitchout.test.ts` (Tier 1, both scenes: event order, commands, 33 / 17 / -5 rows, fade gating, 105 -> 61 and the stay control).
`liveD4wWidening` and `liveOam1MoveAdapters` updated: the switch-interception body is now registered (103 rows), not declined.
Census 0..199 (`lsd194Census`), base `f4d6237c9` vs the working tree: eventsDigest identical per scene and every command identical (200 / 200, ON and OFF).
(ON and OFF digests differ from each other by design in the base as well: scene-specific animation events.)
