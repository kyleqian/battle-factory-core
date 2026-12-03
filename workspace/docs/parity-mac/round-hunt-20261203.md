# Round hunt 2026-12-03: the 18 DIFFER rounds, re-driven (step rht1)

The day job's hunt (`.integration/evidence/round-hunt/20261203/`) ran 2,119 rounds: 2,101 MATCH, 18 DIFFER, 0 tool error. All 18 were re-driven
with their `rerun.txt` lines into `.integration/evidence/rht1/` (git-ignored). The two non-cap candidates ran first with the day job's caps
(`redrive/`, still DIFFER before the fix), then with `REPLAY_FRAME_BUDGET=260000 REPLAY_DRIVE_FRAMES=260000`. The 16 cap-shaped rounds ran
once with the raised caps, on the fixed engine (`redrive/`).

| class | rounds |
|---|---|
| Real difference, fixed, MATCH after the ROM re-drive | 2 |
| Cap artifact: MATCH once the caps are raised (the battle ends on its own) | 9 |
| Endless Struggle stall: engine = ROM state for state up to the 260,000-frame cap, neither side ever ends it | 7 |
| Tool error | 0 |

## The real difference (2 rounds, one cause)

`FaintClearSetData` (`battle_main.c:3350-3351`, called from `Cmd_cleareffectsonfaint`, `battle_script_commands.c:3062-3076`) gives the fainted
battler its species' own types again. Color Change (and Conversion, Camouflage) move the types off the base. The engine's
`createCleareffectsonfaintOpcodeHandler` (`src/engine/battleScriptHitChainOpcode.ts`) did not reset them. A Color Change Kecleon that
fainted kept its colour-changed types, and the AI's faint replacement (`GetMostSuitableMonToSwitchInto`, `battle_ai_switch_items.c:629-790`;
pass 2's `TypeCalc` takes STAB from the fainted battler's current types) scored the candidates with the wrong STAB and sent a different mon in.
Fixed in `031c16646`; Tier-1 test in `tests/battleScriptHitChainOpcode.test.ts` (fails without the fix); round fixtures
`color-change-faint-types-kecleon` and `-2` (`c75bdd1e8`, `tests/parityMacRoundReplayFixtures.test.ts`).

## One row per round

| id (seed) | class | first diff | cause / fix |
|---|---|---|---|
| 2001518 (random-v1 never c2 on d245@1 r3) | real, fixed | battle 0, wide state 14 (frame 11,944): foe replacement after the Kecleon (317) fainted, engine Numel (322, idx 1), ROM Ponyta (77, idx 0) | Color Change types not reset on faint; `031c16646`. Re-drive MATCH 3/3 (`redrive-fix/`) |
| 2000953 (ai-v1 weakest c2 d288@2) | real, fixed | battle 2, wide state 3 (frame 1,427): engine Hitmonchan (107, idx 1), ROM Magcargo (219, idx 2) | same cause and fix. Re-drive MATCH 4/4 with raised caps (`redrive-raised/`) |
| 2000582 (census weakest c3 on) | cap artifact, MATCH | ROM frame-cap at 79,435 (engine hp 0 vs ROM 89 was the cap cutting the ROM short) | battle takes 96,292 frames; MATCH 1/1 |
| 2000912 (power-v1 never c2) | cap artifact, MATCH | partyIndex diff at the ROM frame-cap | battle 1 takes 182,317 frames; MATCH 3/3 |
| 2001026 (ai-v1 random c4 r3) | cap artifact, MATCH | frame cap | longest battle 81,091 frames; MATCH 10/10 |
| 2001105 (power-v1 never c3 on) | cap artifact, MATCH | frame cap | longest 124,418 frames; MATCH 4/4 |
| 2001119 (ai-v1 random c1 r3) | cap artifact, MATCH | frame cap | longest 83,829 frames; MATCH 15/15 |
| 2001333 (ai-v1 random c3) | cap artifact, MATCH | frame cap | longest 98,677 frames; MATCH 7/7 |
| 2001517 (ai-v1 cancel c4 on) | cap artifact, MATCH | frame cap | 91,447 frames; MATCH 1/1 |
| 2001713 (ai-v1 cancel c2 on) | cap artifact, MATCH | frame cap | longest 82,993 frames; MATCH 2/2 |
| 2001874 (power-v1 random c4 on r3) | cap artifact, MATCH | frame cap | longest 89,250 frames; MATCH 10/10 |
| 2000086 (power-v1 random c5 gold) | endless stall | none: 380 of 381 engine states match, then the engine stops at its 260,000-frame budget | both actives at 0 PP, Struggle (move 165) every turn |
| 2000098 (ai-v1 cancel c4) | endless stall | none: 445 of 453 states match to the budget | same |
| 2000260 (power-v1 random c7) | endless stall | none: 349 of 350 | same |
| 2000615 (ai-v1 cancel c4 on) | endless stall | none: 247 of 250 | same |
| 2001018 (power-v1 never c2 on) | endless stall | none: 292 of 293 | same |
| 2001846 (census cancel c4) | endless stall | none: 362 of 363 | same |
| 2001929 (ai-v1 never c2) | endless stall, battle 2 | none: 419 of 467 (battles 0 and 1 match) | same |

Per-round output: `.integration/evidence/rht1/redrive/ID.{cmp.json,drive.json,req.json,stderr,d/}` (the day job's own files are in
`round-hunt/20261203/`).

## Stall or long?

- The 9 MATCH rounds are genuinely long, finite battles. The longest was 182,317 frames (2000912 battle 1); the next is 124,418. The day job's
  default ROM cap of 80,000 frames cuts these off, which is why they showed as DIFFER.
- The 7 stalls are not slow battles. In all 7, both active mons have every move at 0 PP and fight on Struggle (last move 165 for both sides
  for most of the timeline; 2000098: 2,982 of 4,979 rows). The ROM timeline and the engine agree until the engine's cap. Leftovers (item 200)
  on at least one side heals about what Struggle does, and HP stays in the same band in each quarter of the run (for example 2000098: player
  113-163 in quarter 1, 125-163 in quarter 4). Another 100,000 frames would not end them. Some have paralysis on one side too (status1 64).
  The Struggle loop is the ROM's behaviour as well: both states are the same at every compared step.
- Recommendation (report only, no ops edit): raise the default ROM cap (`REPLAY_DRIVE_FRAMES`) from 80,000 to about 200,000 and the engine cap
  to match, so the 9 finite cases stop showing as DIFFER. Do not raise it further: the remaining ones are stalls. Better, classify them in the
  hunt: when both actives have 0 PP on every move and the last-move pair is (165, 165) for N consecutive turns, report "stall (match so far)"
  instead of DIFFER.
