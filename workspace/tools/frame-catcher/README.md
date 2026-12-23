# Frame catcher

A by-hand bug catcher, not a test. It plays whole ordinary Battle Factory battles twice, on our engine and on the real ROM, with the
same player choices, and compares every frame and every sound, stretch by stretch. Run it now and then over a few different battles;
nothing runs it by default.

## Run it

From `workspace/`:

```sh
tools/frame-catcher/run.sh OUTDIR TRACE.json [TRACE.json ...]
```

- `TRACE.json` is a challenge trace in the site's shape (`{challenge: {battleScene, gameplaySeed, presentationSeed, start: "draft",
  frontier}, segments: [{frames, buttons}]}`): a live player's trace from the admin API, or one made by `makeTrace.mjs`.
- `GAME=/path/to/workspace` plays another build's `src/` (for a site build: `git archive <core commit> workspace/src workspace/package.json
  | tar -x -C DIR` and link `node_modules` into `DIR/workspace`). Default: this workspace.
- After the picture compare `run.sh` runs the gameplay and text checks ("Gameplay and text checks" below) and puts the gameplay verdict at the top
  of each report.md and in summary.md; `GAMEPLAY=0` leaves them out.
- `JOBS=N` battles at a time (default 3; each ROM run is one Python process). The frame stores stay after the compare (needed by `peek.py` and `RECOMPARE=1`); `KEEP=0` deletes them (`KEEP=1` is the default).
- `RECOMPARE=1 tools/frame-catcher/run.sh OUTDIR TRACE.json` (fcp3) re-runs only the compare, the gameplay and the text checks on an existing
  `OUTDIR/<name>/` whose `engine/` and `rom/` both still hold their frame store (`rundir.py stores`); otherwise it runs the full pipeline. Use it
  after a fix to `compare.py`, `gameplayCompare.py` or `textCompare.py`. Short live game 8a026216 (7946 frames): full run 80 s (engine 24, ROM 45,
  compare 9, gameplay 3), recompare 12.5 s. The engine and ROM outputs are hard-linked into the new run directory, so the old result is untouched until
  the new one is in place. `engineStates.mjs` still replays the trace (seconds); it needs `GAME=` the same build as the first run.
- Disk: the two stores of that game are 12.5 + 13.0 MB (distinct pictures, zlib), ~3.2 KB per frame, so one 60k-frame game costs about 190 MB, a
  hundred such games about 19 GB. A game whose stores together exceed `KEEP_MAX_MB` (default 400) loses them anyway; for a big batch you will not
  re-compare, set `KEEP=0`. The rest of a run directory (images, logs, `done.json.log`) is a few MB.
- Atomic result (fcp3): each trace runs in `OUTDIR/.<name>.tmp.<pid>` and is renamed over `OUTDIR/<name>` only when the run finished (`rundir.py swap`;
  the old directory is removed after the rename). An interrupted run (SIGTERM / SIGINT / SIGHUP to `run.sh`: every step runs in its own session and is
  stopped, the temp directory is removed) or a failed engine run / compare leaves the earlier complete `OUTDIR/<name>` as it was, so `liveBatch.sh`'s
  resume rule (`report.md` + `gameplay.json`) never sees a half-written game. Stale `.<name>.tmp.*` from a hard-killed run (SIGKILL) are removed
  at the start of the next run of that trace. Kill `run.sh` by its own pid; do not use `pkill`.
- `CATCHER_WATCH=1` also logs, on each change after a ROM frame, `gAnimScriptActive`, `gAnimVisualTaskCount`, the SE1 / SE2 player
  status, `gBattlescriptCurrInstr`, `gBattleMainFunc` and `gBattleControllerExecFlags` to `rom/watch.json` (hit1,
  `docs/hit1-move-hit-timing.md`: when a move's script falls and its SEs end; tdr1: where a battle's end spends its frames).
- Writes `OUTDIR/<trace name>/report.md` (the sound timing, then ranked differences with ROM | ours | diff pictures), `findings.json`, `images/`, and
  `OUTDIR/summary.md` over all traces. With `KEEP=0` only the differing frames stay on disk. The run's last lines (and `OUTDIR/verdicts.txt`, tlp8) are one `verdict <trace>: gameplay identical|partial|DIFFERENT; N/M menus compared; sound differences K; picture diffs P` per trace (a skipped / failed trace says so), so a batch reads without a hand table.

Make traces to run (the soak's seeded test player plays a fresh challenge; `full` explores menus, switches and cancels,
`winning-swap` plays to win and swaps):

```sh
node --experimental-strip-types --no-warnings tools/frame-catcher/makeTrace.mjs /abs/t5.json --seed 5 --scene off --policy full --battles 2
```

Scan seeds without writing traces (tlp6): `makeTrace.mjs --scan-only --seeds 1-200 --scene off --policy winning-swap --battles 7` prints one line per seed: `metronome=`, `futureSightHit=`, `futureSightWin=`, `eotWin=` yes/no (from the same text `.lines.txt` gets), `kingsRock=` / `shellBell=` no|player|foe|both (a holder in either kernel party at any battle's action menu, tlp7), `leftovers=` (holder), `ingrain=` / `earthquake=` / `diveSky=` (a mon with Ingrain / Earthquake / Dive or Sky Attack among its moves), `restChesto=` (one mon with Rest and a Chesto Berry), all no|player|foe|both (tlp8), frames and battles; then (tlp9, appended after `battles=` so the older columns keep their place) `speedBoost=` (a Speed Boost holder), `poison=` (Toxic / PoisonPowder / Poison Gas among the moves), `skull=` (Skull Bash), `charge=` (a two-turn move: Dig, Fly, SolarBeam, Skull Bash, Sky Attack, Dive), `weather=` (Sandstorm / Hail, or a Sand Stream holder), all no|player|foe|both, and `matchup=` no|player|foe|both: a party pair where one side has a Poison Fang (305) user and the other a Poison- or Steel-type (`src/data/gen/species-types.json`) Poison Point holder in the same battle (the value names the Poison Fang side; rhd3 / fcs10 hunted this by hand); then make the traces of the seeds wanted.

`t5.lines.txt` next to it holds the battle text, to pick traces that show what you want (faints, Protect, berries, weather, ...).

Pick rounds: `pickTraces.py make` plays many seeds on the engine alone (about a second a round; `--battles 21 --lobby-tail 120`
reaches rounds 2 and 3, whose rental pools hold most of the moves round 1 never deals), and `pickTraces.py pick --seen DIRS` keeps the
traces that together show the most moves, held items and abilities not in the `.lines.txt` of earlier sweeps (a move counts fully only
in Scene ON, where it is drawn). fcm1 (`docs/fcm1-catcher-sweep.md`) picked 32 of 1,200 this way.
For round 2 and later, play on through the Lobby and stop a little into it after the last wanted battle (fcr2,
`docs/fcr2-catcher-round2.md`): `--policy winning-swap --battles 14 --lobby-tail 120 --max-frames 260000` (21 reaches the Factory Head when
the seed wins that far; seed 2 Scene OFF does).

Press identity after a won battle (fcs2 / fcs3, tlp6): `python3 tools/frame-catcher/winPress.py [--catcher DIR] [--traces DIR] [--kind eot,future-sight,direct] [--detail] NAME...` takes each win's kind (end-of-turn KO, Future Sight / Doom Desire, direct) from `NAME.lines.txt` and prints whether the ROM took the replay of the engine's same SELECT press after the last faint.

SUMMARY visits and the move position switch (fct1): `makeTrace.mjs ... --summary-visits P[,Q]` (default off; with it absent no stream is drawn from and every trace stays byte-identical) makes the
test player open the SUMMARY with probability P at the swap screen's option window (`--policy winning-swap`: the stock `full` swap walk already presses at random) and in the battle party
menu's submenu (voluntary and forced, every policy; at most 2 a menu), browse it (pages, mon changes, the Moves page's select), and, on the swap SUMMARY only (the battle party's is LOCK_MOVES),
do a move position switch with probability Q (default 0.5; a quarter of them redraw on the same row, no swap). Its draws come from a third stream, so the battles are the ones P = 0 plays.
Example (3 battles, streak 14 so the swap screen is reached): `--seed 29735 --scene off --policy winning-swap --start-streak 14 --battles 3 --summary-visits 1,1`.
The option is recorded in the trace's `maker.summaryVisits`.

Count what a trace visits: `node --experimental-strip-types --no-warnings tools/frame-catcher/visits.mjs TRACE.json [--game GAME_WORKSPACE] [--write] [--log]` replays it on the engine (no ROM) and prints one JSON
line: party opens (`vol` / `forced`), party submenu opens, `sumOpen` by origin (draft / factorySwap / battleParty), move-select entries, position switches (`posSwitch`), swaps made / redraws without a swap, page and mon changes;
`--write` writes `TRACE.visits.json`, `--log` adds the per-visit `[frame, what]` list. It counts the battle party's own summary (held by the party selector, not `state.summaryScreen`), which the fcs17 scratch script missed.
Tests: `tests/frameCatcherFct1.test.ts`.

Look at any frames of a kept run: `python3 tools/frame-catcher/peek.py RUNDIR out.png engine:17480-17740/52 rom:18420-18680/52`.

Time: about 1 to 2 minutes per two-battle trace (engine 10 to 35 s, ROM 40 to 80 s, compare 10 to 30 s); Kyle's 50,000-frame live
round takes about 2 minutes. Five traces at once (`JOBS=5`) take as long as the slowest one. First findings: `docs/frame-catcher-2026-11-20.md`.

## Live-game deliveries (lvb1)

The top layer hands over real players' games now and then as `.integration/evidence/live-traces/<date>/` (the traces and a `manifest.json` that
maps each game's build stamp to its core commit). One command plays the lot (fcl1 / fcl2 did it by hand for 2026-12-09):

```sh
nice -n 10 tools/frame-catcher/liveBatch.sh DELIVERY_DIR OUT_DIR [--jobs N] [--exports DIR] [--only ID...]
```

- Per core commit it makes (or reuses, when `exports/<commit>/workspace/` already holds `src/`, `package.json` and a working `node_modules`)
  one export in `OUT_DIR/exports/<commit>/`: the `git archive <commit> workspace/src workspace/package.json` of the recipe above, with this
  workspace's `node_modules` linked. A commit that is not in git stops the batch before anything runs (it names the commits). `--exports DIR`
  looks for (and makes) the exports there instead, e.g. to share them between deliveries.
- Then `run.sh` plays each commit's games on its own export (`GAME=`, `JOBS=N`, default 2; gameplay and text checks on), one commit after
  the other. Runs: `OUT_DIR/runs/<commit>/<id>/` (report.md, gameplay.json, ...) and `runs/<commit>/summary.md`; the log of each commit:
  `OUT_DIR/logs/<commit>.log`. A failing commit group does not stop the others; its games show as NOT RUN.
- Resumable: a game whose run has `skipped.txt` (the draft never finished, nothing for the ROM to play) or `report.md` and `gameplay.json`
  is kept; run the same command again after an interruption and only the others run. Delete a game's run directory to play it again.
  `--only` takes id prefixes (several allowed).
- `OUT_DIR/live-summary.md`: the verdict line, then one row per game (id, build, core commit, frames, battles reached with the action menus
  in brackets, gameplay verdict, picture / sound stretch counts, tool notes incl. "never finished the draft"), gameplay differences first,
  then partial runs, then identical, then the games that never finished the draft; the table of `docs/live-games-20261209.md`. It can be rebuilt
  alone with `python3 tools/frame-catcher/liveBatch.py summary DELIVERY_DIR OUT_DIR`.
- Tests: `tests/frameCatcherLiveBatch.test.ts` (grouping, resume, exports on a temporary git repo, the summary on synthetic runs; no emulator).

## Button mode (btn2)

The website is in the NORMAL button mode (L is a plain L); the oracle's canonical save is L = A (`optionsButtonMode` = SaveBlock2+0x13 = 2). A
trace's `challenge.buttonMode` (`"lEqualsA"`; absent = `"normal"`) picks the mode for **both** sides: `engineRun.mjs` / `engineStates.mjs` give it to
the `FactorySession`, and `romRun.py` writes SaveBlock2+0x13 (0 or 2) right after `new_session()` and reads it back (a `button mode` staging note
in the run). So a live player's trace (no field) replays with the ROM byte set to 0: L is never sent as A and a move-menu D-pad hold never
turns into B at 60 frames. `makeTrace.mjs` writes `"lEqualsA"` only for the synthetic traces that press L or hold the move-menu D-pad for 60 frames or more
(fcs14 / fcs15), which are about the L = A behaviour. `docs/btn1-l-equals-a.md`, "btn2".

## How it works

1. `engineRun.mjs` replays the trace on `FactorySession` and records every frame's picture (each distinct picture once), every sound
   event (the engine's sound sink), the screen owner, and which menu waits for the player with its cursor (`engineMenus.mjs`: battle
   action / move / party menus and the party submenu, the summary, the draft cursor / menu / YES-NO, the swap screen, the GO ON
   multichoice and the swap YES/NO). It also writes what the ROM needs to play the same round: the six rentals, and per battle the
   trainer, the opponent's records, the player's three, the transition, the RNG before the trainer roll and the battle RNG at the first
   action menu.
2. `romRun.py` (mGBA in process, no oracle server) sets the ROM up as the engine's round and drives it:
   - the draft: the six rental records and the first trainer and sets are written, and the select screen is entered again (the lab's
     own staging, `oracle/battle_lab.py`). The re-entered screen builds its six afresh from the set ids alone, with personalities of its
     own (CreateFrontierFactorySelectableMons), and the three rented become the party; so once the cursor task runs (the six were built
     one step earlier, none is half made) each is re-stored with the engine's personality and OT id as CreateMon would have built it
     (`mons.py`): gender, the ability for a species with two, shininess and Spinda's spots follow; stats, moves and item are the ROM's own
     (the nature is the same). At each battle's first turn the player's three are checked against the engine's (personality, species,
     ability bit, gender, level, HP, stats) in the set-up list. Before this, seed 6's GROWLITHE was female without Intimidate on the
     ROM and the battle drifted from its first switch-in (docs/snd2-catcher-sounds.md);
   - each later trainer roll: from the GO ON answer, gRngValue is held at the value that makes the ROM's own roll give the engine's
     trainer and sets (found by trying from a saved state), so the attendant's comments are the ROM's own;
   - each battle-start transition: the frame that builds the opponent's party is stepped again with a trap at
     `GetSpecialBattleTransition` that sets gRngValue for the engine's transition;
   - each battle's opponent party: personality, IVs, ability bit and stats are patched to the engine's (the ROM builds them with VBlank
     draws in between, which the engine cannot follow), on the frame the battle transition starts: the build can run over several
     frames, and a patch on a half-built Pokemon is overwritten when the ROM finishes it. At the first turn the whole record (species,
     experience, level, HP, stats) is checked against the engine's; a mismatch is logged in the report's set-up list;
   - each battle's first turn: gRngValue and gRandomTurnNumber are written to the engine's on the frame the turn's action selection
     starts. Everything after that in the battle is the ROM's own (Frontier battles draw no VBlank RNG).

   - round 2 and later (fcr2): the ROM plays the Lobby and the attendant's new challenge itself; its round steps when
     `curChallengeBattleNum` goes back to 0 and stays there (it reads 0 or garbage for a frame or two at each battle start, while
     `MoveSaveBlocks_ResetHeap` copies the save, so only +1 or 0, held a few frames, is taken). Battles are keyed round × 7 + number on
     both sides. The new round's deal is stepped with traps at `GenerateInitialRentalMons` and `GenerateOpponentMons` (the engine's
     cursors: the ROM draws the engine's six and first trainer itself), and the new select screen's six get the engine's personalities.
     The deal record also says what the ROM's own order would roll from the engine's deal cursor (`romOwnOrder`, `romOwnOrderSame`) and
     whether the ROM reached `GenerateOpponentMons` at the engine's first-opponent cursor (`romCursorIsEngines`); since fop1
     (`docs/fop1-first-opponent-order.md`) both are true.
     The Factory Head's party (`FillFactoryBrainParty`, at battle start) is trapped with the engine's cursor, the overworld VBlank's
     `Random()` undone from the function's entry until it returns (about 30 frames; before hdt1 only for 20 frames,
     `docs/hdt1-factory-head-team.md`). Every `Random()` of the build is logged with its caller in `rom/head-build-<g>.json`, and the
     set-up list's "Factory Head party" says whether the build's own draws were the engine's stream back to back (`chainIsEngines`)
     and whether `frontier.rentalMons` held the engine's six (`rentalsSame`).

   Then the ROM is driven by the engine's choices. Every menu where the engine waited for the player is an anchor: when the ROM opens
   the same kind of menu, the engine's presses there are made again at the same frame offset from the menu's first frame, each
   checked against the engine's cursor (a press without effect is repeated; a cursor elsewhere is first steered to the engine's
   entry). Between menus the engine's presses are made again at the same offset from the last menu, never at a ROM menu. One exception (tlp5): the ROM's draft `summary` menu opens before the engine's; while a press the engine accepted (menu sound on its frame) is still to come before that anchor, the ROM's summary is not bound and the press is made at its offset (`Driver.summary_peek`). A ROM that
   waits at a text the engine's presses missed gets an A after the engine's own gap plus 4 seconds ("rescue"). Sounds come from
   `tools/audio/soundEventProbe.py`'s hybrid stepping (a frame is stepped instruction by instruction only when the music RAM changed).
3. `compare.py` cuts both runs at the matched menus into stretches and classes each one:
   - **identical**: the same pictures for the same frames, the same sounds on the same frames;
   - **timing**: every picture and sound of one side is also in the other side's stretch, only earlier, later or longer;
   - **content**: a picture or a sound one side shows that the other never shows in that stretch.

   Pictures are judged pixel by pixel: a pixel is "shown by the other side" when some frame of the other side near the same point of
   the stretch (60 frames past its ends included) has that colour at that place. So text printed faster on one side under the same
   animation is timing, while a wrong Pokemon, a missing fade or a sprite one tile off is content. The pixels never shown are cut into
   blobs, followed over frames, and grouped across stretches into ranked differences. Sounds: the (kind, id) lists of a stretch are
   aligned in order; an event with no partner is content (an event the other side plays just past the stretch's end is timing). The ROM
   log keeps only calls that changed the m4a RAM and ours logs every call, so before comparing: a press's sound on the first frame of the
   menu it opened counts for the menu that took the press, the same sound twice on one frame counts once, and a volume change to the
   volume the music has and a cry stop after the cry is over are left out (docs/snd2-catcher-sounds.md).

4. `timing.py` (tdr1, `docs/tdr1-catcher-timing-report.md`) measures how far each sound drifts from the ROM's; compare.py runs it on
   every run, report.md gets "Sound timing", findings.json `soundTiming`, the console line and summary.md the headline and a ranked list.
   - Per stretch, the k-th time a sound plays on our side is paired with its k-th time on the ROM: SEs, cries and music starts (BGM,
     fanfares). Pans, ducks, stops, fades and SE_SELECT (the presses' own sound) are left out.
   - A sound's gap is its drift (ROM minus ours, from the stretch start) less the drift of the paired sound before it, so one late sound
     counts once. Gaps are keyed "previous sound -> sound" ("menu <kind> -> sound" for a stretch's first).
   - A text box press between two sounds (its SE_SELECT, text.c:865-900) splits a gap. After the press the drift is the game's. Up to the
     press it is the driver's when the ROM took the same press of ours (the driver replays our presses at our offsets: `pressReplays` in
     rom/timeline.json says which press of ours each ROM press is), and the game's ("via another press") when the ROM took a later or an
     earlier one (its box was ready later or earlier than ours; measured only to the presses' spacing).
   - Not seen: presses that make no sound (a field script's `waitbuttonpress`, walking). Held A does not speed up battle text at the oracle
     save's FAST speed (AddTextPrinter, text.c:281-301), so held presses do not move prints.
   - `python3 tools/frame-catcher/timing.py RUNDIR` prints the report of a finished run (also one made before tdr1: its presses count as
     the driver's, "unknown").

The Lobby attendant's CHALLENGE / INFO / EXIT and level multichoices and its YES/NOs are menus once drawn (the game's own
`attendantAcceptsInput`); on the ROM the save dialog's YES/NO is `SaveGameTask` with `SaveConfirmInputCallback` /
`SaveOverwriteInputCallback`. The engine side prints the oracle save's player name (MEMORY), as `tools/compare/harnessPlayerName.ts` does.

Menus that open only after a printed question: the Lobby's "record your last match?" after a round is a menu from the frame its YES/NO
box is drawn (the game's own `factoryTerminalRecordMenuDrawn`, handed to `engineMenus.mjs` by `engineRun.mjs`), as on the ROM, where
`message` + `waitmessage` come before `multichoicedefault`. The after-battle RECORD / RETIRE question and the GO ON menu asked again
after it (NO, B, or "battle was recorded") are menus from the frame their text is fully printed (`postwinQuestionVisibleChars` /
`POSTWIN_QUESTION_TEXT_TOTAL`, `postwinQuestionReprintSettled`; lbb1, `docs/lbb1-lobby-b-press.md`): the game draws those two windows
and takes their input on the same frame, so a press on that frame left no frame on which the menu waited, and the ROM's menu was
unplanned (fcm1 s89-off-ws). The plan starts at the mount frame (frame 0), so a press on the round's very first frame is replayed.

When a sprite is in a different place on the two sides, check a frame after it has stopped moving: during a walk the two sides pass
through the same tiles at different moments (the first look at Kyle's Tuber picked a ROM frame mid-walk and missed the one-tile offset).

## What it cannot compare yet

- The ROM's re-entered draft screen fades in; the engine's starts settled. The first stretch (up to the first draft menu) is skipped.
- A start other than `draft` (`after-save`, the Lobby) and a non-fresh Factory record (symbols, heard speech, a streak) are not staged on
  the ROM: round 2 and the Factory Head are reached by playing the rounds before them (`docs/fcr2-catcher-round2.md`, "Still not staged").
- The Lobby's overworld RNG and NPC timers are not synced, so the Lobby NPCs' random turns differ (not a game difference).
- After a divergence the ROM cannot follow the engine's choices (an unplanned ROM menu, a battle that went differently): the run stops
  there ("stuck-at-unplanned-menu") and the report covers the stretches before it. A battle that goes differently on the ROM is an
  engine bug (or a set-up gap); it shows as content differences from that point on.
- Presses between menus are replayed by frame offset: when the two sides drift apart inside a stretch, the presses that only speed
  up text land elsewhere, so long stretches are mostly timing; that is expected.
- The summary's move select and move position switch (fct2): the ROM's sig of a `summary` menu is the live input task (`summary` / `msel` / `swit`, `summary_input_mode` in
  `tools/audio/romRoundDriver.py`, the read the round replay's `SummaryKeyPump` uses; the position switch is a summary menu too, so it no longer ends the anchor), the engine's
  sig carries `:sw` while its position switch is up, and a press waits for the input task its engine sig stands for (`plan.summary_mode_of`; at most `SUMMARY_MODE_WAIT` frames, then
  it is made anyway and `summary-mode-timeout` is logged). The cursor inside the select is still not steered (`steer_button`); a press there is replayed once.
- A summary visit that never takes input (fct3): the summary takes no input for its first 4 frames (`inputLockTicks`), so a draft or battle party SUMMARY closed by the press on the first free frame (no page or mon change) was never a sampled `summary` menu and left the ROM driver no anchor (fcs18 F1 / F2). `MenuSampler` (`engineMenus.mjs`, used by `engineRun.mjs`) adds a `summary` entry at the open frame when such a visit closes; a visit with a sampled `summary` menu keeps its list as before.
- Pan changes of a running sound (`pan` events) are not compared; cry pitch / length details are not checked.
- The draft's YES/NO: the ROM's `Select_Task_HandleYesNo` is live about 43 frames before the cursor is set to YES
  (`battle_factory_screen.c:1850`), so the driver reads NO, steers, and the comparator then drops the ROM's A click as a steer press
  (a false "ours plays SE_SELECT" in the draft). The engine's swap-screen picker counts as a menu while it still fades in, so the
  stretch lengths around it do not compare.

## Gameplay and text checks (fcl1, widened in fcl2)

The picture/sound compare says nothing about whether the battles went the same way. `run.sh` runs three checks after it (fcl2; `GAMEPLAY=0`
switches them off): `engineStates.mjs` (the engine's state at each battle action menu), `gameplayCompare.py` and `textCompare.py`. The
gameplay verdict is at the top of each `report.md` ("## Gameplay": identical, or the first differing menu and fields; also `gameplay.json`,
`gameplay.txt`, `text.txt`, `states.json` in the run's directory) and in `summary.md` (one line per run, then the picture table).

- `node --experimental-strip-types --no-warnings tools/frame-catcher/engineStates.mjs TRACE.json OUT.json [--game WORKSPACE]` replays the
  trace without drawing and writes the engine's state at every battle action menu (`OUT.json`) and the battle messages of each resolution
  (`OUT.texts.json`).
- `python3 tools/frame-catcher/gameplayCompare.py OUT.json RUNDIR [--json F] [--report-md REPORT.md]` sets those against the ROM's
  `actionMenuStates` (`rom/timeline.json`; `romRun.py battle_state()` reads them on the frame the ROM's action menu opens). Compared at
  each menu: the battle and turn number (gRandomTurnNumber); both active battlers' species, HP, speed, 8 stat stages, status1, four
  moves, PP and held item (gBattleMons); both whole parties in order, bench included: personality, species, HP, status1, held item,
  moves, PP (gPlayerParty / gEnemyParty, `mons.read_mon`, the substructures decrypted by `decrypt_mon`); the RNG (below).
  Verdicts: identical; different (a field differs, or the ROM shows a menu the engine does not); partial (the ROM run stopped before the
  engine's last menu: the menus it reached are compared, its driver stop is named); nothing compared (no battle menu).
  Exit status 1 only for "different". The first differing menu of each battle is printed with every field that differs there.
- A ROM party record is read with the checksum check. One that fails (the frame ended inside `EncryptBoxMon` / `DecryptBoxMon`, a reader
  artifact) keeps its unencrypted fields (personality, HP, status1) and loses species, item, moves and PP for that menu; the count is
  in the verdict line. The 7 live games of fcl2 had none. A party that is the same set in another order is "party order" (the mons are
  then paired by personality, so an HP or PP difference still shows). The Factory's `gEnemyPartyCount` reads 0 at the menu, so the
  parties are read as all six slots, an all-zero slot dropped.
- **RNG.** The ROM's gRngValue at its menu cannot be set beside the engine's: the menu opens 6 to 7 frames after
  `HandleTurnActionSelectionState` starts, and in those frames the foe's move choice (`OpponentHandleChooseMove` ->
  `BattleAI_ChooseMoveOrAction`, `battle_controller_opponent.c:1567`) draws from it, while the engine draws it after the player's choice
  (12 of 13 menus of one game read different values at the menu, the turn's start matched on all). So the ROM's value is read on the frame
  `gBattleMainFunc` becomes `HandleTurnActionSelectionState` (`turnStart.rng`, before the AI's draws), against the engine's value at its
  menu, which is that moment (the two agreed at all 155 compared menus of the 7 live games of fcl2). A battle's first turn is set by the driver (it writes the engine's value
  on that frame), so those menus are not counted; every later turn is the ROM's own RNG chain from there, so one wrong or missing draw in
  a turn shows as an RNG difference at the next menu. A return from the party menu to the action menu is not a new turn start
  (the first version counted it; `romRun.py` keeps the turn start across BattleMainCB2 leaving).
- `python3 tools/frame-catcher/textCompare.py OUT.json RUNDIR` sets the messages against the ROM's printed strings (`texts`) as word
  streams. Known noise: trainer speeches and the next battle's intro are only on one side, the last turn of a trace is cut on the ROM, a
  menu rejection message ("can't use the same move in a row") is only on the ROM. Its last line goes into the report's "Messages:" line.
- A trace that never finishes the draft has nothing for the ROM to play; `run.sh` writes `skipped.txt` for it and goes on.
- Tests: `tests/frameCatcherGameplayCompare.test.ts` (the compare on synthetic states, no emulator). The compare is only as wide as the
  list above: not read on the ROM side: status2 / status3, volatile timers, the PP bonuses, the opponent's AI memory, the party mons'
  experience / friendship.
