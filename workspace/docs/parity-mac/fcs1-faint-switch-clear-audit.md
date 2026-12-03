# fcs1: `FaintClearSetData` / `SwitchInClearSetData` line-by-line audit

Why: round hunt 20261203 (rht1) found that the engine had missed one line of `FaintClearSetData`
(`battle_main.c:3350-3351`, the species' types back), and the faint replacement scorer read the stale types. This audit
walks both functions (and what they call) against the engine and asks, for every gap, who reads the field and whether a
Factory battle can get there.

C: `reference/pokeemerald/src/battle_main.c` `SwitchInClearSetData` (3152-3262), `FaintClearSetData` (3264-3355);
callers `Cmd_switchindataupdate` (`battle_script_commands.c:4621-4671`) and `Cmd_cleareffectsonfaint`.
Engine: `src/engine/battleScriptHitChainOpcode.ts` `createCleareffectsonfaintOpcodeHandler` (faint),
`src/engine/battleScriptSwitchinOpcode.ts` `createSwitchindataupdateOpcodeHandler` (switch-in).

## Table

Legend: SAME, MISSING (the engine does not do it), DIFFERENT (it does something else), NOT MODELLED (no engine state for it).
"Reach" says whether a Factory battle (singles, no Arena, no Palace) can show the difference to a reader.

### FaintClearSetData

| # | C line | what | engine | verdict |
|---|---|---|---|---|
| F1 | 3269-3270 | statStages = 6 | `HitChainOpcode` faint handler `statStages: DEFAULT_STAT_STAGES` | SAME |
| F2 | 3272-3273 | status2 = 0, gStatuses3 = 0 | handler `status2: 0, status3: 0` | SAME |
| F3 | 3275-3283 | other battlers: ESCAPE_PREVENTION (owner == fainted), INFATUATED_WITH(fainted), WRAPPED (wrappedBy == fainted) | handler's `.map` over the other battlers (wrappedBy identity is modelled) | SAME. The Lock-On mark on the other battler is deliberately left alone (`docs/parity-mac/lock-on-mark-at-faint.md`) |
| F3b | 3277 | the other battler's `battlerPreventingEscape` field is left as it was | engine zeroes it when it frees the bit | DIFFERENT, unread: every reader checks `STATUS2_ESCAPE_PREVENTION` first, and the bit is gone |
| F4 | 3285-3286 | action / move selection cursors = 0 | outside the kernel: `factoryRoundBattleOrchestrator.resetMoveSelectionCursorsForSwitchIns` | SAME |
| F5 | 3288-3290 | DisableStruct memset: transformedMonPersonality, disabledMove, disableTimer(+Start), protectUses, stockpileCounter, substituteHP, perishSongTimer(+Start), furyCutterCounter, rolloutTimer, tauntTimer, battlerPreventingEscape, battlerWithSureHit, truantCounter, mimickedMoves, rechargeTimer | all zeroed in the handler | SAME |
| F5a | 3288-3290 | memset: encoredMove, encoredMovePos, encoreTimer(+Start) | not cleared | MISSING, **reachable, fixed (commit 9a0af767c)** |
| F5b | 3288-3290 | memset: chargeTimer(+Start) | not cleared | MISSING, no reader (see below) |
| F5c | 3288-3290 | memset: rolloutTimerStartValue (context row `rolloutTimerStartValues`) | not cleared | MISSING, no reader (see below) |
| F5d | 3288-3290 | memset: tauntTimer2, filler_D, filler_17, filler_18_2 | no engine field | NOT MODELLED (`tauntTimer2` is write-only in C: `battle_script_commands.c:9161`; the fillers are unused) |
| F5e | 3288-3290 | memset: truantSwitchInHack | no engine field | NOT MODELLED. Written only by the Arena judgment (`:6413-6431`); unreachable in Factory |
| F6 | 3292-3310 | ProtectStruct: protected, endured, helpingHand, bounceMove, stealMove, prlzImmobility, confusionSelfDmg, targetNotAffected, chargingTurn, usedImprisonedMove, loveImmobility, usedDisabledMove, usedTauntedMove, flag2Unknown, flinchImmobility, notFirstStrike = 0 | zeroed | SAME |
| F6a | 3294, 3298, 3303 | ProtectStruct: noValidMoves, flag0Unknown, fleeType = 0 | no engine field | NOT MODELLED, no reader (`noValidMoves`/`fleeType` are written and read inside one script step) |
| F6b | (absent) | ProtectStruct physicalDmg/specialDmg/battlerIds and SpecialStatus are NOT cleared by C | not cleared | SAME |
| F7 | 3312 | isFirstTurn = 2 | not set | MISSING, no reader (see below) |
| F8 | 3314-3319 | gLastMoves, gLastLandedMoves, gLastHitByType, gLastResultingMoves, gLastPrintedMoves = 0, gLastHitBy = 0xFF | `replaceAt(...)` in the handler | SAME |
| F9 | 3321-3322 | choicedMove = 0 | `choicedMove` row | SAME |
| F10 | 3324-3346 | lastTakenMove / lastTakenMoveFrom for the slot, plus the cross-side and "from" clears | handler's `nextLastTakenMove(From)` loops | SAME (index-by-index) |
| F11 | 3335 | palaceFlags | no engine field | NOT MODELLED (Battle Palace only) |
| F12 | 3348 | `flags->flags[slot] = 0` (RESOURCE_FLAG_FLASH_FIRE, the only flag) | `flashFireBoosted: 0` | SAME |
| F13 | 3350-3351 | types = the species' own | `resolveSpeciesTypes(candidate.species)` (commit 031c16646) | SAME |
| F14 | 3353-3354 | ClearBattlerMoveHistory / ClearBattlerAbilityHistory | not at faint; the AI view clears on the replacement's switch-in (`factoryAiLiveDriver.syncFactoryAiBattleHistory`, `aiHistoryClears`) | DIFFERENT in timing, no reader in between: the AI reads its history only when it picks a move or a switch for the live battlers, and the fainted slot's history is gone by then because the replacement has entered. The replacement scorer reads the live `gBattleMons`, not the history |

### SwitchInClearSetData (non-Baton-Pass and Baton Pass branches)

| # | C line | what | engine | verdict |
|---|---|---|---|---|
| S1 | 3158-3161 | statStages = 6 unless Baton Pass (Cmd_switchindataupdate restores them first) | `statStages: isBatonPass ? candidate.statStages : DEFAULT` | SAME |
| S2 | 3162-3166 | non-BP: others' ESCAPE_PREVENTION owned by the slot freed | `clearsEscapePrevention` | SAME (engine also zeroes the other's `battlerPreventingEscape`; unread, as F3b) |
| S3 | 3166-3171 | non-BP: others' Lock-On mark owned by the slot cleared, owner field zeroed | `clearsSureHit` | SAME |
| S4 | 3175 | BP: status2 &= CONFUSION, FOCUS_ENERGY, SUBSTITUTE, ESCAPE_PREVENTION, CURSED | `BATON_PASS_STATUS2` mask (bit values checked against `include/constants/battle.h`) | SAME |
| S5 | 3176 | BP: status3 &= LEECHSEED_BATTLER, LEECHSEED, ALWAYS_HITS, PERISH_SONG, ROOTED, MUDSPORT, WATERSPORT | `BATON_PASS_STATUS3` mask | SAME |
| S6 | 3178-3186 | BP: opposing Lock-On mark owned by the slot is renewed to TURN(2) | `refreshesSureHit` | SAME |
| S7 | 3191-3192 | non-BP: status2 = 0, status3 = 0 | masks give 0 | SAME |
| S8 | 3195-3201 | others' INFATUATED_WITH(slot) and WRAPPED (wrappedBy == slot) cleared | `infatuationBit`, `clearsWrapped` (singles only; other battle shapes stop at a named barrier) | SAME |
| S9 | 3203-3204 | cursors = 0 | `resetMoveSelectionCursorsForSwitchIns` | SAME |
| S10 | 3206-3208 | DisableStruct memset (incl. Encore, Charge, rolloutTimerStartValue) | zeroed in the handler / `rolloutTimerStartValues` row | SAME |
| S11 | 3210-3216 | BP keeps substituteHP, battlerWithSureHit, perishSongTimer(+Start), battlerPreventingEscape | the same five fields | SAME |
| S12 | 3219 | gMoveResultFlags = 0 | `moveResultFlags: 0` | SAME |
| S13 | 3220 | isFirstTurn = 2 | `isFirstTurn: 2` | SAME |
| S14 | 3221 | truantSwitchInHack preserved | no field | NOT MODELLED (Arena only) |
| S15 | 3222-3227 | gLast* arrays, gLastHitBy = 0xFF | `replaceBattlerValue` | SAME |
| S16 | 3229-3252 | lastTakenMove / lastTakenMoveFrom, cross-side clear | the same loops as the faint handler | SAME |
| S17 | 3240 | palaceFlags | no field | NOT MODELLED (Palace only) |
| S18 | 3253-3254 | choicedMove = 0 | `choicedMove` row | SAME |
| S19 | 3256 | flags->flags = 0 (Flash Fire) | `flashFireBoosted: 0` | SAME |
| S20 | 3257 | **gCurrentMove = MOVE_NONE** (the Baton Pass test of the NEXT switch-in reads it) | `currentMove: 0`, but `currentMoveEffect` is left | DIFFERENT, no reader (see F-2 below) |
| S21 | 3258 | arenaTurnCounter | no field | NOT MODELLED (Arena only) |
| S22 | 3260-3261 | ClearBattlerMoveHistory / AbilityHistory | `aiObservedAbilityIds` zeroed and `aiHistoryClears` counted | SAME |
| S23 | (absent) | the incoming battler's ProtectStruct is NOT touched by C | the handler zeroes `usedDisabledMove`, `usedTauntedMove`, `usedImprisonedMove`, `notFirstStrike` | DIFFERENT, no reader (see F-3) |

Counts, 45 rows (faint 22, switch-in 23): SAME 30, MISSING 4 (F5a fixed; F5b, F5c, F7 unread), DIFFERENT 4 (F3b, F14, S20, S23; all
unread), NOT MODELLED 7 (F5d, F5e, F6a, F11, S14, S17, S21; all unreachable in Factory or write-only).
Reachable and read: **1** (F5a, fixed).

## Reach analysis of the gaps

### F-1 (F5a): Encore survives a faint -- reachable, fixed

C zeroes the whole DisableStruct at faint, Encore included. The end-turn ENCORE case (`battle_util.c:1719-1735`) has no
hp guard. The earlier end-turn cases (poison, burn, curse, nightmare, leech seed, wrap) run first in the same pass, so a
mon that is Encored and then killed by one of them reaches its own ENCORE case after `FaintClearSetData` has run.

- ROM: timer 0, encoredMove 0 -- nothing ticks.
- Engine before the fix: `encoreTimer` still set, so `battleEndTurnOrchestration.ts:1712-1750` ticked it. It also printed
  "encore ended" (a real script run, with a message event) when the tick reached 0 or the PP slot was 0.
- Readers: that tick; `CheckMoveLimitations` (`battleScriptActionAdmission.ts:2592`, 2658), which only matters for a
  battler that can still act (the replacement enters with the field zeroed by S10).
- Factory reach: seven Frontier sets carry Encore (Wynaut, Slakoth, Clefairy, Minun, Vigoroth, Wobbuffet, Dewgong), and
  the Toxic / burn / Leech Seed / Curse / Wrap sources are common, so a statused, low-HP mon being Encored is playable.
- Fix: commit 9a0af767c. Test: `tests/battleScriptHitChainOpcode.test.ts` "clears the fainted battler's Encore ..."
  (fails without the fix; the test helper `battler()` now passes the four Encore fields through).
- ROM proof (staged `mechanicLab`, `docs/parity-mac/stages/mechanic-lab/fcs1-encore-faint.*`, seeds 803 and 804): the
  player's level-50 Shedinja (1 HP) is Encored by the opponent's Snorlax on turn 1 and poisoned (Toxic) on turn 2.
  Turn-2 menu: `encoreTimer` 3 / 4, `encoredMove` 33. At the replacement menu after the poison KO the ROM has
  `hp 0, encoreTimer 0, encoredMove 0` (drive `finalWide`). Both timers are still above 1 at the tick, so the zero is the
  faint clear and not a natural expiry. The pre-fix engine keeps 2 / 3.
  Evidence: `.integration/evidence/fcs1/f1-rom-proof.txt`, `f1-803.drive.json`, `f1-804.drive.json` (not tracked).

### F5b chargeTimer(+Start), F5c rolloutTimerStartValues, F7 isFirstTurn=2 -- no reader

- `chargeTimer`: the only reader is the end-turn ENCORE-CHARGE pair (`battle_util.c:1743-1747`), which clears
  `STATUS3_CHARGED_UP` at 0. The faint already zeroed status3, so a stale timer ticks a bit that is not set.
- `rolloutTimerStartValues`: read only by the Rollout / Ice Ball message (`battleScriptHitChainOpcode.ts:2309`) for the
  ATTACKER of a live rolloutTimer; a fainted battler does not attack and `rolloutTimer` is zeroed.
- `isFirstTurn`: read by `jumpifnotfirstturn` (Fake Out) and the AI's `AI_CBM_FakeOut` for a battler about to act. A
  fainted slot cannot act until its replacement enters, and `SwitchInClearSetData` sets it to 2 (S13). (Only a
  battle-start lead has 1, `factoryBattleStart.ts:186`.)

### F-2 (S20): `currentMoveEffect` is not cleared by switchindataupdate -- unreachable

The engine decides Baton Pass from `currentMoveEffect`; C from `gBattleMoves[gCurrentMove].effect`, and
`SwitchInClearSetData` ends with `gCurrentMove = MOVE_NONE`. After a Baton Pass switch-in the engine still reads
`currentMoveEffect == EFFECT_BATON_PASS` until `HandleAction_ActionFinished` (`battleActionFinished.ts:146`) resets it, so a
SECOND `SwitchInClearSetData` in the same action would wrongly take the Baton Pass branch (keep stat stages, Lock-On,
Perish Song, escape prevention from the dead slot). In a Factory singles battle there is no second switch-in inside
one action: the faint replacement runs from `BattleTurnPassed` (`HandleFaintedMonActions`, `battle_main.c:3968`) after the
action finished and the field was reset, and no other effect in the action switches a battler in. No code reads
`currentMoveEffect` between the switch-in and the reset either (checked: the only readers are the admission code before
the move and the Return/Frustration/Explosion cases). Table only, no change.

### F-3 (S23): the engine zeroes four ProtectStruct bits on switch-in -- no reader

C keeps them. They are set by a failed move of the OLD mon earlier in the turn and read by `WasUnableToUseMove`
(`battle_util.c:890-906`), which is asked about the battler whose action is running. A switch-in in the middle of a turn
(Roar / Whirlwind / Baton Pass by a mon that did NOT fail) never starts an action for that slot afterwards, and
`TurnValuesCleanUp` clears the struct at the end of the turn. Table only.

### F14: AI history cleared at the replacement's switch-in, not at the faint

The AI view of a battler's moves and abilities (`factoryAiLiveDriver.syncFactoryAiBattleHistory`) resets when the slot's
`partyIndex` or `aiHistoryClears` count changes. C resets the fainted slot at the faint. Between the two points nothing
decides with that history: the AI move picker runs only with a live opposing battler, and the faint replacement scorer
(`battleAiSwitchInto.ts`, `GetMostSuitableMonToSwitchInto`) takes its inputs from `gBattleMons` and the party. The
fainted battler's own history is only ever read by the OTHER side's AI, which picks its move at the next turn start, after
the replacement entered. Table only.

## Things checked and found equal (no row of their own)

- `usedHeldItems` is not touched by either C function (it is reset at battle start, `battle_main.c:3123`); the engine does
  not touch it either.
- `gSpecialStatuses` and ProtectStruct damage records are left alone by both C functions and by the engine.
- The Truant switch-in line (`battle_script_commands.c:5260`, `truantCounter = 1`) is in `Cmd_switchineffects`, not here;
  the engine has it (`battleScriptSwitchinOpcode.ts:1259-1261`).
- BP mask constants: `STATUS2_*` / `STATUS3_*` values in `battleScriptSwitchinOpcode.ts:102-108` match
  `include/constants/battle.h` bit for bit.

## Fixes

| commit | what | test | ROM |
|---|---|---|---|
| 9a0af767c | `FaintClearSetData` clears Encore (`encoredMove`, `encoredMovePos`, `encoreTimer`, `encoreTimerStartValue`) | `battleScriptHitChainOpcode.test.ts` Encore test (fails without) | staged mechanicLab seeds 803 / 804: replacement menu `encoreTimer 0`, `encoredMove 0` |
