# dre1 (LANDED by rec1, `3de3793e2`, ported by hand onto wsh4): Dream Eater heal-bar lead (measurement only, engine frozen)

Item: docs/aud251-s11-scoreboard-refresh.md "t2v1" Next 2. The Dream Eater (move 138) second message ("... dream was eaten!", `STRINGID_PKMNDREAMEATEN`) after the drain hp bar is +22 rows late in Scene ON (T2V s2746 d9 / d23); T2W s2440 has the same move at -3.
No src/ or tests/ change is committed. The edit below is a ready recipe (`tools/integration/dre1/recipe.patch`, apply from the repo root with `git apply workspace/tools/integration/dre1/recipe.patch`).

## ROM rows
`BattleScript_DreamEaterWorked` (vendor pokeemerald data/battle_scripts_1.s:434), offsets measured by `tools/integration/dre1/deRows.py`: +0x15 target hp bar, +0x18 crit message wait, +0x1c result message, +0x2b the attacker's heal `healthbarupdate`/`datahpupdate`, +0x3b the `STRINGID_PKMNDREAMEATEN` print.

## Source-named term
The heal `datahpupdate` of `DreamEaterWorked` is not the shared drain pc (`DRAIN_PC`), so `applyHpHitTails` gave it no drain lead. When the user is at full HP (from == to) and an effectiveness message precedes the bar (no `afterHp`) the bar never got a `printHold` and kept the 28-row `HP_TIMING` floor: +22 rows on the following print. The result-message hold before the heal bar was also 4 rows short.
Recipe: `DREAM_EATER_HEAL_PC` = the first `B_SCR_OP_DATAHPUPDATE` after `datahpupdatePcAfter("BattleScript_DreamEaterWorked")`, treated as a drain bar with `HP_DREAM_EATER_LEAD_ROWS = 4` (drain uses 6).

## Labs (tools/integration/dre1/genLabs.py -> tools/battle-lab/dre1-*.json)
Snorlax L50 user [Spore, DE x3] (Substitute: [Substitute, Spore, DE, DE]), targets Rattata / Koffing / Abra, L50 survive / L12 faint, foe Splash (f) vs Tackle (d), both scenes, `--match-damage`. Foe-attacker (o) labs diverge ROM vs engine (AI choices) and the psfk / prfl labs have crit/damage mismatches: not used as evidence. Substitute on the attacker adds no extra term.

ENG - ROM first-glyph row at +0x3b, base -> edit:

| lab | ON | OFF |
|---|---|---|
| psdl / prdl (damaged, sleeping target) | -5 -> -1 | -4 -> 0 |
| pnfl / psfl (full-HP user) | +16 -> -3 | +17 -> -2 |
| psfl-sub | -9 -> -5 | -4 -> 0 |
| pndl | unchanged | unchanged |

PRINTS mass: psdl ON 54 -> 50, OFF 7 -> 3; pnfl ON 315 -> 289, OFF 37 -> 7; psfl ON 319 -> 293, OFF 40 -> 10.
The residual -2 / -3 on the full-HP labs is the upstream crit-message gap (engine 2 rows short), a separate small term. SE mass on the `f` labs (about 1,118) is Splash's missing body adapter, not this.

## Corpora (rescoreAll via t2v1/score.sh, base -> edit, Scene ON)
| corpus | exact | offset | mass |
|---|---|---|---|
| T2 | 4635 -> 4635 | 1242 -> 1242 | 1827 -> 1827 |
| T2X | 1980 | 711 | 1397 (unchanged) |
| T2Y | 2057 | 517 | 904 (unchanged) |
| T2Z | 2322 | 696 | 1467 (unchanged) |
| T2W | 2920 -> 2929 | 1272 -> 1263 | 2594 -> 2423 (-171; move-animation SE 2160 -> 1989) |
| T2W OFF | 511 | 118 | 220 (unchanged) |
| T2V (one final check) | 1861 -> 1860 | 943 -> 944 | 4871 -> 4286 (-585: SE 3769 -> 3241, cry 271 -> 252, battle-controller SE 753 -> 715) |

T2V exact -1 / offset +1 is one move-animation SE moving 1 row off exact; mass is -585 overall. Evidence: `.integration/evidence/dre1/{base,edit}/` (git-ignored).

## Census 0..199 (lsd194Census.sh WORKTREE vs HEAD, rst197CensusDelta.py --digest)
- ON: eventsDigest + error identical 200/200, type-sequence changes 0, 5 battles with changed commands (hold rows only).
- OFF: eventsDigest + error identical 200/200, type-sequence changes 0, 5 battles with changed commands.

## Tests the edit would move
Targeted vitest (8 + 5 files, 118 tests: battleResolutionPresentation, aud242gMoveAnimSounds, battleScriptNegativedamageOpcode, spriteOrderDreamEaterGeometry, presentationStringIssue72Batch5, elevatedRendererPostBody, bbk1AsleepPrintHead, battleResolutionStatsWontIncreaseInsurance, lsd194PrintFloorAndDrain, lsd198LeechSeedDrainAnimation, swi1PainSplitHpTail, ldl1SeedDrainAfterItemHeal, sep1HitSeedDrainGate) all pass with the edit applied: no pinned test moves among them. The full `npm test` was not run (step rule); a Dream Eater hp-hold pin in a corpus-ratchet test not listed here would only show in the full suite.

## Next
Apply the recipe, add a lab-keyed pin on dre1-psfl / dre1-psdl, then close the crit-message 2-row gap and re-measure T2W s2440 (-3 after Dream Eater was not re-measured per seed here).
