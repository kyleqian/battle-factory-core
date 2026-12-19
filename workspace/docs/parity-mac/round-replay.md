# Round replay: whole Battle Factory rounds on the real ROM (2026-11-18)

Every real-ROM replay before this one was the first battle of a freshly rented team (the lab's `factoryLegal` staging). This tool replays a
whole round: up to seven battles, with the win, the heal, the swap and the next trainer between them, on the ROM and on the engine's round
orchestrator, and compares them at the start of every battle and turn by turn.

## How to run

```sh
cd workspace
REPLAY_OUT=/abs/outdir tools/audio/romRoundReplay.sh SEED [POLICY [SWAP [CHALLENGE]]]
python3 tools/audio/romRoundSummary.py /abs/outdir
```

- `POLICY`: the test player of the battles, `census` (default), `ai-v1`, `random-v1` (`replay-players.md`) or `power-v1` (below).
- `SWAP`: the swap decision after a won battle, `never` (default), `weakest` or `random` (below).
- `CHALLENGE`: the 0-based Level 50 challenge, 0..7 (default: the census mapping's challenge of the seed). The round starts at battle
  number 0 of that challenge (`--round=1` of `soundCensusRomReplay.ts`).
- `REPLAY_SCENE=on` drives Battle Scene ON. `REPLAY_FRAME_BUDGET` / `REPLAY_DRIVE_FRAMES` raise the per-battle caps for very long battles.
- `REPLAY_SYMBOLS=1|2`: the player holds the silver (and the gold) Factory symbol (`FLAG_SYS_FACTORY_SILVER` / `GOLD`, staged after the lab
  staging, as the lab does for a factoryBrain staging). With 1, challenge 5's seventh battle is gold Noland and challenge 2's is ordinary;
  with 2, Noland's return battles are at 21, 42, 63, ... (`frontier-record.md`). The ID gets `-gold` / `-sym2`.
- `REPLAY_HEARD=S,G` (0 or 1 each): the heard-speech bits the save starts with (`battledBrainFlags`, Factory bits `1 << 8` silver, `1 << 9`
  gold), staged with the symbols; the engine's round starts with the same record (`ROM_REPLAY_HEARD`, checked as the library checks a start
  record). Absent: the bits as the checkpoint holds them (none) and none on the engine. The ID gets `-hS-G`.
- `REPLAY_ROUNDS=R`: R rounds back to back. After a round ends (a loss, a draw, or the seventh win) the ROM plays the Lobby (the result text,
  the save, the record prompt), talks to the attendant (the player stands facing him), takes the challenge at Level 50, saves, walks in and
  plays the new draft (the rental screen, driven by RAM state: the first three rentals with no species twice, the rule the engine's player uses).
  Nothing is staged between rounds. The ID gets `-rR`.
- `REPLAY_LOBBY=1` (rwr1, off by default): also compare each round's end in the Lobby ("The Lobby" below). The ID gets `-lobby`. Without it every
  argument, output file and summary line is what it was.
- `REPLAY_GOON=N:record|rest|retire` (rwr1, off by default): take that GO ON menu item after battle N (0-based over the run) and compare it ("The GO ON menu"
  below). The ID gets `-gN-ITEM`. `retire` also compares the Lobby (as `REPLAY_LOBBY=1` does) and ends the round there.
- `REPLAY_SUMMARY=N` (rwr2, off by default): after battle N (0-based over the run) open the SUMMARY of the own Pokemon the swap policy gives up, let the
  summary screen run, close it, then decide ("The swap screen's SUMMARY and refusal" below). The ID gets `-sumN`.
- `REPLAY_REFUSE=N[:stage]` (rwr2, off by default): after battle N try a pick the swap screen refuses first (the beaten trainer's Pokemon whose species a kept
  Pokemon holds), take the ROM's refusal text, then make the policy's normal choice. The ID gets `-refN` (`-refN-stage`). Both options leave every argument, output
  file and summary line what it was when unset; they need a swap policy that swaps (`weakest`, `random`), else the compare says why nothing was applied.
- `REPLAY_DRAFT_SUMMARY=R[:slot[:rents]]` (rwr3, off by default): in the draft of round R (1-based over the run, so `REPLAY_ROUNDS` >= R and R >= 2: only a chained run's next
  draft is driven) open the SUMMARY of rental candidate `slot` (0..5, default 0) after `rents` rentals (0..2, default 0; with a ball rented its sprite rocks and rolls `Random()`),
  hold it 150 frames, close it with B, close the menu with B, then draft as usual ("The rental screen's SUMMARY" below). The ID gets `-dsumR[-slot[-rents]]`. Unset, every argument,
  output file and summary line is what it was (3 of 3 re-drives `cmp`-identical, below). Set, a view whose frames differ makes that battle's `match` false: it is a finding, not noise.
  One class is known (rsd1, below): a ROM lag frame on the way back (B to the menu 56 against 57, one fewer draw at rents 0) keeps the battle's `match` false but counts for `matchExceptKnown` (`knownDraftSummary` on the battle),
  which is what the day job's rows and `triageRoundHunt.py` read; everything else on the view still differs.
- `REPLAY_MOVESWITCH=N:a:b[,N:a:b...]` (rpa5, off by default): in battle N (0-based over the run) swap move slots a and b with SELECT at the first fight menu, then pick the policy's move where it landed; the ID gets `-mswN-a-b` (below).
- `ROM_REPLAY_SWAP_OVERRIDE=N:player|enemy`: after battle N (0-based, over the whole run) cancel the swap instead (YES, then back out at that
  list). The swap policy `cancel` does this after every win.
- `REPLAY_PROMPT_DELAY=K@N`: the ROM waits K more frames at the swap prompt after battle N (0-based) before answering, like a slower player.
  Every overworld frame draws one VBlank `Random()`, so this moves the RNG cursor of everything rolled after it (the next trainer, Noland's team)
  without any memory write; battles 0..N are unchanged. The ID gets `-dK@N`.
- Writes `OUTDIR/ID.cmp.json` (the compare), `OUTDIR/ID.drive.json` (the ROM drive) and `OUTDIR/ID.d/` (`setup-N.json` per battle and the
  engine's `engine.json`); `ID` = `SEED-POLICY-SWAP-cC`. Many rounds: a list of `SEED POLICY SWAP CHALLENGE` lines through
  `xargs -P 8 -L 1 tools/audio/romRoundReplay.sh` (about 8 lanes on the Mac; a seven-battle round takes about 40 seconds).

## What happens

1. `soundCensusRomReplay.ts request --round=1`: the engine's census battle of the seed at the first battle of the challenge gives the
   factoryLegal request (the player's three rentals, the trainer, the opponent's three sets).
2. `tools/audio/romRoundDriver.py` (one mGBA process for the whole round): the lab stages battle 1 as for a single replay. From then on
   nothing is staged; the ROM plays the round. For every battle N:
   - at the first action menu it writes `setup-N.json` (the `--setup-out` read-back plus `round`: battle number, streak, trainer,
     `gFrontierTempParty`, the trainer history `frontier.trainerIds`, the six `rentalMons` records, and the RNG record of the frame that
     rolled this battle's trainer);
   - it runs `soundCensusRomReplay.ts round` on `setup-0..N`: the engine plays battles 0..N on its round orchestrator and gives battle N's
     decisions and, after a win, the swap decision;
   - it drives battle N with those decisions (the closed-loop decision driver, as for one battle);
   - after a won battle 1..6 it drives the screens between the battles by their RAM state: the win text, the heal, GO ON, the swap prompt
     (B = NO, A = YES; only the swap prompt's YES/NO box is answered, checked by the script's return address), the swap screen (own
     Pokemon, SWAP, the beaten trainer's Pokemon, YES; by the swap screen's task and cursor fields), "Your swap is complete", the walk, the
     next trainer's intro, up to the next first action menu. No A is pressed once the player's controller holds the choose-action command.
3. `soundCensusRomReplay.ts round-compare`: per battle, the battle-start check, the trainer-roll check and the turn compare (the timeline
   and the wide compare of `wide-compare.md`). A round matches when every battle driven matches in all three.

## Rounds back to back

At the first battle of every later round the engine carries the counters with the site's own chaining (`factoryRoundChaining.ts`:
`advanceFactoryCarry` at the Lobby, `carryForNewChallengeAfterLobby` when the last round was lost) and runs the production round construction
(`createFactoryRoundBattleOrchestrator` with `generateInitial`, as `core.ts` builds a chained round) from each cursor of the ROM frame that rolled
the new draft. It must give the ROM's six rentals and the ROM's first trainer and sets. The battle is then played from the engine's own records
(set, fixed IV: the rental rank) with the ROM's personality cursors. The battle-start check then covers the carried streak, rent count, swap flag
and symbol count. One known difference is named apart: the first trainer's roll order (`first-trainer-after-draft-picks.md`, not fixed).

## The test (no emulator)

`tests/parityMacRoundReplayFixtures.test.ts` replays recorded real-ROM runs (`tests/fixtures/round-replay/*.json.gz`, seventeen files, about 270 KB in all) through
`soundCensusRomReplay.ts round` and `round-compare`, and checks every battle start, every trainer and draft roll and every turn, as the ROM replay
does; what each run is for is pinned on the ROM's own data. `tools/audio/romRoundFixture.py RUN NAME --note ...` makes a fixture from a run of
`romRoundReplay.sh`: it keeps the setup fields the engine reads, the ROM drive fields the compare reads, and of the ROM timeline every row the turn
compare can align an engine state to (cdg1: the rows the recording engine matched, every between-action row with `currentMove` 0 and the last row) and Noland's lines;
it refuses a run that does not match. `compareBattle` looks the engine's states up in order among the ROM rows and ignores ROM rows no engine state matches, so a
fixture may hold more ROM states than the engine shows; before cdg1 only the matched rows were kept and a fixture failed as soon as the engine showed one more real ROM
state (dig5c: never-swap battle 5, the state the ROM holds between a Dig charge and release; fixed by re-recording). Cost: a new fixture's timelines are ~3.5x longer (never-swap
14.5 -> 20.2 KB). Fixtures made before cdg1 keep their bytes (matched rows only) until re-recorded; **re-record recipe** when one fails with "an engine state ... not on
the ROM timeline" after a presentation change: `REPLAY_OUT=/abs/dir tools/audio/romRoundReplay.sh SEED POLICY SWAP [CHALLENGE]` with the fixture's own options (`options` in the
fixture; the note names the run), then `python3 tools/audio/romRoundFixture.py /abs/dir/ID NAME --note TEXT [...same flags]`, and check the run still matches
(`.cmp.json` `matchExceptKnown`). Test of the row selection: `tests/cdg1RomRoundFixtureRows.test.ts`. The fixtures:
never swapping, swapping every win, cancel after YES, silver Noland holding the swapped-away set (fix 45), gold Noland (staged symbol), a draft
rolled at 15 rents, a draft rolled at 256 rents (fix 46; the start count staged before battle 1), the unbroken 42-battle run below, and six with
a staged Factory record: both symbols at battles 21, 42 and 63 (challenges 7 and 8 back to back), one symbol at battle 21, a heard silver speech
with no symbol, a heard gold speech with one symbol. `alignment-adjacent-turn-number-2011240` (one lost battle) pins the strict alignment (`tests/romReplayAlignment.test.ts` runs the search on it). Reverting fix 44 fails the first eight, fix 45 the three with Noland among them, fix 46 the
wrap run, fix 48 the 42 and 63 runs, fix 49 the record runs.

**One battle of a run (`--battle N`, tlp7 / tlp9).** `romRoundFixture.py RUN NAME --note ... --battle N` cuts a run to its battle N. A battle is not built from
data of its own: from battle 1 on the consumer builds it from the engine's round flow out of the end state of the battle before (swap record, rentals, excluded
trainer ids, rent count, the schedule), so the engine has to play battles 0..N-1 first. It can, cheaply, because `round` never reads the ROM's drive (only
`round-compare` does): the cut keeps the setups 0..N (with `knownK` and `playerVariants`, which make the alignment of each battle a one-try replay), and the ROM's
drive rows (the heavy part: timelines and wide states) of battle N alone. A battle before N has `drive: null`; `round-compare` then runs only its start check (all six
Pokemon against the setup, the roll, the swap) and that the engine won it (`engineOnly: true`), and `tests/parityMacRoundReplayFixtures.test.ts` skips the turn checks
for such a battle. The `between` record (the ROM's swap record, Noland's lines) is kept for battle N-1 only, the one N's speech compare reads. `recordedFrom.battle` is
N and `expect.battles` is N + 1. Pinned by `tests/romRoundFixtureCut.test.ts` (never-swap cut at battle 3: the cut's rows equal the whole fixture's, the replay matches).
Proof on rhd3 (a scratch cut of `rhd3-poison-fang-poison-target-no-poison-point` at `--battle 4`: 5 setups, 1 ROM battle, 4.8 KB against 15.6 KB, replay 4.2 s against
5.3 s): it matches on master, and on a scratch copy with rhd3's `battleScriptHitChainOpcode.ts` change reverted battle 4 diverges after 2 of 13 states, the same
failure the whole fixture gives. The cost that stays: the battle-N cut still replays N battles on the engine and needs setups 0..N, so its saving is the ROM rows, not the
engine's time; a later battle that follows a round boundary (`setup.round.battleNum === 0`) is cut the same way, its setups carry the draft roll record.

At challenge 8 the draft's rentals have rolled IVs (the select screen reads the fixed-IV table one row past its end). The tool then finds each
picked rental's personality and IV words in the ROM's random stream from the draft roll (VBlank draws can fall between them) and applies the
engine's rule; the strongest-draft pick is then the ROM player's own (`selectedFrom: "rom-party"`), since it depends on those IVs.

## The unbroken run

`REPLAY_ROUNDS=6 REPLAY_DRAFT=strongest REPLAY_SEARCH=300 REPLAY_STOP_ON_LOSS=1 tools/audio/romRoundReplay.sh SEED power-v1 pace 0`: one ROM
play from streak 0, rent count 0 and no symbols, nothing staged after battle 1. The engine predicts each battle (it has matched every turn so
far), so before the ROM plays a battle the engine tries other plays of it (`power-eps` tries) when its first play loses, and the ROM plays the
first that wins; the ROM never needs a retry. `pace` swaps after every win of the first two rounds (14 rents), then only when the swap does not
make the team weaker; `strongest` drafts the three strongest rentals.

## What is compared

- **At the start of every battle** (the engine at its first action menu against the ROM at its first action menu): the battle number,
  the streak, the rent count (`factoryRentsCount`) and the swap flag the next win pays (`sPerformedRentalSwap`), the trainer, the opponent's
  three set ids, the player's three set ids, and every field of all six party records: species, level,
  personality, experience, friendship, ability slot, held item, moves, PP, PP Ups, IVs, EVs, max HP, HP, the five stats, status.
  This is where the heal (HP, PP, status), the held items restored (`factory_resethelditems`), the swapped Pokemon (built from the beaten
  trainer's record, friendship 0, `CopySwappedMonData`), the next trainer's three Pokemon and their IVs (the seventh battle's higher IV,
  `GetFactoryMonFixedIV`) are checked.
- **Noland** (the seventh battle of challenge 2 with no symbols): his team is rolled at the battle's start, after the swap (fix 45), with
  VBlank draws between the members, so the engine adopts the ROM's team (`adoptedNextBrainOpponent`); `adoptFactoryBrainOpponentSchedule`
  refuses a set the engine's own rules (its exclusion list at the swap's result) would not roll, and that refusal is the check.
- **The trainer roll** (battles 2..7): the engine's own production code (`preGenerateFactoryRoundNextOpponent`, the GO ON pre-generation,
  no adoption) is run from each RNG cursor of the ROM frame in which `gTrainerBattleOpponent_A` and `gFrontierTempParty` took their final
  values; it must give the ROM's trainer and the ROM's three sets within that frame's draws. This checks the trainer table of each battle
  number (the seventh battle's "hard" table, `battle_tower.c:1104-1129`), the trainer history (no trainer twice in a round), the set range of
  the challenge and every rejection rule of `GenerateOpponentMons` (Unown, the player's and the beaten trainer's species, duplicate species
  and items).
- **Turn by turn**: as for one battle (`compareBattle`: HP of both sides, `gRngValue` and the last moves after every turn; the wide state at
  every decision).
- **The save's Factory record** (`frontier-record.md`): at every battle start the two heard-speech bits as well (the ROM's
  `battledBrainFlags`, the engine's facility state). Noland's lines: the driver finds each of his texts' commands in the battle room script's
  bytecode (`BattleNoland` .. the first text; the msgbox's `loadword`, the `message` command) and records a line while the script pointer, or a
  `callstd` return address on the script stack, sits just past one (up to 3 bytes: the `call DoNolandBattle` after a msgbox leaves its return
  address 7 bytes on, for the whole battle). Before his battle the engine's speech (`battleRoomStateForOpponent` with the tier's heard bit, as
  `core.ts` builds the battle room; a first speech sets the bit, as `core.ts` does) must be the ROM's lines: the first speech and the short
  lines, or the short lines only. After a round's last battle the lines of the symbol (`DefeatedNolandSilver` / `Gold`) must be there exactly
  when the engine's round outcome gives a symbol. After the run's last battle the ROM plays on to the next draft screen (the epilogue) and
  the save's symbols and heard bits there must be the engine's. The site itself shows no symbol scene (below).

## The Lobby (rwr1, `REPLAY_LOBBY=1`)

Off by default (a default run's `cmp.json`, `drive.json` shape and summary are byte-for-byte what they were: `REPLAY_LOBBY` unset adds no key anywhere).
With it, the driver reads the save before the Lobby's result script runs and again at the first frame the player has control again (the script
context idle, `CB2_Overworld`, after `LookForwardToNextVisit`), and records the result script's text lines in the order the script pointer reaches them
(the same bytecode search as Noland's lines, over `LostChallenge` .. `ResumeChallenge`). Every round that ends is checked, a loss, a draw and a seventh win,
in a single round (the epilogue) and in a chain (before the new draft). Per round end `cmp.json` gets `battles[n].lobby`
(only then) and `screensMatch` includes it. The engine's side is its own pure rules, no engine change: `applyFactoryBrainRoundOutcome` (award, symbol),
`advanceFactoryCarry` / `carryForNewChallengeAfterLobby` (streak, rents, symbols), `factory-ending-policy.json` (the lines and their order).

| row | engine | ROM |
|---|---|---|
| `kind` | won / lost | the battle's outcome 1 / 2, 3 (draw) |
| `bpAwarded`, `battlePointsTotal` | the award; the total as the ROM's own total before the Lobby plus the award, capped at 9999 | `frontier.battlePoints` (SaveBlock2 `+0xEB8`) |
| `cardBattlePointsAwarded` | the same award | `frontier.cardBattlePoints` (`+0xEBA`), which `GiveBattlePoints` also raises (`frontier_util.c:1897-1909`) |
| `symbols` | `newSymbolsCount` | `FLAG_SYS_FACTORY_SILVER` / `GOLD` |
| `winStreakActive`, `winStreak`, `rentsCount` | 1 and the carried streak / rents after a win; 0, 0, 0 after a loss | the active bit (`winStreakActiveFlags` `+0xCDC`, `1 << 8`), `factoryWinStreaks` (`+0xDE2`), `factoryRentsCount` (`+0xDF2`), each read as 0 while the bit is clear |
| `lvlMode` | 0 (Level 50) | `lvlMode` bits (`+0xCA9`) |
| `texts` | the policy's order; the record prompt dropped when the save disables recording | the lines seen |

The streak and the rents are compared as the next `factory_init` would see them: a loss or a retire clears the active flag but leaves the raw streak in
the save (`LostChallenge`), and `InitFactoryChallenge` zeroes both when the flag is clear (`battle_factory.c:208-212`); the raw value is in `romRaw`.
The lab's staged save sits at the 9999 point cap, so `battlePointsTotal` is marked `saturated` and cannot show an award: `cardBattlePointsAwarded` does.
Not modelled by the engine, reported in `lobby.notModelled` and never compared: `factoryRecordWinStreak` / `factoryRecordRentsCount` (`frontier_checkairshow`,
`frontier_util.c:1611-1614`, raises them when the streak passes the record, a lost round too: a loss at streak 36 leaves record 36), `curChallengeBattleNum`
(7 after a regular seventh win; 6 after Noland's, whose `DefeatedNoland` script does not set it), `challengeStatus`, and the record-disabled bit.
`tests/parityMacRoundLobbyFixtures.test.ts` replays four recordings (a loss, seven wins, gold Noland at 5 + 10 points and two symbols, two lost rounds
back to back) without the emulator and checks that a changed ROM fact or line is reported.

## The GO ON menu (rwr1, `REPLAY_GOON=N:record|rest|retire`)

Off by default (nothing is added to any output without it). After a won battle N (0-based over the run; not the last battle of a round) the ROM shows the GO ON
menu (GO ON, RECORD, REST, RETIRE; the cursor is `sMenu`'s s8, RECORD is dropped when the save disables recording). The driver moves the cursor to the item and answers
its prompt; `cmp.json` gets `battles[N].goon` (and `screensMatch` includes it). Compared: the text line of the item (`RecordLatestBattle`, `SaveAndQuitGame`,
`RetireFromChallenge`), the answer (RECORD **NO**, REST YES, RETIRE YES), and the cursor the ROM had at the press against the item's place in the menu. The engine has no
GO ON menu: it takes the same choice as an event of its round orchestrator (`--goon=N:item`) and takes the text lines from its policy.

- RECORD: the prompt is answered NO, nothing is saved, the round goes on and every later battle is compared as usual.
- REST: the save and quit prompt is answered YES; `PauseChallenge` saves, `frontier_reset` soft-resets the game. The driver presses A through the title and Continue; the
  resumed challenge shows the swap prompt again, and the next battle's trainer and sets are rolled again from the RNG the boot left (the engine takes that roll from the ROM
  as for every battle, "What the engine takes from the ROM"). What is checked is that every following battle start and turn matches. Only a win followed by a GO ON menu can rest.
- RETIRE: `RetireFromChallenge` YES; the round ends there, the Lobby's result is compared (kind `retired`: no award, streak and rents 0 as the next `factory_init` would
  read them, raw values in `romRaw`; the texts `ReturnMonsSaveResults`, `RecordLastMatch`, `LookForwardToNextVisit`). The engine ends it as a loss
  (`applyFactoryBrainRoundOutcome({outcome:"loss"})`, no engine change). A chain (`REPLAY_ROUNDS=R`) goes on to a new challenge.

If the battle N was not won (or was the seventh), there is no GO ON menu: the compare then says `applies: false`, matches, and `drive.json` has `goonNotApplied`.
`tests/parityMacRoundLobbyFixtures.test.ts` replays a RETIRE after battle 2, a RECORD and a REST after battle 1, and checks a wrong answer, cursor or text is reported.

## The swap screen's SUMMARY and refusal (rwr2, `REPLAY_SUMMARY=N`, `REPLAY_REFUSE=N[:stage]`)

Off by default (a default run's `cmp.json`, `drive.json` shape and summary are byte-for-byte what they were; three 20261211 day-dir rounds re-driven without the options
compare `cmp` identical). Each adds `battles[N].screens` to `cmp.json` (and to `screensMatch`) and `between.screens` to `drive.json`; the next battle's trainer roll and start
state are compared as always, so a screen that leaves the game in another state shows there too. The engine has no frame model in the replay (it takes the RNG from the ROM),
so the engine's side is its own swap screen measured once per compare (`tools/integration/swapScreenFrames.ts`: a `FactorySession` played to its first swap screen, the screen's
pure `tick`), in frames from the press to the first advance that takes the next press; the decisions are the engine's species rule. All of it lives in
`tools/integration/swapScreenReplay.ts` (pure, `tests/rwr2SwapScreenReplay.test.ts`) and the `ScreenScript` of `tools/audio/romRoundDriver.py`.

- SUMMARY: only the own list's option popup has it (SUMMARY, SWAP, RECHOOSE). On the own Pokemon the policy swaps out the driver presses A on SUMMARY, waits for the summary
  screen (the main callback is `CB2_InitSummaryScreen`, then its own `MainCB2`; `sMonSummaryScreen` is freed but not set to NULL, so it cannot tell open from closed), holds it 150
  frames, presses B, and waits for `Swap_Task_HandleMenu` input again. Compared: it opened, the slot, the slot and menu cursor back, A to the summary's first input (the
  fade-in's end: `gPaletteFade.active`, bit 7 of the byte at +7, falls; the srt1 number is 63) and B to the popup's first input (42). Needs a swap that is accepted (a kept
  team or a cancelled swap opens no list: `applies: false` with the reason).
- REFUSE: on the beaten trainer's list the driver moves the cursor to a Pokemon the ROM refuses (`Swap_AlreadyHasSameSpecies`: its species is one a kept own Pokemon holds)
  and presses A; the ROM shows `gText_SamePkmnInPartyAlready` in `Swap_TaskCantHaveSameMons` (state 1 waits for A/B), the driver dismisses it, and the policy's own pick goes on.
  Compared: the ROM refused (no YES/NO prompt), the pick and the own Pokemon chosen, the dismissal, the cursor back, A to the text's first input (engine 24) and the dismissal to the
  picker's first input (engine 24). When the beaten trainer has no such Pokemon the compare says so (`applies: false`, "no pick to refuse") and the normal swap goes on.
- `:stage`: **in a real round no such Pokemon exists.** `GenerateFactoryOpponent` draws the trainer's Pokemon to differ in species from all six `rentalMons` slots
  (battle_factory.c:340-348), and a swap writes the beaten trainer's Pokemon into those slots, so the species rule (`Swap_AlreadyHasSameSpecies`) never fires; the 4 natural
  `REPLAY_REFUSE` rounds that had a swap and a scan of 160 seeds' first battles (a trainer's species against the player's three) found none. `REPLAY_REFUSE=N:stage` makes the pick exist when there is none: the driver copies the beaten
  trainer's first Pokemon (the whole 100-byte party struct, so its checksum holds) over the first kept own slot before the A, and puts the slot back when the picker is
  back, before the policy decides. It is a staging write like the lab's ("Two staging writes"); the engine side says `staged: true`.

Measured (2026-12-11, Battle Scene off and on, challenges 0..7, `power-v1` and `ai-v1` players, swap policy `weakest`/`random`; evidence under `.integration/evidence/rwr2/`):
`REPLAY_SUMMARY` 15 rounds, 8 applied and every row MATCH (opened, slot, slot and cursor back, 63 and 42 frames, the next battle's start), 4 not applied, 3 ended before battle N.
`REPLAY_REFUSE=N:stage` 9 applied rounds: the ROM refused every one (no YES/NO prompt), the pick, own Pokemon, dismissal and cursor back match, **the frames differ by one**: A to the
text's first input is 25 on the ROM in 8 of 9 rounds (24 in one) against the engine's 24 (`FACTORY_SWAP_INPUT_DELAYS.duplicateSpecies`, factorySwapPresentation.ts), and the dismissal to the
picker's first input is 23 on the ROM in 9 of 9 against 24. The first differing states: the ROM's `Swap_TaskCantHaveSameMons` reaches state 1 at +24/+25 after the A (A at 1147, state 1
seen at 1172) and `Swap_Task_HandleChooseMons` reaches state 1 at +23 after the dismissing A (A at 1175, seen at 1198); the engine's `duplicateSpecies` takes a press from +24 and its
`duplicateReturn` hands the picker input from +24. The pair adds up (48 frames A to picker in both) when the ROM is at 25, so the text appears one frame later and the return is one frame
faster on the ROM. The engine is not changed here (a finding for the site's swap screen).

Not applied (reported, a match): the round ended before battle N, the engine has no swap offer, the policy keeps the team or cancels. The rental screen's SUMMARY is `REPLAY_DRAFT_SUMMARY` (below).

## The rental screen's SUMMARY (rwr3, `REPLAY_DRAFT_SUMMARY=R[:slot[:rents]]`)

What it does, on the ROM (`romRoundDriver.py`, `DraftSummaryScript`, driven by RAM state, the same main-callback detection rwr2 uses for the summary screen): in round R's draft, once the
choose task is at input (`CB2_SelectScreen`) and `rents` balls are taken, move the cursor to `slot` (LEFT/RIGHT), A (the menu opens), UP to the first item, A on SUMMARY, hold the
summary 150 frames after it was first seen, B (back to the menu), B (closes the menu, back to the choose task), then the normal draft goes on. The engine does the same inputs on the
same advances. What is compared: opened, slot, slot and menu cursor back (0), round and rents as asked, and the frames, counted from the press (advance 0) to the first advance that
takes a press ("taken", as for the swap screen): A on the slot to the menu's first input, A on SUMMARY to the summary's first input, B to the menu's first input, and the LCG steps the
RNG took over the view. The engine's numbers are measured once per recorded view on the anchor draft (`tools/integration/draftSummaryFrames.ts`; it has no rented ball, so with
`rents` > 0 the draws row is left out and the ROM's surplus over one per frame is reported under `info`). The next battle starts from the ROM's RNG, so the trainer roll, rentals and start
state match regardless; the draw count and the frames are the real check.

Measured (2026-12-11, `nice -n 10`, at most 2 ROM jobs at once, Battle Scene off and on, challenges 0, 4, 5, 6, 7, `power-v1`/`ai-v1`/`random-v1`/`census` players, symbols 0/1/2,
`REPLAY_ROUNDS` 2 and 3, slots 0..5, rents 0..2; evidence under `.integration/evidence/rwr3/opt/`): 13 rounds, 12 applied, 1 not applied (`2080029-...-gold-r3`: the run ends in a
frame-cap in battle 2 with or without the option, as its round-hunt file says, so it never reaches round 2's draft). In all 12 every other battle of the round still matches. The
view's rows:

| Row | ROM | Engine | Result (12 applied) |
|---|---|---|---|
| opened, slot, slot back, menu cursor back, round, rents | as asked | as asked | MATCH 12/12 |
| A on slot to the menu's first input | 25 | 25 | MATCH 12/12 |
| A on SUMMARY to the summary's first input | 63 | 63 | MATCH 12/12 |
| B to the menu's first input | 56 (2), 57 (10) | 53, dsr1: 57 | rwr3 DIFFERS 12/12; dsr1 MATCH 10/12 (the 2 ROM 56 views: a CPU-time lag frame); rsd1: those are match-except-known, 3 of the 24 views applied |
| LCG steps over the view (rents 0) | 232 or 233 = one per frame | 229, dsr1: 233 | rwr3 DIFFERS 5/5; dsr1 MATCH 3/5 (the same 2 views); rsd1: known with them (232 against 233) |
| surplus draws over one per frame (rents 1 or 2) | 0 (5 rounds), 1 (2 rounds) | n/a | the engine has no ball to compare |

**Finding (the site's engine is not changed here).** The only difference is the way back from the summary: the engine hands the menu's input 53 frames after the B, the ROM 56 or 57,
and since every draft frame draws one VBlank `Random()` (main.c:365) the draw count is short by exactly the same 3-4. After the view the engine's RNG is thus 3-4 steps behind the
ROM's; in the replay that does not show, as the engine takes the ROM's RNG at the next battle, but on the site every later draw is shifted. The ROM's way back (run 2081087, B at 2543):
`CB2_InitSelectScreen` is entered +23 after the B, the menu task is in state 13 (`STATE_MENU_RESHOW`) at +35, 12 at +36 and `STATE_MENU_HANDLE_INPUT` (3) at +57; `Select_Task_HandleMenu`'s
`STATE_MENU_REINIT` waits for `!gPaletteFade.active` (battle_factory_screen.c:1651). The engine's `toDraft` transition is `EXIT_FADE_OUT_TICKS` 18 + `EXIT_BLACK_HOLD_TICKS` 20 +
`FADE_IN_TICKS` 15 = 53 (summaryScreen.ts `advanceTransition`) and gives the input back the tick it ends, while the way in adds `SUMMARY_FADE_FINISH_TICKS` 4 for the same
`gPaletteFade.active` latency (summaryScreen.ts:31, "ROM measured: input at P+63 = 20 + 24 + 15 + 4"). The likely fix is the same 3-4 tick latency on the way back (`returnTarget` "draft"); the swap
screen's way back is already 25 black ticks and is measured separately (rwr2, 42 frames, MATCH). Not tried: that is `src/`.

**dsr1 (fixed; `draft-summary-return.md`).** `STATE_MENU_REINIT` waits for `!gPaletteFade.active`, the same `SUMMARY_FADE_FINISH_TICKS` (4) latency
as the way in: the engine now gives the menu its input 57 frames after the B (`SUMMARY_DRAFT_RETURN_INPUT_TICKS`), 233 draws for rwr3's hold.
The 12 rounds re-driven (`.integration/evidence/dsr1/opt/`): 10 MATCH in every row. The ROM's 56 is a lag frame that is sometimes absent:
`CB2_InitSelectScreen` state 0 (the VRAM clear and `InitWindows`) ends a few scanlines before VBlank or just after it, depending on the
VBlank handler's (sound mixer's) cost that frame; the canonical draft gives 57 on every slot, but 56 on 11 of 51 hold lengths. The engine does
not model CPU time, so `2080020-...-c0-r3-dsum2-2-0` and `2080281-...-c7-r3-dsum3-2` stay 57 / 56, 233 / 232.

**rsd1 (the known class; tools only).** The compare (`draftSummaryReplay.ts`, `draftSummaryCompare`) now marks one class `knownDifference: "rom-cpu-lag-frame"` and `matchExceptKnown`: *B to the menu's first input* is ROM 56 against engine 57
(the ROM's lag-free view above), every other row of the view matches, and with `rents` 0 the ROM drew exactly one step fewer than the engine (232 against 233; with a rented ball the engine's draws are not compared, so 56 alone).
`match` stays false for such a view. In the round compare (`soundCensusRomReplay.ts`) the battle's `matchExceptKnown` takes the view's `matchExceptKnown`, its `match` and its `knownDifference` (the first-trainer class `rounds` counts) are untouched,
and it adds `knownDraftSummary` to the battle. `triageRoundHunt.py` and the day job read `matchExceptKnown` already, so a round whose only difference is this class is a match there; `romRoundSummary.py` counts the views and names the first battle
that is not match-except-known (kind `draft-summary` when the view is what differs). Rejected, still DIFFERS (`tests/rsd1DraftSummaryLagFrame.test.ts`, 10 tests, 7 fail without the change): ROM 55 or 58, a two-step draw gap, ROM 56 with 57's draw count or with none (rents 0), the gap the other way (ROM 57 with one fewer draw),
56 together with any other differing row (the ROM's way-in 64, a slot or cursor, the round, the rents), no engine frames.

Measured 2026-12-19 (`nice -n 10`, at most 2 ROM jobs; evidence `.integration/evidence/rsd1/`: `opt/` the rounds, `off/` the option-off re-drives, `verdicts.txt`, `summary.txt`, `rerun12.txt` / `rerun2.txt` the exact commands). The dsr1 evidence files (`.integration/evidence/dsr1/opt/`) are gone from the disk and
their command list with them (rwr3's `batch*.txt` too), so "the 12" is rebuilt: the two named lag views, rwr3's three byte-identity rounds and seven more short rounds from the 20261211 day dir (challenges 0, 4, 7, both scenes, rents 0..2). Not applied: the first draw of `2080236` with slot 0 and 1 rental
(`the rental screen's menu did not open for the summary view`: the draft policy `first` has rented slot 0 and a taken slot opens no menu; a tool limit, so with `rents` > 0 pick a slot the policy did not rent; re-driven as `2:3:1`, MATCH).

| Batch | Views applied | MATCH | match-except-known (the lag class) | DIFFERS |
|---|---|---|---|---|
| the dsr1 12 rebuilt (R 2..3, slots 0..5, rents 0..2, Scene off 10 / on 2, symbols 0/2) | 12 | 8 | 3 (`2080020-...-dsum2-2-0`, `2080281-...-dsum3-2`, `2080549-...-r2-dsum2-3`: all ROM 56, draws 232 / 233, rents 0) | 1 (`2081020-...-on-r3-dsum2-2-0`: A to the summary's input ROM 64, engine 63) |
| fresh, seeds 2,990,001..2,990,014 (power-v1, ai-v1, random-v1, census; swaps never/cancel/weakest/random; challenges 0, 1, 3..7; Scene off 8 / on 4; `REPLAY_ROUNDS` 2 and 3; slots 0..5; rents 0..2) | 12 | 10 | 0 | 2 (`2990012-...-on-r2-dsum2-5-0`: A to input ROM 64; `2990009-...-r2-dsum2-2-0`: A to input 64 and B to menu 56, draws 232) |
| option off, `cmp` against `round-hunt/20261211/*.cmp.json` | 3 | `2080549-...-r2`, `2080236-...-r3`, `2080569-...-on-r3`: byte-identical 3/3 | | |

So the lag class itself held where it showed alone (the ROM's 56 appeared in 4 of the 24 views: 3 alone, all rents 0, accepted; the fourth, `2990009`, with a 64), but the batch is **not** 12/12 and 10/10: a second ROM lag frame is on the way **in**, *A on SUMMARY to the summary's first input* 64 against 63
(3 of 24 views: Scene on 2, off 1; slots 2, 5, 2; with no pattern in slot, rents or round that the 24 show), the same kind of one-frame state-0 slip on the ROM's side. It is a different row, the compare does not accept it, and `2990009` shows why the guard is "no other row": its
56 comes with a 64. Draws equal 233 / 233 in the two views whose B to menu is 57. Not changed here (`src/`, the engine's CPU time); a class for it needs its own probe (`rsd2`, below).

Not applied (reported, a match): the run did not reach round R's draft (a frame-cap, a lost battle).

Byte identity with the option off: `2080549-power-v1-cancel-c7-sym2-r2`, `2080236-random-v1-never-c7-r3` and `2080569-ai-v1-never-c4-on-r3` re-driven with no `REPLAY_DRAFT_SUMMARY` are
`cmp`-identical to their `.integration/evidence/round-hunt/20261211/*.cmp.json`. Tier 1: `tests/rwr3DraftSummaryReplay.test.ts` (parsing, compare, the engine's frames, the plumbing).

## SELECT move switching (rpa5, `REPLAY_MOVESWITCH=N:a:b[,N:a:b...]`)

Opt-in, off by default (nothing changes when it is unset). In battle N (0-based over the run, like `REPLAY_GOON`) the player opens the fight menu, puts the cursor on move slot `a`,
presses SELECT, moves the target cursor to slot `b` and presses A; then the policy's move is picked where it now sits (the engine maps the move it wanted through the swap: by
move id, so the same move is used with the option on or off). One entry per battle; a list names several battles. The ID gets `-mswN-a-b[-N-a-b]`.

- ROM: `battle_controller_player.c` `HandleInputChooseMove` SELECT branch (:599-612, `gNumberOfMovesToChoose > 1`, `gMultiUsePlayerCursor` starts at 0, or 1 when the source is slot 0) and `HandleMoveSwitching`
  (:668-840: LEFT/RIGHT flip bit 0 of the target, UP/DOWN bit 1, RIGHT/DOWN refuse a slot past the move count; A or SELECT confirms; the swap covers `gBattleMons` moves / PP / `ppBonuses`, the
  Disable struct's mimicked bits and, unless Transformed, the party Pokemon's moves / PP / PP bonuses; `gMoveSelectionCursor` ends on the target).
- Engine: the same inputs the site sends (`battleMoveSwitching.ts`, `switchFactoryCommandMoves`, the orchestrator's `moveSwitch` presentation); `tools/integration/moveSwitchReplay.ts` has the pure
  parts (option parsing, the D-pad presses, the facts, the compare). `romDecisionDriver.py` plans it as a state in the move menu (`HandleMoveSwitching` is resolved from the ELF; a ROM that ignores
  SELECT stops the drive with `rom-ignored-select`), `soundEventProbe.py` reads the facts (battler 0, the three party Pokemon's moves / PP / PP bonuses, `gRngValue`).
- Compared, in `cmp.json` `battles[N].moveSwitch` (and folded into that battle's `match`): the two slots; the ROM's entry and final cursor; the battler's and the party Pokemon's moves, PP and PP bonuses
  right before the swap, right after it and at the end of the battle (engine against ROM); that each side's own before -> after is exactly the permutation and nothing else moved; that each
  side's battle RNG is untouched by the swap (the two sides' absolute RNG values are not compared here: the engine's is the on-demand value aligned at the action menu, the ROM's has run on by the
  frames' draws; the turn timeline compares them where they are comparable); and the persistence: the swapped Pokemon, found by personality in the next battle's setup, shows the move order the ROM held at
  the end of the battle (a Pokemon the swap screen gave away is reported as `kept: false`; no later battle / a new round is reported and not a failure). The rest of the round is compared as always:
  the wide compare checks both battlers' moves and PP at every later decision and `battleStartCheck` every party record, PP and PP bonuses at the next battle's start.
- Not applied (reported, a match only if the ROM did not swap either): the battle was never reached, a slot holds no move (a 2-move Pokemon cannot reach slot 3), the selection is forced
  (Struggle / Encore). A swap waits for the first fight menu the policy chooses a move at.
- Factory Pokemon have no PP-ups (`battle_tower.c` / `battle_factory.c` never write `ppBonuses`), so every swap moves a move into a slot with 0 PP-ups, and the packed bonuses are
  compared as 0 on both sides; the swap of the packed bytes itself is Tier 1 (`swapPackedPpBonuses`).

**Batch (`.integration/evidence/rpa5/`, `results.md`, seeds 2,991,000+, outside the day-job ranges).** 37 rounds, all MATCH with the option: 22 of them reached their battle N and applied 35 swaps
(12 distinct (a, b) pairs, N = 0..6: 12, 6, 4, 3, 2, 4, 4 swaps; players power-v1 22, ai-v1 5, random-v1 4, census 4; Scene off 23, on 12; the rest lost an earlier battle, so their option did
nothing and they only show that the plumbing is harmless); chained runs (`REPLAY_ROUNDS` 2 and 3) and the swap policies never / weakest / random / `REPLAY_SEARCH=5` for the deep Scene-on rounds. In 30 of the 35
swaps the swapped Pokemon later left the field in the same battle (a voluntary switch or a replacement after a faint) and the round still matched; in 21 the next battle's start showed its swapped move order
(`kept`), in 1 the swap screen gave the Pokemon away. No difference, so no engine change. Byte identity with the option off: `2160000-power-v1-never-c3`, `2160002-census-cancel-c0-on` and
`2160003-ai-v1-weakest-c3-r3` re-driven with no `REPLAY_MOVESWITCH` are `cmp`-identical to `.integration/evidence/round-hunt/20261219/*.cmp.json`. Tier 1: `tests/rpa5MoveSwitchReplay.test.ts`
(parsing, presses, facts, compare, persistence, plumbing) and `tools/test_rom_decision_driver.py` (the driver's SELECT / target / confirm states, the fact requests, the box reader).

For the day job: `REPLAY_MOVESWITCH=0:0:1,3:2:3` (battle numbers over the run; any a != b in 0..3; bring a strong player such as `power-v1` or `REPLAY_SEARCH` to reach the later battles).

## The gap between two battles (rpa3, `REPLAY_GAP=1`, `REPLAY_DWELL=K@N:goon|postwin|room`)

Question: from the end of battle N to the roll of battle N+1's trainer, do the engine and the ROM take the same number of frames, and so draw the same number of VBlank
`Random()` values (one per overworld frame), for the same presses? Already measured before this step: the `selection` row (offset, engineDraws, romFrameDraws), the swap screen's frames
(rwr2) and the Lobby rows; `REPLAY_PROMPT_DELAY=K@N` only moves the ROM's cursor.

The anchor is the ROM's `gMain.inBattle` clearing, which is the engine's rngMode flip `frontierBattle` -> `vblank` (`POSTWIN_IN_BATTLE_CLEAR_AGE` = 43 ticks after the dismiss press).
`REPLAY_GAP=1` makes the driver record, per battle, the frame of each event from that anchor (GO ON menu task live, trainer roll, next-trainer prompt, swap screen, next battle)
and the presses it made, plus the LCG steps from the anchor to the roll. `tools/integration/gapEngine.ts --drive DRIVE.json` plays a FactorySession to its anchor, replays the
same presses at the same offsets and reads the same events; `gapReplay.ts` builds the rows (`goonMenuFrame`, `rollFrame`, `anchorToRollFrames`, `goonMenuToRollFrames`,
`goonMenuToFirstPress`, `anchorToRollSteps`, `anchorToSelectionSteps`, then the post-roll `promptFrame`, `rollToPromptFrames`, `rollToNextBattleFrames`).
`REPLAY_DWELL=K@N:screen` holds the presses K frames from the screen's start (goon: the menu, postwin: the anchor, room: the walk) on both sides, then presses on the first frame after,
and the 16-frame cadence goes on. The ID gets `-gap` or `-dwK@N-screen`; with both unset the IDs, args, outputs and summary lines are byte-identical (shown on 3 rounds).

Two read-off constants, the same at every K measured: the ROM's menu task is live at anchor+370 and the engine draws the cursor at +371 (goonMenu -1); the ROM's script resumes a frame
after the task took A, so its roll is visible at press+2 and the engine's at press+1 (roll +1). They are carried as `EXPECTED_DELTA`, and the steps rows carry none.

**RNG-timing change (the one engine difference).** The orchestrator rolled the next trainer from the battle-end `rules.rngValue`, so the site's next trainer ignored when the player pressed A.
The ROM rolls from the live gRngValue: one VBlank draw for the roll frame, then the 4 selection draws. `preGenerateFactoryRoundNextOpponent(state, liveRngValue)` now takes the live value and
`core.ts` passes `advanceRngValue(rngValue)` at the accepted GO ON press. Tier 1: `tests/rpa3GapRoll.test.ts` (ROM pins 380 / 381 / 382 steps for presses at 371 / 372 / 373; fails without the fix).
Every seeded play whose trajectory crossed a GO ON now meets another trainer from that gap on, so fixtures pinned to a seed's old path moved (see "Not covered").

Batch (`.integration/evidence/rpa3/batch/table.md`): 20 rounds, seeds 2993001..2993010, power-v1, Scene off and on, swap policies never / random / weakest, goon K 1..33 (8, 9, 12, 15, 16, 17, 25, 31 and 33
across the 16-frame cadence boundary), postwin K 5 / 7 / 40 / 300, room K 20; 49 gaps compared, 49 MATCH (before the fix the rows differed by the press timing). The Head gap is skipped (see below).
The census 0..199 of both scenes is byte-identical to census-m1 (`rst197CensusDelta.py --digest`: 200/200, 0 changed).

For the day job: `REPLAY_GAP=1 REPLAY_DWELL=16@0:goon tools/audio/romRoundReplay.sh SEED power-v1 never`, then `node --experimental-strip-types tools/integration/gapEngine.ts --drive OUT/ID.drive.json --scene off`
(any K 1..40 on goon / postwin / room; every pre-roll row should read MATCH).

## What the engine takes from the ROM, and why

The overworld's VBlank handler draws one `Random()` every frame (`main.c`, VBlankIntr; it skips only during link, recorded and Frontier
battles). So the RNG between two battles depends on how many frames the player spends on the screens: timing, not rules. The engine
therefore takes three cursors from the ROM, each found by search, never by reading the result:

1. the RNG cursor before the trainer roll: the search above, over the draws of the one ROM frame that rolled the trainer (the VBlank draw
   comes first; the engine's match is found at offset 1);
2. the cursors of the three personality loops (the opponent's party is built at battle start, with VBlank draws between the members), as
   for battle 1 (`constructionCursor`, `tools/integration/constructionCursor.ts`). The engine draws a personality's two words consecutively; when the
   VBlank draw fell between them no cursor gives the personality (it stopped round hunts 12-05..12-11 with `no RNG cursor produces personality`). rcc1: the
   tool then uses a stand-in cursor (same low word and nature, accepted first try) and `adoptRomPersonalities` writes the ROM's personality, ability slot and
   member into the adopted schedule; a personality that has a cursor resolves exactly as before. The stand-in's IV words are not the ROM's: a rolled-IV
   spread (challenge 8) with a split personality is not covered (the compare would show the IV difference);
3. the battle RNG at the first action menu, as for battle 1 (`alignedPlay`: the engine's `gRandomTurnNumber` and the opponent AI's
   simulated RNG must fit the ROM's). rht3: the sims are checked strictly. A k is accepted when the engine's own turn-1 sims (its switch-policy
   draws, then four `100 - Random() % 16` draws from its action-menu RNG; `tools/integration/romReplayAlignment.ts`) equal the setup's
   `opponentAiSimulatedRng` exactly; the old "the four values appear among the forward draws" rule is only the fallback (`alignment.path` in
   `engine.json`, `alignment` in the compare rows: `strict`, `known`, `fallback-verified`, `fallback-first`, `no-reference`;
   `ROM_REPLAY_ALIGN_SCAN=1` lists all 49 k's candidates). Two adjacent ROM states with the same 16-bit turn number made the old rule pick a k one
   draw off (round 2011240, `docs/parity-mac/round-hunt-20261204.md`).

Everything that follows from those cursors is the engine's own: which trainer and sets, the IVs, ability slots, stats, the battle.

## Two staging writes added to the lab's

- The lab writes `gTrainerBattleOpponent_A` (the requested trainer) but not `frontier.trainerIds[0]`, which still holds the canonical
  checkpoint's own first trainer. The game rolls no trainer twice in a round by that history (`GenerateOpponentMons`,
  `battle_factory.c:316-329`), so the round driver writes `trainerIds[0]` = the staged trainer after the lab staging: what the game holds
  after a real battle-1 roll.
- The lab writes the request's `rentalSwapCount` to SaveBlock2 +0xDF6, which is the doubles count (`first-draft-counts-as-rent.md`); the
  round driver writes the singles Level 50 count (+0xDF2) to the same value (0 in every request; the checkpoint holds 0 too).

The drive records the old values (`stagingFix`).

## The test players of a round

- Battles: `census`, `ai-v1`, `random-v1` (`replay-players.md`), and `power-v1`, new for rounds: the legal move with the highest power x type
  effectiveness x 1.5 for its own type x accuracy (a status move scores 0; the least-used legal move when all score 0), no voluntary
  switch, a forced replacement by the best such score. The three older players lose most rounds in the first battles; `power-v1` reaches the
  later battles and the seventh more often.
- Swaps (`romReplayPlayers.ts`, `createSwapPolicy`): `never` (NO at the prompt), `weakest` (the own Pokemon with the lowest stat total for
  the beaten trainer's Pokemon with the highest that the swap screen accepts), `random` (NO half the time, else random). The swap screen
  refuses a Pokemon whose species a kept Pokemon has (`Swap_AlreadyHasSameSpecies`); no policy picks one.
- Each battle N > 0 seeds its player from the seed and N; battle 1 uses the seed, so battle 1 of a round equals the single replay of the seed
  at that challenge and battle number 0.

## Night triage of a round-hunt day (rht4)

`tools/replay-hunt/triageRoundHunt.sh .integration/evidence/round-hunt/YYYYMMDD` (any cwd; options `--jobs 3`, `--frame-budget 260000`,
`--drive-frames 260000`, `--timeout 2400` per round, `--budget-min N`, `--only SEED`, `--redo-errors`, `--reclassify`, `--force`, `--dry-run`; `--out DIR`, default
`<DAYDIR's parent>-triage/YYYYMMDD` = `.integration/evidence/round-hunt-triage/YYYYMMDD` next to the round-hunt dir, absolute, wherever the tool runs (the day job reads `$(dirname "$out")-triage/$day/triage.md`); never the day dir). It reads `rows.json` and `rerun.txt` of the day job and takes every round that
did not MATCH:

- **Shape.** *cap-shaped*: the engine error is "frame budget" or the ROM stop is "frame-cap", and the first divergence is at 90 % of the day job's
  80,000-frame cap or later. *early*: anything else (a divergence far from the cap, no cap error, a "party menu without a switch decision" stop). A
  tool error of the day job (rc not 0) is re-driven like an early round. `--dry-run` prints just the shapes (seconds).
- **Re-drive.** Early rounds with their exact `rerun.txt` line; cap-shaped rounds with the same line plus the raised caps. At most `--jobs` at once under
  `nice -n 10 timeout`, output in `OUT/redrive/` (`ID.{cmp.json,drive.json,req.json,stderr,d/}`). Resumable: `OUT/results/SEED.json` marks a re-driven round,
  a second call skips it (`--redo-errors`, `--force`).
- **Class** (`OUT/triage.md`, `triage.json`; the counts are printed; early-shaped rounds first, then by class: needs-worker, still-differ, tool-error, stall, tool-limit, reader-artifact, cap-artifact):
  `needs-worker` (early, still differs: read the first diff in the row, this is the real list), `still-differ` (cap-shaped, differs at the raised
  caps and is not a stall), `tool-error` (rc not 0, no compare, or the per-round timeout; also the round error "the engine replayed battle N differently on a later run (not deterministic)" when every battle before it MATCHes: `src/` or `tools/` was edited or checked out under the multi-minute re-drive, so engine run N+1 ran other code than run N, `round-hunt-20261208.md`; redo it on a quiet tree with `--redo-errors`), `stall`, `reader-artifact` (every engine state matches, the ROM ends by outcome and the only wide difference is a party box with an impossible ROM value, a species outside 1..411 or a PP above 64: the ROM reader mis-decoded a half-decrypted box, `round-hunt-20261206.md`, `round-hunt-20261207.md`), `tool-limit` (every battle before the engine stopped matches and the stop is `no RNG cursor produces personality`: `constructionCursor`'s consecutive-words limit, `round-hunt-20261205.md`), `cap-artifact` (MATCH at the raised caps),
  `now-match` (early-shaped, MATCH on the exact line: fixed since the day job). **Stall** = the engine hit its budget or the ROM its frame-cap, all earlier
  battles and all but at most 8 engine states of this one match with the first divergence at 95 % of the raised cap or later (the last states
  lie past the ROM's last row, which can stop mid end-of-turn), and the ROM timeline is a Struggle loop: on at least 30 % of its rows (at least 200)
  and 70 % of its last quarter every side that has a last move has move 165 (a side that is paralysed or flinched shows 65535, so the (165, 165) pair
  alone is too strict: 2000086 has it on 16 % of its rows). Stalls 39-90 % / 74-100 % (2041272 enters its loop late: 39 % / 89 %), finite long battles 0-25 %. The row quotes the shares
  and the HP band of the last quarter. A stall is "engine = ROM up to the cap", not a proof that nothing differs after it.
- **trg1 (2026-12-14): a cut last state is a `cap-artifact`.** 2100857-ai-v1-cancel-c3-on (hunt 20261213) was `still-differ`: first divergence at frame 79,612 in the day job (cap about 80,000), and 258 of 259 engine states
  matching in the triage re-drive (budget 260,000) with the only differing state the engine's LAST one, at frame 257,859, engineError `frame budget`, romStop `frame-cap`. A second re-drive at budget 180,000
  (`.integration/evidence/trg1/`) gave 186 of 187 with the last state, at 179,275, differing: the divergence moves with the budget, so it is the budget cutting the engine mid-turn, not a difference. Rule
  (`classify_redrive`): cap-shaped, engineError `frame budget`, `matched == engineStates - 1`, the divergence at 95 % of the raised cap or later, every earlier battle and every driven later battle MATCH, no `startDiffs`,
  no wide difference point -> `stall` if the Struggle rule holds, else `cap-artifact` (the row says so; the evidence line is not "MATCH"). Any divergence before the last state, two or more unmatched states without Struggle (rhd4 below allows exactly two with a Struggle-heavy timeline),
  a missing budget error, or a last state short of 95 % of the cap stays `still-differ`. 2100857 is not a stall (Struggle 36 % of the rows, 64 % of the last quarter, under the 70 % bar). Reclassified 20261213:
  still-differ 1 -> 0, cap-artifact 2 -> 3 (20261212 unchanged). `tests/fixtures/round-hunt-triage/cut-at-budget.json` has the cut compares of both re-drives.
- The classification helpers are pure (`tools/replay-hunt/triageRoundHunt.py`); `tests/triageRoundHunt.test.ts` pins them on trimmed rows of the 2026-12-03 and
  2026-12-04 hunts. `--reclassify` re-judges the saved re-drive files without driving (after a threshold change). Measured on the box at load about 8: a cap-shaped re-drive takes 1.5-5 minutes, 12 cap rounds + 1 early took 13.5 minutes and 16 cap + 2 early took 20.5 minutes at 3 jobs (`round-hunt-20261204.md`, "Night triage tool").

## Not covered (yet)

- The symbol scene after a first win over silver or gold Noland (his lines, the walk to him, `MUS_OBTAIN_SYMBOL`): the site shows none
  (`aud240d-script-sounds.md`: the symbol script is not reproduced). The ROM's lines are recorded and the engine's outcome (symbol or none)
  is compared with them, not a screen of the site's.
- The look and timing of Noland's lines on the site (box by box, frames): the replay compares which lines play, not how they are drawn.
- Return battles past 63 (84, 105, ...): the lab stages challenges 0..7; battle 63 is reached as the second round of a run from challenge 7.
- On the screens: the summary screen from the rental screen is `REPLAY_DRAFT_SUMMARY` (round 2 onward only, one candidate, not between rents, not the other pages or a second view (next: rsd2, which wants the way in's 64-against-63 lag frame understood first, then a second view in the same draft); round 1's draft is the
  anchor draft the tests cover); the rental screen's same-species refusal (the swap screen's is
  `REPLAY_REFUSE`, only staged: a real trainer never has a Pokemon to refuse). Cancel after YES is covered (policy `cancel`).
- Open Level (level 100 sets 372..881): the lab and the replay are Level 50 only.
- The Lobby's look and timing (the site shows none of its screens); its result is compared with `REPLAY_LOBBY=1` (above). The symbol and the other counters are
  also compared at the next round's start.
- The gap (rpa3): the post-roll rows (`promptFrame`, `rollToPromptFrames`, `rollToNextBattleFrames`) follow the next trainer's text lengths and the press-driven prompt, and the engine's reference
  game plays another trainer than the ROM's, so they are informational (`!` in the printout), not judged. The gap before the Factory Head has no GO ON roll (the head's party is built at the swap) and is skipped.
  GO ON items RECORD / REST with a dwell were not batch-tested. The engine does not consume the roll's draws on its live stream (it publishes the opponent from the live value one VBlank draw on).
  Seeded fixtures (`lbrd`, `hit1`, `rc1`, `randomRoundSoak`, `swp1`, `tri1`, `sct1`, `sst1`, `pic3`) pinned to a seed's old trainer path are red after the RNG-timing change until re-seeded.
