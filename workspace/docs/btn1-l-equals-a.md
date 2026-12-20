# btn1: the canonical save's L = A button mode (ISSUES #246)

The oracle's canonical save has `SaveBlock2.optionsButtonMode == 2` (`OPTIONS_BUTTON_MODE_L_EQUALS_A`). The ROM remaps L to A in `ReadKeys`; the engine used to ignore L. The engine now models the mode exactly, in one place, with the mode as a named constant (`CANONICAL_BUTTON_MODE_L_EQUALS_A` in `src/engine/keyRepeat.ts`), not a user option. No public API change.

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

## Tests (Tier 1, all fail with the constant off)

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

- **Q and the pad's L button now act as A**, on every screen (draft, battle text and menus, swap), exactly like the ROM's canonical save.
- Holding L with a D-pad does not auto-repeat the cursor (the ROM bug); holding L + A does.
- In the move menu, holding a D-pad direction for 60 or more frames backs out like B.
- Recorded games that pressed L replay differently from this build on; the ENGINE_BUILD changes.
