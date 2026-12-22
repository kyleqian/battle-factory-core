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
  Two classes are known (rsd1, rsd2, below): a ROM lag frame on the way back (B to the menu 56 against 57, one fewer draw at rents 0) and one on the way in (A on SUMMARY to the summary's input 64 against 63, draws equal), alone or together,
  keep the battle's `match` false but count for `matchExceptKnown` (`knownDraftSummary` on the battle), which is what the day job's rows and `triageRoundHunt.py` read; everything else on the view still differs.
- `REPLAY_DRAFT_SUMMARY2=slot:rents` (rsd2, needs `REPLAY_DRAFT_SUMMARY`, off by default): a second SUMMARY view in the same draft, after more rentals (rents 1..2, above the first view's), of candidate `slot` (a slot the policy has not rented: >= rents);
  the first view finishes (B, B), the draft policy rents on, and at `rents` taken the second view runs the same script. The ID gets `-v2-slot-rents`, the compare adds `draftSummary2` (and `knownDraftSummary2`) and `draftSummary2Option`. Unset, nothing changes.
- `REPLAY_DRAFT_SUMMARY2_KEYS=K[+N],...` (rpa20, needs `REPLAY_DRAFT_SUMMARY2`, off by default): the second rental view's own key list (the same keys as `REPLAY_DRAFT_SUMMARY_KEYS`); the ID gets `-k2<letters>`.
- `REPLAY_SUMMARY_KEYS=K[+N],...` (rpa20, needs `REPLAY_SUMMARY`, off by default): presses on the open swap SUMMARY (`LEFT RIGHT UP DOWN SELECT START A B`, `+N` waits N more advances; a select key needs `+2`): pages, mon changes, A on a Moves page opens the select, UP / DOWN, B closes it, A on CANCEL closes it; the ID gets `-sumk<letters>`. An A on a move of the select (the move position switch, `SUMMARY_MODE_NORMAL`) is refused by the driver (not driven, not modelled).
- `REPLAY_DRAFT_SUMMARY_KEYS=K[+N],...` (rpa6, needs `REPLAY_DRAFT_SUMMARY`, off by default): 1..8 presses (`LEFT`, `RIGHT`, `UP`, `DOWN`) on the open SUMMARY, each at the first frame the ROM takes input (the summary's `Task_HandleInput` live, no palette fade, the second fade fall seen); `+N` (0..13) waits N more frames first, for a press-phase sweep. The ID gets `-k<first letters>`; the compare adds `keys`, `keysStart`, `key{i}Accepted` / `Advances` / `Shown` / `Draws` (rents 0) / `Late`, `heldLate` and `slotBack` ("The rental screen's SUMMARY").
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
| A on SUMMARY to the summary's first input | 63 | 63 | MATCH 12/12; rsd1: ROM 64 in 3 of 24 views; rsd2: match-except-known (a CPU-time lag frame) |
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
56 comes with a 64. Draws equal 233 / 233 in the two views whose B to menu is 57. Not changed here (`src/`, the engine's CPU time); a class for it needed its own probe (rsd2, next).

**rsd2 (the way in's 64: a CPU-time lag frame; the class is accepted, `src/` is not changed).** What makes the ROM's input 64 against 63 is the same kind of frame slip as the way back's 56, not a rule the engine could price.
`CB2_InitSummaryScreen` is `while (MenuHelpers_ShouldWaitForLinkRecv() != TRUE && LoadGraphics() != TRUE && MenuHelpers_IsLinkActive() != TRUE);`, so every load state of the summary (up to `BeginNormalPaletteFade(PALETTES_ALL, 0, 16, 0, RGB_BLACK)` in state 24)
runs in one CPU-bound pass of the callback. Whether that pass ends 5 scanlines before the frame's VBlank or just after it depends on how long the VBlank handler and the sound mixer took in the frames before, and that depends on the phase
of the press (the mixer's 7-frame PCM DMA cycle, `gSoundInfo.pcmDmaCounter`). A pass that ends after VBlank pushes the summary's own `MainCB2`, the fade's start and so its end (`gPaletteFade.active` falling, the ROM's "taken" press) one frame later: 64.
Evidence (`.integration/evidence/rsd2/probe/`, `tools/probe/rsd2SummaryOpenProbe.py` and `tools/probe/rsd2InitScanline.py`; the opt-in `ROM_REPLAY_DSUM_TRACE=1` / `ROM_REPLAY_DSUM_SAVE_STATE=FILE` of `romRoundDriver.py` write a per-frame fade/callback trace and a raw state at the A press):
- Same state, other press phase: `2081020-...-on-r3-dsum2-2-0`'s state saved at its A press, replayed with 0..13 idle frames before the press, gives the fade's end at the late frame (64) for delays 0, 1, 6, 9..13 and at the on-time frame (63) for delays 2..5, 7, 8 (`sweep-2081020-on-wide.json`, `sweep-summary.txt`).
  The other way too: a 63 state (`2992004`, Scene on) turns into a 64 at delay 8 and stays 63 at the other 13 delays; `2992003` (Scene off) stays 63 at all 14. Nothing but the press phase changed, so it is not a function of the view, slot or rents.
- The scanline margin (`scan-on.json`): the init loop's last pass ends at VCOUNT 193 of frame +4 (after the VBlank at 160) with delay 0 and at VCOUNT 155 of frame +3 (5 scanlines early) with delay 2; the CPU steps of the pass differ by about 22.7k (7%), the VBlank handler's / mixer's cost.
- The draw count does not change: the view's hold is anchored on the init callback's first frame, so the late frame moves the fade, not the 150 held frames: draws 233 / 233 in every 64-alone view (the supervisor's guess "one more ROM draw" does not hold). The way back's 56 is the same kind of slip in `CB2_InitSelectScreen` state 0 and does cost a draw (232).
- Reproducible per state and not per run: the re-drives of `2990012` (64) and `2990009` (64 and 56) came out identical.
The engine has no CPU-cycle model, so there is nothing to price (class (a), not (b)); a model would be the whole VBlank handler's and mixer's cycle count.

The compare (`draftSummaryReplay.ts`) now has three class names for the lag frames: `rom-cpu-lag-frame` (way back alone, rsd1), `rom-cpu-lag-frame-in` (way in alone: A to the summary's input ROM 64 against engine 63, every other row matching, draws equal) and `rom-cpu-lag-frame-in-out` (both, with rsd1's draw rule at rents 0).
`match` stays false for every such view; the battle's `matchExceptKnown` and `knownDraftSummary` take them. Rejected, still DIFFERS (`tests/rsd2DraftSummaryLagIn.test.ts`, 9 tests): ROM 65 or 62, 64 with a different draw count, 64 together with any other differing row (slot, cursor, the first input, the round, the rents),
the way in's 64 together with a way back that is not 56 against 57 (or 56 without its one fewer draw at rents 0), no engine frames. `romRoundSummary.py` names both classes.

Measured 2026-12-19 (`nice -n 10`, at most 2 ROM jobs; evidence `.integration/evidence/rsd2/`: `opt/` the rounds and `batch.txt`, `verdict.py`, `recompare/` the 24 rsd1 views through the new compare, `probe/`):

| Batch | Views | MATCH | match-except-known | DIFFERS |
|---|---|---|---|---|
| rsd1's 24 views, re-compared with the new compare (no ROM; their `drive.json` and `engine.json`) | 24 | 18 | 6: way in alone 2 (`2081020`, `2990012`), both 1 (`2990009`), way back alone 3 (`2080020`, `2080281`, `2080549`) | 0 |
| fresh, seeds 2,992,001..2,992,012 (power-v1, ai-v1, random-v1, census; swaps never/cancel/weakest/random; challenges 0..7; Scene off 7 / on 5; `REPLAY_ROUNDS` 2 and 3; slots 2..5; rents 0, 1, 2) | 12 | 8 | 4: way in alone 1 (`2992001`, draws 233 / 233), way back alone 3 (`2992002`, `2992007`, `2992009`: B to menu 56, draws 232 / 233, all rents 0) | 0 |
| re-drives of the two ROM 64 views (`2990012`, `2990009`) | 2 | 0 | 2, identical to the first drive | 0 |

36 views in all: 26 MATCH, 10 match-except-known (the way in 3 alone, 1 with the way back, the way back 6), 0 DIFFERS; every round's `matchExceptKnown` true, the other battles of each round matched. The way in's 64 appeared in 4 of the 36 views (Scene on 2, off 2), the way back's 56 in 7, and no view showed a lag class outside these two.
(`2080236-...-dsum2-0-1` in the rsd1 files is the tool-limit run, not a view: see below, it is not counted.)

**A second view in the same draft (rsd2 item 4, `REPLAY_DRAFT_SUMMARY2=slot:rents`).** Between rents: the first view at `R:slot:rents`, then, after the policy has rented up to `rents2` > `rents`, the same script on another candidate
(`DraftSummaryScript` chained in `romRoundDriver.py`: the second starts when the first is `done`; `--draft-summary2 slot:rents`, refused without `--draft-summary` or with rents not above the first's). The engine's frames are measured once per view on the same anchor draft, so the compare is the first view's compare with the second's own record.
Tier 1 `tests/rsd2SecondDraftSummary.test.ts` (parsing, plumbing; the suite fails without the change: no `parseDraftSummary2`). ROM, 2026-12-19 (`.integration/evidence/rsd2/v2/`, `batch2.txt`, `verdict2.py`; `2993001..2993007`, Scene off 4 / on 3, rounds 2 and 3, first view rents 0 / 1 and second 1 / 2:
`2:2:0`+`3:1`, `2:3:0`+`4:1`, `2:2:0`+`3:2`, `3:3:1`+`5:2`, `3:4:0`+`2:2`, `2:5:1`+`3:2`, `2:3:1`+`4:2`): **7 of 7 rounds MATCH, both views in every row** (A on slot 25, A on SUMMARY 63, B to menu 57, 233 draws for the rents-0 first views, the second view's draws row left out with a rented ball and its surplus over one per frame 0 in all 7), every other battle of the round matching.
No lag frame showed in these 14 views, so the second view's class handling is the same code as the first's but untested on a lag view with a ROM. Not covered: more than two views, a view at the same `rents`, the other summary pages.

**For the day job: `REPLAY_DRAFT_SUMMARY=R:slot:rents`** (optionally `REPLAY_DRAFT_SUMMARY2=slot2:rents2` with rents2 > rents, slot2 >= rents2) with R >= 2 and `REPLAY_ROUNDS` >= R, slot 0..5, rents 0..2, and the slot must be one the draft policy `first` has not rented: `first` rents positions 0..rents-1, so use **slot >= rents** (`REPLAY_DRAFT_SUMMARY=2:3:1`, `3:2:0`, `2:5:2` ...);
a taken slot opens no menu and the driver stops with "the rental screen's menu did not open for the summary view". Read the round's `matchExceptKnown` (the day job's rows and `triageRoundHunt.py` do); `match` is false on the 10 of 36 lag-frame views by design. Anything else on the view (`knownDraftSummary` absent and the view's `match` false) is a finding.

Not applied (reported, a match): the run did not reach round R's draft (a frame-cap, a lost battle).

Byte identity with the option off: `2080549-power-v1-cancel-c7-sym2-r2`, `2080236-random-v1-never-c7-r3` and `2080569-ai-v1-never-c4-on-r3` re-driven with no `REPLAY_DRAFT_SUMMARY` are
`cmp`-identical to their `.integration/evidence/round-hunt/20261211/*.cmp.json`. Tier 1: `tests/rwr3DraftSummaryReplay.test.ts` (parsing, compare, the engine's frames, the plumbing).

**Page and mon presses on the SUMMARY (rpa6, `REPLAY_DRAFT_SUMMARY_KEYS=RIGHT,RIGHT,LEFT,DOWN,UP`).** The driver sends each key at the first frame the ROM takes it and logs the frames from the press to the next accepted input (`advances`), the page and mon shown and the LCG draws over the view; the engine plays the same keys at the ROM's advances (`measureEngineDraftSummary(hold, romKeys, slot)`) and the compare has one row group per press, then the rest of the round as always.
What the ROM does (`pokemon_summary_screen.c`): `Task_HandleInput` reads keys only while `!gPaletteFade.active` (a press in the window before the fade is dropped: the driver's "ready" waits for the second fade fall); a page change runs `PssScroll*` for **10** advances to the next input; a mon change runs `Task_ChangeSummaryMon` (states 0..12: `ExtractMonDataToSummaryStruct` 5 frames, `LoadMonGfxAndSprite` 3, the page text printing 1..2 frames of CPU lag) and hands input back at press **+23** (Info / Skills) or **+24** (the two Moves pages); an edge press (LEFT at page 0, RIGHT at page 3, UP at mon 0, DOWN at mon 5) is a no-op of **1** advance and does not wrap.
**Engine difference found and fixed (a9053f5d6, an RNG-timing change):** the engine took the next input 3 (Info / Skills) or 2 (Moves) advances too early after a mon change (the visible transition ended, the task's tail did not). `src/engine/summaryScreen.ts` now holds `inputLockTicks` for `SUMMARY_MON_INPUT_TAIL_TICKS` (3) / `SUMMARY_MON_MOVES_INPUT_TAIL_TICKS` (2) after the transition; visuals unchanged. Tier 1 `tests/rpa6SummaryMonChangeInputTail.test.ts` (fails without it); `tests/summaryScreen.test.ts` waits out the tail and `tests/randomRoundSoak.test.ts`'s Baton Pass seed moved 4 -> 14 (every assertion kept).
**ROM, 2026-12-19/20** (`.integration/evidence/rpa6/batch/`, `verdict.py`, `rerun.txt`; seeds `2998001..2998014`, Scene off 9 / on 5, rounds 2 and 3, slots 0..5, rents 0..2, page sequences with edge presses, mon changes across rented and unrented candidates, a press-phase sweep `DU+1D+2...` on 2998014): **6 of 14 MATCH** (2998001, 003, 004, 008, 009, 010), **2 more are the known lag classes alone** (2998006 way-in 64 against 63, 2998007 way-back 56 against 57), and **6 DIFFERED by a one-advance mon-change slip that had no class** (classified by rpa6b below):
the ROM's mon change hands input back at 22 (2998002 key 2, 005 key 1, 012 key 0, 014 key 6) or 24 on an Info / Skills page (005 key 4) or 23 on a Moves page (011 key 3, 013 key 6; the way-back 56 and its one draw in 013 are the known class), where the modal is 23 / 24. In 014's phase sweep the DOWN to the same mon took 23 three times and 22 once (the four UPs 23), so it is CPU timing, not the content (rpa6 did not run the rsd2 standard, a scanline-margin probe; rpa6b did). A press the ROM took one advance before the engine's input shows as `key{i}Late` (the engine plays it a frame later; later presses of the view carry the offset) and `heldLate`, not as a crash.
Every other row of the 14 views matches: page changes 10 / 10, edges 1 / 1, the page and mon shown, the draws (rents 0), the slot the menu returns to, A on slot, A on SUMMARY, the rest of the round.
Byte identity with the option off: `2080549-power-v1-cancel-c7-sym2-r2`, `2080236-random-v1-never-c7-r3`, `2080569-ai-v1-never-c4-on-r3` re-driven (`.integration/evidence/rpa6/off/`) are `cmp`-identical to `round-hunt/20261211`. Tier 1 `tests/rpa6DraftSummaryKeys.test.ts` (parsing, the ROM's press log, the engine's replay, the compare rows).
Not covered: presses in the second view (`REPLAY_DRAFT_SUMMARY2` keeps the first view's keys only), the other keys (SELECT, START, A on a move row), a press in the fade-in window (the ROM drops it; the driver never sends one), holds above the summary's 300.

**rpa6b: the mon-change slip is a CPU-time lag frame (class `rom-cpu-lag-frame-mon`).** Probe `tools/probe/rpa6bMonChangeProbe.py` (rsd2 style: a raw state saved at the A on SUMMARY by `ROM_REPLAY_DSUM_SAVE_STATE`, then the same key pressed at 14 phases, the per-frame task state, and with `--cycles` every instruction's cycles bucketed per VBlank period and by symbol; `.integration/evidence/rpa6b/probe/`, `margin.txt`):
- **Same state, same key, different phase gives different advances.** 2081020 (Scene on) DOWN: 8 phases at 22, 6 at 21 (probe scale: probe 22 = driver 23); 2998002 (off) 4 of 14 phases at 21; 2998005 (on) 2 of 14; a Moves-page DOWN flips 22 / 23 (driver 23 / 24). Page presses never slip (RIGHT 9, edge 1 at 14 phases on 3 views). So the slip is not a function of the species, the page or the mon.
- **Mechanism.** `Task_ChangeSummaryMon` (`pokemon_summary_screen.c`) runs one load state per main-loop iteration, each ending in `WaitForVBlank`, which clears `intrCheck` and waits for the next VBlank: an iteration that ends even slightly after the VBlank costs a whole extra frame. State 10 (`PrintMonInfo`, `CopyGlyphToWindow`-heavy) is about 277k busy cycles, a frame is 280,896: it ends 2-3k cycles (about 2 scanlines) before the VBlank (no lag) or spills 10-18k main cycles past it (lag). Which one depends on the sound mixer's per-VBlank cost (IWRAM ISR bucket 27.8k cycles on a light frame, 29.6-37.1k on a heavy one), which moves with the mixer's phase and so with the press phase. State 4 (about 5 frames) and 8 (3) stall by design and do not slip.
- **Decision: (a), a CPU-time class, no `src/` change.** The engine has no mixer model, so no deterministic rule exists to port; the modal 23 (Info / Skills) / 24 (Moves) stays the engine's.
- **The class (`draftSummaryReplay.ts`).** A press that changes the mon is `rom-cpu-lag-frame-mon` when the ROM's advances are 22, 23 or 24 on Info / Skills (23 or 24 on Moves), the engine replayed the same lag (`measureEngineDraftSummary` shifts `inputLockTicks` by ROM minus engine advances when the transition ends, so later presses stay on the ROM's advances: no `Late`, no `heldLate`), the draws over the press equal the ROM's, and nothing else on the view differs (the way-in 64 / way-back 56 classes still compose with it). The compare excuses only that press's `key{i}Advances` and `key{i}Draws`; `info.monChangeSlips` lists them. 21 or 25, a page press, another mon or page shown, other draws or a refused press stay a DIFF. Tier 1 `tests/rpa6bMonChangeLagClass.test.ts` (both ways).
- **ROM re-compare.** rpa6's 14 stored views (`rpa6b/recompare/`, same ROM drives, the new compare): **6 MATCH, 8 known classes (4 `rom-cpu-lag-frame-mon`, 1 with the way-in, 1 with the way-back; 2 the way-in / way-back classes alone), 0 DIFF**. 10 fresh ROM views (`rpa6b/fresh/`, seeds 2998100..109, Scene off 5 / on 5, rounds 2 and 3, slots 0..5, up to 8 mon changes each, a phase sweep, Moves pages): **4 MATCH, 6 `rom-cpu-lag-frame-mon` (one with the way-in), 0 DIFF**; the ROM took 22 on Info (2998100 four times in one view), 24 on Moves, 23 where the engine is 24 on Moves, and never another value.


**For the day job: `REPLAY_DRAFT_SUMMARY=R:slot:rents REPLAY_DRAFT_SUMMARY_KEYS=RIGHT,RIGHT,LEFT,DOWN,UP`** (1..8 keys; `+N` after a key shifts its phase by N frames, 0..13; the slot is the screen's own, a DOWN from slot 5 or UP from slot 0 is a 1-advance edge): read the round's `matchExceptKnown` (`knownDifference` may carry `rom-cpu-lag-frame-mon`, alone or with `rom-cpu-lag-frame-in` / `rom-cpu-lag-frame`: a mon change that took 22 / 23 / 24 advances on Info / Skills or 23 / 24 on Moves, the ROM's CPU timing); a `key{i}Advances` outside that, a page press that is not 10 / 1, or any other row that differs on a press, is a finding.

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

**On to the battle start (rpa3d, `docs/rpa3d-live-rng.md`).** With `REPLAY_GAP` or `REPLAY_DWELL` the gap record runs on to the next battle's inBattle frame: `extraDraws` (frames whose LCG
did not step once), `enemyParty` (each change of the three personalities, with the cursor), `transition` (the `Task_BattleTransition` id) and `battleStartRng`
(`gRngValue` at inBattle); a fourth dwell screen `intro` holds the presses from the battle room's first frame (the walk-in and the intro text). `gapEngine.ts
--dwell-probe intro:K1,K2` reads the engine's battle start under the same holds. Rows: 46 gaps (2993001 never, 2160000 never c3 with the Head, 2160062 weakest c0;
no dwell, room 20 / 30, intro 150 / 200, `REPLAY_ROUNDS=2`). The ROM's battle starts from `gRngValue` at inBattle (the first action menu is the round replay's k
draws on, 46 of 46) and every dwell after the roll moves it, the opponent's personalities, the Head's personalities and the transition; the engine's battle
started from the round's stored value. **RNG-timing change (rpa3d item 1):** the battle now starts from core's live value at the inBattle frame (one seam:
`advanceFactoryRoundBattleStartIntro(state, keys, liveRngValue)`; an adopted battle 0, the round replay's and the anchor's, keeps its injected cursor, and the
replay's round mode passes no live value). Tier 1 `tests/rpa3dLiveBattleSeed.test.ts`. The personalities, the Head's party, the transition and the draft
rentals' personalities stay on their stored cursors (DIFFERS, not fixed: the ROM spreads the loops over frames by CPU time; see the doc).

For the day job: `REPLAY_GAP=1`, or `REPLAY_DWELL=K@N:goon|postwin|room|intro` (any K; N 0..5 over the run). The round compare is unchanged (the replay adopts the ROM's cursors), so a
dwell round must still MATCH; the gap and battle-start records are evidence for `gapEngine.ts`, not judged. The seeded fixtures rpa3 left red were re-seeded by rpa3b and rpa3d.

## The rental screen's held cursor (rpa1, `REPLAY_DRAFT_HOLD=R:dir:frames[:early]`)

The driver (`DraftHoldScript` in `romRoundDriver.py`) opens round R's draft (R >= 2), holds one direction (LEFT, RIGHT, UP, DOWN) for `frames` advances (1..300) and releases. `early` (0..60), when given, is a press of `dir` that many advances after the menu's B closes the menu (a dead press: the choose task is not taking keys yet); without it the hold starts on the rental screen with the cursor on the first slot.
The compare (`tools/integration/draftHoldReplay.ts`, `draftHoldFrames.ts`): rows `done`, `dir`, `frames`, `early`, `cursorStart`, **`changes`** (the frame of each cursor change and the slot it lands on), `cursorEnd`, **`draws`** (LCG steps over the hold and tail), and, with `early`, `slotAToMenuInput` (A to the next advance that takes a key). The engine side is the anchor draft with the ROM's rental set ids put in the six slots (`measureEngineDraftHold`).
`readyAfterB` is reported (`romReadyAfterB`, `engineReadyAfterB`) and **not compared**: the ROM's flag (choose task in state 1, no pic animation) comes 18 advances before the task takes a key, so it is not "frames to the next accepted input"; the first entry of `changes` is.

**An engine difference, proved on the ROM and fixed (an RNG-timing change, commit `9a925114b`).** The ROM's cursor move prints the species name and the category on the same main-loop pass; a wide print overruns the frame, so the **next frame has no ReadKeys** (and no AnimateSprites). With a held direction the first repeat therefore comes at **41** (not 40) when the first move landed on a costly slot, and later repeats every 6 after a costly landing, 5 after a cheap one (`src/engine/core.ts` `keyReadLost`, `factoryDraftScreen.ts` `cursorMoveWidth`: name px + category px; >= 79 px loses the next ReadKeys). Tier 1 `tests/rpa1DraftHoldKeyLag.test.ts` and `tests/draftScreen.test.ts` (the repeat at ticks 42 and 47); the census 0..199 both scenes is identical to `census-m1` (`rst197CensusDelta.py --digest`), `tests/randomRoundSoak.test.ts` seed 0 moved 42447 -> 42463 frames only.

**A lag class that stays (`knownDifference: "rom-key-lag-frame-phase"`).** Landings of 66..84 px (`CURSOR_MOVE_PHASE_MIN_WIDTH..MAX_WIDTH`) are priced right on the edge of the frame: the same landing at a different phase of the sound mixer / VBlank handler loses the ReadKeys or does not (81..84 px almost always, 66..78 mostly not; the same slot at the same landing went both ways inside one run). The compare accepts, per interval after a landing in the band, the engine's frame count 0 or one off (one **earlier** than the engine's if the engine prices the slot as costly, one **later** if cheap); every landing outside the band, the slot order, the draw count and the first change must be exact, and a change that exists on one side only is accepted only when the shift pushes it past the hold (the ROM's extra changes must continue the cursor at 5 or 6). The class is a bounded one-frame phase, not "anything": `holdLagClass`, tested both ways.
**The ball stall is the same lag frame (rpa1b, an RNG-timing change; ROM-traced).** One lag frame, not two: the costly cursor-move print overruns the frame, so the next main-loop pass runs **neither ReadKeys nor AnimateSprites** (the VBlank handler still draws `Random()`), and the rented balls' `SpriteCB_Pokeball` does not run on it. The ROM trace of rpa1b (`DraftHoldScript`, `ROM_REPLAY_DHOLD_TRACE`, per advance: `gMain.keyRepeatCounter`, gRngValue and each rented ball's `data[0]`, `animCmdIndex`, `animDelayCounter`, `animEnded`) shows, after every one of **334 landings** in the 13 views below (rents 1 and 2, both directions, both scenes), the key counter unchanged **iff** the balls' counters are frozen on the same advance: key read lost and balls frozen on **276** landings, key read and balls moved on **58**, **0 key-only, 0 ball-only**. So `cursorMoveStallsBalls` (a species set: BAYLEEF, HAUNTER never, every other species always) is gone, and the one rule `cursorMoveLagsKeys` (name + category px >= 79) decides both (`core.ts`: `nextKeyReadLost`, and `ballAnimStall = activeSlotsBeforeAction` on the same condition). The old set fitted its 12 data points (ONIX 81, MAGBY 81, BUTTERFREE 114, QUILAVA 84 stall; BAYLEEF 66, HAUNTER 60 do not) and the width rule fits the same 12, but the set stalled every species it never measured: a GRIMER (72) or ROSELIA (72) landing moved the balls' draws by one frame on the engine and not on the ROM (view 2994201 after the fix: rolls `[[122,2]]` on both). Tier 1: `tests/rpa1bBallLagFrame.test.ts` (a rented ball's stall equals the move's lag; fails on the old set), `tests/rpa1bRentedBallRolls.test.ts` (five ROM views, each with the rolls; four of the five fail on the old rule).

The compare with rents (`REPLAY_DRAFT_HOLD=R:dir:frames::rents`): the engine side starts the hold from the ROM's `gRngValue` and each rented ball's rest (`data[0] > 0` at the hold's first advance = a successful roll in the rental steps, the one thing the engine's anchor stream would decide differently); rows `rents` and **`rolls`** (the advances at which the LCG moved other than once = a ball's `Random() % 5` roll, `[advance, steps]`). In the class (`rom-key-lag-frame-phase`) the engine's rolls are moved by the shift of the lag frames the two place differently (`shiftRolls`: a band landing the ROM lags where the engine does not lengthens its interval by one frame and every later roll by one; a roll the shift moves past the ROM's last advance drops with its draw) and must then equal the ROM's.

ROM, 2026-12-19 (`.integration/evidence/rpa1b/`: `t1/`, `b1/` rents 1, `b2/` rents 2, `fixtures.json`, `rerun.txt`; seeds 2,994,201..2,994,212 and 2,994,221; power-v1, census, random-v1, ai-v1; Scene off and on; round 2 and 3; RIGHT and LEFT, 100..300 frames): **13 views (rents 1: 6, rents 2: 7), 5 MATCH, 8 match-except-known (the class), 0 DIFFERS**; draws (after the class's dropped rolls), cursor order, the rolls (shifted in the class) and every lag landing as above.
Not covered: three rents (the screen ends the pick), a hold through the menu with rents, holds above 300.

**Not done: the scanline-margin probe** (the one `rsd2InitScanline.py` did for the summary's 64): the class rests on repeated same-landing both-ways observations and a press-phase sweep (early 20..23, four views), not on a measured scanline at the frame boundary. The class might hide a real engine difference of one frame in a band landing.

ROM, 2026-12-19 (`.integration/evidence/rpa1/`: `hold/`, `hold2/`, `hold3/`, `hold1.txt`, `hold2.txt`, `hold3.txt`, `rerun.txt`; fresh seeds 2,994,001..2,994,016; power-v1, census, random-v1, ai-v1; Scene off and on; rounds 2 and 3; RIGHT, LEFT, UP, DOWN; 41..200 frames; early none, 2, 5, 12, 20 and a sweep 20..23):
**17 views: 6 MATCH, 11 match-except-known (the class), 0 DIFFERS**; draws, cursor order, first change and cursor end (but for the class's stop) matched in all 17. UP/DOWN (the rental screen has no vertical move) and a hold of 41 frames or fewer are exact in every view.
Byte identity with the option off, 3 rounds: `2080236-random-v1-never-c7-r3` and `2080569-ai-v1-never-c4-on-r3` re-driven with no `REPLAY_DRAFT_HOLD` have a `cmp.json` identical to the rsd1 evidence (`rsd1/off/`), the drive json differing only in the output path and the wall seconds.
Not covered: a hold through the menu (A held), a hold longer than 300, a hold on a draft with the ROM's slots not mirrored in the engine (the engine side takes the ROM's set ids), the scanline probe above.

**For the day job: `REPLAY_DRAFT_HOLD=R:dir:frames[:early[:rents]]`** (rpa1b: `2:RIGHT:100::1` holds with one rented ball, `2:LEFT:170::2` with two; read the `rolls` row too) with R >= 2 and `REPLAY_ROUNDS` >= R (`REPLAY_DRAFT_HOLD=2:RIGHT:100`, `3:LEFT:130:2`, `2:RIGHT:150:20`); read the round's `matchExceptKnown`: the view's `match` is false on the class by design (11 of 17), and anything else on the hold (`knownDifference` null and `match` false, any row but `changes` / `cursorEnd`) is a finding. One option per run (not with `REPLAY_DRAFT_SUMMARY` or `REPLAY_DRAFT_MENU`). Since the compare's fix of the same day the class also counts in the battle's and round's `matchExceptKnown` (17 of 17 views).

## The rental screen's menu variants (rpa1, `REPLAY_DRAFT_MENU=R:close|others|deselect`)

Round R's draft (R >= 2), before any rental, cursor on the first slot: `DraftMenuScript` in `romRoundDriver.py` plays one menu path the policy never plays, every press one exact advance sent when the task is in its state (a dead press is retried 8 advances later, `retries`):
`close` = A (the menu), B (D8); `others` = A, DOWN, DOWN, A on OTHERS (D9); `deselect` = rent slot 0 (A, DOWN, A), then A on it again, DOWN, A on DESELECT (D10). Then the policy goes on.
Compare (`tools/integration/draftMenuReplay.ts`, engine side `draftMenuFrames.ts`): **`nextInput`** (advances from the last press, itself the first, to the first advance that takes a cursor key), **`draws`** (LCG steps over them), **`selected`** (the six balls' pick numbers) and `cursor`.
The ROM's "input state" is **not a RAM flag** (the choose task's state and `monPicAnimating` are 1 and 0 from the first advance after the B; the real acceptance comes 19 later): the driver probes it, saving the emulator state, sending RIGHT on the next advance, reading whether the cursor moved and putting the state back (`_takes_right`), one probe per advance. Exact; the engine's `accepts(RIGHT)` is the same question. (The hold's `readyAfterB` above is the flag, which is why it stays informational.)
No difference, no class: every row is exact or the view fails.

ROM, 2026-12-19 (`.integration/evidence/rpa1/menu2/`, `menu2.txt`; seeds 2,994,101..2,994,110; power-v1, census, ai-v1, random-v1; swaps never/cancel/weakest/random; challenges 0..7; Scene off 6 / on 4; `REPLAY_ROUNDS` 2 and 3, draft of round 2 and 3): **10 of 10 views MATCH, every row, every round (`match` true)**. `close` and `others` 19 advances / 19 draws (4 and 3 views), `deselect` 20 / 20 (3 views), no pick left after the deselect, cursor on slot 0.
Tier 1 `tests/rpa1DraftMenuReplay.test.ts` (parsing, the compare, the engine's three numbers). Byte identity with the option off: the two 3-round runs of the hold's section re-driven after this option's code: `cmp.json` identical to the rsd1 evidence.
Not covered (the NO / B at the confirm, D12, is rpa8 below): the confirm screen's own timing, the ball sprites' states after the variant (selected ids are compared, the sprite animation is not), a variant at `rents` > 0 or on a slot other than the first, OTHERS/B at a rented slot, more than one variant in a draft, the menu with the summary views or the hold.

**For the day job: `REPLAY_DRAFT_MENU=R:close|others|deselect`** with R >= 2 and `REPLAY_ROUNDS` >= R (`REPLAY_DRAFT_MENU=2:close`, `3:deselect`); exclusive with `REPLAY_DRAFT_SUMMARY` and `REPLAY_DRAFT_HOLD`. Read the round's `matchExceptKnown` (the same as `match` here: there is no class); any row that differs on `draftMenu` is a finding. A run that did not reach round R's draft reports "not applied" (a match).

### The confirm's NO / B and the no-op keys (rpa8, `REPLAY_DRAFT_MENU=R:decline[:a|b]`, `R:noop[:KEYS[:rents]]`)

Same option, two more variants (rpa0 scout rows D12 and D4); both play through `DraftActionScript` in `romRoundDriver.py` and the engine measure `tools/integration/draftActionFrames.ts`; the old three variants and the option off are untouched (their compare and `cmp.json` are as before).
`decline[:a|b]` = rent the policy's first three picks (each: menu DOWN, A on RENT; RIGHT between), then at "Are these three OK?" NO: DOWN then A on NO (`a`, default) or B (`b`) (D12). `noop[:KEYS[:rents]]` = `rents` 0..2 rentals first, then each of KEYS (a `+` list of UP DOWN L R SELECT START, default all six) pressed once, at an advance where the screen takes input (D4).
The engine side **replays the ROM's recorded press schedule** (so the ball and RNG phases line up) from the ROM's rental slots and its `gRngValue` at the first input, and records the advance at which its own screen first takes each press (`ready`, probed with RIGHT on the choose screen as the ROM's `_takes_right` is, with the key itself on the menu / confirm) against the ROM's.
Rows (`draftMenu`): `ready` and `sent` (advance per press), decline `nextInput` / `draws` (advances and LCG steps from the NO to the first advance that takes a cursor key), noop `keyRows` (per key: advances to the next input and draws), `noReaction` (the engine's whole state is the same with and without the key), `keyState`; then `selected`, `cursor` and the **balls** (`[slot, tile]`, the sprite's tile above its sheet start, 0 / 16 / 32, compared as the final state and as a per-advance trace, `ballTrace`).
**Class `ball-display-lag` (narrowed by bal1, 2026-12-20: trail <= 1, see `docs/bal1-rented-ball-display.md`; the text below is the original rpa8 definition, with the two-advance window)**: the driver reads the ROM sprite's own tile (struct Sprite, `oam.tileNum`); the engine's `displayTile` is the screen's (`ballAnim.ts`, ISSUES #7 / #9: 1 tick behind the sprite, 2 for slot 0's first cycle). A trace that differs strictly but whose every engine tile is one of the ROM's tiles of that advance or the two before it is `matchExceptKnown`, not `match` (`ballLag` row); any other tile, or a missing / extra ball, is a difference. This model is the engine's own, checked here against sprite structs, not against pixels.
**L is A in the oracle's save** (`optionsButtonMode` = 2, L_EQUALS_A, SaveBlock2 + 0x13; `ReadKeys`, main.c:281): L on the rental screen opens the menu in the ROM, so it is not a no-op key there. The driver records it as `{key: L, skipped: L_EQUALS_A}` and does not send it; with the default option of the game (`NORMAL`) L is a no-op as D4 says, and the engine has no button-mode option, so the engine's L (nothing) is right only for that default.

ROM, 2026-12-20 (`.integration/evidence/rpa8/b1/`, `b1.txt`; seeds 2,999,810..813 decline, 2,999,820..823 noop; power-v1, swaps never; challenges 0..2; Scene off 4 / on 4; `REPLAY_ROUNDS` 2 (6 views) and 3 (2 views, the draft of round 3 and of round 2)): **8 views, not the 16 the step asked for** (the batch window closed at 15 minutes left; a pair of views took 2.5..4.5 minutes). Every view: every timing row exact (`ready`, `sent`, `nextInput`, `draws`, `keyRows`, `noReaction`, `keyState`, `selected`, `cursor`).
- `decline` (4 views: A at 2999810 / off r2, B at 2999811 / on r2, A at 2999812 / off r3, B at 2999813 / on r2): NO via A and via B each **20 advances to the next input, 20 draws, two rents stay (`[1,2,0,0,0,0]`), cursor on slot 2**, ROM and engine alike. All 4 are `MATCH-KNOWN(ball-display-lag)`: the trace's strict first difference is advance 36 (3 after the first rental: the ROM sprite shows tile 16, the engine's screen tile 0), inside the class.
- `noop` (4 views: rents 2 / 1 / 0 / 2): each of UP, DOWN, R, SELECT, START is **1 advance to the next input, 1 draw, no reaction** (the engine's state is unchanged by the key), cursor and picks unchanged. 3 of 4 `MATCH-KNOWN(ball-display-lag)` (the two with rents), the rents-0 view (2999822, round 3) a plain `MATCH`.
- **Finding for the next run (no src change made)**: none beyond the class. The one thing outside the class is not an engine fault: **L opened the rental menu in the ROM** (the oracle's save has `optionsButtonMode` L_EQUALS_A, read back as 2 in all 4 noop views; `ReadKeys`, src/main.c:281 maps L to A), so the D4 row for L holds only for the NORMAL button mode, which the engine implements by having no button mode; a run with the oracle's save in L=A needs the engine to treat L as A on the rental screen (`src/engine/core.ts`, the draft screen's key handling, next to `battle_factory_screen.c` Select_Task_HandleChooseMons) if the site ever offers that option. Not verified in the ROM beyond the menu opening after L (smoke, 2999802 view, `buttonMode` 2).
- Option off (rsd1's two 3-round runs, 2080236 Scene off and 2080569 Scene on, re-driven after this step's code): `cmp.json` **byte-identical** to `.integration/evidence/rsd1/off/`.
Tier 1 `tests/rpa8DraftActionReplay.test.ts` (parsing, the compare with the class and a missing engine, the engine's measure on the ROM's schedule: decline 20 / 20, the no-op keys 1 / 1). A missing engine measure is `match` false (the old variants' compare would have counted it a match).
Not covered: fewer than the asked 8 views per option (4 each, above), `decline` with fewer than three rents or with rents the policy does not make (the three are the policy's first positions), `noop` after the third rental or on the menu / confirm (D4 is the choose screen only), L under the default button mode on the ROM (the oracle's save is L=A), SELECT / START with a rented mon held, the `ball-display-lag` class against pixels was rpa8b (below: it does not hold in pixels), the confirm's text boxes' timing beyond the 20 advances to the next input, a decline followed by a re-rent (the policy goes on after the decline; the view ends at the next input).

**rpa8b: the class against pixels (2026-12-20): NOT pixel-proven; the drawn balls differ in all 8 views.** (Fixed by bal1: the chained-draft ball display rule is pixel-identical in the ball boxes of 2179400 / 410 / 441 and down to 4..23 non-ball residual pairs in the others; 2179453's 21 are a ROM CPU slip. Table and causes: `docs/bal1-rented-ball-display.md`. The rest of this paragraph is the pre-bal1 measurement.) Method (`.integration/evidence/rpa8b/`, `summary.txt`, `png/`, per-view `*.pix.json`): the 4 rpa8 decline views (2999810..813, the b1 commands) and the 4 rpa10b views (2179400, 410, 441, 453)
were re-driven on the ROM with `RPA8B_FRAME_DIR=DIR` (`romRoundDriver.py` writes the raw RGB888 framebuffer of every advance from the view's start, idx 0 = the first advance that takes RIGHT, until 8 advances after it is done); the engine side is
`tools/integration/draftPixelFrames.ts DRIVE.json OUTDIR` (`measureEngineDraftAction`'s new `onFrame` hook: `render()` of the engine's rental screen at every advance of the ROM's own press schedule, from the ROM's rental slots and `gRngValue`),
and `draftPixelCompare.py` / `draftPixelSummary.py` / `draftPixelStrip.py` diff the two per ball slot (26 x 24 px boxes, x = 19 + 35 i). Both sides are "after t advances"; the alignment is exact where nothing else is in play: the menu-close animation after the RENT A (advances 36..39, 256 / 256 / 128 changed px
per advance) is identical to the pixel on both sides at offset 0. The engine harness does not draw the mon-pic window (its pic differs in those frames; slots 2 / 3 under it are left out where the pic differs) and only rented balls are scored. The ROM rerun reproduced the earlier press schedules.
Per view (rented-ball (advance, slot) pairs; a pair "differs" when that ball's 26 x 24 px box is not equal; a differing ball is 173..176 px):

| view | seed | pairs | pairs that differ in pixels | advances with a differing ball | first |
|---|---|---|---|---|---|
| rpa8 decline A, off, r2 | 2999810 | 339 | 61 | 53 | 34 |
| rpa8 decline B, on, r2 | 2999811 | 313 | 50 | 49 | 34 |
| rpa8 decline A, off, r3 | 2999812 | 337 | 45 | 45 | 34 |
| rpa8 decline B, on, r2 | 2999813 | 315 | 44 | 41 | 34 |
| rpa10b refuse, off, r2 | 2179400 | 85 | 21 | 21 | 34 |
| rpa10b refuse, on, r2 | 2179410 | 85 | 21 | 21 | 34 |
| rpa10b refuse, on, r2 | 2179441 | 85 | 21 | 21 | 34 |
| rpa10b refuse, on, r3 | 2179453 | 215 | 34 | 34 | 34 |

By how the engine's tile relates to the ROM struct's tile of the same advance (k: the engine's tile equals the struct's k advances ago, smallest |k|; [pairs with equal pixels, pairs with different pixels]), pooled over the 4 rpa8 views: **k 0: [1014, 56]; k 1: [90, 80]; k 2: [0, 64]**; over the 4 rpa10b views: **k -1 (lead): [0, 1]; k 0: [366, 17]; k 1: [7, 41]; k 2: [0, 35]; k 3: [0, 3]**.
What the pixels say:
- **A 2-advance lag always differs (99 pairs, never equal pixels); the 3-advance trail (3 pairs, one per view in 2179400 / 410 / 441, advance 63) and the 1-advance lead (1 pair, 2179453) differ too.** A 1-advance lag is equal in pixels only in 97 of 218 pairs (the ROM's own screen is behind its struct at some transitions: the ROM screen shows the struct's tile of the same advance in 291 of 342 pairs of 2999810, the others are single advances at a tile change), so the class's "one of the ROM's tiles of this advance or the two before it" tolerates 2 advances that are visible.
- **Slot 0's first cycle (every view, advances 34..37): the engine draws the rented ball red with tile 0 one advance after the RENT press (advance 34); the ROM shows it grey at 34 / 35 and red with tile 16 from 36** (ROM struct tile 0 at 34 / 35 is the unselected ball; the struct tile alone hides the palette). 4 advances differ, in all 8 views. After that every tile change of slot 0 is drawn 2 advances later by the engine than by the ROM screen (ROM 16 at 36, engine 16 at 38; 0 / 32 / 0 / 16 the same, 2999810 advances 36, 37, 40, 41, 44, 45, 48, 49, 52, 53, ...), slot 1 and later 1..2 advances (shift histogram in `*.pix.json`: engine frame t + 1 or t + 2 draws the ROM's crop of t, with a few t - 1 / t - 2 from the engine drawing a change early).
- So the engine's ball is not on the ROM's frames. Each tile change costs 1..2 advances of a ~176 px difference per ball; a view with three rentals and ~170 advances has 45..61 differing (advance, ball) pairs, a 20-advance rpa10b view 21. Side findings: the engine's cursor text (name, species) after a RIGHT press moves 1 advance after the ROM's in 2999810 (advances 54..57; the view's `ready` row matches), and the window around the pic differs in advances 16..23; not scored here.
- Not changed: `src/` and the class. For the supervisor: the class `ball-display-lag` (and the 3 / lead widening of `rom-cpu-lag-frame-refuse`) accepts differences that are visible; narrowing it to k <= 1 would still accept 1-advance lags the pixels show (80 + 41 pairs differ), so the engine's ball timing (`ballAnim.ts`: the first-cycle palette / tile start and the 2-advance display lag of slot 0) is what the pixels ask to be fixed, not the class widened. Caveat: measured with the engine's `render()` on the ROM's press schedule (a bare rental screen, not a full `npm run compare` trace); `npm run compare` of a trace with a RENT was not run.

**For the day job: `REPLAY_DRAFT_MENU=R:decline[:a|b]` and `REPLAY_DRAFT_MENU=R:noop[:KEYS[:rents]]`** with R >= 2 and `REPLAY_ROUNDS` >= R (`2:decline`, `3:decline:b`, `2:noop::2`, `2:noop:UP+DOWN+R+SELECT+START:1`; exclusive with `REPLAY_DRAFT_SUMMARY` and `REPLAY_DRAFT_HOLD`; L is skipped under L=A and shows as `skipped` in `keyRows`). Read the round's `matchExceptKnown`: `MATCH` or `MATCH-KNOWN(ball-display-lag)` is a match; any other row on `draftMenu` (`nextInput` not 20, a `draws` not equal, `noReaction` true, a pick or cursor change, a `ready` advance that differs, a `ballLag` row that fails) is a finding. Views take 2.5..4.5 minutes each, two at a time.

## The swap screen's player actions (rpa4, `REPLAY_SWAP_VARIANT=N:no-accept|no-quit|rechoose|menu-b|updown[:hold[:frames[:delay[:up]]]]`)

The swap screen runs between two battles on the overworld clock (one VBlank `Random()` a frame), so every frame the player spends on it moves the next trainer's roll.
The policies only ever press the shortest path (own list A, SWAP, beaten trainer's list A, YES). `REPLAY_SWAP_VARIANT` plays one more action after battle N (0-based over the run;
comma-separated, at different battles: several views in one run), then the policy goes on; the ID gets `-swvN-variant`. Off, args, outputs and summary lines are byte-identical
(`.integration/evidence/rpa4/offid-{new,old}`: seeds 2995001, 2995005, 2995015, drive and compare JSON equal except the output path and `seconds`).

| Variant | The presses | ROM handlers |
|---|---|---|
| `no-accept` | at "Accept this Pokemon?": DOWN, A on NO; back to the beaten trainer's list (cursor kept), the policy picks again | `Swap_HandleAcceptMonResponse` (tSaidYes FALSE), `Swap_Task_HandleYesNo` |
| `no-quit` | on the own list: B, DOWN, A on NO ("Quit swapping?"); back to the own list | `Swap_HandleQuitSwappingResponse` |
| `rechoose` | own slot 0: A (option popup), DOWN twice, A on RECHOOSE; back to the own list | `Swap_Task_HandleMenu`, `Swap_RunMenuOptionFunc` |
| `menu-b` | own slot 0: A (option popup), B; back to the own list | `Swap_Task_HandleMenu` B branch |
| `updown` | on the own list: UP, UP, DOWN, DOWN (the balls and CANCEL); `:hold[:F[:D[:up]]]`: DOWN (UP with the 5th token `up`) held F advances (default 80) after D idle advances | `Swap_Task_HandleChooseMons`, `Swap_UpdateActionCursorPosition` |

The ROM driver (`romSwapVariant.py`) logs the screen as rows `[t, kind, ready, cursor, menuCursor, yesNoCursor, inEnemy, draws, buttons]` (ready = the screen's task at its input
state and no mon pic animating; draws = LCG steps since the screen opened). `tools/integration/swapVariantEngine.ts --drive DRIVE.json` plays a FactorySession (the reference game,
seed 28) to its first swap screen, makes the same presses at the same readiness and logs the same rows; `swapVariantReplay.ts` reads both with one function (`segments`): frames and
draws from each press to the next accepted input (or the cursor it moves) and the cursors after. **Frame rows come first** in the printout, so a different next trainer is named by
the screen frame behind it. The final pick and the next battle are the round compare's (`cmp.json`, every run below MATCH: the ROM exits the screen with the policy's decision).
`REPLAY_GAP=1` ran with every view. One engine fact the compare relies on: the controller's `inputReady` flag rises inside the tick that already takes the press (a probe at the
flag-less tick moves the cursor), so the engine side reads input as "the empty-input successor has the flag up in the same phase" (`takesInput`); read off the raw flag, every
A-to-input is one frame long against the ROM.

Batches (power-v1 on `weakest`; seeds 2995001..2995035; `REPLAY_SEARCH=6` on most so runs win; Scene off and on; one run gives up to six views, each battle index 0..5 got every variant by rotation, two 2-round chains, seeds 2995034 / 2995035, are in the counts and give the views at battles 6..11):

| Variant | Frames from the press (ROM = engine) | Views, all MATCH (Scene off / on) |
|---|---|---|
| `no-accept` | DOWN 1, A on NO to the list at input 68 | 17 (10 / 7) |
| `no-quit` | B to the prompt 36, DOWN 1, A on NO to the list 39 | 18 (10 / 8) |
| `rechoose` | A to the popup 58, DOWN 1 and 1, A on RECHOOSE to the list 56 (draws 59: the A's own advance) | 17 (9 / 8) |
| `menu-b` | A to the popup 58, B to the list 56 (draws 59) | 18 (9 / 9) |
| `updown` | every UP / DOWN moves the cursor on the next advance (1, 1, 1, 1; cursors 3, 2, 3, 0) | 16 (9 / 7) |
| `updown:hold` | the cursor moves at 1, 41, then every 5 after a cheap ball and every 6 after a costly one (rpa4b; the rpa4 engine had every 5) | rpa4: 6 MATCH, 11 DIFF of 17; **rpa4b: 63 MATCH + 4 MATCH-KNOWN of 67, 0 DIFF** (off 34 + 2, on 29 + 2; DOWN and UP, holds 30..200) |

Totals: 86 views of the five press variants, 86 MATCH in frames, draws and cursors; the 26 runs' round compare MATCH (`batch/*.cmp.json`). The engine's screen frames are Tier-1
tests (`tests/rpa4SwapVariant.test.ts`: 36 / 39, 58 / 56, 68, and the held cursor's moves).

**The held direction was a lag frame, one rule with the rental screen (rpa4b; an RNG-timing / input-timing change in the engine).** In rpa4 11 of 17 held views differed: the ROM's cursor moves came at `[1, 41, 47, 52, 58, ...]` against the
engine's `[1, 41, 46, 51, 56, ...]`. The cause is the rpa1/rpa1b rental lag frame: the cursor-move print of a costly ball overruns the frame, the VBlank flag is swallowed, and the next frame has no main-loop pass (no `ReadKeys`; the
VBlank handler still draws, so draws are unchanged: 60 / 60 ... 200 / 200). The held key is lost once and the next change comes one frame later (an interval of 6 instead of 5). The engine prices it by the rental helper, `cursorMoveLagsKeys(species, category)`
(name + category width >= 79 px; `src/engine/factoryDraftScreen.ts`): `swapMoveLagsKeys` (`factorySwapRender.ts`) asks it for the ball the cursor landed on (own or beaten trainer's list, balls only, CANCEL costs nothing), and the swap's directional branch in
`core.ts` sets the same `draftScreen.keyReadLost` the rental screen sets (the next tick takes no keys, the repeat counter does not move). One list, one rule: a ball at 79 px or more loses the next ReadKeys on both screens. The swap list's cursor: DOWN from ball 0 toggles ball 0 and CANCEL, UP toggles CANCEL and ball 2, so
a hold prices ball 0 (DOWN) or ball 2 (UP) only; the first landing is always CANCEL (cheap) and the first repeat comes at 41.

Evidence (`.integration/evidence/rpa4b`): the ROM's hold landings by the ball's width split cleanly, **<= 78 px: interval 5, >= 84 px: interval 6**. The scanline probe (`tools/probe/rpa4bSwapScanline.py`, the rsd2InitScanline.py style:
the main-loop pass's length in scanlines per advance, and the margin to the frame's end) shows the ROM interval is 6 exactly when the pass overran: **overrun margin -37..-64 scanlines on a lagging landing** (>= 84 px: -38..-64), **+1..+14 on a calm one** (72 / 78 px calm). The two widths the engine prices as
cheap (<= 78 px) flip with an extra load of about 36 scanlines in the VBlank handler / mixer: 72 px MAGCARGO (seed 2996012 battle 3, pass 189 scanlines normal, 225 once) and 78 px HYPNO (seed 2996015 battle 0, 202 normal, 233..242 once). That is the **CPU-phase class**, the
rental screen's `rom-key-lag-frame-phase` (66..84 px, `CURSOR_MOVE_PHASE_MIN_WIDTH` / `MAX_WIDTH`): after a landing on a band ball the interval is the engine's or one frame different (the ROM shorter where the engine prices the ball costly, longer where cheap), and nothing else may differ
(`swapHoldLagClass`, `swapVariantReplay.ts`; Tier-1 `tests/rpa4bSwapLagFrame.test.ts`, 19 tests, 8 fail with the rule off, with the two scanline-proven chains as accept / reject cases). The engine side of the compare puts the ROM's own six species into the reference game's screen
(`measureEngineSwap(..., romMons)`; the driver records `mons`), since the lag is priced by the landed ball's name and category.

Batch (seeds 2996010..2996046; Scene off 2996010..19, on 2996030..35; the hold views 30, 45, 60, 80, 100, 150, 200 advances, DOWN and UP, idle delays 0..5): **67 views, 63 MATCH, 4 MATCH-KNOWN, 0 DIFF**. The 4 known views: 2996012 battle 3 and 2996015 battle 0 (scanline-proven above), and two Scene-on views
of 2996032 (battle 2: KINGDRA 78 px; battle 4: SCEPTILE 84 px, the band's upper edge): those two are in the class by width only, **not scanline-probed**; they are the band's evidence, not new evidence. The five single-press variants were re-run, Scene off, seeds 2996040..2996045: no-accept 6, no-quit 5, rechoose 6,
menu-b 5, updown 5, **27 of 27 MATCH** (no `src/` change touches them). Tier 1: the held chain on the ROM's balls (`rpa4bSwapLagFrame.test.ts`; `rpa4SwapVariant.test.ts` now pins `[1, 41, 47, 52, 58]`, the reference game's MURKROW at 90 px).

Not covered (rpa4b; the trainer's list, CANCEL, LEFT / RIGHT and the ball stall are rpa7's section below): a variant at a battle whose decision is `cancel` (the code accepts it; no batch view), a refused pick in the middle of a variant, more than one variant at one battle, and the ROM's CPU-phase flips at 66..84 px beyond the classed intervals (one frame, never more). A single UP / DOWN tap lags invisibly (the move already happened). The engine side is
the reference game's first screen (own list slot 0, its own mons for the five single-press variants): cursors are compared as numbers, and the beaten trainer's cursor follows the ROM's (a refused pick on the engine moves it on and is flagged `pickFollowed: false`).

**For the day job: `REPLAY_SWAP_VARIANT=N:updown:hold[:F[:D[:up]]]`** (`1:updown:hold:60`, `0:updown:hold:100:0:up`, N the battle, F 1..300 advances, D 0..60 idle, `up` for UP): read the view's `MATCH` or `MATCH-KNOWN(rom-key-lag-frame-phase)` as a match; a `DIFF` on `hold.changeFrames` with every ball outside 66..84 px, or any other row (`hold.pressed`, `hold.draws`, `hold.cursorAfter`), is a finding. A player who answers NO at "Accept?" or "Quit swapping?", opens the option popup and RECHOOSEs or backs out with B, or taps UP / DOWN on the own list, spends exactly the ROM's frames on
the site (36 / 39, 58 / 56, 68, 1), so the next trainer's roll follows the player's timing there; a player who holds a direction on the own list now gets the ROM's moves (a costly ball's lost key included) except one frame at the 66..84 px band balls.

### More player actions on the swap list (rpa7)

`REPLAY_SWAP_VARIANT` also takes `enemy-updown` (UP / DOWN taps on the beaten trainer's list: its three balls, PKMN FOR SWAP, CANCEL), `leftright` / `enemy-leftright` (RIGHT RIGHT LEFT LEFT on the own / the trainer's list), `cancel` / `enemy-cancel` (DOWN to CANCEL, A, answer NO at "Quit swapping?"), `enemy-back` (A on PKMN FOR SWAP: back to the own list), and `:hold[:frames[:delay[:up|down|left|right]]]` on `updown`, `enemy-updown`, `leftright`, `enemy-leftright` (the held key defaults to DOWN, RIGHT for `leftright`; the ROM's own policy brings the screen to the trainer's list first, the compare reads the held run on the variant's list, at most `frames` long).
The engine side presses on the ROM driver's four-frame pulse (a faster second tap would meet the lag frame's lost read). Same compare, same class (`rom-key-lag-frame-phase`, one frame at 66..84 px balls; the period of a held LEFT / RIGHT on the own list is 4 advances, the others 2), plus a `hold.rollFrames` row: the advances whose draws exceed the one VBlank draw (the balls' rolls).

**The balls stall on a lag frame (RNG-timing / input-timing change).** A lag frame has no main-loop pass, so `AnimateSprites` does not run and the three own-list balls' `SpriteCB_Pokeball` (`Random() % 5` each, battle_factory_screen.c:1059) do not roll or advance. The ROM's first own-list roll in a long hold landed at hold advance 108 plus the number of lag frames spent (115 with five, 111, 108 with none; seed 2996016 battles 0 and 3), where the engine rolled at a fixed 108. `advanceFactorySwapPresentation` now takes the lag frame (`keyReadLost`) and skips the balls' step on it; `tests/rpa7SwapSpriteStall.test.ts` pins the two ROM chains and fails without the rule. The trainer's balls are gray and never roll, so the stall shows only on the own list. Not measured: whether the other tasks that stop on a lag frame (the species-name fade, text printers) show in pixels; the engine's presentation clocks other than the balls still advance on it.

Batch rpa7 (seeds 2999001..2999083, Scene off and on, `power-v1 weakest`, holds 30..200, idle delays 0..5; 143+ views, evidence `.integration/evidence/rpa7/`; summed over both scenes, **MATCH / MATCH-KNOWN / DIFF**):
`enemy-updown` (taps and DOWN / UP holds) 56 / 1 / 0; `enemy-leftright` 26 / 3 / 0; `leftright` 34 / 5 / 0; `enemy-cancel` 11 / 0 / 0; `enemy-back` 11 / 0 / 0; **`cancel` (own list) 3 / 0 / 12**. The five older variants were not re-run (their code path is unchanged; `rpa4SwapVariant.test.ts` and `rpa4bSwapLagFrame.test.ts` pass).
The 12 `cancel` DIFFs were one row: after NO at "Quit swapping?" opened from CANCEL the ROM's list is ready again 38 advances after the A in 12 views and 39 in 3, the engine always 39 (the same return with a ball under the cursor, `no-quit`, is 39 in every ROM view). Draws follow the frames, cursors match. Explained and fixed by rpa7b (below).

**rpa7b (ISSUES #245): the return after NO is 38 from CANCEL, 39 from a ball; the 39 on CANCEL is a CPU-phase class.** Mechanism (scanline probe `tools/probe/rpa7bQuitNoScanline.py` on a state saved right before the A on NO, `ROM_REPLAY_SWAP_SAVE_AT=quit-no`, Scene off; `.integration/evidence/rpa7b/`): after NO the screen goes through `Swap_Task_ScreenInfoTransitionIn`, whose case 7 prints the info text and the category and case 8 the species. A main-loop pass that overruns the frame swallows the VBlank flag, so the next frame has no pass (a lag frame; the VBlank handler still draws, so the draws are unchanged) and the list takes its first press one advance later. With CANCEL under the cursor the case-7 pass prints no species or category: about 190 scanlines, ending 3..12 scanlines before the next VBlank. That is 38 advances normally and 39 when the sound mixer's heavy frame (every 25th frame, about 36 scanlines more) tips it over. Press-phase sweep, 40 phases (delays 0..39): 38 in 38, 39 in 2 (delays 9 and 34, 25 apart). With a ball under the cursor (`no-quit`: B on slot 0, then NO) the pass is about 355 scanlines and overruns in 40 of 40 phases: 39 always. The 38 / 39 split therefore follows the cursor (CANCEL or a ball) and the mixer's phase, not the balls' widths.
Fix: `quitReturnReady` in `factorySwapPresentation.ts` is 37 ticks for the player's list with the cursor on CANCEL (the list's first input tick is one after the handoff: 38 advances); a ball under the cursor stays 39 and the trainer's list 50 (`enemy-cancel` 11 of 11 MATCH; not scanline-traced). Compare class `MATCH-KNOWN(rom-quit-return-lag-phase)` (`swapVariantReplay.ts` `quitReturnLagClass`): `cancel` only, the two rows `step3.A@yesno-quit.frames` and `.draws` exactly ROM = engine + 1 and nothing else different. Tier 1: `tests/rpa7bSwapQuitCancelReturn.test.ts` (the engine's 36 / 38, `no-quit` 39, `enemy-cancel` 50, the class both ways; fails without the fix). Batch rpa7b (Scene off, `power-v1 weakest`, fresh seeds 2999500, 2999501, 2999503 = 18 `cancel` views and 2999513 = 6 `no-quit` views): **`cancel` 18 MATCH / 0 KNOWN / 0 DIFF, `no-quit` 6 MATCH / 0 / 0** (all 18 `cancel` views were the dominant 38; the 39 phase did not turn up in 18, expected about 1 in 20 and covered by the class's Tier-1 test only). Seeds 2999502, 2999510 and 2999511 lost battle 0 and recorded no swap. Gates: importers of `factorySwapPresentation.ts` 23 batches, `randomRoundSoak` re-pinned (the exploring policy's trajectory moved: seed 0 39519 / turn 18 -> 29574 / turn 5, seed 1 64136 / turn 14 -> 72031 / turn 21, a trajectory pin, not a ROM frame), `npm run test:gate` 361 files 2852 tests, `npm run typecheck` rc 0, census 0..199 both scenes vs `census-m1` flat events 200/200 identical, 0 commands changed.
Gates (sprite stall commit): importers of `core.ts` + `factorySwapPresentation.ts` 587 files / 24 batches 0 failed, `npm run test:gate` 361 files 2852 tests, `npm run typecheck` rc 0, census 0..199 both scenes vs `census-m1` flat events 200/200 identical, 0 commands changed. Option-off identity (3 rounds, seed 2999070, engine with and without the rule): cmp.json byte-identical, drive.json identical except `seconds`.

Not covered: SUMMARY of a Pokemon on the trainer's list or after a swap-in is not reachable (the trainer's list has no SUMMARY action, A on a ball goes to "Accept?" or the same-species refusal, and a swap leaves the screen; battle_factory_screen.c sSwap_*ScreenActions), so nothing to drive; the trainer's list's return after NO (50 on both cursors, not scanline-traced); pixels of the other tasks stalled on a lag frame (the name fade, text); CANCEL from the trainer's list was driven only through `enemy-cancel` (DOWN, DOWN, A -> NO); a refused pick in the middle of a variant; more than one variant at one battle.

**For the day job (rpa7): `REPLAY_SWAP_VARIANT=N:enemy-updown[:hold[:F[:D[:up|down]]]]`, `N:leftright[:hold...[:left]]`, `N:enemy-leftright[:hold...]`, `N:enemy-cancel`, `N:enemy-back`, `N:cancel`** (`1:enemy-updown:hold:100:0:up`, `2:enemy-leftright:hold:60`, `3:enemy-cancel`; N the battle, F 1..300): read `MATCH` or `MATCH-KNOWN(rom-key-lag-frame-phase)` as a match; any other row, or a `DIFF` on `hold.changeFrames` with every ball outside 66..84 px, is a finding. The own-list `cancel`'s `step3.A@yesno-quit.frames` is 38 and matches; the ROM's 39 there reads `MATCH-KNOWN(rom-quit-return-lag-phase)` (the mixer's heavy frame, rpa7b), anything else on that row is a finding. A player who taps or holds on the trainer's list, taps LEFT / RIGHT, or goes CANCEL / PKMN FOR SWAP spends the ROM's frames on the site; a held own-list walk's balls now roll at the ROM's advance.

## Player actions no round drove: the GO ON menu variants, BAG and RUN (rpa9, `REPLAY_GOON_VARIANT`, `REPLAY_BATTLE_ACTION`)

Two opt-in options, in the style of the other "For the day job" ones. Nothing changes when they are unset (the cmp.json of two stored drives re-compared byte-identical, `.integration/evidence/rpa9/identity/`; a plain run's drive has the same keys).
Every press goes in at a frame read from RAM (never a fixed frame count), one frame after the previous press was released (a key held across two frames is one `JOY_NEW` edge). The engine plays the same plan through the
engine's own tick (`goonVariantEngine.ts`, `battleActionEngine.ts`); the compare adds one row per press: the stage, the key, the cursor before it, its frame from the first input-ready frame, the frames to the next input-ready frame
(or the menu's return) and the LCG draws over them.

- `REPLAY_GOON_VARIANT=N:wander|b|rest-no|retire-no|record-yes[,N:variant]`: after battle N (0-based over the run) on the GO ON menu: `wander` DOWN, DOWN, UP, UP, UP, DOWN; `b` B on the menu (silent), then RETIRE, A, B on its
  question; `rest-no` REST, A, DOWN, A on NO of the save question; `retire-no` RETIRE, A, A on the default NO; `record-yes` RECORD, A, UP, A on YES, A on the "recorded" message. Then GO ON. ID suffix `-gvN-variant`. `record-yes` does not apply
  when the save disables the record (`applies:false`, a match).
- `REPLAY_BATTLE_ACTION=N:T:bag|run-no|run-b|run-yes[,N:T:action]`: in battle N at turn T (0-based count of the battle's action-menu visits that decide a move or switch) at the action menu: cursor to BAG (1) / RUN (3), A; BAG prints its
  message and the menu comes back by itself; RUN opens the forfeit question (`PlayerHandleYesNoInput`, input from its first frame, cursor on NO): `run-no` A, `run-b` B, `run-yes` UP, A (forfeit: outcome 9, a lost round; with `REPLAY_LOBBY=1` the
  Lobby row compares the round's end: kind, Battle Points, symbols, streak, lines). Then the normal decision. ID suffix `-baN-T-action`. `ROM_REPLAY_ACTION_PROBE=n` (press-phase sweep): one LEFT exactly n frames after the visit's last press on both
  sides, whatever the screen shows; the record says whether the action menu took it (`probe.accepted`).

**Results (ROM, battle 0, turn 0, seeds 2179200, 201, 202, 206, 207, 209, 211, 213; Scene OFF; Scene ON on 2179200 and 2179201; evidence `.integration/evidence/rpa9/{gv,ba,on,sweep,identity}`).**

| option | Scene OFF | Scene ON (2) | what differs |
|---|---|---|---|
| `wander` | 8 of 8 match | 2 of 2 | - |
| `b` | 8 of 8 | 2 of 2 | - |
| `retire-no` | 8 of 8 | 2 of 2 | - |
| `record-yes` | 7 match + 1 stall class (2179202: the engine = ROM up to the raised cap, `REPLAY_FRAME_BUDGET=260000 REPLAY_DRIVE_FRAMES=260000`, `classify_redrive` = stall) | 2 of 2 | - |
| `rest-no` | ROM completes 8 of 8; the engine cannot follow | engine gap on both | the engine does not model the REST question (`src/engine/postwin.ts:1731`, `:1743` return the state unchanged on REST), so the compare names `engineStopped` at the A on REST |
| `bag` | 0 of 8 (all 8 the same row) | 0 of 2 | after the A: ROM 99 frames to the next input, engine 100 (LCG draws 0 both) |
| `run-no` | 0 of 8 | 0 of 2 | after the NO: ROM 7, engine 8 |
| `run-b` | 0 of 8 | 0 of 2 | after the B: ROM 7, engine 8 |
| `run-yes` (`REPLAY_LOBBY=1`) | 8 of 8 match (rows, forfeit outcome 9 = engine lost, Lobby row) | 2 of 2 | - |

Every row before the differing one matches in all 24 Scene OFF differing runs (the nav presses, the cursor, the question's input at frame 53, the draws), and the differing row is the same number in every seed.

**The difference: the engine takes input on the action menu one frame later than the ROM after BAG's message and after the forfeit question's NO / B (ROM evidence, C cause, reachability; no `src/` fix).**
- *Press-phase sweep* (seed 2179200, one LEFT n frames after the last press; `sweep/`): BAG, the ROM takes it at n = 99 (and 100, 101), not at 98; the engine takes it at 100 (and 101), not at 99. The forfeit question's NO: ROM at n = 7 (not 6),
  engine at n = 8 (not 7). The 1-frame offset is a constant, not a phase: every seed gives 99/100 and 7/8, and the draws over the action are 0 on both sides.
- *C cause:* BAG runs `BattleScript_ActionSelectionItemsCantBeUsed` (`data/battle_scripts_1.s:4426`: `printselectionstring`, `endselectionscript`); `Cmd_endselectionscript` (`src/battle_script_commands.c:3999`) sets
  `selectionScriptFinished`, `HandleTurnActionSelectionState` takes `STATE_SELECTION_SCRIPT` (`src/battle_main.c:4486`) to `STATE_BEFORE_ACTION_CHOSEN` (`:4143`), which emits CHOOSE_ACTION; `PlayerHandleChooseAction`
  (`src/battle_controller_player.c:2575`) installs `HandleChooseActionAfterDma3` (`:2565`), which installs `HandleInputChooseAction` as soon as the DMA3 manager is idle (it also sets `gBattle_BG0_Y`, so the menu is drawn from the next VBlank).
  The ROM's input gate opens when the function pointer is installed; the engine's `BAG_MESSAGE_RETURN_AT = 99` / `FORFEIT_CLOSING_RETURN_AT = 7` (`src/engine/battleCommandPresentation.ts:344`, `:359`) were taken from the lab's *screen*
  timeline (`tests/frf250aBagRunMenu.test.ts`: `33:bag-message` to `132:action-menu`), and the engine's reducer takes input on the tick after the phase changes. Read from the code and the sweep; a scanline probe was not run.
- *How a real player meets it:* only with a key edge on that exact frame (frame-perfect input after the "Items can't be used now." message or after NO / B on the forfeit question); the ROM takes the press, the engine takes it one frame later.
  Nothing else is affected (no draws, the cursor and the turn are the same).
- *Turn T >= 1 (not in the batch; 2 runs, `bag` at turn 1 on 2179201 and 2179202):* in the ROM the first one or two cursor presses on a freshly opened turn-1 menu are ignored (RIGHT at frames 0 / 2 left the cursor on FIGHT; LCG draws 6 / 2 in that
  window), the engine takes the first. The cause was not isolated; turn 0 is the compared case.

**Driver functions touched (additive; the old calls and outputs are unchanged when the options are unset):** `romRoundDriver.py` `Rom.task_data`, `drive_between` (the variant's per-frame step), `main` (`--goon-variant`, `--battle-action`), `run_engine`;
new `romGoonVariant.py`; `romDecisionDriver.py` `pick_funcs`, `load_decisions`, `RomDriver.__init__`, `classify` (`yesno` only with actions), `step` (the action branch and the forfeit end function), new `battle_action`, `action_press`, `close_press`,
`finish_action`; `soundEventProbe.py` `drive_lab` (`lcg_distance`, `rng` in the observation and `actions` in the output only with actions); `soundCensusRomReplay.ts` `play()` (the action decision, `turnCounter`), the round loop,
`lobbyCompare.kindOk` (accepts outcome 9 for a lost engine round), round-compare (`goonVariant`, `battleAction`); new `actionReplay.ts`, `goonVariantEngine.ts`, `battleActionEngine.ts`. Tier-1 tests: `tests/rpa9ActionReplay.test.ts`,
`tools/test_rom_decision_driver.py` (`BattleActionTest`).

**Not for the day job yet:** `rest-no` (engine gap) is not green, so no "For the day job" line for it; `wander`, `b`, `retire-no`, `record-yes` and `run-yes` (with `REPLAY_LOBBY=1`) are.

**bfx1 update (`docs/bfx1-bag-run-input-frame.md`):** the BAG / RUN-NO / RUN-B return frame is fixed in the engine (the tick that restores the menu takes a key: ROM 99 / 7), so `bag`, `run-no` and `run-b` now match 24 of 24 (Scene OFF) and 6 of 6 (Scene ON) at turn 0 and are green for the day job. At turn >= 1 the ROM loses the first 2 or 3 key frames of the menu (lag window, not an engine rule); `ROM_REPLAY_ACTION_FIRST_DELAY=k` (opt-in, default 0) holds the first key of a BAG / RUN visit k frames after the menu is seen on both sides, and with k = 2 / 3 seeds 2179201 / 2179202 match.

## The party menu from the action menu (rpa11, `REPLAY_BATTLE_ACTION=N:T:party-*`)

Five more actions of rpa9's `REPLAY_BATTLE_ACTION` (inventory rows B8 / B9 / B10), all starting with the cursor to POKEMON (2) and A, then the party menu's own presses; the normal decision follows. Every press goes in when RAM says its screen takes input, never at a fixed frame; the engine plays the same plan through its tick (`battleActionEngine.ts` `playPartyAction`, `observeParty`). Options unset: nothing changes (`bag` and the plain run of seed 2179200 re-compared with this code are byte-identical to the stored rpa9 `cmp.json`, `.integration/evidence/rpa11/identity/`).

- `party-b`: B on the list. `party-cancel`: DOWN to CANCEL (slot 7), A. `party-wander`: DOWN x3, UP x2, B. `party-sub-b`: DOWN to slot 1, A (its SWITCH / SUMMARY window), B out of the window, B. `party-summary`: DOWN to slot 1, A, DOWN to SUMMARY, A, RIGHT, RIGHT, DOWN (next Pokemon), B (back to the window), B, B. A on the window's row 0 would send the Pokemon out, so the plan goes DOWN first.
- The compare adds per press `after` = the screen and cursor at the next input-ready frame (`action:cursor`, `party:slot` with CANCEL 7, `sub:row`, `summary:page * 8 + mon`), next to the stage, key, cursor before, frame, frames to the next input and LCG draws of rpa9.
- Readiness by RAM (`romDecisionDriver.py` `party_screen`): the list and the window need `gMain.callback2 == CB2_UpdatePartyMenu`, `gPaletteFade.active` clear and their task live (`Task_HandleChooseMonInput` / `Task_HandleSelectionMenuInput`); the summary needs `Summary_Task_HandleInput` live, no fade, and a fade seen since `CB2_InitSummaryScreen`. A key the game's last `ReadKeys` still holds (`gMain.heldKeysRaw`) is not pressed again (`key_held`): a lag frame skips `ReadKeys`, so the release is never read and a press two frames later is no new edge (the ROM dropped the B of `party-sub-b` for this reason before the guard).
- Sweeps: `ROM_REPLAY_PARTY_OPEN_PROBE=n[@step]` sends one DOWN n frames after the press that ended plan step `step` (default -1: the A on POKEMON), whatever the screen shows; the record's `openProbe.accepted` says whether the next input-ready list / window had moved off row 0 (`drive.json` and the engine record; the compare rows show the cursor in `after`). `ROM_REPLAY_ACTION_PROBE=n` sends one RIGHT n frames after the last press (rpa9). `ROM_REPLAY_PARTY_TRACE=1` adds a per-frame `partyTrace` (fade, callback, task list, game key word) to the visit's record.

**Results (ROM, battle 0, seeds 2179600..2179611, evidence `.integration/evidence/rpa11/batch`; 60 runs).** 8 seeds Scene OFF turn 0 (2179600..07), 2 Scene ON turn 0 (2179608, 09), 2 Scene OFF turn 1 (2179610, 11).

| action | Scene OFF T0 (8) | Scene ON (2) | T1 (2) | rows that differ (of rows) | what differs |
|---|---|---|---|---|---|
| `party-b` | 0 match | 0 | 0 | 2 of 3 | (a), (b) |
| `party-cancel` | 0 | 0 | 0 | 5 of 6 | (a), (b), every later frame is 4 late |
| `party-wander` | 0 | 0 | 0 | 7 of 8 | same |
| `party-sub-b` | 0 | 0 | 0 | 5 of 6 | (a), (b), (d) |
| `party-summary` | 0 | 0 | 0 | 11 of 12 | (a), (b), (c), (d) |

All 60 drives completed (no stall, no engine error), LCG draws 0 on every press of every run except the first (ignored) press of seed 2179611 at turn 1, the battle RNG stays frozen, and in every run the later turn rows (`turns.matched == engineStates`), the battle count and each later battle's start RNG match as in a run without the action (`startDiffs` empty, 60 of 60). The rows before the differing one match (the DOWN to POKEMON: 2 frames, cursor and `after` equal) and so do the compared inputs inside the screens: the summary's first input after SUMMARY (63), the page change (10), the Pokemon change (24), the cursor of every press and every `after` tag. Rows differ in the frame (4 late after the open) and `toNextInput`. Turn 1: seed 2179610 reads as turn 0; on 2179611 the first DOWN is ignored by the ROM (draws 1) and a second goes in at frame 2 - the same "first one or two presses on a freshly opened turn-1 menu are ignored" as rpa9's `bag` at turn 1 (LCG draws 6 / 2 there; cause not isolated, a ROM-only first-input window, not party-specific).

**The differences (ROM evidence, press-phase sweep, C cause; no `src/` fix).**
- *(a) The party menu opens for input 4 frames later in the ROM (A on POKEMON to the first accepted press: ROM 67, engine 63).* Sweep (`open/n62..n67`, seed 2179600, one DOWN n frames after the A): the ROM ignores n = 62, 64, 66 (the list stays on slot 0) and takes 67; the engine ignores 62 and takes 64, 66, 67. C cause: the list's task runs `Task_HandleChooseMonInput` only under `!gPaletteFade.active` (`party_menu.c:1261`, `:2740`); `BeginNormalPaletteFade` (`palette.c:156-200`) runs 22 updates for the fade-in and `IsSoftwarePaletteFadeFinishing` (`palette.c:807-828`) keeps `active` set about 5 more passes. The engine's `PARTY_SELECT_OPEN_TOTAL_FRAMES` (62) was taken from the screen's timeline, not from this gate. Reach: a player who presses a key 62..66 frames after the A on POKEMON (the window is 4 frames, so mashing A / DOWN into the opening list) moves the engine's cursor and the ROM ignores it.
- *(b) B / A back to the action menu: ROM 78, engine 79* (every action, every seed): the same one-frame family as rpa9's BAG and RUN return (`HandleChooseActionAfterDma3`, `battle_controller_player.c:2565`); bfx1 works on the engine's input frame there. Reach: a key edge on that exact frame.
- *(c) B on the summary screen to the window's first input: ROM 69, engine 54* (15 frames). Sweep (`exit/n56, n62, n68, n69`, one DOWN n frames after the B of `party-summary`, seed 2179600): the ROM ignores 56, 62 and 68 and takes 69; the engine takes 56 and later. Cause: closing the summary fades out and `CB2_ReturnToPartyMenuFromSummaryScreen` rebuilds the list through `InitPartyMenu` (`party_menu.c:2790-2795`) and fades in again under the same `gPaletteFade.active` gate as (a); the engine's exit transition is shorter. The 15 frames were not itemised phase by phase. Reach: any key within 0.25 s of leaving the summary (the common case after a quick B, B) moves the engine's window cursor or acts; the ROM ignores it.
- *(d) After the A on a Pokemon, and after B out of its window, the next input is 3 frames in the ROM, 2 in the engine* (`party-sub-b`, `party-summary`): CPU lag-frame class. Proof (`lag/`, `ROM_REPLAY_PARTY_TRACE=1`, seed 2179600): A at frame 71 is read at 72 (`gMain` key word 0x10001); the word is unchanged at 73 and 74, so `ReadKeys` did not run on frame 73 (a lag frame; what ran long that frame was not itemised); the next press reads at 75. The engine has no lag frames. Not reachable by a person: it needs a press, release and press within three frames.

**pty1 update (`docs/pty1-party-menu-input.md`):** (a), (b) and (c) are fixed in the engine and the 60-run batch re-run matches every row except (d) (CPU lag-frame class, not human-reachable) and the known turn-1 ignored first press. For the day job: `party-b`, `party-cancel` and `party-wander` (green). `party-sub-b` / `party-summary`: see "pty1d" below (the (d) class; dmx1 had them DIFFER 5 / 5 before it).

**pty1d (2026-12-20): the (d) rows are the known class `rom-cpu-lag-frame-party-window` (tools only, no `src/` change).**

*Why the ROM's extra frame is a lag frame (`.integration/evidence/rpa11/lag/`, `partyTrace`, seed 2179600, `party-sub-b`).* The visit's per-frame rows (frame from the first action-menu frame; the game key word `gMain` is the 13th field): A on slot 1 is pressed at 71 and read at 72 (word 0x10001); the driver releases it at 73 and the word is still 0x10001 (a `ReadKeys` that ran would have cleared it); the SWITCH / SUMMARY window's task first shows in the task list at the 74 row (the list's task is the only one at 73); B is pressed at 74 and read at 75 (0x20002, a fresh edge). So the pass that took the A (the selection window's creation and text, which runs in that pass) did not finish inside one frame: `ReadKeys`, which runs once at the top of an `AgbMain` pass (`main.c:133`, as the AI-pass block above), did not run on the next frame and the release was never read. The same shape closes the window (B at 74, next input at 77, the list's redraw). That is why the next accepted input is 3 frames, not the engine's 2: a press / release / press inside three frames is no new edge on the ROM. What exactly ran long is **not itemised** (the party trace has no pc; the `PARTY_TRACE` rows give the key word, task list and cursor only), so the cause is the pass's CPU time, as every `rom-cpu-lag-frame-*` class here. It is deterministic in the stored runs (the 3 is on every run; see the table below), not a jitter, and nothing it moves is state: draws, cursors, `after` and the summary's inputs are equal.

*The class (`tools/integration/actionReplay.ts` `partyWindowLagRows`, `PARTY_WINDOW_LAG_CLASS`, its own function; `battleActionCompare` adds `matchExceptKnown` per action and for the visit; `soundCensusRomReplay.ts` `screensMatchWith` reads it only on the `matchExceptKnown` path).* Accepted for a `party-sub-b` / `party-summary` visit when, row by row: (1) the **window-open row** (`party` A with `after` `sub:*`) and the **window-close row** (`sub` B with `after` `party:*`) have `toNextInput` ROM 3 against engine 2, or equal; (2) every row's `frame` is the engine's plus the number of lag rows before it (+1 after the first, +2 after the second); (3) everything else is equal: stage, key, cursor, `draws`, `after`, every other row's `toNextInput` (the summary's 63, 10, 10, 24, 69, and the 78 back to the action menu), the row count, the visit's end; (4) at least one lag row (a visit with none is a plain `match` and carries no class). `knownDifference` shows as `known: "rom-cpu-lag-frame-party-window"` on the action row; the action's `match` stays false, `matchExceptKnown` true, the battle's and the round's `match` stay false and `matchExceptKnown` is true. Rejected (Tier 1, `tests/pty1dPartyWindowLagClass.test.ts`): 4 against 2, 3 against anything but 2, a ROM faster than the engine, a +1 on any other row, a frame shift that is not the lag count, a cursor / key / stage / `draws` / `after` change, a different row count or end, and every other action (`party-b`, `party-cancel`, `party-wander`, move-b, ...).

*Proof (offline re-score with the new tools of the stored drives, then fresh rounds; evidence `.integration/evidence/pty1d/`: `rescore.sh`, `rescore/`, `tally.py`, `residual.py`, `batch/`, `job.sh`, `jobs.txt`, `vt.log`, `typecheck.log`).* Re-scoring is `round-compare` on each stored `drive.json` + `engine.json` (the stored engine side is not re-driven): 139 stored `party-*` rounds re-scored (dmx1 11, pty1 60, rpa11 60, the 8 fresh ones; the 3 `pty1/merge` files have no `.d/engine.json` and are not re-scorable this way). Only the `matchExceptKnown` of the (d)-only rounds moves, False to True; no row, `match` or other flag changes. Battle-0 action verdicts after the re-score (turn 0 unless marked):

| stored drives | party-b / cancel / wander | party-sub-b | party-summary |
|---|---|---|---|
| dmx1 batch (5 rounds + 6 controls) | 6 of 6 MATCH, unchanged | 2 of 2 matchExceptKnown | 3 of 3 matchExceptKnown |
| pty1 batch, turn 0 (10 seeds per action, the fixed engine) | 27 of 30 MATCH, unchanged; 3 DIFFER (seed 2179609 Scene ON, the A on POKEMON 66 against 67) | 9 of 10 matchExceptKnown; 1 DIFFER (2179609, the same 66 against 67) | 5 of 10 matchExceptKnown; 5 DIFFER (below) |
| pty1 batch, turn 1 (2 seeds per action) | 3 of 6 MATCH; 3 DIFFER (2179611: the turn's ignored first press, unchanged) | 1 matchExceptKnown; 1 DIFFER (2179611) | 2 DIFFER (2179610: page row 11 against 10; 2179611) |
| rpa11 batch (60 runs, **before** pty1's engine fix) | DIFFER 36 of 36, unchanged | DIFFER 12 of 12 | DIFFER 12 of 12 (their engine side still has (a), (b), (c); superseded by the pty1 batch, the same seeds) |

On every turn-0 `party-sub-b` / `party-summary` round of the dmx1, pty1 and fresh batches the two window rows read ROM 3 against engine 2 (33 of 33 rounds, 66 rows), so the (d) lag frame is a constant of those two passes, not jitter. `tests/pty1dPartyWindowLagClass.test.ts` (10 tests) pins the class; `tests/rpa11PartyActions.test.ts`, `tests/rpa12bMoveOpenLagClass.test.ts`, `rpa12MenuTextActions`, `rpa9ActionReplay`, `pty1PartyMenuInput`, `dmx1GoonVariantLaterBattle`, `oracleTooling` pass (8 files, 75 tests), `python3 tools/test_rom_decision_driver.py` 64 OK (untouched), `npm run typecheck` 0.

*Fresh rounds (seeds 2179960..2179967, battle 0 turn 0, census / never, ROM at the pty1d tree).* 8 of 8 rc 0, no `romError` / `roundError`. `party-sub-b` 4 of 4 `matchExceptKnown` (2179960..62 Scene OFF, 2179963 Scene ON), the action row `known: rom-cpu-lag-frame-party-window`, the visit's rows 0..2 equal. `party-summary` **2 of 4**: 2179964 (OFF) and 2179967 (ON) `matchExceptKnown`; 2179965 and 2179966 (OFF) DIFFER on a second, separate row that is not (d): **B out of the SUMMARY screen to the window's first input is ROM 68, engine 69** (row 9; the (d) rows on these two rounds are the usual 3 against 2 and every other field is equal). The class correctly refuses it (the brief: nothing but the (d) shape).

**A second ROM one-frame jitter family on `party-summary`, not accepted, not classed here (finding).** `residual.py` over every DIFFER round lists only these deviations beside (d): the summary exit 68 against 69 (pty1 batch turn 0 seeds 2179601, 603, 609; fresh 2179965, 966: 5 rounds), a summary page row 11 against 10 (2179605 turn 0, 2179610 turn 1) or 23 against 24 (2179607 turn 0), and the A on POKEMON 66 against 67 on 2179609 Scene ON (all five actions of that seed). Of the 17 turn-0 `party-summary` rounds after pty1 (dmx1 3, pty1 10, fresh 4) 10 are `matchExceptKnown` and 7 DIFFER; of the 16 `party-sub-b` ones (dmx1 2, pty1 10, fresh 4) 15 are, the one miss is 2179609's 66 against 67. The summary exit gate is the one pty1's sweep measured (`exit/n68` ignored, `n69` taken): a ROM reading of 68 for the input-ready frame is the RAM-readiness stamp one frame before the sweep's accepted key, so it needs its own press-phase proof before a class (a sweep of one DOWN at 68 / 69 / 70 frames after the B on a 68 run) and is **not** covered by the (d) proof; open item for the supervisor.

**For the day job: neither `party-sub-b` nor `party-summary` is named** (the rule was "only if all green": `party-summary` is 10 of 17 and `party-sub-b` 15 of 16 over turn-0 rounds, each miss is the unclassed jitter above, not an engine or tool fault). The class itself is in: a round whose only difference is (d) reads `matchExceptKnown`. `party-b`, `party-cancel`, `party-wander` stay as named above.

**pty1e (2026-12-21): the second jitter family is the class `rom-cpu-phase-party-gate` (tools only, no `src/` change).** `tools/integration/actionReplay.ts` `partyGatePhaseRows`, `PARTY_GATE_PHASE_CLASS`, its own function and table (`PARTY_GATE_PHASE_ROWS`) beside pty1d's; `battleActionCompare` tries pty1d's class first, then this one. Evidence `.integration/evidence/pty1e/` (`sweep.sh`, `trace.sh`, `delay.sh`, `aprobe.sh`, `rescore.sh`, `tally.py`, `tally.txt` / `tally2.txt`, `exit-by-seed.txt`, `rescore/`, `batch/`, `sweep/`, `trace/`, `delay/`, `aprobe/`).

*Press-phase sweeps on the ROM (`ROM_REPLAY_PARTY_OPEN_PROBE=n[@step]`, `ROM_REPLAY_ACTION_PROBE=n`; one ROM job at a time; each shape on two seeds that show it and one that does not).* The ROM's first accepted press is a constant per seed, one frame off the engine's constant on these seeds:

| shape (row) | seeds with it: ROM gate | control: ROM gate | engine |
|---|---|---|---|
| menu A -> list open (row 1; Scene ON) | 2179609: 66 | 2179608: 67 | 67 |
| summary second RIGHT (row 7) | 2179605, 2179610 (turn 1): 11 | 2179600: 10 | 10 |
| B out of the summary -> the window (row 9) | 2179965, 2179966: 68 | 2179964: 69 | 69 |
| list B -> action menu (row 11) | 2179988: 77 (n 75, 76 ignored; 77, 78 taken) | 2179600: 78 (76, 77 ignored) | 78 |

*C.* The sweep says the gate is the same on every press of the seed (`FIRST_DELAY` 1..8 does not move it), so it is not absolute-frame dependent. The party trace (`ROM_REPLAY_PARTY_TRACE=178:262`, 2179965 against 2179964) shows the 69 seeds run one extra lag pass at frame 227 of the visit, while the list is rebuilt (`CB2_ReturnToPartyMenuFromSummaryScreen` -> `InitPartyMenu`, the fade start, `src/party_menu.c:2790-2795`); on the 68 seeds the main-loop pass that does the work finishes inside the frame. A pass that overruns VBlank loses a `WaitForVBlank`, so `gPaletteFade.active` clears one frame earlier or later relative to the key reads. It depends on the party's content (the seed), draws no LCG number and shows nothing the engine could see. **Decision: a ROM CPU-phase class, no engine rule** (an engine constant would fix one seed group and break the other).

*The class.* For a party action, row by row: each of the four shapes at most once; a shape's `toNextInput` is the ROM value (66, 11, 68, 77) where the engine has the constant (67, 10, 69, 78) and nothing else on the row differs; the pty1d lag rows (3 against 2) may sit beside, only for `party-sub-b` / `party-summary`; every row's `frame` is the engine's plus the lag count plus the sum of (ROM - engine) of the gate rows before it; stage, key, cursor, `draws`, `after`, the row count and the end are equal; at least one gate row (else a plain `match`). Shown as `known: "rom-cpu-phase-party-gate"` on the action row; `match` stays false, `matchExceptKnown` is true. Rejected (Tier 1, `tests/pty1ePartyGatePhaseClass.test.ts`, 10 tests): a +2 (or any value but the ROM's proven one), the same shape on a different row (page 17 -> 18, wrong key / stage), a cursor change, a wrong frame shift, a second use of a gate, other actions.

*Re-score of the 139 stored rounds* (offline `round-compare` of each `drive.json` + `engine.json`, 139 of 139 rc 0, pty1d's tool list; the row-11 shape added after the first pass moved none of them):

| tree | rounds | before pty1e (pty1d tools) | after |
|---|---|---|---|
| dmx1 batch | 11 | 6 MATCH, 5 known | same |
| pty1 batch (turn 0 and 1) | 60 | 11 DIFFER (-> known) among 26 known / 36 MATCH overall | 11 DIFFER -> `matchExceptKnown`; 26 known stay; 36 MATCH stay |
| rpa11 batch | 60 | 60 DIFFER (pre-pty1 engine) | 60 DIFFER (the pre-fix engine rows differ on the whole visit; not a class matter) |
| pty1d batch | 8 | 8 known | 8 known |

Over the whole set: **11 DIFFER -> `matchExceptKnown`, 26 known -> known, 36 MATCH -> MATCH, 66 DIFFER -> DIFFER** (60 pre-fix rpa11 rows, the turn-1 first-press case and 2179607). `tally.txt` / `tally2.txt` have the per-action counts.

*Fresh rounds (seeds 2179980+, battle 0 turn 0 unless on, census / never).* The 4 required `party-summary` rounds 2179980..83 (83 Scene ON): **4 of 4 `matchExceptKnown`** (2179980 by the new class, the others by pty1d's). Extra `party-sub-b` 2179984..87: 4 of 4. Extra `party-summary` 2179988..91: 3 of 4: 2179989 is the new class; **2179988 DIFFERs** on the summary DOWN (row 8, ROM 23 against 24; the same shape as 2179607) and on row 11, which the class now covers once the row-8 deviation is out of the way. Rows 68 on 2179988 and 77 are covered; row 8 is not.

**Not classed, not proven (finding):** the summary DOWN row (row 8) 23 against 24 (2179607 turn 0, fresh 2179988). It cannot be swept with `ROM_REPLAY_ACTION_PROBE` (a DOWN-only probe is a no-op on the last mon); a probe-key option in both the driver and the engine would be needed. No class for it: the brief accepts only proven shapes.

**For the day job after pty1e: `party-sub-b`** (turn-0: 8 of 8 fresh rounds and every stored turn-0 round `matchExceptKnown` or `MATCH` after the re-score). `party-summary` is **still not named**: the 4 required fresh rounds are green but a 1-in-4 counter-example (2179988, row 8) turned up in the extra rounds; read a `party-summary` round whose only open row is the summary DOWN 23 against 24 as that residual, anything else as a finding. `party-b`, `party-cancel`, `party-wander` stay as named above. Turn-1 rounds keep the known ignored first press.

**Not for the day job yet (before pty1):** none of the five was green: (a), (b) and (c) were engine input-frame constants. The differences are proven; the supervisor briefs the engine fix (`PARTY_SELECT_OPEN_TOTAL_FRAMES` against the fade gate, the summary exit, and bfx1's return frame). The ROM side, the plans, the tags and the compare rows are what a fix is judged against: re-run the batch (`batch/job.sh`, `jobs.txt`) and read `MATCH` for all 12 runs per action; `party-*` rows with only the lag-frame class (d) would then be accepted with the `lag/` proof.

**Driver functions touched (additive; unset options leave the old calls and outputs unchanged):** `romDecisionDriver.py` `PARTY_ACTIONS` / `PARTY_PLANS`, `party_funcs`, `menu_static`, `resolve_funcs`, `key_held`, `party_screen`, `party_action`, `battle_action` (dispatch), `finish_action` (`openProbe`, `partyTrace`), `RomDriver.__init__` (`has_party`); `soundEventProbe.py` `drive_lab` (the observation's party / summary facts only with party actions); `actionReplay.ts` (`PARTY_*`, `ActionPress.after`, `ActionRecord.openProbe`); `battleActionEngine.ts` (`observeParty`, `playPartyAction`); `soundCensusRomReplay.ts` (the `party` reader, `ROM_REPLAY_PARTY_OPEN_PROBE`). Tier-1 tests: `tests/rpa11PartyActions.test.ts` (parsing, the Python / TS plan pin, compare rows, `observeParty`, a scripted `party-b`), `tools/test_rom_decision_driver.py` (`PartyActionTest`).

## Menu wandering, B out of the move menu, held A and stray keys in the turn's text (rpa12, `REPLAY_BATTLE_ACTION=N:T:menu-* | move-b | text-*`)

Five more actions of the same option (inventory rows B1, B2, B5, B11, B12). Every press goes in when RAM says its screen takes input (never a fixed frame), and the engine plays the same plan (`battleActionEngine.ts` `playMenuVisit`, `playMoveB`, `playTextTurn`; plans in `actionReplay.ts`, pinned against `romDecisionDriver.py` by `tests/rpa12MenuTextActions.test.ts`).

- `menu-wander` (B1): the action menu's cursor goes RIGHT, DOWN, LEFT, UP, UP, LEFT, DOWN, DOWN, RIGHT, UP, one key per input-ready frame and only after the previous key's release was read (`gMain` held word); an edge key moves nothing. `menu-b-start` (B2): B, START, B, START (no-ops in singles). Rows: stage `menu`, `after` = `action:cursor` at the next input-ready frame.
- `move-b` (B5): cursor to FIGHT, A, B at the move menu's first input, then the turn's own FIGHT and move. Rows: `menu` (A), `move` (B); the fight menu closing on the B takes the menu's key on the same tick (the `fight-closing` restoring tick of `observeAction`, as `bag-message` / `forfeit-closing`).
- `text-hold-a` (B11): A held from the move's A through every message of the turn to the next action menu. A held key makes no new edge (the engine derives fresh keys, `turnStep`), so a turn waiting for an edge is released one frame after 120 frames without a page (`stalls`). `text-stray` (B12): SELECT, LEFT, B two frames apart from the turn's first message, the usual A pulse in between. Besides the press rows the record has `pages` (frame, from the move's A, each message starts printing: the ROM's text printer 0 `active` rising edge or `currentChar` moving back, minus the last start before the menu, which is the next menu's own "What will X do?"; the engine's message command entry), `menuReady` (the frame the next action menu is installed) and `stalls`. `ROM_REPLAY_TEXT_TRACE=1` adds per-frame rows (and, for a sweep, the ROM's pc and return addresses).
- Sweep: `ROM_REPLAY_ACTION_PROBE=n` (text actions: one RIGHT n frames after the move's A; accepted = the cursor moved, read 3 frames later: the ROM reads a key set at frame n one frame later and the cursor shows 2 frames after that); `ROM_REPLAY_PROBE_HOLD=1` holds RIGHT from the probe frame on (the first frame the cursor moves).

**ROM, 2026-12-20** (`.integration/evidence/rpa12/batch/`, seeds `2179800..2179811`, Battle Scene off unless noted, battle 0):

| Action | Scene off, turn 0 (8 seeds) | Scene on, turn 0 (2) | turn 1 / turn 2 |
| --- | --- | --- | --- |
| `menu-wander` | MATCH 8/8 | MATCH 2/2 | turn 1 MATCH; turn 2 DIFFERS (the first RIGHT was lost on the ROM) |
| `menu-b-start` | MATCH 8/8 | MATCH 2/2 | turn 1 MATCH; turn 2 DIFFERS (one ROM draw during the first B) |
| `move-b` | MATCH 6/8 (seeds 2179800, 801, 804..807) | DIFFERS 2/2 | DIFFERS 2/2 (turn 2: the ROM drive stopped, no progress 600 frames) |
| `text-hold-a` | DIFFERS 3/3 run | not driven (neither side finishes the turn) | turn 1 DIFFERS (3 pages each, menuReady 455 / 455, the +1 below) |
| `text-stray` | DIFFERS 3/3 run (+ seed 2179800) | not driven | turn 1 DIFFERS (as hold-a) |

**A ROM difference, proved (not fixed, no `src/` change): the action menu of a turn after the first does not take keys for the length of the opponent's AI scoring pass.** Press-phase sweep, seed 2179800, text-stray, turn 0 (the menu after the first turn): a RIGHT n frames after the move's A is **not** taken for n = 690..701 and taken for n >= 702 (`sz*/`, `sw*`, `sx*`, `sy*`); the engine takes it from n = 691. The ROM's menu state (`HandleInputChooseAction` installed) is seen at 694 in both: `menuReady` is that state, not the first input. With RIGHT held from 694 (`ROM_REPLAY_PROBE_HOLD=1`, `sh690*/`) `gMain` held keys stay 0 until the cursor moves at 703, and the per-frame pc names the work: `__umodsi3`, `GetSubstruct`, `TypeCalc` under `Cmd_if_can_faint` <- `BattleAI_DoAIProcessing` <- `ChooseMoveOrAction_Singles` <- `BattleAI_ChooseMoveOrAction` (`battle_ai_script_commands.c:382`, `Cmd_if_can_faint` 1743, `AI_CalcDmg` 1757) <- `OpponentHandleChooseMove` (`battle_controller_opponent.c:1551`, the call at 1567) <- `OpponentBufferRunCommand` <- `BattleMainCB1` <- `AgbMain`. One `AgbMain` pass runs that and the player's controller; `ReadKeys` (`main.c:133`) comes once at the top of the pass, so no key is read until it ends (`WaitForVBlank` at 702). A key tapped inside the pass and released before it ends is never read. The AI scoring also draws `Random()`: the ROM's first press at the turn-2 menus (`Bmwt2`, `Bmbt2`) shows 1 draw the engine does not have.
How a player meets it: any tap on the menu that comes up after a turn (a tap is 3..6 frames) in the first ~8 frames of the menu is dropped on the ROM and taken on the engine (cursor moves, or an A that selects). The pass length is the AI's cost for that board (8 frames on seed 2179800, shorter on others: menuReady 449 / 448 on 2179801, 601 / 599 on 2179802), and the first menu of a battle is not blocked (menu-wander's turn-0 rows match at once). Why turn 0 is not blocked: not found. The engine's menu takes input from `menuReady` on and draws the AI's `Random()` at commit.
**rpa12b (2026-12-20): both open items are explained, neither is an engine fault, no `src/` change** (evidence `.integration/evidence/rpa12b/`).

- **Text pages: the +1 was a definition offset in the ROM rows, fixed in the tool.** The ROM row stamped a page when text printer 0 went `active` in RAM (`text.c` `AddTextPrinter`, from callback1 in the main loop pass). The glyph tiles only reach VRAM in the next VBlank (`RunTextPrinters` -> `CopyWindowToVram` -> `LoadBgTiles` -> `RequestDma3Copy`, drained by `ProcessDma3Requests`, `src/dma3_manager.c:42`, from `VBlankIntr`, `src/main.c:358`), so the screen shows the first glyph one frame after the RAM edge. The engine's text pictures are ROM-calibrated (`rpa12/base` screens match), and its page is the frame the first glyph is drawn. Proof, `th2` (`ROM_REPLAY_TEXT_TRACE=1`, seed 2179800, turn 0, per-frame `dma` = pending DMA3 requests, `vramSum` = sum of the B_WIN_MSG tile block): rel 13 printer active, `dma` 3, `vramSum` unchanged; rel 14 `dma` 1, `vramSum` changes (the first glyph); the engine's page is 14. `romDecisionDriver.py` now stamps `TEXT_PAGE_SCREEN_LAG = 1` after the edge (pages, the stray-key spacing and the 120-frame stall all follow the screen frame; 3 Python tests). The ROM pages now equal the engine's. Re-run on the fixed tool (`f1h`, `f1s`, seed 2179800, Scene off, turn 0): `text-hold-a` pages ROM = engine = 14 / 280 / 379 / 577 and stalls 135 / 256 / 500 (were 134 / 255 / 499 against the engine's +1); `text-stray` rows `SELECT` 14, `LEFT` 16, `B` 18 on both sides. What still differs is `menuReady` (ROM 694, engine 691: the AI pass's input block, aic1's) and the row `draws` (window definition, below), so `match` stays false on these rows for those two named reasons only.
- **Text `draws` over the turn are a window artifact, no draw moved.** The engine takes all of a turn's draws at commit (its trace rng is constant from frame 1), the ROM spreads them over the turn's frames, and the two row windows start and end at different points (the engine's starts at the action menu's rng, the ROM's A-press rng is 3 draws later; the ROM's window also ends 2 draws later, the AI pass's two draws, aic1's). Over the same absolute frame the rng STATE is identical (seed 2179800: ROM after its 8 spread draws = the engine's constant 2291560742). Not changed in the tool; read `draws` on the text rows as window-defined, and compare the rng at the next menu instead.
- **`move-b`: ROM-side CPU-lag class `rom-cpu-lag-frame-move-open`, engine unchanged (6).** `HandleInputChooseAction` (A on FIGHT) -> `PlayerHandleChooseMove` -> `InitMoveSelectionsVarsAndStrings` renders the move names and queues 26 window copies through DMA3; `HandleChooseMoveAfterDma3` (`battle_main.c`) waits on `IsDma3ManagerBusyWithBgCopy()` (`src/bg.c:440`) before installing `HandleInputChooseMove`. `ProcessDma3Requests` stops at 40 KiB or `VCOUNT > 224`, and the A pass itself spans 2+ VBlanks, so the handler-install pass lands one frame earlier or later depending on the run's CPU cost (move-name text length correlates, nothing the engine models). The probe sweep (`ROM_REPLAY_ACTION_PROBE=5`, a key n frames after the A) proves it is real input acceptance, not a display artefact: on 2179802 (5-run) n=5 is accepted, on 2179800 (6-run) n=5 is refused. The engine's 6 is one half of a 50/50 split, not a constant offset, and no draw changes. `actionReplay.ts` marks the 5-vs-6 `move` row `rom-cpu-lag-frame-move-open` (known class, `tests/rpa12bMoveOpenLagClass.test.ts`); a 5 or 6 passes, anything else still DIFFERS.

**rpa12c (2026-12-21): the two leftovers of the text rows are a compare class now, and one ROM-tool bug is fixed; no `src/` change** (evidence `.integration/evidence/rpa12c/`, `rescore-stored.jsonl`, `rescore-fixed.jsonl`, `job.sh`).

- **Class (tools only, `actionReplay.ts` `textActionKnownRows`, `tests/rpa12cTextAiPassBlock.test.ts`, 9 tests).** `match` stays exact; the class feeds `matchExceptKnown` only. It accepts a `text-hold-a` / `text-stray` record when action, end (`return` both sides), `pages`, `stalls`, press count and every row's stage / key / cursor / frame / `after` are equal, `toNextInput` is equal on every row but the last, and the last row's ROM value is the engine's plus B, with ROM `menuReady` = engine `menuReady` + B. B is the AI scoring pass's input block (aic1, `rom-ai-pass-input-block`). The drive does not record the measured B (`ROM_AI_PASS_OUT` is a separate tracer file the compare does not read), so B is bounded: 0..16, and above 0 only when the battle's challengeNum is >= 2 (aic1: B = 0 on every challengeNum 0 / 1 turn; an unknown challengeNum allows 0 only; `battleActionCompare` gets the engine's `challengeNum`). A negative B, a page shift, another stall list, a different row and a stuck end are rejected. `knownDifference` is `rom-ai-pass-input-block` (B > 0) or `text-row-draws-window` (B = 0), and `knownText: {aiPassBlock, draws: "window"}` names both.
- **`draws` of the text rows are left out of this class's compare, not compared by rng state.** The drive records the draw COUNT between a row's press and its next input, not the rng state at the window's end, so the state compare is not possible without a driver change; the rows' windows are defined differently on the two sides (rpa12b), the counts read ROM 14 / 13 / 10 / 9 against engine 15 / 0 / 17 / 9 on the same seeds. Tier-1 test: a draws-only difference at B = 0 is accepted and named, any other row field still rejects.
- **ROM-tool bug, fixed (`romDecisionDriver.py` `TEXT_MENU_PROMPT_WINDOW = 24`, 1 Python test).** The visit's page list dropped its last printer start unconditionally as the next menu's own "What will X do?". On seed 2179800 that edge is 7 frames before the menu is ready (the drop is right); on seed 2179990 the printer's last start is a real turn message 104 frames before it and no prompt edge was seen, so a real page was dropped (ROM 3 pages, engine 4). The drop now happens only when the last start is within 24 frames of `menuReady`.
- **Re-score of the stored drives (`tools/integration/rpa12cRescore.ts`, offline, 16 text records).** 2 of 16 are `matchExceptKnown` (rpa12b `f1h`, `f1s`: seed 2179800, B = 3, challengeNum 6). The other 14 stay DIFFERS for the reason they always had: the rpa12 batch ran before rpa12b's page-stamp fix (pages +1), `th0..th2` / `ts0` are trace runs of the same age, and the batch's own menuReady deltas are +1 at challengeNum 0 (2179801), -1 at challengeNum 2 (2179802) and +2 at challengeNum 3 (2179803): the first two are outside the class (B must be >= 0, and 0 at challengeNum 0).
- **Six fresh rounds, Scene off, battle 0 (seeds 2179990..2179995; 2 `text-hold-a`, 2 `text-stray` at turn 0, one of each at turn 1).** First pass on the tool before the page-drop fix: 1 of 6 `matchExceptKnown`. After the fix (same seeds, `f1..f6`): **2 of 6**.

| seed (challengeNum) | action, turn | result |
| --- | --- | --- |
| 2179990 (3) | `text-hold-a` 0 | `matchExceptKnown`, B = 1 (415 / 414) |
| 2179991 (5) | `text-hold-a` 0 | `matchExceptKnown`, B = 2 (667 / 665) |
| 2179992 (6) | `text-stray` 0 | DIFFERS: the engine's turn never returns the menu (`engineError`, phase undefined), the ROM drive stopped at a party menu (`romStop: party menu without a switch decision`), no ROM record |
| 2179993 (1) | `text-stray` 0 | DIFFERS: pages and stalls equal, `menuReady` 410 / 408 at challengeNum 1: a +2 where aic1 measured B = 0 on every challengeNum < 2 turn, so the class refuses it (open: the lag is not the AI's) |
| 2179994 (2) | `text-hold-a` 1 | DIFFERS: ROM 5 pages, engine 6 (engine's extra page at 443; `menuReady` 585 both). Trace `f5t`: the ROM's text buffer pointer resets at rel 441..442 with no printer-active edge, so the engine's message command at 443 has no printed text on the ROM (open: a message entry with nothing on screen, or an engine-only message) |
| 2179995 (4) | `text-stray` 1 | DIFFERS: pages equal, `menuReady` ROM 860, engine 863 (the engine 3 later, a negative B, outside the class) |

Not all 6 are green, so no "For the day job" line for the text actions. Both text actions are now usable for turn 0 on a challengeNum >= 2 seed whose turn returns its menu on both sides (2 of 4 turn-0 rounds here; the others are the three open items above).

Not covered: a Scene on text turn (the engine's turn never returns the action menu inside the frame cap, the ROM record is empty), `move-b` at turn 2, the sweep on any seed but 2179800, the stalls of `text-hold-a` (3 fired on seed 2179800, ROM 134 / 255 / 499 against the engine's +1: they are the 120-frame no-page heuristic firing on plain long waits, a hint and not a finding).

No "For the day job" line for the two text actions or `move-b` (not green). **For the day job: `REPLAY_BATTLE_ACTION=0:0:menu-wander`, `0:0:menu-b-start`** (turn 0, any seed, either scene; MATCH 10/10 in each): `matchExceptKnown` true and the battle's `battleAction.actions[0].match` true; from turn 2 on read a lost first key (`after` unchanged on the ROM) as the AI pass above, not as a menu bug.

**txp1 / txp2 (2026-12-21): the engine's "extra page" at 443 on seed 2179994 was the ROM tool missing an empty-string print; fixed in `romDecisionDriver.py` `text_step` (tools only, no `src/` change; evidence `.integration/evidence/txp1/`, `txp2/`).**

- **txp1 (audit).** The ROM prints `STRINGID_EMPTYSTRING3` (Earthquake / Magnitude after the effectiveness message, every multi-hit hit, Triple Kick, the charge turn of two-turn moves, Focus Punch's pre-pass) and blanks the message box. An empty string starts and finishes between two frame samples, so the printer is never `active` at a sample; the only trace is `currentChar` going back to the buffer start (f5t rel 442). The old stamp required `active` for the pointer clause too, so it never counted that reset. Neither side was wrong.
- **txp2 (rule).** `started = (active and not wasActive) or (prev is not None and ptr < prev)`: a pointer reset counts whether or not the printer is active; an unchanged pointer does not, and a rising pointer (the turn-end prompt) does not. Python test `test_an_inactive_pointer_reset_is_a_page_and_an_unchanged_pointer_is_not` (fails without the rule). The existing page test's fixture left the pointer at 0 after the text ended, which the new rule reads as a reset; it now keeps the end-of-text pointer, as the ROM does. rpa12c's last-page drop (within `TEXT_MENU_PROMPT_WINDOW` = 24 frames of `menuReady`) is unchanged and still pinned by its test; on the fresh round below the last start is 6 frames before `menuReady` (dropped, right) and on f5t 128 (kept).
- **Two empty prints in a row (txp3, 2026-12-21; evidence `.integration/evidence/txp3/`, `restamp.py`, `restamp.txt`; tools only, no `src/` change).** The open case is real and now fixed. Seed 2179610 `0:0:text-hold-a` (Scene off, challengeNum 1, Spike Cannon, 4 hits, one `STRINGID_EMPTYSTRING3` per hit): the old rule stamped ROM pages [11, 142, 471, 565, 737, 864] against the engine's [11, 142, 247, 352, 456, 471, 565, 737, 864]: only the first empty print resets the pointer, the other three leave it at the start address. The trace has one clean second edge: on the empty print's sample the printer is inactive, `dma` (pending DMA3 requests) is 2 (an ordinary print start reads 3) and `currentChar` equals the page's start pointer (33697325); the next sample's `vramSum` is the blank box. `func` does not separate the cases (`CompleteOnInactiveTextPrinter` is live on ordinary waits; it was not live at 246 / 351 / 455). Other `dma` = 2 samples are not prints and are excluded by the pointer: f5t 81, r1t 82, g1 623 (mid-text, pointer past the start) and the turn-end prompt's (r1t 408 / 413, g1 792 / 797, t9 340 / 345, pointer in the prompt buffer, and within the menu-prompt window anyway). Rule in `text_step`: `again = not edge and not active and dma == 2 and ptr == prev and ptr == base` where `base` is the pointer at the last reset or active edge. Re-stamp of every stored trace (th2, f5t, r1t, t9, g1, and the txp2 f5t / 2179990 cases): pages and stalls unchanged; only the two fresh multi-hit traces change. 2179610 now reads ROM = engine = [11, 142, 247, 352, 456, 471, 565, 737, 864], stalls [132, 686, 858] on both (the old rule's extra stalls 263 and 384 were the missed prints). Second round, 2179930 `0:0:text-hold-a` (challengeNum 0, Comet Punch, 3 hits): old rule [11, 138, 219, 441, 538], stalls [132, 340, 659]; new ROM = engine = [11, 138, 219, 323, 426, 441, 538], stalls [132, 659], `menuReady` 682 / 682, `match` true. 2179610 stays DIFFERS for a different reason: `menuReady` ROM 982 against engine 979 (ROM +3 at challengeNum 1, where aic1 / rpa12c's class allows only B = 0), not a page. Python test `test_back_to_back_empty_prints_are_pages_by_their_two_dma_requests_at_the_start_pointer` (fails without the rule); `python3 tools/test_rom_decision_driver.py` 67 OK; `rpa12cTextAiPassBlock` + `rpa12MenuTextActions` 18 pass. Limit: the second edge needs a `dma` sample of exactly 2 with the pointer at the start; a non-print dma = 2 landing while the pointer sits at the start (after an empty print, before the next print) would false-stamp; none occurs in the 7 traces. Triple Kick and charge-turn traces are untested.
- **Re-score (offline, `tools/integration/rpa12cRescore.ts`).** Only a stored drive with a per-frame trace can be re-stamped; f5t, r1t and t9 are the traces. f5t's pages re-derived from its trace under the new rule (`txp2/f5t-newstamp.cmp.json`; `f5t-stored.cmp.json` is the original):

| record | before | after |
| --- | --- | --- |
| 2179994 turn 1 `text-hold-a` (f5t) | DIFFERS (ROM 5 pages, engine 6) | `matchExceptKnown`, `text-row-draws-window` (B = 0, challengeNum 2), pages equal, `menuReady` 585 / 585 |
| r1t, t9 (txp1 replay) | pages [14, 156, 258] / [11, 182, 243] | no new edge on t9; r1t's 4th start (311, 104 frames before `menuReady`) is the rpa12c page-drop case, already fixed in the driver |
| the other 14 stored rpa12 / rpa12b / rpa12c records | unchanged | unchanged: no trace to re-stamp (none has an empty-string turn per txp1, except 2179992 turn 0, no ROM record) |

- **Fresh rounds (Scene off, `ROM_REPLAY_TEXT_TRACE=1`).** (1) seed 2179990 `0:8:text-hold-a` (an Earthquake turn, "It's super effective!" then the empty box; note the action index is the decision index): ROM pages = engine = [10, 293, 380, 398, 529, 697], stalls equal [131, 252, 519, 650], `menuReady` 799 / 797 at challengeNum 3: `matchExceptKnown` (`rom-ai-pass-input-block`, B = 2). The old rule would have stamped 5 pages (no 380). (2) seed 2179992 `0:0:text-hold-a`: DIFFERS for the old reason (the engine's turn is `stuck`, 9 stalls, no menu; ROM `return` but the compare has no ROM page list). Its ROM trace under the new rule adds the empty-box start (561, engine 560 + 1), so the rule is consistent there too. Not a usable round.
- **Still open.** Triple Kick / charge-turn traces (multi-hit is txp3 above); the text rows' `menuReady` tail at challengeNum 0 / 1 (+1 in 6 of 12 fresh rounds, rpa13 below, unclassified); 2179995's -3 (a Leech Seed end-of-turn message tail, rpa13 below; fixed in rpa15). Closed by rpa13: 2179992's stuck engine turn (forced switch, tools), 2179610's +3 (txp3's restamp).

**rpa13 (2026-12-21): the stuck text turn was a tool fault (fixed); the challengeNum 0 / 1 menuReady offsets are measured and split, not closed. No `src/` change** (evidence `.integration/evidence/rpa13/`: `a1`, `a2` seed 2179992, `b1` 12 fresh rounds, `b2` traced re-runs, `c1` / `c2` seeds 2179995 and 2179610, `s1` press-phase sweeps).

- **Item 1, seed 2179992 `0:0:text-stray` / `text-hold-a`: the fault is in the replay tool, not `src/`.** The turn faints the player's Pokemon. Both the engine's `playTextTurn` and the ROM's `text_step` kept pressing text keys at the forced switch menu: the engine sat in `forced-party-handoff` (nothing answered `forcedSelector`), and the ROM driver stopped with "party menu without a switch decision". Fix (tools only): the engine IO reports `forcedParty()`, the text loop ends the visit with end `party` (a `ActionRecord.end` value), the ROM driver's `text_end(..., party=True)` does the same, and the round continues through the usual forced switch. `tests/rpa13TextTurnForcedSwitch.test.ts` (7 tests) and one Python test (68 OK). Both text actions now replay the whole 9-turn battle. The two rows still DIFFER on that seed for reasons this step did not classify: pages from the 3rd message are ROM +1 (message 0.3-0.5 span, ROM 106 frames against 105) and the last row's `toNextInput` to the party menu (722 / 733 stray, 833 / 855 hold-a).
- **Item 2, 12 fresh rounds (seeds 2180000..2180015, challengeNum 0 / 1, turn 0 / 1, both actions; Scene off).** Pages equal on 11 of 12 (2180003 differs by a page). `menuReady` ROM - engine = tail delta (last page start to menu, ROM - engine) in 8 of 12, plus a late-page jitter in 3: tail +1 x6, +2 x3, 0 x2, +4 (2180010), -1 (2180014); a page offset before the tail of +9 (2180000), +8 (2180001) and +3 / -9 (2180014). The aic1 tracer reads B = 0 at challengeNum < 2 (`GetAiScriptsInBattleFactory` returns 0, `battle_factory.c:889`), so none of this is the AI pass and the rpa12c class rightly rejects it. The press-phase sweeps (2180004, 2180012) show the +1 is real input acceptance: the ROM takes the key at its ready frame, one later than the engine's. ROM prompt edge to ready is 7 (8 in a few rounds, DMA3 drain, the rpa12b CPU class), the engine's handoff to ready is the constant 6; the ROM prompt edge sits -1 / 0 / +1 / +3 from the engine's handoff, so the sum is a small positive number and never <= 0 when pages are equal.
- **Verdict.** Not (a): no source-proven single rule (the ROM's prompt edge moves with the turn's script, and the 6 is the oracle-calibrated visual handoff; changing it would break the frame compares). Not (b) as a class: the sweeps prove the +1 is real, but the variable term (+3 on 2180010, the late-page jitters) has no measured mechanism, and a tolerance without one is exactly what rpa12c refused. Not (c): menu-wander at turn 0 matches 10/10 with the same ready definition. The offsets stay DIFFERS; they are measured here as the table above for the next step (a per-frame ROM trace of the prompt edge against `HandleInputChooseAction`'s install over the 12 rounds, then a class or a rule).
- **2179610 (+3, challengeNum 1): closed.** Re-driven at turn 1: `text-hold-a` MATCH (pages [10, 78, 184] equal, `menuReady` 314 / 314, stall 305 on both); `text-stray` `matchExceptKnown` (`text-row-draws-window`). The +3 was txp3's empty-string stamp (Spike Cannon), fixed before this step.
- **2179995 (-3, challengeNum 4, turn 1): an engine-side message tail, not the AI pass.** Pages equal on all 6 (last start 739); `menuReady` ROM 860 against engine 863 on both actions (the hold-a engine also lists a 860 stall the ROM does not). The turn ends on a Leech Seed end-of-turn message ("Foe CHARIZARD's health is sapped by LEECH SEED!" after the LEECH_SEED_DRAIN animation); the engine spends 110 frames in the message, 8 in `turn-end`, 6 in the handoff (863), the ROM reaches ready in 121 frames from the same page start (the AI pass can only add, so the engine's tail is >= 3 long). Candidate rule: the message-tail span after a Leech Seed drain (`battleResolutionPresentationRender.ts`, `LEECH_SEED_DRAIN_*`). Not fixed: one round is not source proof, and a Leech Seed message-tail change needs the importer set and the oracle frame compares of the drain traces. Follow-up: a second Leech Seed turn-end seed, then the C source of `BattleScript_LeechSeedTurnDrain` (`battle_scripts_1.s`).

**rpa14 (2026-12-21): the summary screen's other pages and the forced-replacement menu replay (`summary-pages`, `summary-move`, `summary-mon`, `forced-summary`, `forced-b`); the 68 / 69 exit is a ROM CPU class; one new gate row; no `src/` change.** Evidence `.integration/evidence/rpa14/` (`job.sh OUT ACTION SEED off|on TURN [ENV=VAL]`, `show.py`, `sweep.sh`, `sweep2.sh`, `sweep-done.txt`; round batches `a*` `f*` `g*` `h*` `k*` `m*` `n*` `p1` `q1`, press-phase sweeps `sweep/`). Tier 1: `tests/rpa14SummaryActions.test.ts`, `tests/rpa14ForcedMenu.test.ts` (plans pinned against `romDecisionDriver.py`, the engine's screen readings, the compare rules), `tools/test_rom_decision_driver.py` (73 OK).

- **What was added (tools only).** `REPLAY_BATTLE_ACTION=0:T:ACTION` with `summary-pages` (RIGHT x4 then LEFT x4 on slot 1's summary, B, B, B), `summary-move` (the Moves page, A into the move select, UP / DOWN / A / B inside it), `summary-mon` (UP / DOWN through the party members and pages), `forced-summary` (the forced menu: slot 1, SUMMARY, RIGHT, B, B, B) and `forced-b` (B, the cursor onto CANCEL, A, back to slot 1, B). Every press goes in when RAM says the screen takes input (`party_screen`: callback2, palette fade, the live task list, `key_held`); the msel screen (move select) is read from the summary's own task. The forced actions arm at the turn's action menu and play at the first forced menu of that turn that takes input (the planned switch follows); a turn with no forced menu on either side is `applied: false` (match). A tool fault found and fixed on the way: the forced hook only fired in the party list's task, so the ROM never pressed after the SUMMARY window opened (drive stopped with "action menu without a move decision"); it now runs in every party screen while a forced plan is active.
- **ROM runs: 55** (38 round batches, 17 press-phase sweeps; 9 of them Scene ON, one or more per action kind).

| action | runs (seeds) | Scene | verdict |
|---|---|---|---|
| `summary-pages` | 2180101 t0 (x2), 2180104 t1, 2180103 t0 | OFF x3, ON x1 | `matchExceptKnown`: only `rom-cpu-lag-frame-party-window` rows; every RIGHT / LEFT row equal (10 frames a change, 2 at the end pages) |
| `forced-b` | 2179992 t0, 2180105 t3, 2180103 t0 | OFF x2, ON x1 | **MATCH** (3/3): the ROM refuses B and A on CANCEL as `party_menu.c:1378-1384` says (SE_FAILURE only), the engine does the same |
| `forced-summary` | 2179992 t0, 2180105 t3, 2180107 t2 (window class); 2179992 t0, 2180106 t4, 2180102 t1, 2180103 t0 (gate class) | OFF x5, ON x2 | 7/7 `matchExceptKnown` (3 `rom-cpu-lag-frame-party-window`, 4 `rom-cpu-phase-party-gate`) |
| `summary-mon` | 2180103, 2180105, 2180106 (OFF); 2180105 (ON, + delay 1..3) | OFF x5, ON x4 | DIFFERS, unexplained (below) |
| `summary-move` | 2180102 (x7), 2180107, 2180108 t1 (OFF); 2180109 (ON) | OFF x9, ON x1 | DIFFERS: an engine rule (proven, not fixed) and a msel cadence (below) |

- **Item 3, the summary exit 68 / 69: a ROM CPU-phase class, no engine rule.** The existing `rom-cpu-phase-party-gate` "summary-exit" row (ROM 68 against 69) covers every party action including the new ones. A press-phase sweep of one DOWN at 67..70 frames after the B (`sweep/summary-pages-s12-n*`, `summary-mon-s13-n*`, `summary-mon-s24-n*`, `party-summary-s7-n*`): on a run that reads 68, n=68 is taken and n=67 refused; on a run that reads 69, n=68 is refused and n=69 taken. The same seed and page read 68 or 69 depending on the visit history (which screens were opened before), so it is not a function of the seed; every 68 reading seen is an exit from page 2 (cursor 18).
- **A fifth gate row, found by `forced-summary` (new, in the same class): the A on SUMMARY to the summary's first input, ROM 62 against engine 63.** Seen on 2180103 turn 0 (reproducible on all runs of that visit; the same seed's ordinary `party-summary` / `summary-pages` visits read 63). Sweep `sweep/forced-summary-t0-s3-n61/62/63-2180103` (`sweep2.sh`, a DOWN N frames after the A, the summary's mon change as the "taken" test): N=61 refused, N=62 and 63 taken: the gate opens at 62. `PARTY_GATE_PHASE_ROWS` has the row (`summary-open`), `tests/pty1ePartyGatePhaseClass.test.ts` accepts 62 against 63 and rejects 61 and 64; the class accepts it once per visit with the lag rows beside it. One seed has shown it so far.
- **Item 2, forced menu: green.** The one engine rule at stake (B and A on CANCEL do nothing at the forced menu) already matched; the SUMMARY of a bench member and the way back are the party-window / gate classes above.
- **`summary-mon`: DIFFERS, unexplained.** Mon-change durations (the DOWN / UP row's `toNextInput`) differ by one frame on some seeds, mons and pages (ROM 22 / 23 / 24; engine 23 or 24 by page). 2180105 Scene ON: on the Skills page the ROM takes 24 and the engine 23 for every mon change (rows 12, 13, 15, 16), Info and Moves equal. `ROM_REPLAY_ACTION_FIRST_DELAY=1,2,3`: the same durations on all three, so it is not the press phase against the menu open; it looks content-dependent (the page's text) like rpa6b's `rom-cpu-lag-frame-mon` on the rental summary, but no sweep proves it for the battle path, so no class was built. Every later row of the visit is shifted by the sum.
- **`summary-move`: two differences.** (a) *msel cadence (ROM CPU, no class built):* inside the move select the ROM hands input back after 3 or 4 frames on the opening A and on every non-CANCEL step where the engine takes 2 (lag-dependent: with `ROM_REPLAY_MSEL_GAP` 2 / 3 presses are lost, 4 completes; runs `g2` `g3` `g4`). (b) *Engine rule, source-proven, fixed in rpa14b (below):* after the B that closes the move select the ROM accepts the next key at +2 (`CloseMoveSelectMode`, `pokemon_summary_screen.c:2021`, has no input gate; the task returns to `Task_HandleInput` at once), while the engine holds keys for `SUMMARY_MOVE_SELECT_CLOSE_TICKS` = 4 (`src/engine/summaryScreen.ts`). The fix needs the cancel slide to keep running beside input, a `tests/summaryScreen.test.ts` change and the full `src/` chain (importers, `test:gate`, a ROM re-drive); there was not time in this step, so the engine was unchanged here and `summary-move` stayed DIFFERS (rpa14b made the change).
- **For the day job:** `REPLAY_BATTLE_ACTION=0:T:summary-pages` (T = any turn; read `matchExceptKnown`), `REPLAY_BATTLE_ACTION=0:T:forced-b` and `0:T:forced-summary` where T is a turn in which the player's Pokemon faints (a turn without a forced menu is `applied: false`; the turn comes from the round's switch decisions: the switch after that turn's move). `summary-move` and `summary-mon` are not for the day job yet (DIFFERS above).
- **Not covered.** The engine's msel close hold (fixed in rpa14b); a compare class for the msel 3 / 4 cadence and for the `summary-mon` durations (needs a press-phase sweep on the battle path); the `summary-open` 62 gate on a second seed; the forced menu on a second forced replacement in the same turn (doubles are not in the Factory), and the forced menu when only one party member is left (no menu); the rental screen's SUMMARY (rpa6); text-row menuReady offsets (rpa13); #248's AI pass model.

**rpa14b (2026-12-21): the summary move-select close takes input at once, as the ROM does (item (b) of rpa14 fixed). `src/` change in `summaryScreen.ts`, `core.ts`, `battlePartySummaryRender.ts`.** Evidence `.integration/evidence/rpa14b/` (`job.sh`, `show.py`, `sweep.sh`, `probe.py`; `b1/` the `summary-move` re-drive, `sweep/` the press-phase sweeps, `sweep-done.txt`, `imp/` the importer-set results). Tier 1: `tests/rpa14bSummaryCloseInput.test.ts` (17 tests pinned to the sweeps below; 14 of them fail without the fix).

- **The rule.** After the B (or A on CANCEL) that closes the Moves-page move select, `CloseMoveSelectMode` (`pokemon_summary_screen.c:2021`) sets the task to `Task_HandleInput` with no gate; the panel slide (`Task_SlidePowerAccWindow` / `Task_SlideAppealJamWindow`, priority 8) is an independent task that keeps running. So from the tick after the B the engine's `moveSelect` is null and every key (UP / DOWN / LEFT / RIGHT / A / B) is read by the ordinary summary input at once. The old `SUMMARY_MOVE_SELECT_CLOSE_TICKS` = 4 hold is now only the render's slide length: the closing select moves into the render-only `moveCloseSlide` (`summaryMoveSelectView` gives the renderer `moveSelect ?? moveCloseSlide`, null during a page / mon transition; input never reads it). The same `summaryScreen.ts` state machine serves the rental-draft, swap (`factorySwap`) and in-battle party (`battleParty`) summaries, so the rule holds in all three and in both Scene modes (the draft / swap render through `core.ts`, the party through `battlePartySummaryRender.ts`; both take the view). Scene ON was not re-driven in this step; the rpa14 ON run (2180109) predates the fix.
- **ROM, what a key mid-slide does** (press-phase sweeps from slot 1's Moves page, seed 2180102, Scene OFF, a key N frames after the closing B): RIGHT at N = 2..6 is accepted every time (page change durations 11 / 10 / 10 / 10 / 10), DOWN at N = 2..4 is accepted every time (mon change 24 each). A mid-slide key is taken at once, never waits for the slide and never cuts it. N = 1 was not measured (the open probe did not fire at +1).
- **ROM before / after, `summary-move` re-drive (seed 2180102, Scene OFF, `b1/`).** The close rows (16, 18, 21) read ROM 2 frames to the next input; the engine was 4, is now 2: equal. Remaining differences, all named: the msel cadence (a) (ROM 3 or 4 against 2 on the opening A and each non-CANCEL step; ROM CPU, out of scope); the existing party-window / CPU-lag rows (3 and 23, 3 against 2); and a RIGHT sent exactly +2 after the close reads ROM 11 against engine 10 (n = 2 gives 11, n >= 3 gives 10; seen in 6 replay runs and the sweep): a ROM CPU-lag-like extra frame, not modelled. `summary-move` therefore stays DIFFERS (class (a)) and is still not for the day job.
- **`npm run compare`.** The four existing summary move-select traces still match 93/93, 93/93, 83/83, 83/83. Two new lab traces, `summary-battle-move-close-right-n2` and `-n3` (B, then 1 or 2 idle frames, then RIGHT, mid-slide), went from 8/38 and 9/39 matching frames to 29/38 and 38/39.
- **The approximation, named.** The slide is drawn only in the plain Moves-page render. A page change, a mon change or the exit fade begun mid-slide does not compose the still-running slide task into its transition frames (the ROM keeps drawing it there), so the n = 2 trace keeps 9 frames that differ (the n = 3 trace one). A pixel experiment that cleared the page when a page change lands on the slide's last step made frame 213 worse (5213 px against 774) and was reverted.
- **Re-pins, justified.** `tests/summaryScreen.test.ts` (the Battle and Contest close tests): they pinned `moveSelect` non-null for the 4 closing ticks; it is now null from the tick after the B with `moveCloseSlide` elapsed 1..3 and undefined at +4 (the same slide, kept for the render). `tests/rpa14SummaryActions.test.ts` (the engine's msel observation): a closing select read "other" (the 4-tick hold); it now reads `summary` from the tick after the B. Both are the old hold, which the C source and the sweeps above refute. The importer set of the three changed `src/` files: 738 files in 30 batches, 0 failed after those two re-pins. `tools/audio/romDecisionDriver.py` gained `ROM_REPLAY_OPEN_PROBE_KEY` (default DOWN) so the open probe can send RIGHT.
- **Not covered.** The msel cadence (a) class and the `summary-mon` durations (rpa14); the RIGHT +2 / 11 against 10 extra frame; the +1 key; composing the slide into mid-slide transition frames; Scene ON re-drive.

**rpa15 (2026-12-21): a turn that ends on the Leech Seed drain print hands over 3 rows (Scene OFF) / 2 rows (Scene ON) sooner (rpa13's 2179995 -3 fixed). `src/` change in `battleResolutionPresentation.ts` (`leechSeedPrintTurnEndTrim`), one tool change.** Evidence `.integration/evidence/rpa15/` (`job.sh OUT ACTION SEED off|on TURN` with `ROM_REPLAY_TEXT_TRACE=1`, `tail2.py` the per-run ROM / engine tail table, `chg.py` the script pointer / main func / exec flag change log, `batch1.txt` / `batch2.txt` the seed lists, run dirs `L*` Leech Seed ends, `C*` / `K*` controls, `after*` the re-drives).

- **Tool.** The text trace rows (`ROM_REPLAY_TEXT_TRACE=1`) now also carry `gBattlescriptCurrInstr`, `gBattleMainFunc` and `gBattleControllerExecFlags` (`soundEventProbe.py`, `romDecisionDriver.py`; row = rel, active, state, ptr, sped, func, keys, rng, dma, vram, bsc, bmf, bef). That is what made the script row visible: the first `bsc` change after the printer ends is the message end.
- **The ROM, measured (Scene OFF unless noted).** Seven fresh turns ending on `BattleScript_LeechSeedTurnPrintAndUpdateHp` (2180104 t15, 2179919 t2, 2179924 t10, 2179995 t1 / t3, 2179608 t0 ON, 2179987 t10 ON): the printer end to `bsc` advance (the `waitmessage` completing) matches the engine's turn-end start on every row (the engine's turn end begins at the command end, 0 or 1 row from it); from there the ROM reaches `menuReady` in 11 rows (10 at challengeNum 0, which runs no AI pass), the engine's fixed 8 + 6 gave 14. The ROM's script rows after the wait: `tryfaintmon` x2, `end2` (the last script row 2 rows after the wait), then the main func changes at about +2 / +3, the controller exec flag reads 3 at about +5, ready at +9 (+8 at challengeNum 0).
- **The C.** `BattleScript_LeechSeedTurnPrintAndUpdateHp` is `orword; healthbarupdate; datahpupdate; printfromtable; waitmessage B_WAIT_TIME_LONG; tryfaintmon BS_ATTACKER; tryfaintmon BS_TARGET; end2` (the animated part sits before the print and is the existing drain rows); `DoBattlerEndTurnEffects` calls it through `BattleScriptExecute`, and the `end2` returns to `HandleEndTurn` -> `BattleTurnPassed`. The engine's 8 was fitted on the hp-tick scripts (`DoTurnDmg`: `healthbarupdate; datahpupdate; tryfaintmon; checkteamslost; end2`), where the engine's command end is 2 rows before the bar completes, so the last script row is 5 rows after that anchor. The drain print's last row is 2 rows after its anchor (the wait), so the trim is 5 - 2 = 3. Scene ON measures 1 row longer on both rows (2179608 t0, 2179987 t10: the engine's turn end starts 1 row before the ROM's wait end), so 3 OFF / 2 ON, the same split as `ingrainHealTurnEndTrim`; Speed Boost's `waitmessage; end2` trims by 5 on the same arithmetic.
- **Before / after, `d` = ROM `menuReady` - engine `menuReady` (frames).**

| round / turn | scene | challengeNum (4 for 2179995, 0 for 2180104; the rest inferred from the tail length: 11 = AI pass) | tail wait end -> ready (ROM) | d before | d after |
|---|---|---|---|---|---|
| 2179995 t1 | OFF | 4 | 11 | -3 | **0** |
| 2179995 t3 | OFF | 4 | 11 | -3 | **0** |
| 2179919 t2 | OFF | with AI pass | 11 | -3 | **0** |
| 2179924 t10 | OFF | with AI pass | 11 | -3 | **0** |
| 2180104 t15 | OFF | 0 | 10 | -4 | -1 (as the hp-tick controls at challengeNum 0 / 1) |
| 2179608 t0 | ON | with AI pass | 11 | -2 | **0** |
| 2179987 t10 | ON | with AI pass | 11 | +7 | +9: the tail is equal (121 / 121 page start -> ready); the 9 is an earlier page start on the engine side (ROM 1248, engine 1239), another class |

- **Controls (the generic 8 + 6 stands for the hp-tick ends).** Turns ending on other end-of-turn hp messages (hp-tick ends, ROM tail 24 .. 44 rows from the message end): 2179200 t0 -1, 2179207 t0 -1, 2041583 t10 0, 2179211 t1 0, 2179605 t15 0 (all in the -1 .. 0 band; none moved by this change). 2179209 t0 +1 is the challengeNum 0 / 1 +1 family (out of scope); 2179611 t4 +4 is not classified. Not touched, named: a sandstorm-subsided turn end (2179201 t6 OFF, ROM +10: the weather loop's ~12 rows, the engine already adds its own rows), the same on Scene ON (+5), and 2179963 t10 ON, where the turn ends on an hp command after the drain message (a different shape, d +2).
- **`src/` interaction, justified.** `lockedHandoffDigStrikeAfterTailDelta` (dig3, ROM labs `dig3-leech-{on,off}`: the Dig strike turn after a Leech Seed tail starts 4 ON / 3 OFF rows sooner) measured the same tail on a locked next turn; with the turn-end trim in place it would count it twice (`tests/dig3DigStrikeFoeFirstLead.test.ts` moved 2 / 3 rows). Its remainder is now 0 OFF (the rule is gone there) and 2 ON; the lab frames it pins are unchanged (1902 / 1773). That the OFF 3 of a lab with a different next-turn shape equals the 3 derived from the C here is the cross-check.
- **Test.** `tests/rpa15LeechSeedTurnEndTail.test.ts`: the turn-end rows of the drain segment on `dig3-leech-{off,on}` are 5 / 6 (8 - 3 / 8 - 2); 8 / 8 without the trim (checked by zeroing the constants).
- **Checks.** Importer set of `battleResolutionPresentation.ts`: 1027 files in 42 batches, 0 failed (after the dig3 change, one batch had failed on `dig3DigStrikeFoeFirstLead` before it). `npm run test:gate` 361 files / 2866 tests green, `npm run typecheck` 0. Drain compare traces: `dgh1-leechseed-plr-on` 2/2 and `dgh1-leechowner-plr-on` 2/2 (unchanged), `lse1-leechseed-player-on` 617/780 before and after (unchanged).
- **ISSUES #250 (checked, not this mechanism).** #250 is the start side (the next end-turn tick's message begins 9 / 12 frames early after an end-turn "fainted!" box); the rpa15 rule is the tail after the last message and does not touch the start. #250 stays open with its lead; it is not re-measured here.
- **Not covered.** The challengeNum 0 / 1 +1 family; the weather-subsided and hp-after-drain tails above; the Scene ON tail on a third round (two ON rows agree); #250.

**rpa16 (2026-12-21): `summary-mon` settled as a ROM CPU class; the rental SUMMARY's move-select keys are accepted by both sides, with the rows measured but not yet closed. No `src/` change.** Evidence `.integration/evidence/rpa16/` (`sweep.sh` open-probe sweep, `phase.sh` first-key delay, `kphase.sh` every-key delay with `ROM_REPLAY_SUMMARY_KEY_DELAY`, `dsum.sh` rental views, `durs.py` / `dist.py` / `showd.py` the tables below; run dirs `sweep/`, `phase/`, `kphase/`, `dsum/`).

- **Item 3, `summary-mon` (battle party summary, Scene OFF seeds 2180103 / 2180105 and Scene ON): verdict ROM CPU class `rom-cpu-lag-frame-summary-mon`.** The ROM mon change to the next input is not a constant. Key-at-ready and key-phase sweeps (`ROM_REPLAY_SUMMARY_KEY_DELAY` 1..13, 54 runs, ~216 changes per page): Info 23 (22 in 3 of 163), Skills 24 in 192, 23 in 23, 22 in 1, Moves 24 in 208 and 23 in 16. The open-probe sweep (a DOWN n frames after the press, n = 22 refused, 23 / 24 taken) proves the 24 is real input acceptance, not bookkeeping. The mechanism is rpa6b's: `Task_ChangeSummaryMon` runs one load state per main-loop pass (`pokemon_summary_screen.c:1628`), each ending in WaitForVBlank, and a state that spills past VBlank costs a whole extra frame; the Skills page's states (experience bar, `PrintSkillsPageText`) spill most often, and the sound mixer's per-VBlank cost and the press phase decide. The rental path (rpa6 / rpa6b key logs) shows Skills 23 in 18 of 24, so the page's modal value differs per path (battle party 24, draft 23); no source rule gives one constant for both, so no engine change (a Skills tail of 4 would break the draft, which matches at 23). The class (`actionReplay.ts` `summaryMonLagRows`, rolled up by `battleActionCompare` as `known`, `matchExceptKnown` only, never `match`) accepts a `summary-mon` row only when it is a mon change (UP / DOWN, same page, new mon) whose ROM `toNextInput` is in the measured set of its page (Info 22 / 23, Skills 22 / 23 / 24, Moves 23 / 24), the engine's the constant, every later frame shifted by the lags before it, and stage, key, cursor, draws and `after` equal (pty1d's window lag and pty1e's gate rows allowed beside). All 28 `phase/` ROM views re-compared: 28 of 28 are the class or the older classes, 0 DIFF. `tests/rpa16SummaryMonLagClass.test.ts`. The msel cadence (a) is not settled (below).
- **Item 1, keys beyond page / mon on the rental SUMMARY: tool done, rows measured, not closed.** `REPLAY_DRAFT_SUMMARY_KEYS` now takes `A`, `B`, `SELECT`, `START` besides the four directions (`+N` as before). The ROM drive follows the two input tasks (`Task_HandleInput` / `Task_HandleInput_MoveSelect`, read from the task list; the select's cursor is `firstMoveIndex`, `+0x40C6`): after an A on a Moves page the next key waits for the select's task, after a B in the select for `Task_HandleInput`; an A on Info or Skills, a B outside the select, or a select left open at the end is refused by the driver (they would close the screen). The engine replays the same keys with the select's cursor in the `key{i}Shown` row (a third element). `tests/rpa16DraftSummaryMoveSelectKeys.test.ts`, `DraftSummaryKeysParseTest` in `tools/test_rom_decision_driver.py`. **Tool fault found and handled:** keys sent while the ROM's previous key is not yet consumed are dropped (the first A, DOWN, DOWN, B run lost both DOWNs, and a B after two back-to-back DOWNs was ignored for 200 frames): a select key needs `+2` after the previous one (`A,DOWN+2,DOWN+2,B+2` runs clean). ROM views (`dsum/`, seeds 3016001..3016003, round 2, slot 3, rents 0, Scene OFF): A on the Moves page: ROM 3 advances to the select's first input, the engine 1; the B closing the select: ROM 1, engine 2; SELECT / START: 1 and 1, no change (the no-op verdict agrees with `Task_HandleInput`); the select's cursor read lags one advance on the ROM (the key is consumed a frame after it is sent), so `key{i}Shown` differs by one step. These are the summary-move rows (a) and the B-close of rpa14b again, now on the rental path; they stay DIFFERS (unexplained as a rule, no sweep of the A-open cadence: the ROM's 3 or 4 vs the engine's 2 is the lag-dependent (a) of rpa14). Not done: a driver read of the key's consumption (`gMain.newKeys`) so the cursor sample is taken after it, and the Scene ON view of the kind.
- **Item 2 (keys in the second rental view) and the swap SUMMARY's keys (`REPLAY_SUMMARY`): not started.** `REPLAY_DRAFT_SUMMARY2` still keeps only the first view's keys; there is no swap `--summary-keys`.
- **For the day job.** `REPLAY_BATTLE_ACTION=N:T:summary-mon` now reports `known: rom-cpu-lag-frame-summary-mon` for a mon change of 22..24; a value outside the measured set is a finding. `REPLAY_DRAFT_SUMMARY_KEYS=RIGHT,RIGHT,A,DOWN+2,DOWN+2,B+2` is the select probe; treat `key{i}Advances` / `Shown` rows of the A, B and select cursor as the open (a) and B-close difference above, not as new.
- **Sweep option.** `ROM_REPLAY_SUMMARY_KEY_DELAY=n` (romDecisionDriver.py, off by default): every key on the party-menu summary / move select goes n frames after the screen first takes input for that plan step (a press-phase sweep); tested in `tools/test_rom_decision_driver.py`.

**rpa17 (2026-12-21): weather turn ends. `src/` change in `battleResolutionPresentation.ts` (`weatherTurnEndTrim`); the ibd1 locked-handoff weather-end patch in `factoryRoundBattleOrchestrator.ts` retired.** Evidence `.integration/evidence/rpa17/` (`jobs1.txt` / `jobs2.txt` run lists, `after-table.txt`, `weather2.txt` / `weather-hits.txt` the turn scans, `tail3.py`).

- **The C.** A weather END print (`BattleScript_SandStormHailEnds`: `printfromtable; waitmessage; end2`; `BattleScript_SunlightFaded`: `printstring; waitmessage; end2`) has no script row after the wait, like the Speed Boost / Leech Seed ends: the menu comes 5 rows sooner than the generic 8 + 6 turn end; rain's `RainContinuesOrEnds` has one more `jumpifbyte` row, so 4. `BattleScript_DamagingWeatherContinues` with no hit (both battlers immune) runs the animation, `setbyte`, two undamaged loop iterations (6 rows each), `bicword` and `end2` after the print: 10 rows later in Scene OFF, 5 in Scene ON (where the engine's animation command already ends 4 rows after the ROM's).
- **The ibd1 patch was the same 5 rows.** The locked-handoff weather-end delta is removed; both ibd1 gaps keep their ROM values (778 / 596) without it (`tests/ibd1LockedAfterWeatherEnd.test.ts` re-pinned to the new owner).
- **Before / after** (`d` = ROM `menuReady` - engine `menuReady`, frames; 17 turns, OFF and ON, sandstorm / hail / sun / rain ends and no-hit continues): before A1 -5, S1 -5, S5 -5/-6, S6 -5/-6, S7 -5, S8 -5/-6, S9 -5/-6, H1 (hail) -5, R1 (rain) -5, R4 -3, R5 -5, C1 +11, C2 +5, C3 +9, C5 +4, C6 +6, K4 +10; **after** 0, 0, -1, -1, 0, 0, -1, 0, -1, +1, -1, +1, 0, -1, -1, +1, 0 (the remaining +-1 is the challengeNum 0 / 1 family, rpa13).
- **Test.** `tests/rpa17WeatherTurnEndTail.test.ts` (fails without the trim). **Checks** (the worker hit its cap before them; run by the supervisor on `152a38aa5`): importer set of both changed files 1,030 files in 42 batches, 0 failed; `npm run test:gate` (PROGRESS).
- **Not covered.** ISSUES #250 (the start side) was not re-measured; the hp command after the drain message (+2, 2179963 t10 ON).

**rpa18 (2026-12-22): the SUMMARY move select's input cadence. D4 faithful-timing rule on the battle party and rental draft screens; the swap SUMMARY is rpa20's. `src/` change in `summaryMoveSelectLag.ts` (new), `summaryScreen.ts`, `battlePartySummary.ts`, `core.ts`.** Evidence `.integration/evidence/rpa18/` (`job.sh` / `batch.sh` `summary-move` batches `b2180110..17`, `h218*`; `dsum.sh` / `dsum2.sh` rental views; `tn.py` / `rows.py` row tables; `widths.json` / `descs.json` / `cw.json` move-text widths; `cmp2/` compare re-runs; `imp/` importer results).

- **The C.** `Task_HandleInput_MoveSelect` (`pokemon_summary_screen.c:1911`) has no input gate beyond the link check, so a delayed hand-back is CPU cost of the key's own pass, not a wait state: the ROM's main loop calls ReadKeys once per pass, a pass that overruns the frame skips the next frames' ReadKeys, and JOY_NEW is an edge against the previous read, so a key sent before the ROM has read the release is lost. UP / DOWN into a move calls `ChangeSelectedMove` (1964) -> `PrintMoveDetails(move)` (3661: window clear, power / accuracy, the description in two lines); a step onto CANCEL calls `PrintMoveDetails(0)` (cheap); the opening A runs `SwitchToMoveSelection` (1883), the heaviest pass. No source value gives the lag, so no C-derived rule: the verdict is a D4 "faithful timing" rule (`docs/faithful-timing.md`) from the measured dominant value, with the key a pass costs read off the move text it prints.
- **Measurement** (`L` = frames from the ReadKeys that reads the press to the next one; the tool's `toNextInput` is L + 1; battle, Scene OFF, 9+ seeds each, Scene ON seeds 2180110 / 2180111 agree; `ROM_REPLAY_MSEL_GAP` 2 / 3 / 4 sweeps, `g218gap3` / `g218gap4`):

  | press | L |
  | --- | --- |
  | opening A, Battle Moves page | 3 (18 of 18) |
  | opening A, Contest Moves page | 2 if the contest text is one line (124 px; 7 of 15), 3 if two lines (>= 237 px; 8 of 15) |
  | step onto a move, description lines summing <= 219 px | 2 (7 of 7) |
  | same, >= 240 px | 3 (29 of 29) |
  | same, 227..239 px | 3 in 9 of 15 (phase dependent) |
  | step onto CANCEL | 1 (9 of 9) |
  | B / A closing the select | 1 |
  | RIGHT (page change) | 1 |

  Gap 2 and 3 presses are lost whenever L is 3, gap 4 completes; the rental draft (3016001..3016003, round 2, slot 3, rents 0) agrees: QUICK_ATTACK (268 px) and KNOCK_OFF (263 px) are lost at gap 3 on both sides.
- **The rule** (`summaryMoveSelectLag.ts`, one rule for the battle party and the rental draft, both scene modes, applied beside rpa1's `keyReadLost` in `tickEngineState`): the opening A on the Battle Moves page makes the engine skip 2 key reads; on the Contest page it skips `max(1, step loss of the first move)`; a step onto a move skips 2 if its page's description sums to >= 227 px (the font's `measureText` over the lines), else 1; a step onto CANCEL, the close and a page change skip 0. The replay harness (`soundCensusRomReplay.ts`, which bypasses `tickEngineState`) applies `battleSummaryReadLost` and guards `playPartyAction` with `readHeld`, mirroring the driver's `any_key_held`. `tests/rpa18SummaryMoveSelectReadLoss.test.ts` (14 tests; fails without the rule: the open, the step and the CANCEL rows for all three `returnTarget`s).
- **Result** (`summary-move`, Scene OFF seeds 2180110..15, Scene ON 2180112 / 2180113, `tn.py`): `toNextInput` of msel A 8 of 8, msel B 16 of 16, msel DOWN 47 of 48, msel UP 5 of 8, summary A (the open, both pages) 24 of 24 equal ROM and engine (before: ROM 3 / 4 against engine 2). Compare traces `summary-battle-move-select` / `summary-contest-move-select` 93 of 93, both cancel-row 83 of 83, both mon-down-up 80 of 80, `to-contest-moves` 16 of 16, `close-right-n2` 29 of 38 and `n3` 38 of 39 (unchanged), `pty1-party-summary-exit-on` 166 of 330 (equal to the baseline without the change).
- **Named residual.** The description-width band 227..239 px (AERIAL_ACE 230, STUN_SPORE 232, ICY_WIND 235): the ROM's L is 2 or 3 by the press's phase in the frame, the rule takes the 3 (3 on the ROM in 9 of 15, 2 in the other 6, where the engine loses a press the ROM took): 4 of 56 msel steps still differ by one (`mU3/4`, seeds 2180112 / 2180114 / 2180115, Scene ON 2180112). One summary exit B (seed 2180115, ROM 68 against engine 69 frames) is the older one-frame lag, not this rule. Not closed as a compare class (the same shape as rpa16's `summaryMonLagRows` would fit; left as the next step).
- **Rental draft.** The A-open now takes the ROM's 3 advances (engine 1 before); the `Advances`, `Shown` and `Accepted` rows of the rpa16 views (`dsum2/`, 5 views) are unchanged in count (15..16 DIFF rows each) because they count task-ready advances with the ROM tool's cursor read lag (the rpa16 "not done" item: sample the cursor after the key's consumption), not the cadence. The B closing the select on the rental path stays ROM 1 against engine 2 (the rpa14b close row; not touched).
- **Not done.** The swap SUMMARY: the engine's swap path (`core.ts` swap summary handler) takes only UP / DOWN and the Info B / A, with no select or page input, and there is no swap `--summary-keys`, so it was not measured or changed; the rule has no swap user until the select exists there. Scene ON for the rental draft. Out of scope as briefed: #251, #248, turn ends.
- **Gates.** `npm run typecheck` 0; importer set of `summaryScreen.ts`, `battlePartySummary.ts`, `summaryMoveSelectLag.ts`, `core.ts` (742 files in 30 batches): 0 failed, no re-pins; `npm run test:gate` 361 files, 2866 tests; `npm run test:smoke` 448; `python3 tools/test_rom_decision_driver.py` 76 OK; touched vitest files (rpa9 / 11 / 13 / 14 / 14b / 16, rsd1, rwr2, ais2) green.
- **For the day job.** `REPLAY_BATTLE_ACTION=N:T:summary-move` is usable for the battle party summary: a msel UP / DOWN `toNextInput` that differs by one for a move whose text sums to 227..239 px is the residual above, not a new finding; anything else is. The swap SUMMARY's select is not ready for the day job.

**rpa19 (2026-12-22): the rental SUMMARY's B-close is a tool artefact, fixed in the tool; Charge's table-type rule (ISSUES #252) fixed in the engine.** Evidence `.integration/evidence/rpa19/` (`dsum/` the ROM re-drive, `dsum-rows.txt`, `imp/` importer results, `gate.txt`).

- **Item 2, why the rental B-close read 2 against the ROM's 1.** Not the engine: `CloseMoveSelectMode` (`pokemon_summary_screen.c:2021`) sets `Task_HandleInput` in the pass that reads the B, and the engine's select is in its `closing` phase for that one tick and takes a fresh key on the next (a probe at the first advance after the B: DOWN, RIGHT and A are all taken; `tests/rpa14bSummaryCloseInput.test.ts` pins it). The rental tool (`draftSummaryFrames.ts`, `takesInput`) tells "input is back" by sending a B and seeing the state change; after a B key that probe is the held B, which is no new press (`JOY_NEW` edge: the engine's own `press(st, "B")` equals `press(st)` there), so it read the first advance as busy and the second as ready (engine 2). The ROM tool reads the task list (Task_HandleInput live) and gets 1. The fix is in the tool: after a B key the probe is an A (the select opens, taken at once on a Moves page), and the row's cursor reads `null` while the select is closing, as the ROM's mode switch does. No `src/` change for item 2; `tests/rpa16DraftSummaryMoveSelectKeys.test.ts` (the B row takes 1 advance; 1 of its 2 new tests fails without the probe change). ROM re-drive, seed 3016001, round 2, slot 3, rents 0, Scene OFF, keys `RIGHT,RIGHT,A,DOWN+2,DOWN+2,B+2`: the B row `Advances` ROM 1 = engine 1 (before: ROM 1, engine 2), `Shown` equal, `Draws` equal; the A-open row 3 = 3 and the two page rows 10 = 10 unchanged. Still different, as in rpa18, and untouched: the DOWN-in-select rows (ROM 1 against engine 3: the ROM tool's task-ready read and cursor read lag, rpa16's "not done") and the B row's `Accepted` flag (a tool flag the two sides read differently).
- **Item 1, ISSUES #252.** `Cmd_damagecalc` (`battle_script_commands.c:1298`) and `AI_CalcDmg` (:1315) double a Charged attacker's damage when `gBattleMoves[gCurrentMove].type == TYPE_ELECTRIC`, the move's table type, not the dynamic type. The engine's `damagecalcOpcodeHandler` tested the resolved type (an Electric Hidden Power was doubled; the ROM does not: dca13 lab, Charge then Electric Hidden Power -46 = the no-Charge baseline -46), and the AI estimate (`factoryAiTryToFaint.ts` `aiCalcDmgTypeCalc`) had no Charge doubling at all. Both now test the table type (`DamageCalcTerms.chargedUp`, set by `battleScriptDamageTerms` from the attacker's status3). Tier 1: `tests/battleScriptHitChainOpcode.test.ts` (an Electric Hidden Power after Charge equals the uncharged damage; Thunderbolt after Charge is exactly doubled) and `tests/aiv271AiDamageTerms.test.ts` (the AI estimate doubles Thunderbolt before the `* factor / 100` step, not Hidden Power); one test of each fails without the fix. The engine = ROM lab compare was **not possible**: `labCompare.sh` stages the engine side with `b4mEngine`'s lab stage, which refuses a Hidden Power move (the staged battler cannot carry the lab's IVs), so `rpa19-charge-hp-off.json` was not kept. Reach is still 0 in the Factory data (no Charge set).
- **Gates.** `npm run typecheck` 0; importer set of `battleScriptHitChainOpcode.ts`, `damageCalc.ts`, `factoryAiTryToFaint.ts`, `draftSummaryFrames.ts` (437 files in 18 batches): 0 failed; one re-pin: `tools/report/ability-item-parity-census.ts` `EXPECTED_RECOVERED_STRING_SITES` line numbers of `damageCalc.ts` (+2) and `factoryAiTryToFaint.ts` (+1) after the inserted lines (same sites, same members); `npm run test:gate` 361 files green after it.

**rpa20 (2026-12-22): SUMMARY keys on the swap screen's summary and the second rental view. `src/` change in `battlePartySummary.ts` (`stepSettledBattlePartySummary` is mode-aware and exported) and `core.ts` (the swap `summaryFade` branch uses it). Tool: `SummaryKeyPump` shared by the rental and swap views in `romRoundDriver.py`, `REPLAY_SUMMARY_KEYS`, `REPLAY_DRAFT_SUMMARY2_KEYS`.** Evidence `.integration/evidence/rpa20/` (`swp/`, `dsum/`, `par.sh`, `swshow.py`, `imp/`).
- **Engine rule (C `pokemon_summary_screen.c:1911-1950`, `Task_HandleInput_MoveSelect`).** The swap SUMMARY is `SUMMARY_MODE_NORMAL`: the engine used to take only UP / DOWN and the Info page's B / A there. It now plays pages (LEFT / RIGHT), mon changes (UP / DOWN, the swap list's three slots, `battle_factory_screen.c:2404`), A on a Moves page (opens the select), UP / DOWN in it, B (closes it, and leaves the summary from any page), and A on CANCEL (closes it); an A on a move of the select is a no-op (the position switch is not modelled; with `lockMovesFlag` it would close). `tests/rpa20SwapSummaryKeys.test.ts` (7 tests, fail on the old engine). Pins moved: `randomRoundSoak` seed 0 73606 / turn 15 -> 75006 / turn 16 (a trajectory pin, comment added). The replay plays the round's own slot and `playerRentalRecords` (move-description widths).
- **Tool fault fixed:** the key row's select cursor stayed 4 after an A on CANCEL (the engine keeps the closing select alive for its slide-out; the ROM's input task is `Task_HandleInput` again): `playKey` reports `move: null` once the select is closing (test asserts it; failed before). The wrapper pin in `rwr2SwapScreenReplay.test.ts` follows the new `--summary-keys` pass-through.
- **Batch (swap SUMMARY, round 1 battle 0, power-v1 / weakest, seeds 3026001..13; 22 ROM views: 19 Scene OFF, 3 Scene ON).**

| key list | views | match | matchExceptKnown | DIFFERS |
|---|---|---|---|---|
| `RIGHT,RIGHT,LEFT,LEFT` (pages) | 3 OFF | 3 | 0 | 0 |
| `RIGHT,DOWN,RIGHT,UP,LEFT` (pages + mon) | 3 OFF, 1 ON | 2 | 2 | 0 |
| `DOWN,UP,DOWN,DOWN` (mon changes) | 3 OFF | 1 | 2 | 0 |
| `RIGHT,RIGHT,A+2,UP+2,A+2` (select, A on CANCEL) | 3 OFF, 1 ON | 4 | 0 | 0 |
| `RIGHT,RIGHT,A+2,DOWN+2,B+2` (select open, step, B) | 4 OFF, 1 ON | 0 | 0 | 5 |
| `SELECT,START,RIGHT,RIGHT,A+2,DOWN+2,DOWN+2,B+2` | 2 OFF | 0 | 0 | 2 |
| `RIGHT,RIGHT,RIGHT,A+2,DOWN+2,B+2` (contest page select) | 1 OFF | 0 | 0 | 1 |

- **Verdicts.** Pages, mon changes and the select's open / close on CANCEL: match, or the existing `rom-cpu-lag-frame-mon` class (4 views). UP / DOWN inside the select: DIFFERS on `key{i}Accepted` / `Advances` (ROM 1, engine 2 or 3) and `key{i}Shown` (the ROM's cursor sample is one step behind), 8 of 8: the rental path's tool measurement again (the pump counts the select task's ready advances, not the key's consumption, as rpa16 found), so not an engine rule and not closed. SELECT / START: no change, as on the rental path. Item 2: the second view takes its own key list (parse and wrapper tests; ROM view 3026001 OFF: view 2 matches, view 1's B-close key3 is rpa14b's).
- **Not done:** a pump that waits for the select's cursor to change before it samples (the fix for the UP / DOWN-in-select rows; a first attempt was reverted unmeasured), the move position switch (A on a move), the battle-summary actions, more second-view batches, Scene ON beyond 3 views.
- **Gates.** importers of `core.ts` and `battlePartySummary.ts`: 740 files, 0 failed (one batch failed first on the `randomRoundSoak` pin above, re-run clean); `npm run test:gate` 361 files green; `npm run typecheck` 0; `tools/test_rom_decision_driver.py` 80 OK.
- **For the day job.** `REPLAY_SUMMARY_KEYS` with pages, mon changes and `A+2,...,A+2` ending on CANCEL is usable (a DIFFERS there is a finding); a select left with UP / DOWN differing by one advance and one cursor step is the known tool gap above, not a finding; the move position switch is not available.
- **rpa21 (tools only): the ROM key's `Accepted` flag.** `romKeyAccepted` (`draftSummaryReplay.ts`) reads a ROM summary key as accepted when its next input came after more than 1 advance or its input task changed (`modeAtPress` != `modeAfter`: the select's close by B / A on CANCEL is 1 advance since rpa19's probe fix, which the old `gap > 1` call read as refused); a select cursor move and a refused key stay not accepted. The engine row (`playKey`, `draftSummaryFrames.ts`) reads the same close as accepted (it said refused for A on CANCEL). Re-scored on the stored rpa16 / rpa19 / rpa20 drives (136 keys): only msel-to-summary rows change on the ROM side (false to true), and with the engine fix none that matched starts to differ.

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

## The rental screen's same-species refusal (rpa10, `REPLAY_DRAFT_REFUSE=R[:slot][:stage]`)

**Reachable on a real draft: yes, rarely.** `GenerateInitialRentalMons` (`battle_factory.c:565-580`) lets ONE second Pokemon of a species through: the first duplicate sets `currSpecies` (:571-572), a second one breaks the
loop (:574-575); the held-item loop (:582-593) resets `currSpecies` only when the duplicate's item collides. So a draft may hold one same-species pair (never three), with different items. The screen refuses the second
pick of the pair: `Select_Task_HandleMenu` A (`battle_factory_screen.c:1604`) -> `Select_OptionRentDeselect` (:1949-1958, `Select_AreSpeciesValid` :2255-2275 fails) -> `SELECT_INVALID_MON` -> `tState =
STATE_CHOOSE_MONS_INVALID` (:1620-1623); A in that state (:1708-1717) prints the pick message again and returns to the choose state. The engine's exact port is `factoryRentalGeneration.ts:315-400` and the screen's `"invalid"`
mode. A scan of 2,000 engine drafts (250 per challenge, `.integration/evidence/rpa10/scan.txt`): **55 hold a pair (2.75 %), none a triple** (challenge 0: 0 of 250, 7: 22 of 250). Of 3,902 draft lists in the stored ROM
drives, 18 hold a pair (all in swap-screen lists; no stored view ever picked one).

**The option.** `REPLAY_DRAFT_REFUSE=R[:slot][:stage]` is a `--draft-menu` view (`R:refuse[:slot][:stage]`, R >= 2, exclusive with `REPLAY_DRAFT_MENU`; ID `-drefuseR[-slot][-stage]`). `romRoundDriver.py`
`DraftRefuseScript` rents the policy's first pick (a second one when the twin is the policy's second), then moves to the refused slot, A, RENT, waits for `STATE_CHOOSE_MONS_INVALID` (11) in the choose task, presses A, and
records until the screen takes a cursor key again; every press is one exact advance (>= 8 apart) with `[advance, key, first advance the input state held]`. The engine replays that schedule (`draftActionFrames.ts`,
`variant: "refuse"`; its `rentals` species now come from the ROM's set ids, which the same-species check reads). Without `stage` it applies only where the real draft holds a usable pair (else "not applied", a match with
the reason); `:stage` writes a pair into the six set ids before `CB2_InitSelectScreen` state 5 builds the Pokemon (a set of the twin's species over a slot the policy does not pick and that follows the twin: the policy's
picks and final team stay what the engine's `round` mode drafted). Staging prefers a set the generator could draw (in this challenge's range and with an item no other slot holds; `tier` `generator`), then one in
range, then any; the tier is in the drive record (`staged`). Compare rows: `ready`, `sent`, `refused` (the choose task read 11), `refusedIdx` / `refusalDelay` (RENT press to the first advance the refusal takes A), `nextInput`, `draws`,
`selected`, `cursor`, `balls`, `ballTrace` / `ballLag`. Tests: `tests/rpa10DraftRefuseReplay.test.ts` (10 tests, rpa10b's class tests included). Diagnostics (off by default): `refTrace` per advance after the RENT press; `RPA10_PROBE=1` replays the RENT press from a saved state after k = 0..5 idle advances.

**ROM table** (`.integration/evidence/rpa10/a1/`, `table.txt`; 8 applied views, seeds 2179400..2179410, Scene off and on, challenges 0..7, R 2 and 3; 3 not applied because no slot fits a staged pair).
In all 8: the press schedule (`sent`), the picks, the cursor, the draws (20), the advances to the next input (20) and the refusal itself (the choose task reads 11) MATCH.

| seed | scene | ch | R | rents before | tier | refusal delay ROM / engine | other `ready` differences (engine vs ROM) | ball struct |
|---|---|---|---|---|---|---|---|---|
| 2179400 | off | 0 | 2 | 1 | generator | 2 / 2 | none | lag class violated at 63 (3 advances) |
| 2179401 | off | 1 | 2 | 1 | any | **1** / 2 | RIGHT 55 vs 56; dismiss A 112 vs 111 | in class |
| 2179402 | on | 2 | 2 | 2 | any | **1** / 2 | dismiss A 165 vs 164 | in class |
| 2179403 | off | 3 | 3 | 1 | generator | 2 / 2 | none | in class |
| 2179404 | on | 4 | 2 | 1 | generator | 2 / 2 | none | in class |
| 2179406 | on | 6 | 3 | 1 | range | **1** / 2 | dismiss A 112 vs 111 | in class |
| 2179407 | off | 7 | 2 | 2 | any | **1** / 2 | RIGHT 116 vs 117; dismiss A 165 vs 164 | in class |
| 2179410 | on | 3 | 2 | 1 | generator | **1** / 2 | dismiss A 112 vs 111 | lag class violated (3 advances) |

(400, 403 and 404 ran with the first staging code, which took the first set with a free item: `generator` tier by construction.)

**Finding (stop rule): the ROM reads the refusal one advance earlier than the engine in 5 of 8 views; the engine's 2 is the only value it has.** In the ROM the choose task is at 11 one advance after the RENT press
(delay 1) in five views and two advances after it (delay 2) in three; `generator`-tier 2179410 is delay 1, so the staged item is not the cause. The probe (`RPA10_PROBE=1`, same drafts, RENT press replayed from a saved
state after k idle advances): **2179400 gives 2, 1, 1, 2, 2, 2 for k = 0..5; 2179401 gives 1 for every k**. So the delay is a property of where the press lands against the main loop, not of the refusal and not
constant. The cause is the frame structure, not the refusal's code: `AgbMain` reads the keys at the top of its loop (`main.c:133`) and waits for VBlank at the bottom (:167); `CB2_SelectScreen` runs `AnimateSprites`,
`BuildOamBuffer`, `RunTextPrinters`, `UpdatePaletteFade` and THEN `RunTasks` (`battle_factory_screen.c:1092-1099`), and the A branch that sets state 11 is inside that `RunTasks` (:1596-1623). Whether the task runs before or after
the emulator's frame boundary is the iteration's CPU cost against the frame: the same family as rsd2 / rpa6b / hnt20b (`rom-cpu-lag-frame*`: the engine has no CPU-cycle model; those classes were accepted on a press-phase sweep like the
one here). A real player meets it with any real same-species pair (2.75 % of drafts) on A at RENT; the screen is the same either way and `nextInput` / `draws` match, only the first advance that the dismiss A is
taken moves by one. The rows `ready` (RIGHT 55 / 56, 116 / 117 in 2179401 and 2179407) show the same one-advance slip on a plain cursor move before the refusal; those do not change `sent`.

**rpa10b: the cause (CPU trace) and the class `rom-cpu-lag-frame-refuse`.** `tools/probe/rpa10CpuTrace.py` single-steps the CPU of the advances after the RENT press from a raw state the driver saved before the press
(`RPA10_STATE_DIR=DIR` on a `REPLAY_DRAFT_REFUSE` drive writes `DIR/NN-KEY-IDX.state`; evidence `.integration/evidence/rpa10b/`, cpu/ and the k = 0..7 sweeps `cpu-2179400-A110.json`, `cpu-2179401-A110.json`). The A pass that
refuses (`Select_Task_HandleMenu` -> `Select_OptionRentDeselect` -> `Select_PrintCantSelectSameMon` + `Select_ErasePopupMenu` -> state 11) costs about **231.3-231.9k cycles** from `ReadKeys` to `WaitForVBlank`
(a frame is 280,896). It overruns the VBlank, and so costs a lag frame, **iff the pass starts later than about 49.1k cycles after the frame boundary**: that start is the previous VBlank handler's length, and the handler's
`SoundMain` mixer cost depends on the song phase and the voices, which the engine does not keep. Overrun: the choose task reads 11 two advances after the press (the engine's value, always); no overrun: one advance after,
and the dismiss A is taken one advance earlier too. The sweep above (2179400: 2, 1, 1, 2, 2, 2; 2179401: always 1) is that start moving with k. **No deterministic rule from engine-visible state exists** (the start is the
mixer's phase), so this is the press-phase CPU class of rsd2 / rpa6b / hnt20b, not an engine change: **`src/` is untouched.** The CPU trace was run on 2179400 and 2179401 only (the other views were not traced, for time).

**The class** (`knownDifference: "rom-cpu-lag-frame-refuse"`, `matchExceptKnown` only, never `match`; `draftActionCompare` in `tools/integration/draftMenuReplay.ts`, refuse option only). Exactly these differences, every other
row (`sent`, `refused`, `nextInput`, `draws`, `selected`, `cursor`, the final `balls`) must MATCH:
1. `refusalDelay` ROM = engine or engine - 1, and `refusedIdx` moves by the same (never later, never 2 earlier);
2. the last press (the dismiss A): `ready` moves by exactly the same (ROM 1 earlier iff the refusal was);
3. a press taken in cursor mode (RIGHT, or the A that rents; both wait for the screen to take RIGHT) with the cursor on a slot of 66..84 px (the rpa1 phase band): `ready` one later than the engine's if the slot is below 79 px
   (the engine prices no lag there, the ROM lagged), one earlier at 79 px or more (the engine prices a lag, the ROM did not): the same band class as `rom-key-lag-frame-phase`;
4. `ballTrace`: the engine's tile may trail the ROM sprite struct by up to 3 advances (the old class: 2) or lead it by 1 (the ROM lost an `AnimateSprites` frame; seen once, 2179453). Four behind, two ahead: DIFFERS.
Tier-1 tests (`tests/rpa10DraftRefuseReplay.test.ts`) fail without the class and pin each bound (an earlier refusal without the dismiss slip, a moved `nextInput` / `draws` / cursor, a late refusal, a RIGHT slip off the band or
the wrong way round for its width, a ball trail of 4, a lead of 2, any non-refuse option).

**Proof** (`.integration/evidence/rpa10b/live/*.cmp.json`, `offline-cmp.txt`; the real compare of the 8 views of the ROM table and 27 more fresh views, seeds 2179420..2179464, Scene off and on, R 2 and 3, challenges 0..7,
re-scored with the final class): 35 applied views, **35 `matchExceptKnown`, 0 DIFFERS** (26 `rom-cpu-lag-frame-refuse`, 9 only inside the old `ball-display-lag` window); the refusal delay is ROM 1 / engine 2 in 21 of the 35 and
2 / 2 in 14; `nextInput` and `draws` match in all 35. 7 more seeds had no slot to stage a pair (not applied), and 2179456's engine run died on an unrelated frame budget in battle 8 (no `draftMenu` row; not this option).
Honest status of the fit: the class was first written from the 8 views; three later batches (2179428, 2179441 / 2179453) each exposed one more shape (a RIGHT one early at >= 79 px; the 3-advance ball trail where there is
no band landing; the cursor-mode A's slip and the 1-advance ball lead), which are now in the class; 2179457 and 2179460..2179462 were scored live with the final class and matched without a further change (2179463 / 2179464 were not finished in time).
The shape with a single view behind it is the ball lead of 1 (2179453); the early RIGHT is 2179428 and a few later ones.

**rpa10b ball window after bal1: trail <= 2, lead <= 2 (was trail 3, lead 1); the 3-advance trail and the pixel-differing 1-advance trails below are gone from the engine, the remaining lead (2179453) is a ROM CPU slip (`docs/bal1-rented-ball-display.md`).** **rpa10b pixels (rpa8b, 2026-12-20; method and table in the rpa8 section's "rpa8b" paragraph, evidence `.integration/evidence/rpa8b/`):** the class's ball widening (trail up to 3, lead 1) was checked against the ROM's pixels in 4 views (2179400, 2179410, 2179441, 2179453). **Not pixel-proven**: the 3-advance trail (advance 63 of 2179400 / 410 / 441, slot 0: the engine still shows tile 0 where the ROM's struct and screen have shown 32 since advance 61) and the 1-advance lead (advance 168 of 2179453, slot 0: engine tile 16 one advance before the ROM's struct and screen) both differ in pixels (one ball, ~176 px each), as do all 2-advance trails (35 pairs) and 41 of 48 one-advance trails; the 20-advance views (85 pairs) have 21 differing pairs, 2179453 (215 pairs) 34, the first at advance 34 (slot 0's first cycle). The refusal-timing part of the class (`refusalDelay`, `ready`) is not a ball question and was not tested here.

| original 8 | class | | original 8 | class |
|---|---|---|---|---|
| 2179400 | refuse (balls trail 3) | | 2179404 | ball-display-lag |
| 2179401 | refuse (delay 1, RIGHT +1, dismiss -1) | | 2179406 | refuse (delay 1, dismiss -1) |
| 2179402 | refuse (delay 1, dismiss -1) | | 2179407 | refuse (delay 1, RIGHT +1, dismiss -1) |
| 2179403 | ball-display-lag | | 2179410 | refuse (delay 1, dismiss -1, balls trail 3) |

**What a real player sees:** a real draft with a same-species pair (2.75 % of drafts) refused on A at RENT: the message is the same screen and the same text; on the ROM it appears one frame (about 16 ms) earlier in a bit more
than half of the presses and on the engine's frame in the rest, depending on the sound mixer's phase at that moment; the dismiss follows it by the same one frame; the cursor, picks, RNG draws and the next accepted input
are identical. The balls' roll can sit up to 3 frames behind, as in every other rental-screen view. Not covered: the pixel proof of the ball display (rpa8's Part B), and the ROM's overrun per press beyond 2179400 / 2179401.

**For the day job: `REPLAY_DRAFT_REFUSE=R[:slot][:stage]`** (`REPLAY_DRAFT_REFUSE=2:stage` on `tools/audio/romRoundReplay.sh SEED power-v1 never CHALLENGE`): read the view's draft-menu row (`knownDifference`: `rom-cpu-lag-frame-refuse`, `ball-display-lag` or null for a plain match); a plain DIFFERS
is a new shape, not a known one (a moved `nextInput` or draw count, a refusal 2 advances early or late, a RIGHT slip outside the 66..84 px band).

## Not covered (yet)

- The swap screen's actions (rpa4, rpa7): see the sections' "Not covered" (the trainer's list's return after NO, pixels of other tasks stalled on a lag frame; SUMMARY on the trainer's list is unreachable).

- The symbol scene after a first win over silver or gold Noland (his lines, the walk to him, `MUS_OBTAIN_SYMBOL`): the site shows none
  (`aud240d-script-sounds.md`: the symbol script is not reproduced). The ROM's lines are recorded and the engine's outcome (symbol or none)
  is compared with them, not a screen of the site's.
- The look and timing of Noland's lines on the site (box by box, frames): the replay compares which lines play, not how they are drawn.
- Return battles past 63 (84, 105, ...): the lab stages challenges 0..7; battle 63 is reached as the second round of a run from challenge 7.
- On the screens: the summary screen from the rental screen is `REPLAY_DRAFT_SUMMARY` (round 2 onward only, one candidate, pages and mon presses are `REPLAY_DRAFT_SUMMARY_KEYS` (rpa6; its +-1 mon-change slips are the CPU-time class `rom-cpu-lag-frame-mon`, rpa6b), not more than two views (the way in's 64-against-63 is understood and accepted, and a second view between rents is `REPLAY_DRAFT_SUMMARY2`: rsd2); round 1's draft is the
  anchor draft the tests cover); a direction held on the rental screen is `REPLAY_DRAFT_HOLD` (rpa1) and the menu variants `close`, `others`, `deselect` (rpa1) and the confirm's NO / B (`decline`) and the no-op keys (`noop`) are `REPLAY_DRAFT_MENU` (rpa8; the summary's other pages are not covered); the rental screen's same-species refusal is `REPLAY_DRAFT_REFUSE` (rpa10; reachable on 2.75 % of real drafts, driven on a staged pair; its refusal delay differs by one advance in about half the views and is the class `rom-cpu-lag-frame-refuse`, see the section; the swap screen's is
  `REPLAY_REFUSE`, only staged: a real trainer never has a Pokemon to refuse). Cancel after YES is covered (policy `cancel`).
- Open Level (level 100 sets 372..881): the lab and the replay are Level 50 only.
- The Lobby's look and timing (the site shows none of its screens); its result is compared with `REPLAY_LOBBY=1` (above). The symbol and the other counters are
  also compared at the next round's start.
- The gap (rpa3): the post-roll rows (`promptFrame`, `rollToPromptFrames`, `rollToNextBattleFrames`) follow the next trainer's text lengths and the press-driven prompt, and the engine's reference
  game plays another trainer than the ROM's, so they are informational (`!` in the printout), not judged. The gap before the Factory Head has no GO ON roll (the head's party is built at the swap) and is skipped.
  GO ON items RECORD / REST with a dwell were not batch-tested. The engine does not consume the roll's draws on its live stream (it publishes the opponent from the live value one VBlank draw on).
  Seeded fixtures pinned to a seed's old path were re-seeded after each RNG-timing change (rpa3b for the trainer roll; rpa3d for the battle start: `factoryLibrary`, `flow1`, `hit1`, `lbrd`, `randomRoundSoak`, `sst1`, and `rnc1` re-recorded from a new frame-catcher ROM run).

## hnt20b: the swap screen's SUMMARY has an early lag frame (ROM 62 against engine 63; known class `rom-cpu-lag-frame-in-early`)

**Finding (round hunt 20261220, triage `needs-worker`).** `2171089-power-v1-weakest-c0-d91@3-g5-retire-sum2` was counted DIFFER. Every battle's turns, starts, swaps and the GO ON 5 retire matched (`goon` and `lobby`
checked, 6 of 6 battles); the one false row was battle 2's `screens.summary.aToInput`: **engine 63, ROM 62** (A on SUMMARY to the summary's first input). `end=stopped` is not a fault: a RETIRE ends the round
without a win or a loss, so `romRoundSummary.py` calls it `stopped` (three other `-sumN` retire rounds of that day are `stopped` and match). Neither option beside the SUMMARY matters: the delay (`91@3`) and the
retire (battle 5) come after battle 2's screen, and the same seed with `REPLAY_SUMMARY=2` alone gives the same 62.

**Cause: the ROM's CPU-time lag frame of rsd2, the other way round, on the swap screen; not an engine, driver or classifier fault.** The ROM trace has A at 959, the init callback first seen at 984 (25 later, as
always), the fade starting at 999 (+15 after the init, +16 in every matching view) and ending at 1021: the init's one-pass `while` loop (`CB2_InitSummaryScreen`) finished a frame sooner than in the usual view. The
same state with the A at another press phase gives 63 (`REPLAY_PROMPT_DELAY=K@2` with `REPLAY_SUMMARY=2`, `.integration/evidence/hnt20b/sweep*`): K 0, 1, 2, 3, 5, 8 and 13 give 62 (the delay is absorbed there: the A lands on the same
pulse, the between's frame count is unchanged), K 16, 18, 20, 22, 27 and 35 give 63 (two other A frames, 975 and 991), every other row matching. The same init function as rsd2's, so the same family
(`gSoundInfo.pcmDmaCounter` / VBlank handler cost decide on which side of the VBlank the pass ends); a scanline probe of this case was not run (the press-phase sweep is the evidence), and the engine has no CPU-cycle
model to price it. 62 is rare: of 63 timed swap SUMMARY views in the day's 185 `-sumN` rounds, 62 were 63 and 1 was 62.

**Fix (tools only; `src/` untouched).** `swapScreenReplay.ts` `screensCompare` marks `knownDifference: "rom-cpu-lag-frame-in-early"` on the summary view (and the screens object) and sets `matchExceptKnown: true`
when `aToInput` is exactly engine 63 against ROM 62 and every other row matches (opened, slot, slot and cursor back at the menu, `bToMenuInput`). `match` stays false. Anything else is still a difference: 61, 64,
65, 62 with another differing row, no engine frames, a refused-pick difference in the same battle. `soundCensusRomReplay.ts` lets that class into the battle's `matchExceptKnown` only and writes
`knownScreens` on the battle; `romRoundSummary.py` counts it (`knownScreens` on the row, one printed line, both only when present). A round without the class produces byte-identical cmp.json and tables
(re-compared on 21 stored drives: only the 8 ROM-62 drives changed). `triageRoundHunt.py` and `round-hunt.sh` already read `matchExceptKnown`, so no change there: the saved re-drive classes `now-match` on the new
compare (it was `needs-worker`). Tests: `tests/rwr2SwapScreenReplay.test.ts` (hnt20b block, 5 tests), `tests/rsd1DraftSummaryLagFrame.test.ts` (pin updated).

**Not covered:** a 64 on the swap screen (rsd2's direction) was not seen in 63 views and is not accepted here; add it with its own evidence. The draft SUMMARY still rejects 62 (rsd2) for the same reason.
`romRoundSummary.py` labels a screens-only difference's `first.kind` as `turns`; left as it was (the rows' bytes).

## dmx1: the day-job options of 2026-12-20 on the merged tools (2026-12-20)

Every option form the doc gives as "For the day job" that was added or changed on 2026-12-20, plus four older ones as controls, run from the integration worktree at `68eaaa965b` (master's code; master is one PROGRESS.md-only commit ahead), `nice -n 10`, two ROM jobs at a time, fresh seeds 2179900+ (and 2179201 for one bfx1 form the doc names). Evidence: `.integration/evidence/dmx1/` (`jobs.txt`, `jobs2.txt`, `jobs3.txt`, `batch/`, `summary.txt`, `triage/`). 55 rounds, rc 0 on every one (no rc 11 / 14 / 16, no `romError` / `roundError`); `matchExceptKnown` on 50 of 55, the other 5 are the party (d) lag-frame rows below.

| option (form, policy) | seeds | scene | result |
|---|---|---|---|
| hnt20b `REPLAY_SUMMARY=2 REPLAY_GOON=5:retire` (power-v1 weakest) | 2179900, 2179901 | off | 2 of 2 matchExceptKnown; 2179901 applied both (6 battles: summary row MATCH, GO ON 5 + Lobby MATCH); 2179900 lost at battle 0, re-driven with `REPLAY_SEARCH=8`: 5 battles, summary row MATCH, round lost before battle 5. The 62-against-63 class itself was not hit (rare, 1 of 63); its tests pass |
| control `REPLAY_SUMMARY=1` (power-v1 weakest) | 2179902, 2179903 | off | match; both lost at battle 0, so re-driven with `REPLAY_SEARCH=8`: 2179903 reached battle 1 (summary row MATCH), 2179902 lost again (not applied) |
| control `REPLAY_MOVESWITCH=0:0:1,3:2:3` (power-v1) | 2179904, 2179905 | off | 2 of 2 MATCH, applied (3 / 4 battles) |
| control `REPLAY_GOON=1:retire` (power-v1) | 2179906, 2179907 | off | match; both lost at battle 0, re-driven with `REPLAY_SEARCH=8`: GO ON + Lobby rows MATCH |
| control `REPLAY_DRAFT_MENU=2:decline` + `REPLAY_ROUNDS=2` (power-v1) | 2179908, 2179909 | off | 2 of 2 matchExceptKnown (`MATCH-KNOWN(ball-display-lag)`) |
| rpa9 `REPLAY_GOON_VARIANT=0:wander,1:b` | 2179910, 2179911 | off | **first run: battle 1's row `engineError` ("no reference game reaches the GO ON menu after battle 1")**, fixed (below); re-run 2 of 2 MATCH (battle 0 and battle 1) |
| rpa9 `REPLAY_GOON_VARIANT=0:retire-no,1:record-yes` | 2179912, 2179913 | off | same fault on 2179912, re-run MATCH (7 battles, both rows); 2179913 lost at battle 0, with `REPLAY_SEARCH=8` MATCH (both rows) |
| rpa9 / bfx1 `REPLAY_BATTLE_ACTION=0:0:bag` | 2179914, 2179915 | off | 2 of 2 MATCH |
| rpa9 / bfx1 `0:0:run-no` | 2179916, 2179917; 2179916 | off; on | 3 of 3 MATCH |
| rpa9 / bfx1 `0:0:run-b` | 2179918, 2179919 | off | 2 of 2 MATCH |
| rpa9 `0:0:run-yes` with `REPLAY_LOBBY=1` | 2179920, 2179921 | off | 2 of 2 MATCH (forfeit, Lobby row) |
| bfx1 `0:1:bag` with `ROM_REPLAY_ACTION_FIRST_DELAY=2` | 2179201 (the doc's seed) | off | MATCH |
| rpa10 / rpa10b `REPLAY_DRAFT_REFUSE=2:stage` + `REPLAY_ROUNDS=2` (power-v1 never, c0 / c7) | 2179922, 2179923, 2179940, 2179941; 2179922 | off; on | 6 runs, 6 matchExceptKnown: 2179922 off and on and 2179940 applied with `rom-cpu-lag-frame-refuse` (nextInput 20 and draws equal); 2179923 (c7, then c3) and 2179941 "not applied" (no slot to stage a pair in, as rpa10's table); no plain DIFFER |
| rpa11 / pty1 `party-b` | 2179924, 2179925 | off | 2 of 2 MATCH |
| `party-cancel` | 2179926, 2179927 | off | 2 of 2 MATCH |
| `party-wander` | 2179928, 2179929 | off | 2 of 2 MATCH |
| `party-sub-b` | 2179930, 2179931 | off | 2 of 2 DIFFER, only (d): row 3 (A on slot 1) ROM 3 against engine 2 frames to the next input, row 4 the same, every later frame 1..2 early; every other field (cursor, `after`, draws, the later frames' `toNextInput`) equal |
| `party-summary` | 2179932, 2179933; 2179932 | off; on | 3 of 3 DIFFER, only (d): rows 3 and 10 ROM 3 against 2 frames, the frames in between shifted by 1..2, every `toNextInput` of the summary (63, 10, 10, 24, 69, 78) equal |
| rpa12 `menu-wander` | 2179934, 2179935; 2179934 | off; on | 3 of 3 MATCH |
| rpa12 `menu-b-start` | 2179936, 2179937 | off | 2 of 2 MATCH |

**A tool fault, found and fixed (tools only; `src/` untouched).** `REPLAY_GOON_VARIANT` at a battle with `battleNum >= 1` of its round (`1:b`, or any later battle) always gave `engineError: no reference game reaches the GO ON menu after battle N: seed 33 did not reach the end of battle N`, which makes the battle's `match` and the round's `matchExceptKnown` false: a false DIFFER on the day job. Cause: `gapEngine.ts` `sessionAtAnchor` played the engine's reference game with `st.factorySwap ? no buttons : player.decide(st)`, so a reference game that opens its first swap screen (every "winning-swap" game does) stood on it for the rest of the 200,000 frames; only the anchor after battle 0 could ever be reached (a scan of 80 seeds: none for battle 1; 37 of 40 after the fix). rpa9's batch only used battle 0, rpa3's gaps and dwells only anchor 0, so nothing had met it. Fix: `session.tick(player.decide(st))` (the player already plays the swap screen, `RandomPlayer.onFactorySwap`); the anchor after battle 0 is reached before any swap screen, so everything measured from it is unchanged (`rpa3GapRoll` pins 380 / 381 / 382 and passes). It also unblocks `REPLAY_GAP` / `REPLAY_DWELL` after a later battle. Test: `tests/dmx1GoonVariantLaterBattle.test.ts` (the anchor after battles 0 and 1; a `wander` after battle 1 completes with the same presses as after battle 0).

**Party `sub-b` / `summary` are not `matchExceptKnown`** (no compare class exists for (d); pty1 accepted them "with the `lag/` proof", a manual acceptance): every night they will read DIFFER, `triageRoundHunt.sh` on a scratch copy re-drives all 5 to the same rows (`needs-worker`; the fifth `tool-error` is my scratch `rerun.txt` holding one seed twice, off and on: the triage keys re-drive lines by seed, the day job's seeds are unique). If the day job should read them as a match, add a `knownDifference` class for exactly the (d) rows (A on a party Pokemon / B out of its window, ROM 3 against 2, nothing else) with a test; not done here (the brief was validation). **Done by pty1d** (the rpa11 section: `rom-cpu-lag-frame-party-window`; the five rounds above re-score to `matchExceptKnown`).

Tested code: `68eaaa965b` (tree `92466becd2`) for every run except the GO ON variant re-runs, which ran on the fix commit `b59a305de3`; Gates: `python3 tools/test_rom_decision_driver.py` 61 OK; `tools/test/vt.sh` on the round-replay tests (rwr2, rpa1 menu, rpa3 x3, rpa5, rpa8, rpa9, rpa10, rpa11, rpa12, rsd1, bfx1, pty1, oracleTooling, dmx1): 16 files, 159 tests pass; `npm run typecheck` 0.
