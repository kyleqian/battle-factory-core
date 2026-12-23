# Battle-rule code audits: what has been read

One table of the C-against-engine audits, so no area is read twice (user plan of 2026-12-19,
`docs/cax31-session-handoff.md` "follow the yield", item 1). Add a row per audit at its fold.
"Differs" counts real rule differences (ROM-proven), not presentation.

| Audit | Date | Area read (C source -> engine) | Result | Fixes / report |
|---|---|---|---|---|
| dca1 | 2026-12-16 | every "unreachable / provably dead" claim in `src/engine` battle logic (41 of 76 traced; 30 read only, listed in the report) | 0 new | `.integration/briefs/dca1-audit.md` |
| dca2 | 2026-12-16 | AI script claims: weather maps, score-script cursor and draw sites, FullTurn running / Lightning Rod / RANDOM target | 1 (aif1 `funcResult` carry) | `docs/aif1-ai-funcresult-carry.md` |
| dca3 | 2026-12-17 | ROM globals carried across phases / actions / battles (gBattleMoveDamage, gMoveResultFlags, gCurrentMove, gLastMoves, gBattleStruct ...) | 4 (D1 text, D2 AI history, D4 / D5) + D3 known | dcf1, dcf2, aif2; `.integration/briefs/dca3-audit.md` |
| dca4 | 2026-12-18 | every reachable battle `Random()` site (battle_script_commands.c, battle_util.c, AI, battle_main.c); `if_random_*` only at helper level | 3 | `docs/dcf3-dca4-differs.md` |
| dca5 | 2026-12-19 | held items: every hold-effect read for the 40 items Factory sets carry; Thief / Covet / Trick / Knock Off / Recycle; item restore between battles; dca3 `intimidateBattler` reader (SAME) | 0 (UNSURE, timing only: Persim / Mental Herb move-end status write; White Herb switch-in sets `gBattlerAttacker`) | `.integration/briefs/dca5-audit.md` |
| dca6 | 2026-12-19 | abilities: every C read (AbilityBattleEffects cases + inline checks) of the 72 abilities Factory sets can have (slot = `personality & 1`); deep rows for the ~25 commonest | 0 (latent only: Wonder Guard early return, no pool has it; stale "untracked" comments) | `.integration/briefs/dca6-audit.md` |
| dca7 | 2026-12-21 | end-of-turn order (`DoBattlerEndTurnEffects` / `DoFieldEndTurnEffects`, 42 sites) and the Factory between battles (`battle_factory.c` trainer / set / IV / rental rolls, swap, Head, restore; 25 sites) | 0 (5 UNSURE: presentation-only or unreachable) | `.integration/briefs/dca7-audit.md`; a quick pass (11 min, no ROM lab, ROM receipts + reading): a map, not a deep verdict on end-turn order |
| dca8 | 2026-12-21 | the AI's switch and item choice (`battle_ai_switch_items.c`, 12 functions) and every `if_random_*` site in the AI scripts (145), branch by branch | 1 (`AI_CV_MagicCoat` first-turn branch inverted: ISSUES #249, unreachable in today's pools) | `.integration/briefs/dca8-audit.md`, `.integration/evidence/dca8/site-table.md`; no ROM lab (the C bytes settle it); round hunts: 29,688 rounds with no AI switch / if_random divergence |
| dca9 | 2026-12-21 | every `isFirstTurn` / `is_first_turn_for` reader and writer (24 sites: Fake Out AI and move check, Pursuit, Focus Punch, Knock Off, Imprison, Snatch, Magic Coat; battle start, switch-in, forced replacement, Baton Pass, Roar, TurnValuesCleanUp) and the value the engine holds at each AI evaluation | 1 (the #249 Magic Coat branch, already on `carry/ai249`); values match in every case; 5 ROM labs | `.integration/briefs/dca9-audit.md` |
| dca10 | 2026-12-21 | the end-turn state machine in depth (`turnEffectsTracker`, faints mid-sequence, double faints at end turn and the Factory draw = loss, Perish both sides, weather / Leech Seed KOs, dead seeders, Wish / Future Sight on empty slots): 29 items, 6 usable ROM labs | 0 rule differences; 1 timing (ISSUES #250); 2 UNSURE left (Wish / Future Sight on an empty slot, the Factory draw script); the forced-menu item was a lab RNG-start divergence (dca11: the engine waits correctly) | `.integration/briefs/dca10-audit.md` |
| dca12 | 2026-12-21 | dca1's 30 read-only claims (engine branches / guards that call a C path unreachable in Factory play), traced | 0 (30 HOLDS; 2 UNSURE: the legacy battle-1 opponent-setup RNG counts in `core.ts` / battleRoom, Counter's odd-address read not oracle-run) | `.integration/briefs/dca12-audit.md`; a quick pass (8 min) |
| dca13 | 2026-12-22 | damage (`CalculateBaseDamage`, damagecalc / typecalc / critcalc, random roll, adjust*damage), accuracy (`Cmd_accuracycheck`), turn order (`GetWhoStrikesFirst`), stat stages (`ChangeStatBuffs`): 33 sites | 1 (D11 Charge on an Electric Hidden Power: reach 0, ISSUES #252; fixed on the carry, rpa19: the hit chain and the AI damage copy now test the table type, and the AI copy gained the missing Charge doubling); 1 UNSURE text only (S5 Protect `MISS_TYPE`) | `.integration/briefs/dca13-audit.md` |
| pas1 | 2026-12-22 | input handling per screen (`JOY_NEW` / `JOY_REPEAT` sites of the draft, battle, swap, summary and Lobby menus against the engine handlers); shallow (5 min) | 0 new dropped keys (the swap SUMMARY move switch was rpa23's, found by reading its C) | `.integration/evidence/pas1/report.md` |
| dca14 | 2026-12-22 | volatile-state clears (the class of fcc1): every `CancelMultiTurnMoves` / `ClearFuryCutterDestinyBondGrudge` caller, `SwitchInClearSetData` (incl. the Baton Pass keep-list and the other battler's links), `FaintClearSetData`, per-turn resets | 0 state-changing (4 latent, unreadable before both sides agree; not read: `clearstatusfromeffect` for Bide, the timer bodies of dca7 / dca10); no ROM lab | `.integration/evidence/dca14/report.md` |

Older coverage audits (2026-08, against a much older engine; useful as maps, not as verdicts):
`ability-activation-audit-2026-08-25.md`, `held-item-activation-audit-2026-08-25.md`, `end-turn-ordering-audit-2026-08-25.md`,
`faint-replacement-audit-2026-08-26.md`, `move-effect-application-audit-2026-08-26.md`, `multi-turn-move-lifecycle-audit-2026-08-26.md`,
`switch-lifecycle-audit-2026-08-26.md`, `turn-machinery-audit-2026-08-26.md`; the top layer's `gameplay-parity-audit-2026-11-12.md`.

## Not yet audited (players meet these most first)

- end-of-turn order: dca7 (quick) + dca10 (deep, 6 ROM labs) + dca11: 0 rule differences; 2 UNSURE items remain (Wish / Future Sight on an empty slot, the Factory draw script);
- the AI's switch and item choice and the `if_random_*` handlers: dca8 (1 DIFFERS, #249);
- the Factory's own code between battles: dca7 (0 DIFFERS; Open Level Head parties read, not ROM-checked);
- damage / accuracy / turn order / stat stages: dca13 (1 DIFFERS, reach 0; not read: Hidden Power's type handler, `Cmd_jumpifstat`, the AI damage copies, speed stat computation, fixed-damage moves);
- dca1's 30 claims: dca12 (30 HOLDS, 2 UNSURE); dca3's double `ActionFinished` after a faint (probably SAME).
