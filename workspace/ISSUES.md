# Issues — standing backlog

Open bugs and debts only, numbered (numbers are never reused). When you fix one, **delete the entry** in the same docs
commit that records the fix in `PROGRESS.md` — git keeps the forensic history. Per entry: symptom, what is confirmed from
the reference / oracle, and any leads.

Pre-cleanup history (closed addenda, #72, #121 and the long dated narratives of #39 / #55 / #71 / #73) is in
`docs/archive/ISSUES-pre-cln238.md`. The settled exceptions #5, #18, #38, #56, #61, #87 and #97 are **not work**: they are
recorded in `ROADMAP.md` "Settled exceptions" (accepted ceilings; do not reopen without a user decision).

**Current scope, user-approved 2026-10-13:** the remaining Factory animation, presentation and battle-engine accuracy
defects are all authorized in the finish-up mission (`docs/factory-finish-scope.md`). #141 / #140 / #139 may change
gameplay / RNG when proved against source; use main-lane ownership and gameplay gates. Historical presentation-only
exclusions are superseded. Unrelated expansions stay parked.

## #254 — The locked strike turn after a charge move starts its text off the ROM's (txp4, 2026-12-22; a timing residual)

- **Symptom (text-row replay, `.integration/evidence/txp4/`, round-replay doc "txp4"):** the first page of the second (strike) turn after a
  two-turn move is 1 row off in Scene OFF (ROM later after Solar Beam 2180120 / 2180262, Bounce 2180242, Fly 2180233; engine later after
  Razor Wind 2180135) and 4-8 rows EARLY on the engine in Scene ON (Solar Beam 2180120, Bounce 2180242, Fly 2180233); the offset holds for the rest of
  the turn. No source proof of the cause yet. Not driven: foe-user charge turns (seeds 2180131 / 2180147 / 2180151 / 2180155 have the moves).
- **txp5 (2026-12-22, killed at its cap, NOT merged; branch `wip/txp5-unmerged`, evidence `.integration/evidence/txp5/`):** lead: a semi-invulnerable
  charge turn runs `setsemiinvulnerablebit` between the charge print's `return` and `goto BattleScript_MoveEnd` (Solar Beam / Razor Wind go straight to the
  `goto`), so its tail to `BattleTurnPassed` may be 11 rows, not 10 (+1 row on the strike turn). But a general rule broke the Dig lab
  `dig1-player-bell-off`, Dive 2180117 and `chg4-dig-lightscreen-on` (ON), and the worker narrowed it to Fly / Bounce, Scene OFF: case fitting, rejected.
  The Scene ON 4-8 rows are not explained by it.
- **txp5b (Opus, 2026-12-22):** part of the Scene ON offset was the replay's page stamp (fixed: the page is the first glyph, `a04b589282`). The rest: the foe's
  first print of the strike turn; ROM 95 rows from the charge print's printer-done to its glyph in all three rounds. A rule with the foe script head's rows
  (branch `wip/txp5b-engine-rule`) fixed Bounce / Fly but moved held-out T2H ON +15 (a Razor Wind charge, seed 8090) and T2V ON +8: not folded. Also open:
  the charge box enters 8 / 5 rows before the ROM's `printstring` (chg4 / chg5's rule), Solar Beam's print 5 rows early (6 of the box's 8 commands run
  after the charge animation on the ROM).

## #253 — Swap SUMMARY move position switch: four pixel residuals after rpa23b (2026-12-22; presentation residuals)

- **State is ROM-proven** (rpa23: the reordered moves / PP persist into later battles) and the switch is drawn (rpa23b: SWITCH prompt, blue / red
  selectors, staged row swap); capture b (mon 0, a B exit and a two-apart swap) is 0 px over ROM frames 85-175.
- **Open, capture a** (seed 3026001 power-v1 / weakest OFF, keys `DOWN,RIGHT,RIGHT,A+2,A+2,DOWN+2,A+2,B+2,UP`; `.integration/evidence/rpa23b/a/compare.txt`):
  frame 110 238 px at x120-155 y100-109 before the switch starts (cause unknown); 120 45 px (a partial PP-copy row); 125-127 2,931 / 1,962 / 943 px in
  the left pane (the select-close slide: likely #251's class); 144-145 1,946 / 576 px (a mon change on a Moves page: the ROM shows the incoming mon's
  moves a frame or two before the engine). Unmeasured: a swap three rows apart, the contest page's switch timings, the main selector's blink clock on exit.
- **Read loss of the second selector (rpa24, 2026-12-22):** a DOWN inside the position switch takes the next key 2 advances later on the ROM (3 on 3026003),
  the engine 1: `ChangeSelectedMove` runs `PrintMoveDetails` for the second cursor too, so `summaryMoveStepReadLoss` should apply there. **Applied on `carry/rpa25`** (merge next run): ROM 4 views 0 -> 1 / 4, sweep 0 -> 8 / 20; the rest is the swap SUMMARY's phase-dependent width band (the first selector shows it too: ROM 2 on 6 of 10 steps at 250-279 px where rpa18's rule says 3), not second-selector specific.
- **Pixels on `carry/rpa26`:** frames 125-127 -> 0 (the close slide under a mon change, also #251's mon-change case) and 144-145 -> 0 / 96 (a fitted late partial copy); still open: frame 110 (CANCEL printed one frame earlier on the ROM), 120 (a PP row), capture a frame 82 (904 px, a page change), a page change started mid slide (#251).

## #251 — SUMMARY: a page / mon change or exit started mid move-select close slide does not draw the rest of the slide (rpa14b, 2026-12-21; a presentation residual)

- **Symptom:** since rpa14b the move-select close takes input at once (ROM `CloseMoveSelectMode`, `pokemon_summary_screen.c:2021`), so a key can start a
  page change while the panel slide still runs. The engine draws the slide (`moveCloseSlide`) only in the plain Moves-page render: `summary-battle-move-close-right-n3`
  38 / 39 (frame 213, 774 px), `-n2` 29 / 38. Before rpa14b the input itself was 2 frames late. A first pixel fix made frame 213 worse (reverted).
- **Lead:** draw the running slide under the page-change / mon-change / exit-fade renders (the ROM's slide is its own task beside them). Evidence `.integration/evidence/rpa14b/`.

## #248 — After a turn the ROM blocks input and the bounce while the foe AI scores its move (aic1, 2026-12-20; a timing residual with a lead)

- **Symptom:** at challengeNum >= 2 the next action menu is drawn but the ROM reads no key and runs no AnimateSprites for the length of the AI pass
  (`BattleAI_DoAIProcessing` in one main-loop pass): 557 ROM turns, OFF mean 2.55 / median 2 / max 16 frames, ON 2.33 / 1 / 15; >= 1 frame on ~88 % of turns
  (AI mask 7: 4.5 mean), 0 at challengeNum < 2. The engine blocks 0, so a key pressed in that window is taken a few frames early and the bounce keeps moving.
- **Lead (not taken, below the 90 % bar set for aic1):** `B = floor((K + predicted AI cycles) / 280896)` from a board-only predictor (foe moves, PP)
  hits 62.7 % exact / 89.3 % within 1 frame on held-out turns (the current 0 hits ~10 %); per-command cycles depend on the stats divided, so command
  counts alone do worse. A D4 faithful-timing rule with that predictor would be a large step closer; `docs/aic1-ai-pass-input-block.md` (cycle table,
  `aiPassModel.py`). Compare class `rom-ai-pass-input-block` covers the menu actions meanwhile. Turn 1 keeps #87.

## #247 — Rented-ball display on the rental screen: the remainder after bal1 (rpa8b / bal1, 2026-12-20; a timing residual)

- **Fixed by bal1 (`docs/bal1-rented-ball-display.md`):** on round >= 2 drafts the screen shows the post-advance struct tile on light passes, the previous
  one on heavy passes (mon pic opening / open, 3 rents confirmed), a successful-roll cycle one tick later, and the first rent grey for 2 advances.
  Ball pairs differing on pixels over 8 ROM views 318 -> 62; `rent-3picks` 157 -> 160 / 190, `rent-slot1` 125 -> 126 / 139.
- **Open:** (1) the rule is gated on `DraftScreenState.chainedDraft`: the round-1 oracle traces sit one light-phase frame differently from the round >= 2
  ROM views and the cause is unproven (applying the rule to round 1 drops `rent-3picks` to 138); (2) 2179453 slot 0 (21 pairs): a ROM CPU slip leaves
  the engine's ball one advance ahead (logic timing, not moved: it would move draws). The other remaining pairs are other drawings over the ball box
  (reveal flash, chosen-mon pic) with equal tiles. Compare classes narrowed: `ball-display-lag` trail <= 1, the refuse class's ball window trail / lead 2.

## #244 — Opponent / rental personalities, the Factory Head's party and the transition follow CPU time on the ROM (rpa3d / rpa3e, 2026-12-19)

- **Symptom:** for the same presses, the site's opponent personalities (ability slot of two-ability species, gender, shininess), the Factory Head's
  sets / personalities, the battle transition and the draft rentals' personalities differ from the cartridge's whenever the player's timing differs
  from the engine's fixed schedule. The distribution is unchanged; the battle's own RNG already follows the live value (rpa3d) and the next trainer too (rpa3).
- **Confirmed:** the ROM builds the three Pokemon in one long main-loop pass while the VBlank interrupt draws `Random()`; which candidate each VBlank
  draw lands between depends on the sound mixer's per-frame load and the start phase (`docs/rpa3d-live-rng.md` "rpa3e": 72 distinct ROM gaps cycle-traced;
  the best model the engine could carry hits 23 / 72, the current fixed schedule 0 / 72).
- **Not fixable without emulating the CPU and the sound mixer** (not a D4 timing model). Do not reopen without a new mechanism. Item 5 (draft rentals) was not cycle-traced.
- **Same class on the list screens (fcs15, 2026-12-20):** the cursor-landing lag frame (rpa1 / rpa4b: name + category print >= 79 px loses the next ReadKeys)
  is not a pure width rule in the 72-84 px band: on the ROM HYPNO + HYPNOSIS (78 px) lags on every landing of the player's swap list, ELECTRODE (78 px) does
  not; the engine prices 78 px as no lag. A long held cursor (fcs15 ws-29308-on-s21) drifted one step and the A picked another slot: a different party
  (1 of 10 whole games; 4 more holds differed by one landing without changing a pick). `factoryDraftScreen.ts` already documents the band as CPU / mixer
  dependent. A per-species ROM table for the band would need the same cycle tracing as rpa3e.

## #226 — Staged labs at the ROM's own rng start: a 2-3 row engine timing residual in locked-release / Perish / Sun-tick prints (lab1b, 2026-12-18)

- **Symptom:** after lab1 the staged labs start at the ROM's rng and run the ROM's AI mask. With no draw difference left (AI draws, hp changes and
  hit rolls equal the ROM's: rls1 -22/-32/-27, prs1-b-pf, fpr1 sunny-miss), `tests/rls1LockedReleaseFoeAiChoice.test.ts` (command 536 vs ROM 539,
  SE 201 at 618 vs 620, SE 13 at 815 vs 817, OFF 573 vs 575), `tests/prs1DoublePerishFaint.test.ts` (second faint print 12432 vs ROM 12434) and
  `tests/fpr1MissAfterSunTickLead.test.ts` (first glyph 2307 vs ROM 2305, +3 at the tick print) are 2-3 rows off. The old exact pins held only at seeds
  whose damage rolls differed from the ROM's (rls1 psychic-on: ROM damage 22, old seed 25 = a 3-row longer hp bar), so they were coincidence, not proof.
- **Confirmed:** the lab1b first differing draw was a staging artifact (fixed in `labBackedStage`, see docs/ais4-sleep-talk-ai-padded-labs.md "lab1b").
  The residual is timing only; the tests now assert ROM-relative bands (never changing the ROM values 547/620/817/575, 12180/12752, 2305/2369).
- **Lead:** `AI_CHOICE_LOCKED_TURN_ROWS_OFFSET` (battleResolutionPresentation.ts, `lockedHandoffFoeAiChoiceDelta`) looks about 2-3 rows long for the rls1 locked
  turns (rls1-chg-p1g3/p2g2/p3g1 and sth1-psb-psychic rows after turn 1 are 1-5 rows early at the ROM start). Changing it needs source proof, a census
  (parent vs change, both scenes) and ROM labs both directions; not done in lab1b.

## #225 — Frontier battle transitions: open remainder (Kyle, 2026-11-19: low priority)

All twelve transitions are drawn from source and ROM-checked in both scenes (`docs/trn225-frontier-transitions.md`, trn226 for LOGO_WIGGLE and
LOGO_WAVE); the Noland room recordings that drew one are compared to the battle intro. Open:
- The ordinary trainer's room: tri1 (`docs/tri1-transition-intro-handoff.md`, the Mac's frame catcher) measured it and gave it a per-kind clock
  from the BGM and per-kind handoffs (ROM VS -> ball tray in 30 / 30 battles); since the merge LOGO_WAVE starts there at trn226's te 32 too.
  Open: LOGO_WIGGLE hands off at the ordinary room's measured 160 frames after the BGM, one frame before trn226's Noland-room value; the
  battle RNG at the first turn does not follow the transition's frames (the engine seeds it from the facility's plan); the engine's
  battle-1 draw for the canonical inputs differs from the canonical recording's (tri1 Open).
- SQUARES_SCROLL's direction depends on the BGM lag after the draw (0 or 1 frame), unknown to the engine; production assumes 0.

## #223 — Battle messages ending in `\p` / `\l`: open remainder (2026-11-19; btn2 2026-11-20)

Landed by btn1 + btn2 (`docs/subp1m-battle-text-pause.md` sections 6 / 7): every template-derived `\p` / `\l` / `PAUSE_UNTIL_PRESS` gate waits for a new A or B in both scenes; the Substitute fade lead (11 rows) and box, the release-to-moveendall rows, the frozen cursor, the accept edge (ROM: print + glyph count) and the Static scroll (5 rows) / Trick clear (0 rows) are ROM-measured. Open:
- The `\l` scroll of the ability-blocking strings (`PROMPT_SCROLL_ROWS = 5`, measured on Static only) has no ROM window; the intermediate scroll images (rows P+1..P+5) are not compared (no Static / Trick compare stage).
- The release rows apply only to a gated print directly before the turn-end (a mid-turn FADED follow-up is unmeasured); the roar lab's menu is 1 row before the ROM's (521 vs 522; the catcher runs say 6 or 7, `docs/subp1m-battle-text-pause.md` section 8).
- For the website: these messages now need the player's A / B (`docs/library-package.md`, "Battle messages that wait for A or B").

## #221 — Lobby RNG cursor: harness / unmeasured routes (lbw1 / lbw2 / lbw3, 2026-11-15)

- E1-E3 (battle-exit VBlank hold, Pokerus + save-block draws, Lobby map-load draws) fixed by lbr-g (`src/engine/battleExitRng.ts`,
  `tests/battleExitRng.test.ts`), E4 (the woman / fat man wander draws) by lbw3 (`docs/lbw3-lobby-npc-port.md`; offset 0 on 6 ROM traces from the rebase to the end). Open:
  - **Harness:** lbw7 (2026-11-18): every lbra / lbrb / retire trace now carries its `appRngRebase`, and `appStage.opponentTrainerId` names the lab's trainer for the post-battle room
    (`docs/lbra-lobby-return.md` "lbw7"). lbra-forfeit-off, lbra-retire-off, retire-yes-lobby-freeroam-off are exact.
  - **Unproven in the wander port:** retire-after-won / injected / attendant-return entries (shared rule). lbw5 / lbw6 (2026-11-16 / 18) proved every player <-> NPC case and the in-flight
    held direction change, turn-then-turn and the 9-frame tap on the ROM (`lbw5-*-off`, `lbw6-*-off`). Open Lobby residuals: lbw8 (2026-11-18) made `lbrb-bcancel / exit / levelb / levelexit / overwriteno / saveb / savedlgno` exact (the attendant release one tick earlier, `docs/lbra-lobby-return.md` "lbw8"); left: `lbra-forfeit-on` Scene ON battle window (155-284).
    The retire save wait (+6 ticks vs a loss) is a measured constant, its flash-write cause is not proven from source.
  - **Unmeasured:** the won route's real battle exit (reuses the loss rule), the non-terminal win's PreBattleRoom entry, a full
    boot -> draft -> battle -> forfeit route.

## #218 — iss216 residuals (2026-11-14)

- `iss216-same-species-off` (staged duplicate pair, Scene OFF): 391 / 469 frames. The refusal window 169..244 is exact. Left: (a) after the
  dismiss the rented ball's frame is one tick off the ROM (133..176 px every 7 / 4 frames, 264+; ball stall after the refusal / dismiss print
  tried 0 / 1 / 2 ticks, none exact); (b) the OFF-profile flash-close residuals (frames 37..57, 139, 142, 247..263, 407..427), the same
  pattern as any OFF rent close. The refusal costs no ball stall on the ROM; the dismiss costs one.
- #217: the trapped switch text (`gText_PkmnCantSwitchOut`, and `gText_PkmnsXPreventsSwitching` for Shadow Tag / Arena Trap / Magnet Pull) is
  Tier-1 from source (`tests/battlePartySelect.test.ts`), no ROM lab window: the WIN_MSG route is the one the no-energy refusal already
  proves; the `\p` ending of the ability text is treated like PAUSE_UNTIL_PRESS (unmeasured).

## #220 — Held-item effect animation (B_ANIM_HELD_ITEM_EFFECT): small residuals open (aud250, 2026-11-14)

- Steps 1-3 and the Cheri first ages are done (`docs/hie2-held-item-render.md` "hie5"; SEs `docs/hie3-held-item-sounds.md`; post-heal tail "hie4"). Open remainder:
  - Shell Bell and Leftovers +1 frame (window and print) against the pre-segment offset.
  - Unmeasured: a berry behind a Substitute (Scene ON skips the command), multi-print berries (confuse / stat berries), an elevated opponent's shadow window.
  - The Shell Bell split (+3 move-end rows, turn-end 9) rests on one lab per scene; Wish's heal and the confuse berry take the no-floor bar by source shape without a ROM window. The ordinary hit's own floor: rol1 / hpd1 (`docs/rol1-rollout-chain.md`).
  Plan: `docs/hie-scout.md`; `docs/aud250-general-anim-sounds.md`.

## #219 — S11 sound: event parity met; frame-alignment and coverage remainder (2026-11-14, rewritten 2026-11-19)

**Event parity holds** (T1 census 0..999 both scenes 0 / 0 / 0, `docs/aud251-s11-scoreboard-refresh.md` "aud263"; T2 ON 25 seeds "t2r" and OFF 24 seeds "t2o" 0 missing / 0 extra).
Reproduce: `tools/integration/lsd194Census.sh` + `soundCensusDelta.py --t1`; `tools/audio/aud248RunSeed.sh` + `soundScoreboard.py` + `t2Attribute.py` / `t2Anchor.py`. Open remainder (timing class,
ROADMAP item 6; per-move offsets in #198). Landed 2026-11-18/19 (docs/hpd1-hp-hold.md "hpd8" / "liv2" / "lse2" / "hpf1-3", aud249 "sta5", aud242 s30 mem2, kno1 "kno3", pau1 "pau2" / "pau3"):
16 shape-A bodies, 7 long `live` windows (Flamethrower, Solar Beam unleash, Self-Destruct, Bite, Sludge Bomb, Earthquake, Faint Attack), Flatter / Swagger / Spore / Toxic first status play, Leech Seed /
Hydro Pump / Cosmic Power / Calm Mind / Encore / Hypnosis / Blizzard, ROM hp command lengths (hits, heals, recoil, drains), the 0x7FFF instant drop, Knock Off's item animation, the LONG / Safeguard pauses.
- **2026-11-20/21 run (docs/aud251-s11-scoreboard-refresh.md "hcr1b" .. "fsc2m"):** landed the used-move first glyph at commit + 7 + u in both scenes (hcr1b OFF, hcr2 ON; pixel-exact on
  28 + 28 labs), the scoped sound leads (hcr1c OFF 1 tick; hcr2b / hcr2c ON per emitter, 7 - L for audited bodies), the Scene ON wake-up head (gsp2b), the OFF invisible-target hit and
  hit-all box (fsc1), the OFF two-turn moves (chg1). Open, named in the tests: Scene ON Haze / Seismic Toss second mover +1, rollout5 turns 4/5 and iceball5 turns 5/6 (-2 .. -5), ais2
  seed 2741 ON window +2 engine frames (same ROM md5s), aud252 seeds 1914 / 2230: hcr3 closed the Icy Wind stat tail (stat SE / select SE ROM-exact), the recoil hp rows and the faint SE lag clip (faint / select rows -2 / 0 and 0 / -4); the item chain stays open (starts 6 rows before the ROM `playanimation`, now -8 / -6; a +6 lead made T2 worse, the ROM's first-SE offset is 19 vs 13 rows by seed; docs hcr3). rollout5 / iceball5 are lab damage-roll drift, not an hp-duration law (hcr3 step 1: the hp command is already D + 8). Also: the ON hold / lead take the first print's u only; Curse -3 / Seismic Toss -1 off the 7 - L
  rule; unaudited bodies (L < 4) on min(u - 2, 2); the hcr2 labs' app-only foe pose change at the print end (410 px); held-item restart lead trims made T2 worse (gsp2b sweep); no ON lab
  stays in step past a wake-up (lab foe wakes turn 2 on the ROM, 3 in the app: lab staging); fsc1 c1 is OFF only (the ON ROM keeps the blink, fly-gust-on); chg1 Dive player unleash first
  print +1, the miss tail +1 rule only on semi-invulnerable turns. **fsc2m:** the OFF faint -> party-summary offset (median -8) is mostly the drivers' A cadence (ROM driver pulses A every
  17 frames, the census driver every 2): fix the census driver's pulse first, then the AI-choice term (6 frames, +2 with no super-effective candidate).
- **2026-11-22/23 run (docs/aud251-s11-scoreboard-refresh.md "hse2" .. "pso1", t2k4 / t2k5 / t2k6 rankings):** T2 ON 13,629 -> 8,684, OFF 1,819 -> 719 (0 / 0; drv2's replay press /
  anchor fix is part of it). Open (ranked in the handoff "Next work"): the OFF faint box's press-ready frame (s6568 d104), the Focus Punch family's next row (s310 d3 -9), Supersonic s5569 d12 -9 (no
  supported lab pair), the end-turn last-print box blank (~30 frames, sbx1), the Leech Seed drain body pixels (age 21 vs SE 7 + 2), Slack Off / Morning Sun (no live body adapter), shb1's 49 / ftp1's 16
  on few windows, Water Gun / Pay Day effectiveness SE -1 after the ClearMonBg tail (sbm1).
- **2026-11-23/24 run** (`docs/aud251-s11-scoreboard-refresh.md` "ldw1" .. "bwf2", rankings "t2k8" / "t2k9"): T2 ON 8,684 -> 6,186, OFF 719 -> 597 (0 / 0). Open, ranked in t2k9 / the handoff
  "Next work": the battle-end loss recall SE 15 -4, OFF hit-SE rows, the Toxic next-action gap, Rest -> Chesto +6, Rock Slide after Belly Drum -6, Dig after Dig / confusion, Supersonic tail,
  Twineedle / Pin Missile / Rock Blast, Luster Purge / Signal Beam 1 row; the T2 OFF s6568 d104 -20 is the replay tool's press mapping (fbp1, Mac-owned file).
- **2026-11-27/28 run** (`docs/aud251-s11-scoreboard-refresh.md` "trb1" .. "psn3", rankings "t2w1" / "t2k15" / "t2v1"): five scored corpora, final ON / OFF mass T2 1,827 / 298, T2X 1,397 / 308,
  T2Y 904 / 177, T2Z 1,467 / 218, T2W 2,594 / 220 (0 / 0); held-out T2V 4,871 / 1,839, its 3 missing Covet SE 125 rows closed by cvt1 (item steal presented, ibg1 bag 140 / 140 frames). Open, ranked in the
  handoff "Next work": T2V's list (Wish heal chain, Dream Eater second message +22, foe AI switch recall SE 15 -40 both scenes, foe Petal Dance continuation gap), Scene ON Poison Point after an
  effectiveness message +5, berry cure next action -2, Poison Fang body -2, the Earthquake windows eqk1 did not move, Spike Cannon hit 2 +2, Thief / Tackle body adapters, the player's second-turn miss lead.
- **2026-11-28/29 run** (`docs/aud251-s11-scoreboard-refresh.md` "rec1" .. "lsd3", rankings "t2u1" / "t2k16"): seven scored corpora, final ON / OFF mass T2 1,737 / 298, T2X 1,048 / 294,
  T2Y 839 / 143, T2Z 1,250 / 179, T2W 2,347 / 220, T2V 2,182 / 961, held-out T2U 929 / 232 (0 / 0 everywhere). Open, ranked in the handoff "Next work": the Heal Bell tail (dig1 recipe), gen:180 after a
  Giga Drain heal print, the Shell Bell after paralysis / Dragon Breath windows, T2V s7770 d59 Shell Bell hp row, the foe-side super-effective Overheat, eqk2's T2Z windows, the player Substitute switch-out.
- **2026-11-30/12-01 run** (`docs/aud251-s11-scoreboard-refresh.md` "rec3" .. "itm1", rankings "t2k18" / "t2k19"): nine corpora, final ON / OFF mass T2 1,489 / 235, T2X 803 / 262,
  T2Y 718 / 116, T2Z 891 / 149, T2W 1,286 / 140, T2V 1,371 / 243, T2U 489 / 161, T2T 535 / 92, held-out T2S 1,724 / 271 (0 / 0 everywhere). Open, ranked in the handoff "Next work": the pft1 recipes
  (faint -> poison status animation, Endeavor), the player-side Intimidate send-in, the self-hit KO print, the Dream Eater swap tail, foe-Rest shapes, the OFF Roar drag print floor.
- **2026-12-01/02 run** (`docs/aud251-s11-scoreboard-refresh.md` "rec4" .. "dgs1", rankings "t2k20" / "t2k21" / "t2k22"): ten corpora, final ON / OFF mass T2 1,375 / 224, T2X 687 / 234,
  T2Y 636 / 94, T2Z 790 / 123, T2W 1,164 / 134, T2V 1,264 / 238, T2U 445 / 111, T2T 400 / 68, T2S (tunable since this run) 1,144 / 187, new held-out T2R 3,166 / 85 (0 / 0 everywhere). Open, ranked in the
  handoff "Next work": the rcb2 recipe (OFF Rest -> Chesto print), T2R's mass (barely moved: per-seed check first), Fire Spin NVE -> Rock Blast, Overheat -> Cross Chop, Present -> Slash, the Future Sight KO bench,
  the Dig strike-turn offsets, Sing's species-dependent body, the Leech Seed drain-KO cry.
- **2026-12-03/04 run** (`docs/aud251-s11-scoreboard-refresh.md` "rec6" .. "bdy1", rankings "t2k25" / "t2k26"): eleven tuning corpora ON / OFF 9,805 -> 8,083 / 1,517 -> 1,404, held-out T2Q
  4,708 -> 4,528 / 337 (0 missing / 0 extra everywhere; ~83 % ON / 63 % OFF of the rest is |step| <= 2). Open, ranked in the handoff "Next work": the rcp2 / rcp3 recipes (crit -> Knock Off, multi-hit non-final crit,
  silent proc before a trap tick), Rock Blast -> Dig, Rest as a first action after a charge turn, Triple Kick crits, the defrost turn (D4).
- **2026-12-04/05 run** (`docs/aud251-s11-scoreboard-refresh.md` "rec7" .. "sid4", rankings "t2k27" / "t2n1" / "t2o1"): two FRESH tuning corpora T2N / T2O (28 seeds each) showed the
  eleven older ones were mined down (82 % D4 there, 9 % on fresh seeds). Final engine `e10601960`: eleven older tuning ON / OFF 8,083 -> 7,803 / 1,404 -> 1,339, T2N 5,439 -> 4,224 / 522 -> 385, T2O
  5,896 -> 4,277 / 674 -> 496, held-out T2Q 4,528 -> 4,381 / 337 -> 288 (0 missing / 0 extra everywhere; T2N's 4 extra SE 239 behind a Substitute fixed by bsr1). Open (sections' "Left"):
  the attacker-holder heal after its own hit (T2O s7803 d4), player-side heal holders after Intimidate / a stat berry, heads after `ButItFailed` (-5 .. -12), Dream Eater heads, the
  opponent-replacement Intimidate SE 245 on a faint-replacement + Spikes send-in (T2S s6683 d6), Fury Attack's body and SE in a Shell Bell loop, Metronome chains (T2N s6853), Razor Wind
  charge turn (T2O s9106 d7), Bounce miss -> Night Shade (T2N s4112 d27), Toxic -3 / HAIL_CONTINUES +3 / Confusion SE 176 -4 after a faint-replacement send-in (T2O s1034 / s4669 / s8960).
  Post-freeze T2M (t2m1): 4 missing ON rows = a METRONOME -> BONE RUSH turn (SE 187 / 166; METRONOME-only bodies silent by the 2026-11-21 trial decision), and the Metronome pre-animation pause ~25 frames early (T2M s4742, T2N s6853).
- **2026-12-05/06 run** (`docs/aud251-s11-scoreboard-refresh.md` "rec8" .. "chg5", rankings "t2l1" / "t2k28" / "t2j1"): the Metronome pause (mtr1) and Bone Rush's live adapter (bnr1) closed the
  run-start leads and T2M's 4 missing rows. Final engine `9e930343e`: held-out T2Q ON 4,381 -> 3,105 / OFF 288, T2N 4,224 -> 3,666 / 385 -> 376, T2O 4,277 -> 3,523 / 496 -> 458, T2M 9,495 -> 3,091 /
  518 -> 452, fresh T2L 4,852 -> 2,510 / 1,298 -> 541, eleven older 7,734 -> 7,623 / 1,335 -> 1,332, fresh T2J 3,297 / 624 (0 missing / 0 extra on all 17 corpora). Open (sections' "Left" and t2j1's ranking):
  the Dig body (mixed sign, 4 corpora), the two-turn release turn after a foe-first charge (chg5: -6 / -12), confusion SE 176 mixed sign, the OFF `ctl-hit:13` head, plain hit bodies -3 .. -8, the asleep head after
  an item-heal tail (T2J s4456), the Wish heal prints inside the Wish cycle (ibl1: ib-a-wish-on 54), the Shell Bell chain +4 after a stat-drop print (ON), Ancient Power's stat raise (T2O s9106 d16), the weather
  predecessors of the Leech Seed tick (SunlightFaded / rain end), the Nightmare end-turn tick (carried), Recover heads (carried), Bone Rush hit 1 SEs 9-11 rows early (multi-hit kernel lead).
- **2026-12-06/07 run** (`docs/aud251-s11-scoreboard-refresh.md` "rec9" .. "cnf5", rankings "t2i1"): fresh T2I and a 40-seed held-out T2H (`--corpora t2h`). Final engine `500c2a719`: held-out T2H
  (run-start engine) ON 4,655 -> 3,916 / OFF 717, held-out T2Q 3,105 -> 2,967 / 288 -> 282, T2I 3,710 -> 2,425 / 468 -> 374, T2J 3,297 -> 3,083 / 624 -> 592, T2L 2,510 -> 2,132 / 541 -> 524, T2M 3,091 -> 2,864 /
  452 -> 426, T2O 3,523 -> 3,310 / 458 -> 438, T2N 3,666 -> 3,473 / 376, eleven older 7,623 -> 7,527 / 1,332 -> 1,321 (0 missing / 0 extra on all 19 corpora). READY recipes: rfo2 (Roar slide follows the
  target's x2), rcp10 a / b. Open (sections' "Left"): confusion heads `MoveUsedIsConfused` and Thrash confusion after `SideStatusWoreOff` / its OFF +13 (cnf5), White Herb -> stat berry (hic8; no ON lab),
  the Uproar later-turn tail +4 (rec9), Wish -> Future Sight landing -9 (fsg1), OFF ctl-hit shape B (Dig / Fly second turn) and shape A (forced-Struggle accept: needs the top layer's
  `soundCensusRomReplay.ts:529` change), T2N 3937 d13 / 3143 d6 heals, the Dig-charge Leftovers and rain-after-Spikes shapes (rcp10, ready).
- **2026-12-07/08 run** (`docs/aud251-s11-scoreboard-refresh.md` "rec10" .. "hic9", rankings "t2g1" / "t2f1"): T2H is now THE held-out set (T2Q tuning); fresh T2G and T2F. Final engine `e059cef81`:
  held-out T2H ON 3,916 -> 3,571 / OFF 717 -> 697, tuning (no T2G) ON 27,850 -> 25,352 / OFF 4,337 -> 4,264, T2Q 2,967 -> 2,033, T2N 3,473 -> 2,772, T2G 3,627 -> 3,312 / 762 -> 501 (0 missing / 0 extra on all
  20 corpora). Open (sections' "Left" and t2f1's ranking): Dig / Fly first charge SE 175 -9, the two-turn release head residual, the OFF head after `Pausex20` (all 9 tuning corpora), paralysed head SE 119,
  in-love head SE 212, the Refresh cure hold (rcp11), the OFF berry stat raise -34 .. -43 (rcp11), T2J 4456 d11 heal +7 after a stat-up, ThrashConfuses after FaintedMonEnd / SideStatusWoreOff (T2M),
  the player's Solar Beam release after a foe-first charge (8 controller rows); `NoMovesLeft` / 0-PP shapes need a lab PP field (top layer's `oracle/battle_lab.py`).
- **Bodies measured, not landed (lse3, docs/hpd1-hp-hold.md "lse3"):** Absorb +10, Mega Drain +8, Counter +5, Revenge +8, Recycle +4, Razor Wind charge / unleash +8 / +9 (+ ~5 turn-end rows of a
  locked continuation), Pound / Scratch / Tackle (+13 / +12 / +21; phy1m: outsideFactory, reachable only through Metronome; every Factory body is live in play, but 63.6 % of body commands have no audited lead, +6 .. +14 rows: `docs/phy1m-nonlive-bodies.md`), Wish (+14: the generic action-transition rows that `actionTransitionPauseFrames` drops in Scene ON
  when the anchor is the used print). hpf3 re-pinned Absorb / Revenge / Recycle / Razor Wind windows that these bodies now dominate.
- **sta5 step 3** (u - 2 pre-print rows at the first action's confirm handoff; patch `.integration/evidence/sta5/step3-handoff-rows.patch`; moves 126 ROM-exact pins until the sound clock is decoupled) and
  **step 2's Scene OFF gate** (measured by sta6m: drop it, 7 rows in OFF).
- **Residuals:** Blizzard body SEs +2 (print glyph-count R), Calm Mind hit SE -4, Self-Destruct post-hit hp + faint +6 rows, Memento `stats-change` 5 rows early, Explosion hit-blink ~2 rows, Knock Off's
  hit phase 2-8 rows (shared with the no-item control), Encore turn 1, Solar Beam unleash FadeToBg picture, Faint Attack opponent lag, the species-dependent ball-open lag (bal1: not in the ROM send-out
  path), shape C bodies (Brick Break, Dig charge, status-command gaps), multi-hit second hits, Water Spout -1, Beat Up multi-hit message timing, `Status_Freeze` SE 242 +1, Roar / Howl lab drift.
- **Switch-in ability prints (pau4 / pau5, `docs/pau1-script-pauses.md` "pau4" / "pau5"):** battle-start and mid-battle (voluntary switch, faint replacement, opponent replacement)
  Intimidate / Trace entry scripts are presented, kernel-row timed, both scenes (ROM: Intimidate 239 rows, Trace 136 in all 12 probed cases). Open: Sand Stream, IntimidatePrevented, Trace copying an
  Intimidate-style ability, a double-faint Intimidate send-in, the opponent personality / ability-slot mismatch (app vs ROM record, pau4m), the Scene ON stat-animation tint sub-phase, residuals faint ON
  54 / 56, switch ON 184 / 301, switch-intimidate OFF 280 / 571.
- **Move-body leads (lead2-lead4, lse4; `docs/lead1m-rule-lead-design.md`, `docs/hpd1-hp-hold.md` "lse4"):** B0-B3 landed (130 bodies). Open: B4 C bodies, B5 adapter windows (Double Team -80, Metal Claw -18), B6 multi-hit hits 2+ / charge turns / variants; lse4 Recycle's post-message heal animation starts 11 rows early (ROM 1766, app 1755; lab 538 -> 508), Pound / Scratch / Tackle (Metronome only); ice2 B (Shock Wave / Water Spout replayed lends, 9 commands live) has no ROM window (the ice72 probe tooling was removed in cln237).
- **hp shapes (hpf5 landed hpf4m T1 / T4 / T3 / T2 / S1 and sta6m; S2 is btn1's button wait; docs/hpd1-hp-hold.md "hpf5"):** open: Substitute cost on short bars (E < 28) runs 1 row over the ROM (tail 3 kept for the E >= 28 bars).
- **Pauses (pau3 open):** the HJK crash print +3, Safeguard expiry tail 4 early, the failed-Toxic pixel lab, a 1-frame early menu after KOFail.
- **Multi-hit (mhm1, 2026-12-12; `docs/aud251-s11-scoreboard-refresh.md` "mhm1"):** open: (T2U ON seed 2058's -3 cause, the trapping-move print 3 rows short after an effectiveness line, FIXED by wfb2 2026-12-13, `docs/wfb2-wrap-after-effectiveness.md`: score9 T2U ON -33 / OFF -15), Icicle Spear's mhs1 lab HITXTIMES print -1 (resultmessage hold path), Bonemerang mhs1 hit 1 SE 13 -1 / hit 2 +1, the Double Kick opp lab (no engine seed matches the ROM's damage roll).
- **Win tail (etk2 / etk3, 2026-12-13; `docs/etk2-end-turn-ko-win.md`; windows localized in `docs/wsd1-worse-windows.md`: a double Perish Song faint, a toxic + Wrap tick KO):** score9 etk2 vs `m3-960cb41c7`: tuning -15 ON / -15 OFF, but the victory BGM (#412) was already early in two windows of another win path and moves 2-3 more: T2E seed 643 res16 (double Perish faint; prs1 2026-12-13, `docs/prs1-double-perish-faint.md`: outcome / order already = ROM, second count print and no-recall loss slide fixed, T2E -18 both scenes; open there: prs1's a-ff victory BGM -11), T2C OFF seed 9880 res12 (f8392: -15 -> -17; ON -> +0). Curse / Nightmare / trap-damage wins have no lab; Toxic / Leech Seed / direct-hit OFF labs keep an earlier press-phase offset (-36 / -36 / -18).
- **Scene ON berry stat-up -> end-turn tick (fcs2, 2026-12-13; `docs/archive/fcs1-synthetic-catcher-2026-12-13-to-15.md` "fcs2"):** after a berry stat-up message the ROM plays the burn / poison tick SE 8-9 frames later than the engine (traces t9162, t9244); not checked on a direct turn.
- **Coverage:** controller / cry / BGM have no T1 rule table (counts only); fanfare / screen SEs have no T2 instance. Scene ON seeds 6568 / 7682 stall at the 80,000-frame ROM drive cap; census
  seeds 796 / 995 end at the frame budget in both scenes.

## #222 — AI switch withdraw presentation: residuals (ais1 / ais2 / ais3, 2026-11-17)

`docs/ais1-ai-switch-withdraw.md` (ais1 / ais2 / ais3): the AI withdraw, recall ball effect, species anchors (opponent front / player back y_offset), the 101-frame tray and the 2-frame-earlier AI send-in ball are done; seed 2741 is pixel-exact through the send-in in both scenes.
ais4 (2026-11-18, same doc "ais4"): the opponent faint replacement runs the AI send-in timeline (obr251 OFF 6 -> 91, ON 6 -> 178 / 306; aud253 2741 SE 15 / cry exact). Still open: (2) Pursuit-interception
and Focus-Punch-pre-pass AI switches unsynthesized / unprobed; the OFF `\p` box clear at A+1, the post-send-in clear (OFF 9 early, ON 1 late),
the staged replacement's gender (harness). ais5 (2026-11-23, same doc "ais5") closed (3) (each side already on its own clock; pinned in 7 labs) and (5) (player "Go! X!" print holds glyphs + 1 rows,
ball-open SE = print + 54 + name length, 12 species). New: the AI tray -> "sent out" print is 102 frames in 12 / 14 ROM observations, 101 in the rest (engine 101; no source rule found).

## #214 — Leads from the Mac lane's 2026-11-12 passes (source-read only, no ROM seed)

- Census battle 32 trips `sa125`'s ON - OFF row check on a CONFUSION anchor (139 vs 100); presentation, not looked at (`docs/parity-mac/STATUS.md`).

## #199 — BAG / RUN / forfeit presentation residuals (frf250a / frf250b, 2026-11-06)

Rules and text are ROM-exact; cosmetic frames remain. frf250a compares: `frf250a-bag-off` 152 / 171, `frf250a-run-no-on` 166 / 181
frames — the differing frames are the action-menu idle bounce (healthbox / player sprite, bbox ~49..229 x 74..111), incl. frame 31 before
any A press, so likely the settled #56 idle-bounce class; not attributed frame by frame. frf250b: Scene OFF `frf250b-run-yes-off`
250 / 250; Scene ON unmeasured as a trace, cosmetic gaps in `docs/frf250b-forfeit.md` "Known gap: Scene ON" (healthbox bounce step
~155, opponent sprite region during the fade 249..284). `advanceForfeitTerminalAge` is a measured +1 on the lobby-return clock.

## #198 — aud242a move-animation SE residuals (2026-11-06)

`docs/aud242-move-anim-sounds.md`, `tests/aud242aMoveAnimSounds.test.ts`: the emitter plays a script op at body age `f + 1 + 7`
(Scene ON lag 7, as battleHitSounds). Constant per-move offsets ROM minus ours remain: Ember / Psybeam / Acid / Bite +2, Twineedle
+10, Double Slap / Fury Swipes +9, Bind +6, Agility / Swords Dance -4, other status moves -2..-5 (`LIVE_MOVE_IDLE_LEAD_ROWS` was
measured as visual onset, not script start; an alignment audit is the lead). Not emitted yet: ops after a data-dependent wait,
`jumpret*` runs, `panse*` / `setpan`, `createsoundtask` (aud242b / c); declined (static) bodies (Tackle, Vine Whip, Seismic Toss)
are silent. **aud242b (2026-11-06)** added a wait resolver (`docs/aud242-move-anim-sounds.md` section 6) but it emits only 4 more
ops: 501 stay unresolved (unmodelled sprite / palette lifetimes 351, `waitbgfade*` 134 -- needs a frame model of `Task_FadeToBg`,
`waitsound` 11, branch 5). Its ROM windows: Dragon Rage +3 constant, Mega Punch SE123 +1 (inside `call SetImpactBackground`), Haze -6,
Hyper Fang +2. **aud242c (2026-11-07)** resolved fades / panse / setpan / createsoundtask / PlaySE1/2WithPanning (739 ops resolved):
measured constant offsets Flamethrower +5, Ice Beam +1, Fire Blast / Aurora Beam / Psybeam / Superpower / Icy Wind +2, Metal Sound -2,
Sweet Scent / Flatter -3, Cosmic Power -5 (Hyper Beam, Dragon Claw, Mach Punch exact). Open: BG load lag measured for IMPACT /
HIGHSPEED / DARK only (`restorebg` lag unmodelled); 7 `panse*` and 42 PlaySE*WithPanning sites behind sprite / visual-task lifetimes;
cry tasks (PlayCryHighPitch, PlayDoubleCry, CryWithEcho, WaitForCry) not ported; Ice Beam's 7 SE137 rows, Crunch's 2nd SE ROM-only;
the ROM keeps calling SE12PanpotControl after its SE ends (probe `noop`), ours emits them: playback must ignore a pan with no SE.
The ROM reaches pan +64 on `SE_M_STAT_INCREASE` vs an opponent target (check `BattleAnimAdjustPanning2`).
**aud242d (2026-11-07)** instant tasks + BlendBattleAnimPal / Exclude / BlendParticle / complex_palette_blend / metallic_shine
(L50 emitted 550 -> 592, all 783 resolved): Thunderbolt / Icy Wind / Double-Edge / Metal Claw / Steel Wing +2, Hail / Sunny Day -4,
Calm Mind -5; `AnimTask_MetallicShine` loses 4 wall frames at creation (2 localised), the SE_M_HARDEN loop's 2nd SE +2 extra. Open:
`HardwarePaletteFade`, Thunderbolt SE215 one frame late, Hail / Sunny Day rows after 760 not emitted.
**aud242e (2026-11-08)** sprite / mon-task lifetimes (L50 640 emitted, 194 gated; all 833 resolved): Toxic +3; Rock Tomb / Sludge /
Poison Fang / Water Pulse / Rolling Kick / Double-Edge / Overheat +2; Water Gun 0; Absorb / Mega Drain / Giga Drain -1; Counter -16 (used
second). `simple_palette_blend` corrected one tick shorter from ROM BlendPalette logs, so Hyper Beam 0 -> +1 and Ice Beam +1 -> +2 (toward
the +2 class: the alignment audit is the lead). Open: Overheat SE147 rows +3 more, Thunderbolt SE215 +1 (Poison Tail's later rows fixed in aud242i);
next blockers hyper beam orb (52 ops), Hydro Pump orb (44), Fire Spin (42), aurora ring (40), air wave (40), power absorption orb (35).
**aud242f (2026-11-08)** BowMon / HornHit / Ice Beam + Ice Punch crystals / fist / BreathPuff sprites, ScaleMonAndRestore / GrowAndShrink
(L50 674 emitted, 160 gated; all 868 resolved): Horn Drill 0; Headbutt / Ice Punch / Ice Beam (its 7 SE137 rows now emitted) / Hidden
Power +2; Swagger -3, Growth -4. Blizzard's snowball ends off-screen (per-species pic offset:
needs a species-aware model, doc 10.5); Tri Attack, Bubblebeam, Luster Purge, ExtremeSpeed, Psychic, Curse, Spark, Attract unmodelled.
**aud243a (2026-11-08)** census T1 over 0..999 Scene ON (`docs/aud243a-sound-census.md`): 14,353 gated op sites (13,796 `end`, 557
`unresolved-branch`; top Sludge Bomb, Bubblebeam, Struggle, Blizzard, Thunderbolt, Psychic, Tri Attack, Dream Eater), 240 cry-task sites
(Roar 208, Hyper Voice 24, Howl 8), 400 pan rows after the body ends (Signal Beam 350, Mud Shot 50: task SEs outlive the body). The
offsets above are invisible to T1 (known-offset 0); they need the ROM replay (aud243b).
**aud242g (2026-11-09)** (L50 692 emitted, 142 gated; all 894 resolved): Dream Eater +1, Tri Attack / Bubblebeam / Thunderbolt +2; Thunderbolt's
three rows after the nine-sprite step (SE_M_HYPER_BEAM, both SE_M_THUNDERBOLT2) +1 more, undiagnosed. Dream Eater's two SE197 sleep rows
(ROM 272, 565) not emitted. Still gated: Tri Attack's `gLargeFlameScatterSpriteTemplate` / `AnimTask_ShakeTargetInPattern`, the
`ElectricityEffect` wait ending Thunderbolt / Spark.
**aud242h (2026-11-16)** `blend_color_cycle`, Shadow Ball ball, vertical dip (L50 697 emitted, 137 gated; all 899 resolved): Psychic +2, Body Slam +2,
Growth's 2nd SE152 exact at its -4. Shadow Ball ball has no ROM window (Rattata-only stage is Ghost-immune).
**aud242i (2026-11-16)** `waitsound` as an SE-length bound, Sludge Bomb (+2, 19 rows both sides), Faint Attack (SE123 now emitted, +3 on both sides, a script-start
offset), the `Task_ClearMonBg` 2-frame overrun (Poison Tail's later rows +4 -> +2) (L50 704 emitted, 130 gated; all 906 resolved; `docs/aud242-move-anim-sounds.md` section 13).
**aud242j (2026-11-16)** Struggle (+7), Silver Wind (+2 both sides), Dig unleash (0), Attract (C-derived, no ROM window: needs opposite-gender parties) (L50 707 emitted, 127 gated; all 910 resolved;
`docs/aud242-move-anim-sounds.md` section 14). Open: Dig's turn-0 rows (SE175 -6, the opponent's SE141 +23: `DigSetUp` end lifetime), Silver Wind's stat SE239 not emitted.
**aud242k (2026-11-16)** Ancient Power, Fire Punch, Yawn, Smokescreen, Scary Face, Wish, Safeguard, Lovely Kiss, Crunch, Recover (L50 emitted 720, 114 gated; all 924 resolved; section 15):
Ancient Power / Fire Punch / Crunch +2, Yawn +1, Lovely Kiss 0, Smokescreen / Scary Face / Recover (2nd turn) -2, Safeguard -4, Wish -5; Scary Face stat SE +14 (presentation length).
**aud242l (2026-11-16)** Blizzard per (attacker, target) pic-Y class (`picYs` / `picGrids`, live pic Y; L50 731 emitted, 103 gated; all 935 resolved; section 16): +2 on all 13 rows of
4 windows (the panse-row idle lead class). T1 census 0..99 ON missing-gated 570 -> 396 -> **308**, extra 0.
**aud242m (2026-11-16)** Frustration (friendship-0 Strongest branch: Factory mons have friendship 0, `battle_factory.c:459`, `:820`; Return is swapped to Frustration, `:913-918`), Flail
(`AnimTask_FlailMovement` simulated), Anger Mark 17 (L50 744 emitted, 100 gated; section 17): Frustration / Return +1, Flail +2. Lab template friendship is 70: windows need `AUD242_FRIENDSHIP=0`.
**aud242n (2026-11-16)** Confuse Ray (pan task 62 / 61, ball bounce 75, spiral 59) and Spark (`AnimSparkElectricity` timer, a one-blend colour cycle refused under a running fade, 4-bit
`deltaY`) (L50 747 emitted, 97 gated; section 18): Confuse Ray 0, Spark +5 / +6. T1 0..99 ON missing-gated 308 -> 274 -> **195**. Not modelled: Confuse Ray ball-bounce SE196 (13 rows per cast, ROM-only),
multi-blend cycles over another fade.
**aud242o (2026-11-16)** Petal Dance, Confuse Ray ball-bounce SE196, Tri Attack rest, Dive, Rollout (live rollout counter as a table dimension `counterGrids`); extractor fix:
`AnimTask_ShakeTargetInPattern` read `args[3]` for `args[2]` (L50 760 emitted, 86 gated; section 19): Petal Dance / Tri Attack +2, Confuse Ray 0, Dive set-up -7, Rollout one cast +3.
The five-turn Rollout / Ice Ball drift is fixed by the hpd4 / hpd5 script lead (Rollout 3 / 2 / 2 / 0 / -1, Ice Ball 3 / 2 / 2 / -1 / -3; docs/hpd1-hp-hold.md).
**aud242p (2026-11-16)** Encore -1, Flatter -3 / -3 / 0 (3-frame SE229 drift undiagnosed), Reversal +2, Taunt -4, Karate Chop 0, Mist Ball +2, Revenge -10 (opponent Pound body not live), Leaf Blade 0,
Disable (no window); hit splats 1-3 = 10 ticks (ROM-measured; the affine derivation gave 11) (L50 785 emitted, 70 gated; section 20). 
**aud242q (2026-11-17)** Ice Ball, Fury Cutter, Secret Power (Factory BUILDING environment), Strength, Extrasensory, Super Fang, Rage; extractor fix: `RGB(r, g, b)` arguments were split
at inner commas (L50 794 emitted, 64 gated; section 21): Fury Cutter / Secret Power +2, Extrasensory +3, Super Fang -1 (undiagnosed). T1 0..99 ON missing-gated 95 -> **65**.
**aud242r (2026-11-17)** Heal Bell -4, Spike Cannon +9 (multi-hit class), Eruption +2, Moonlight -4, Curse (Ghost) +1 (L50 805 emitted, 53 gated; section 22). T1 0..99 ON missing-gated 65 -> **41**.
**2026-11-18 (ctl1):** controller / cry rows (SE 13 / 12 / 16 / 15, cry; 8 seeds, 0 missing / 0 extra) are split into inherited vs own: the emitters' own offsets are exact; the offset is the anchor command's (move-body tails, hp 28-frame floor, forced-switch T2 anchor, species ball-open lag). docs/aud251-s11-scoreboard-refresh.md "ctl1". hpf1 / hpf2 (2026-11-18): hit -> message / faint-chain / turn-end hp commands, heals, recoil, drains and hit -> end-turn print are floor-free (T2 ON 5 seeds, OFF 2 seeds on the hpf2 tree: 0 missing / 0 extra, cry p10 -15 -> -14; hpf1 8 seeds: cry median -8 -> -4, p90 14 -> 0). Open: the 28 floor for status ticks / small-bar faint-next / confusion self-hit, per-species ball-open lag.

**2026-11-18:** every missing / gated row of aud255 / t2cls / aud256 is closed (aud257-aud262, wsh1, adp1; T1 0..999 and T2 0 missing / 0 extra, #219). The per-move constant
ROM-minus-ours offsets of each new window are in docs/aud242-move-anim-sounds.md sections 23-28 and docs/adp1-withdraw-rocksmash-beatup.md.

## #194 — Attacker x2 history after opponent RATTATA / ONIX: remainder (rqa1 .. rqa6, 2026-12-16 .. 12-18)

Quick Attack / Aerial Ace, the rqa3 bespoke draws, and (rqa6, `docs/qak247-clip-sweep.md` section rqa6) Sonic Boom (wave matrix from the attacker / target positions) and Cross Chop (live sprite order) are exact. Open, both measured as CPU-phase (D4) residuals and not modelled: Rapid Spin 8 / 131 frames, 172 px (scanline-write phase at the monbg top rows); Smokescreen ONIX one ROM display skipped at age 49 (attacker-dependent lag frame).

## #197 — Battle timing deltas found by the aud241b sound windows (2026-11-05)

(a) "It's super effective!" hold, (b) second-attack low-HP SE and (c) the red-drain faint SE are FIXED (hpf1 / hpf2, `docs/hpd1-hp-hold.md`; deltas 0). Open remainder: the 28 floor for poison / burn / Curse / Nightmare / wrap tick bars, sandstorm / hail damage bars, faint-next at small bars, confusion self-hit, Substitute printfromtable; the Water Spout -1 (hpf1 Toss residual); the ont193 Rest anchor -14 is model-derived, not a ROM value.

## #196 — aud241a flow mismatches (2026-11-04)

`docs/aud241a-battle-start-sounds.md`: MAGNETON Scene ON player side 1 frame early (go246 hold); battle-BGM-to-tray gap is
348 / 359 / 368 / 374 across labs (engine 359); an opposing switch-in inside the forced-selector prefix gets no sound; a Baton Pass hidden-attacker recall is not
distinguished from a plain recall. Unproven by ROM window: Brain 471, WEAK send-out cry, Scene ON voluntary / opponent mid-battle.
ctl1 (2026-11-18): the ball-open -> cry 16 spacing is exact; the remaining send-out offset is the species-dependent ball-open lag (0 / 3 / 7 vs one calibrated 143) and the forced-switch T2 anchor (ROM commit = first A, engine = confirm). Open: per-species lag.

## #192 — Summary screen flow gaps vs the ROM: swap-summary residuals (aud240b 2026-11-03; (a) / (b) FIXED sum259 2026-11-09)

(c) swap summary UP / DOWN landed in sum259 (`docs/sum259-summary-flow.md`), `sum259-swap-summary-mon-change` 208 / 242 vs the ROM:
29878, 29880..29897 mon-change sprite area (#188 class); 29842 / 29914 (18 / 68 px, undiagnosed); 30036..30043, 30052..30056 the two ball
sprites' shading after returning on cursor 1 (cause unknown; ball roll / epoch for a non-zero cursor is a guess). Swap mon-change sounds not
compared against ROM audio.

## #193 — Summary sound scheduler debt (aud240b, 2026-11-03)

`src/engine/screenSounds.ts` keeps its delayed-sound queue (open cry +63, stop +22, mon-change cry +21/+22) in module-level
state, gated on `soundCollecting()`; it should be owned by the session's sound collector so two sessions in one process cannot
share it. (WEAK cry lengths: all species since cry3, source-derived `src/data/cryModeFrames.ts`.) BGM ids are constants
(469 draft / swap, 476 battle) until a BGM state exists (aud241). The first draft mon-change cry is 1 frame late vs the ROM
(f149 vs f148; every other change matches +21).

## #189 — RETIRE-YES Lobby path residuals (ret218, 2026-10-28)

The record-prompt delay (a) and the wandering-NPC schedule (b) are FIXED (lbw7, `docs/lbra-lobby-return.md` "lbw7": `retire-yes-lobby-freeroam-off` 1482 / 1482; `8ca300be9`). Open: the terminal-arrival branch of `renderPostwinRetireWarp` (core.ts) is probably dead now; confirm and delete it. Timing class: long tail.

## #188 — Summary front animation: start-frame lag (finish plan, sfa214 2026-10-27; (a) FIXED by the Mac's sfa2 2026-11-22)

sfa2 (`docs/sfa2-summary-front-animations.md`) ported all 62 motion types; the sprite state matches the ROM probe for all 376
Factory species, 377 / 378 stretches pixel-exact. Open, non-crash residual: the ROM's mon change sometimes starts the animation
one or two frames later (a CPU-load lag frame), so `summary-info-quilava-v-stretch` stays 48 / 91 vs the Scene OFF oracle while ours is
exact relative to its own dispatch. Timing class: long tail. (The old "UNOWN always draws letter A" item is unreachable: the Factory
never deals UNOWN, `battle_factory.c:337 / 562 / 781`.)

## #168 — remainder: FRZ frozen-turn timing phase (S10A; #168 otherwise DONE 2026-10-13)

All nine B_ANIM_STATUS_* animations are timed and drawn (88 + 16 dense ROM windows 0 px; live audit 28 clean), and since inl144
(2026-10-13, merged `1c801184b`) a status animation over an INVISIBLE battler draws its sprites while the battler stays hidden (inv142's
banked patch landed; inv142Run.sh ALL SAME). Open (D4 class, aud137): FRZ's frozen-turn active rows are 115 vs production's 116 on 4 / 10
windows (the next message one frame late); cause named, not proven.


## #167 — remainder: Scene OFF no-hit pauses for Wish / Baton Pass / charge-turn EMPTYSTRING3 (S10A, 2026-10-11)

Landed pieces (Rest, stat-stage-change-next class, Wish, the action transition in both scenes, Scene ON tails, faints, Rest /
Bulk Up second stat) are in the archive entry and git. Still open:
- **Scene ON zero-tail live bodies:** closed by tl205 / kse1 / ztl1 / bwf1 (2026-11-23, `docs/aud251-s11-scoreboard-refresh.md` "ztl1" table, "bwf1") except Psych Up 244 as a
  second mover (T2 s7295: every body after a confusion animation was ~5 rows early, cfa1 landed that; Psych Up's own -4 is unexplained; held out).
- **Named residuals:** Toxic's upstream -19 (status body before the message), Snore +10, Toxic -2, Curse +2 / -4 (re-measure after
  the floor drop), msg175's Rest-route Tackle HP anchor -3 ON / +18 OFF, Roar OFF +17, Baton Pass OFF -66.
- **Unmeasured:** switches, end of turn and pre-move prints after the anchor.
- **(b)** sprite-visibility next after Roar / Whirlwind / opponent Baton Pass (141 bodies): the entry says it needs #146's Scene
  OFF forced switch-out first (the ROM removes the sprite in one row).
- **(c)** nothing next (35, player Baton Pass: the party menu opens; unstaged).
- **(d)** charge turn (`docs/chg161-charge-turn-print.md`): Scene ON's live charge animation starts 7 rows late (the box carries the
  post-waitanimation rows; needs a presented post-animation hold); the held print -> next action's "used" edge is -10 .. -14
  (Sand-Attack control -12, same family as the action transition); Razor Wind -1 adapter.
- **(e)** small: Curse's 2nd / 3rd messages +1 frame each; Rest's status icon on G+127 vs ROM G+125.

## #161 — Dive attack: an extra lag frame at age 17 on poisoned player-diver routes (S10A, found 2026-10-10 by st76)

docs/st76-status-gates.md: 5 of 34 PSN player-attacker windows run 94 rows (lags [17, 85, 86] instead of [84, 85]); 0 / 73 unstatused,
0 / 29 BRN opponent-attacker. Every displayed image is correct (with the repeated ROM row skipped, 93 / 93 rows 0 px); production presents
the dominant 93-row phase (29 / 34). Mechanism unknown (RAM at activation identical). Resume: name the age-17 lag source from counters,
then record it as a third Dive D4 parameter (docs/faithful-timing-policy.md) or gate the shape.

## #154 — Staged lab probe trajectories differ between batches run at different times (S10A, found 2026-10-09)

plans51's Outrage jobs (`tools/integration/plans51Probe.py`, BODY200; base scenarios `tools/battle-lab/mechanic-outrage-*.json`,
pinned lab seed 305420201) gave A == B inside every batch, but the worker's 11:40 batch and three supervisor batches at 12:2x
(same worktree, byte-identical scenario files, same tool sha, vendor ROM / ELF / libmgba-py unchanged) differ: the last pre-battle
sprite "clear" frame is 1165 vs 1189 (player-attacker jobs) / 1154 vs 1195 (opponent), the battle starts at the same frame
(Outrage body at n 2082 in both), and the player-side battles then diverge (ou-ply-149-95: 291 vs 193 rows — the worker saw Onix's
Tackle and a second Outrage, the reruns did not). The FOCUS_BAND jobs (explicit "seed" op) reproduced byte-identically across the
same two times. Not the oracle symbols cache, the output-dir path, or the concurrency mix (solo / 8-job / 12-job reruns all agree
with each other). The Outrage plan is EXACT on both sample sets (147/147 worker, 10/10 fresh), so plans51's landing stands; the
hazard is that "two fresh runs identical" inside one batch does not prove cross-session reproducibility for these stagings.
Resume: rerun one ou-ply job at several wall-clock times and diff `lab.prepare`'s staged state (gRngValue, party structs, the
frame count to CB2_InitBattle); check whether the lab seed is applied before or after a frame-dependent step.


## #153 — remainder: Substitute / Transform presentation shared by both scenes (Scene OFF body FIXED 2026-10-13, sub157)

Open, the same in both scenes (ROM OFF == ON):
- **Transform:** body + transformed field are live in both scenes (trf174, `docs/trf174-transform-live.md`). Open: declined
  Transform bodies (shiny DITTO, SPINDA target, CASTFORM, a doll on either side); every OTHER live body declines while a battler
  is shown transformed; Transform is not counted in `LIVE_MOVE_ANIMATION_IDS` / the live-status inventory (accounting only; trs190
  audit 2026-10-16: no production reader; reachable only via Metronome, CHANSEY_1 / CLEFABLE_1; outside the 276). Counting it as a
  *required* body like Struggle needs a user scope call; until then it stays a live body outside the counted catalogue.
- **Not measured:** a dense OFF fade window, and the switch-out SUBSTITUTE_TO_MON / Baton Pass MON_TO_SUBSTITUTE special
  animations (scene-independent in source; neither scene presents them).

## #152 — Species audits 9-14 remainder: idle-rest attacker class, Extrasensory split rows, Confuse Ray CPU phase, TYRANITAR rows (S10A, 2026-10-07)

Evidence `docs/live-species-audit-9.md` .. `-14.md`, receipts `tools/integration/fixtures/species-audit-9/`. Open remainder:
- **Mach Punch (183), opponent-side target with an idle rest:** one row (age 60) unexplained; the live adapter DECLINES such
  targets. Resume: RAM-probe the target x2 at ages 58..61.
- **Extrasensory opponent-side targets FLYGON / GOLBAT / WAILORD:** 18,345 / 8,318 / 162 px on ages 43..117 (re-measured pxr1);
  D4 scanline-split class (prep30 s1.4), the split line not measured.
- **TYRANITAR rows (pxr1):** Ice Ball 16 px at age 39 UNRESOLVED (resume: ROM OAM + matrix at age 39); Flatter player 2 px (ages
  70..71) not located; Dive 284 px (OAM transfer row) and Memento 2,537 px (one row) are D4.
- **D4-class tails left (pxr1, `docs/live-species-audit-14.md` section 6):** Shadow Ball doll test / opponent control (the 156 vs 155
  row lag tail; the doll-free spin was FIXED `9430d3ba9`), Double-Edge after an earlier Double-Edge 480 px (palette-blend phase).
- **Audit 13 / idle-rest attacker class (rqa2 2026-12-16; 68 ROM receipts, most of them opponent-ONIX attacker bodies, now exact, `docs/qak247-clip-sweep.md` section rqa2):** Body Slam / Brick Break / Attract were renderer defects (fixed). Flamethrower is NOT the rest (ARBOK control is equally 116 / 192 frames bad). Open rest-class renderers after rqa3 (`docs/qak247-clip-sweep.md` section rqa3 fixed Agility, Swords Dance, Yawn, Teeter Dance, Pain Split, Heat Wave, Leer, Glare, Haze, Dragon Dance, Acid Armor, Iron Defense, the metallic shine corner of Iron Tail / Metal Claw / Steel Wing / Poison Tail and Water Spout age 12; also Bind and Wrap): Rapid Spin 8 frames / 172 px (monbg top rows 12-15, scanline timing), Smokescreen (ONIX, one-frame ROM skip from age 49, 75 / 125 frames), Sonic Boom (25 px per wave edge, 28 / 52 frames), Cross Chop (hand outlines at the target, 20 / 88 frames, 1,788 px). Non-rest residuals: Eruption, Headbutt, Dizzy Punch, Overheat, Extreme Speed, Super Fang, Sky Uppercut, Frustration, Shadow Punch, Focus Punch, Dynamic Punch, Hyper Voice 1 frame (Bind from age 3 and the RATTATA Pursuit target 710 px were fixed in rqa3: Bind live lag 0, Pursuit is the staged power 40). Not staged: Trick, Thunder Wave, Morning Sun, Snore, Spite, Disable, Guillotine, Spark, Rest, Thunder, Encore, Synthesis, Ancient Power, Recover, Soft Boiled, Milk Drink, Refresh, Fissure, Poison Gas, Astonish, Flail, Meteor Mash, Magnitude, Double Kick (RNG activation).
  15 candidate renderers from the static attacker-rest scan (`a13fix-live-receipt.json`) unproven.
- **Substitute fade (`fade-live-receipt.json`):** the frozen wait cursor and the 11-row lead are done (btn2, `docs/subp1m-battle-text-pause.md` sections 6-8; `ec584a924`, `705e10165`). Not measured: the ROM wait between the "took damage" message and the fade, fades on a non-target (recoil), multi-hit or Baton
  Pass / switch fades, Scene OFF within the Substitute's own resolution (#153).
- **Audit 14:** Attract GOLBAT one full-field row. (Double-Edge row 33 FIXED rqa2: an off-by-one rest age, receipt `rqa2-double-edge-opponent-onix-player-onix.json`.)
- **Light Screen (113):** the PLAYER side also shows the hold phase (5 of 20 windows, 2,473 / 2,571 px on row 59) and a second
  buffered step at row 19 (after PRZ; after CONFUSION + a held-item animation on the opponent side, rows 19 + 59, 5,343 px);
  dominant direct on both sides (15/20, 10/14), so the policy renders the right phase, but the player-side and row-19 alternates
  are not yet documented in the D4 entry.
- **Harness limit:** the verifier passes only the attacker's personality, so shiny TARGET declines are unverified.

## #148 — Battler x2 history: unknown-history remainder (main bug FIXED 2026-10-06)

`src/engine/liveBattlerX2History.ts` tracks per battler idle | zeroed | unknown (`docs/x2-history-148.md`). Return 216 (friendship tier) and Razor Wind 13 (charge keeps, strike zeroes) are known since rqa6. Open: `unknown` (falls
back to the species rest) after move-0 status bodies and Dive 291 (no live sprite-order plan, so no receipt), after
unmodelled general / status animations, a party menu or an undrained resolution; the forced switch-in phase does not advance the
host (catches up at the next command). Only opponent ONIX / RATTATA are affected.

## #147 — Elevated opponents in ordinary resolution frames: remainder (main bug FIXED 2026-10-05)

Open remainder: the 16 hit-blink frames per body (sprite + shadow hidden 4 on / 4 off) are not modelled for elevated opponents;
the HP-0 shadow boundary uses the displayed HP (may be one frame early vs the party-HP write); Sky Uppercut with a COMBUSKEN
attacker measured d = 0 vs the table's 1; Dream Eater / Sleep Talk swaps not harness-staged (table from the ROM d values only).

## #146 — Switch-out / send-in presentation remainder (S10A, found 2026-10-05; most tails FIXED 2026-10-13)

Fixed pieces (snd145 .. snd233, bso225 back send-out, bso226 battle-start intro, pfb229 faint-replacement send-in, cff230) are in
the archive entry and git. Still open:
- **snd233 remainder:** star-particle 3-7 px at e 64.
- **pfb229 remainder:** ENTEI / KINGDRA glow-lag frame at B+69, CASTFORM message region, MEW has no player back pic.
- **Player faint-replacement send-in fidelity for non-MAGBY species** (pfr192 timing fixed): release palette fade, fade-in palette
  rows 56-70, species ball y path, male MAGBY healthbox art (`docs/pfr192-player-faint-replacement-production.md`); 
  PONYTA glow mid-frame palette row (D4 class, 616 px); TYPHLOSION faint-path slide lag frame (D4); the
  faint-path blank row one frame late; the elevated-attacker post-body field difference (1,444 px, untriaged).

## #145 — Live-adapter species audit: residual remainder (S10A; 7 defects FIXED 2026-10-05)

- **Open remainder:** Aerial Ace with a player-side GOLEM 1 px at ages 10-11; Spider Web ARIADOS back sprite 1 px; Sky Uppercut COMBUSKEN
  script one frame longer; Blizzard / Icy Wind fall back for the elevated pair by design (OAM-order proof only for non-elevated
  pairs); Dragon Rage with non-CHARMELEON player attackers formula-derived, unmeasured; Quick Attack / Mud Slap `+1` literal not
  swap-checked; GOLEM swaps exist only for Rock Throw and Foresight among the audit-2 fixes.

## #143 — CASTFORM non-normal forms (weather) are not modelled (S10A; normal-form residual FIXED 2026-10-05)

Per-form art, the CASTFORM_CHANGE morph (cff230 / cff232) and 32 proven (move, role, form) keys are live (`docs/cff230-castform-forms.md`).
Open: every live body declines while a CASTFORM is shown in a weather form, except the ROM-proven keys; unmeasured keys keep
declining (census 0..999: ~15 commands — Ember / Rain Dance / Fly / Ice Ball / Scary Face / Rest in other forms); Flamethrower by
WATER needs a +7 alignment explanation; the "at"-role keys (Fly / Ice Ball / Rest / Hail / Rain Dance / Scary Face) and revert /
switch-out are unmeasured; rain Icy Wind is a timing phase (lag ages [241, 242] vs [261], also without Castform: a D4 candidate);
the Substitute-swap composite still declines with a form shown; the latent front-coords width (source 32 vs app 24,
`battle_anim_mons.c:2253-2255`) for width-dependent moves is unexercised.

## #139 — remainder: Focus Punch pre-pass presentation edge routes (kernel + both scenes FIXED 2026-10-13, fpp150; edges fpc180)

Open: the voluntary-switch Go! -> used tail (-31, a send-in tail item, see #146); `5 + u` has no ROM card for Substitute / weather /
Protect / multi-stage prologues; a pre-move print after the focus print keeps 11. (Scene ON pre-pass print rows: fpo187 / ont193
explain and land the rest; `docs/fpc180-focus-punch-live.md`.)

## #109 — `battleAiSwitchInto.ts` omits the `i != monToSwitchIntoId[battlerIn1/2]` exclusion in both passes

**Found 2026-08-22** (side worker, #102 fix). Source `GetMostSuitableMonToSwitchInto`
(`battle_ai_switch_items.c`) skips a party slot already chosen for the other
active battler in both its scoring passes; the port (`:702-703`, `:757-760`)
does not. Unobservable in singles today because that slot is PARTY_SIZE at
the only call site (one opponent battler), so this is an unmodelled source
condition rather than a live bug — port it when doubles or a second consumer
arrive, with a Tier-1 pin.

## #114 — `runFutureAttacksAfterFaints` fires a delayed hit inline and keeps looping where source returns per effect (doubles-era divergence)

**Found 2026-08-22** (side worker, #102 end-turn cursor fix `6584bf9d`). Source
`HandleWishPerishSongOnTurnEnd` (`battle_util.c:1785-1888`) `return TRUE`s after
each Future Sight/Perish Song script and re-enters via `BattleTurnPassed`,
so a second delayed KO in the same turn takes its own `HandleFaintedMonActions`
round-trip; the port runs the remaining battlers inline.
**2026-12-13 (prs1, `docs/prs1-double-perish-faint.md`):** the "unreachable in singles" premise was wrong: two Perish Song
faints in one end turn happen in singles (score9 T2E seed 643). 16 ROM labs (win / loss / draw / both continue, both turn
orders, both scenes): outcome, faint / send-in order and sounds already match the ROM; prs1 fixed the presentation rows (second
count print, the no-recall loss slide). Open: only the doubles-era structure itself (two delayed hits on one side) and prs1's
"Left open" rows (a-ff victory BGM -11, b-pf second faint print +30).

## #71 — Send-out intro animations: banked front reducers are not wired into the live send-out seam; main-lane share of the dispatcher work

History, slices A-D and all probe receipts: `docs/archive/ISSUES-pre-cln238.md` #71.
- **User decision 2026-08-10:** the playable path stays FAITHFUL (no browser-only intro divergence). Battle Scene OFF genuinely skips
  send-out intros (`pokemon.c:6803-6852`, `HITMARKER_NO_ANIMATIONS` takes the `SKIP_FRONT_ANIM` branch; OFF sprites stay `x2 = y2 = 0`;
  RAM receipts `docs/send-out-slice-a-positive-case.md`, `docs/rattata-off-seam-flat-settle-probe.md`). Do not wire per-tick playback
  or terminal offsets into any OFF-profile seam.
- **Done:** all 62 front send-out families (376/376 species) are banked as reducers; the rung-3 dispatcher exists
  (`src/animation/sendOutDispatcher.ts`, `sendOutSpriteFrame.ts`); the 5 settle hooks and the 3 back-side hand-fit consumers are
  documented and throw-guarded (Tier-1 pinned). Scene ON now draws send-outs (see #146).
- **Still open, filler priority (internal code health):** the section 1e 56/58 move-window patch-site retirement
  (`docs/send-out-live-wiring-consumer-map.md` 1e; a pair-guard refactor) and the KABUTO / MAGBY / ONIX hand-fit retirements
  (`src/animation/speciesIdleAnim.ts:44` ONIX front terminal, `src/engine/magbySendOut.ts:18`, `src/engine/battleMenu.ts` ONIX back,
  `src/engine/kabutoSendOut.ts`) into the dispatcher, coordinated cross-lane. Acceptance bar: `docs/send-out-intro-animation-program.md`
  section 7 (RAM probe of the settled sprite, dense oracle window twice fresh, sibling-species spot-check).

## #73 — Terminal-seam remainder: the win/loss window's oracle-coverage gap (rung B)

History (increments i-iii, ~40 dated receipts, fixture names and frame counts): `docs/archive/ISSUES-pre-cln238.md` #73.
- **Landed:** WIN and LOSS/DREW terminal scripts run as real second VM passes with resolved message / trainer-slide events;
  `TRAINER_SLIDE_TIMING` is 38 (pixel-fit); the covered boundary runs from the DESTIN slide through GO ON scouting pages, type /
  style commentary, swap offer (NO and YES), guide dismissal, walk, warp and the Battle Room handoff, and the LOSS decline
  continuation, each pinned by a committed dense trace and `docs/post-terminal-*-evidence.md`.
- **Open:** (1) WIN far side: at frame 10638 the ROM's next trainer is LILIANA (id 9) while the synthetic terminal stage generates
  ABBIE (id 73) from its modeled RNG seed; the scaffold adopts the ROM cursors (`adoptedNextOpponent`), the generic fix is #55's
  ambient-VBlank construction stream. (2) Swap-screen ball-rocking after the first anim-end: per-ball `Random()%5` ambient RNG
  (#55-adjacent); the committed YES endpoint stays 248/248 at 10177, the dense extension is 277/285 (eight residual frames on ball 2).
  (3) Unexercised continuation choices by user decision 2026-08-05: RECORD is stub-only (no real recording / playback), REST is
  deliberately unselectable (real game saves + soft-resets; no save system in scope), RETIRE is implemented (YES = loss ending, see #189).
  (4) LOSS: record playback remains an open boundary beyond the decline continuation (free-roam lobby movement landed with lbw3 / lbw7; see #221).

## #55 — Rental-construction RNG stream contract cannot represent ambient VBlank interleaving

Full evidence (77 `docs/issue55-*` docs, CGB4 cycle-pricing receipts through v44, probe ledgers): `docs/archive/ISSUES-pre-cln238.md` #55.
- **User decision 2026-08-13: PARKED — distribution parity is the product bar.** Hardware-stream personality-exactness is not
  observable in normal play. The cycle-pricing program is parked at its clean CGB4 v44 checkpoint (6,258-cycle prefix; every receipt
  stands, nothing half-wired). Consequences: live generation may wire the engine's clean back-to-back stream, documented as
  distribution-accurate (same pools, rejection rules, odds), NOT hardware-stream-exact; byte-exact verification continues only
  against captured / adopted seeds (the `anchor-state.json` class); the no-fitted-constants rule still protects the parked
  clock's evidence (`serviceCostMasterCycles` stays null; no fitted clock may pose as the real one).
- **Symptom (still true):** `generateInitialFactoryRentals`'s single `constructionRngValue` consumes draws back-to-back, but on
  hardware `CreateFrontierFactorySelectableMons` spans 53 video frames for the anchor draft and `VBlankIntr`'s ambient `Random()`
  (`main.c:366`) interleaves into the same `gRngValue` stream. Two-cursor replay of the probed anchor cursors reproduces slots 0/2
  but diverges on slots 1/3/4/5 (first: MAGBY expected `1534575931`, got `431990256`). The terminal scaffold sidesteps this by
  adoption, not by fixing the contract (`docs/anchor-draft-cursor-receipt.md`).
- **rsw2 (2026-11-20):** the room's opponent-setup draws (`battleRoom.ts` `opponentSetupExtraRngSteps`) are the canonical trace's fixed nature-loop counts (28 / 16 / 95 x2,
  Jenson 25 / 11 / 2 x2) where FillFactoryFrontierTrainerParty's loops are value-dependent: rebased on the ROM at the swap-return room, the engine is 78 steps behind 27 frames into the battle room.
  Same parked class (the stream already differs from the draft on); not fixed.
- **Resume only on a user decision:** the construction clock needs live phase / workload composition and complete VBlank / IRQ /
  audio arbitration (`runFactoryConstructionClock` is unwired).

## #39 — `battleScene.ts` is a state machine over one canonical battle

History (canonical-split batches, dispatcher ladder slices 1-10, cache hardening receipts): `docs/archive/ISSUES-pre-cln238.md` #39.
- **Symptom:** production battle presentation is still partly keyed to which turn of the recorded Battle 1/2 we are in rather than to
  what happened. The turn-keyed *dispatcher* is gone (ladder closed, supervisor-verified 2026-08-08: 0 `BattleSceneState`
  handoff fields); the per-species *render entry points* remain (at the last count `battleScene.ts` was 36,897 lines with 848
  `turn<N>` textual references, none state fields; broad inventory 1,949 matching lines).
- **Open work:** the successor program `docs/species-render-entry-point-retirement-design.md` (45 census'd entry points, 7 slices;
  slices 3-4 ungated) and `docs/battle-scene-retirement-inventory.md`. Both dossiers are partly stale: check each slice's premise before briefing.
- **Canonical split stopped** at its natural boundary (199 symbols depend on battleScene-local shared symbols). Decision (a)
  AUTHORIZED 2026-08-19: canonical -> `battleScene.ts` value imports via re-export, reading the binding only inside function bodies
  (eval-time reads TDZ-crash), each batch proven by `npm run compare:differential` + full `npm test` / build. Decision (b)
  (widening `tests/animation/animationBoundaryRatchet.test.ts` `allowedConsumers`) NOT taken. The ONIX-Sitrus cluster (blocked on
  `sitrus*AtAge` from `../animation/heldItemHeal.ts`) and two `let` caches stay in `battleScene.ts`.
- **Next bounded owner:** `turn10OnixDarkPalette` (module-global palette cache keyed to one source; rename, `WeakMap` by source
  palette array, two-palette both-orders red pin beside `doubleTeamClonePalette`; use the three turn-10 OFF traces as 592-capture
  canaries; never add a staged darken field). Filler priority (user, 2026-08-08).
