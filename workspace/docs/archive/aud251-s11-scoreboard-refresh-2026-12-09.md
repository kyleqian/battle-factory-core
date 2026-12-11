# aud251 S11 scoreboard refresh: sections of the 2026-12-09 daily run (archived)

Moved unchanged from `docs/aud251-s11-scoreboard-refresh.md` by cln34 (2026-12-11, Cleanup 2): mmt1, mmt2, mtr5, t2c1. dig5 (2026-12-09) stays with dig5b / dig5c.

## mmt1 (2026-12-09, ts lane, base `a48a45011`, engine src == `f9b62813a`'s): Memento against a stat-drop-blocking ability: STOPPED, a battle-rule difference (the engine prints the block message twice); no `src/` change

**Result: no rule landed.** The T2D 5544 d7 window (ON SE16 `FaintAttacker+0x7` +69, OFF +101) is not a timing rule. The engine emits a second `BattleScript_AbilityNoStatLoss` message that the ROM does not print, so every later row is late by one message hold. Removing it changes which prints appear (the kernel's message events and the census eventsDigest), which the brief reserves for the supervisor's explicit go.

**Source.** `BattleScript_EffectMemento` (data/battle_scripts_1.s:2204) calls `statbuffchange STAT_CHANGE_ALLOW_PTR` twice on the target, Atk (`:2218`) then SpAtk (`:2226`). In `ChangeStatBuffs` (src/battle_script_commands.c:6992-7005, Clear Body / White Smoke; the Mist branch `:6967-6977` is the same shape) the first call pushes and runs `BattleScript_AbilityNoStatLoss` and sets `gSpecialStatuses[target].statLowered = 1`; the second call finds `statLowered` set and jumps silently to the pointer. So the ROM prints once. `src/engine/battleScriptStatBuffs.ts:25-29` documents that `statLowered` is not modeled ("every move this registration drives calls ChangeStatBuffs at most once"), which is false for Memento: the engine's second call (`blockedMessage("BattleScript_AbilityNoStatLoss")`, `:270`, also Mist `:256`) prints again. Keen Eye / Hyper Cutter (`AbilityNoSpecificStatLoss`, `:7009-7030`) do not read or set `statLowered` (they print on every call; the Hyper Cutter lab shows no extra print because only the Atk call is blocked and SpAtk then really drops).

**Labs** (`mechanicLab`, `overrides.parties`, Lv50 Rattata with Memento x4 against a Splash x4 foe, generator `.integration/evidence/mmt1/mk.py`, labs `.integration/evidence/mmt1/labs/mmt1-*.json`, labCompare `--match-damage`, runs `lc0` / `lc1`; damage identical in all 16). Not committed (no rule to pin):

| lab | scene | prints ROM / ENG | SE16 ENG - ROM | mass |
|---|---|---|---:|---:|
| player Memento into Tentacool (Clear Body) | ON / OFF | 3 / 4 | +73 / +105 | 73 / 105 |
| player Memento into Torkoal (White Smoke) | ON / OFF | 3 / 4 | +72 / +104 | 72 / 104 |
| foe Memento into player Tentacool (Clear Body) | ON / OFF | 3 / 4 | +69 / +101 | 69 / 101 |
| unblocked control, Snorlax, player and foe | ON / OFF | 4 / 4 | exact (mass 4 / 2) | 4 / 2 |
| player Memento into Krabby (Hyper Cutter: Atk blocked, SpAtk drops) | ON / OFF | 4 / 4 | no extra print; ON -37..-44 on every row | 78 / 9 |

The foe-Memento labs reproduce T2D's +69 / +101 to the row. In every blocked lab the table shows `0.3 message` (the block print, ROM `AbilityNoStatLoss+0x6`) followed by `0.4 message` with no ROM print, then `0.5 faint`; OFF puts the second message's hold before `FaintAttacker`, ON after it.

**Second finding (ON only, timing, independent of the above):** the ON block print after Memento's animation is 40 rows early (ROM 281 vs engine 241 in the Clear Body lab; Hyper Cutter -40 as well; OFF -1), so after the duplicate print goes, ON still has about -40 on the block print and its successors. The control (no block) is exact, so the animation length is right; the missing 40 is the `pause B_WAIT_TIME_SHORT` before the print in ON. Not touched: a fix in isolation would be overwritten by the rule fix's shift.

**Other Memento windows.** One Factory set carries Memento (`battle_frontier_mons.h:3512`, Weezing: Memento / Sludge Bomb / Facade / Destiny Bond). Across the probed windows of the eleven corpora only T2D 5544 d7 contains `BattleScript_EffectMemento` (ROM logs under `.integration/evidence/t2d1/`); the per-seed rows of `final-f9b62813a` do not name moves, so unprobed windows could not be scanned.

**Proposed rule (needs the supervisor's go):** model `statLowered` for the stat-drop prevention branches (Mist and Clear Body / White Smoke only; Keen Eye / Hyper Cutter do not use it): a per-battler-per-move-action flag reset at `Cmd_attackcanceler`'s clear of `gSpecialStatuses`; the second `ALLOW_PTR` call jumps to the pointer without the push. Expected effect: Memento into a blocker prints once, which removes the +69..+105 and the OFF `0.4 message` hold; census eventsDigest will change for exactly the games that use Memento against a blocker (rare: one set). Then the ON -40 pause.

Verification: engine unchanged (`git diff f9b62813a -- src` empty); no census, score9, importer set or `test:gate` run (nothing to measure).

PAPERCUT: `labCompare.sh` / `b4mEngine.ts` read labs by name from `tools/battle-lab/` only, so scratch labs under `.integration/evidence/` need temporary symlinks there; ~3 minutes.

## mmt2 (2026-12-09, ts lane, base `ec213a286^` = `bd4f54cbe`, engine base `f9b62813a`): `SpecialStatus::statLowered` modelled; Memento / Tickle against Mist, Clear Body, White Smoke print the block once

**Landed (`ec213a286`, one rule, shared engine so both scenes get it).** `battleScriptStatBuffs.ts` sets `gSpecialStatuses[battler].statLowered` only in the Mist branch and the Clear Body / White Smoke branch of `ChangeStatBuffs`, only with `STAT_CHANGE_ALLOW_PTR`, and reads it in the same two branches (set: jump silently to BS_ptr; clear: push, print the block message, set it). Keen Eye / Hyper Cutter are unchanged. The bit is cleared by `clearRepresentedSpecialStatus` (`battleActionFinished.ts`), which runs where `SpecialStatusesClear` does in the source (`battle_main.c:3041`, `:3902`, `battle_util.c:663`: battle start and after every action, not per turn). `BattleScriptSpecialStatus.statLowered?: 0 | 1` (`battleScriptRulesContext.ts`).

**Tier-1** `tests/mmt2StatLowered.test.ts`: 8 tests (print count and jump per branch, second call silent, Keen Eye / Hyper Cutter unchanged, clear point after the action, no bit without ALLOW_PTR); 6 fail without the src change.

**Labs** (`mechanicLab`, `.integration/evidence/mmt2/labs/`, generator `mk.py`, `labCompare.sh --match-damage`, both scenes, damage identical in all 24; before = `f9b62813a`, after = `ec213a286`). OFF mass, ROM == engine on print count and rows (the remaining 1 is the unblocked control's own -1 offset); ON mass:

| lab | ON mass before -> after | OFF mass before -> after |
|---|---:|---:|
| player Memento into Clear Body (Tentacool) | 73 -> 33 | 105 -> 1 |
| player Memento into White Smoke (Torkoal) | 72 -> 33 | 104 -> 1 |
| foe Memento into a Clear Body player (= T2D 5544 d7) | 69 -> 33 | 101 -> 1 |
| player Memento into a Mist side (Mist staged with the real move) | 909 -> 909 (see Left) | 94 -> 1 |
| foe Memento into a Mist side | 909 -> 909 (see Left) | 90 -> 1 |
| Tickle into Clear Body | 36 -> 36 (ON-only gap, see Left; one message row fewer) | 0 -> 0 |
| clear-point control: Tail Whip x4 turns into Clear Body (one block print per action, `pw-cb`) | 0 -> 0 | 0 -> 0 |
| its unblocked control (Tail Whip into Snorlax, `pw-ctl`) | 0 -> 0 | 0 -> 0 |
| unblocked control (Snorlax) | 4 -> 4 | 2 -> 2 |
| Hyper Cutter (Memento: Atk blocked, SpAtk drops; unchanged) | 78 -> 78 | 9 -> 9 |

The table's `message` rows: before, every blocked Memento lab had a second `AbilityNoStatLoss` / `MistProtected` message the ROM did not print; after, ROM and engine print once. RNG draw counts identical (`state.rng.calls` asserted in the test; labs equal damage; census digests below).

**T2D 5544 d7:** the foe-Memento lab reproduces the window (ON +69, OFF +101) and goes to ON 33 / OFF 1. Real T2D at `f9b62813a` vs `ec213a286` (score9 `mmt2d-base` vs `mmt2`): ON 2,857 -> 2,699 (-158), OFF 1,119 -> 625 (-494); only seed 5544 moves (cry 135 -> 71 / 202 -> 4, battle-controller SE 205 -> 111 / 303 -> 7); exact / offset / missing / extra are identical in every cell.

**Census 0..199, both scenes** (`f9b62813a` vs `ec213a286`, `lsd194Census.sh` + `rst197CensusDelta.py --digest --sound`, jobs 2, `.integration/evidence/mmt2/census/`): eventsDigest and soundDigest identical on 200 / 200 seeds in ON and OFF, so **no changed seed to attribute** (no census seed meets Memento / Tickle / a multi-drop against Mist, Clear Body or White Smoke).

**score9** (`mmt2` both scenes on `ec213a286`, `--base final-f9b62813a`): **0 missing / 0 extra on all 21 corpora x 2 scenes; every cell d mass +0 / d exact +0** except T2D (the base had no T2D cell; measured above). Held-out T2H not scored.

**Tests:** importer set `--changed f9b62813a`: 210 files, 210 passed, 0 failed; `tests/randomRoundSoak*.test.ts` 9 files / 120 tests passed (no trajectory pin moved, none re-pinned); `npm run test:gate` 361 files / 2,851 tests passed; `npm run typecheck` clean.

**Left.**
- **ON block print after the Memento / Tickle animation is 40 / 41 rows early** (ROM: animation end + about 6 script instructions + `pause B_WAIT_TIME_SHORT` 32 rows before the print; engine starts the message at the animation end; Hyper Cutter shows the same -40 in ON, so it is not a blocker-rule effect). Not landed: Memento and Tickle differ by 1 row and the lead hook (`prePrintPause` chain, `battleResolutionPresentation.ts` ~10104) has no ROM-measured explanation for it yet. Labs `mmt2-pm-cb-on`, `-pm-ws-on`, `-fm-cb-on` (33 each) and `mmt2-pt-cb-on` (36) carry it.
- **Scene ON does not play Mist's own animation sounds** (ROM 18 SE rows, engine 4 in `mmt2-*-mist-on`, mass 909, identical before and after): a separate sound-adapter item for the `Mist` move, not part of this rule.
- The `pw` labs (Tail Whip x4) show ON `missing 3` (ROM sound rows the engine lacks, ROM 3 / ENG 0) before and after identically; mass 0, so it is an existing sound-adapter gap and not this rule. Tickle OFF is mass 0 in both states.

PAPERCUT: `labCompare.sh` still reads labs from `tools/battle-lab/` only; the 24 scratch labs needed temporary symlinks there (removed).
PAPERCUT: `score9.sh --wait` needs 8+ calls of about 500 s for a full run; a `--wait` with a timeout above its own 540 s cap would save the retyping.
PAPERCUT: a score9 `--base` that lacks a corpus prints `-` for that cell with no hint; score the base for that corpus with `--tree <commit> --corpora <key>`.

## mtr5 (2026-12-09, integration lane, base `a48a45011`, engine src == `f9b62813a` + mtr4 re-applied): the nine live ids join the body-lead / hit-tail tables

**Re-apply.** `git revert --no-edit f9b62813a` (b791bf825; the aud251 doc conflict kept both texts), then `edd82a979` (5948e8a67, fx1's re-pins). Engine src is then mtr4's.

**Registration (presentation only; no rule, damage, RNG or event-order change).** `src/engine/battleResolutionPresentation.ts`:
- `MTR5_SHAPE_A_MOVE_IDS` = Pound 1, Cut 15, Tackle 33, Poison Sting 40, Strength 70, Bone Club 125, Horn Attack 30, Jump Kick 26, spread into the `BODY_LEAD_RULE` shape-a list (lead = the kernel counter in front, gap 4, hit tail `6 - pre - post`, `liveMoveHitTailRows`). The same entry makes `previousActionBodyIsPlaceholder(33)` answer false, so `twoTurnSecondPrintLead` no longer adds the press lead after a live Tackle (the ttb1 +10 excess). The stale "placeholder body (Tackle / Growl, no adapter)" comment is rewritten: only Growl is still a placeholder.
- Poison Powder 77 joins the c-lead class: lead 10 (the presented `bodyLeadFrames` of the Metronome-called lab), `C_LEAD_WINDOW_ADJUST` `[77, 2]`, and the `[77, 3]` entry is removed from `SOUND_EXTRA_LAG_ROWS` (`moveAnimSounds.ts`). With `[77, 0]` the status SEs after the body were +3 and the status animation -2; with `[77, 2]` and no lag all 22 mvs1 / mtr4 Poison Powder SEs are exact. Caveat: the lead 10 is measured only on the Metronome-called lab; there is no direct Poison Powder ROM lab (`mtr4-*` and `mvs1-*` only), so direct use is unverified.
- `tests/helpers/iu120Rows.ts` (the test-side mirror, `iu120RowsMirror` / `iu120UniversalRows`) gains the same ids: eight in `SHAPE_A_RULE_IDS`, 77 in `C_LEAD_RULE_IDS` and `[77, cLead(10, 2)]` (6b6049804).

**The two divergences (ROM rows; the tests pass at ROM values, not by re-pinning to the engine):**

| lab | mtr4 (before) | mtr5 (after) |
|---|---|---|
| aud242p revenge-player (SE 152 / 193 / 123 / 141 at 195 / 270 / 287 / 297) | -8 on all four | 0 / 0 / 0 / 0 (8 of 8 SEs exact) |
| ttb1 (ROM print 1211, SE 13 1485, SE 201 1288) | SE 201 +8 / SE 13 +9 | SE 201 1286 (-2), SE 13 1484 (-1) at the default roll; labCompare seed 202 (same damage roll as the ROM): print 1211 = ROM, SE 13 1485 = ROM, SE 201 1287 (-1). The default-roll -2 / -1 is the damage-roll difference (-20 vs ROM -19), not timing |

**fkt1 residuals (ROM 939 / 907 / 1144 / 319; box 958 / 926 / 1163 / 336):**

| lab | mtr4 | mtr5 |
|---|---|---|
| kotoxic SE 16 | 899 (-8) | 907 = ROM, box 926 = ROM |
| kosand SE 16 | 1136 (-8) | 1144 = ROM, box 1163 = ROM |
| fnt2-hit SE 16 / box | 318 / 328 | 319 / 336 = ROM |
| kols SE 16 | 933 (-6) | 941 (+2 vs ROM 939), box 960 (+2) |

kols +2 is a pre-existing Leech Seed drain (hp change -> print row) offset that the placeholder Tackle's missing rows were hiding; it is not caused by the registration. The test pins 941 / 960 with this comment.

**Re-pins (each read from Received, with its ROM row):**
- `ont193SceneOnTails`, `trn178ActionTransition`, `trn181ActionTransitionOn` (Rest, synthetic route): anchors `{ anchorStartDelta: -1, anchorEndDelta: 7 }`, residual list `[0, 0, 0, 7]`. The foe Tackle is live (-14 -> -1 under mtr4, fx1) and now carries Tackle's shape-A hit tail (+8): -1 -> +7. Inferred attribution: the route's 15-row hit bar vs the ROM lab's 8 (a +7 residual); no direct ROM row for the synthetic route.
- `ttb1`: the Tackle case is renamed "after a live Tackle body (mtr5: shape-A hit tail, no press lead) the print sits within 2 rows of the ROM"; pins SE 201 1286, SE 13 1484 (ROM 1288 / 1485).
- `aud242p`: revenge-player deltas `[0, 0, 0, 0]`. `fkt1`: kols 941 / 960, kotoxic 907 / 926, kosand 1144 / 1163, fnt2 { se16: 319, print: 336 }.

**mvs1 direct sound labs** (`labCompare`, ROM vs engine, both orientations, 18 labs): pound, strength, cut, boneclub, hornattack, jumpkick and poisonpowder ROM == engine. tackle and poisonsting differ only by the hand-written lab stage's damage roll (not timing evidence; `--match-damage --max-seed` runs `md1` / `md2`). The recorded-fixture `mvs1CalledMoveSounds` passes 55 of 55. No-adapter control: apx210 / apx217 keep the fx1 repoint (Mimic 102, still without an adapter); the msp2 no-adapter body sounds (59865e22c) stay reverted.

**Census 0..199, both scenes, explicit commits** (`f9b62813a` vs `202e0d226`; `lsd194Census.sh` + `rst197CensusDelta.py --digest --sound`, `LSD194_CENSUS_JOBS=2`): ON and OFF eventsDigest + error identical 200 of 200, type-sequence changes 0, 0 changed battles, soundDigest changed 0 seeds (ON 63,866 commands, OFF 62,468). `git diff 202e0d226 -- src` stays empty for the later commit (test helper only), so the census covers the final engine.

**score9** (`score9.sh mtr5 both --tree <worktree>`, snapshot 202e0d226, `--base final-f9b62813a`): 0 missing / 0 extra, every cell +0 exact and +0 mass in the 21 based corpora x ON / OFF (22 corpora run). T2D (28 seeds) has no base cell (the base run predates it). T2H held out. No corpus reaches the new rows differently from the ROM, so no cell moved; evidence `.integration/evidence/score9/mtr5/`.

**Tests:** importer set of the 125 changed files (explicit file args) 1050 files in 42 batches, all pass (batch 27's `iu120RowsMirror` failed on the first pass, 3 tests, until the helper mirror was updated; re-run green). The 13 fx1 / ratchet files (apx210, apx217, aud242a, aud242p, fkt1, ont193, trn178, trn181, ttb1, factoryAnimationInventory, liveMtr4Adapters, shp116, animationBoundaryRatchet) 13 files / 111 tests pass. `npm run typecheck` clean. `npm run test:gate` (once, at the end): 361 files / 2851 tests pass.

PAPERCUT: `importers.sh --changed <rev>` run from a worktree lists `workspace/...` paths as "not on disk (deleted?)"; explicit file args from `git diff --relative` are the working form.
PAPERCUT: the importer set runs past the tool's 600 s limit and is auto-backgrounded; `--retry-failed` resumes cleanly.
PAPERCUT: `cd .integration/...` through the evidence symlink moves the shell into the main checkout, so `git log` there shows the main HEAD, not the worktree's.

## t2c1 (2026-12-09, side lane, worktree of `88fdaeee1`, engine src == `f9b62813a`'s): T2C, an eleventh fresh 28-seed tuning corpus; T2C totals; T2C ranked alone

**Engine:** frozen. `git rev-parse HEAD:workspace/src` == `f9b62813a:workspace/src` (tree `9748dc9757d0d7a020785da52f45abb348ab835e`), `git diff f9b62813a -- src` empty; no `src/` or `tests/` change. T2H stays held out (never drawn from, scored, ranked or probed). The other corpora were not re-ranked (their rows on `f9b62813a` equal `final-a2de8c112`, which t2d1 ranked).

**Draw:** `tools/integration/t2c1/` is `tools/integration/t2d1/` re-keyed (`random.Random(20261220)`, t2d1->t2c1, T2D1->T2C1, T2D_DIR->T2C_DIR, an9 default corpus t2c; `drawSeeds.py` also skips the 28 T2D seeds; `excluded-candidates.txt` 1,893 -> 1,953 seeds = t2d1's file plus t2d1's first 60 candidates; every seed of every corpus dir, rejected / spare included, was already in it; `chunk.sh` busy threshold 4 -> 5 other ROM / mGBA jobs per the step's rule). Excluded: every seed of every `corpora.tsv` corpus (T2D-T2H included), their excluded candidates and the Brain seeds. **28/28 aligned in both scenes, identical ON and OFF lists, no rejected seed** (the first 28 candidates in draw order were all kept; 3827 was the 28th). Seeds:

`255 397 1200 1471 1557 2033 2675 2775 2944 3710 3753 3827 3852 4058 4173 4752 4815 6340 7764 7958 8772 8884 8966 8977 9235 9880 9921 9955`

Registered ONE line in `tools/integration/score9/corpora.tsv`: `t2c	t2c1/corpus	seeds	fresh` (`tests/score9CorpusRegistry.test.ts` + `score9Snapshot.test.ts`: 8/8 pass). Draw commit `a3972d8eb9ac3741d8399982961b78c6f88c4c76`. Corpus: `.integration/evidence/t2c1/corpus`.

**Re-key check (t2d1 PAPERCUT):** `diff tools/integration/t2d1/rank2.py tools/integration/t2c1/rank2.py` is the docstring and `T2D1_CORPORA` -> `T2C1_CORPORA` only (plus the new `--hidden` mode below); every `LANDING` key is unchanged (no `t2d` key exists, the t2e / t2f / t2j / t2m / t2n / t2q keys are intact). The same diff over all other copied files shows only the re-key lines.

### T2C totals (score9 `t2c1-t2c`, both scenes, `--corpora t2c --tree <this worktree>`, snapshot id `e106d0db8b860015`, srcTree `9748dc9757d0d7a020785da52f45abb348ab835e` = `f9b62813a`'s src tree, snapshot commit `a3972d8eb`)

| scene | aligned | exact | offset | missing | extra | mass |
|---|---:|---:|---:|---:|---:|---:|
| ON | 28/28 | 4,920 | 1,412 | **9** | 0 | 6,319 |
| OFF | 28/28 | 1,061 | 192 | 0 | 0 | 673 |

ON by family (exact / offset / missing / mass): move-animation SE 4,058 / 1,021 / 9 / 3,907, battle-controller SE 611 / 282 / 0 / 1,648, cry 159 / 65 / 0 / 634, stat-change SE 86 / 41 / 0 / 126, bgm 6 / 3 / 0 / 4. OFF: battle-controller 762 / 131 / 0 / 476, cry 180 / 38 / 0 / 141, stat-change 107 / 20 / 0 / 39, bgm 6 / 3 / 0 / 17, move-animation 6 / 0 / 0 / 0. ON mass is high only because of one seed: 2675 alone is 1,977 (Doom Desire, below); 255 is 881, 3753 531, 3852 475. Evidence `.integration/evidence/score9/t2c1-t2c/totals.md`.

### Event parity: 9 missing ON rows, 0 extra, OFF 0 / 0 (acceptance gate NOT met in ON)

All nine are in ONE seed, T2C 2675, and are the same class as T2E's: Metronome called a move that has no live adapter, so the engine plays the move-animation commands but no SE. The move is **Doom Desire (353)**, one of the 56 no-adapter moves of the mtr2 list that neither mtr2 nor the nine mtr4 ids (`carry/mtr4-fx1`) cover. Doom Desire is delayed: the SEs of the use turn and of the hit two turns later are both missing.

| class | seed / decision | missing rows | what the ROM plays | engine |
|---|---|---:|---|---|
| no-adapter body behind Metronome (Doom Desire first use) | 2675 d9 (player Raichu used Metronome 118, called 353) | 1 | SE 189 pan -64 at rel 251 | `move-animation` command with no SE |
| delayed hit of the same Doom Desire | 2675 d11 (player Reflect; the hit lands at the turn end after a faint) | 8 | SE 196 x3 (rel 1137 / 1148 / 1159), SE 177 x5 (1186 .. 1218); chain `BattleScript_FutureAttackAnimate > BattleScript_FutureHitAnimDoomDesire > BattleScript_DoFutureAttackHit` | hit animation with no Doom Desire hit animation SE; the whole decision is -237 at SE13 `DoFutureAttackHit+0x0`, mass 1,425 (own 711 + tail 714) |

So the fix is a live Doom Desire adapter covering BOTH the use animation and the delayed `FutureHitAnimDoomDesire` hit (the d11 half carries about 1,425 mass; d9 about 528). Nothing else is missing or extra in ON; OFF has no gap. The d9 window is excluded from the leads as `metronome` (528), the d11 window is not (its prev command is `gen:102`, the engine has no move id for the called move) and shows as the first row below; it is a parity item, not a timing lead.

### Ranked leads (T2C alone, `final` engine `f9b62813a`)

**Method:** `an9.sh t2c1-t2c t2c` (score9 run dir, about 4 min), `rank2.py --dump` (`T2C1_CORPORA=t2c`), 56 ROM probes (40 ON + 16 OFF kept decisions) plus the hidden-window decisions (66 queue lines in two queues, `nice -n 10`, paused while more than 5 other ROM jobs ran), `firstrows2.py`, `leads.py --by-cause`. Excluded as landed or recipe shapes: ON metronome 538, t2k27 519; OFF t2k27 219. Kept ON 4,540 in 40 decisions (unprobed 0), OFF 299 in 16 (unprobed 0). Evidence `.integration/evidence/t2c1/{big3-t2c,bigwin-t2c,dump-*,hidden-*,firstrows-*,leads-*}.txt`, probes `an-t2c/p/{on,off}/`, logs `probe{1,2}.log`. Recurrence: "t2d1 n/11" is the count of t2d1's ranked table, "-> n+1/12" adds T2C.

**Scene ON (kept 4,540); row 0 is the parity item above**

| # | mass | first changed ROM row | T2C decisions (seed dN, step) | in t2d1's ranked tables? | recurs |
|---:|---:|---|---|---|---|
| 0 | 1,425 | SE13 rom1294 `BattleScript_DoFutureAttackHit+0x0`, -237 | 2675 d11 | NEW; Doom Desire delayed hit, missing-adapter class (above) | 1/12 |
| 1 | 684 | SE141 rom665 / rom922 `HitFromAtkAnimation+0x1`, Dig | 255 d20 (640 = own 26 + carried tail 614, -26), 255 d12 (44, -3) | yes, "Dig head 143" in t2d1's next-in-line (T2D 8085 d8 +13); the first-charge form `BattleScriptFirstChargingTurn+0x6` (T2C 3753 d22, SE175 rom143, +10, 90) is t2d1's "T2D 7048 d13 first charge SE175" at the opposite sign | Dig family: recurs (count not stated in t2d1) |
| 2 | 507 | SE127 rom506 `RainContinuesOrEndsEnd+0x0` -3, then the Dive release -25 (SE178) | 397 d19 (rain tick, then the player's Dive 291 twice); 397 d7 (15, Dive +4) | no (no rain tick or Dive entry); Dive is the Fly / Dig two-turn family (t2d1 "Fly head 168") | 1/12 |
| 3 | 450 | SE153 rom509 `HitFromAtkAnimation+0x1`, foe Blizzard (59), +30 | 3852 d10 (15 rows, prev `ctl-hit:13@move-animation`) | no | 1/12 |
| 4 | 220 | SE152 `BattleScript_ItemHealHP_Ret+0x7` | 9955 d0 (195, -39), 3753 d19 (25, -3) | yes, t2d1 ON #3 (403, 6/11) | 6/11 -> 7/12 |
| 5 | 177 | SE155 / SE165 / SE150 `BattleScript_WrapTurnDmg+0x7` | 8 decisions, steps -15..-4: 9880 d12 / d10 / d11, 2775 d2, 8772 d2 / d0, 9921 d55 / d39 | yes, "WrapTurnDmg 130" in t2d1's next-in-line | recurs (count not stated) |
| 6 | 149 | SE201 `HitFromAtkAnimation+0x1`, Solar Beam release | 4173 d1 (94, -6), 9955 d3 (48, -5), 1200 d5 (7, -4) | yes, t2d1 ON #7 (210, 3/11) | 3/11 -> 4/12 |
| 7 | 143 | SE202 rom556 `HitFromAtkAnimation+0x1`, Petal Dance after Fly (`EffectRampage2`) | 1471 d1 (-9) | yes, t2d1 ON #10 (189, 3/11) | 3/11 -> 4/12 |
| 8 | 114 | SE242 rom831 `BattleScript_DamagingWeatherContinues+0x12`, +3 | 255 d16 (also a -6 Dig head) | yes, "DamagingWeatherContinues 118" in t2d1's next-in-line | recurs (count not stated) |
| 9 | 104 | SE176 rom385 `BattleScript_MoveEffectConfusion+0x7`, -4 | 8977 d3 (Water Pulse confusion secondary, plus Minimize -3) | partly: t2d1 has the Water Pulse head (126) and the confusion head `MoveUsedIsConfused+0xc` (ON #4), not this label | new label (same SE176 family) |
| 10 | 102 | SE140 `BattleScript_WishComesTrue+0xd`, -18 / -18 / +13 | 8977 d40 / d44 / d20 | no (t2d1 had only the OFF Wish -50, landed by pzw1) | 1/12 |

Next in line, ON: `MoveUsedIsAsleep+0x8` 91 (3753 d55 +6 ICY WIND, d56 / d57 -3 Mirror Coat; **t2d1 ON #1's label, 5/11 -> 6/12**); `BattleScriptFirstChargingTurn+0x6` 90 (3753 d22, +10); `DamagingWeatherLoop+0x35` 84 (255 d10 +5, the same decision as the hidden -16 below); `DoSwitchOut` 55 (2033 d6, +5, Pursuit); Wrap tick SE155 49 and StatUpAttackAnim 34 (8977 d7 / d11 -3, t2d1 next-in-line 176).

**Scene OFF (kept 299; only 9 leads exist)**

| # | mass | first changed ROM row | T2C decisions | in t2d1's ranked tables? | recurs |
|---:|---:|---|---|---|---|
| 1 | 121 | SE12 `HitFromAtkAnimation+0x1` behind `Pausex20` | 397 d19 (112, -28), 1471 d1 (9, -9) | yes, t2d1 OFF #4 (SE12 head, 125, 6/11) | 6/11 -> 7/12 |
| 2 | 93 | SE13 `HitFromAtkAnimation+0x1` behind `Pausex20` | 255 d20 (50, -25), 255 d12 / d16 (20 each, -10), 1200 d5 (+3) | yes, t2d1 OFF #1 (SE13 generic head, 252, 9/11) | 9/11 -> 10/12 |
| 3 | 31 | SE14 `HitFromAtkAnimation+0x1` behind `Pausex20` | 9955 d3 (16, -4), 2775 d5 (15, +3) | label as t2d1 OFF #2 (SE14 head, 222, 5/11); its Flatter / Own Tempo shape was NOT checked here (the OFF engine commands carry no move ids) | 5/11 -> 6/12 by label only |
| 4 | 22 | SE239 `BattleScript_StatUpPrintString+0x0`, -9 / -7 / -3 / -3 | 8977 d3 / d10 / d7 / d11 | yes, t2d1 OFF #7 (49, 3/11) | 3/11 -> 4/12 |
| 5 | 12 | SE14 `DoHitAllWithUndergroundBonus+0xc`, +4 | 4752 d9 (Earthquake) | no | 1/12 |
| 6 | 12 | SE90 `BattleScript_DoTurnDmg+0xd`, -12 behind `Pausex20` | 9921 d56 | yes, t2d1 OFF #10 (36, 5/11) | 5/11 -> 6/12 |
| 7 | 4 | SE13 `DoSelfConfusionDmg+0x7`, -4 | 1200 d14 | yes, t2d1 OFF #5 (118, 3/11) | 3/11 -> 4/12 |
| 8 | 4 | SE13 `HitFromAtkAnimation+0x1`, +4 | 3753 d55 | as #2 | |

OFF has no ranked lead above 121; the whole kept pool is 299. The OFF leads are all t2d1's heads / StatUp leads recurring in small amounts, except the Earthquake `DoHitAllWithUndergroundBonus` row.

### The faint-chain / class exclusion hides what (the t2k27 PAPERCUT, `rank2.py --hidden`)

`rank2.py` now takes `--hidden [N]` (the biggest windows the `t2k27` class swallows: faint chains, CHARM `gen:148`, Sing, Double Team, Ice Ball / Rollout, bgm). The five biggest per scene in T2C, with the FIRST changed ROM row of the decision (ROM label from the newest probe; window step, mass own + tail):

| scene | mass | window (corpus seed dN, cause, step) | first changed ROM row of the decision |
|---|---:|---|---|
| ON | 78 | 255 d10 `gen:148` -16 | the decision's first row is SE90 `DamagingWeatherLoop+0x35` +5 (kept lead above); the -16 is SE148 rom1057 `BattleScript_DoTurnDmg+0x0` (poison / burn turn damage message, `gen:148`) |
| ON | 75 | 2033 d6 `ctl-chain:15@switch-out` +5 | SE15 rom681 `BattleScript_DoSwitchOut+0x9` +5 (a Pursuit switch-out, chain `ActionSwitch > PursuitSwitchDmgLoop > DoSwitchOut`) |
| ON | 66 | 8884 d3 `gen:148` -11 | SE148 rom1379 `BattleScript_DoTurnDmg+0x0` -11 (poison turn damage after Stun Spore) |
| ON | 63 + 54 | 3710 d0 `MEGA_KICK` -10 and `ctl-chain:114@party-summary` -9 | SE119 rom962 `BattleScript_MoveEffectParalysis+0x2` -9 (Mega Kick faints the target, then its paralysis secondary effect still runs: `FaintTarget > MoveEnd > ApplySecondaryEffect > MoveEffectParalysis`) |
| ON (6th) | 50 | 3710 d1 `OVERHEAT` -9 | SE5 rom693 `BattleScript_FaintTarget+0xc` -16 |
| OFF | 54 | 3710 d0 party-summary -18 | SE5 rom693 `MoveEffectParalysis+0x7` -17 (the same Mega Kick / paralysis-after-faint window as ON) |
| OFF | 51 | 8966 d6 party-summary -16 | SE5 rom592 `BattleScript_FaintTarget+0xc` -16 behind `Pausex20` |
| OFF | 35 | 9880 d12 `cry:@faint` -10 | SE16 rom642 `BattleScript_FaintAttacker+0x7` -10 (Wrap turn damage faints the attacker) |
| OFF | 20 | 255 d10 `cry:@faint` -8 | SE16 rom871 `BattleScript_FaintAttacker+0x7` -8 (status turn damage faint) |
| OFF | 20 | 2033 d6 switch-out +5 | SE15 rom551 `DoSwitchOut+0x9` +5 (Pursuit) |

No hidden window is large this time (hidden ON total 519, OFF 219, biggest 78 / 54), unlike T2D's Memento self-faint (530 ON / 610 OFF); nothing here needs a lead of its own. New shapes worth a lab: a faint followed by `MoveEffectParalysis` after Mega Kick (ON -9, OFF -17, one seed), and the Pursuit switch-out `DoSwitchOut+0x9` +5 (both scenes).

### Which t2d1 leads recur in T2C

Recur: the asleep head (ON #1, now 6/12), `ItemHealHP_Ret` (ON #3, 7/12), Solar Beam release (ON #7, 4/12), Petal Dance head (ON #10, 4/12), the Dig / Wrap / weather ticks of t2d1's next-in-line; OFF generic SE12 / SE13 / SE14 heads (OFF #4 7/12, #1 10/12, #2 by label), `StatUpPrintString` (OFF #7), `DoTurnDmg` (OFF #10), `DoSelfConfusionDmg` (OFF #5). Not in T2C: t2d1 ON #2 (Struggle after PP), #4 (confusion head after a multi-turn move), #5 (Mud Slap / Own Tempo), #6 (Leech Seed), #8 / #9, the OFF `NoMovesLeft`, `StatUp+0x7` rcp11b and Mud Slap leads. New in T2C: Doom Desire (parity), Dive + rain tick, Blizzard head (+30), `WishComesTrue` (ON), Earthquake `DoHitAllWithUndergroundBonus` (OFF).

### Verification

`git diff f9b62813a -- src` empty and `HEAD:workspace/src` tree id equal to `f9b62813a`'s; `tests/score9CorpusRegistry.test.ts` + `tests/score9Snapshot.test.ts` pass (8/8). No `test:gate`, build, census or full `npm test`. The `.integration` symlink into the main checkout was removed before finishing. Tools commit: see `git log` ("t2c1").

PAPERCUT: `chunk.sh` / `pq.sh` foreground calls need `timeout 600000` AND a CUT of about 250-420 s: a 400 s CUT plus a run-out seed exceeded the 10-minute limit twice and left a stale `lock-SEED-SCENE` dir (and a lost seed); `chunkwait.sh` / `pqboth.sh` in `tools/integration/t2c1/` wrap the busy-retry and the two queues.
PAPERCUT: building `excluded-candidates.txt` with a recursive `glob('**')` over the main checkout's `.integration/evidence` runs for many minutes (the harness backgrounds it); glob only `*/corpus/*` and `*/*.seeds`.
PAPERCUT: `score9.sh` reports missing rows only as `missing se:ID` counts; mapping them to a decision and a move needed `soundScoreboard.score_run` by hand plus the engine `cmds` (~15 min). A `--missing` listing (seed, segment, SE id, pan) in the scoreboard text would do it.
PAPERCUT: the OFF engine `cmds` carry no move ids (`move-animation` with `moveId` is ON-only), so an OFF lead cannot be tied to a move without the ROM probe.
PAPERCUT: `firstrows2.py` (carried) hardcodes the main checkout's evidence path; the hidden-window check needed a `hid/` directory with a symlinked `an-t2c` to reuse it.
