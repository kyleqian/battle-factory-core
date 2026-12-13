# wfb2: the trapping-move print holds 3 rows more after an effectiveness line

Fixes wsd1 section (a) (ISSUES #219 lead). Presentation timing only (no rule, damage, RNG or event-order change). Both scenes (ON :8012 and OFF :8014).

## Finding

`BattleScript_MoveEffectWrap` (Fire Spin / Wrap / Bind / Clamp / Whirlpool / Sand Tomb secondary) starts its print 3 rows later when the damage hit printed an effectiveness line (NVE or SE) first. The engine fitted `WRAP_SECONDARY_TAIL_FRAMES = 8` and the `wrapSecondary` hpLead entry on neutral hits only (wfb1 / hpf5), so after an effectiveness line the hold was 3 rows short.

## Source (reference/pokeemerald data/battle_scripts_1.s)

- `BattleScript_HitFromAtkAnimation`: `... healthbarupdate; datahpupdate; critmessage; waitmessage LONG; resultmessage; waitmessage LONG; seteffectwithchance; tryfaintmon`.
- `seteffectwithchance` pushes `BattleScript_MoveEffectWrap`: `printfromtable gWrappedStringIds; waitmessage LONG; return`.
- Neutral hit: no `resultmessage` text, so hp bar -> wrap print goes through the hp tail (25 rows hp to first print in the labs; unchanged).
- NVE / SE hit: the `resultmessage` print is on screen, and the wrap `printfromtable` follows it as print -> print: text rows + 64 + 3, the same shape as dbk1's print -> print and cnf8's confusion secondary (+2).

## Rule

In `src/engine/battleResolutionPresentation.ts`: `resultMessageBeforeWrapSecondaryRows` returns `RESULT_MESSAGE_TO_WRAP_SECONDARY_ROWS = 3` when the message is `STRINGID_SUPEREFFECTIVE` / `STRINGID_NOTVERYEFFECTIVE` from `BattleScript_HitFromAtkAnimation` and the next event is a message at `WRAP_SECONDARY_PC`. The message-timing builder adds it to that message's `holdFrames` (next to the cnf8 `resultToConfusion` line). `WRAP_SECONDARY_TAIL_FRAMES` and the `wrapSecondary` hpLead entry are untouched (neutral path), so wfb1 / hpf5 pins are unchanged.

Out of scope, not measured: a crit message with no effectiveness line before the wrap print.

## Labs (tools/battle-lab)

- `wfb2-{firespin-nve,firespin-se,firespin-neutral,wrap-nve,whirlpool-nve}-{on,off}.json` (10): overrides.parties, 3 mons a side; player lead Rhyhorn / Bulbasaur / Rattata L50 with Rock Blast, foe Ponyta (Fire Spin, Wrap) or Tentacool (Whirlpool). Trace A, 18 off, A, 1100 off. These hand-written labs roll a different hit-1 damage in the engine (ROM -7 / ENG -8), so their later rows are not timing evidence (DAMAGE line); they show the shape only.
- `wfb2c-{nve,se,neutral}-{on,off}.json` (6): player lead is a Splash user, so only the foe's hit 1 has a damage roll; lab seeds 4 (nve, se) and 15 (neutral) give equal hp deltas ROM vs engine (DAMAGE: same). These are the exact controls.
- `wfb2p-perish2{,s}-{on,off}.json` (4): section (b) labs, below.

## Numbers

Effectiveness print -> wrap print, ROM vs engine (Tier-1 `tests/wfb2WrapAfterEffectiveness.test.ts`, both scenes):

| lab | ROM | engine before | engine after |
|---|---|---|---|
| Fire Spin NVE | 91 | 88 | 91 |
| Wrap NVE | 91 | 88 | 91 |
| Whirlpool NVE | 91 | 88 | 91 |
| Fire Spin SE | 88 | 85 | 88 |
| Fire Spin neutral (hp -> print) | 25 | 25 | 25 |

OFF has the same -3 as ON. Wrap and Whirlpool show the rule is not Fire Spin-specific.

labCompare on the exact controls (wfb2c, print + SE rows, damage equal): after the fix nve / se both scenes exact 5 + 1 offset (mass 1, the hit-noise offset the neutral control also carries), neutral exact 4-5 + 1 offset before and after. Before the fix the nve / se wrap print and its SE rows were 3 late-short (offset rows). The whirlpool-nve hand lab (after, damage-matched seed): ON 5 exact / 1 offset, mass 1, OFF 5 exact / 1 offset.

Compare traces `tools/compare/traces/wfb2-{nve,se,neutral}-{on,off}.json` (255-capture windows around the wrap print, oracleProfile explicit): after the fix 255/255 pixel-exact in all six; before the fix nve / se matched 171..199 of 255 (neutral 255/255 before and after).

Other pins: `tests/rcp3TurnTrapSilentCheck.test.ts` pinned the turn-1 Wrap SE 165 at 782; the ROM (labCompare rcp3-gt-s21-on) is 785, so that pin was the engine's pre-fix value and is re-pinned to 785 (ROM proof). wfb1 / hpf5 tests and traces: unchanged and green. `tests/parityMacRoundReplayFixtures.test.ts`: 18 / 18.

Gates: importer set of `src/engine/battleResolutionPresentation.ts` 910 files / 910 passed / 0 failed (after the rcp3 re-pin); `npm run typecheck` clean.

## (b) double Perish Song faint at end of turn (wsd1 section b)

Labs `wfb2p-perish2-{on,off}` (3 Rattata a side, the foe's last mon Shedinja with Perish Song) and `wfb2p-perish2s-{on,off}` (same, player mons are species 79 instead of Rattata). Measured, ON `wfb2p-perish2-on`: the foe's last mon faints alone at count 0 and the win follows at once; SUMMARY exact 40 / offset 1 / missing 0 / extra 0, mass 1; SE16 -> victory BGM 412 is 70 rows in both ROM and engine. `perish2s-on`: exact 39 / offset 2, mass 2, same BGM gap. This single-faint shape is already ROM-exact in ON; it does not reproduce wsd1's double faint, so no engine change for (b). OFF runs (`perish2-off`: exact 20 / missing 8 / extra 8, `perish2s-off`: exact 13 / offset 7 / missing 7 / extra 6, mass 127) differ in the faint / cry rows; not analysed (the damage line was not matched there) and left open.

Source note: the Perish tick runs in `HandleWishPerishSongOnTurnEnd` case 1 over `gBattlerByTurnOrder`, and `BattleScript_PerishSongTakesLife` is `tryfaintmon BS_ATTACKER; end2` with no `checkteamslost`, so a double faint order depends on turn order. A lab with both leads at count 0 in the same tick (both last mons) is the next step.
