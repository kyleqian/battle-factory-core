# dcf3 -- the three dca4 DIFFERS (D1 Pokerus exit roll, D2 Lock-On absorb, D3 Protect past index 4)

Step dcf3, main/ts lane, Battle Scene OFF oracle. Source: `.integration/briefs/dca4-audit.md`. Authorized by `docs/factory-finish-scope.md`
(source-proven gameplay / RNG fixes). Evidence: `.integration/evidence/dcf3/`.

## D1 -- `RandomlyGivePartyPokerus` at battle exit

- **Source:** `reference/pokeemerald/src/pokemon.c:6078-6111` (`RandomlyGivePartyPokerus`), `6194-6224` (`PartySpreadPokerus`), both called from
  `ReturnFromBattleToOverworld` (`battle_main.c:5221-5222`, VBlank draws suppressed on that frame).
- **ROM draw sequence** (`src/engine/partyPokerus.ts`, `battleExitPokerusRoll`):
  1. `Random()`; if it is `0x4000`, `0x8000` or `0xC000` then
  2. `Random() % 6` until the slot is occupied (Factory gPlayerParty: slots 0..2 are the rentals, 3..5 empty, so a draw of 3..5 is rejected), then
  3. only if that slot's Pokerus byte is 0: `Random()` (as u8) until `(rnd2 & 7) != 0`; byte = `((rnd2 & 0xF0 ? rnd2 & 7 : rnd2) * 0x11 & 0xF3) + 1`.
  4. `PartySpreadPokerus`: `Random() % 3 == 0` spreads each strain (non-zero byte, low nibble non-zero) to the neighbours whose high nibble is 0,
     skipping the slot it just infected (`i += 1`). Slot 3 (empty) is written when slot 2 spreads, as the C does; it is never read.
  The engine drew exactly 2 at this frame (`battleExitRng.ts` age 43, `postwin.ts` `postwinRngSteps`), so after a trigger every later RNG value was off by 2-3+.
- **Party layout / state:** bytes are per raw rental slot, per challenge (`FactoryFacilityState.partyPokerus`, absent = all zero). A swap replaces a slot with a
  fresh `CreateMon` copied over it (`battle_factory_screen.c:2354`), so `chooseFactoryRoundSwap` clears that slot. The in-battle party menu restores field order, so raw
  slot == rental index. Not modelled: RTC `UpdatePartyPokerusTime` (days countdown; the lab clock does not tick the strain days in a challenge).
- **What reads the byte:** only the next exit's rolls (draw count: a slot that already has Pokerus skips the strain draw) and the summary screen's PKRS status icon
  (`pokemon_summary_screen.c:4078-4096`, `GetMonAilment`); the party menu draws no icon (`party_menu.c:4205-4220`). The icon is an unwired presentation read.
- **Change:** `core.ts` age-43 handling (terminal and postwin branches) replaces the two plain draws with the roll and stores the bytes in the orchestrator.
- **Proof (ROM):** `tools/probe/dcf3-pokerus-exit-rom.py` on `lbra-forfeit-off` (Scene OFF): the forfeit span draws nothing from frame 1 to the exit frame 291, so
  `gRngValue` poked before frame 1 is the cursor of the exit frame's first `Random()`. Five seeds from inverse-LCG search (`tests/partyPokerus.test.ts` pins them):
  non-trigger = 2 draws; trigger 0x4000 = 4 draws, byte 0x12 on slot 0; trigger 0x8000 with a rejected slot draw = 5 draws; trigger 0xC000 with a redrawn
  strain = 5 draws; trigger then spread = 4 draws and the strain on slots 1 and 2. ROM `gRngValue` after the frame and the three rentals' decrypted Pokerus bytes equal
  `battleExitPokerusRoll` in all five. The engine app (`tools/probe/lbw1-app-rng.ts` with the trace's `appRngRebase` replaced by the same cursors) equals the ROM
  `gRngValue` on every frame 250..320 in all five (`.integration/evidence/dcf3/pokerus/`).
- **Tests:** `tests/partyPokerus.test.ts` (19). Fail-without: the old code counted exactly 2 draws, the tests assert 4/5 for the trigger cases.
- **Reachability:** 3/65536 per battle exit (win, loss, forfeit): about 1 in 3,100 seven-battle challenges; the only DIFFERS with a real-play rate.

## D2 -- Lock-On / Mind Reader skipped the absorb / Destiny Bond check

- **Source:** `battle_script_commands.c:1056-1060` (`AccuracyCalcHelper`: sure-hit arm = `JumpIfMoveFailed(7, move)` then `return TRUE`),
  `1009-1025` (`JumpIfMoveFailed`: `TrySetDestinyBondToHappen`, `AbilityBattleEffects(ABSORBING)`).
- **Change:** `battleScriptHitChainOpcode.ts` (accuracycheck handler, Lock-On arm) now goes through `advancePastAccuracyCheck` like the other arms
  instead of a plain advance. `accuracycheckNoAccCalc` stays a plain advance (the C does the same).
- **Proof (ROM):** lab `tools/battle-lab/dca4-lockon-voltabsorb-off.json` (Porygon2 Lock-On then Thunderbolt into Volt Absorb Lanturn), `labCompare.sh`:
  fixed engine = prints exact 8/8, SE 0/0, damage same; before the fix = prints 6 exact + 1 offset + 1 missing, 1 extra SE, engine hit for damage that the ROM
  absorbed (`labcmp-lockon-nofix`).
- **Tests:** `tests/battleScriptHitChainOpcode.test.ts` "dcf3 D2" (4 cases: absorb heals, full HP useless arm, Destiny Bond marker, non-absorber advances with 0 draws);
  3 fail without the fix. Census / gate6 manifest regenerated; one pinned site line moved (`ability-item-parity-census.ts` `EXPECTED_RECOVERED_STRING_SITES`).
- **Reachability:** any Lock-On / Mind Reader into a Volt Absorb / Water Absorb absorber (or a Destiny Bond user) in a Factory set pool.

## D3 -- Protect success rate after 5+ consecutive uses

- **Source:** `battle_script_commands.c:719` (4-entry `sProtectSuccessRates`), `6514` (`sProtectSuccessRates[gDisableStructs[..].protectUses]`), `battle.h:75`
  (`u8 protectUses`, incremented without wrap guard).
- **Change:** `battleScriptProtectlikeOpcode.ts`: the 256-entry table is the ROM's bytes from `sProtectSuccessRates` at `0x0831c3d8` (file offset `0x31c3d8`) read as
  u16s (indices 0..3 the real table, 4 = 118 `MOVE_METRONOME` ...; extraction in the doc comment); `protectUses` wraps `& 0xff` as the u8 does.
  Recorded values: 4 -> 118, 5 -> 165, 6 -> 166, 7 -> 102, 8 -> 65534, 9 -> 68, 23 -> 65535, 24 -> 51201, 255 -> 2053. See also `docs/protectlike-oob-adjacent-byte.md`.
- **Proof:** source + the ROM bytes (not a ROM lab: a 6th consecutive Protect with a roll in (118,165] is not practical, per the audit).
- **Tests:** `tests/battleScriptProtectlikeOpcode.test.ts` "dcf3 D3" (draw == rate succeeds, rate + 1 fails; fail-without confirmed against the 4-entry fallback).
- **Reachability:** five consecutive successful Protect/Detect/Endure by one mon; practically only a player-driven chain.

## Re-verify

```sh
tools/test/vt.sh tests/partyPokerus.test.ts tests/battleScriptHitChainOpcode.test.ts tests/battleScriptProtectlikeOpcode.test.ts
sh tools/integration/labCompare.sh dca4-lockon-voltabsorb-off   # prints exact 8/8
python3 tools/run-mgba-probe.py --force OUT.json -- python3 tools/probe/dcf3-pokerus-exit-rom.py tools/compare/traces/lbra-forfeit-off.json OUT.json 1 320 <cursor>
```
