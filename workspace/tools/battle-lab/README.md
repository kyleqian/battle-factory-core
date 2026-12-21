# Battle-lab scenarios

The harness oracle exposes `POST /v1/battle-lab/run` so a worker can stage a
specific real-ROM Factory battle without replaying an entire challenge to
reach it.

Run a checked-in scenario with:

```sh
bin/oracle lab tools/battle-lab/factory-varied.json -o /tmp/factory-varied
bin/oracle lab tools/battle-lab/mechanic-perish-song.json -o /tmp/perish-song
```

The output directory contains framebuffer PNGs and `manifest.json`. Each
capture in the manifest also contains semantic battle state: both active
battlers, stats, moves, PP, abilities, types, items, permanent/volatile
statuses, weather, side conditions, RNG, and controller state. Timed state is
named explicitly, including weather duration, confusion, Leech Seed, Perish
Song, Reflect, Light Screen, Mist, Safeguard, and Spikes.

## The three modes

`factoryLegal` is a real Battle Factory setup. Choose three player Frontier
set IDs, three opponent set IDs, a legal trainer ID, challenge/battle numbers,
the prior rental-swap count, and a seed. The service rejects teams outside
the source ranges or with illegal species/item duplication. Past rentals
unlock higher-band candidate positions at the source's real thresholds. The
ROM constructs the parties and runs normal battle initialization.

`mechanicLab` still routes through a legal Factory base battle, then takes one
of two forms.

**`overrides.parties` (preferred, shipped 2026-07-24 — harness `b30c5d8`).**
The complete pre-battle builder. Supply exactly three Pokémon per side; each
takes `species` and four `moves` plus optional `level`, `nature`, six `ivs`
(`0..31`), six `evs` (`0..255` each, total `<= 510`), `ppUps`, `item`,
`abilitySlot` (must exist on the species), `friendship`, `gender`, `shiny`, and
an exact `personality`. Records are written encrypted and checksummed after the
Factory constructors but **before `CB2_InitBattle`**, so Emerald derives types,
ability, experience, stats, max/current HP, and PP itself. Entry hooks
(Intimidate, Drought, Sand Stream, Trace) therefore fire at their real time,
all three bench records survive for switching tests, and `state.parties.*`
exposes every persistent record with `checksumValid`; active battlers carry
`partyIndex`. To constrain the opponent without injecting an AI result, give
all four of its slots the same move — the Factory AI still runs normally.

**`overrides.battlers` (legacy).** Active-battler loadout only—move slots/PP
Ups, item, ability, types, friendship—applied after the initial send-out and
before either side's first action choice. Mutually exclusive with
`overrides.parties`. Persistent checks consulted during later move execution
work (Own Tempo, Choice Band), but a substituted Drought or Intimidate does
**not** replay its missed switch-in hook, and switching reconstructs from the
unmodified party. Keep it for existing traces; use `overrides.parties` for new
mechanic, entry-hook, and switching work.

Override IDs are source-bounded: moves `0..354`, items `0..376`, abilities
`0..77`, and types `0..17`. The setup arrays contain raw catalog records;
captured battler state is authoritative after construction, including
Emerald's intentional replacement of Return with Frustration for
zero-friendship rentals.

`factoryBrain` stages Noland, the Factory's Frontier Brain, at one of his two
real encounters: `challengeNum` 2 (silver, fixed IV 15) or 5 (gold, fixed IV
31) — the request rejects any other value. The request has no `trainerId`,
`battleNum`, or `opponentSetIds` fields: the trainer is structurally
`TRAINER_FRONTIER_BRAIN`, the battle is always the challenge's final one, and
the opponent party is generated live by the ROM's `FillFactoryBrainParty`
(the real rejection rules, excluding the staged player rentals, at the fixed
IV). The response omits `trainerId`/`rangeIndex` and instead echoes `fixedIv`
and `opponentParty`, the ROM-generated roster read back after battle
initialization. `overrides.parties` is permitted under `factoryBrain`, to pin
a known Brain roster for deterministic replays — the AI still thinks with the
Brain's real, more aggressive aggression mask either way, since
`gTrainerBattleOpponent_A` stays `TRAINER_FRONTIER_BRAIN` regardless of the
party override; `overrides.battlers` is rejected outright (staging the live
generation is the entire point). **Cursor caveat (2026-08-14, PROGRESS
1260):** a free-run `seed` does NOT replay the six preceding battles' RNG
consumption the way `factoryLegal`'s `battleNum` does, so a bare-`seed`
`factoryBrain` request generates a different Brain party than the app's own
post-six-battle cursor for the same seed. When comparing against a live
six-win round, pin the party via `overrides.parties` with the app's own
generated roster — that is the sanctioned pattern, not just a convenience.

None of the modes permit transient battle-state injection. HP damage, status,
volatile effects, stat stages, weather/timers, side conditions, delayed
effects, faint state, and outcomes must be created by actual ROM-executed
moves, items, abilities, switching, and end-turn processing. The nested
`trace` is ordinary controller input; semantic captures expose the resulting
state read-only.

That builder is no longer future work — see `overrides.parties` above and
`../../../../oracle/BATTLE_LAB.md` for the authoritative contract.

Version 1 is Level-50 singles. `factoryLegal`/`mechanicLab`'s `overrides.battlers`
form applies interim loadout choices only to active battlers rather than
constructing bench Pokémon; Noland is staged through the dedicated
`factoryBrain` mode above rather than an ordinary `trainerId`, which stays
rejected for him. The checkpoint for every mode is after the attendant's
scouting speech, so none regenerate that earlier dialogue.

The complete schema and source-level implementation live in the umbrella
harness at `oracle/BATTLE_LAB.md` and `oracle/battle_lab.py`.

## Lab compare (ROM vs engine timing of a lab)


A staged lab with no entry in `tools/compare/labRomStarts.json` makes the engine start its RNG from the lab's own `seed`, not the ROM's: `labBackedStage` (b4mEngine) prints one stderr line `labBackedStage: no ROM start for <lab> ...`, and `labCompare.sh` adds `NOTE <lab>.<scene>: damage diverged at hit K: later rows are not timing evidence` to `summary.txt` when the DAMAGE line says DIFFERS (add the lab's ROM start, or use `--match-damage`) (lab2).
Corpus-level scoring (nine T2 corpora, ON / OFF, one detached command): `tools/integration/score9/score9.sh NAME both` then `--wait NAME`; see `tools/integration/README.md`.

One tool for the sound / presentation timing loop: `tools/integration/labCompare.sh [--scene auto|on|off|both] [--out DIR] [--span A:B] [--rows] [--no-prints] [--reuse-rom] [--rom-from DIR]... LAB.json...`
(`--help` for the rest). Per lab it runs the ROM probe (`hcr3mProbe.py` script rows with exec flags and `gAnimScriptActive`, `soundEventProbe.py lab` SEs) and the engine
(`b4mEngine.ts`: presentation commands with timing, sounds), into a fresh `.integration/evidence/labcmp/<timestamp>/` (never `/tmp`), and prints one table per lab:
the ROM and engine sounds aligned as an ordered (kind, id) list (difflib, as `soundScoreboard.py`; menu SE 5 ignored), `ENG - ROM` per row, the ROM script label / exec flag /
anim flag at the ROM frame and the engine command (and the next one) around the engine frame. The last line per lab is
`SUMMARY <lab>.<scene>: exact E / offset O / missing M / extra X, mass N` (mass = sum of |ENG - ROM| over matched rows).
**Print rows** (cln13; `--no-prints` hides them): every battle message's first glyph is a `print` row in the same table, ROM = the frame `sTextPrinters[0]` (the message window's printer, sampled by `hcr3mProbe.py` as `tp = active | state << 8`)
goes inactive -> active, + 1 (the printstring row; the first glyph is drawn the next frame, hcr1b), ENG = the start frame of the engine's `message` command, aligned in order by minimum total |ENG - ROM| (a skip costs 120); the
script label on the row is the ROM printstring row. They are tallied on their own line before SUMMARY, `PRINTS <lab>.<scene>: exact / offset / missing / extra, mass (first glyph: ROM n / ENG n)`, never in SUMMARY.
Scene OFF Tackle KO labs read 0 / 0 here (fnt2); fnt2-hit-lv50-on in Scene ON reads 0 and -21 (the ROM glyph row 336 vs the engine's 315).
**A missing body SE with a note `[ENG has no live body adapter for mvN]`** is not a lab artifact: `liveMoveAnimationDurationCaseMissing` is true for the move (cln13: Tackle 33, Pound 1, Scratch 10, Splash 150 ...), so `liveMoveSourceAge` is null
and `emitMoveAnimSounds` (src/engine/moveAnimSounds.ts) emits nothing for it in every scene and route, the lab stage included. The T2 "SE 139" rows are Knock Off / Pursuit / punches / Frustration / Mach Punch (their bodies have adapters); T2 holds no Tackle.
The fix is a live body adapter for the move (src/engine/liveMoveAnimation.ts `liveMoveAnimationDurationOf`, the sound row of anim-sound-timing.json already exists for Tackle: playsewithpan 139 at script frame 14), not a lab change. A lab must sit in `tools/battle-lab/`
(the engine stage reads it there) and have `overrides.parties`; `--scene on|off|both` runs the same lab file in that scene (hand-written `APP_STAGES` entries keep their own scene).
The engine json keeps the commands under `cmds` (`[frame, segment, command, type, battler, move, timing, age0]`), the SEs under `se`, all sound kinds under `sounds`.
Replaces the per-step copies `b4mRun.sh` / `bdt1Run.sh` / `gsp3Cmp.py` (kept: receipts reference them). Not covered: `hcr3mLab.py` / `hcr3mLabEngine.ts` (sound-fixture labs under `tools/audio/fixtures/`; copy the lab into this directory instead) and `fsc2mProbe.py` (a scripted A-press policy after the commit: the ready-time probes, `fsc2mRun.sh`).

**cln16 papercuts.** (1) The console shows each `PRINTS` / `SUMMARY` line once, in the closing `-- summary` block; the per-lab `.table.txt` keeps them too, and `summary.txt` is unchanged.
(2) `--reuse-rom` no longer dies on an unreadable dir under the `--out` parent (e.g. `/tmp`): `labCompare.py find-rom` skips it.
(3) `tools/audio/rescoreAll.sh [FROM_DIR]` and `tools/integration/t2k4/cmd.sh` (`SEEDS_DIR`) resolve a missing or relative evidence dir (default `.integration/evidence/t2n`) via `tools/integration/evidenceDir.sh`: cwd, this worktree's `workspace/`, then the main checkout's `workspace/`; none found = one line naming the paths tried, exit 2.

**Lab stage: player faint replacement (lsf2).** The engine lab stage (`labBackedStageOptions`, tools/compare/appTrace.ts) can now run past a player faint: before, the forced party menu rebuilt its three rows from
rental records and threw `playerParty[0] max HP N does not match rental record max HP M` for any lab whose mons a record cannot express (Lv5 / Lv12 / Lv20 leads, set EVs). The seam is an optional last parameter
`labParty` on `createPartySelectStateFromForcedSwitch` (src/engine/partySelect.ts, type `PartySelectLabParty`: species, speciesName, level, personality, abilitySlot, friendship, item, a `Pick` of `FactoryCorpusPartyMemberState`) and an optional
`forcedPartyLabParty` on the orchestrator state (set only by the lab stage, from `LabBuiltMon.partyMember`). With it the rows take that identity and the kernel party's live HP / status; without it (every production state and every
hand-written `APP_STAGES` entry) the records are used and the species / max HP check stays. `factoryCorpusParty.ts` is not touched. The summary screen still reads the records' presentation (it is not part of any lab trace). Measured:
pic7-player-faint-send-in-{on,off}, playerfaint-slot2-sunnyday and etk1-leech-hold-{on,off} run to the end in both scenes; the forced send-in ball SE 15 reads ROM = ENG exactly (pic7 ON 906 / 906, OFF 906 / 906; slot2-sunnyday ON 735 / 735).
The two print rows left `missing` per replacement (`BattleScript_FaintedMonSendOutNew+0xb` "Go! X!" at ROM 845, `BattleScript_FaintedMonEnd+0x0`) are not message commands in the engine: the Go! glyphs are drawn by the party send-out
(`partySendOutGoTextVisibleChars`), so a faint-replacement lab always shows `PRINTS ... missing 2`; read the SE 15 row (fsi1's rule: ROM rel 133 + Go! glyphs) instead. playerfaint-slot2-sunnyday in OFF reads 2 / 2 SEs and ends after the faint message in both ROM and engine (cause not investigated: the lab is an ON-timed script; not the seam).

**Lab stage: challengeNum (tlp5).** The generic lab stage (`appStage: { id: "lab" }`) ignores the lab's `challengeNum` and the lab's `trainerId` unless the trace sets `"romTrainer": true` (etk2): the staged
orchestrator then draws its own foe and runs the AI-script mask of `factoryWinStreak + battleIndex`, not the ROM challenge's (`challengeNum * 7`, battle_factory.c:889-911), so the engine's AI-choice wait can sit ~35 frames
early; set `romTrainer` on a trace that compares frames after that wait (etk2's six traces do). Making it the default was measured and **not** done: engine-only, every captured frame (0..end) of all 102 compare traces
that stage a lab (`.integration/evidence/tlp5/labDigest.ts`, 96 without `romTrainer`) hashes the same with and without it, but of the 317 test files that mention a lab stage three break (19 tests): `cln10LabBackedStage` (9) and
`cln11GenericLabStage` (8), which pin the generic stage equal to the hand-written `APP_STAGES` entries (those have no challengeNum), and `spb2SpeedBoostMissHead` (2), whose ROM-pinned SE frames move 606 -> 612 for
`spb2-kc-player-off` (challengeNum 2, trainerId 110). Pinned by `tests/tlp5LabChallengeNum.test.ts`.

**Damage-dependent labs (pcf1).** The closing `-- damage` block (and `DIR/damage.txt`, `DAMAGE` line per lab in the `.table.txt`) compares the ROM's per-hit hp deltas with the engine's: `DAMAGE <lab>: DIFFERS hit K (ROM frame F, ENG frame G): foe ROM -67 / ENG -71`
means a different damage roll, the hp bar length differs and every later print / SE row is shifted by it: those rows are not timing evidence. `--match-damage [--max-seed M]` (M default 63; engine-only, ~16 s for 285 seeds, with `--reuse-rom` no ROM re-probe) searches
ENGINE_RNG_SEED 0..M for the first seed whose hp changes equal the ROM's and prints the table of the engine run with it (`NOSEED` = none in range / hand-written APP_STAGES lab); by hand: `tools/integration/labCompare.sh --engine-seed k ...` (tl1; the same as `ENGINE_RNG_SEED=k`, which keeps working; the option wins when both are set; a non-integer is refused). When the search finds no seed, the `DAMAGE ... --match-damage: NOSEED` line says which seeds were tried (`0..M`, plus the seed of the start run) and prints the hint to widen `--max-seed` or loop `--engine-seed n --reuse-rom --out DIRn` by hand. Pinned by `tests/tl1LabCompareEngineSeed.test.ts` (the real script, fake probes / engine).
`sh labCompare.sh` re-execs under bash. Details and proofs: docs/pcf1-tool-papercuts.md.

Lab design tips (each cost a re-run before):
- **No stale files.** `run-mgba-probe.py` refuses an existing output path, so a re-probe needs a fresh name; `labCompare.sh` always writes a fresh run dir and, with an existing `--out`,
  deletes its own outputs first. A ROM capture is reused only with `--reuse-rom`, and only while the fingerprint matches (`DIR/<lab>.<scene>.fp` = lab file sha : ROM build sha : `hcr3mProbe.py` + `soundEventProbe.py` sha : `--frames`).
  A fresh `--out` dir re-uses the newest matching capture of an earlier run: the new run dir's parent, `.integration/evidence/labcmp/*/`, the main checkout's `labcmp` (from a worktree) and every `--rom-from DIR` (a run dir or a dir of run dirs). The files are copied into the new dir
  and the line `labCompare: <lab>.<scene>: reusing ROM files <dir>/<lab>.<scene>.{rom,se}.json` says which. Do not keep regenerated labs' ROM files in a shared dir such as `/tmp`.
- **Speed ties and RNG decide turn order and the foe's move, and the engine and ROM diverge on them.** Use unequal levels (gsp3: user 50 vs target 12, or 100 vs 50, so the order is fixed)
  and give the other side a move with no RNG (Seismic Toss, 69, for all four slots: fixed damage, no crit / accuracy surprises). Avoid paralysis / confusion / sleep-length rolls
  and secondary effects in the window you compare; a ROM-only row followed by engine-only rows (e.g. `b4m-thunderwave`: ROM full paralysis at frame 472, engine attacks) is an RNG
  divergence, not a timing offset. Do not compare past the first divergence (`--span`).
- **Compare ordered lists, not zipped ones.** When the SE counts differ the old `bdt1Table.py` zip pairs unrelated SEs; labCompare aligns by (kind, id), so a missing / extra row shows up as such.
- **Trace shape:** per turn `A` (2), 18 idle, `A` (2), then 800..1000 idle frames so the whole turn plays out; frames are the lab's own clock (ROM probe frame k = engine `state.frame` k).
- The ROM probes run both at the same time (about 12 s for a one-turn lab, 20 s for three turns).
- **Starting HP / status are not a lab field.** `overrides.parties` takes species, level, nature, IVs, EVs, moves, PP Ups, item, abilitySlot, friendship, gender, shiny, personality only (`oracle/battle_lab.py` `_validate_party_pokemon`); current HP / status are derived by the ROM and the contract forbids injecting them (`oracle/BATTLE_LAB.md`), so labCompare has none either.
  Create the state with a real move in the compared window or before it: a faster foe's Quick Attack (98) lands first (fnt2 `absorb-*`: the drain then heals for real), a Seismic Toss (69) for a fixed amount, Thunder Wave (86) / Toxic (92) / Will-O-Wisp (261) for a status; make that move the foe's only move (all four slots) so the Factory AI plays it, and use unequal levels for a fixed order.
