# qak247: Quick Attack / Aerial Ace opponent-attacker clip sweep (evidence only)

Worker report, 2026-11-04, branch `worker/integration-20261104-044203`, code base `04c8ea71e` (tree `f552b62ea`).
No `src/` change. Oracle: Battle Scene ON (:8012 profile; probes are independent direct-mGBA runs of the same ROM, as agi245 did).
Follow-up to `docs/agi245-scout.md` section 3 ("Quick Attack and Aerial Ace ... worth doing as a follow-up").

## Answer

**Yes. The 74-row clip is wrong in the live Scene ON path for Quick Attack and Aerial Ace opponent attackers, but the damage is small (a few to ~175 px per move, only on rows 74-82, never the Agility-sized slice).** The ROM does not clip these moves at all. Replacing the live-field clip with 160 (no clip) gives **0 px on every frame of 87 of the 88 completed runs** (the exception, opponent RATTATA Quick Attack, has a different residual that is identical at 74 and at 160; see "Not the clip"). The tall-sprite species the supervisor worried about (CROBAT, MASQUERAIN, SCYTHER) are in fact exact under 74; the exposed species are the ones whose lunge puts pixels on rows 74-82 outside the player healthbox's footprint.

## Source proof that the ROM has no clip

- `data/battle_anim_scripts.s:2731-2746` (Move_QUICK_ATTACK) and `:4350-4365` (Move_AERIAL_ACE): the only attacker-side commands are `monbg`, `setalpha 12, 8`, `AnimTask_TranslateMonEllipticalRespectSide` (sprite x2/y2 offsets, `battle_anim_mon_movement.c:410`) and `AnimTask_TraceMonBlended`. No window, mask, or clip command exists in either script.
- `AnimTask_TraceMonBlended_Step` (`src/battle_anim_utility_funcs.c:231-246`) clones the attacker as an ordinary OBJ with a blend and sets its priority to 2 (`task->data[0] ? 1 : 2`, arg0 = ANIM_ATTACKER = 0). Nothing clips it; the only thing that covers the lunging sprite's lower rows is the player healthbox OBJ (priority 0). That is the same mechanism agi245 proved for Agility.
- Our code uses an absolute screen row 74 for the live field (`battleScene.ts:49525-49528` Quick Attack, `:51164-51167` Aerial Ace: `liveField ? OPPONENT_BATTLE_TERRAIN_VISIBLE_BOTTOM : attackerCorner.y + 55`, constant `battleSceneCanonical.ts:391` = 74). 74 equals PIDGEOTTO's corner row (19) + 55, i.e. it is the Pidgeotto calibration promoted to a constant.
  The clip feeds three calls per body: `eraseSpriteFootprint` of the rest sprite, `drawSpriteSheetClippedBelow` for the moving sprite and each afterimage.

## Method

1. Stage (`mechanicLab`, seed 305419897, trainerId 50, same as the agi245 scenarios): opponent = the species at L50, IV31, nature 0, moves x4 = Quick Attack (98) or Aerial Ace (332); player = ONIX L50, IV 31 except **speed IV 0** (so the opponent acts first for Aerial Ace too), moves x4 = Splash (150). Trace: A x2, 30 idle, A x2, 700 idle. Gender follows the species ratio (genderless / female-only species staged with a legal gender and the same gender in the fixture's healthbox field). Staging sketch (`/tmp/qak247/stage.py`, scratch):
```python
#!/usr/bin/env python3
"""qak247 stager: opponent <opp-species-id> uses <move> x4 vs player ONIX (speed IV 0) Splash x4. usage: stage.py out.json oppId move"""
import json,sys
out,opp,move=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
SS={x['id']:x for x in json.load(open('<workspace>/src/data/gen/species-stats.json'))['species']}
def gen(sp):
    r=SS[sp]['genderRatio']; return "genderless" if r==255 else "female" if r==254 else "male"
def mon(sp,moves,spd=31):
    return {"species":sp,"level":50,"nature":0,"ivs":{"hp":31,"attack":31,"defense":31,"speed":spd,"spAttack":31,"spDefense":31},
     "evs":{k:0 for k in("hp","attack","defense","speed","spAttack","spDefense")},"moves":moves,"ppUps":[0]*4,"item":0,"abilitySlot":0,"friendship":0,"gender":gen(sp),"shiny":False}
d={"schemaVersion":1,"mode":"mechanicLab","profile":"battle-scene-on","level":50,"challengeNum":0,"battleNum":0,"trainerId":50,
 "playerSetIds":[191,158,188],"opponentSetIds":[156,157,185],"seed":305419897,
 "overrides":{"parties":{"player":[mon(95,[150]*4,0)]*3,"opponent":[mon(opp,[move]*4)]*3}},
 "trace":{"segments":[{"frames":2,"buttons":["A"]},{"frames":30,"buttons":[]},{"frames":2,"buttons":["A"]},{"frames":700,"buttons":[]}],"captureFrames":[0,1]}}
json.dump(d,open(out,'w'))
```
2. Probe (`/tmp/qak247/moveProbe.py`, a trimmed `tools/compare/agilityProbe.py`): BattleLab, RGB frames while `engine.currentMove` is the move; the body window is the frames where `gAnimScriptActive` and `sBattleAnimScriptPtr` lies in `Move_QUICK_ATTACK..Move_RAGE` / `Move_AERIAL_ACE..Move_IRON_DEFENSE`, through the first inactive frame. Windows: Quick Attack 33 frames, Aerial Ace 50 frames for every species (the same lengths as the `prep7-*` dense windows); the start frame varies by species (77-83 when the opponent moves first). In 12 Aerial Ace runs (AGGRON, ARMALDO, ARON, CRAWDAUNT, CUBONE, LEDYBA, PSYDUCK, REGISTEEL, TOGETIC, TROPIUS, URSARING, ZUBAT; start frame 312-317) the opponent is slower than the staged ONIX, so ONIX's Splash body runs first and Aerial Ace is the scenario's second body. The live render was still staged as a first body (no `precedingBodies`) and is exact at 160 for all of them, so the sprite rows do not depend on that.
3. Live render: `renderBattleResolutionLiveView(liveView(fixture, age))` for age 0..N-1 against the ROM RGB at frame start+age, full 240x160 compared, fixture HP from the probe's first window frame. Clip variants were produced on a **scratch copy** of `src/` + `tools/integration` under `/tmp/qak247/exp` whose only difference is `QAK_CLIP` overriding the two clip lines (unset = production 74; `160` = no clip). The worktree `src/` is untouched (`git status` clean apart from this doc and the staging JSON).
4. Control: opponent PIDGEOTTO (the 74 calibration species) is 0 px at 74 and at 160 for both moves, so the harness itself is exact.

Species selection: all 79 Factory carriers (`battle-frontier-mons.json`, 87 species x move pairs) plus LEDYBA. **LEDYBA is not a Quick Attack or Aerial Ace carrier** (its Factory set is Psybeam / Agility / Baton Pass / Light Screen); it was staged anyway as the calibration reference. 88 of 89 runs completed; the only miss is Aerial Ace TYRANITAR (probe: body not observed; not investigated, the lane has 52 other Aerial Ace runs). Note that the opponent rest-sprite bottom is row 71 for essentially every species, so every opponent can lunge past 74; the species that are exposed depend on which columns of the sprite reach rows 74-82 outside the healthbox.

## Headline results (opponent attacker vs player ONIX)

Per species x move: frames with diffs / window, total px, and whether the residual is the clip (removing the clip gives 0 px = yes).

| move | species | role | frames diff at 74 | px at 74 | rows | px at 160 | residual is the clip? |
|---|---|---|---|---|---|---|---|
| Quick Attack | PIDGEOTTO | calibration control | 0 / 33 | 0 | - | 0 | n/a (exact) |
| Quick Attack | SWELLOW | ordinary species (also carries Aerial Ace) | 1 / 33 | 6 | 74-75 | 0 | yes |
| Quick Attack | RAIKOU | tall (corner row 8), low feet | 9 / 33 | 106 | 74-76 | 0 | yes |
| Quick Attack | SCIZOR | tall (corner row 8) | 8 / 33 | 56 | 74-76 | 0 | yes |
| Quick Attack | COMBUSKEN | tall (corner row 9) | 0 / 33 | 0 | - | 0 | n/a (exact) |
| Quick Attack | ABSOL | tall (corner row 8) | 0 / 33 | 0 | - | 0 | n/a (exact) |
| Quick Attack | LEDYBA (not a carrier) | calibration reference | 1 / 33 | 1 | 74 | 0 | yes (age 9, one pixel at x=138 y=74, the same pixel agi245 saw for Agility) |
| Aerial Ace | PIDGEOTTO | calibration control | 0 / 50 | 0 | - | 0 | n/a (exact) |
| Aerial Ace | SWELLOW | ordinary species | 1 / 50 | 6 | 74-75 | 0 | yes |
| Aerial Ace | SLAKING | large | 9 / 50 | 175 | 74-79 | 0 | yes |
| Aerial Ace | TROPIUS | tall (corner row 8) | 8 / 50 | 124 | 74-76 | 0 | yes |
| Aerial Ace | MANTINE | wide | 9 / 50 | 103 | 74-81 | 0 | yes |
| Aerial Ace | METAGROSS | large | 2 / 50 | 75 (max 53 in one frame) | 74-82 | 0 | yes |
| Aerial Ace | SCEPTILE | tall (corner row 8) | 2 / 50 | 74 (max 41) | 74-82 | 0 | yes |
| Aerial Ace | SCIZOR | tall (corner row 8) | 7 / 50 | 49 | 74-76 | 0 | yes |
| Aerial Ace | CROBAT | tallest (corner row 2) | 0 / 50 | 0 | - | 0 | n/a (exact) |
| Aerial Ace | MASQUERAIN | tallest (corner row -1) | 0 / 50 | 0 | - | 0 | n/a (exact) |
| Aerial Ace | SCYTHER | tall (corner row 8) | 0 / 50 | 0 | - | 0 | n/a (exact) |
| Aerial Ace | LEDYBA (not a carrier) | calibration reference | 1 / 50 | 1 | 74 | 0 | yes (age 10, one pixel at x=138 y=74) |

Also compared on the first 14 species run (what a "corner row + 55" clip, the legacy-path formula, would give on the live field, with corner row = `spriteCenter.y - 32` from the field art): it is far worse for every species except PIDGEOTTO (where it equals 74) and LEDYBA (e.g. SWELLOW 1,775 px, SCIZOR 4,860 px, RAIKOU 8,310 px, CROBAT 3,388 px over the window), so the Agility-style corner clip must not be used for these moves.

### Aggregate over all runs

| move | runs | runs with diffs at 74 | px at 74 (clip-class only) | px at 160 |
|---|---|---|---|---|
| Quick Attack | 35 | 10 clip-class (+ RATTATA, below) | 212 | 0 (RATTATA separate: 14,739 at both) |
| Aerial Ace | 53 | 26 | 870 | 0 |

All clip-class residuals lie on **rows 74-82** and in two column zones: x about 120-139 (left of the player healthbox's left edge, read as x about 136 from a crop) and x about 220-231 (near its right edge, about 226). Pixels of the lunging sprite or its afterimages that land on those rows and columns are drawn by the ROM and are removed by our clip; everywhere else on rows 74+ the healthbox covers them in both, which is why many tall species are exact.
Frame ranges are short: Quick Attack ages 8-25, Aerial Ace ages 9-27 (the lunge's lowest / outermost ages). Largest single frames: MANTINE 58 px, METAGROSS 53 px, SLAKING 45 px, SCEPTILE 41 px, ARCANINE 28 px (full tables below).

## Not the clip: opponent RATTATA Quick Attack

RATTATA is the one run where removing the clip changes nothing: 25 / 33 frames, 14,739 px at both 74 and 160, all on rows 41-73 (bbox x 139-214), starting at age 8 (ages 0-7 exact) and settling to a constant 401-410 px for ages 21-32. The side-by-side at age 14 (`/tmp/qak247/rattata14.png`, scratch) shows the same three-copy layout at 1x; the difference is in sprite pixels of the main copy. It is a RATTATA-specific presentation difference unrelated to the clip (cause not diagnosed). It needs its own investigation; it is out of scope for this step and is not covered by the proposed fix.

## Existing fixtures under both clips (harness `liveAdapterFramebuffer.ts` on the scratch copy, two fresh probes each)

| fixture | production 74 | clip 160 |
|---|---|---|
| prep7-aerial-ace-opponent (PIDGEOTTO) | 50/50, 0 px | 50/50, 0 px |
| prep7-quick-attack-opponent (PIDGEOTTO) | 33/33, 0 px | 33/33, 0 px |
| altspecies3-aerial-ace-opponent-delibird | 50/50, 0 px | 50/50, 0 px |
| altspecies3-aerial-ace-opponent-charizard | 48/50, **14 px** | **50/50, 0 px** |
| altspecies3-aerial-ace-opponent-dragonair | 48/50, **51 px** | **50/50, 0 px** |
| prep7-aerial-ace-lab-opponent (DRAGONAIR; template fixture, not an accepted/gated one; identical 4,451 px on the unmodified worktree) | 0/50, 4,451 px | 0/50, 4,400 px (unrelated mismatch) |

The charizard/dragonair 14 / 51 px are the already-recorded limit in `ANIMATION_INTEGRATION_PROGRESS.md` ("Aerial Ace with CHARIZARD/DRAGONAIR opponent attackers leaves 14/51 px at ages 10-11 on the opponent platform clip row"); this sweep shows it is the 74 clip and is fixed by 160.

## Source-proven fix for a later step (NOT applied)

Same shape as the agi245 fix. In `src/engine/battleScene.ts`:

- line 49527 (Quick Attack, `renderSceneOnMovePresentation` branch): `? (liveField ? OPPONENT_BATTLE_TERRAIN_VISIBLE_BOTTOM : attackerCorner.y + 55)` -> `? (liveField ? 160 : attackerCorner.y + 55)`
- line 51166 (Aerial Ace): the same one-token change.

Keep `OPPONENT_BATTLE_TERRAIN_VISIBLE_BOTTOM` itself (still used at `battleSceneCanonical.ts:3572` for the Fly ball, and re-exported at `battleScene.ts:1553`); update the stale comment above each line ("The opponent platform terrain's visible bottom is an absolute screen row (74)"): the ROM has no clip, the healthbox covers the feet. The legacy (non-`liveField`) path, i.e. the accepted PIDGEOTTO/ONIX staged fixtures, is unchanged (and PIDGEOTTO is exact both ways).

Suggested acceptance for that step: (a) the five existing opponent fixtures above stay exact and altspecies3 charizard/dragonair become 50/50 (their limit note can then be retired by the supervisor); (b) add hermetic receipts for at least SWELLOW (both moves), RAIKOU and SCIZOR (Quick Attack), SLAKING and METAGROSS (Aerial Ace), the staging scenarios for which are committed under `tools/integration/fixtures/qak247/` (the receipt `romFrameSha256` list still has to be generated from a fresh probe run as agi245 did); (c) typecheck, census on both scenes, `compare:differential`, full suite and build per the handoff recipe. Expected census effect: any pair with an opponent attacker using Quick Attack or Aerial Ace moves toward the ROM, nothing else (the player-side clip is already 160). Handle RATTATA Quick Attack as a separate item.

## Full results

Opponent attacker vs ONIX; "frames diff" is out of the 33-frame (Quick Attack) / 50-frame (Aerial Ace) window; rows hit = first-last differing row at the production 74 clip; px at 160 is with the scratch no-clip variant.

### Quick Attack (98), 35 runs

| species | frames diff / window | px at 74 | max px/frame | rows hit | x zones (x//10*10) | px at 160 |
|---|---|---|---|---|---|---|
| ABSOL | 0 / 33 | 0 | 0 | - | - | 0 |
| COMBUSKEN | 0 / 33 | 0 | 0 | - | - | 0 |
| CYNDAQUIL | 0 / 33 | 0 | 0 | - | - | 0 |
| ELECTRIKE | 1 / 33 | 1 | 1 | 74-74 | 130 | 0 |
| ELEKID | 0 / 33 | 0 | 0 | - | - | 0 |
| GLIGAR | 0 / 33 | 0 | 0 | - | - | 0 |
| HITMONTOP | 0 / 33 | 0 | 0 | - | - | 0 |
| ILLUMISE | 0 / 33 | 0 | 0 | - | - | 0 |
| LEDYBA | 1 / 33 | 1 | 1 | 74-74 | 130 | 0 |
| MANECTRIC | 0 / 33 | 0 | 0 | - | - | 0 |
| PIDGEOTTO | 0 / 33 | 0 | 0 | - | - | 0 |
| PIDGEY | 0 / 33 | 0 | 0 | - | - | 0 |
| PIKACHU | 0 / 33 | 0 | 0 | - | - | 0 |
| PLUSLE | 0 / 33 | 0 | 0 | - | - | 0 |
| PONYTA | 0 / 33 | 0 | 0 | - | - | 0 |
| RAICHU | 0 / 33 | 0 | 0 | - | - | 0 |
| RAIKOU | 9 / 33 | 106 | 13 | 74-76 | 130,220 | 0 |
| RAPIDASH | 0 / 33 | 0 | 0 | - | - | 0 |
| RATICATE | 2 / 33 | 8 | 7 | 74-75 | 130 | 0 |
| RATTATA | 25 / 33 | 14739 | 1119 | 41-73 | 130,140,160 | 14739 |
| SCIZOR | 8 / 33 | 56 | 7 | 74-76 | 220 | 0 |
| SENTRET | 0 / 33 | 0 | 0 | - | - | 0 |
| SHIFTRY | 0 / 33 | 0 | 0 | - | - | 0 |
| SMEARGLE | 0 / 33 | 0 | 0 | - | - | 0 |
| SNEASEL | 0 / 33 | 0 | 0 | - | - | 0 |
| SURSKIT | 1 / 33 | 6 | 6 | 74-77 | 130 | 0 |
| SWELLOW | 1 / 33 | 6 | 6 | 74-75 | 130 | 0 |
| TAILLOW | 0 / 33 | 0 | 0 | - | - | 0 |
| TORCHIC | 0 / 33 | 0 | 0 | - | - | 0 |
| TREECKO | 1 / 33 | 2 | 2 | 74-74 | 130 | 0 |
| VAPOREON | 0 / 33 | 0 | 0 | - | - | 0 |
| VOLBEAT | 0 / 33 | 0 | 0 | - | - | 0 |
| VULPIX | 1 / 33 | 2 | 2 | 74-74 | 130 | 0 |
| WINGULL | 0 / 33 | 0 | 0 | - | - | 0 |
| ZANGOOSE | 2 / 33 | 24 | 20 | 74-76 | 120,130 | 0 |

### Aerial Ace (332), 53 runs

| species | frames diff / window | px at 74 | max px/frame | rows hit | x zones (x//10*10) | px at 160 |
|---|---|---|---|---|---|---|
| ABSOL | 0 / 50 | 0 | 0 | - | - | 0 |
| AERODACTYL | 1 / 50 | 3 | 3 | 74-74 | 130 | 0 |
| AGGRON | 8 / 50 | 23 | 3 | 74-75 | 130,220 | 0 |
| ALTARIA | 0 / 50 | 0 | 0 | - | - | 0 |
| ARCANINE | 2 / 50 | 35 | 28 | 74-79 | 120,130 | 0 |
| ARMALDO | 2 / 50 | 15 | 13 | 74-75 | 120,130 | 0 |
| ARON | 0 / 50 | 0 | 0 | - | - | 0 |
| ARTICUNO | 1 / 50 | 3 | 3 | 74-74 | 130 | 0 |
| CHARIZARD | 2 / 50 | 14 | 8 | 74-76 | 130 | 0 |
| CHARMELEON | 0 / 50 | 0 | 0 | - | - | 0 |
| CRAWDAUNT | 9 / 50 | 26 | 4 | 74-75 | 130,220 | 0 |
| CROBAT | 0 / 50 | 0 | 0 | - | - | 0 |
| CROCONAW | 1 / 50 | 6 | 6 | 74-75 | 130 | 0 |
| CUBONE | 0 / 50 | 0 | 0 | - | - | 0 |
| DELIBIRD | 0 / 50 | 0 | 0 | - | - | 0 |
| DRAGONITE | 0 / 50 | 0 | 0 | - | - | 0 |
| DUGTRIO | 2 / 50 | 20 | 19 | 74-77 | 120,130 | 0 |
| FERALIGATR | 1 / 50 | 7 | 7 | 74-74 | 130 | 0 |
| GLIGAR | 0 / 50 | 0 | 0 | - | - | 0 |
| GOLDUCK | 0 / 50 | 0 | 0 | - | - | 0 |
| JUMPLUFF | 0 / 50 | 0 | 0 | - | - | 0 |
| KANGASKHAN | 2 / 50 | 23 | 16 | 74-77 | 130 | 0 |
| LATIAS | 0 / 50 | 0 | 0 | - | - | 0 |
| LATIOS | 0 / 50 | 0 | 0 | - | - | 0 |
| LEDYBA | 1 / 50 | 1 | 1 | 74-74 | 130 | 0 |
| MANTINE | 9 / 50 | 103 | 58 | 74-81 | 120,220 | 0 |
| MASQUERAIN | 0 / 50 | 0 | 0 | - | - | 0 |
| METAGROSS | 2 / 50 | 75 | 53 | 74-82 | 120 | 0 |
| MOLTRES | 1 / 50 | 15 | 15 | 74-77 | 130 | 0 |
| NIDOQUEEN | 1 / 50 | 12 | 12 | 74-75 | 130 | 0 |
| NIDORINA | 0 / 50 | 0 | 0 | - | - | 0 |
| NOCTOWL | 0 / 50 | 0 | 0 | - | - | 0 |
| PELIPPER | 0 / 50 | 0 | 0 | - | - | 0 |
| PIDGEOT | 1 / 50 | 10 | 10 | 74-76 | 130 | 0 |
| PIDGEOTTO | 0 / 50 | 0 | 0 | - | - | 0 |
| PORYGON2 | 0 / 50 | 0 | 0 | - | - | 0 |
| PSYDUCK | 0 / 50 | 0 | 0 | - | - | 0 |
| REGISTEEL | 0 / 50 | 0 | 0 | - | - | 0 |
| SALAMENCE | 0 / 50 | 0 | 0 | - | - | 0 |
| SCEPTILE | 2 / 50 | 74 | 41 | 74-82 | 120 | 0 |
| SCIZOR | 7 / 50 | 49 | 7 | 74-76 | 220 | 0 |
| SCYTHER | 0 / 50 | 0 | 0 | - | - | 0 |
| SLAKING | 9 / 50 | 175 | 45 | 74-79 | 120,220 | 0 |
| SNEASEL | 0 / 50 | 0 | 0 | - | - | 0 |
| SWELLOW | 1 / 50 | 6 | 6 | 74-75 | 130 | 0 |
| TOGETIC | 0 / 50 | 0 | 0 | - | - | 0 |
| TREECKO | 1 / 50 | 2 | 2 | 74-74 | 130 | 0 |
| TROPIUS | 8 / 50 | 124 | 19 | 74-76 | 120,220 | 0 |
| TYPHLOSION | 1 / 50 | 14 | 14 | 74-75 | 130 | 0 |
| URSARING | 1 / 50 | 11 | 11 | 74-75 | 130 | 0 |
| YANMA | 0 / 50 | 0 | 0 | - | - | 0 |
| ZANGOOSE | 2 / 50 | 24 | 20 | 74-76 | 120,130 | 0 |
| ZUBAT | 0 / 50 | 0 | 0 | - | - | 0 |

## Reproduction notes

- Scratch tooling lives in `/tmp/qak247` (`stage.py`, `moveProbe.py`, `render.ts`, `sweep.sh`, `exp/`); it may be gone. `render.ts` is a copy of the agi245 `render.ts` with a per-band diff summary and the `QAK_CLIP` env switch; `moveProbe.py` is `agilityProbe.py` cut down to RGB + hp + window detection.
- One probe run is ~8 s, one render ~3 s; the full 88-run sweep took ~20 min of wall clock in foreground chunks.
- Committed staging scenarios (6): `tools/integration/fixtures/qak247/mechanic-{quick-attack,aerial-ace}-opponent-<species>-player-onix.json` (SWELLOW both, RAIKOU, SCIZOR for Quick Attack; SLAKING, METAGROSS for Aerial Ace). Run them with the stager's trace via `tools/run-mgba-probe.py <out.json> -- <mgba python> <probe> <scenario> <out.json> <rgb-dir> ...` using any probe that records RGB per frame while `currentMove` is the move (for example `tools/probe/run-battle-lab-rgb.py`, then take the window above).
- Not run (per the step's constraints): `npm test`, vitest, build, typecheck, census, soaks. Gates run: see the final message.

## Receipts (qak249)

Test-only follow-up to the qak248 fix (`f5ab0f107`). Two hermetic Scene-ON ROM receipts, built the agi245 way from the committed staging scenarios under `tools/integration/fixtures/qak247/`:

| fixture | window | frames | qak247 residual at the old 74 clip | now |
|---|---|---|---|---|
| `tools/compare/fixtures/aerial-ace-opponent-slaking-player-onix.json` | 79..128 | 50 | 9 / 50 frames, 175 px, rows 74-79 | 50 / 50, 0 px |
| `tools/compare/fixtures/quick-attack-opponent-raikou-player-onix.json` | 80..112 | 33 | 9 / 33 frames, 106 px, rows 74-76 | 33 / 33, 0 px |

- Probe: `tools/compare/moveBodyProbe.py` (the qak247 scratch `moveProbe.py`, ROOT resolved from the file). Run with the mGBA venv: `PYTHONPATH=/srv/pokebench/vendor/libmgba-py /srv/pokebench/vendor/mgba-venv/bin/python tools/compare/moveBodyProbe.py <scenario> <out.json> <rgb-dir> <Move_START> <Move_END> <moveId>` (the fixtures' `probeArgs` hold the last three).
- Each fixture records `romFrameSha256` per age (sha256 of the 240x160 RGB frame), and `evidenceSha256` / `secondFreshEvidenceSha256`, the sha256 of the probe output JSON from two independent fresh runs (identical for both species).
- `tests/animation/quickAttackAerialAceOpponentClip.test.ts` renders every age with `renderBattleResolutionLiveView` and requires 0 mismatched frames. The fixture's `qak247Residual74` block records the pre-fix numbers (the 74 clip would mismatch; no clip gives 0 px); no `src/` change was made and no test re-injects the old clip.

## rqa1 (ISSUES #194: opponent RATTATA Quick Attack above the clip row)

**Cause.** The renderers placed the attacker at `spriteCorner + speciesFrontIdleRestOffset` for the whole move. `AnimTask_TranslateMonElliptical` writes the battler's `x2` / `y2` absolutely (`battle_anim_mon_movement.c:442-445`, `ends x2 = y2 = 0`), so once the ellipse task runs the species' front-idle rest (+1 x for RATTATA and ONIX, 0 for every other ported family) is replaced, not added to. The renderers kept drawing +1 for the rest of the body: a 1 px column shift of the whole attacker, rows 41-73. Site: `renderSceneOn_QUICK_ATTACK` / `renderSceneOn_AERIAL_ACE` in `src/engine/battleScene.ts` (`attackerCorner`, previously built from `attackerIdle` unconditionally). Why the 87 earlier runs were 0 px: their species have a 0 rest offset.

**Fix.** `attackerRestReplaced` on the Quick Attack / Aerial Ace animation state: Quick Attack from age 52 (`QUICK_ATTACK_FIRST_TRAVEL_AGE`; the monbg BG copy lags the OBJ, so age 51 still shows the rest), Aerial Ace from age 50 (travel first age - 1; the attacker is a plain OBJ because `monbg` is on the target). The live renderers then use rest 0/0 from that age. Presentation only: no kernel, RNG or event-order change.

**Numbers (Scene ON, fresh oracle runs, 2 identical runs each).**

| case | window | before | after |
|---|---|---|---|
| RATTATA Quick Attack vs ONIX | 81..113 | 25 / 33 frames, 14,739 px | 33 / 33, 0 px |
| ONIX Quick Attack vs ONIX | 78..110 | 25 / 33, 37,430 px | 33 / 33, 0 px |
| RATTATA Aerial Ace vs ONIX | 79..128 | 42 / 50, 20,902 px | 50 / 50, 0 px |
| ONIX Aerial Ace vs ONIX | 76..125 | 42 / 50, 53,203 px | 50 / 50, 0 px |

Existing fixtures `prep7-aerial-ace-opponent`, `prep7-quick-attack-opponent` and `altspecies3-*` re-ran exact (their species have rest 0).

**Siblings, and how they were found.** Species: `speciesFrontIdleRestOffset` enumerated over every species, only RATTATA (RAPID_H_HOPS) and ONIX have a nonzero x2 among the ported families, so the two species staged are the whole species-data-driven set. Moves: the script moves whose attacker runs `AnimTask_TranslateMonElliptical` (Quick Attack, Aerial Ace measured; Agility, Tail Whip, Swords Dance, Double-Edge, Outrage, Rolling Kick, Faint Attack, Wing Attack, Counter, Vital Throw, Petal Dance, Wrap, Steel Wing and others NOT staged for RATTATA / ONIX). Of the real Factory sets only RATTATA Quick Attack is exposed.

**Receipts / test.** Four ROM receipts `tools/compare/fixtures/{quick-attack,aerial-ace}-opponent-{rattata,onix}-player-onix.json` (per-age `romFrameSha256`, two fresh `evidenceSha256`), staging scenarios under `tools/integration/fixtures/qak247/`, and `tests/animation/opponentIdleRestEllipseAttacker.test.ts` (0 mismatched frames for all four, plus the 51/52 and 49/50 boundaries). The test fails (6) without the src fix.

**Open remainder.** The ROM leaves attacker x2 at 0 after these bodies, but moves 98 and 332 are absent from `LIVE_BATTLER_X2_MOVE_TABLE.attacker` (`src/engine/liveBattlerX2History.ts`), so the history fallback still carries +1 into a LATER body for RATTATA / ONIX. Not ROM-verified here; recorded in ISSUES.md #194.

Gates: `npm run typecheck`, importer set of the four changed src files (997 files, 0 failed), `npm run test:gate` (361 files, 2851 tests) all green.


## rqa2 (ISSUES #194 remainder, #152 idle-rest attacker class / Audit 13 / Audit 14)

**Question.** For an opponent attacker that rests at x2 = +1 (only RATTATA and ONIX), which bodies replace that rest (the ROM writes x2 / y2 absolutely or zeroes it) and which leave it, and does each renderer follow? Scene ON, `tools/integration/rqa2Stage.py` (mechanicLab `overrides.parties`, 3 legal mons per side, opponent = the move x4, player ONIX / MURKROW with Splash), `tools/compare/rqa2Case.sh` (two fresh mGBA probes, dense window), per-age compare against `renderBattleResolutionLiveView`.

**Rules found.**
- ROM: only Quick Attack (98) and Aerial Ace (332) end the attacker at x2 = 0 among the real RATTATA / ONIX moves (Hyper Fang, Pursuit, Swagger, Bind, Dragon Breath, Rock Slide, Sandstorm keep x2 = 1). `src/engine/liveBattlerX2History.ts` attacker `zeroed` list now has 98 and 332.
- A body that never writes the attacker's x2 keeps the +1 for the whole window; renderers that drew `spriteCorner` alone were 1,091 px per frame off. The shared fix is `liveOpponentAttackerRest(liveField, view.attacker)` (`src/engine/battleScene.ts`, before `renderSceneOn_SWIFT`), added to the attacker draw; bodies with a first absolute write gate it by age (`state.age < N`): Body Slam age-1 < 36, Brick Break display age < 76, Double-Edge `ELLIPSE_FIRST_AGE + 1` (was +2, the Audit 14 row 33), Attract `age - 2 < 4`, Bind age < 3, Dragon Rage age < 1, Tickle < 95, Flame Wheel < 114, Steel Wing < 111, and the early-age set Slam 11, Secret Power / Submission / Mud Shot / Low Kick / Metal Sound 8, Tail Whip 2, Hydro Pump / Rolling Kick 11, Hi Jump Kick 10, Howl 6, Water Spout 13.
- Dragon Breath, Swift, Tail Glow, Aurora Beam, Tri Attack, Reflect, Magical Leaf, Leech Seed, Crabhammer: the rest added in the attacker draw (`battleScene.ts`).

**Audit rows.** Audit 13 ONIX rows: Body Slam, Brick Break and Attract were renderer defects (fixed); Flamethrower has a different cause (ARBOK control 116 / 192 frames bad). Audit 14 Double-Edge row 33: fixed (off-by-one rest age).

**Numbers (frames bad / frames, px; before = same ROM frames, current code minus the fix; after = 0 px, two fresh probes identical).**

| case | before | after |
|---|---|---|
| RATTATA Quick Attack body 2 | 8 / 33, 3,280 px | 0 |
| RATTATA Aerial Ace body 2 | 8 / 50, 3,280 px | 0 |
| RATTATA Swagger after Quick Attack | 161 / 161, 70,269 px | 0 |
| RATTATA Dragon Breath | 87 / 87, 35,296 px | 0 |
| ONIX Dragon Breath | 87 / 87, 94,312 px | 0 |
| RATTATA Dragon Rage | 1 / 150, 410 px | 0 |
| ONIX Body Slam | 37 / 107, 40,241 px | 0 |
| ONIX Brick Break | 78 / 151, 85,098 px | 0 |
| ONIX Double-Edge (Audit 14 row 33) | 1 / 141, 1,091 px | 0 |
| ONIX Attract | 6 / 435, 6,546 px | 0 |
| ONIX Bind ages 0..2 | 3 / 3, 3,273 px | 0 |
| ONIX Swift | 80 / 80, 87,107 px | 0 |
| ONIX Tail Glow | 203 / 203, 217,296 px | 0 |
| ONIX Aurora Beam | 216 / 216, 235,656 px | 0 |
| ONIX Tri Attack | 284 / 284, 302,064 px | 0 |
| ONIX Reflect | 79 / 79, 85,356 px | 0 |
| ONIX Magical Leaf | 182 / 182, 193,067 px | 0 |
| ONIX Leech Seed | 141 / 141, 153,553 px | 0 |
| ONIX Crabhammer | 105 / 105, 114,555 px | 0 |
| Block | 146 | 146 / 146, 159,286 px | 146 / 146, 0 px |
| Whirlwind | 83 | 83 / 83, 90,553 px | 83 / 83, 0 px |
| Pin Missile | 93 | 93 / 93, 101,463 px | 93 / 93, 0 px |
| Leaf Blade | 224 | 224 / 224, 244,384 px | 224 / 224, 0 px |
| Vice Grip | 42 | 42 / 42, 45,822 px | 42 / 42, 0 px |
| Sweet Kiss | 159 | 159 / 159, 173,469 px | 159 / 159, 0 px |
| Needle Arm | 108 | 108 / 108, 117,828 px | 108 / 108, 0 px |
| Ember | 63 | 63 / 63, 68,733 px | 63 / 63, 0 px |
| Fire Spin | 104 | 104 / 104, 113,464 px | 104 / 104, 0 px |
| Lick | 73 | 73 / 73, 79,643 px | 73 / 73, 0 px |
| Comet Punch | 37 | 37 / 37, 40,367 px | 37 / 37, 0 px |
| Scratch | 26 | 26 / 26, 28,366 px | 26 / 26, 0 px |
| Constrict | 79 | 79 / 79, 86,189 px | 79 / 79, 0 px |
| Cut | 43 | 43 / 43, 46,913 px | 43 / 43, 0 px |
| Triple Kick | 37 | 37 / 37, 40,367 px | 37 / 37, 0 px |
| Blaze Kick | 78 | 78 / 78, 85,098 px | 78 / 78, 0 px |
| Psybeam | 160 | 160 / 160, 174,087 px | 160 / 160, 0 px |
| Water Gun | 116 | 116 / 116, 126,491 px | 116 / 116, 0 px |
| Acid | 136 | 136 / 136, 148,111 px | 136 / 136, 0 px |
| Torment | 177 | 177 / 177, 182,283 px | 177 / 177, 0 px |
| Bubble Beam | 239 | 239 / 239, 259,549 px | 239 / 239, 0 px |
| Mega Drain | 218 | 218 / 218, 231,722 px | 218 / 218, 0 px |
| Absorb | 194 | 194 / 194, 206,037 px | 194 / 194, 0 px |
| Giga Drain | 230 | 230 / 230, 244,380 px | 230 / 230, 0 px |
| Heal Bell | 261 | 261 / 261, 266,207 px | 261 / 261, 0 px |
| Calm Mind | 101 | 101 / 101, 107,507 px | 101 / 101, 0 px |
| Flash | 64 | 64 / 64, 62,250 px | 64 / 64, 0 px |
| Roar | 104 | 104 / 104, 125,015 px | 104 / 104, 0 px |
| Scary Face | 190 | 83 / 190, 89,067 px | 190 / 190, 0 px |
| Growth | 63 | 63 / 63, 75,543 px | 63 / 63, 0 px |
| Night Shade | 228 | 228 / 228, 417,615 px | 228 / 228, 0 px |
| Vine Whip | 28 | 28 / 28, 30,548 px | 28 / 28, 0 px |
| Arm Thrust | 55 | 55 / 55, 60,005 px | 55 / 55, 0 px |
| Double Slap | 34 | 34 / 34, 37,094 px | 34 / 34, 0 px |
| Reversal | 173 | 173 / 173, 187,350 px | 173 / 173, 0 px |
| Rock Throw | 87 | 87 / 87, 94,917 px | 87 / 87, 0 px |
| Tickle | 205 | 95 / 205, 76,983 px | 205 / 205, 0 px |
| Flame Wheel | 170 | 114 / 170, 112,066 px | 170 / 170, 0 px |
| Secret Power | 102 | 8 / 102, 8,728 px | 102 / 102, 0 px |
| Slam | 54 | 11 / 54, 12,001 px | 54 / 54, 0 px |
| Submission | 124 | 8 / 124, 8,728 px | 124 / 124, 0 px |
| Tail Whip | 77 | 2 / 77, 2,182 px | 77 / 77, 0 px |
| Mud Shot | 144 | 8 / 144, 8,728 px | 144 / 144, 0 px |
| Hydro Pump | 141 | 11 / 141, 12,001 px | 141 / 141, 0 px |
| Hi Jump Kick | 91 | 10 / 91, 10,910 px | 91 / 91, 0 px |
| Rolling Kick | 55 | 11 / 55, 12,001 px | 55 / 55, 0 px |
| Low Kick | 33 | 8 / 33, 8,728 px | 33 / 33, 0 px |
| Howl | 102 | 6 / 102, 6,546 px | 102 / 102, 0 px |
| Metal Sound | 85 | 8 / 85, 8,728 px | 85 / 85, 0 px |

**Residuals (not rest; documented in ISSUES #152).** The broad opponent-ONIX scan (122 moves, one probe each) leaves: bespoke-draw renderers (Agility, Swords Dance, Yawn, Teeter Dance, Pain Split, Heat Wave, Leer, Glare, Haze, Dragon Dance, Rapid Spin), moves where adding the rest is not enough (Smokescreen, Acid Armor, Iron Defense, Sonic Boom, Cross Chop), a shared 38-frame metallic-shine residual of up to 77 px (Iron Tail, Metal Claw, Steel Wing, Poison Tail, Iron Defense; it was hidden behind the rest), non-rest residuals (Eruption, Headbutt, Dizzy Punch, Overheat, Extreme Speed, Super Fang, Sky Uppercut, Frustration, Shadow Punch, Focus Punch, Dynamic Punch, Bind from age 3, Pursuit 710 px at the target, Hyper Voice one frame), and 24 moves that would not stage (RNG activation or illegal staging). Only ONIX was scanned broadly; RATTATA (rest 410 px) has receipts for Quick Attack, Aerial Ace, Swagger, Dragon Breath, Dragon Rage.

**Receipts / test.** 68 receipts `tools/compare/fixtures/rqa2-*.json` (per-age `romFrameSha256`, two fresh `evidenceSha256`, `rqa2ResidualBeforeFix`), scenarios `tools/integration/fixtures/rqa2/`, `tests/animation/opponentIdleRestAttackerBodies.test.ts` (fails without the src fixes: 49 of the 138 tests fail with the scan-batch fixes reverted).

**Existing fixtures** still exact: rqa1's four receipts, prep7-*, altspecies3-*, sbs4 / mtr17 / liveShadowRows x2-history tests, Brick Break / Bind / Attract / Dragon Rage / Aurora / Crabhammer / Leech Seed / Magical Leaf / Reflect tests.

**Harness papercuts.** The dense window starts a few frames before live age 0 (offset 0..12 per move; the scan tries each); `moveBodyProbe.py` handled only the first body (now an optional NTH argument); `sAnimMoveIndex` reads 0 for some bodies; Attract staging needs opposite genders; the static attacker-rest scan over-reports.


## rqa3 (ISSUES #194 / #152 remainder: bespoke opponent-attacker draws, the metallic shine corner, Water Spout, RATTATA scan)

**Question.** rqa2 left bespoke-draw renderers (no shared attacker helper), a shared 38-frame shine residual and Water Spout age 12. Scene ON, same staging as rqa2 (`tools/integration/rqa2Stage.py`, `tools/compare/rqa2Case.sh`, `moveBodyProbe.py`, opponent = the move x4 vs Splash ONIX), two fresh mGBA probes per receipt, per-age compare against `renderBattleResolutionLiveView`.

**Rules found (all presentation only; `liveOpponentAttackerRest(liveField, battler)` = the species front-idle rest, RATTATA / ONIX x2 = +1, else 0).**
- A body that never writes the attacker's x2/y2 keeps the rest for the whole window, a body whose first absolute write is `AnimTask_TranslateMonElliptical` (`battle_anim_mon_movement.c:359`) / `AnimTask_SwayMon` (`:751`) / the shared affine tasks replaces it, and the monbg BG copy and displayed OAM trail that write by a few rows. The age gates are measured, not derived: Agility `state.age < 5`, Swords Dance `< 8` (its age-0 enemy shadow is now gated on `elevatedEnemyShadowSpecies`), Yawn `< 6`, Teeter Dance `< 9` (8 left 1,083 px), Pain Split `< 17`, Steel Wing `< 111`, Water Spout launch draw `< 13`; Heat Wave, Leer, Glare, Haze, Smokescreen, Sonic Boom, Cross Chop, Iron Defense, Acid Armor and the Dragon Dance / Rapid Spin monbg copies take the rest ungated. Sites: `renderSceneOn_AGILITY`, `_SWORDS_DANCE`, `_YAWN`, `_TEETER_DANCE`, `_PAIN_SPLIT`, `_HEAT_WAVE`, `_LEER`, `_GLARE`, `_HAZE`, `_DRAGON_DANCE`, `_RAPID_SPIN`, `_SMOKESCREEN`, `_ACID_ARMOR`, `_IRON_DEFENSE`, `_SONIC_BOOM`, `_CROSS_CHOP`, `_WATER_SPOUT` in `src/engine/battleScene.ts` (grep `liveOpponentAttackerRest`).
- Metallic shine mask corner (Iron Tail, Metal Claw, Steel Wing, Poison Tail; Iron Defense likewise): the shine is cut from the attacker's drawn corner, so it must include the rest. This was the shared 38-frame residual (4 x 33 / 26 px bands, 1,282 px).
- Leer: `AnimLeer` places the sprite at the attacker's `BATTLER_COORD_Y_PIC_OFFSET` minus 12 (`battle_anim_effects_3.c:1468-1473`), species dependent; `leerAtAge(age, side, attackerCenterY)` (`src/animation/leer.ts`) now takes it from the attacker's `animationCenter.y` (`sceneOnPresentation.ts`).
- Wrap: `AnimTask_TranslateMonEllipticalRespectSide` (`battle_anim_mon_movement.c:410`) writes x2 absolutely, so the opponent attacker's rest is gone from state age 2 (`renderSceneOn_WRAP`, `attackerIdle`).
- Bind: in the live field the body age already counts the two RunTasks rows, so the staged `age - 2` framebuffer lag drew the sway and the squeeze two rows late; lag is 0 for `liveField` (`renderSceneOn_BIND`). The best-shift analysis gave ROM sway(age) exactly at every sampled age.
- Pursuit (RATTATA): no src change. `AnimTask_ShakeTargetBasedOnMovePowerOrDmg` amplitude is `clamp(gAnimMovePower / 12, 1, 16)` (`battle_anim_mon_movement.c:971`); the harness default `request.power` 0 gave amplitude 1, the ROM runs `gBattleMovePower` 40 (amplitude 3). The receipt carries `requestFields.power = 40`.

**Numbers (frames bad / frames, px; before = the same ROM frames on the pre-rqa3 source `3ae9eca01`; after = 0 px, two fresh probes identical).**

| case (opponent ONIX vs player ONIX unless noted) | window | before | after |
|---|---|---|---|
| Agility | 87 | 5 / 87, 5,455 px | 0 |
| Swords Dance | 70 | 8 / 70, 8,899 px | 0 |
| Yawn | 213 | 6 / 213, 6,546 px | 0 |
| Teeter Dance | 169 | 9 / 169, 9,811 px | 0 |
| Pain Split | 81 | 17 / 81, 18,157 px | 0 |
| Heat Wave | 168 | 168 / 168, 180,286 px | 0 |
| Leer | 70 | 70 / 70, 90,134 px | 0 |
| Glare | 213 | 213 / 213, 231,309 px | 0 |
| Haze | 202 | 202 / 202, 179,422 px | 0 |
| Dragon Dance | 142 | 103 / 142, 109,679 px | 0 |
| Acid Armor | 119 | 105 / 119, 87,010 px | 0 |
| Iron Defense | 101 | 101 / 101, 109,067 px | 0 |
| Iron Tail | 135 | 38 / 135, 1,282 px | 0 |
| Metal Claw | 154 | 38 / 154, 1,282 px | 0 |
| Steel Wing | 197 | 38 / 197, 1,282 px | 0 |
| Poison Tail | 187 | 38 / 187, 1,282 px | 0 |
| Water Spout | 278 | 1 / 278, 1,065 px | 0 |
| Bind | 42 | 34 / 42, 65,264 px | 0 |
| Wrap | 38 | 36 / 38, 38,714 px | 0 |
| RATTATA Pursuit (power 40 staging) | 103 | 10 / 103, 7,100 px (power 0) | 0 |
| Rapid Spin | 130 | 80 / 130, 50,704 px | 8 / 130, 172 px (open) |
| Smokescreen | 125 | 125 / 125, 318,567 px | 75 / 125, 183,291 px (open) |
| Sonic Boom | 52 | 52 / 52, 57,728 px | 28 / 52, 1,125 px (open) |
| Cross Chop | 88 | 88 / 88, 97,796 px | 20 / 88, 1,788 px (open) |

RATTATA scan (species 19, one probe each; its real Factory moves): Hyper Fang 0 / 107, Swagger 0 / 161, Quick Attack 0 / 33 were already exact; Pursuit above.

**Open remainder.**
- Rapid Spin: 8 frames (ages 41, 43, 45, 47, 114, 116, 118, 120), 172 px, rows 12-15 at the top of the monbg copy. A fixed row cutoff does not fit (the best cut is 12..16 per frame), so it is scanline-DMA vs task timing; not modelled. Elevation origin (`AnimTask_RapinSpinMonElevation`, y 40 vs 42) was ruled out.
- Smokescreen (ONIX attacker, generic probe): ROM(age) = ours(age) for age <= 48 and ours(age + 1) for age >= 49 (one-frame skip; the probe window has 124 frames against the reducer's 125 rows). Cause unknown.
- Sonic Boom: wave position exact (shift 0,0); 25 px per wave frame at the blended affine wave's edge. Re-snapshotting `nonObjTarget2` after the attacker made it worse.
- Cross Chop: 20 frames (ages 11-26, 54-57), 1,788 px; the X-sign hand outlines at the target swap gray 82 / 206 (cause unknown).

**Receipts / test.** 20 receipts `tools/compare/fixtures/rqa3-*.json` (per-age `romFrameSha256`, two fresh `evidenceSha256`, `rqa2ResidualBeforeFix`), scenarios `tools/integration/fixtures/rqa2/mechanic-*.json`, entries appended to `CASES` in `tests/animation/opponentIdleRestAttackerBodies.test.ts`. Nineteen fail on the pre-rqa3 source (the Pursuit receipt is a staging pin and passes either way).

**Harness papercuts.** `rqa2Case.sh` hard-coded `.integration/evidence/rqa2` (now `EVROOT`); a scan writes its staging scenarios into the committed `tools/integration/fixtures/rqa2/`; the aligned offset differs per move (Iron Defense 1, Metal Claw 4, Poison Tail 7); `renderSceneOn_RAPID_SPIN` has no `liveField` parameter; the generic probe's window (Smokescreen 124 frames) differs from the dedicated probes.

## rqa4 (idle-rest target gates: an opponent RATTATA / ONIX TARGET, front-idle rest x2 +1)

The live adapters declined (scene-off static fallback) whenever the TARGET was an opponent RATTATA or ONIX. The ROM keeps the rest until the first absolute x2 / y2 write (ShakeMon / ShakeMon2 / ...); after that the rest is lost, for the OAM and the monbg scroll alike (BG X = 32 - (x + x2)); relative writers (AnimTask_ExtremeSpeedImpact) keep it. Each gate was lifted only where the render reached 0 px on the Scene ON oracle (`bin/oracle --profile battle-scene-on`) against two fresh probes (`mechanicLab` `overrides.parties`). Scene ON presentation only; no rule, damage, RNG or event-order change.

| Move (attacker) | Target | Rows | Declined fallback | Gate lifted, rest not modelled | Now |
|---|---|---|---|---|---|
| Revenge (HITMONLEE) | ONIX / RATTATA | 145 | 228,641 / 144,677 px | 99,435 / 37,733 | 0 px |
| Extrasensory (NUZLEAF) | RATTATA | 161 | 3,079,241 | 4,920 | 0 px |
| Shock Wave (PIKACHU) | RATTATA | 267 | 3,858,585 | 26,670 | 0 px |
| Superpower (MACHAMP) | ONIX / RATTATA | 248 | 1,185,030 / 1,014,822 | 223,777 / 84,114 | 0 px |
| Psywave (ALAKAZAM) | ONIX / RATTATA | 205 | already live | n/a | 0 px (pinned) |
| Fury Cutter first body (SCYTHER) | ONIX / RATTATA | 43 | 31,105 / 12,648 | 16,365 / 6,150 | 0 px |
| Overheat (CHARIZARD) | ONIX / RATTATA | 230 | 3,364,740 / 3,483,836 | 117,724 / 44,247 | 0 px |
| Will-O-Wisp (NINETALES) | ONIX / RATTATA | 214 | 276,676 / 143,949 | 174,971 / 63,695 | 0 px |
| Pursuit (UMBREON, power 40) | ONIX / RATTATA | 103 | 1,646,021 / 1,728,909 | 64,369 / 24,190 | 0 px |
| Extreme Speed (DRAGONITE) | ONIX / RATTATA | 320 | 5,344,823 / 5,623,921 | 737,699 / 684,760 | 0 px |
| Psych Up (ALAKAZAM) | ONIX / RATTATA | 179 | 3,024,336 / 3,114,649 | 195,289 / 73,390 | 0 px |

**Mechanisms.** OAM-row moves (Fury Cutter, Will-O-Wisp, Pursuit) build two hardware row sets (the rest attr and a rest-free `battlerObject`) and switch at the shake's first write (Fury Cutter age 15, Pursuit age 47, Will-O-Wisp `fireStart`), holding the rest in the monbg hofs until then; Pursuit's shake task also takes the live x2 as its initial offset. Overheat holds the target x2 until ShakeMon's write at age 107. Superpower and Extrasensory/Shock Wave carry the rest in the target OAM / monbg scroll base (the `liveSuperpowerInputs` cache key now includes the rest). Psych Up needed only the target OBJ draw at the rest (the gate removed; the rest holds all body). Extreme Speed: the impact task ADDS to x2 (starts at the rest, final return stops at x2 0), so it ends one callback sooner; `waitforvisualfinish` then releases the dust and the reappear task one frame earlier and the restore fade one frame earlier again (the bg scroll and the impact keep the raw age), 320 ROM rows versus 321 without the rest.

**Left declined, with the measured residual.**
- Extrasensory with an ONIX target: 3,693 px over 46 ages, the top-row scanline-buffer rows (not modelled).
- Shock Wave with an ONIX target: Ground-immune, no body exists to probe.
- Nightmare (sleeping target) and Spit Up (Stockpile counter): the mechanicLab stager cannot build those histories; not measured.
- Ice Ball (needs the Rollout counter history), Curse, and every gate on the ATTACKER-rest side: not attempted. Revenge, Fury Cutter, Overheat, Will-O-Wisp, Pursuit and Psych Up with an ONIX / RATTATA ATTACKER still decline.
- Extreme Speed with an ONIX / RATTATA attacker still declines; the lift covers the target rest only.

**Receipts / test.** `tools/compare/fixtures/rqa4-*.json` (per-age `romFrameSha256`, two fresh `evidenceSha256`, `rqa4ResidualBeforeFix`), scenarios `tools/integration/fixtures/rqa4/mechanic-*.json`, `CASES` in `tests/animation/idleRestTargetBodies.test.ts` (per-age sha256 equality of render and ROM). Adapter tests updated: `fury99FuryCutterCounters`, `livePrep16MoveAdapters` (Overheat, Psych Up), `liveExtremeSpeedMementoAdapters`.

**Gates (tested code commit `18132ebdc`, tree `ae6ad0376e0c683ae83945b92c5a8c983d9de7f9`).** Census seeds 0..199 Scene ON vs `census-m0/on-3bef207b8`: flat events identical 200/200, 63,877 commands unchanged, byte-identical shards 2/2. `npm run typecheck` exit 0. Importer set of the 11 changed src files: 1,105 files PASS in 45 batches. `npm run test:gate` 361 files / 2,852 tests pass. A live adapter is not whole-playable arbitrary-history exactness: each lift is exact for the probed first body / pairing only.

**Harness papercuts.** `rqa4Case.sh` / `lsc1bCase.sh` hide probe errors behind `>/dev/null 2>&1`; the stager does not write `requestFields.power` (Pursuit read 0 and the shake amplitude was 1 px off until the receipt carried `{"power":40}`); species ids differ from the national dex above 251; the case script's scenario dir is hard-coded per step; the stager cannot build Stockpile / Nightmare histories; a sed edit hit the wrong near-duplicate line twice (Will-O-Wisp / Fury Cutter).

## rqa5 (idle-rest gates, attacker side and Extrasensory with an ONIX target)

**Attacker-side gates.** Only ONIX and RATTATA have a non-zero front-idle rest (x2 +1, opponent front sprite only; player back sprites rest at 0). The attacker-side declines therefore matter only for an ONIX / RATTATA attacker. Every move those two can legally run in the Factory pool already has a live body at 0 px (the rqa2 / rqa3 receipts); no attacker-rest gate is reachable with a legal set, so none was lifted and none needed probing.

**Extrasensory with an ONIX target: lifted (first body, opponent target).** `liveExtrasensoryInputs` now accepts a target x2 rest for ONIX as well as RATTATA. The 3,693 px residual was the top-row scanline buffer: the monbg target uses per-scanline HOFS buffers and rows up to a per-age row L show the PRECEDING bank (a DMA hand-off versus the main-loop load); the existing `splitScanout` constant (row 28, stage 2) is the same mechanism with a fixed L. For an ONIX target (sprite rows 12..29) L varies per age; the measured values are the `FIRST_BODY_HANDOFF_ROW` table in `src/animation/extrasensory.ts` (ages 43..117, applied only for `targetSpecies === "ONIX"`, opponent side, first body so `scanoutSplitRow !== false`). Staged on the Scene ON oracle with `rqa4Case.sh` (3 legal mons per side, NUZLEAF attacker, two fresh probes with identical evidence): `tools/compare/fixtures/rqa5-extrasensory-player-nuzleaf-opponent-onix.json`, 161 rows, **0 px**. Before: the declined scene-off fallback differed by 3,006,011 px; with the gate lifted and the plain model, 3,693 px. Tier-1 test `tests/animation/rqa5Bodies.test.ts` fails without the change (all ages differ) and passes with it; the existing `extrasensoryReducer` / `extrasensoryActualCore` pins hold because the table is ONIX-only.

**Measured limits (not claimed).** The table is measured for one attacker (NUZLEAF). STANTLER against ONIX leaves about 2,028 px over ages below 143 (the table is attacker-dependent) and its 162-row tail is the independent lateLag harness issue; EXPLOUD against ONIX shows 2,801 px from age 0 (not investigated). Later bodies (`scanoutSplitRow === false`) do not use the table and are unmeasured. The adapter therefore claims ONIX-target exactness for the probed NUZLEAF first body only.

**Left declined.**
- Ice Ball (SPHEAL / SEALEO / DELIBIRD): needs Random2 shard words, the rollout counter history and the known-entry allocator; `liveIceBallInputs` declines any non-zero rest. Not staged within the time box.
- Curse: the non-Ghost body requires zero attacker rests (`liveCurseStatsInputs`); no legal ONIX / RATTATA user was found; the Ghost branch is still unsupported.
- Shock Wave with an ONIX target (Ground-immune, no body), Nightmare, Spit Up (stager cannot build the histories), and Extrasensory with an ONIX target for STANTLER / EXPLOUD or later bodies.

**Gates (tested code commit `10a3a40a0`, tree `6bd8dff394b9ad0eee60cb0c539852873bcac602`).** Census seeds 0..199 Scene ON vs `census-m0/on-3bef207b8`: flat events identical 200/200, 63,877 commands unchanged, byte-identical shards 2/2. `npm run typecheck` exit 0. Importer set of the 2 changed src files: 16 batches PASS. `npm run test:gate` 361 files / 2,852 tests pass. Extrasensory, idle-rest and rqa5 body tests: 52 passed.

**Harness papercuts.** `rqa4Case.sh` hard-coded its scenario directory (now `SCDIR`); comparing probe windows needs an alignment scan because the dense window starts a few frames before live age 0 (`tools/integration/rqa5Compare.ts`); a `rm -f` glob deleted two tracked rqa2 scenarios (restored from git).

## rqa6 (ISSUES #194 opponent-ONIX attacker remainder, #148 x2 history after Return / Razor Wind)

**Fixed (opponent ONIX attacker, Scene ON, two fresh probes identical, 0 px).**

| Body | Frames bad before / total | px before | after | Mechanism |
|---|---|---|---|---|
| Sonic Boom (MAGNETON) | 28 / 52 | 1,125 | 0 | The wave edge was a constant measured for MAGNETON. `sonicBoomProjectileMatrix` (`src/animation/sonicBoom.ts`) now derives the rotation matrix from the attacker/target positions through `ArcTan2Neg` (battle_anim_effects_3.c AnimSonicBoomProjectile / battle_anim_utility_funcs.c), so the opponent-ONIX angle is source-derived. |
| Cross Chop (opponent ONIX) | 20 / 88 | 1,788 | 0 | The two hands' overlap order comes from the live free-slot `sSpriteOrder` (`handOnTop` in `sceneOnPresentation.ts`, case 238 in `liveMoveAnimation.ts`, `renderSceneOn_CROSS_CHOP`), not a fixed order. |

**Measured residuals (no production change; classified, not fitted).**
- Smokescreen (opponent ONIX attacker): one ROM display is skipped at age 49. ROM frame i equals render age i for i <= 48 and age i+1 afterwards (rom49 452 px against age 49, 0 px against age 50); the ROM window has 124 frames against 125 rows, and the impact frames hold 3/4/5 rows against 3/5/5 in the Koffing-attacker receipts. The skip depends on the attacker, so it is a CPU-load lag frame, the D4 class of `docs/faithful-timing.md`. Not modelled; a table fitted to one attacker would be wrong for another.
- Rapid Spin (opponent ONIX attacker): 8 / 131 frames, 172 px (ages 41,43,45,47,114,116,118,120; rows 12-15 of the monbg copy). `AnimTask_RapinSpinMonElevation` (battle_anim_effects_3.c:1749 / 1833) writes both `gScanlineEffectRegBuffers` while the HBlank DMA is already running, so rows above a line S still show the previous tick's bank. S moves 12..16 from frame to frame (S=14 leaves 6 bad / 94 px, S=15 leaves 8 bad / 94 px), so no fixed policy is exact. D4 scanline-write phase; it only matters for an opponent ONIX because its band clamps at row 7. Not modelled.
- Both receipts keep `acceptance.status = pending` and carry an `rqa6Residual` block.

**#148: the x2 history no longer falls back to the species rest after Return or a Razor Wind pair.** `liveBattlerX2History.ts` classified the target role of Razor Wind 13, Return 216 and Dive 291 as `mixed` (unknown), so every later opponent ONIX / RATTATA frame used the species rest (+1) even though the ROM had zeroed it.
- Return 216: the target class follows `gAnimFriendship` (`AnimTask_GetReturnPowerLevel`, battle_anim_effects_3.c:5060): above 91 (ReturnStrong / ReturnStrongest) the absolute shake zeroes the target, at or below 91 it keeps, and an event without a friendship stays unknown. The move-body event now carries the request's friendship (the kernel passes `attackerBattler.friendship`, `battleScriptHitChainOpcode.ts:2303`); `fixtureBattlerX2Input` replays it from `precedingBodies[].friendship`. Factory mons are friendship 255.
- Razor Wind 13: now follows the two-turn rule already used for unmeasured moves (even turn = charge keeps the target, odd turn = strike zeroes it).
- Dive 291 stays `mixed`: it has no Scene ON live animation in the fixture harness ("Sprite order unknown for DIVE"), so a ROM receipt cannot be built and no proof is claimed.

| Receipt | Frames bad before / total | px before | after |
|---|---|---|---|
| Return body 2, DRAGONAIR (player) vs ONIX (opponent), friendship 255 | 68 / 282 | 74,188 | 0 |
| Razor Wind body 3 (charge after a charge/strike pair), NUZLEAF vs ONIX | 46 / 46 | 50,186 | 0 |

The Razor Wind body 3 receipt sets `messageLines: ["", ""]`: a charge turn prints `STRINGID_EMPTYSTRING3` (BattleScript_FirstChargingTurn), so the ROM text box is empty while the animation plays.

**ISSUES lines.** #194: Sonic Boom and Cross Chop are fixed; Smokescreen and Rapid Spin stay open as measured D4 residuals (above). #148: the Return and Razor Wind fall-backs are fixed. Still open: move-0 status bodies, Dive (unmodelled, no probe), unmodelled general/status animations, the party menu and an undrained resolution.

**Receipts / tests.** `tools/compare/fixtures/rqa6-*.json` (per-age `romFrameSha256`, two fresh `evidenceSha256`, `rqa2ResidualBeforeFix`, `precedingBodies`), scenarios `tools/integration/fixtures/rqa6/` and the staged ones beside the rqa4 ones; `CASES` in `tests/animation/rqa6Bodies.test.ts` (per-age sha256 equality of render and ROM; the Return and Razor Wind cases fail against the previous tracker), `tests/animation/sonicBoom.test.ts`, and the new Return / Razor Wind / friendship cases in `tests/liveBattlerX2History.test.ts`.

**Gates (tested code commit `f370a6f68`, tree `1d4964c85fd09a31c97a34fca9820e15c2af38fd`).** Census seeds 0..199 Scene ON vs `census-m0/on-7bd299e36`: flat events identical 200/200, 63,877 commands unchanged, byte-identical shards 2/2. `npm run typecheck` exit 0. Importer set of the 5 changed src files (sceneOnPresentation, sonicBoom, battleScene, liveBattlerX2History, liveMoveAnimation): 1,110 files PASS in 45 batches. `npm run test:gate` 361 files / 2,852 tests pass. The adapter tests that import the tracker (idleRestTargetBodies, opponentIdleRestAttackerBodies, rqa5Bodies, liveAnchor2MoveAdapters, liveSbs4PostStrike, scf117, rsl141, tmr136, sae135, sar131, sad133, substitute*, fix122) pass.

**Harness papercuts.** `lsd194Census.sh` returns 0 through a `| tail` and hides the real exit status (use a redirect); `rqa4Stage.py` accepts any numeric species id without complaint (274 is OLD_UNOWN_X, NUZLEAF is 299) and the probe then runs the wrong mon; the stager sets no friendship (`stage148.py` forces 255); a charge-turn probe needs `messageLines: ["", ""]` by hand; `liveView` throws for moves without a sprite-order plan (Dive), so such bodies cannot be compared at all; the case script's receipt keeps `acceptance: pending` until `tools/integration/rqa6/finalize.py` is run.
