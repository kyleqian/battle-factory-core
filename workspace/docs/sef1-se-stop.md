# sef1: the ROM's `stop SE_SUPER_EFFECTIVE` before the Focus Band animation (fcs12 st69)

Labs + measurement only (Scene ON, `src/` untouched). **Confirmed and localized; very likely no audible difference, only a missing event row.**

## What the ROM does

- fcs12's t26222-on st69 (ROM frame 21417): SE 14 `SE_SUPER_EFFECTIVE` (`PlaySE12WithPanning`, pan -64), then at 21488 (**71 frames later**) `stop 14` (player SE1, `via IsBattleSEPlaying`) and, the same frame, SE 171. Ours: SE 14 at 20929, SE 171 at 20999 (70 frames), no stop row.
- **SE 171 (`SE_M_DRAGON_RAGE`) is not a Dragon Rage move here.** It is the first SE of `General_FocusBand` (`data/battle_anim_scripts.s:10502`, `playsewithpan SE_M_DRAGON_RAGE`): the text in that window is "FEAROW hung on using its FOCUS BAND!" (ROM frame 21611). The foe's Thunder was a super-effective KO that the Focus Band survived.
- The stop is `IsBattleSEPlaying` (`battle_gfx_sfx_util.c:554-571`), called by `PlayerHandleBattleAnimation` / `OpponentHandleBattleAnimation` before `playanimation B_ANIM_FOCUS_BAND`: while SE1 / SE2 is still playing it returns TRUE and the controller waits; after 29 TRUE polls (`soundTimer < 30`) it calls `m4aMPlayStop(&gMPlayInfo_SE1)` and `(&gMPlayInfo_SE2)` and lets the animation start. The effectivenesssound SE 14 is 88 rows long (seg127: 18 / 73 / 88 rows for SE 12 / 13 / 14). So the stop fires exactly when the poll starts less than 59 rows (88 - 29) after SE 14. In st69 the poll started about 42 rows after it (inferred: 71 - 29; the target's HP bar had little to drain), and the lab below reproduces the 71.
- It is not an m4a priority rule of the SE's song header: `se_super_effective` and `se_m_dragon_rage` are both `MUSIC_PLAYER_SE1`, priority 1 (`sound/song_table.inc:23,180`), and an equal-priority start preempts on its own. The stop is the battle controller's cap, and it is logged because the probe hooks `m4aMPlayStop`.

## Labs (Scene ON, ROM probe + engine, `labCompare.sh --kinds se,stop --ignore-ids ''`)

`tools/battle-lab/sef1_gen.py SEED f`: Machamp lv 50 [False Swipe, Cross Chop] vs a lv 5 Rattata holding a Focus Band (item 196). Turn 1 False Swipe leaves the Rattata at 1 hp, turn 2 Cross Chop (Fighting vs Normal, SE 14) is a KO the Focus Band can hold off at 10%; a 1 hp target means the HP bar drains nothing, so the poll starts early. Seeds 1-36 searched in the ROM: the turn-2 hold-on happened for seeds 25, 28, 30 (labs `sef1-f-s25 / s28 / s30`, ROM starts in `labRomStarts.json`).

| lab | ROM SE 14 | ROM `stop 14` | ROM SE 171 | engine SE 14 | engine stop | engine SE 171 | gap SE14 -> SE171 (ROM / engine) |
|---|---|---|---|---|---|---|---|
| sef1-f-s25 | 1295 | 1366 | 1366 | 1295 (+0) | none (missing) | 1365 (-1) | 71 / 70 |
| sef1-f-s28 | 1295 | 1366 | 1366 | 1295 (+0) | none | 1365 (-1) | 71 / 70 |
| sef1-f-s30 | 1295 | 1366 | 1366 | 1295 (+0) | none | 1365 (-1) | 71 / 70 |

The lab reproduces st69 (71 / 70 frames, stop on the SE 171 frame); DAMAGE `same` (1 hp change) on all three. Only the SE 13 / 14 / 171 and stop rows were read from the tables (turn 1's SE 13 is +1); the rest of each table was not examined.

Controls where the poll starts late (the HP bar drains, age >= 59): `sef1-4-s1` (Machamp Cross Chop vs a full-hp lv 5 Rattata + Focus Band, seed 1) and `sef1-p1-s5` (the foe's Machamp vs the player's lv 5 Rattata + Focus Band, seed 5): ROM SE 14 -> SE 171 = **88 frames, no stop row** (the SE ran out before the 30th poll). ROM-only (engine RNG does not reproduce the hold-on in these two).

## Does our audio event model have an SE stop?

- **The model has it**: `SoundEvent.kind "stop"` with `id` + `player` (`src/audio/soundEvents.ts`), `player.ts stop()` releases the SE if that song is live on its slot (`m4aSongNumStop` path), and the engine already emits SE stops: the quiet-BGM restores (`moveAnimSounds.ts:196`, `stopSe`) and the turn-trap animations (`TURN_TRAP_STOP`, `moveAnimSounds.ts:471`).
- **No emitter for the IsBattleSEPlaying cap.** The engine models the gate's *timing* (`seGateFrames`, seg127 / sgs134 / sag130 / itm1 `heldItemFaintSeGate.ts`: `gate = clamp(seRows - seAge, 0, 29)`), which is why SE 171 lands within 1 frame, but nowhere emits the stop when the clamp binds (`seRows - seAge > 29`) with the SE still playing.
- **Audibility: probably none.** Both SEs are on SE1 with equal priority, and `player.ts` already preempts a live SE on its slot at the next start (`preempted` counter), so ours cuts SE 14 at SE 171's frame too (the same lag and release as `stop()`). Only the logged `stop` row is missing, and that is a catcher / labCompare row (`soundScoreboard.py` does not compare stop rows at all; the fcs catcher does, hence the finding). Not verified by listening or by the audio player's offline render.

## What a fix would touch (not done)

1. A rule next to `seg127StatusSeGateRows`: `capBinds = seRows[songId] - seAge > SEG127_SE_GATE_CAP` (the unclamped value), exposed beside the gate for the Focus Band path (`seAge` for it is unmeasured; the 42 in st69 and the lab above have drain ~0, and `FIXED_ROWS` for this path would come from these labs).
2. `moveAnimSounds.ts` FOCUS_BAND branch (line 462; also every other gated general / status / stats / multi-hit animation): at launch row, when the cap bound, `emitSound({ kind: "stop", id: <last effectiveness SE>, pan: null, player: "SE1" })` on the same row as the first animation SE, as the TURN_TRAP stop does.
3. The last effectivenesssound id must be carried to the animation command (seg127 already derives `songId` from the events).
4. Pins: the three labs above (stop row at the SE 171 frame, none in the 88-frame controls). Scene OFF has no `playanimation` request for this animation, so no stop there (unmeasured here).

Not measured: the same stop in the other gated classes (status, stats-change, multi-hit; `sgs134` has ROM receipts for them but its harness logs `se` only), Scene OFF, and SE 13 (73 rows, cap binds at seAge <= 43).

## Receipts

`/tmp/sef1` (not kept); the labs and ROM starts are committed (`tools/battle-lab/sef1-*.json`, `sef1_gen.py`, `tools/compare/labRomStarts.json`). Repro: `tools/integration/labCompare.sh --scene on --ignore-ids '' --kinds se,stop sef1-f-s25`.
