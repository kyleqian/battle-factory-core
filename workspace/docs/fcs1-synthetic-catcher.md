# fcs1: frame catcher on synthetic games, master engine (2026-12-13)

Gameplay check of the main tree with the frame catcher's gameplay compare
(`gameplayCompare.py`: both parties, moves, PP, items and RNG at every battle action menu), on
traces made by `tools/frame-catcher/makeTrace.mjs` with fresh seeds. No `src/` change.

- Engine under test: master HEAD at the start of the step, `src/` exported with `git archive` to
  `/srv/pokebench/fcs1-export/workspace` (`GAME=`). Commit: **068acd74266e2bfe8e7862cda91ea8d54a17e087**.
- ROM: pokeemerald at the pinned `83df84e40` via mGBA (the catcher's usual set-up).
- Run: `GAME=... JOBS=2 KEEP=0 nice -n 10 tools/frame-catcher/run.sh OUTDIR TRACE...`.

## In short

- **No gameplay difference on any compared action menu.** 14 traces compared to the end, 2,206 action menus. Two further runs did not complete: the first
  t8301 (ROM stopped at a save prompt, 299 menus identical) and t8312 (driver artifact, nothing compared).
- Two tool bugs were found and fixed (they were false alarms, not game bugs):
  1. `engineStates.mjs` keyed battles as `round*7+index` with the round never advancing, so every
     round-2 menu read "battle ours 0 / ROM 7" (100 of 299 menus on t8301). It now counts rounds from
     `initialRentalGeneration` identity changes.
  2. `makeTrace.mjs` let the random player press A on the GO ON / RECORD / REST / RETIRE menu's REST
     item. REST is deliberately unselectable in the engine (docs/lbb1-lobby-b-press.md:62) and opens
     "save and quit?" on the ROM, so the replayed presses saved and quit the ROM. The A is now dropped
     (`traceFilters.mjs: isGuardedRestPress`), pinned by `tests/frameCatcherFcs1.test.ts`.
- One catcher driver artifact (t8312, draft summary peek), not a gameplay finding, not fixed.
- Presentation differences are the known timing classes only (below).

Commit with the tool fixes: `676ae7fac` (`engineStates.mjs`, new `traceFilters.mjs`, `makeTrace.mjs`,
`tests/frameCatcherFcs1.test.ts`).

## Traces

Scene = the battle-scene setting (on / off). Policies: `full` = RandomPlayer full mix (draft peeks at
summaries, swaps), `winning-swap` = wins and swaps, `coverage-fight` = fight-menu coverage.
Outcome per battle: w = won, l = lost. Swaps = swap screens, peeks = draft summary peeks, GO ON =
GO ON menus. "Lobby" = `--lobby-tail`: frames played in the Lobby after the last battle.
Menus = action menus compared. Wall = seconds for the whole run (engine + ROM + compare, parallel).

| Trace | Seed | Scene | Policy | Battles | Outcomes | Frames (engine) | Swaps | Peeks | GO ON | Lobby | Menus | Gameplay verdict | Wall (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| t8409-off-full-2b | 8409 | off | full | 2 | w l | 30,894 | 1 | 5 | 3 | - | 56 | identical | 235 |
| t8424-on-full-2b | 8424 | on | full | 2 | w l | 56,040 | 1 | 3 | 3 | - | 107 | identical | 433 |
| t8517-off-full-3b | 8517 | off | full | 3 | w w l | 57,190 | 1 | 1 | 4 | - | 117 | identical | n/a |
| t8520-on-full-4b | 8520 | on | full | 4 | w w w l | 91,522 | 3 | 2 | 5 | - | 146 | identical | 850 |
| t8521-off-ws-6b | 8521 | off | winning-swap | 6 | w w w w w l | 78,744 | 5 | 0 | 7 | - | 163 | identical | 479 |
| t8545-off-ws-5b | 8545 | off | winning-swap | 5 | w w w w l | 57,290 | 4 | 0 | 6 | - | 120 | identical | 350 |
| t8528-on-cf-3b | 8528 | on | coverage-fight | 3 | w w l | 62,760 | 0 | 0 | 4 | - | 113 | identical | 558 |
| t8540-on-cf-5b | 8540 | on | coverage-fight | 5 | w w w w w | 120,000 (max-frames) | 0 | 0 | 5 | - | 207 | identical | 1077 |
| t8506-on-ws-8b | 8506 | on | winning-swap | 8 (round 1 + round 2's first) | 8 w | 110,704 | 7 | 1 | 9 | - | 170 | identical | 1123 |
| t8307-off-ws-b7-lt600 | 8307 | off | winning-swap | 7 | 7 w | 81,113 | 6 | 2 | 8 | +600 | 131 | identical | 477 |
| t8308-off-ws-b7-lt600 | 8308 | off | winning-swap | 7 | 7 w | 64,845 | 6 | 1 | 8 | +600 | 115 | identical | 378 |
| t8542-on-ws-b7-lt600 | 8542 | on | winning-swap | 7 | 7 w | 92,601 | 6 | 0 | 8 | +600 | 148 | identical | 906 |
| t8548-on-ws-b14 | 8548 | on | winning-swap | 14 (rounds 1-2) | 14 w | 181,755 | 12 | 0 | 14 | +120 | 261 | identical | 1824 |
| t8301n-off-ws-b14 | 8301 | off | winning-swap | 14 (rounds 1-2) | 14 w | 178,445 | 12 | 0 | 14 | +120 | 352 | identical | 967 |
| t8312-off-ws-b7-lt600 | 8312 | off | winning-swap | 7 | 7 w | 84,430 | 6 | 1 | 8 | +600 | 0 | nothing compared (driver artifact) | 341 |
| t8301-off-ws-b14 (first try) | 8301 | off | winning-swap | 14 | 14 w | 178,445 | 12 | 0 | 14 | +120 | 299 | partial: identical at the 299 menus the ROM reached | 1118 |

Notes:
- Seeds are fresh (8301..8548 chosen by scans; seeds that lost in round 1 were skipped for the b14 traces).
- The `full` and `coverage-fight` policies mostly lose early, as expected; `winning-swap` mostly wins.
- The b14 traces have 2 draft Yes/No screens each (round 1 and round 2 drafts).
- "Wall" for t8301n and t8308 is from the second run (`catcher-b2`); the rest are from `catcher`.
- All 14 completed traces followed every menu to the end of the engine trace
  (e.g. t8301n 741/741 menus followed, engine-trace-end).

Wall time: batch 1 (14 runs, `JOBS=2`) ran before 01:55 UTC; batch 2 (2 runs) 01:55-02:11 UTC;
per-run seconds are in the table (t8517's time was not captured).

## Gameplay verdicts and first differences

Every trace except the two below: **identical at all compared action menus** (no first difference).

1. **t8301-off-ws-b14 (first try): partial.** Identical at the 299 menus the ROM reached. First
   (and only) divergence is a deliberate one, not a bug:
   - Engine frame 141955: DOWN, DOWN, A on the GO ON menu with the cursor on REST is a no-op.
   - ROM: the A at frame 146999 opens "save and quit?" (menu goes null; yes/no at 147044); later A
     presses answered YES (SE_SAVE) and the ROM returned to the Lobby. Driver log: `anchor-left-early`
     at 146999, `rescue-a` x21 from 147303, `unplanned-rom-menu` at 148568.
   - Fix: makeTrace drops that A. Re-run of the same seed as **t8301n**: identical at all 352 menus,
     battles 1-14.
2. **t8312-off-ws-b7-lt600: nothing compared (driver artifact).** Draft SUMMARY peek:
   - Engine: A at 40, summary open at 99 (A+59), lock 4 ticks to 103; B at 100 ignored by the lock;
     DOWN at 103 (first accepted frame) switches the summarised mon from slot 2 to 3 (19-frame
     transition to 123); B at 124 exits and the draft cursor follows to 3. This matches the audited
     63-frame A-to-first-key gate (docs/parity-mac/fade-input-audit.md R8).
   - ROM: the driver detects the `summary` menu at frame 89, earlier than the engine's menu (123), so
     its rule "never press at a ROM menu" dropped the replayed DOWN (about ROM frame 111). The ROM
     cursor stayed at 2: `cursor-differs-before-press` (ROM frame 201, rom 2 / engine 3), then
     `press-without-effect` (368) and `stuck-at-menu` (1261).
   - A press on the first ready frame of a menu is the same class as the README's lbb1 note. Fixed afterwards by tlp5 (below); t8308
     (identical at 115 menus) had replaced it.

## Findings

- **Gameplay: none.** Over 2,206 compared menus: parties, moves, PP, items and RNG identical on both
  scenes, all three policies, rounds 1 and 2 (two b14 traces), 7-battle rounds with a 600-frame Lobby
  tail (four traces), and early losses (seven traces, which exercise the lost-battle exit).
- The RNG column is the strong evidence: outside battle every frame draws a VBlank `Random()`, so an
  input gate off by a frame would shift later live play. It stayed identical across the full
  draft, swap, GO ON and round-2 draft paths.
- **Tool findings (fixed, committed):** the round-keying bug and the REST-A trace bug above.
- **Tool finding (fixed by tlp5):** the driver's "never press at a ROM menu" dropped a press that the engine accepts on the first ready
  frame of the draft summary (t8312). Cause: the ROM binds its `summary` menu from the fade-in (frame 89), the engine's `summary` menu
  starts only after the page switch (123), so the gap before that anchor holds the presses (B at 100 ignored by the lock, DOWN at 103
  accepted) and the ROM's bind turned the gap's free presses off. Fix (`tools/frame-catcher/plan.py` `Driver.summary_peek`, kinds in
  `KEEP_FREE_PRESS_KINDS` = summary only): while the next anchor is a `summary` and a free press of its gap has a menu sound
  (SE_SELECT / SE_FAILURE) on its frame, the ROM's summary is not bound; the gap's accepted presses are made at their offsets from the
  gap start (the ignored B is not), and the anchor binds when the ROM's summary shows again after the page switch. Offline over the 15
  fcs1 traces' timelines this changes only t8312 (no other free press the engine accepted precedes a summary anchor). Test:
  `python3 -m unittest tools.test_frame_catcher.SummaryPeekTest` (venv python; 2 tests). **Re-run of t8312** (JOBS=1, `.integration/
  evidence/tlp5/`): gameplay **identical at all 179 action menus** (the ROM follows to `engine-trace-end`, 382 / 382 anchors; one
  `summary-peek` at ROM frame 89, 3 `rescue-a`); the RNG column matches; picture / sound classes as the other traces (109 content, 272
  timing stretches, 0 sound differences). The first attempt (keeping the press inside the bound menu) got DOWN accepted but lost the
  anchor, because the ROM's menu reads as none during the page switch; hence not binding early.
- **Known deliberate divergence re-confirmed on the ROM:** REST on the GO ON menu opens "save and
  quit?" on the ROM and is unselectable in the engine (docs/lbb1-lobby-b-press.md:62,
  docs/factory-lobby-freeroam-ground-truth.md:263).

## Presentation classes (summary only)

Picture differences per run: 111-242 large plus small, none counted as gameplay. Classes seen on
every run:
- Full-frame or large-region "ours only / ROM only" pairs in `battle.fight`, `battle.action` and
  `battle.party` stretches (fade, transition or move-animation timing shifted by a few frames;
  e.g. the 103x37 box at x127 y74 as ours-only in `battle.party` and ROM-only in `battle.action`).
- Player and foe sprite regions (about 48x45 at x48 y67, 59x54 at x42 y58, 90x56 at x107 y16) as small
  timing shifts.
- `summary` peeks in the draft (about 20-30 frames): a few hundred to 1,500 px at the left mon pic.
- `battle.partySub` / `swap.yesno` single-frame boxes.
- Sound timing: 81-94 % of sound-to-sound gaps within 1 frame (the game's own part 94-96 %);
  4-6 % off by 6+. Repeating classes: `SE_EXIT -> MUS_VS_TRAINER` (+4..+6), `SE_BALL_TRAY_EXIT ->
  SE_BALL_OPEN` (+/-2..+7), `SE_FAINT -> SE_BALL_TRAY_ENTER` (-10..-12), `menu summary -> cry` (+23).
- Text: only the known speech-versus-next-battle-intro noise and the last cut-off turn.
- No sound differences (a sound present on one side only) in the batch-2 runs.

## Evidence

- Traces: `.integration/evidence/fcs1/traces/` (`*.json`, `*.lines.txt`).
- Batch 1 reports and `summary.md`: `.integration/evidence/fcs1/catcher/`.
- Batch 2 (t8301n, t8308): `.integration/evidence/fcs1/catcher-b2/`.
- `KEEP=0`: frame stores were deleted, so `peek.py` and `RECOMPARE` are not possible on these runs;
  re-run the trace to look again. (`.integration/` is gitignored; older Dec 3 files in the same folder
  belong to `docs/fcs1-catcher-sweep.md`.)

# fcs2: the same check after etk2 / mtr15 / imp1, with end-of-turn KO wins (2026-12-13)

Follow-up of fcs1 on fresh synthetic games. Question: since fcs1's engine (068acd742) master gained etk2 (a win by an
end-of-turn KO waits the ROM's rows before "Player defeated", docs/etk2-end-turn-ko-win.md), mtr15 (four Scene ON
adapters) and imp1 (the sealed-move print); does the engine still match the ROM at every action menu, and does the ROM take
the replayed press after an end-of-turn win? No `src/` change, no tool change.

- Engine under test: master HEAD **53a86609925cd20d3f919a6c4533bd8138752394**, exported with `git archive` (`src`, `tools/soak`,
  `tools/compare`, `package.json`, `tsconfig.json`; `node_modules` linked) to `.integration/evidence/fcs2/game` (`GAME=`).
- Run: `GAME=... JOBS=1 KEEP=0 nice -n 10 tools/frame-catcher/run.sh .integration/evidence/fcs2/catcher TRACE...` (one catcher job
  at a time; other lanes ran beside it).
- Seeds: scanned with makeTrace alone (6 s per 8-battle trace, `.lines.txt` grepped for an end-of-turn KO of the foe's last
  Pokemon: "hurt by poison / hurt by its burn / buffeted by the sandstorm / pelted by HAIL / sapped" directly before
  "Foe X fainted! | Player defeated"). Scanned: 9001-9061 (off, winning-swap): 5 seeds with one (9025, 9026, 9038, 9047, 9054);
  9101-9250 (on, winning-swap): 4 (9162, 9197, 9242, 9244); 9300-9345 (off, full): none (26 of 46 lost battle 1). The scene
  changes the played game (the same seed does not give the same battles on both scenes), so scene ON needed its own scan.

## Traces and verdicts

Menus = action menus compared (all followed to `engine-trace-end`). Wall = the whole run, seconds. EOT = end-of-turn KO win.

| Trace | Seed | Scene | Policy | Battles | Outcomes | Frames (engine) | EOT wins (battle: cause) | Menus | Gameplay verdict | Wall (s) |
|---|---|---|---|---|---|---|---|---|---|---|
| t9026-off-ws-4b | 9026 | off | winning-swap | 4 | w w w w | 41,815 | b1: hail | 67 | identical | 302 |
| t9047-off-ws-4b | 9047 | off | winning-swap | 4 | w w w w | 52,408 | b2: burn | 121 | identical | 416 |
| t9038-off-ws-4b | 9038 | off | winning-swap | 4 | w w w l | 57,122 | b2: poison | 106 | identical | 498 |
| t9025-off-ws-4b | 9025 | off | winning-swap | 4 | w w w w | 47,593 | b3: sandstorm | 96 | identical | 434 |
| t9244-on-ws-4b | 9244 | on | winning-swap | 4 (stops at the loss in b2) | w l | 33,089 | b1: poison | 58 | identical | 337 |
| t9162-on-ws-4b | 9162 | on | winning-swap | 4 | w w w w | 57,027 | b2: burn | 91 | identical | 442 |
| t9197-on-ws-4b | 9197 | on | winning-swap | 4 | w w w w | 56,182 | b4: sandstorm | 84 | identical | 550 |
| t9310-off-full-2b | 9310 | off | full | 2 | w l | 25,408 | - | 51 | identical | 200 |
| t9162-on-ws-2b (KEEP=1 re-run, below) | 9162 | on | winning-swap | 2 | w w | 26,191 | b2: burn | 40 | identical | 222 |

- **No gameplay difference, no ROM desync**: 8 traces, 674 action menus (parties incl. bench, moves, PP, items, RNG), plus 40 on
  the re-run; 7 end-of-turn KO wins in them (hail, burn x2, poison x2, sandstorm x2; both scenes). Menus followed 100 %
  (e.g. 242 / 242, 254 / 254). Text: only the known speech-versus-next-intro noise.
- Prepared but not run (time): t9054-off-ws-4b (burn EOT, b3) and t9242-on-ws-4b (poison EOT, b1; the run was stopped when it started, at the
  25-minute rule). Their traces are in `.integration/evidence/fcs2/traces/`.
- Picture / sound classes as fcs1: 127-459 picture differences per run (content 44-84 stretches, timing 53-182), 0 sound
  differences except t9047 (one: an extra SE_SELECT on our side at the draft YES/NO at engine frame 313: the ROM's YES/NO opened at 316
  with the cursor on 1, `cursor-differs-before-press`, the driver steered; gameplay identical, draft only, not an end-of-turn matter);
  sound gaps within 1 frame 87-94 % (scene ON 91-94 %), 1.5-4.1 % off by 6+.

## The end-of-turn KO wins: the ROM took the replayed press

Method (`eotwin.py` / `pressid.py`, in `.integration/evidence/fcs2/`, from `rom/timeline.json` `pressReplays`): for each EOT win, the first three
accepted presses (SE_SELECT) after the last SE_FAINT: faint box ("Foe X fainted!"), "Player defeated ...", the trainer's speech;
offsets from the faint in frames, engine / ROM, and whether the ROM's press is the replay of the same engine press.

| Win | Press 1 (faint box) | Press 2 ("Player defeated") | Press 3 (speech) |
|---|---|---|---|
| t9026 b1 hail (off) | 51 / 53 same | 119 / 121 same | 223 / 202, ROM took the replay of an earlier press (8541; engine's was 8564) |
| t9047 b2 burn (off) | 49 / 51 same | 118 / 120 same | 199 / 201 same |
| t9038 b2 poison (off) | 42 / 44 same | 97 / 99 same | 185 / 175, ROM earlier press (26782) |
| t9025 b3 sandstorm (off) | 39 / 41 same | 97 / 99 same | 201 / 183, ROM earlier press (33284) |
| t9244 b1 poison (on) | 49 / 43 same | 114 / 108 same | 197 / 191, ROM the press 2 frames earlier (9865 vs 9867) |
| t9162 b2 burn (on) | 42 / 58 other | 112 / 126 other | 198 / 206 other |
| t9197 b4 sandstorm (on) | 38 / 39 same | 97 / 98 same | 187 / 188 same |

- **The first two boxes (the ones etk2 changed): the ROM took the same press in 6 of 7 wins, at +2 (off) / +1 (on) frames, the
  same constant as every direct win** (fcs1's pre-etk2 engine, same measurement over 2 incidental EOT wins in its traces: press 1 or 2 off in
  both: t8520 [+1, +19], t8540 [-3, +33]; the 89 direct wins there: delta of press 1 or 2 off in about a quarter, mostly scene ON).
  Scene OFF: 4 of 4 exactly +2 / +2 now.
- **t9244 / t9162 (scene ON, burn / poison KO right after a berry's stat-up): the faint comes 6-7 frames later on the ROM than ours
  relative to the replayed presses** (driver replays at the engine's offsets from the action menu). Localized on t9162 with a KEEP=1
  re-run (`catcher-keep/t9162-on-ws-2b`, deterministic, same press table): the sound sequence from the fight menu matches within 1 frame
  up to SE 239 (the berry stat-up, 650 / 651 frames after the menu); the next sound (the burn / poison status hit, SE 144 / 148)
  comes at 936 on ours and 945 on the ROM (t9244: 1061 vs 1070), no press in between (no SE_SELECT): **the ROM takes 8-9 more frames
  from the berry's stat-up to the status damage in Scene ON**; FAINT then 1054 / 1062. The faint box itself is identical relative to the
  FAINT SE: text starts at FAINT +20 and is complete at +38 on both sides (contact sheet `peek-9162-a.png`, engine 23724-23772 vs ROM
  24676-24736). Ours accepted the press at FAINT +42; the ROM's replay of the same press landed at its FAINT +35, 3 frames before the box
  was complete, so it took the next press (+57): a driver-offset artefact of the 8-9 frame lag, not a press-gate difference.
  Not etk2's wait (it sits before the faint); both scene-ON cases have a berry stat-up message right before the status damage. Not
  checked: whether the same 8-9 frames appear on a direct turn with that sequence. Candidate follow-up (presentation timing, Scene ON).
- **Third press (the trainer's speech box): 4 of 7 wins differ** (3 scene OFF, 1 ON by 2 frames); the ROM took an earlier press in all
  four (-10 .. -21 frames: our next press was up to 23 frames later). The same happens on direct wins of the same traces (3 of 11:
  t9026 b2, t9038 b3, t9025 b2) and in fcs1 (29 of 89); it is the known "via another press" class (docs/tdr1-catcher-timing-report.md
  "the ROM's box is ready a frame or more sooner and takes a replayed press ours misses", wtl1). With KEEP=0 the exact ready frame was
  not seen; the press spacing only bounds it (1-23 frames). Not an etk2 effect: the etk2 part (presses 1-2) matches.

## Presentation classes

As fcs1: full-frame / region "ours only / ROM only" pairs in `battle.fight` / `battle.action` / `battle.party` stretches (animation and
fade timing by a few frames), player and foe sprite regions, `battle.partySub` / `swap.yesno` single frames. Sound timing: SE_FAINT ->
MUS_VICTORY_TRAINER +2 (+1 scene ON) on every direct and (aligned) EOT win; SE_BALL_TRAY_EXIT -> SE_BALL_OPEN, SE_EXIT ->
MUS_VS_TRAINER (+4..+6) as before. No new class beyond the Scene ON berry -> status damage 8-9 frames above.

## Wall times

Batch 1 (4 off traces) 03:11-03:49 UTC, batch 2 (4 traces) 03:52-04:17 UTC, JOBS=1 nice 10 beside mtr16 / etk3 / score9 (load 6-10);
a 25-60k-frame trace took 200-550 s (scene ON 337-550 s). About 3 minutes were lost to a waiting loop of mine that matched itself.
Seed scans: 6 s per 8-battle trace (about 3 minutes per 60 seeds at 3 in parallel).

## Evidence (fcs2)

- `.integration/evidence/fcs2/`: `traces/` (json, lines.txt), `catcher/` (reports, summary.md; `summary-batch1.md` for the first four),
  `catcher-keep/t9162-on-ws-2b/` (frame stores kept), `peek-9162-a.png`, `scan/` (scans), `eotwin.py`, `pressid.py`, `wins.py`, `winstats.py`,
  `rowstats.py` (helper scripts, not committed). `game/` is the pinned engine export.

# fcs3: the same check on the run's final engine (mtr15 / mtr16 / etk2 / etk3), 2026-12-13

Third gameplay check on fresh synthetic games, on the engine that closes the run. Since fcs2 (53a866099) master gained mtr16 (Sacred Fire /
Blast Burn live in Scene ON) and etk3 (a win by a Future Sight KO waits for checkteamslost + FutureAttackEnd); etk2 / mtr15 were already in
fcs2. No `src/` change, no tool change.

- Engine under test: master HEAD **c02dc7b51dc53914093a85b865672055c3da282f** (its `src/` is identical to the final-engine merge 4de93260d;
  the commits above it are docs), exported with `git archive HEAD src tools/soak tools/compare package.json tsconfig.json` to
  `.integration/evidence/fcs3/game` (`GAME=`, `node_modules` linked).
- Run: `GAME=... JOBS=1 KEEP=0 nice -n 10 tools/frame-catcher/run.sh .integration/evidence/fcs3/catcher TRACE...`, one trace at a time.
- Seeds: scanned with makeTrace alone (about 5 s per trace; scene ON winning-swap 9401-9475 and coverage-fight 9500-9515, scene OFF full
  9601-9606). Picked by `.lines.txt`. **No Metronome user in any of the 100 scanned games** (grep "metronome"), so Metronome is not covered here.
  Future Sight appeared in about a third of the scene ON games (Kadabra / Abra line); a win by a Future Sight KO: seed 9432 b1 only. Scene OFF
  `full` loses in battle 1 in 5 of 6 seeds (9605 won two).

## Traces and verdicts

Menus = action menus compared (all followed to `engine-trace-end`; "followed" = all menus incl. draft / swap / GO ON). Wall = whole run, seconds.

| Trace | Seed | Scene | Policy | Battles | Outcomes | Frames (engine / ROM) | Notable | Menus (followed) | Gameplay verdict | Wall (s) |
|---|---|---|---|---|---|---|---|---|---|---|
| t9432-on-ws-3b | 9432 | on | winning-swap | 3 | w w l | 43,203 / 44,607 | b1 won by a Future Sight KO (Omanyte) | 74 (173) | identical | 335 |
| t9504-on-cf-2b | 9504 | on | coverage-fight | 2 | w w | 37,406 / 38,668 | b1 won by poison at end of turn (Ledian) | 58 (125) | identical | 350 |
| t9414-on-ws-3b | 9414 | on | winning-swap | 3 | w w w | 40,033 / 41,322 | Future Sight cast 3 battles (Kadabra), sandstorm | 57 (141) | identical | 389 |
| t9416-on-ws-4b | 9416 | on | winning-swap | 4 | w w w w | 52,174 / 53,984 | Future Sight, a poison KO mid-battle, Flame Body | 85 (191) | identical | 398 |
| t9605-off-full-2b | 9605 | off | full | 2 (cut at max-frames 60,000) | w w | 60,000 / 62,442 | draft peeks, swaps, cancels | 130 (341) | identical | 370 |
| t9416-on-ws-2b (KEEP=1 re-run, below) | 9416 | on | winning-swap | 2 | w w | 27,115 | - | 50 | identical | 221 |

- **No gameplay difference, no ROM desync**: 5 traces, **404 action menus** (both parties incl. bench, moves, PP, items, RNG; RNG compared at
  377, forced at 27), plus 50 on the re-run; 14 battles (13 won), 0 unreadable records. Menus followed 100 %. Scene ON 4 traces / 274 menus,
  scene OFF 1 trace / 130.
- Picture / sound classes as fcs1 / fcs2: 236-1,084 picture differences per run (content 53-102 stretches, timing 71-238, 0 identical;
  t9504 has the most, 495 large + 589 of at most 8 px, a coverage-fight trace with many move animations). Sound gaps within 1 frame 85-93 %
  (all runs 90.5 % of 2,317 gaps), 1.7 % off by 6+.
- Sound differences (a sound on one side only): t9605: 3, all at the draft summary peek after battle 1 (engine 24668 / 24712: duck, cry
  Masquerain, stop; the ROM played none there; scene OFF, a peek of a `full` policy, not a gameplay matter); t9416: 1, an extra SE_SELECT on our
  side at the draft YES/NO at engine frame 428 (the same class as fcs2's t9047 at frame 313). Not investigated further (draft, presentation only).

## The newest win tails (etk2 / etk3) on the ROM

Method as fcs2 (`pressid.py`, from `rom/timeline.json` `pressReplays`; the two scripts are copied to `.integration/evidence/fcs3/`): the first
three accepted presses (SE_SELECT) after the last SE_FAINT, engine / ROM offsets from the faint, and whether the ROM's press is the replay of
the same engine press.

| Win | Press 1 (faint box) | Press 2 ("Player defeated") | Press 3 (speech) |
|---|---|---|---|
| t9432 b1, **Future Sight KO** (on) | 39 / 41 same | 101 / 103 same | 191 / 193 same |
| t9504 b1, **poison EOT KO** (on) | 41 / 43 same | 108 / 110 same | 211 / 213 same |

- **etk3 (Future Sight KO win) holds on the ROM**: the ROM took the replay of the same press at +2 / +2 / +2 frames, the constant of every direct
  win and of fcs2's scene OFF end-of-turn wins. The etk2 poison win in Scene ON (t9504) is also +2 / +2 / +2 (fcs2's two scene ON cases had a
  berry stat-up before the status damage; this one has the Safeguard-ended message, and no lag).
- The other 11 wins in the five traces (direct): all three presses the same (+1..+3, scene OFF +2) in 9 of 11; t9432 b2 differs at press 3 only (ROM -14 frames, an earlier press: the known "via another press" class of fcs2); the other is below.
- **t9416 b2 (scene ON, direct win by Fire Punch on Grovyle after Flame Body had burned it): the ROM took a later press at all three boxes**
  (press 1 at +56 against ours +40, press 2 +122 / +98, press 3 +197 / +167). Localized with a KEEP=1 re-run of the first two battles
  (`catcher-keep/t9416-on-ws-2b`, deterministic, same press table; contact sheet `peek-9416-a.png`): the sound sequence from the action menu to
  the faint is the same within 1 frame (SE 147 at -392 / -393, SE 14 at -339, cry -66, FAINT 0), and the faint box is identical relative to the
  FAINT: "fainted!" complete at +39 and the arrow at +43 on both sides (engine 24488 / 24492, ROM 25179 / 25183). The engine accepted the B at
  engine frame 24489 (+40); the ROM's replay of it landed at ROM frame 25176 (**+36**, 4 frames earlier relative to the faint, before the text was
  complete), was not taken, and the ROM took the next press (+55, SE_SELECT at +56). So the replayed press landed 4 frames early relative to the
  faint: **the ROM takes 4 more frames from the fight menu to the faint than ours in Scene ON** (the same class as fcs2's 8-9 frames, there
  after a berry stat-up; here after a Flame Body burn on contact, Fury Cutter then Fire Punch). Not a press-gate difference. Presses 2 and 3 are the
  chain from that first miss. Not checked: where the 4 frames are (the SE sequence has no sound between the menu and the faint to place them).
  Candidate follow-up (presentation timing, Scene ON, a contact-ability status before the KO turn).

## Findings

- **Gameplay: none.** 404 menus identical on mtr15 / mtr16 / etk2 / etk3 engine (scene ON 4 traces, OFF 1; policies winning-swap,
  coverage-fight, full; Future Sight and end-of-turn KO wins among them).
- **No ROM desync**, no driver stop, no tool failure in the five runs.
- **etk2 / etk3 confirmed at the press level** on one Future Sight win and one poison win (+2 / +2 / +2).
- **Presentation (not gameplay):** one more instance of the Scene ON "ROM takes a few frames longer from the menu to the faint" class (t9416 b2,
  4 frames); the draft sound-only differences above; otherwise the fcs1 / fcs2 classes.
- **Not covered:** Metronome (no user in 100 scanned games; the Sacred Fire / Blast Burn Scene ON adapters of mtr16 were not seen in a scanned
  game either: grep "sacred fire|blast burn|lock-on|mind reader" found none).
- Wall times: 335-398 s per 40-52k-frame scene ON trace, 370 s for the 60k scene OFF one (JOBS=1 nice 10 beside wsd1). Run 07:31-08:03 UTC.

## Evidence (fcs3)

- `.integration/evidence/fcs3/`: `traces/` (json, lines.txt), `catcher/` (reports, summary.md), `catcher-keep/t9416-on-ws-2b/` (frame stores
  kept), `peek-9416-a.png`, `scan/` (scan traces and logs), `pressid.py` / `eotwin.py` (helpers, not committed), `game/` (pinned engine export).

# fcs4: the same check after wfb2 / mtr17 / ldt1 / esp1, on trapping-move battles (2026-12-13)

Fourth gameplay check on fresh synthetic games. Since fcs3 (engine 4de93260d) master gained wfb2 (a trapping move's wrap print holds
3 rows more after an effectiveness line, both scenes: a battle's length changes, so the VBlank RNG drawn outside battle after it moves; docs/wfb2-wrap-after-effectiveness.md),
mtr17 (Hydro Cannon / Frenzy Plant / Leech Life / Aeroblast live in Scene ON) and ldt1 / esp1 (library lazy loading; the catcher's `GAME=`
export is the app / headless path). Question: does the ROM still agree at every action menu, above all after a battle that holds a trapping move's
effectiveness line + wrap print, and over the swap and next battle that follow? No `src/` change.

- Engine under test: master **3dc55505d9981cc5ad863dba9729cc76c86ae55b**, `git archive 3dc55505d src tools/soak tools/compare package.json tsconfig.json`
  to `.integration/evidence/fcs4/game` (`GAME=`, `node_modules` linked). ROM: pokeemerald 83df84e40 via mGBA.
- Run: `GAME=... JOBS=2 KEEP=0 nice -n 10 tools/frame-catcher/run.sh .integration/evidence/fcs4/catcherN TRACE...` (JOBS=2 beside prs1, mtr18, score9 and a
  hunt; load 9-12). One KEEP=1 re-run (`catcher-keep`, JOBS=1).
- Tool change (commit `350b21a2c`): `makeTrace.mjs --scan-only` prints a new column `trapEff=yes|no` (`scanLines.mjs`: a trapping move's wrap print, "was
  squeezed by / WRAPPED by / trapped in the vortex / CLAMPED / trapped by SAND TOMB", directly after "It's super effective!" or "It's not very effective…");
  `tools/test_frame_catcher.py` (`WinPressTest`, `ScanOnlyTest`) pins the key and the line format. It does not say which move or battle; read the `.lines.txt`.
- Seeds (all fresh; scan = `--scan-only`, about 5 s per seed): scene ON winning-swap 9701-9740 (5 battles) 5 with trapEff, 9731-9760 (6 b) 3; scene OFF
  winning-swap 9801-9840 (5 b) 4, 9841-9870 (6 b) 2; ON coverage-fight 9901-9930 (4 b) 4; OFF full 9951-9985 (4 b) 4; ON full 9601-9625 (4 b) 1. Of the 230
  scanned games 23 had one; trapEff games were preferred, then the traces made and checked in `.lines.txt` (which move, which battle). **No Metronome user
  in the 230** (still not covered).

## Traces and verdicts

Swaps = swap YES/NO screens, peeks = summary peeks, Trap = battle number, move, effectiveness line before the wrap print (from `.lines.txt`).
Menus = action menus compared (RNG compared + forced = first turns the driver sets); every run followed all its menus to `engine-trace-end`.
Wall = seconds for the run (2 at a time).

| Trace | Seed | Scene | Policy | Outcomes | Frames (engine / ROM) | Swaps | Peeks | Trap (battle, move, line) | Menus (RNG + forced) | Gameplay verdict | Wall (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| t9726-on-ws-4b | 9726 | on | winning-swap | w w w w | 59,324 / 61,873 | 4 | 0 | b2 Wrap NVE | 86 (76+10) | identical | 505 |
| t9720-on-ws-4b | 9720 | on | winning-swap | w w l | 43,403 / 44,985 | 2 | 0 | b2 Whirlpool NVE | 79 (76+3) | identical | 317 |
| t9733-on-ws-3b | 9733 | on | winning-swap | w w w | 43,800 / 45,309 | 3 | 0 | b1 Whirlpool NVE | 66 (58+8) | identical | 316 |
| t9717-on-ws-3b | 9717 | on | winning-swap | w w w | 53,856 / 55,873 | 3 | 0 | b1 Wrap NVE | 107 (100+7) | identical | 369 |
| t9758-on-ws-6b | 9758 | on | winning-swap | w w w w w w | 76,117 / 78,745 | 6 | 0 | b3 Fire Spin SE | 134 (122+12) | identical | 609 |
| t9614-on-full-2b | 9614 | on | full | w w | 53,310 / 54,964 | 2 | 0 | b1 Fire Spin SE | 86 (77+9) | identical | 400 |
| t9916-on-cf-4b | 9916 | on | coverage-fight | w l | 47,199 / 48,331 | 0 | 0 | b2 Fire Spin SE | 75 (69+6) | identical | 443 |
| t9914-on-cf-3b | 9914 | on | coverage-fight | w w w | 39,866 / 40,737 | 0 | 1 | b1 Fire Spin SE; b3 Fire Spin NVE | 78 (70+8) | identical | 270 |
| t9823-off-ws-5b | 9823 | off | winning-swap | w w w w w | 50,531 / 52,504 | 5 | 1 | b1 Fire Spin SE | 90 (81+9) | identical | 299 |
| t9834-off-ws-5b | 9834 | off | winning-swap | w w w w w | 49,252 / 50,908 | 5 | 0 | b3 Fire Spin SE | 105 (96+9) | identical | 289 |
| t9837-off-ws-5b | 9837 | off | winning-swap | w w w w w | 59,754 / 62,422 | 5 | 0 | b2 Fire Spin SE | 119 (109+10) | identical | 359 |
| t9811-off-ws-4b | 9811 | off | winning-swap | w w w w | 55,559 / 57,627 | 4 | 1 | b2 Fire Spin SE | 96 (89+7) | identical | 293 |
| t9843-off-ws-6b (cut at max-frames 60,000) | 9843 | off | winning-swap | w w w w w w | 60,000 / 62,768 | 6 | 2 | b5 Fire Spin NVE + SE | 103 (94+9) | identical | 365 |
| t9856-off-ws-6b | 9856 | off | winning-swap | w w w w w w | 74,010 / 77,411 | 6 | 0 | b6 Bind NVE (twice) | 113 (105+8) | identical | 420 |
| t9966-off-full-4b | 9966 | off | full | w w w l | 58,728 / 60,653 | 2 | 0 | b3 Wrap NVE | 113 (107+6) | identical | 359 |
| t9965-off-full-3b | 9965 | off | full | w w w | 64,157 / 66,826 | 5 | 11 | b3 Fire Spin SE | 133 (120+13) | identical | 435 |
| t9966-off-full-3b (KEEP=1 re-run, below) | 9966 | off | full | w w w | 48,163 / 49,795 | 2 | 0 | b3 Wrap NVE | 95 (91+4) | identical | 303 |

- **No gameplay difference, no ROM desync, no driver stop**: 16 traces, **1,583 action menus** (both parties incl. bench, moves, PP, items; RNG compared
  at 1,449, forced at 134), plus 95 on the re-run; scene ON 8 traces / 711 menus, scene OFF 8 / 872; 64 battles (61 won, 3 lost), 0 unreadable records.
  Policies winning-swap (11), full (3), coverage-fight (2); battle counts 2-6.
- **Trapping moves: 19 wrap prints after an effectiveness line** (Fire Spin 12: 10 SE + 2 NVE; Wrap 3 NVE; Whirlpool 2 NVE; Bind 2 NVE [t9856 b6 twice]; so
  SE 10, NVE 9; scene ON 9, OFF 10), by both sides' moves (our Fire Spin and the foe's Wrap / Whirlpool / Bind / Fire Spin). **No Clamp or Sand Tomb**
  in any of the games. In 11 traces a swap screen and at least one more battle follow the trap battle (t9823 b1, t9834 b3, t9837 b2, t9811 b2, t9726 b2,
  t9733 b1, t9717 b1, t9758 b3, t9843 b5, t9614 b1, t9720 b2 [then a lost b3]; in t9965 b3 and t9856 b6 the trap battle is the last one): the RNG at every later menu is the
  ROM's, so the out-of-battle VBlank draws after the longer battle agree: **wfb2's +3 rows hold on whole games, both scenes**, with no menu to the end of
  the trace after a trap battle differing.
- Picture / sound classes as fcs1-fcs3: 107-542 picture differences per run (content 41-126 stretches, timing 96-253, 0 identical); sound gaps within 1 frame
  80-94 % (scene ON 86-94 %), 1.2-6.2 % off by 6+ (the two `full` OFF traces are the low ones: t9965 80.3 % / 6.2 %, t9966 85.6 % / 2.7 %).
- Sound differences (a sound on one side only): **t9823** 3 (draft summary peek, engine frame 107: duck x2, cry MASQUERAIN, and a stop at 143 that the ROM did not
  play; the same trio as fcs3's t9605, also a Masquerain draft peek); **t9965** 3 (the swap screen's summary after battle 2, engine 39686: duck x2 + cry 355 only
  ours, a stop only on the ROM at 41521); **t9916** 1 (an extra SE_SELECT at the draft YES/NO at engine 319, the fcs2 t9047 / fcs3 t9416 class). All three are
  draft / swap-screen summary or YES/NO sounds, none in a battle, none with a gameplay difference. A third repeat of the summary-peek trio (fcs3 t9605, fcs4 t9823,
  t9965): a candidate for a look at the ROM's summary cry / duck on the first peek of a screen; not investigated here.

## The win tails after trapping battles (press identity)

`winPress.py --kind direct,eot,future-sight` over the 16 runs (61 won battles; the three presses after the last faint: faint box, "Player defeated", the trainer's
speech): the ROM took the replay of the same engine press in **57 / 61 first, 54 / 61 second, 45 / 61 third** presses; the constants are the usual +2 (OFF) / +1..+2 (ON)
frames. The four first-press misses (t9966 b3, t9758 b3 and t9856 b6 are in battles that hold a trap line, but only t9856 b6's last turn contains the Bind residual):

- t9726 b4 (ON, a Petal Dance KO after Wish): ROM press 6 frames earlier than ours (+42 / +48). The sound sequence from the fight menu to the faint matches
  within 1 frame (faint at menu +2810 ours / +2809 ROM): the ROM's faint is 1 frame earlier than the replayed press, and our press 37 frames after the faint was one frame
  short of the box's ready edge (+38) where the ROM's landed on it. A 1-frame edge, not a gate difference.
- **t9966 b3 (OFF, `full`, Dig turn with the foe's two Agility stat-ups): ROM press 17 earlier (+41 / +58), press 2 14 earlier.** Localized with a KEEP=1 re-run
  (`catcher-keep/t9966-off-full-3b`, deterministic, same press table): from our last menu A (engine 45045 / ROM 46692) the sounds are SE 239 (Agility) at +225 /
  +224, the second SE 239 at +500 / +496, faint +986 / +982 (no press in between): **the ROM takes 4 frames fewer from the fight menu to the faint (1 before the
  first Agility, 3 between the two Agility stat-ups, i.e. across the Dig charge turn into its hit turn)**; the faint box itself then lands 4 frames earlier relative to the
  replayed presses, so the ROM took a press at +41 that ours (a press at +36) missed, the faint box being ready at about +38. Presentation timing, a two-turn move,
  scene OFF; not placed more finely (no sound between).
- t9758 b3 (ON, Water Pulse crit confuses the foe, then its confusion KO): the ROM's faint is 5 frames later than ours from the menu (+1107 / +1102; +4 in the
  gap from SE 13 at +223 to the first SE 176 at +474 / +479, +1 more later), so the ROM took a press at +47 against ours +40. The same class as fcs2 / fcs3's Scene ON
  "ROM a few frames longer to the faint", on a confusion turn; not placed more finely.
- **t9856 b6 (OFF, Bind residual after a Dig charge turn): the one finding that touches trapping-move presentation.** Our press table and the ROM's differ at all
  three presses (the ROM's faint is later). Localized from the catcher's gap table (`catcher4/t9856-off-ws-6b/report.md`, "menu battle.fight -> SE_SUPER_EFFECTIVE
  5/21, +8", "SE_NOT_EFFECTIVE -> SE_SUPER_EFFECTIVE +8 at battle 6"): from the fight menu to the next sound the ROM is **+8 / +14 / +19 frames later on the three
  Dig charge turns that end in "hurt by BIND!"**, and -1 (the usual) on the turn of the same battle that has no Bind residual. So the residual-damage turn of a
  trapping move costs the ROM 8-19 more frames than ours with scene OFF, growing with each Bind turn. Not placed on a frame or print; **not checked** whether Fire Spin /
  Wrap residual turns do the same (no other trace here has a residual turn ending a faint-less stretch with a measured gap this large). Gameplay is unaffected (RNG at
  every later menu identical).
- Press 2 (the "Player defeated" box) only: t9837 b1 (OFF, faint at the same offset +397 both sides, but the ROM's VICTORY music starts 4 frames later after the
  first press and the ROM took the engine press 6 frames later at +117 against ours +109), t9837 b4 / t9843 b2 / t9965 b2 (-1 / +1 / 0: edge cases). Press 3 (the speech
  box): 16 / 61 differ, ROM earlier in 14 (-7..-21) — the known "via another press" class of fcs2 / fcs3.
- The three end-of-turn KO wins in the runs (t9914 b2 scene ON, t9843 b5 OFF, t9965 b3 OFF): press 1 and 2 the same as the constants (t9843 b5 +0 / +0).
- Apart from t9856 b6 (above), nothing in the win tails singles out the trap battles; press 3 differs in the same "via another press" way as elsewhere.

## Findings

- **Gameplay: none.** 1,583 action menus identical on the wfb2 / mtr17 / ldt1 / esp1 engine, 19 trapping-move wrap prints after an effectiveness line
  (Fire Spin, Wrap, Whirlpool, Bind; both scenes) with swaps and further battles after them. wfb2 is confirmed on whole games: nothing after a trap battle drifted.
- **No ROM desync, no driver stop, no tool failure.**
- **Presentation (not gameplay)**: two more instances of the "a few frames more / fewer from the fight menu to the faint" class, one in each direction (t9966 b3
  scene OFF Dig turn, ROM 4 frames fewer; t9758 b3 scene ON confusion turn, ROM 5 more); **t9856 b6 (OFF): ROM +8 / +14 / +19 frames after Dig charge turns
  that end in the Bind residual** (above), the only trapping-move presentation difference found; the summary-peek sound trio (third time: t9605, t9823, t9965); otherwise the
  fcs1-fcs3 classes.
- **Not covered**: Metronome (none in 230 scanned games), Clamp and Sand Tomb (no game), a crit message before the wrap print (wfb2's own "not measured"), Hydro
  Cannon / Frenzy Plant / Leech Life / Aeroblast of mtr17 (none appears in any `.lines.txt`).
- Wall: 270-609 s per 40-76k-frame trace at JOBS=2 beside four other lanes; the whole step 18:28-19:45 UTC.

## Evidence (fcs4)

- `.integration/evidence/fcs4/`: `traces/` and `more/` (json, lines.txt), `catcher/` (8), `catcher2/` (4), `catcher3/` (2), `catcher4/` (2), `catcher-keep/t9966-off-full-3b/` (frame
  stores kept), `scan/` (the seven scans), `winpress1-3.txt`, `rows.json`, `collect.py` / `menufaint.py` (helpers, not committed), `game/` (the pinned export), `run*.log`.

# fcs5: the same check after tbd1 / prs1 / mtr18 / tst1, on trap-residual battles (2026-12-13)

Fifth gameplay check on fresh synthetic games, mostly Scene OFF. Since fcs4 (engine 3dc55505d) master gained tbd1 (a trap residual after a message print holds +10 script
rows in Scene OFF and after a hidden Dig / Fly charge turn in Scene ON: Scene OFF battle lengths with trap residuals moved, so the post-battle VBlank RNG of such rounds
moved; docs/tbd1-trap-residual-after-charge.md), prs1 (double Perish faint rows), mtr18 (Volt Tackle / Powder Snow in Scene ON) and tst1 (render memo caches, summary tilemaps
built once, the `fadeRender` tile path: draft / swap fades and summaries). Question: does the ROM still agree at every action menu, above all over a trap-residual
battle and the swap and battle after it; and are fcs4's t9856 b6 +8 / +14 / +19 gaps gone? No `src/` change, no tool change.

- Engine under test: master **bd0a26be17d69fdce529877ad902d9df5f955770**, `git archive HEAD src tools/soak tools/compare package.json tsconfig.json` to
  `.integration/evidence/fcs5/game` (`GAME=`, `node_modules` linked). ROM: pokeemerald 83df84e40 via mGBA.
- Run: `GAME=... JOBS=2 KEEP=0 nice -n 10 tools/frame-catcher/run.sh .integration/evidence/fcs5/catcher TRACE TRACE` (four calls of two traces; JOBS=2 beside wbl1 and the
  make-up hunt, load 6-10). One KEEP=1 + `CATCHER_WATCH=1` re-run of t9856 (`catcher-keep`, JOBS=1).
- Seeds: not `--scan-only` (its `trapEff` is only a wrap print right after an effectiveness line). The traces of 10001-10060 (OFF winning-swap, 5 b), 10201-10240 (OFF full, 4 b),
  10101-10125 (ON winning-swap, 4 b) and 10301-10320 (ON coverage-fight, 4 b) were made (about 5 s each, `scanmk.sh`) and their `.lines.txt` grepped for "is hurt by
  BIND / WRAP / FIRE SPIN / WHIRLPOOL / CLAMP / SAND TOMB!" (`trapscan.py`; all in `.integration/evidence/fcs5/`, not committed): 15 of 60 OFF winning-swap games, 9 of 40
  OFF full, 3 of 25 ON winning-swap and 4 of 20 ON coverage-fight had a residual; 5 games also had a Dig / Fly turn in a battle with a
  residual (10045 OFF winning-swap, 10235 OFF full, 10305 and 10313 ON coverage-fight, 10125 ON winning-swap; the grep is per battle, not per turn). Residuals seen: Bind, Wrap, Fire Spin, Whirlpool (no Clamp or Sand Tomb again). The picked traces are those made.
- **t9856 is a re-make, not fcs4's file**: the same seed on today's engine (`--seed 9856 --scene off --policy winning-swap --battles 6 --max-frames 90000`; the default
  max-frames 60000 would cut it in battle 5). It plays the same six battles as in fcs4 (same text lines, Bind residual after Dig in b6, Wrap in b5).

## Traces and verdicts

Resid = battle (turns with the print are from the `.lines.txt`; "dig" = a Dig / Fly turn in the same battle). Menus = action menus compared (RNG compared + the driver-set
first turns); every run followed all its menus to `engine-trace-end`. Wall = seconds, engine + ROM + compare of the run (two at a time).

| Trace | Seed | Scene | Policy | Outcomes | Frames (engine / ROM) | Trap residual (battle, move) | A swap and a later battle after it | Menus (RNG + forced) | Followed | Gameplay verdict | Wall (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| t9856-off-ws-6b | 9856 | off | winning-swap | w w w w w w | 74,027 / 77,539 | b5 Wrap; **b6 Bind after Dig (2 turns), the fcs4 case** | b5 -> b6 | 113 (105+8) | 277 | identical | 428 |
| t10045-off-ws-4b | 10045 | off | winning-swap | w w w w | 60,000 / 62,439 (max-frames) | b2 Bind (+ Fly in b2) | b2 -> b3, b4 | 144 (139+5) | 289 | identical | 371 |
| t10016-off-ws-4b | 10016 | off | winning-swap | w w w w | 60,000 / 63,006 (max-frames) | b1 Bind, b2 Fire Spin | b1 -> b2 -> b3, b4 | 142 (137+5) | 308 | identical | 377 |
| t10044-off-ws-5b | 10044 | off | winning-swap | w w w w w | 56,603 / 59,091 | b1 Whirlpool, b5 Whirlpool | b1 -> b2..b5 | 117 (109+8) | 253 | identical | 331 |
| t10235-off-full-2b | 10235 | off | full | w l | 40,282 / 41,869 | b1 Bind (+ Dig / Fly in b1) | b1 -> b2 (lost) | 69 (67+2) | 224 | identical | 276 |
| t10208-off-full-3b | 10208 | off | full | w w l | 50,053 / 52,383 | b1 Fire Spin, b3 Wrap | b1 -> b2, b3 | 113 (108+5) | 288 | identical | 347 |
| t10305-on-cf-3b | 10305 | on | coverage-fight | w w w | 60,000 / 61,859 (max-frames) | b2 Wrap (+ Dig / Fly in b2), b4 Wrap (b4 begun, cut by max-frames) | b2 -> b3 | 103 (96+7) | 206 | identical | 498 |
| t10107-on-ws-4b | 10107 | on | winning-swap | w w w w | 59,522 / 61,545 | b2 Wrap | b2 -> b3, b4 | 99 (85+14) | 215 | identical | 422 |

- **No gameplay difference, no ROM desync, no driver stop**: 8 traces, **900 action menus** (both parties incl. bench, moves, PP, items; RNG compared at 846, set by the driver
  at 54), all followed to the end of the engine trace (2,060 menus incl. draft / swap / GO ON); 31 battles (29 won, 2 lost). Scene OFF 6 traces / 698 menus, ON 2 / 202.
  Policies winning-swap (5), full (2), coverage-fight (1); battle counts 2-6; the two `full` traces (draft summaries, swap screens, `battle.party` / `partySub` browsing:
  t10235 had 138 party-menu and 46 party-submenu menus) exercise tst1's summary / fade paths.
- **tbd1 holds on whole games**: 13 residual battles in these games (Bind 4, Wrap 5, Fire Spin 2, Whirlpool 2; 5 with a Dig / Fly turn in the same battle), a swap and
  later battles follow a residual battle in all 8 traces (t9856 b6, t10044 b5 and t10305 b4 are last); the RNG at every later menu is the ROM's. The out-of-battle VBlank draws after the longer
  battles agree.
- Text check: the differing stretches are the README's known noise (trainer speeches, the next battle's intro, the cut last turn) plus two classes also present in fcs4
  (`.integration/evidence/fcs4/catcher2/t9837`, `t9717`): ours-only "paralyzed X!" after "X's STATIC paralyzed ..." (t10045, t10044, t10208) and ours-only "... is disabled!"
  (t10305); not new.
- Picture / sound classes as fcs1-fcs4: 95-275 large picture differences per run (+ small; t10305 ON coverage-fight 1,226, its many animations), content 60-129 stretches,
  timing 138-211, 0 identical; **0 sound differences in all 8 runs** (no draft summary-peek trio this time, nor the YES/NO SE_SELECT); sound gaps (3,284 in 37 battles)
  90.0 % within 1 frame, 1.8 % off by 6+ (scene ON 89-94 %, OFF 86-90 %). Driver events: `rescue-a` once in t9856 and twice in t10305; `cursor-differs` once in t10235 (a
  `battle.party` steer, driver only).

## t9856 b6 (Bind after Dig): the +8 / +14 / +19 gaps

Method: the catcher's gap list (`timing.gaps` per stretch, `allgaps.py`) on this run and on fcs4's `catcher4/t9856-off-ws-6b`, the three Dig charge turns of battle 6 (the
stretches that end in "hurt by BIND!": menus 265, 267, 269 of the anchor list; engine frames 68,077 / 69,564 / 70,690). Game part of "menu battle.fight / previous sound -> next
sound", ROM minus ours:

| Turn | fcs4 (3dc55505d) | fcs5 (bd0a26be1) |
|---|---|---|
| Bind turn 1 (charge print -> residual -> next turn's first sound) | +8 | **-3** |
| Dig turn 2 (DRAGONBREATH missed -> residual -> ...) | +13 | **+3** |
| Dig turn 3 (DRAGONBREATH missed -> "The sandstorm rages." -> residual -> hit) | +18 | **+18** |

- **Two of the three are gone** (-3 and +3 are within the usual few frames; the second SE of the first turn now lands -2 frames from the ROM's against +9 before): tbd1 works
  on the charge print -> residual and "missed" -> residual turns.
- **The third is not: +18 remains** (the Dig hit SE at engine +628 / ROM +648 from the fight menu, the same +20 as in fcs4; the turn's end then +24 at the next SE 9). **Localized**
  (KEEP=1 re-run, deterministic, same numbers; contact sheets `peek-a/b/c/d.png`): from the menu the engine and the ROM agree up to "The sandstorm rages." (text start engine
  +324 / ROM +324..+328, glyphs visible engine 71,014 / ROM 74,338); then **"PUPITAR is hurt by BIND!" starts 122 frames after the sandstorm print on the engine (71,136) and 138
  on the ROM (74,476)**: the ROM's sandstorm -> trap-residual gap is 16-20 frames longer, scene OFF. The ROM's own gaps from a print to the residual: charge print -> residual 131,
  "attack missed!" -> residual 133, "The sandstorm rages." -> residual 138 (text-start frames from `rom/timeline.json` texts, turns of menus 265 / 267 / 269). The turn of menu 267
  has the same shape at its end ("Foe ONIX used SANDSTORM! | A sandstorm brewed! | The sandstorm rages. | hurt by BIND!"): sandstorm -> residual about 118 (engine, 15-frame
  sampling) against 138 (ROM), and that stretch is still +24 frames longer on the ROM (it was +34). So **a trap residual that directly follows the weather residual print
  ("The sandstorm rages.", Pupitar takes no damage) is still about 16-20 frames short on the engine, Scene OFF**; tbd1's `messageBeforeTurnTrapTick` /
  hold list names the charge print, the Dig / Fly hit print and the trapping move's own print, not a weather print. Not checked: Hail ("pelted"), buffeting sandstorm damage
  before a residual, Scene ON. No lab row for it in `tools/battle-lab/tbd1-*.json`. Candidate follow-up (presentation timing only, a +16..+20 frame hold).
- Win tail of b6: press 1 / 2 / 3 all "other" (the ROM took the replay of an earlier engine press: engine +40 / +101 / +189, ROM +47 / +103 / +194), i.e. the ROM's faint
  is about 6-7 frames later relative to the replayed presses, which is the +18 / +24 chain above after the faint's own offset; the other five wins of the trace: the same press at +2 / +4 / +1 / +7 / ... (b1-b2 +2, b3 +4, b4 +1, b5 +7 on all three presses).
- No other trace shows a gap that large on a trap-residual turn: the game-part gaps of 6 or more in the other seven runs are t10045 b2 +8 (menu -> SE_NOT_EFFECTIVE on a Fly turn
  in b2 after "The sandstorm subsided." and Static; not a residual turn), t10016 b5 +38 (SE_NOT_EFFECTIVE -> SE_M_STAT_INCREASE, a battle without residual), t10305 b1 +8 and b3
  -6 (ON, SE_M_BIND -> SE_M_HAZE), t10107 b1 +10 / -10 (SE_EFFECTIVE -> SE_M_VITAL_THROW2 -> SE_NOT_EFFECTIVE, one move), t10044 b1 -7, and the fade / ball-tray / victory-music classes. Residual turns of Bind
  after Dig / Fly (t10045 b2, t10235 b1, t10305 b2 ON), Fire Spin, Whirlpool and Wrap (both scenes) show no gap of 6 or more. Whether t10016 b5's +38 is a new class was not looked at. t9856 b5 (the Dig turn with "hurt by poison!" before the winning hit, not a trap residual) has menu -> SE_EFFECTIVE -6 and
  win presses +7: the same numbers in fcs4 (-6 at the same stretch), so tbd1 did not change it; a poison residual after a Dig charge is a possible sibling of the trap case (not looked at).

## The win tails (press identity)

`winPress.py` over the 8 runs (29 won battles, all direct kills; the three presses after the last faint: box, "Player defeated", speech): the ROM took the replay of the
same engine press in **28 / 29 first, 28 / 29 second, 25 / 29 third**; the constants are the usual +2 (OFF), +1..+2 (ON). The exceptions: t9856 b6 (above: presses 1, 2, 3); press 3
only: t10045 b4 (ROM -16 frames), t10016 b1 (-18), t10107 b4 ON (-14): the known "via another press" class of fcs2-fcs4. No end-of-turn or Future Sight win in these traces
(`winPress.txt`).

## Findings

- **Gameplay: none.** 900 action menus identical on the tbd1 / prs1 / mtr18 / tst1 engine, both scenes, three policies, 13 trap-residual battles (Bind, Wrap, Fire Spin,
  Whirlpool) with swaps and further battles after them, two `full` traces through the draft / swap summaries and fades. tbd1's moved Scene OFF battle lengths are confirmed on
  whole games (no RNG drift at any later menu).
- **No ROM desync, no driver stop, no tool failure.**
- **fcs4's t9856 +8 / +14 / +19: two of three gone; one +18 remains, localized** to the gap from "The sandstorm rages." to "hurt by BIND!" (engine 122, ROM 138 frames; scene OFF;
  a weather print before the residual is not in tbd1's list). Presentation timing, not gameplay; **not fixed here** (no `src/` change).
- Not covered again: Metronome, Clamp, Sand Tomb, Hail / Scene ON weather before a residual, a trap residual that is a crit-message or after a faint; mtr18's Volt Tackle /
  Powder Snow and prs1's double Perish did not appear in any `.lines.txt` of the 8 traces (`grep -i "volt tackle|powder snow|perish"`, not run on the other ~145 made games).
- Wall: 354-505 s per 40-74k-frame trace at JOBS=2 beside two other lanes; the step 23:03-00:0x UTC; the seed scans (5 s per trace, 3 at a time) ran 23:05-23:15.

## Evidence (fcs5)

- `.integration/evidence/fcs5/`: `traces/` (the eight traces, json + lines.txt), `catcher/` (reports, summary.md), `catcher-keep/t9856-off-ws-6b/` (frame stores kept),
  `peek-a.png` .. `peek-d.png` (contact sheets of the b6 turns 3 and 2), `scan/` (the 145 made scan traces), `winpress.txt`, `scanmk.sh` / `trapscan.py` / `allgaps.py` / `gaps.py` /
  `textstarts.py` (helpers, not committed), `game/` (the pinned export), `run1..5.log`.

# fcs6: the same check after rhd1 / rhd2 (gBattleMoveDamage left by the AI), on later challenges (2026-12-14)

Sixth gameplay check on fresh synthetic games, now on **later challenges** (the AI flags depend on the win streak). Since fcs5 (engine bd0a26be1) master gained rhd1
(the switch precheck's `AI_TypeCalc` scratch reaches the action phase at AI mask 0) and rhd2 (the AI scripts' `AI_CalcDmg` / type-probe scratch reaches it at masks 1 and 7):
a King's Rock check after a stale damage flag (a Future Sight hit the turn before) draws `Random()` like the ROM, and the Scene ON status-move animation damage argument
carries the scratch (`docs/parity-mac/round-hunt-20261214.md`). Question: does the ROM still agree at every action menu, above all on challenges 2-4 (mask 1 / mask 7)
and over Future Sight turns? No `src/` change; one tool fix (below).

- Engine under test: master **82ca6d2af** (`git archive 82ca6d2af src tools/soak tools/compare package.json tsconfig.json` to `.integration/evidence/fcs6/game`, `GAME=`,
  `node_modules` linked). ROM: pokeemerald 83df84e40 via mGBA.
- Run: `GAME=... JOBS=2 KEEP=0 nice -n 10 tools/frame-catcher/run.sh .integration/evidence/fcs6/catcherN TRACE...` (four calls of 4, 7, 2 and 2 traces; JOBS=2 beside wbl2, tbd3b
  and the supervisor's pinned ROM replay; load average 7-17).
- **Challenge / streak options exist**: `makeTrace.mjs --start-streak N` (a multiple of 7; opl) starts the Level 50 round with that active win streak and the catcher writes it to
  the ROM's save (`romRun.py` "start streak" set-up line), so no 21-battle climb is needed. The AI mask is `challengeNum = streak / 7` (`battle_factory.c:889-911`):
  streak 14 = challenge 2 and 21 = challenge 3 (mask 1), 28 = challenge 4 (mask 7); the Factory Head (battle 7 at streak 14) also runs mask 7. A streak-N game keeps that
  streak for its whole first round. Policies: winning-swap (ws), full, coverage-fight (cf).

## Tool fix: `engineStates.mjs` ignored the trace's start streak

First run (`catcher1`, t11234 / t11275 at streak 21): **both "DIFFERENT" at menu 0, every menu** (ours species 281 / ROM 372, different parties, turnNumber 64557 / 6704). Not a game
difference: `engineStates.mjs` built its `FactorySession` without `startStreak` (and without `level` / `openLevel`), i.e. it replayed a fresh challenge-0 game; `engineRun.mjs` (the
picture run, and the ROM's staging) had them since opl. The set-up list of the same run already read "engineTurnNumber 6704" = the ROM side's. Fixed in `tools/frame-catcher/engineStates.mjs`
(the three options, as in `engineRun.mjs`), commit **de54a7e95**; the fixed tool agrees with the ROM on all 15 traces below. **Any earlier gameplay verdict of a
start-streak / Open Level trace from `run.sh` was a false "DIFFERENT" for the same reason** (not checked which, if any, were made). No test pins it (a test run is outside this step's rules).

## Traces and verdicts

Seeds from `--scan-only` scans (`scan/A..F.txt`: OFF ws streak 14 / 21 / 28, ON ws streak 28 / 14; `futureSightHit=yes` in 5 of 100 streak-21 and 2 of 100 ON streak-28 games, 1 of 24 and 0 of 100 in OFF streak-28 games, none in the 24 OFF streak-14 and the 100 ON streak-14 games), plus a hunt (`hunt/krhunt.sh`, seeds 11701-11800 at streak 21: King's Rock holders per side from the engine's party dump, Future Sight text from `.lines.txt`): t11713 / t11722 are
from it (Future Sight hits, a foe King's Rock holder on the bench or active); the last four are short extras for coverage of the policies and the Head. King's Rock = item 187 (Shell Bell 219
is a different case: a Future Sight hit sets `shellBellDmg = IGNORE_SHELL_BELL`, no draw).

| Trace | Seed | Scene | Policy | Streak (challenge, mask) | Outcomes | Future Sight lines ("took the FUTURE SIGHT") | King's Rock holders (party; active at some menu) | Menus compared (RNG + driver-set) | Menus followed | Gameplay verdict | Sound diffs | Wall (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| t11234-off-ws-s21-5b | 11234 | off | ws | 21 (3, 1) | w w w w w | 1 (b5, foe Xatu on Blastoise) | none (Shell Bells only) | 138 (117+21) | 285 | identical | 0 | 400 |
| t11275-off-ws-s21-5b | 11275 | off | ws | 21 (3, 1) | w w w w l | 1 (b3, foe Xatu) | foe Crobat, player Breloom: both active | 89 (77+12) | 208 | identical | 0 | 317 |
| t11258-off-ws-s21-3b | 11258 | off | ws | 21 (3, 1) | w w l | 3 (b2, foe Xatu, Exeggutor / Venusaur) | none | 189 (186+3) | 375 | identical | **2** | 469 |
| t11713-off-ws-s21-5b | 11713 | off | ws | 21 (3, 1) | w w w w w | 3 (b2, foe Xatu x3 incl. Wish turns) | foe Aerodactyl, foe Breloom (active) | 84 (77+7) | 199 | identical | 0 | 358 |
| t11722-off-ws-s21-5b | 11722 | off | ws | 21 (3, 1) | w w w w w | 1 (b5, foe Xatu on Flareon) | foe + player Aerodactyl (active) | 78 (70+8) | 207 | identical | 0 | 329 |
| t11104-off-ws-s28-3b | 11104 | off | ws | 28 (4, 7) | w w l | 1 (b1, foe Whiscash) | player Dodrio (active) | 59 (54+5) | 146 | identical | 0 | 229 |
| t11901-off-full-s28-4b | 11901 | off | full | 28 (4, 7) | l | 0 | none | 23 (21+2) | 69 | identical | 0 | 117 |
| t12101-off-full-s21-4b | 12101 | off | full | 21 (3, 1) | l | 0 | - | 30 (28+2) | 77 | identical | 0 | 113 |
| t12102-off-cf-s28-3b | 12102 | off | cf | 28 (4, 7) | l | 0 | - | 67 (66+1) | 130 | identical | 0 | 175 |
| t11002-off-ws-s14-7b | 11002 | off | ws | 14 (2, 1) | w w w w w l | 0 | none | 114 (104+10) | 280 | identical | 0 | 381 |
| t11009-off-ws-s14-7b | 11009 | off | ws | 14 (2, 1; b7 = Factory Head, mask 7) | w w w w w w w | 0 | none | 85 (77+8) | 221 | identical | 0 | 386 |
| t11510-on-ws-s28-4b | 11510 | on | ws | 28 (4, 7) | w w w w | 2 (b3, foe Whiscash on Salamence, which fainted) | none | 122 (113+9) | 262 | identical | 0 | 693 |
| t11564-on-ws-s28-3b | 11564 | on | ws | 28 (4, 7) | w w l | 1 (b2, foe Whiscash) | none | 34 (30+4) | 104 | identical | 0 | 361 |
| t11911-on-ws-s21-4b | 11911 | on | ws | 21 (3, 1) | w w l | 0 | none | 74 (67+7) | 164 | identical | 0 | 445 |
| t11951-on-cf-s14-3b | 11951 | on | cf | 14 (2, 1) | w w w | 0 | foe Hitmonchan (active) | 78 (72+6) | 167 | identical | 0 | 482 |

Menus compared = action menus (both parties incl. bench, moves, PP, items, status, stat stages, RNG at the turn's start); menus followed = every menu the ROM driver followed to `engine-trace-end`
(draft, swap, GO ON, battle). Wall = engine + ROM + compare of the run. "Menus compared (RNG + driver-set)": RNG compared / set by the driver on a battle's first turn.

## Findings

- **Gameplay: no difference.** 15 traces (OFF 11, ON 4; winning-swap 11, full 2, coverage-fight 2), 55 battles (46 won, 9 lost), **1,264 action menus identical** (RNG compared at 1,159, set by the driver at
  105), 2,894 menus followed to the end, no ROM desync, no driver stop. Mask 1 (challenges 2 and 3): 10 traces; mask 7 (challenge 4): 5 traces, plus the Factory Head (mask 7) in t11009 b7, which that game won.
  70 ROM party records were unreadable at a menu (mid-encryption reader artifact, the README's note; their species / item / moves / PP skipped at that menu only).
- **The new rule itself was not exercised by any whole game.** What rhd1 / rhd2 change needs a King's Rock holder as the *first action of a turn* using a move that deals no damage (Detect, a
  status move) at a target whose special-status damage flag is stale from a Future Sight hit the turn before. In the 8 Future Sight games the first actor after each hit (read from `.lines.txt`: Heracross,
  Exeggutor, Ludicolo, Exploud, Metagross, Xatu, Golem, Nidoking, Fearow, Electabuzz, ...) was never a King's Rock holder (t11713 / t11722 had foe holders, active in other turns). A second hunt (`hunt/krhunt2.py`, OFF ws streak 21,
  seeds 12001-12061, 5 battles, first actor after a hit checked against the party's King's Rock species) found 6 Future Sight hits with a next first actor and none a holder. So this check **neither confirms
  nor contradicts** rhd1 / rhd2 on whole games: their proof stays the ROM labs and round replays of those steps. It shows that nothing around the change (mask 1 / 7 turns, the
  precheck scratch, Scene ON status moves in 4 traces, a Future Sight turn in 8 games) broke an ordinary battle's RNG chain: the RNG at every later menu is the ROM's.
- **Tool bug found and fixed** (above): `engineStates.mjs` dropped `startStreak` / `level` / `openLevel`.
- Sound / picture: only the known classes (content and timing stretches, 0 identical, as fcs1-fcs5; ON t11564 1,900 picture differences, its animations). **Sound
  differences: 2 in 15 runs**, both in t11258 b2: the ROM ducks MUS_VS_TRAINER in the `battle.fight` stretch (ROM frame 39495) where ours does it in the following `battle.party` stretch (engine frame 38735): the same
  duck on the other side of a fight -> party menu change in a battle that holds a long Future Sight turn string; not looked at further (presentation timing around a menu, no gameplay effect). Sound gaps 74.7-94.9 % within 1 frame, 0.3-5.9 % off by 6+ per run (small traces vary most).
- Not covered: a King's Rock holder acting first after a Future Sight hit (needs a targeted hunt or a catcher on a mechanic-lab start); mask 7 beyond 3 battles (the winning-swap policy mostly loses to challenge-4 teams: 11510 won 4, the others lost in 1-3); Doom Desire; Shell Bell with Future Sight (no draw).

## Evidence (fcs6)

- `.integration/evidence/fcs6/`: `traces/` (the 15 traces, json + lines.txt; t11241 / t11296 were made, checked and not run), `catcher1/` (the two false "DIFFERENT" runs before the tool fix, kept as the evidence of it), `catcher2..5/` (reports, summary.md; the 15 valid runs),
  `scan/` (A..F), `hunt/` (`krhunt.sh`, `krhunt2.py` logs, candidate games), `st/`, `collect.py` / `fsnext.py` (helpers, not committed), `game/` (the pinned export), `run1..5.log`.
- Step times: 16:26-17:40 UTC.

# fcs7: the same check after tbd3 / tbd3b / tbd4 (battle-length presentation rules), 2026-12-14

Seventh gameplay check on fresh synthetic games. Since fcs6 (engine 82ca6d2af) master gained presentation-timing rules that change battle lengths (`docs/tbd1-trap-residual-after-charge.md`
sections tbd3, tbd3b, tbd4): Scene OFF foe-first print behind a wrap tick (-4 rows), Scene ON poison / burn tick after a player's charge print (-3), the Fly / Sky Attack charge-print lead, a hidden
holder's Leftovers print behind a foe poison tick (+12), the wrap tick behind a poison / Toxic / burn tick (+9, both scenes), the locked Dive strike print after a Rest + Chesto Berry turn. Battle length moves
the post-battle VBlank RNG. Question: does the ROM still agree at every action menu, above all in the battles that follow a battle with those turns? No `src/` change, no tool change.

- Engine under test: master **55f51f0f7** (`git archive 55f51f0f7 src tools/soak tools/compare package.json tsconfig.json` to `.integration/evidence/fcs7/game`, `GAME=`). ROM: pokeemerald 83df84e40 via mGBA.
- Run: `GAME=... JOBS=2 KEEP=0 nice -n 10 tools/frame-catcher/run.sh .integration/evidence/fcs7/catcher TRACE...` (four calls; the load average was 11-14 from other lanes and JOBS=2 was briefly exceeded when a call was added).
- **Menus compared are the same as fcs6**: at every battle action menu both parties (incl. bench), moves, PP, items, status, stat stages and RNG; the driver sets gRngValue at a battle's first turn
  ("forced"), so a post-battle RNG drift from a length difference is masked at that menu and only shows at a later non-first turn (RNG compared there). This is mainly a timing check of the rule turns
  plus RNG at the later turns.

## Traces and verdicts

Seeds from `--scan-only` scans (`scan/`, about 300 made traces; 105 scans at streak 0, 65 at streak 14 / 28), classified turn by turn from the `.lines.txt` text (`classes.py`: tick>trap, charge>tick, charge>trap, trap>later move,
tick>leftovers). A turn with a poisoned *and* trapped mon (tbd4) is rare: a hunt (OFF seeds 14001-14070, ON 14101-14160) found t14015 and t14110. Leftovers appears only from streak 14 (the scan column was swapped
to Leftovers in a scratch copy). Policies: winning-swap (ws), full, coverage-fight (cf). More traces than the brief's ~10 were run (7 OFF, 9 ON; 4 at streak 14 / 28): the ON poison / Leftovers shapes are thin.

| Trace | Seed | Scene | Policy | Outcomes | Frames (ours / ROM) | Menus compared (RNG + driver-set) | Menus followed | Gameplay verdict | Sound diffs | Why chosen |
|---|---|---|---|---|---|---|---|---|---|---|
| t13028-off-winning-swap-s0-5b | 13028 | off | winning | w w w w l | 75,185 / 78,406 | 170 (163+7) | 338 | identical | 0 | scan seed (trapping move + poison / burn columns); no rule-shaped turn occurred (ordinary OFF path, 5 battles) |
| t13035-off-winning-swap-s0-5b | 13035 | off | winning | w w w w w | 62,919 / 65,342 | 119 (110+9) | 259 | identical | 0 | Dig + Whirlpool (charge>trap x5, trap>later move x3); b4 rule turns, then b5 |
| t13042-off-winning-swap-s0-5b | 13042 | off | winning | w w l | 30,608 / 32,147 | 52 (48+4) | 130 | identical | 0 | Dig + Wrap (charge>trap x4, trap>later move x2) in b1, then b2 / b3; Rest + Chesto |
| t13111-off-full-s0-5b | 13111 | off | full | w l | 31,576 / 32,406 | 74 (72+2) | 150 | identical | 0 | full policy; foe Rest + Chesto, Fly (Murkrow, b1) ; no tick/trap turn |
| t13419-off-winning-swap-s14-5b | 13419 | off | winning | w w w w w | 43,733 / 45,791 | 79 (71+8) | 183 | identical | 0 | streak 14; a Croconaw / Masquerain Intimidate KO stretch (text matched charge>tick) |
| t13502-off-winning-swap-s28-5b | 13502 | off | winning | w w w w w | 50,301 / 52,596 | 71 (59+12) | 201 | identical | 0 | streak 28; Shuckle Dig + burn + Leftovers (charge>tick, tick>leftovers) |
| t14015-off-winning-swap-s0-5b | 14015 | off | winning | w w w w w | 65,437 / 69,821 | 133 (122+11) | 291 | identical | 0 | hunt: poisoned Magby under Tentacool Wrap (tick>trap x4) + Dive / Fire Spin + burn |
| t13215-on-winning-swap-s0-4b | 13215 | on | winning | w w w w | 72,580 / 74,661 | 112 (107+5) | 253 | identical | 0 | ON ws scan seed; no rule turn occurred |
| t13308-on-coverage-fight-s0-4b | 13308 | on | coverage-fight | w w l | 79,669 / 81,644 | 132 (119+13) | 258 | identical | 0 | ON cf: Clamperl Dive + foe poison (charge>tick x3), Rest + Chesto |
| t13309-on-coverage-fight-s0-4b | 13309 | on | coverage-fight | w w w | 90,000 / 92,668 | 189 (185+4) | 354 | identical | 1 | ON cf: Masquerain Intimidate then poison tick (charge>tick text) |
| t13315-on-coverage-fight-s0-4b | 13315 | on | coverage-fight | w w l | 48,759 / 50,154 | 70 (65+5) | 148 | identical | 0 | ON cf scan seed; no rule turn |
| t13611-on-winning-swap-s14-4b | 13611 | on | winning | w w w l | 73,679 / 76,052 | 107 (102+5) | 238 | identical | 2 | ON streak 14: foe Cloyster Dive + Leftovers + player poison tick |
| t13632-on-winning-swap-s14-4b | 13632 | on | winning | l | 22,840 / 23,547 | 39 (33+6) | 88 | identical | 0 | ON streak 14: poison tick then Leftovers (tick>leftovers x3) + Dive |
| t14110-on-winning-swap-s0-4b | 14110 | on | winning | w w w w | 60,609 / 63,226 | 107 (100+7) | 235 | identical | 0 | hunt ON: Furret poisoned and WRAPPED by Tentacool (tick>trap x2) |
| t13313-on-coverage-fight-s0-4b | 13313 | on | coverage-fight | l | 22,001 / 22,740 | 44 (43+1) | 94 | identical | 0 | ON cf scan seed; no rule turn (lost b1) |
| t14121-on-winning-swap-s0-4b | 14121 | on | winning | w w w l | 58,365 / 60,258 | 101 (95+6) | 220 | identical | 0 | ON hunt seed; no rule turn; Rest + Chesto |

Totals: 16 traces (OFF 7, ON 9), 57 battles (48 won, 9 lost), **1,599 action menus identical** (RNG compared at 1,494, set by the driver at 105), 3,440 menus followed to the end, no ROM desync, no driver stop.
Streak 14 / 28 traces: t13419, t13611, t13632 (14), t13502 (28). Rule-shaped turns (text) in a battle that was followed by a swap and a later battle: t13035 (b4, then b5), t13042 (b1), t14015 (b1, b2), t13502 (b1),
t13308 (b1, b2), t13611 (b3, then b4), t14110 (b2, then b3 / b4), t13419 (b2): all later menus identical, RNG compared at their non-first turns.

## Rule turns and the sound rows around them

`tickturns.py` lists each text-classified turn with its stretch's length (ours / ROM), the sum of the sound gaps in it ("net", ROM minus ours, game + driver parts) and its largest gap. From `tickturns-all.txt` / `gaps6-all.txt`
(gaps of 6+ frames; every other gap at these turns is within 5):

- **tbd4, wrap tick behind a poison tick, OFF (t14015 b2, 4 turns)**: stretch lengths differ by +1 / +1 / +302 (a KO stretch, the known press-identity class) / -4, net +0 / +0 / +1 / +1, largest gap -1 or 0. Exact.
- **tbd4, ON (t14110 b2)**: Furret poisoned and WRAPPED: the turn net +6 with the +6 at SE_EFFECTIVE -> SE_M_TOXIC (a critical-hit SE before the tick; ROM later), then the KO / swap stretch net +1. The wrap tick itself is within 5.
- **tbd3b, Leftovers behind a foe poison tick, ON (t13632 b1, 3 turns)**: nets +2 / +1 / +4, largest gap +4 / -1 / -2. Exact. **OFF with burn (t13502 b1, Shuckle dig + burn + Leftovers)**: net +7, largest gap +5 (SE_EFFECTIVE -> SE_SUPER_EFFECTIVE, before the tick); the stretch +9 frames.
- **tbd3, tick after a charge print**: ON t13308 b1 net +2 (largest -2); t13308 b2 net +19 / +16 at SE_FAINT -> SE_BALL_TRAY_ENTER (a KO stretch through another press, the known class); OFF t14015 b1 Dive + burn net +0 (largest -1).
- **tbd1 / trap-after-charge (OFF, t13035 / t13042 / t14015)**: nets -1 .. +5, largest gaps -2 .. +4 (+19 at one SE_FAINT -> SE_BALL_TRAY_ENTER KO stretch, known).
- **Fly (t13111 b1, Murkrow, OFF)**: no gap of 6+ in the Fly turn. **Sky Attack**: not in any trace. **Rest + Chesto**: foe Rest + Chesto turns occurred in 5 traces (t13042, t13111, t13308, t13611, t14121), all
  identical; I did not isolate a locked-Dive-strike-after-it turn (none read), so that rule is not covered by this check.
- Known classes seen again, unchanged: SE_FAINT -> SE_BALL_TRAY_ENTER through another press (t13308 b2 +16, t14015 b1 +19, t13419 b2 -15), +302 KO stretches, multi-hit and draft / swap-screen fade gaps.

## Findings

- **Gameplay: no difference.** All 16 traces identical at every menu; the RNG at every later non-first menu is the ROM's, including after the battles whose length the new rules changed.
- **One timing gap in a turn shape the new rules do not cover: t13611 b3 (Scene ON, streak 14), turn at engine frame 47087 (stretch 147, ROM 48498-49599).** The foe's Cloyster dives ("hid underwater!"), the player's poisoned Wailmer
  attacks (EARTHQUAKE misses), then **"Foe CLOYSTER's LEFTOVERS restored its HP a little!" comes BEFORE "WAILMER is hurt by poison!"** (the hidden foe heals first; the player's tick second) and Wailmer faints. SE_M_DIVE -> SE_M_TOXIC (SE 233
  at engine 47169 / ROM 48582, then the poison tick SE 148 x6 at engine 47706 / ROM 49131): our gap is **537 frames, the ROM's 549: ROM +12** (game part, no press involved). The sounds before it match within 1 frame (SE 162 at +31 / +32 from the stretch start). Same shape in
  t13632 b1 (frame 20403: Dive, then the tick, then Leftovers) is exact (-1), so the +12 is specific to the order Leftovers (hidden foe holder) -> the *player's* poison tick: the tbd3b rule models tick -> Leftovers; this is its mirror, ROM later by the same 12. No
  press, no RNG: a presentation gap of the same size as tbd3b's +12. Not fixed (outside this step). Visible-holder turns in the same trace (frames 44484, 45823: Leftovers then the player's tick, foe not hidden) have no gap of 6+.
- **t13309 b2 (ON, streak 0), frame 44842**: the same kind of sound-only gap at SE_M_STAT_DECREASE (Masquerain's Intimidate on drag-in) -> SE_M_TOXIC (the poison tick) **ROM +15 frames** (engine 45704 / ROM 47042 vs the sound before it -4); the stretch +13 net. Its text matched `charge>tick` only through the cumulative text of a locked
  turn; the shape is "Intimidate print, then the switch-in mon's own poison tick". It did not recur in the other 15 traces (t13419 b2 has Intimidate on a KO stretch: SE_FAINT -> SE_BALL_TRAY_ENTER -15 via another press).
- Sound differences: 3 in 16 runs. t13309: one missing YES / NO SE_SELECT (SE 5) at `field.yesno` after battle 3 (ROM only, frame 85575; not looked at further). t13611: the BGM duck (id 476, fainted Wailmer's cry) the ROM undoes in the `battle.fight`
  stretch (ROM frame 49310) and ours in the following `battle.party` stretch (frame 47886): the same 97 frames after the cry in both, only the stretch boundary differs (the KO stretch +302, press identity class), as fcs6 t11258.
- Sound gaps 85.5-94.4 % within 1 frame per run, 0-13 gaps off by 6+; 0 identical stretches (the known picture / timing classes, as fcs1-fcs6).
- Not covered: Sky Attack, a locked Dive strike after a Rest + Chesto turn, and any rule turn in a battle that is followed by a battle beyond 5. The two gaps above are the open items.

## Evidence (fcs7)

- `.integration/evidence/fcs7/`: `traces/` (the 16 traces, json + lines.txt), `catcher/` (reports, summary.md, per trace gameplay.json / findings.json / engine+rom timeline.json), `scan/` (about 300 made scan traces, S1..S5 scan-only outputs), `game/` (the pinned export), `mt/` (Leftovers scan copy),
  `run1..4.log`, helpers (`classes.py`, `tickturns.py`, `tickgaps.py`, `table.py`, `collect.py`, `scanall.sh`, `grepscan.py`; not committed), `tickturns-all.txt`, `gaps6-all.txt`, `table.txt`.
- Step times: 20:41-22:00 UTC (fcs7).

# fcs8: the same check after tbd5 / tbd6 (Earthquake-miss Leftovers, Rest + Chesto Dive, Ingrain heal rows), 2026-12-15

Eighth gameplay check on fresh synthetic games. Since fcs7 (55f51f0f7) master gained tbd5 (a hidden holder's Leftovers print after its own Earthquake miss, ON +12 / OFF -6; the OFF Dive charge print after a foe's Rest + Chesto;
the poison tick behind an Ingrain heal, +8, both scenes) and tbd6 (the Ingrain heal after a non-hit move's print: OFF +14 rows after ButItFailed, +9 after other prints; ON the INGRAIN_HEAL animation 2 rows later), all in
`docs/tbd1-trap-residual-after-charge.md`. Battle length moves the post-battle VBlank RNG. Question: does the ROM still agree at every action menu, above all in the battles that follow a battle with those turns? No `src/` change, no tool change.

- Engine under test: master **4f2e402c4** (`git archive 4f2e402c4 src tools/soak tools/compare package.json tsconfig.json` to `.integration/evidence/fcs8/game`, `GAME=`). ROM: pokeemerald 83df84e40 via mGBA.
- Run: `GAME=... JOBS=2 KEEP=0 nice -n 10 tools/frame-catcher/run.sh .integration/evidence/fcs8/catcher TRACE...` (two calls, 10 + 5 traces; 348-666 s per trace).
- **Menus compared are the same as fcs6 / fcs7**: at every battle action menu both parties (incl. bench), moves, PP, items, status, stat stages and RNG; the driver sets gRngValue at a battle's first turn, so a post-battle RNG drift from a
  length difference is masked at that menu and shows only at a later non-first turn (RNG compared there). Mainly a timing check of the rule turns plus the RNG at the later turns.

## Traces and verdicts

Seeds from about 700 `--scan-only` seeds (12 scans; `scan/`), with a scratch copy of `scanLines.mjs` adding per-battle columns (Ingrain user / Ingrain heal / Ingrain with a failing move / poison / Toxic / Leftovers holder /
Earthquake user / Earthquake miss before Leftovers / Dive / Sky Attack / Chesto / Rest + Dive), then each made trace's `.lines.txt` was classified turn by turn (`classes.py`). Policies: winning-swap (ws), full, coverage-fight (cf).
Streaks 0 / 14 / 28. More traces than the brief's ~10 were run (15: 10 OFF, 5 ON; 13 reached a swap and a later battle after a rule-shaped battle; 9 at streak 14 / 28).

| Trace | Seed | Scene | Policy | Streak | Outcomes | Frames (ours / ROM) | Menus compared (RNG + driver-set) | Menus followed | Gameplay verdict | Sound diffs | Why chosen |
|---|---|---|---|---|---|---|---|---|---|---|---|
| t15013-off-winning-swap-s0-5b | 15013 | off | ws | 0 | w w w w w | 69,920 / 73,050 | 158 (149+9) | 326 | identical | 0 | Lileep Ingrain (heal after prints and after ButItFailed) vs a confused Fly user |
| t15024-off-winning-swap-s0-5b | 15024 | off | ws | 0 | w w w w w | 59,550 / 62,360 | 137 (127+10) | 279 | identical | 0 | Lileep Ingrain heal after prints (3) and a failing move; poison |
| t15081-off-winning-swap-s0-5b | 15081 | off | ws | 0 | w w w w w | 71,396 / 74,545 | 150 (133+17) | 309 | identical | 0 | the most Ingrain-heal turns (32: 20 after prints, 12 after failed moves), a confused Fly user |
| t15218-off-winning-swap-s14-5b | 15218 | off | ws | 14 | w w w w w | 73,638 / 76,009 | 119 (106+13) | 262 | identical | 0 | b3: Earthquake miss then Leftovers (4) and foe Rest + Chesto + Dive (tbd5b) |
| t15250-off-winning-swap-s14-5b | 15250 | off | ws | 14 | w w w w w | 86,049 / 89,294 | 186 (180+6) | 374 | identical | 0 | Dive + Chesto + Leftovers (20 dive+lefty turns) |
| t15279-off-winning-swap-s14-5b | 15279 | off | ws | 14 | w w w w w | 55,602 / 58,367 | 101 (92+9) | 247 | identical | 0 | b4: the player's Earthquake misses a hidden Leftovers holder (tbd5a OFF) |
| t15285-off-winning-swap-s14-5b | 15285 | off | ws | 14 | w w w w w | 69,568 / 72,672 | 104 (97+7) | 263 | identical | 0 | b3: two Earthquake-miss > Leftovers turns, then b4 / b5 |
| t15449-off-coverage-fight-s28-5b | 15449 | off | cf | 28 | w w w w l | 82,764 / 85,708 | 173 (166+7) | 354 | identical | 2 | streak 28; b4 poison tick then Ingrain heal (tbd5c), Leftovers |
| t15518-off-full-s14-4b | 15518 | off | full | 14 | w w w l | 74,227 / 77,338 | 144 (135+9) | 378 | identical | 0 | full policy, streak 14; Ingrain / poison / Toxic scan seed |
| t15609-on-winning-swap-s14-4b | 15609 | on | ws | 14 | w w w w | 63,776 / 65,347 | 97 (90+7) | 213 | identical | 0 | ON streak 14, Leftovers / poison / Toxic scan seed |
| t15621-on-winning-swap-s14-4b | 15621 | on | ws | 14 | w w l | 61,269 / 63,142 | 83 (78+5) | 196 | identical | 0 | ON streak 14, Earthquake users and stat drops |
| t15627-on-winning-swap-s14-4b | 15627 | on | ws | 14 | w w w w | 76,967 / 78,888 | 95 (85+10) | 215 | identical | 0 | ON streak 14: Cloyster Dive + Leftovers vs Kingler (20 dive+lefty turns), Piloswine Earthquake |
| t15720-on-coverage-fight-s0-4b | 15720 | on | cf | 0 | w l | 59,288 / 61,403 | 116 (112+4) | 236 | identical | 0 | ON Ingrain heal after prints / failed moves (6) and the poison tick behind it (tbd5c, 4) |
| t16213-on-winning-swap-s14-4b | 16213 | on | ws | 14 | w w w l | 73,740 / 76,274 | 98 (94+4) | 222 | identical | 0 | ON: Earthquake miss > Leftovers (8), tick > Leftovers (20), Dive + Leftovers (14), b1 and b4 |
| t16268-on-winning-swap-s14-4b | 16268 | on | ws | 14 | w w w w | 53,797 / 55,583 | 81 (66+15) | 185 | identical | 0 | ON: Earthquake miss > Leftovers (2, tbd5a ON +12) in b2, then b3 / b4 |

Totals: 15 traces (OFF 9, ON 6; the table's 15 rows), 63 battles, **1,842 action menus identical** (RNG compared at 1,710, set by the driver at 132), 4,059 menus followed to the end, no ROM desync, no driver stop, no menu unreadable on both sides.
Streak 14 / 28 traces: t15218, t15250, t15279, t15285, t15518, t15609, t15621, t15627, t16213, t16268 (14), t15449 (28). Rule-shaped battles followed by a swap and a later battle: t15218 b3, t15279 b4, t15285 b3 (then b4 / b5), t15449 b4,
t16213 b1 / b4, t16268 b2 (then b3 / b4), t15081 b1 (then b2..b5), t15013 b2, t15024 b1. All later menus identical, RNG compared at their non-first turns.

## Rule turns and the sound rows around them

`turns8.py` lists each text-classified turn (stretch length ours / ROM, SE count, first-SE gap, the tail from the last matched SE to the stretch's end, ROM minus ours); `tickgaps8.py` the SE gaps of 6+ frames. Classes below are by turn text.

- **tbd5a, the player's Earthquake miss then the hidden holder's Leftovers.** OFF t15279 b4 st177 (frames 39419-40054, ROM 41375-42001): length 504 / 504, exact. In t15285 b3 (st161 / st175): +0 / +0, exact. ON t16268 b2 (st35 / st43): +2 / +2, the first-SE gaps +2 / +3, the tails -1: exact for the +12 rule. ON t16213 (b1 st29 / st35, b4 st163 / st167 / st169 / st179): +0 / +1 / +1 / -4 / +2 / +1, tails -1 .. +5; the two +61 stretches (st31, st165) are KO stretches through another press (the known class). **Exact in 8 turns of 4 traces.**
- **EQ + Leftovers OFF where Earthquake is the foe's / the turn has another print: a tail shorter on the ROM.** t15279 b4 st179 (ours 39419+, stretch 635 / 626): d -9, SEs 3 / 3 with the first and last SE gaps 0, **tail -9** (ours longer after the last SE; the Leftovers print and its post-text wait: 68 vs 76 frames in the pictures, `pf.py`). t15218 b3 st137 (ours 39102-40097 / ROM 40240-41220): d -15, SE gaps -4, tail -11; st143 (42389-43746 / 43527-44866): d -18, SE gap -1, **tail -17**, this one is the Rest + Chesto + Dive turn (tbd5b), see below. The ROM ends these Leftovers turns 9-17 frames earlier than ours; no SE sits in the tail, so it is a hold after the last text (a print wait or the HP bar), not a sound.
- **tbd5b, Rest + Chesto then the locked Dive strike, OFF**: t15218 b3 st143: SEs 1 / 1 with the single gap -1, the tail -17 above. The stretch is 18 frames shorter on the ROM (1357 / 1339); this is the only Rest + Chesto + Dive turn read and it is the same -17 as the Leftovers tail, not an extra difference at the Dive strike's SE.
- **tbd5c, the poison tick behind an Ingrain heal (+8)**: t15720 ON (4 turns): stretches within -3 .. +7, SE gaps inside 5 except the known +6 at a stat SE. t15449 b4 OFF st296 (frames 65804-66640 / ROM 68348-69197): d +13, 1 / 1 SEs, first gap +6, tail +7 (the poison SE (SE_M_TOXIC) then the heal; no SE in the tail); st298 the same +6 / +7. So the +8 is applied but the OFF Ingrain heal after a poison tick still leaves the ROM about 6-7 later; the ROM's heal print follows the tick by that much more.
- **tbd6, the Ingrain heal after a print, OFF** (20 turns in 7 traces) and **after ButItFailed / a failed move** (16 turns): most rows are within -5..+4 (the failed-move rule is mostly exact: 12 of 16 within 3; 3 turns with tails 5..9, one 297 KO stretch). **The ROM is longer by about 9-10 frames in 7 turns after a KO-swap string**: the shape is "X fainted! | Go for it, Y! | Foe LILEEP absorbed nutrients with its roots!" (the faint + the player's send-out, then the foe's Ingrain heal): t15024 b1 st37 (frames 7441-7848 / ROM 7709-8126, len 407 / 417, SEs 2 / 2, first and last SE gap +1, **tail +9**); t15013 b2 st124 (24355-24723 / 25555-25933, 368 / 378, tail +9); t15081 b1 st69 (15121-15516 / 15804-16209, 395 / 405, tail +9), st83 (18925-19923 / 19771-20780, 998 / 1009, tail +9), st53 (10542-11520 / 11020-12013, 978 / 993, tail +13), st67 (14141-15031 / 14781-15711, 890 / 930, tail +43 with an SE gap of -3). ON turns of the same shape (t15720, 6 turns): within 5.
- **ON INGRAIN_HEAL +2 rows (tbd6)**: t15720 b1 / b2 ON Ingrain heals after prints and failed moves: stretch differences -3 .. +7, SE gaps within 5 apart from one first-SE +6; nothing to report.
- **Sky Attack**: not found in about 360 seeds scanned for it (only the frontier set Fearow_4, index 663, carries it); not covered. **Locked Dive strike after Rest + Chesto**: one turn only (t15218 b3 above); **Dive + Leftovers (dive+lefty, 68 turns)**: nets mostly 0 / -1, with tails of -8..-17 where an Earthquake miss precedes (the EQ + Leftovers OFF class) and +58 / +59 KO-stretch tails (known).
- ON, outside the new rules: t15627 b1 Dive -> Explosion SE gap **-1 .. -8** in 12 turns (Cloyster's Dive + Leftovers vs Kingler's Explosion; ours later by up to 8, e.g. st36 frame 10408 / ROM 10677: game -7), and SE_M_STAT_DECREASE / STAT_INCREASE -> SE_M_EARTHQUAKE **ROM +5 / +6** (t15621 st79 / st81; t15627 b4 st183 / st191, Piloswine Earthquake after a foe Crunch / Screech). Presentation only.
- Known classes seen again, unchanged: SE_FAINT -> SE_BALL_TRAY_ENTER through another press (t15285 st105 -10, st241 -11), the swap-screen fades (SE_EXIT -> MUS_VS_TRAINER +6..+9, SE_BALL_TRAY_EXIT -> SE_BALL_OPEN +13..+20 in 8 traces), the +60 / +300 KO stretches.

## Findings

- **Gameplay: no difference.** All 15 traces identical at every menu; the RNG at every later non-first menu is the ROM's, including after the battles whose length the tbd5 / tbd6 rules changed. 15 / 15, no desync.
- **tbd5a is exact where it was modelled** (Earthquake own miss, then the hidden holder's Leftovers: ON +12 rows; OFF t15279 st177 504 / 504). 
- **Open presentation gaps (no press, no RNG; the ROM's own hold or ours), localized above; none fixed (no `src/` change in this step):**
  1. *Ingrain heal after a faint + send-out string, OFF*: ROM +9 / +10 frames after the last SE in a stretch ending "X fainted! | Go for it, Y! | Foe Z absorbed nutrients with its roots!" (t15024 st37, t15013 st124, t15081 st69 / st83 / st53 / st67; 6 turns, 3 traces). The tbd6 "+9 after other prints" does not cover the send-out as the preceding print, or applies a smaller step.
  2. *Ingrain heal after a poison tick, OFF*: ROM +6 / +7 tail after the tick SE (t15449 b4 st296 / st298, 836 vs 849 frames).
  3. *EQ + Leftovers (with another print) OFF, and the Rest + Chesto + Dive turn*: the ROM's tail after the last SE is 9-17 frames shorter (t15279 st179 -9; t15218 st137 -11, st143 -17). tbd5a's own own-miss row is exact (st177); the difference arises after the Leftovers print: our post-text wait is longer (68 vs 76 frames in the pictures).
  4. ON: SE_M_STAT_* -> SE_M_EARTHQUAKE ROM +5 / +6 (t15621, t15627), and Dive -> Explosion ROM -1..-8 (t15627 b1, Cloyster Dive + Leftovers). Also OFF: Ingrain with a confused Fly user, the first SE ROM +6 / +7 (t15013 st118) and +11 / +12 (t15081 st295, stretch +19); a Liechi Berry stat-up SE ROM +46 (t15013 st306).
- **Sound differences: 2 in 15 runs**, both t15449 b4, the known BGM duck (id 476) the ROM does at the `battle.fight` / `battle.party` boundary and ours in the next stretch. 0 in the other 14 runs. Sound gaps 76.2-93.6 % within 1 frame per run, 4-14 gaps off by 6+; 0 identical stretches (the known picture / timing classes).
- **Not covered**: Sky Attack (no seed), an isolated locked Dive strike after a Rest + Chesto turn (one combined turn, t15218 b3), and rule turns in battles beyond 5.

## Evidence (fcs8)

- `.integration/evidence/fcs8/`: `traces/` (15 traces, json + lines.txt), `catcher/` (reports, summary.md, per trace gameplay.json / findings.json / timelines / `perframe.u32`), `scan/` (A..L), `game/` (the pinned export), `mt/` (scratch `scanLines.mjs` with the feature columns),
  `run1.log`, `run2.log`, helpers (`classes.py`, `turns8.py`, `tickgaps8.py`, `pf.py`, `table8.py`, `rows.py`), `turns-all.txt`; not committed.
- Step times: 13:36-14:50 UTC (fcs8).

# fcs9: the same check after sbs1 / sbs2 / tbd7 / tbd7b (Skull Bash charge turn, Speed Boost after a charge print, Ingrain heal after a faint replacement and after a poison tick), 2026-12-15

Ninth gameplay check on fresh synthetic games. Since fcs8 (4f2e402c4) master gained presentation-timing rules that change battle lengths: sbs1 / sbs2 (the Skull Bash charge turn live in Scene ON with its stat-chain timing and the foe's next hit-SE lead; the Speed Boost tick after a charge print),
tbd7 (the Ingrain heal after a faint replacement's send-out, OFF +12 / ON -8) and tbd7b (the Ingrain heal right behind the other battler's poison tick, OFF +9, ON max(2, 17 - tick) rows early). Battle length moves the post-battle VBlank RNG, so a length error would
show as an RNG difference at the next battle's non-first menus. Question: does the ROM still agree at every action menu? No `src/` change, no tool change (the scan columns are a scratch copy, below).

- Engine under test: **b535d1f2d** = master 06e4a0752 + tbd7b (`git archive b535d1f2d workspace/src workspace/tools/soak workspace/tools/compare workspace/package.json workspace/tsconfig.json` to `.integration/evidence/fcs9/game`, `GAME=.../game/workspace`, `node_modules` linked). ROM: pokeemerald 83df84e40 via mGBA.
- Run: `GAME=... JOBS=2 KEEP=0 nice -n 10 tools/frame-catcher/run.sh .integration/evidence/fcs9/catcher TRACE...` (12 traces, `run1.log`) and `.../catcher2` (6 more, `run2.log`); 241-723 s per trace; load average 6-9 beside sbs3 and rsp2.
- **Menus compared are the same as fcs6 / fcs7 / fcs8**: at every battle action menu both parties (incl. bench), moves, PP, items, status, stat stages and RNG at the turn's start (the driver sets gRngValue at a battle's first turn; a post-battle RNG drift from a length difference shows at the next battle's later menus).
- **Seeds**: about 520 `--scan-only` seeds (`scan/A..H.txt`: OFF ws s0 / OFF full s14 / OFF cf s28 / OFF ws s14, ON ws s0 / s14 / s28, ON cf s0) with a scratch `scanLines.mjs` = tlp8-carry's (`ingrain= leftovers= earthquake= diveSky= restChesto=`) plus my four columns `poison=` (Toxic / PoisonPowder / Poison Gas), `skull=`, `charge=` (Dig / Fly / Dive / Solar Beam / Skull Bash / Sky Attack) and `speedBoost=` (Ninjask / Yanma by species or ability).
  The 12 first traces came from those columns. The scan cannot say which mons are *played*, so 49 candidate traces (`cand/`: every `ingrain=foe|both` seed and every Speed Boost + charge seed) were made (seconds each) and their `.lines.txt` grepped for the exact turn shapes (a faint + replacement + foe Ingrain heal; a poison tick + Ingrain heal; a charge print + Speed Boost); six more traces were run from that (the last six rows).
  Policies: winning-swap (ws), full, coverage-fight (cf); streaks 0 / 14 / 28 (a streak-N game keeps the streak for its whole first round).

## Traces and verdicts

| Trace | Seed | Scene | Policy | Streak | Outcomes | Frames (ours / ROM) | Menus compared (RNG + driver-set) | Menus followed | Gameplay verdict | Sound diffs | Why chosen |
|---|---|---|---|---|---|---|---|---|---|---|---|
| t17102-off-winning-swap-s0-5b | 17102 | off | ws | 0 | w w w w l | 50,598 / 52,790 | 110 (104+6) | 234 | identical | 0 | OFF s0: Fly user vs foe, poison ticks (6), charge turns (8); no Ingrain played |
| t17118-off-winning-swap-s0-5b | 17118 | off | ws | 0 | w w w w w | 41,428 / 43,242 | 74 (63+11) | 171 | identical | 0 | OFF s0: Speed Boost holders in both parties (never ticked on the field), Dive foe, Rest + Chesto foe, poison foe |
| t17133-off-winning-swap-s0-5b | 17133 | off | ws | 0 | w w w w w | 66,383 / 69,574 | 146 (138+8) | 311 | identical | 0 | OFF s0: foe Lileep Ingrain (1 heal), Dig user (14 charge prints), poison (6), Rest + Chesto in the pool |
| t17156-off-winning-swap-s0-5b | 17156 | off | ws | 0 | w w w w w | 57,315 / 60,107 | 142 (125+17) | 283 | identical | 0 | OFF s0: Ingrain foe in the pool, Dive foe, poison both; Ingrain not played |
| t17228-on-winning-swap-s0-5b | 17228 | on | ws | 0 | w w w w w | 58,829 / 60,376 | 76 (68+8) | 181 | identical | 1 | ON s0: foe Yanma Speed Boost (4 ticks), Ingrain foe in the pool, poison both |
| t17259-on-winning-swap-s0-5b | 17259 | on | ws | 0 | w w w w w | 76,890 / 78,855 | 93 (84+9) | 219 | identical | 0 | ON s0: foe Lileep Ingrain (18 heals) vs a player Dig user (30 charge prints), poison both |
| t17308-on-winning-swap-s14-4b | 17308 | on | ws | 14 | w w w w | 52,678 / 54,338 | 74 (66+8) | 165 | identical | 0 | ON s14: foe Ninjask Speed Boost, Dig foe, Leftovers foe, poison foe |
| t17342-on-winning-swap-s14-4b | 17342 | on | ws | 14 | w w w w | 60,403 / 62,739 | 75 (67+8) | 183 | identical | 0 | ON s14: Speed Boost foe, Dive foe, Leftovers both, poison foe (lefty 20 turns) |
| t17462-on-coverage-fight-s0-3b | 17462 | on | cf | 0 | w w l | 55,844 / 57,871 | 108 (105+3) | 220 | identical | 0 | ON cf s0: Ingrain foe + poison foe + charge foe in the pool; 12 charge prints |
| t17516-off-full-s14-4b | 17516 | off | full | 14 | w l | 47,946 / 49,666 | 95 (93+2) | 275 | identical | 0 | OFF full s14: player Ninjask Speed Boost (10 ticks) vs Dig / Dive foes (charge > Speed Boost, 2) |
| t17634-off-coverage-fight-s28-4b | 17634 | off | cf | 28 | w w w l | 41,111 / 42,286 | 70 (62+8) | 160 | identical | 0 | OFF cf s28: Ingrain foe, Leftovers, Rest + Chesto both, poison foe in the pool (Ingrain not played) |
| t17708-on-winning-swap-s28-4b | 17708 | on | ws | 28 | w w w w | 47,880 / 49,350 | 62 (47+15) | 151 | identical | 0 | ON s28: Ingrain foe, Leftovers both, poison both, Dive foe in the pool |
| t17151-off-winning-swap-s0-5b | 17151 | off | ws | 0 | w w w l | 37,624 / 39,183 | 68 (61+7) | 166 | identical | 0 | OFF s0: foe Lileep Ingrain, a faint replacement under it (tbd7 OFF +12), 10 heals |
| t17158-off-winning-swap-s0-5b | 17158 | off | ws | 0 | w w w w w | 51,413 / 53,453 | 110 (102+8) | 233 | identical | 0 | OFF s0: foe Lileep, faint replacement under it (tbd7 OFF) |
| t17160-off-winning-swap-s0-5b | 17160 | off | ws | 0 | w w w w w | 57,199 / 60,002 | 113 (107+6) | 261 | identical | 0 | OFF s0: foe Lileep, faint replacement under it (tbd7 OFF), poison |
| t17226-on-winning-swap-s0-5b | 17226 | on | ws | 0 | w w w w | 90,000 / 93,730 | 162 (154+8) | 349 | identical | 2 | ON s0: player Yanma Speed Boost (12 ticks) + a sandstorm and foe Pupitar Dig (charge > Speed Boost, 2) |
| t17243-on-winning-swap-s0-5b | 17243 | on | ws | 0 | w w w w | 90,000 / 92,423 | 107 (98+9) | 254 | identical | 0 | ON s0: foe Lileep Ingrain (26 heals), 2 faint replacements under it (tbd7 ON -8), Dive player |
| t17707-on-winning-swap-s28-4b | 17707 | on | ws | 28 | w w l | 38,213 / 39,233 | 44 (41+3) | 113 | identical | 0 | ON s28: foe Vileplume Ingrain + Toxic: 2 poison ticks then Ingrain heal (tbd7b) and a faint replacement (tbd7) |

Totals: **18 traces (OFF 9, ON 9; ws 15, cf 2, full 1; streak 0: 12, 14: 3, 28: 3), 76 battles (70 won, 6 lost), 1,729 action menus identical** (RNG compared at 1,585, set by the driver at 144), 3,929 menus followed to the end (engine-trace-end every time), no ROM desync, no driver stop, no unplanned menu.
"ROM party records unreadable at a menu" (reader artifact, checksum) at t17308 / t17342 / t17516 / t17634 / t17708 / t17707 (2-9 records each; the verdict line says so; species / item / moves / PP of those records skipped at those menus, personality / HP / status kept).
t17226 and t17243 hit the 90,000-frame cap (four battles ended, the fifth cut), t17102 and t17151 and t17707 ended with a lost battle. More traces than the brief's ~12 (18) because the first 12 played few of the wanted turn shapes (below).
Messages (textCompare): 4-9 differing stretches per run, all the README's known noise (trainer speeches, the next battle's intro, the cut last turn).

## What the 18 games played

Counted from the `.lines.txt` and the classified turns (`classes.py`, `turns9.py`): the stretch's length (ours / ROM), its SE count, the first-SE gap, and the tail from the last matched SE to the stretch's end (ROM minus ours). `ticks-*.txt` lists every SE gap of 3+ frames with the turn it sits in.

| Rule shape (turns) | Traces | Stretch d (ROM - ours) | Tail after the last SE |
|---|---|---|---|
| tbd7, faint + replacement + foe Ingrain heal (6: OFF 3, ON 3) | t17151 st133, t17158 st205, t17160 st121 (OFF); t17243 st149 / st221, t17707 st23 (ON) | **-2 in all 6** (SEs 2/2 or 11/11, first / last gaps 0..+1) | **-3 in all 6** |
| tbd7b, poison tick then Ingrain heal (2, ON) | t17707 st29 / st33 | -2 / -1 | -3 / -3 |
| Ingrain heal after a print (30; OFF 11, ON 19) | t17133, t17151, t17158, t17160 (OFF); t17243, t17259, t17707 (ON) | OFF -3..+13, ON -6..+7 | ON **-3 in all 19**; OFF -1..-3 in 7, **+6 / +7 / +7 / +13** in 4 (below) |
| Ingrain heal after ButItFailed / a failed move (15; OFF 4, ON 11) | t17151, t17160 (OFF); t17243, t17259 (ON) | OFF -2 x4, ON -11..+2 (10 of 11) | -2 x4 (OFF), -3 in 9 of 11 (ON) / -1 / **+62** (t17243 st143, a KO stretch through another press) |
| Speed Boost tick (23 turns, 4 traces) | t17226 (11), t17516 (8), t17228 (4), t17308 (1) | -15..+23 | mostly **-4..-6 (11 of 23)**, +0..+5 in the rest |
| Charge print + Speed Boost (sbs2, 4) | t17226 st96 / st98, t17516 st263 / st267 | +23 / +6 (ON), -5 / -2 (OFF) | +6 / -6 |
| Skull Bash | none | - | - |

- **Skull Bash was not played, and cannot be dealt**: no Battle Frontier mon in `battle-frontier-mons.json` carries `MOVE_SKULL_BASH` (checked over all 882 entries); it could only appear through Metronome (Cleffa, Abra, Chansey_1, Clefable_1 sets) / Mirror Move / Assist / Sleep Talk, a one-in-hundreds roll. The scan's `skull=` was `no` in all ~520 seeds and none of the 67 `.lines.txt` made (18 run + 49 candidates) shows "tucked" / "SKULL BASH" (grep). **The sbs1 Skull Bash turn is not covered here**; only its sibling, the Speed Boost tick after a charge print (sbs2), is (ON t17226, OFF t17516, 4 turns).
- The tbd7 and tbd7b rows are **exact in both scenes**: every faint-replacement-then-heal stretch ends 2 frames short of ours with the same -3 tail (6 of 6, 3 OFF and 3 ON, 5 traces), and the two ON poison-then-heal turns -2 / -1 with -3 tails. fcs8's "OFF +9 / +10 after a faint + send-out" gap (t15024 st37, t15013 st124, t15081 st69 ...) is gone: three OFF traces of that shape here are -2 / -3. The OFF poison-tick-then-heal turn (the +6 / +7 tail of t15449 st296 / st298) did not occur (in the 67 `.lines.txt` made, only t17707, ON, has a poison tick and an Ingrain heal in one turn).

## Findings

- **Gameplay: no difference.** 18 / 18 traces identical at every one of 1,729 action menus; the RNG is the ROM's at every later non-first menu (1,585 compared), including after the battles that contain faint-replacement / poison-tick Ingrain heals, Speed Boost ticks after charge prints and Dig / Fly / Dive charge turns (139 charge-up prints in these 18 games: Dig / Fly / Dive). No desync, no driver stop.
- **tbd7 / tbd7b: the new rows are exact** (6 + 2 turns, -2 / -3 uniform; above).
- **Open presentation gaps (no press, no RNG; localized, none fixed, no `src/` change in this step):**
  1. *ON, Speed Boost tick behind a sandstorm tick, ROM +23 .. +26 frames on the stat SE.* Player's Yanma (Speed Boost, buffeted by the sandstorm each turn) in t17226 (ON): b2 st90 (eng 27562 / ROM 28573, SE_LOW_HEALTH -> SE_M_STAT_INCREASE **game +24**), b2 st96 (29091 / 30171, SE_EFFECTIVE -> SE_M_STAT_INCREASE **+26**; this is the foe's Dig charge turn: "Foe PUPITAR dug a hole! | The sandstorm rages. | YANMA is buffeted by the sandstorm! | YANMA's SPEED BOOST raised its SPEED!" = the sbs2 shape with a weather tick between), b4 st300 (77700 / 80986, **+26**). Stretches +23 / +23 / +23 (lastgap +26, tail -3). The same Speed Boost turns without a weather tick (t17226 st76 / st78 / st82, t17228, t17516, t17308) are within -3 .. +8 at the stat SE. So the rule that places the Speed Boost tick leaves the ROM 23-26 later when a weather-damage line sits before it (Scene ON; OFF has no such turn here). The st98 strike turn after that charge: +6 tail.
  2. *Speed Boost tick tail (both scenes): ours holds ~5 frames longer after the last SE* (tail -4 .. -6 in 11 of 23 turns; t17516 OFF st17 / st47 / st76 / st209 / st259, t17226 ON st76 / st78 / st82, t17228 st161 / st165). Small, uniform, no sound in the tail.
  3. *OFF Ingrain heal after a print with no follow-up line, ROM +6 .. +13 tail* (4 of the 11 OFF heals-after-print): t17151 b4 st137 / st145 (frames 448 / 456 and 449 / 456: "SPINDA used PSYBEAM! | Foe LILEEP used ACID! | Foe LILEEP absorbed nutrients": tail +7 / +7), st151 ("... ANCIENTPOWER! | SPINDA's SITRUS BERRY restored health! | absorbed", +6), t17133 b4 st171 (618 / 631, "BRICK BREAK! | super effective | Foe LILEEP used ANCIENTPOWER! | absorbed", tail +13). The other 7 OFF heals-after-print are -1..-3 with the same two prints (t17160 st109 "ACID! | absorbed" -3), so the difference is not the print text alone; not isolated further in the time. SEs 2/2 with first / last gaps 0..+1, so it is a hold after the last SE, as the fcs8 gap 1.
  4. *Sound rows*: around the tbd7 / tbd7b / sbs2 ticks the SE gaps are within -5 .. +6 (e.g. t17707 st29, the poison -> heal turn: SE_M_TOXIC -> SE_M_TOXIC -3, menu -> SE_M_EARTHQUAKE +4, SE_EFFECTIVE -> SE_M_TOXIC +4; the faint -> send-out -> heal strings st23 / st121 / st133 / st149 / st205 / st221 have no gap of 3+). ON Ingrain heals under a Dig user (t17259 b2, 10 stretches): SE_M_ABSORB_2 -> SE_M_MEGA_KICK2 **-4** and SE_NOT_EFFECTIVE / STAT_DECREASE -> SE_M_CRABHAMMER **+3 / +4**, i.e. the foe's next hit SE is 4 frames early after a heal, and the stat-decrease lead is 3-4 late; presentation only. Speed Boost's own SE (SE_M_STAT_INCREASE) after a print: +3 .. +8 in t17516 (st17 +3, st76 +3, st209 +4, st259 +8), +6 in t17228 st159 (after SE_M_DETECT), the +24 / +26 above in t17226.
  5. Also seen (known classes): t17226 st212 / st86 SE_FAINT -> SE_BALL_TRAY_ENTER -12 / -18 through another press, the swap-screen fades, a +60 KO stretch (t17308 st81, t17259 st201, t17243 st143 +60, "Dig / Dive KO" tails), t17102 st75 / st79 OFF a confused Fly user: first SE / tail +9 / +11 (known from fcs8, Fly + confusion).
- **Sound differences: 3 in 18 runs**: t17228 the SE-stop id 5 at `swap.yesno` (the ROM plays, ours does not; the known swap-prompt stop), t17226 b2 st78 / st82 "stop SE_EFFECTIVE" at `battle.fight` (ROM only, two stretches) and b5 the BGM duck (id 476) at `battle.fight` (the known one). 0 in the other 16 runs. Sound gaps: 9,579 gaps in 18 runs, 91.4 % within 1 frame, 138 off by 6+; 0 identical stretches (the known picture / timing classes).
- **Not covered**: Skull Bash (undealable, above), Sky Attack (no seed), Solar Beam (the scan's `charge` column includes it; no Solar Beam turn read), the OFF poison-tick-then-Ingrain-heal turn (tbd7b OFF; none in 18 games), and rule turns in battles beyond 5.

## Evidence (fcs9)

- `.integration/evidence/fcs9/`: `traces/` (18 traces, json + lines.txt), `catcher/` (12 runs) and `catcher2/` (6 runs; reports, summary.md, per trace gameplay.json / findings.json / timelines), `scan/` (A..H), `cand/` (49 candidate traces for the text grep), `game/` (the pinned export), `mt/` (scratch `scanLines.mjs` with the feature columns),
  `run1.log`, `run2.log`, helpers (`classes.py`, `turns9.py`, `tickgaps9.py`, `table9.py`, `doctable.md`), `turns-*.txt`, `ticks-*.txt`; not committed.
- Step times: 19:37-20:52 UTC (fcs9); the workspace's `.integration` was a symlink to the main tree's, removed before finishing.

# fcs10: the same check after rhd3 / tbd8 (Poison Fang vs Poison / Steel, the three tbd8 timing rules, the Rattata / Onix front-idle rest), 2026-12-16

Tenth gameplay check on fresh synthetic games. Since fcs9 master gained rhd3 (Poison Fang's Toxic secondary on a Poison / Steel target sets MOVE_RESULT_DOESNT_AFFECT_FOE, so the target's Poison Point skips its Random()%3), the tbd8 timing rules (a Speed Boost print behind its own battler's sandstorm / hail tick comes 153 rows after the weather hit animation;
a turn ending on a Speed Boost print after Splash / a charge head hands over 5 (OFF) / 6 (ON) rows sooner; a turn ending on the Ingrain heal bar hands over 3 (OFF) / 2 (ON) rows sooner) and the presentation change that drops the opponent RATTATA / ONIX Quick Attack / Aerial Ace front-idle rest. Battle length moves the post-battle VBlank RNG, so a length error would show as an RNG difference at the next battle's later menus. Question: does the ROM still agree at every action menu? No `src/` change, no tool change (the scan columns are a scratch copy).

- Engine under test: **6f4c01035** (`git archive 6f4c01035 workspace/src workspace/tools/soak workspace/tools/compare workspace/package.json workspace/tsconfig.json` to `.integration/evidence/fcs10/game`, `GAME=.../game/workspace`, `node_modules` linked). ROM: pokeemerald 83df84e40 via mGBA.
- Run: `GAME=... JOBS=2 KEEP=0 nice -n 10 tools/frame-catcher/run.sh .integration/evidence/fcs10/catcher{,2,3} TRACE...` (6 + 4 + 6 traces; `run1.log` .. `run3.log`).
- **Menus compared are the same as fcs6 .. fcs9**: at every battle action menu both parties (incl. bench), moves, PP, items, status, stat stages and RNG at the turn's start (the driver sets gRngValue at a battle's first turn).
- **Seeds**: `--scan-only` over about 1,100 seeds (OFF / ON; ws / full / cf; streaks 0 / 14 / 28; Open Level included) with a scratch `scanLines.mjs` = fcs9's columns plus `weather=` (sandstorm / hail setters), `pfang=`, `ppoint=` and `quick=`; the scan cannot say which mons are played, so candidate traces were made (seconds each) and their `.lines.txt` grepped for the rule shapes (`shapes.py`: a Speed Boost line right behind the battler's own sandstorm / hail tick, a charge head + Speed Boost, an Ingrain heal after a print).
  **Not producible**: Poison Fang vs a Poison / Steel Poison Point holder (Zubat idx 25, Mightyena_1 202, Arbok_1 217 carry Poison Fang, but in no scanned seed did one meet a Poison / Steel Poison Point target on the field), Splash + Speed Boost, and an opponent Rattata / Onix Quick Attack / Aerial Ace (Scene ON). So **rhd3, the Splash rule and the Rattata / Onix presentation change were not exercised**; only Poison Point in general was (6 holders ticked, Roselia / others; no gameplay difference).
  The Ingrain traces are Lileep / Vileplume foes (OFF 3 traces and ON 3), the Speed Boost under weather traces have a player's Yanma under the foe's sandstorm (Magcargo) / hail (Sealeo, Delibird).

## Traces and verdicts

| Trace | Seed | Scene | Policy | Streak | Outcomes | Frames (ours / ROM) | Menus compared (RNG + driver-set) | Menus followed | Gameplay verdict | Sound diffs | Why chosen |
|---|---|---|---|---|---|---|---|---|---|---|---|
| t18107-off-winning-swap-s0-5b | 18107 | off | ws | 0 | w w l | 49,685 / 52,116 | 131 (127+4) | 252 | identical | 0 | OFF Ingrain: 9 heals after a print, 4 after a failed Ingrain, a faint replacement under it (tbd7) |
| t18137-off-winning-swap-s0-5b | 18137 | off | ws | 0 | w l | 36,398 / 37,566 | 69 (65+4) | 148 | identical | 0 | OFF Ingrain: 13 + 7 heals, a poison tick + heal (tbd7b), a faint replacement |
| t18333-off-winning-swap-s0-5b | 18333 | off | ws | 0 | w l | 26,433 / 27,412 | 52 (47+5) | 118 | identical | 0 | OFF Ingrain: 12 + 6 heals, 2 faint replacements |
| t18450-on-winning-swap-s0-5b | 18450 | on | ws | 0 | w w w w w | 88,853 / 92,221 | 155 (144+11) | 333 | identical | 0 | ON: player Yanma Speed Boost under the foe's hail, 5 weather-tick > Speed Boost turns (tbd8), 27 other Speed Boost ticks |
| t18452-on-winning-swap-s0-5b | 18452 | on | ws | 0 | w w w l | 52,547 / 54,216 | 78 (71+7) | 194 | identical | 0 | ON: Yanma under hail (7 weather-tick > Speed Boost), Poison Point holders (3), a hail from both battlers |
| t18386-off-winning-swap-s0-5b | 18386 | off | ws | 0 | w w w w w | 55,404 / 57,896 | 125 (113+12) | 259 | identical | 0 | OFF: Speed Boost ticks (10), no weather |
| t18421-on-winning-swap-s0-5b | 18421 | on | ws | 0 | w w w w w | 82,325 / 85,082 | 154 (145+9) | 309 | identical | 0 | ON Ingrain: foe Lileep, 10 + 4 heals (the ON -2 rows rule), a faint replacement |
| t18786-on-winning-swap-s14-5b | 18786 | on | ws | 14 | w w w w w | 79,596 / 82,194 | 124 (112+12) | 257 | identical | 0 | ON s14: Speed Boost, long game |
| t19101-off-winning-swap-s0-5b | 19101 | off | ws | 0 | w w w w w | 74,303 / 78,347 | 167 (154+13) | 349 | identical | 0 | OFF Ingrain: 10 + 6 heals, Poison Point (2), a faint replacement |
| t19108-off-winning-swap-s0-5b | 19108 | off | ws | 0 | w w w w w | 67,175 / 70,607 | 132 (123+9) | 285 | identical | 0 | OFF: Yanma under the foe Magcargo's sandstorm, 4 weather-tick > Speed Boost turns (tbd8), 26 other ticks |
| t18138-off-winning-swap-s0-5b | 18138 | off | ws | 0 | w w w w w | 43,333 / 44,540 | 75 (67+8) | 159 | identical | 0 | OFF: charge head + Speed Boost (Dive foe Luvdisc, sbs2 / tbd8 head rule), confusion |
| t18450-on-full-s0-5b | 18450 | on | full | 0 | w l | 46,425 / 47,898 | 69 (67+2) | 190 | identical | 0 | ON full: hail + Speed Boost (3) and an Ingrain heal |
| t18452-on-coverage-fight-s0-5b | 18452 | on | cf | 0 | w w l | 78,631 / 80,915 | 139 (136+3) | 278 | identical | 0 | ON cf: same seed as the ws game, a different battle path |
| t18728-on-winning-swap-s14-5b | 18728 | on | ws | 14 | w w w l | 48,726 / 50,331 | 54 (46+8) | 134 | identical | 0 | ON s14: foe Ninjask, charge head > Speed Boost (3) |
| t19108-off-full-s0-5b | 19108 | off | full | 0 | w l | 43,229 / 44,922 | 70 (68+2) | 269 | identical | 0 | OFF full: Speed Boost (11) |
| t19165-on-winning-swap-s28-5b | 19165 | on | ws | 28 | w w w w w | 66,156 / 68,149 | 79 (66+13) | 194 | identical | 0 | ON s28: foe Vileplume Ingrain (4 heals after a print), poison + heal (2), a faint replacement |

Totals: **16 traces (OFF 8, ON 8; ws 13, full 2, cf 1; streak 0: 13, 14: 2, 28: 1), 62 battles (54 won, 8 lost), 1,673 action menus identical** (RNG compared at 1,551, set by the driver at 122), 3,728 menus followed to the end, no ROM desync, no driver stop, no unplanned menu, **0 sound differences in 16 runs**.
Messages (textCompare): only the README's known noise (trainer speeches, the next battle's intro, the cut last turn).

## What the 16 games played

From the `.lines.txt` and the classified turns (`turns10.py`: the stretch's d = ROM length minus ours, SE count, first-SE gap, last SE gap, tail from the last matched SE). Ours / ROM SE counts are equal in every stretch listed.

| Rule shape | Traces | d (ROM - ours) | SE gaps | Tail |
|---|---|---|---|---|
| tbd8, Speed Boost behind its own battler's weather tick (single tick; 19 turns: OFF sandstorm 4, ON hail 15) | t19108 st123 / st125 / st127 / st131 (OFF); t18450 st277 / st279 / st283, t18452 st89 / st91 / st107, t18450-full (ON) | -1 .. -6 | first -1..+3, last gap -1..+3 (the weather-hit SE -> stat SE: **exact to 1 frame**) | -4 .. -6 (the known Speed Boost tail, ours holds ~5 frames longer) |
| Speed Boost behind both battlers' hail ticks (ON, 2) | t18452 st93 / st99 | +30 / +21 | **last gap +24 on the stat SE** (below) | +6 / -3 |
| Charge head > Speed Boost (sbs2 / tbd8 head rule; 5) | t18138 st145 / st147 (OFF), t18728 st83 / st85 (ON), 1 more in t18728 | OFF +17 / +1, ON +60 / -5 | OFF st147 gap 0, ON st85 last gap -2; st145 last gap +18 (confusion + charge, known), st83 +13 (below) | +1 / -1 / -3 |
| Ingrain heal after a print, ON (t18421, t19165, t18450-full; about 30 turns) | as listed | -1 .. +9 | the heal is the last event: tails **-1 in all**, d 0..+5 in 24 of 26, +9 / +9 from confusion SE gaps | **-1** (fcs9: -3; the tbd8 ON -2 rows) |
| Ingrain heal after a failed move, ON (about 10) | t18421, t19165 | 0 .. +5 | | -1 |
| Ingrain heal after a print, OFF (t18107, t18137, t18333, t19101; 44 turns) | as listed | -3 .. +16 | SE rows identical | -1..-3 in about half; **+7 .. +16 in the rest** (below) |
| tbd7 faint + replacement + heal | t18107, t18137, t18333 (x2), t18421, t19101, t19165 | -2 .. | | -3 as in fcs9 |

## Findings

- **Gameplay: no difference.** 16 / 16 traces identical at every one of 1,673 action menus; the RNG is the ROM's at every later non-first menu (1,551 compared), including after the games with 30 weather-tick > Speed Boost turns, charge heads, OFF / ON Ingrain heal chains and Poison Point holders. No desync, no driver stop, no sound difference.
- **tbd8: the Speed Boost behind a single weather tick is exact.** The weather-hit SE -> stat SE gap is within -1..+3 frames in all 19 turns (OFF 4, ON 15), i.e. the 153-row rule holds in both scenes; the stretch tails (-4..-6) are the known Speed Boost tail, nothing new.
- **tbd8 Ingrain: ON exact.** ON heal-after-a-print and after-a-fail turns end with tail -1 in all of about 40 stretches (the fcs9 tail was -3; the 2 rows came off). 
- **Open presentation gaps (no press, no RNG; localized, none fixed, no `src/` change):**
  1. *OFF Ingrain heal after a damaging foe move, ROM +7 .. +16 tail* (the fcs9 "OFF Ingrain tails (+6..13)" shape is still there, neither fixed nor worse by tbd8's OFF -3 rows). t18333 st65 / st67 / st75 (d +12 / +2 / +16) and t18107 st185 / st217 (+9 / +11): ENG and ROM have the same SE offsets in every stretch (`rows10.py`), so the delay is a hold after the last SE; it does not follow the heal bar's pixels / damage dealt in a way I could read from the rows (not correlated). The ROM holds the heal print longer after a damaging foe move (Acid / Ancientpower / Psybeam) than after a status move.
  2. *ON, Speed Boost behind BOTH battlers' hail ticks, ROM +24 on the stat SE* (new, t18452 b3 st93 and st99: "Hail continues to fall. | YANMA is pelted by HAIL! | Foe WAILMER is pelted by HAIL! | YANMA's SPEED BOOST raised its SPEED!"; the SE rows: weather-hit SEs match, SE_M_STAT_INCREASE comes +24 later in the ROM; stretch d +30 / +21). The tbd8 rule covers a single tick (st89 / st91, the foe not hit, exact); the second battler's tick adds a hold in the ROM that ours lacks. Same family as fcs9's "ON Speed Boost behind a sandstorm tick +23..+26".
  3. *Charge head + confusion* (t18138 st145 OFF +17, last gap +18, known fcs8 class), *charge + Speed Boost ON* (t18728 st83, d +60 tail +47, last gap +13: a KO / send-out in the same stretch, partly the known KO class).
  4. *KO stretches through another press* (+60 / +312, t18450 st281, t18452 st101): the known KO / press-through classes; the swap-screen fades.
  5. *Sound rows around the changed ticks*: weather-hit SE -> SE_M_STAT_INCREASE -1..+3 (OFF sandstorm st123 first 2 / last 1, st125 0 / -1, st127 0 / -1, st131 0 / -1; ON hail st89 3 / 3, st91 0 / 0, st283 1 / 1, st107 1 / 1, st277 -1 / -1, st279 -1 / -1); Ingrain heal turns (SE_M_ABSORB / bar) ON rows within -1..+6 (t18421 st241 last gap +10, st251 +6, st247 +5: confusion hurt-itself SEs), OFF rows 0..+1 with the +7..+16 tail after the last SE.
- **Sound differences: 0 in 16 runs.** Sound gaps: 91.7 % within 1 frame overall (the table's per-run column).
- **Not covered**: rhd3 (no Poison Fang user on the field against a Poison / Steel Poison Point holder in any of ~1,100 scanned seeds), the Splash + Speed Boost rule, the opponent Rattata / Onix Quick Attack / Aerial Ace rest in Scene ON (none appeared), Skull Bash (undealable, fcs9), rule turns in battles beyond 5.

PAPERCUT: the `--scan-only` columns are still a scratch copy outside the repo; no scan column could say whether a Poison Fang mon meets a Poison / Steel Poison Point holder, so rhd3 coverage needs a matchup-aware seed search or a hand-built trace.

## Evidence (fcs10)

- `.integration/evidence/fcs10/`: `traces/` (16 traces, json + lines.txt), `catcher/`, `catcher2/`, `catcher3/` (reports, summary.md, per trace gameplay.json / findings.json / timelines), `scan/`, `cand/`..`cand4/` (candidate traces for the text grep), `game/` (the pinned export), `mt/` (scratch `scanLines.mjs` with the weather / pfang / ppoint / quick columns),
  `run1.log`, `run2.log`, `run3.log`, helpers (`classes.py`, `turns10.py`, `tickgaps10.py`, `rows10.py`, `ingbar.py`, `shapes.py`, `table10.py`, `table10.txt`); not committed.
- Step times: 15:40-17:15 UTC (fcs10); the workspace's `.integration` was a symlink to the main tree's, removed before finishing.


# fcs11b: the gameplay check after aif1 / dcf1 / aif2 / tbd9 / rqa3 (AI funcResult carry, refused selection, AI last-move record, Speed Boost behind both weather ticks, Mach Punch vs ONIX / RATTATA), 2026-12-18

Eleventh gameplay check on fresh synthetic games (a restart of fcs11, whose first attempt was killed by the account limit after 2 identical verdicts; nothing of it is reused). Engine commit **7bd299e36**, exported to a clean tree for the run (`GAME=.../fcs11b/game/workspace`). Since fcs10 (6f4c01035) the engine gained aif1 (the AI's funcResult survives into CheckViability: a stale 3 = HAIL for a Steel / Ground / Rock Fly / Dig user vs a Speed Boost target), dcf1 (a refused move selection sets gCurrentMove; ActionFinished clears the last-landed move, i.e. the Magic Coat bounce), aif2 (the AI records the player's last move only on turns that run the move chooser, not on AI switch / Encore / Struggle turns), tbd9 (a Speed Boost print behind BOTH battlers' weather ticks lands 153 rows after the last hit animation) and rqa3 Scene ON (Mach Punch vs an ONIX / RATTATA target, RATTATA / ONIX idle rest).

- Run: `tools/frame-catcher/run.sh` with `JOBS=2 KEEP=0 nice -n 10`, four batches (7 + 9 + 2 + 2 traces). 20 traces: 11 Scene OFF, 9 Scene ON; winning-swap 15, coverage-fight 3, full 2; `--start-streak` 0 (15), 14 (4: t23650 off / on, t23691 off, t23693 on), 28 (1: t23756 on). Battles 2..5 played (`--battles` 3..7 asked; the games end at the first loss or the 110,000-frame cap).
- Menus compared: **2,400 action menus** in 20 traces (party, moves, PP, items, status, stat stages at every menu; the RNG at every menu except each battle's first, 2,225 compared and 175 driver-set).
- Seed selection: `--scan-only --seeds` over about 1,320 seeds with new scan columns (below): AI switches (`withdrew`), Encore text, Magic Coat text, Speed Boost behind one / both weather ticks (`tick1` / `tick2`), Fly/Dig SGR users vs Speed Boost (`aif1`, `sgrFly`), Mach Punch vs ONIX / RATTATA (`machOnix`). Scan results: `scan/*.txt` (not committed).
- Tool change (the only code touched, committed in 755d73130): `tools/frame-catcher/scanLines.mjs` gained the columns `withdrew encoreTxt coat tick1 tick2 machOnix` and the held-set columns `encore magicCoat protect batonPass sgrFly aif1 sandHail`; `tests/frameCatcherScanLine.test.ts` pins them (4 frame-catcher test files, 26 tests, ran green; the full suite / `npm test` / build were not run by instruction).

## Traces and verdicts

Every verdict: **gameplay identical, sound differences 0**.

| trace | seed | scene | policy | start streak | outcomes | engine / ROM frames | menus (RNG compared) | sound diffs | verdict | why chosen |
|---|---|---|---|---|---|---|---|---|---|---|
| t23027-off-ws-s0 | 23027 | OFF | winning-swap | 0 | w w w w w | 65,811 / 68,860 | 164 (153 RNG compared) | 0 | identical | AI switch x1 + Encore text x2, foe Fly/Dig SGR user, both weathers |
| t23035-off-ws-s0 | 23035 | OFF | winning-swap | 0 | w w w w w | 66,906 / 69,332 | 118 (108 RNG compared) | 0 | identical | AI switch x2, Magic Coat text x1 |
| t23082-off-ws-s0 | 23082 | OFF | winning-swap | 0 | w w w w w | 59,368 / 61,480 | 131 (124 RNG compared) | 0 | identical | Speed Boost both sides, sandstorm/hail, aif1 foe Fly/Dig SGR vs Speed Boost, Magic Coat set |
| t23082-on-ws-s0 | 23082 | ON | winning-swap | 0 | w w w w l | 85,100 / 87,480 | 148 (142 RNG compared) | 0 | identical | Speed Boost both sides, sandstorm/hail, aif1 foe Fly/Dig SGR vs Speed Boost, Magic Coat set |
| t23193-off-ws-s0 | 23193 | OFF | winning-swap | 0 | w w w w w | 48,262 / 50,534 | 68 (61 RNG compared) | 0 | identical | AI switch x2, foe Baton Pass, SGR Fly/Dig both |
| t23204-off-ws-s0 | 23204 | OFF | winning-swap | 0 | w w w w w | 59,878 / 62,085 | 121 (108 RNG compared) | 0 | identical | tbd9 shape (tick2=1: Speed Boost behind both weather ticks), Speed Boost player under hail |
| t23204-on-ws-s0 | 23204 | ON | winning-swap | 0 | w w w w w | 77,600 / 80,126 | 123 (111 RNG compared) | 0 | identical | tbd9 shape (tick2=1: Speed Boost behind both weather ticks), Speed Boost player under hail |
| t23006-on-ws-s0 | 23006 | ON | winning-swap | 0 | w w w w w | 79,354 / 81,684 | 132 (120 RNG compared) | 0 | identical | ON Speed Boost both + 3 single-tick Speed Boost prints (tbd8), sandstorm+hail, player Fly/Dig SGR |
| t23413-off-full-s0 | 23413 | OFF | full | 0 | w w l | 57,524 / 60,099 | 132 (127 RNG compared) | 0 | identical | Encore text x2, foe Magic Coat set, foe Encore |
| t23650-off-ws-s14 | 23650 | OFF | winning-swap | 14 | w w w w l | 51,708 / 54,581 | 105 (94 RNG compared) | 0 | identical | AI switch, Encore, Baton Pass both, Speed Boost player |
| t23691-off-ws-s14 | 23691 | OFF | winning-swap | 14 | w w w w w | 71,936 / 75,104 | 139 (128 RNG compared) | 0 | identical | AI switch x2, streak 14 |
| t23693-on-ws-s14 | 23693 | ON | winning-swap | 14 | w w w w l | 70,219 / 72,336 | 85 (77 RNG compared) | 0 | identical | AI switch x2, Encore, Baton Pass player, Speed Boost player, streak 14 |
| t23756-on-ws-s28 | 23756 | ON | winning-swap | 28 | w w w l | 53,225 / 55,323 | 72 (68 RNG compared) | 0 | identical | AI switch x2, Encore (player), streak 28 |
| t23842-off-cf-s0 | 23842 | OFF | coverage-fight | 0 | w w | 57,841 / 60,616 | 177 (169 RNG compared) | 0 | identical | Encore text x5, player Encore, Speed Boost under sandstorm/hail (cf policy) |
| t23858-on-cf-s0 | 23858 | ON | coverage-fight | 0 | w w l | 86,920 / 89,419 | 171 (164 RNG compared) | 0 | identical | Magic Coat text x9 (player Magic Coat + Baton Pass) |
| t23861-off-cf-s0 | 23861 | OFF | coverage-fight | 0 | w w w w l | 79,141 / 82,053 | 168 (158 RNG compared) | 0 | identical | aif1 foe Fly/Dig SGR user + Speed Boost player, Magic Coat, Speed Boost + weather |
| t24508-off-ws-s0 | 24508 | OFF | winning-swap | 0 | w w w w w | 51,364 / 53,633 | 98 (84 RNG compared) | 0 | identical | tbd9 + tick1 x2 (Speed Boost behind weather ticks), Encore both, Magic Coat player, aif1 foe |
| t24508-on-ws-s0 | 24508 | ON | winning-swap | 0 | w w w w w | 67,469 / 69,708 | 104 (98 RNG compared) | 0 | identical | tbd9 + tick1 x2 (Speed Boost behind weather ticks), Encore both, Magic Coat player, aif1 foe |
| t23413-on-full-s0 | 23413 | ON | full | 0 | l | 18,847 / 19,540 | 33 (31 RNG compared) | 0 | identical | Encore text x2, foe Magic Coat set, foe Encore |
| t23650-on-ws-s14 | 23650 | ON | winning-swap | 14 | w w w w l | 64,411 / 67,076 | 111 (100 RNG compared) | 0 | identical | AI switch, Encore, Baton Pass both, Speed Boost player |


## What the 20 games played

- **AI switches (a foe trainer's "X withdrew Y!"): 9** in the 20 compared games (t23027 1, t23035 2, t23193 1, t23650 off 1 / on 1, t23691 1, t23693 1, t23756 1; counted from the compared game text with `stats11b.py`). The scan column and the trace logs (`lines.txt`) list 13 `withdrew` lines for the same traces (t23193, t23691, t23693, t23756 show 2 where the compared game has 1; e.g. t23193 logs the same BEAUTIFLY -> MASQUERAIN withdraw at frames 37140 and 37941, which I did not classify), so 9 is the number verified against the catcher's texts. Every one was followed by an identical menu (party, PP, stages and RNG). **Encore: 11 Encore sets** (t23413 off 2 / on 1, t23650 off 1 / on 1, t23693 1, t23027 1, t23842 4; 4 on the foe AI, all in t23842; 8 ended); no desync after any, including the first turn after the AI was Encore-locked (aif2: the AI's last-move record skipped on the Encore turn; the next chooser turn's move choice matched the ROM).
- Magic Coat set 9 (1 bounce on a damaging move, t23858 ON, st87), Baton Pass 8 (no refused selection isolated; the dcf1 shape needs a Baton Pass with no party member left), Struggle 0.
- Speed Boost prints 121 (menus with a Speed Boost mon in play: 429); aif1 shape: **36 menus** with a foe Pupitar / Vibrava (Fly / Dig, SGR type) against a Speed Boost player (23 in OFF, 13 in ON), every move choice the ROM's.
- Weather: sandstorm and hail in both scenes; single-tick Speed Boost behind own weather tick (tbd8) 7 turns; both-tick (tbd9) 4 turns.

### tbd9 / tbd8 sound rows (the fcs10 gap)

| shape | turn | engine frames vs ROM | weather SE -> stat SE (last gap) | game gap |
|---|---|---|---|---|
| tbd9, hail (OFF) | t23204 st231 (YANMA, "Hail continues to fall. / YANMA is pelted by HAIL! / Foe GLOOM is pelted by HAIL! / YANMA's SPEED BOOST...") | 1083 / 1092 (d +9; a KO and send-out earlier in the stretch) | SE_EFFECTIVE -> SE_M_STAT_INCREASE | **-1** |
| tbd9, hail (ON) | t23204 st243 | 1344 / 1348 (d +4) | same | **-1** |
| tbd9, sandstorm (OFF) | t24508 st127 (BEAUTIFLY send-out, "The sandstorm rages. / YANMA is buffeted / Foe BEAUTIFLY is buffeted") | 1089 / 1096 (d +7) | same | **-1** |
| tbd9, sandstorm (ON) | t24508 st141 | 1417 / 1422 (d +5) | same | **-1** |
| tbd8 (single tick), sandstorm | t24508 off st113 / st121; on st133 / st139 | d -5, -5; -5, -6 | same | -1 in all 4 |

The fcs10 "ROM +24 on the stat SE" (hail, ON, both ticks) is gone: all 4 tbd9 turns end with the stat SE at -1, in both scenes and both weathers. The stretch totals' +4..+9 are KO / send-out stretches (known classes), not the Speed Boost gap. The other Speed Boost stretches (`turns11.py sb`, 68 in the first 7 games and the same shapes after) have the stat SE within -15..+10 frames of the ROM; +5..+10 only where a KO is in the stretch, as in fcs9 / fcs10.

## Findings

- **Gameplay: no difference.** 20 / 20 traces identical at all 2,400 action menus, including every AI switch, Encore, Magic Coat, Baton Pass and Speed Boost / weather shape above, with `--start-streak` 14 and 28 (the 4 / 5 / 9 "ROM party records unreadable at a menu" in t23650, t23691, t23693, t23756 are the known checksum-read artifact; their species / item / moves / PP skipped at those menus only, the other fields compared).
- **Sound differences: 0 in 20 runs.** Sound gaps within 1 frame: 78.6 % .. 95.5 % per run (mean 89.6 %); OFF runs 78.6-89.8 %, ON 90.9-95.5 %.
- **tbd9 verified** (table above): -1 on the stat SE in all 4 turns.
- **Open presentation observation (no press, no RNG, no sound; localized, not fixed, `src/` untouched): ON, a Dig-ed player mon is drawn during the weather-tick text.** t23006-on-ws-s0 picture diffs #1 (ROM only, x43 y45 70x67) and #2 (ours only, x36 y45 65x67): battle 1 (3 stretches, battle 5 once), first at ours frame 7443 / ROM 7550, worst ours 7501 vs ROM 7594-7595. After the player's RHYHORN "dug a hole!" (Dig charge turn) the ROM hides RHYHORN's back sprite on the "Hail continues to fall." text (the underground mon is not drawn); ours keeps RHYHORN's back sprite on screen for that text (images `catcher2/t23006-on-ws-s0/images/d01-rom-7594.png`, `d02-ours-7501.png`). Not listed in the earlier fcs / hpd / tbd docs as a known class (those cover the charge-turn text and the Dig move itself, not the weather tick text after it); a candidate for a Scene ON presentation step. All other ON diffs are the known classes (Perish / KO stretches d about +301, Magic Coat bounce last gap +5 in t23858 st87, the swap-screen fades).
- **Not covered:** (1) rqa3 Mach Punch vs an ONIX / RATTATA target: `machOnix` was 0 in all ~1,320 scanned seeds, so no trace plays it; (2) the dcf1 refused-selection shape (a plain switch after a refused Baton Pass carrying stat stages) was not isolated: no scan column says that a Baton Pass is refused; (3) the rqa3 RATTATA / ONIX idle-rest bodies are only covered where the games happened to show them (none flagged).

PAPERCUT: the scan columns for `machOnix` and a refused Baton Pass cannot find seeds (0 of ~1,320), so a trace with those shapes needs a purpose-built hand trace, not `--scan-only`; and `table11b.py` / `stats11b.py` / `turns11.py` stay scratch outside the repo.

## Evidence (fcs11b)

- `.integration/evidence/fcs11b/`: `traces/` (20 traces, json + lines.txt), `catcher/`, `catcher2/`, `catcher3/`, `catcher4/` (reports, summary.md, per trace gameplay.json / findings.json / timelines; KEEP=0, frame stores deleted), `scan/`, `game/` (the 7bd299e36 export), `run1.log`..`run4.log`, helpers (`mk.sh`, `stats11b.py`, `turns11.py`, `sbsum.py`, `table11b.py`); not committed.
- Step times: 13:32-15:10 UTC (fcs11b); the workspace's `.integration` was a symlink to the main tree's, removed before finishing.
