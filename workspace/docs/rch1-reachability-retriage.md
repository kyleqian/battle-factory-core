# rch1: reachability re-triage of the printstring ids the resolver cannot resolve

Supersedes the verdict columns of `docs/issue72-reachability-triage.md` (107 ids, 2026-08). That triage counted carriers only among
Factory sets that *list* the move/ability/item. It did not count moves the engine reaches **through Metronome** (every move except
`METRONOME_FORBIDDEN_MOVE_TABLE`, `src/engine/battleScriptMetronomeOpcode.ts`), so every "no carrier" DEAD verdict for a Metronome-callable
move was wrong. Metronome is on 4 raw frontier sets, 2 of them in the rentable range (indices 110..881, 772 rentals; `factory-round-policy.json` rentalSelection).
Sleep Talk (8/8 in range) only calls the sleeper's own moves, so it adds nothing. Assist (0 in range) is banned for the same moves as Metronome plus Mirror Move.

Census (`node --experimental-strip-types tools/report/printstring-literal-census.ts`, regenerated in this commit):
207 unique literal printstring ids, 104 explicit, 73 generic-fallback, **30 UNRESOLVED**.

## Counts

| | ids | REACHABLE | DEAD |
| --- | --- | --- | --- |
| issue72 triage (2026-08), UNRESOLVED then | 107 | 66 | 41 |
| census UNRESOLVED now (after the resolvers landed since, incl. imp1's Imprison) | 30 | 1 (Torment, see below) | 29 |
| reachable and unresolved (the work list) | 0 | | |

Of the 107, 77 have since gained resolvers. The re-check of those 77 found **10 ids whose old "DEAD" verdict was wrong or stale** (table 1; 6 of them are Metronome-only reachable).
No REACHABLE id lacks a resolver, and none of the new resolvers is wrong: the guard is clean over the sweeps below, and the ROM labs below show the same print sequence.

## Method (reachability)

* Static: carriers in `battle-frontier-mons.json` restricted to rentable indices, abilities from `species-stats.json` (Trace copies the foe's, so any ability of any set), held items from `battle-frontier-held-items.json`, plus the Metronome-called pool.
* Dynamic (scratch sweeps, not committed; outputs in `.integration/evidence/rch1/`): every one of the 354 move ids in both roles (user first / foe first) through the full-turn kernel (`createFactoryFullTurnBattleState` + `createBattleResolutionPresentation`), again under each Factory status, each held item and 63 abilities as the other side, and a 5-turn chain per move. Result: **0 contained presentation errors** (the completeness guard never fired); the only residue were harness artifacts (trainer-side-first boundaries, Curse target selection).

## Table 1: formerly DEAD, now resolved

| id | old verdict | now | how reachable | resolver / evidence |
| --- | --- | --- | --- | --- |
| `STRINGID_PKMNTOOKAIM` | DEAD, 0/882 Lock-On/Mind Reader | **REACHABLE** | Metronome -> Lock-On / Mind Reader (BattleScript_EffectLockOn, data/battle_scripts_1.s) | `messageLines`; ROM lab `rch1-conversion-lockon-foe-{off,on}`: print rows `BattleScript_EffectLockOn+0x2/+0x1a` exact (+0) Scene OFF turn 1 and 2 |
| `STRINGID_PKMNCHANGEDTYPE` | DEAD, no carrier of the 3 moves | **REACHABLE** | Metronome -> Conversion / Conversion 2 / Camouflage (battle_scripts_1.s:664, 1282, 2805) | `messageLines` (ISSUES #105); same lab, `BattleScript_EffectConversion+0x2/+0xd` rows exact (+0) OFF and ON |
| `STRINGID_NATUREPOWERTURNEDINTO` | DEAD, 0/850 | **REACHABLE** | Metronome -> Nature Power (BattleScript_EffectNaturePower; Factory building environment -> Swift) | `messageLines`; lab `rch1-naturepower-rage-foe-{off,on}`: `EffectNaturePower+0x2/+0x9` rows +0/+0 OFF and ON |
| `STRINGID_PKMNRAGEBUILDING` | DEAD, no move sets STATUS2_RAGE | **REACHABLE** | Metronome -> Rage, then being hit (executeRage, BattleScript_RageIsBuilding battle_scripts_1.s:3349) | `messageLines`; same lab, `BattleScript_RageIsBuilding+0x3` rows ROM 1852 / ENG 1856 (+4) OFF, 1913 / 1917 (+4) ON, and again in turn 2 (3381 / 3385) |
| `STRINGID_PKMNATTACK` | DEAD, 0/882 Beat Up | **REACHABLE** | Metronome -> Beat Up (BattleScript_BeatUpLoop) | `messageLines`; swept (both roles, 3-mon party), 0 guard errors; no lab row |
| `STRINGID_PKMNCANTUSEMOVESEALED` | DEAD, Ralts carrier below index 110 | **REACHABLE** | Metronome -> Imprison (imp1; `docs/parity-mac/imprison.md`) | `messageLines`, `tests/imp1ImprisonSealedPrint.test.ts`, ROM rows 1745/3143 |
| `STRINGID_PKMNSUBSTITUTEFADED` | DEAD, "fade cutscene not modeled" barrier | **REACHABLE** | Substitute (11/11 in range) broken by a hit | engine models the fade now (`battleResolutionPresentation.ts` SUBSTITUTE_FADED_MESSAGE_ID, ~l.1128, 2003); not swept in 1 turn (needs a hit larger than the sub) |
| `STRINGID_PLAYERDEFEATEDTRAINER1`, `STRINGID_TRAINER1LOSETEXT`, `STRINGID_TRAINER1WINTEXT` | DEAD today, "interpreter never resumed at the terminal boundary" | **REACHABLE** (every Factory battle's last faint) | battle end, win / loss tails (`messageLines` l.9132/9146/9164) | seen in the sweep whenever the faint ends the battle (Memento, Self-Destruct, Explosion rows); no ROM row taken here |
| `STRINGID_PKMNSNATCHEDMOVE`, `STRINGID_PKMNSXBLOCKSY2`, `STRINGID_PKMNMOVEISDISABLED` | DEAD (SNATCHEDMOVE) / REACHABLE (the other two) | unchanged | Snatch: 0 carriers and Metronome/Assist-banned, so **DEAD** (resolver is harmless, pre-existing). Perish Song+Soundproof and Disable (5/772 in range): REACHABLE | resolvers pre-existing |

(The 11 rows of those 10 ids, incl. the duplicate Imprison rows 25/46, are annotated in `docs/issue72-reachability-triage.md`.)

## Table 2: the 30 still UNRESOLVED ids (census), re-triaged

REACHABLE (1): **`STRINGID_PKMNCANTUSEMOVETORMENT`**. Torment is on 4/772 rentals. The engine resolves it in the menu-selection rejection path
(`resolveMoveSelectionRejectionMessageLines`, `battleResolutionPresentation.ts` ~l.7468; `tests/battleScriptSelectionRejection.test.ts`), not in `messageLines`, so the census regex shows it as UNRESOLVED. It is a census blind spot, not a gap.

DEAD (29), with the gate (battle_scripts_1.s line of the emitting label in parentheses); no Metronome/Assist/Sleep Talk/ability/item route reaches any of them:

| ids | gate |
| --- | --- |
| `DEFEATEDOPPONENTBYREFEREE`, `LOSTTOOPPONENTBYREFEREE`, `TIEDOPPONENTBYREFEREE` (ArenaDoJudgment 4472, 4515, 4529) | Battle Arena only; no caller of the label exists in the whole script program |
| `DIDNOTLEARNMOVE`, `PKMNFORGOTMOVE`, `PKMNGREWTOLV`, `PKMNLEARNEDMOVE`, `STOPLEARNINGMOVE`, `TRYTOLEARNMOVE1/2/3` (AskToLearnMove 3164, LevelUp 3155, LearnedNewMove 3182, ForgotAndLearnedNewMove 3178) | `Cmd_getexp` level-up machinery; Factory rentals gain no EXP |
| `ENEMYABOUTTOSWITCHPKMN` (FaintedMonTryChoose 2843) | ordinary (non-Frontier) trainer battles only |
| `FORFEITEDMATCH` (PrintPlayerForfeited 4552) | no run/forfeit decision kind in Factory |
| `PKMNFLEDUSING`, `WILDPKMNFLED` (RanAwayUsingMonAbility 3056, WildMonFled 3066) | wild battles only |
| `FORXCOMMAYZ` (BerryConfuseHealEnd2 4396) | no Factory item is Figy/Wiki/Mago/Aguav/Iapapa (0/882) |
| `PKMNLEARNEDMOVE2` (Mimic 1134), `PKMNSKETCHEDMOVE` (Sketch 1299) | Mimic: 2 raw sets, 0 in rentable range, Metronome/Assist-banned; Sketch: 0 carriers, banned |
| `PKMNREADYTOHELP` (HelpingHand 2320) | `trysethelpinghand` needs BATTLE_TYPE_DOUBLE; Helping Hand (5/772) fails in singles |
| `PKMNMADEITRAIN`, `PKMNSXINTENSIFIEDSUN` (Drizzle 3957, Drought 4050) | only Kyogre/Groudon carry Drizzle/Drought in Gen 3; not Factory rentals (Politoed/Ninetales/Torkoal in range have other abilities) |
| `PKMNSXTOOKATTACK` (TookAttack 4058) | `lightningRodRedirected` is only set in the double-battle target code (battle_util.c:217, 3860) |
| `PLAYERGOTMONEY`, `PLAYERWHITEOUT`, `PLAYERWHITEOUT2` (LocalBattleWonReward 2936, LocalBattleLostPrintWhiteOut 2951) | non-Frontier local trainer battles only |
| `PLAYERPICKEDUPMONEY` (PayDayMoneyString 3824) | Pay Day: 0 carriers directly, Frontier win path skips the payout; Pay Day is Metronome-callable, but the string prints from the post-battle money tail which FrontierTrainerBattleWon bypasses |
| `TRAINER2LOSETEXT`, `TRAINER2WINTEXT`, `TWOENEMIESDEFEATED` (3034, 2971, 3032) | BATTLE_TYPE_TWO_OPPONENTS only |

## ROM proof (mechanicLab, give-the-move-directly labs, `tools/battle-lab/rch1-*.json`)

Labs: Rattata (Jolly, so it moves first) with `[Conversion, Lock-On, Ember, Tackle]` and with `[Nature Power, Rage, Tackle, Tackle]` vs three Rattata with Tackle,
seed 3, challenge 2, `tools/integration/labCompare.sh --match-damage --max-seed 40`. Evidence: `.integration/evidence/rch1/labcmp/`.

| lab | scene | PRINTS line |
| --- | --- | --- |
| rch1-conversion-lockon | OFF | exact 9 / offset 0 / missing 2 / extra 0 |
| rch1-conversion-lockon | ON | exact 5 / offset 2 / missing 4 / extra 2 |
| rch1-naturepower-rage | OFF | exact 4 / offset 6 / missing 0 / extra 1 (all offsets <= 6 frames, mass 21) |
| rch1-naturepower-rage | ON | exact 4 / offset 6 / missing 0 / extra 1 (mass 21) |

Not clean, said plainly:
* The foe's Tackle roll differs (ROM -59 vs engine -31 in the Conversion labs, -50 vs -54 in the Nature Power labs; no engine seed 0..40 reproduces the ROM's hp changes), so the "missing" rows after a hit and the SE-count rows are not evidence. The messages under test come before that hit (Conversion/Lock-On/Nature Power) or are the labelled `RageIsBuilding` row, which both sides print.
* Scene ON, Lock-On: the engine's Lock-On animation is ~140 frames shorter than the ROM's (ROM 55 SEs vs ENG 12), so the "took aim" print lands 34..143 frames early and one row is paired as "extra". That is a missing animation, not a message gap, and was already so before this step.
* `Rage is building` is +4 frames in both scenes, a pre-existing hit-animation tail difference.

## Stale claims fixed

* `docs/issue72-reachability-triage.md`: header note plus per-row annotations on the 11 rows (10 ids) above that still said DEAD.
* `src/engine/battleResolutionPresentation.ts`: no change needed. The Drizzle/Drought "deliberately absent" comment (~l.9645) is still correct (re-verified above), and the Imprison comment at ~l.7863 already says live (imp1).
