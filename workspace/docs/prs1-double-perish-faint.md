# prs1: two Pokemon fainting to Perish Song at the end of the same turn

Both scenes (ON :8012, OFF :8014). Result: outcome, event order and faint/cry/send-in order were already the ROM's in all 16 labs. Two presentation rows were short and are fixed by the source rule (timing only, flat events identical 200/200).

## Source

- `HandleWishPerishSongOnTurnEnd` (battle_main.c) case 1 walks `gBattlerByTurnOrder` and runs `BattleScript_PerishSongTakesLife` (`printstring; healthbarupdate; datahpupdate; tryfaintmon BS_ATTACKER; end2`, no `checkteamslost`) for ONE battler whose `perishSongTimer` is 0 per call. `BattleTurnPassed` runs `HandleFaintedMonActions` after each tick, then re-enters the state machine: the next battler's TakesLife follows. There is no `gBattleOutcome` check between the ticks.
- `HandleFaintedMon` sets `gBattleOutcome` through `Cmd_checkteamslost` (WON 1, LOST 2, DREW 3 = ORed). The player's last mon fainting sets LOST, the foe's tick still runs and ORs WON: both last = DREW (3), handled by `BattleScript_LocalBattleLost` (lost and drawn share it). A non-last mon faint opens the party menu (player) or the AI send-in (foe).
- ISSUES #114's premise ("the remaining battlers run inline, the second faint is unreachable in singles") is wrong for the shipped engine: the double faint is reachable and the engine matches the ROM's order and outcome in every shape below. (wsd1 (b), score9 T2E seed 643, reached it.)
- A foe rooted by Ingrain cannot be switched out by the AI at count 0 (`ShouldSwitchIfPerishSong`), which is how the labs keep the foe's non-last mon on the field.

## Labs (tools/battle-lab, generator tools/integration/prs1Labs.py)

`prs1-{a,b,c,d}-{pf,ff}-{on,off}.json` (16), mechanicLab `overrides.parties`, 3 mons a side. pf = the player's Perish mon is the faster, ff = the foe's. Real moves only (Perish Song, Explosion, Seismic Toss, Ingrain, Splash). Press timing is explicit (`menu()`, `MUTUAL`, `SOLO` in the generator): "X fainted!" prints wait for A and the forced party menu must be driven with a DOWN from the fainted slot.

- a: foe's LAST mon and the player's non-last mon. b: player's LAST and the foe's non-last. c: both last. d: both non-last.
- `tools/integration/prs1RngProbe.py` records `gRngValue` / `gBattleOutcome` every 1000 frames (ROM probe).

## Outcome table (ROM = engine in all 16)

| case | order (pf: player ticks first, ff: foe first) | outcome |
|---|---|---|
| a | faster side faints first (pf: the player's non-last mon, then the foe's last; ff: the reverse); the foe's last mon faint ends the battle | win |
| b | pf: player's last faints (LOST), then the foe's non-last mon at count 0 faints, no foe send-in, `LocalBattleLost`. ff: the foe's non-last mon faints first, the AI sends in a replacement, then the player's last mon faints | loss |
| c | the two last mons faint in turn order: LOST then WON\|LOST | draw (gBattleOutcome 3 -> `BattleScript_LocalBattleLost`) |
| d | the faster side's mon faints, its replacement is sent in (player menu / AI), then the other tick faints | battle continues |

ROM timeline, c-pf-on (script label, frame): FaintAttacker 14165 (release) -> PerishSongTakesLife 14168 -> GiveExp 14171 -> HandleFaintedMon 14177 -> FaintedMonEnd 14179 -> PerishSongTakesLife 14182 (print glyph 14184) -> FaintAttacker 14411 (print 14499) -> [press] PerishSongTakesLife 14670 -> GiveExp 14673 -> HandleFaintedMon 14685 -> FaintedMonEnd 14687 -> HandleFaintedMon 14690 -> FaintedMonEnd 14692 -> `BattleScript_LocalBattleLost` 14697 -> `...PrintTrainersWinText` 14699 (first glyph 14756) -> `LocalBattleLostEnd_` 15173 (BGM 469 at 15222).

## RNG cursor

Not comparable in labCompare: the ROM `gRngValue` advances only on draws (the lab turns draw for AI moves), the engine's battle RNG (`factoryRoundBattleOrchestrator.battle.rng`) is seeded with the lab seed and its `calls` count differs by construction. The proxy used is the damage line (hp delta, seed matched by `--match-damage`): same in a, c, d; b NOSEED (hit 2: ROM -35 / ENG -36, the harness mismatch on the 1 hp Explosion roll, not a Perish effect). The cursor at the next menu / battle end was not compared directly; equal damage rolls and equal outcomes are the evidence that neither side diverged.

## Timing numbers (labCompare print rows, ROM vs engine, frames)

Before -> after the fix, the second Perish tick's count print (first glyph) and the lost / drawn text:

| lab | 2nd count print before | after | lost text before | after |
|---|---|---|---|---|
| c-pf on / off | -9 / -9 | 0 / 0 | -48 / -48 | 0 / 0 |
| c-ff on / off | -9 / -9 | 0 / 0 | -48 / -48 | 0 / 0 |
| b-pf on / off | -9 / -9 | 0 / 0 | -48 / -48 | 0 / 0 |
| a-ff on / off | -9 / -9 | 0 / 0 | win | win |

The gap held under press-phase shifts of 7 and 23 frames (c-pf-on, -9 both), so it is a row count, not press noise.

labCompare SUMMARY after the fix (sound rows kind count identical ROM N / ENG N in all 16): ON a-pf exact 35 / offset 9, a-ff 32 / 10, b-pf 33 / 67, b-ff 34 / 70, c-pf 49 / 11, c-ff 49 / 11, d-pf 33 / 8, d-ff 8 / 8. OFF a-pf 23 / 2, a-ff 18 / 5, b-pf 5 / 12, b-ff 6 / 15, c-pf 17 / 10, c-ff 19 / 8, d-pf 4 / 5, d-ff 2 / 5. Mass for c fell from 181/185/188/184 to 183/187/170/166 (sound rows of the early part of the turn carry the unrelated offsets).

## Rules (src/engine/battleResolutionPresentation.ts)

1. `PERISH_AFTER_FAINT_PRINT_ROWS = 19` in `perishCountChainLeadRows`: a `BattleScript_PerishSongTakesLife` count print whose previous event is the first tick's `BattleScript_FaintAttacker` "fainted!" message starts 19 rows after that box's release (GiveExp, HandleFaintedMon, FaintedMonEnd, the state machine's return, the next battler's script entry), not the 10 of a move's last print. A send-in between the ticks is a different chain and stays on its own rows.
2. `LOSS_TAIL_NO_RECALL_SLIDE_LEAD_FRAMES = 48`: the loss tail's trainer slide when `returnopponentmon1toball` was skipped (the foe's active Pokemon has no HP: c and b-pf). First glyph is 89 rows after the release: GiveExp / HandleFaintedMon x2 / FaintedMonEnd x2 / LocalBattleLost (+30) and the script's rows to the slide; the engine slid 3 rows after the release. The recall path (foe alive) keeps `LOSS_RECALL_*` unchanged (b-ff: lost text +1 before and after).

Tier-1: `tests/prs1DoublePerishFaint.test.ts` (8 labs, both scenes, second count print / second "fainted!" / final text frames); all 8 fail without the change.

## Gates

- `tests/parityMacRoundReplayFixtures.test.ts`: 18 / 18.
- Census seeds 0..199 (`<base 92c33d35a>` vs `e27c97dba`, JOBS 2, SPLIT 4): ON and OFF both flat events identical 200/200, segmentation identical 200/200, type-sequence changes 0; commands 196 identical / 4 changed in each scene (timing rows only). Evidence under `.integration/evidence/prs1/census`.
- Importer set of `src/engine/battleResolutionPresentation.ts`: 911 files / 911 passed / 0 failed.
- `npm run typecheck`: clean.

## Left open

- a-ff: the victory BGM 412 plays 11 rows before the ROM's (ON 13660 vs 13671, OFF 13208 vs 13219) while the win text is on its own rows; a-pf is exact. Not lab-exact against a rule yet (the win tail after a double tick has a different k than etk2's table).
- b-pf: the second tick's "fainted!" print is +30 after the fix (ROM 254 rows from the count print, engine 284; c's is 315 vs 313); the lost text itself is exact. A foe non-last faint after a LOST outcome seems to skip about 30 rows in the ROM (likely the faint/ send-in preparation path); not measured.
- b-ff / d send-in menu paths: +1..+4 offsets (unchanged, send-in rows).
- b NOSEED: hit 2 of the 1 hp Explosion rolls -35 / -36.
