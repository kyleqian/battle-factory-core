# btn1: the canonical save's L = A button mode (ISSUES #246)

The oracle's canonical save has `SaveBlock2.optionsButtonMode == 2` (`OPTIONS_BUTTON_MODE_L_EQUALS_A`). The ROM remaps L to A in `ReadKeys`; the engine used to ignore L. The engine models the mode exactly, in one place (`src/engine/keyRepeat.ts`). btn1 made it a constant that was always on; **btn2 replaced the constant with a per-state button mode (default NORMAL), so the website runs NORMAL and only the oracle comparisons ask for L = A** (section "btn2" at the end). No public API change.

## ROM byte

`gSaveBlock2Ptr` = 0x3005d90, SaveBlock2 at 0x2024a54, `optionsButtonMode` is the byte at +0x13.

| Oracle profile | Byte | Where read |
|---|---|---|
| Battle Scene OFF (:8014) | 2 | anchor (`byte-anchor.json`) and the battle-1 move menu, frame 1996 (`byte-battle.json`, `gBattleTypeFlags` low byte 12) |
| Battle Scene ON (:8012) | 2 | same two points |

Evidence: `.integration/evidence/btn1/` (out of git).

## The ROM rule (C citations, `reference/pokeemerald`)

`ReadKeys` (`src/main.c:240-290`; macros `include/global.h:128-131`):

1. `newKeys` = raw new presses. `newAndRepeatedKeys` starts equal to it.
2. Repeat: if the raw input equals the **previous frame's `heldKeys`**, the repeat counter runs (start delay 40, then every 5), else it resets to 0 and the delay is the start delay.
3. Then, only if the mode is L = A: a new L adds A to `newKeys`, and a held L adds A to `heldKeys` (`main.c:281`). `newAndRepeatedKeys` is **not** remapped.

**The repeat bug (kept exactly):** step 2 compares the raw input with the previous *remapped* `heldKeys`. A held L alone (or L + a D-pad) never equals the remapped set (it contains A), so the counter resets every frame and the D-pad does not repeat: one cursor move and nothing more. L + A held does repeat (the raw set {L, A} equals the remapped set {L, A}). A + D-pad repeats as before.

**Move menu extra:** `HandleInputChooseMove` (`battle_controller_player.c:476-479`) counts `gPlayerDpadHoldFrames` while any D-pad key is held and the mode is L = A; `> 59` (`:543`) acts as a B press. The counter runs before the A branch and is not reset on leaving the menu. The action menu (JOY_REPEAT based, `:240-243`) never reaches 59; the target select (`:359-362`) is doubles only.

## Engine

| Reader | Change |
|---|---|
| `readKeys` (`keyRepeat.ts`) | new L adds A to `newKeys`; returns `heldKeys` = held set with A when L is held; the repeat test compares against the previous remapped set (derived from the stored raw set); `newAndRepeatedKeys` unremapped |
| `tickEngineState` (`core.ts`) | takes `heldKeys` from `readKeys`; the key-read-lost branch remaps too; the rental attendant's `aHeld` reads `heldKeys.has("A")` (was the raw buttons: the only raw held-button reader) |
| `advanceBattleCommandPresentation` (`battleCommandPresentation.ts`) | new `dpadHoldFrames` counter; > 59 held D-pad ticks in the move menu closes it like B. `heldKeys` is threaded through `advanceFactoryRoundBattleCommand` |

Every other reader takes `newKeys` / `newAndRepeatedKeys`, so L reaches them as A with no further change.

## Tests (Tier 1, all fail with the mode off)

- `tests/keyRepeat.test.ts`: 7 L = A unit tests (new L is A; held L remaps; held L + D-pad breaks the repeat; L + A and A + D-pad repeat on 40 / 45 / 50; `newAndRepeatedKeys` unremapped; no aliasing of the two sets).
- `tests/btn1LEqualsA.test.ts`: one session-level test per screen family (draft rental menu, battle intro / room / action menu, swap list) plus the move-menu D-pad hold (not closed at 59 ticks, closed at the 60th).

## ROM proof (engine vs ROM, `npm run compare`, Battle Scene OFF)

| Window | Frames | Result |
|---|---|---|
| Draft rental A-menu opened with L (`draft-menu-L`) | 38 | 38 / 38 (negative control without the rule differs) |
| Swap picker, every A replaced by L, battle-1 play (`swap-picker-allL`) | 101 | 101 / 101 |
| Held L + DOWN: one cursor move, no repeat (`held-L-down`) | 170 | 170 / 170 |
| Held L + A + DOWN: repeat every 5 from frame 83 (`held-LA-down`) | 170 | 170 / 170 |
| Held A + DOWN: repeat (`held-A-down`) | 170 | 170 / 170 |
| Move menu, DOWN held 100 frames: backs out at the 60th tick (`b1-movemenu-hold-down`) | 140 | 140 / 140 (rule off: 76 / 140, diverges from frame 2062) |

Battle text / action menu is covered by the swap-picker play and the Tier-1 battle test; the round driver (`tools/audio/romRoundDriver.py`) still skips L when `buttonMode == 2` and was not changed.

## Census

Census 0..199 on both scenes (`lsd194Census.sh` + `rst197CensusDelta.py --digest`) against `sv-20261219/census-final/{on,off}-19b62b2a5`: flat events identical 200 / 200, segmentation identical 200 / 200, 0 command changes, byte-identical shards 2 / 2 (OFF 62,478 commands, ON 63,813). The census drives no key input at all (it replays battle resolution), so it never presses L.

## What the website must know

- **The website is in the NORMAL button mode (btn2): L is a plain L, Q / the pad's L button do nothing but L.** Nothing in the draft, battle or swap reads L. The public package (`mountFactoryGame`, `src/lib.ts`) always creates NORMAL sessions, so the site needs no change.
- The L = A rules below apply only to a state created with `buttonMode: "lEqualsA"`, which is what the oracle comparisons use:
  - L acts as A on every screen, exactly like the ROM's canonical save.
  - Holding L with a D-pad does not auto-repeat the cursor (the ROM bug); holding L + A does.
  - In the move menu, holding a D-pad direction for 60 or more frames backs out like B.
- Recorded games: an export without a `buttonMode` field is NORMAL. A recorded L press replays as a no-op key on this build; a game that was recorded on a btn1 build (L = A, 2026-12-21, never on the site) carries no field and would replay differently.

## btn2: the mode is chosen per state (default NORMAL)

- **Field.** `ButtonMode = "normal" | "lEqualsA"` (`src/engine/keyRepeat.ts`), held in `KeyRepeatState.buttonMode`, which is part of the engine state and is carried through every tick, reset and next-round state, so it survives `reset()`, snapshots and serialization. `createInitialState({ buttonMode })` and `new FactorySession({ buttonMode })` set it; `parseButtonMode` rejects any other name. Absent / undefined = NORMAL.
- **Both effects follow the state's mode:** the L to A remap (`readKeys`, and the lost-key-read branch in `core.ts`) and the move menu's D-pad hold counter (`core.ts` passes `heldKeys` to the battle presentation only in L = A mode, so the counter never runs in NORMAL).
- **Exports.** `SessionTrace.buttonMode` is written only as `"lEqualsA"`; a NORMAL game has no field, so every earlier export and every live export is NORMAL.
- **Public API.** `mountFactoryGame` is NORMAL always (it passes `buttonMode: undefined`, an untyped `buttonMode` in its options is ignored). The L = A mode is reachable only through `FactorySession` options, `mountFactoryGameInternal` and the dev shell (`?buttonMode=lEqualsA`). `?pokebench=1` / `window.__POKEBENCH__` and the browser test ABI follow the site: NORMAL (so a browser run plays what a visitor plays); `appTrace.ts` is a ROM comparison and asks for L = A.
- **Who asks for L = A (the oracle's canonical save is 2):** `tools/compare/appTrace.ts` (`npm run compare`), `tools/integration/{draftMenuFrames,draftActionFrames,draftHoldFrames,draftSummaryFrames,swapScreenFrames,swapVariantEngine,gapEngine,btn2EngineRows}.ts`, the frame catcher for a trace that says so, `tools/replay-session-trace.ts` for a trace that says so, and btn1's tests (`tests/keyRepeat.test.ts`, `tests/btn1LEqualsA.test.ts`). The round replay (`tools/audio/romRound*`, `soundCensusRomReplay.ts`, `tools/replay-hunt/*`) drives the battle orchestrator with raw keys and never goes through `readKeys`; the ROM driver skips L when the ROM byte is 2, so these need no mode. Soaks, `play:random`, census and the browser scripts stay NORMAL.
- **Live traces on the ROM (frame catcher).** A live player's trace has no `challenge.buttonMode`, so it is NORMAL on the engine side, and `romRun.py` writes **SaveBlock2+0x13 = 0** right after `new_session()` (read back, and noted as `button mode` in the run's staging notes); L is therefore never turned into A and a move-menu D-pad hold never reaches B on the ROM either. The alternative (leave the byte at 2 and strip L / long holds from the replay) would change the player's inputs; the byte write changes nothing the player did. `makeTrace.mjs` marks `"lEqualsA"` only on synthetic traces that press L or hold the move-menu D-pad 60+ frames. `../oracle` is not touched.
- **Tests.** `tests/btn2ButtonMode.test.ts` (L is a no-op in draft, battle and swap; a 100-frame D-pad hold keeps the move menu open; the mode survives ticks, reset and trace export; the public mount is NORMAL), `tests/keyRepeat.test.ts` (NORMAL block), btn1's tests with the option on (unchanged assertions).
