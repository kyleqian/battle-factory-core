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
