#!/usr/bin/env python3
"""sbs4: tools/compare/poisonFangProbe.py with SBS4_ALL_FRAMES=1 capturing every frame (not only while currentMove == MOVE_ID), for the rows after a body."""
from __future__ import annotations
import hashlib, json, os, subprocess, sys
from pathlib import Path

if len(sys.argv) not in (4, 5):
    raise SystemExit("usage: poisonFangProbe.py <scenario> <output.json> <rgb-dir> [move-id]")
SCENARIO, OUTPUT, RGB_DIR = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
MOVE_ID = int(sys.argv[4]) if len(sys.argv) == 5 else 305
ROOT = Path(__file__).resolve().parents[2]
HARNESS = next(p for p in (ROOT, *ROOT.parents) if (p / "oracle" / "emerald_core.py").is_file())
sys.path.insert(0, str(HARNESS / "oracle"))
from battle_lab import BattleLab, validate_request  # noqa: E402
from emerald_core import EmeraldOracle  # noqa: E402

def main() -> None:
    raw_request = json.loads(SCENARIO.read_text())
    if MOVE_ID in (27, 67):
        # The callers stage the complete source-legal carrier record.  Rolling
        # Kick uses challenge-1 Hitmonlee_1; Low Kick uses the lower
        # challenge-1 Machoke_1 rather than the later Sudowoodo_2.
        pass
    elif MOVE_ID == 41:
        parties = raw_request["overrides"]["parties"]
        for side in ("player", "opponent"):
            mon = parties[side][0]
            if mon["species"] == 41:
                # Real Level-50 Factory BEEDRILL carrier: Naughty,
                # Speed/Attack, Scope Lens. Constrain all slots so either AI
                # orientation selects TWINEEDLE without decision injection.
                mon.update({"species": 15, "nature": 3, "moves": [41] * 4,
                            "item": 198})
                mon["evs"] = {"hp": 0, "attack": 255, "defense": 0,
                              "speed": 255, "spAttack": 0, "spDefense": 0}
    elif MOVE_ID == 44:
        parties = raw_request["overrides"]["parties"]
        for side in ("player", "opponent"):
            mon = parties[side][0]
            if mon["species"] == 41:
                # Real Level-50 Factory set 56 carrier: MEOWTH, Quirky,
                # Attack/HP. Constrain all slots so either AI side selects BITE.
                mon.update({"species": 52, "nature": 24, "moves": [44] * 4})
                mon["evs"] = {"hp": 255, "attack": 255, "defense": 0,
                              "speed": 0, "spAttack": 0, "spDefense": 0}
    elif MOVE_ID == 128:
        parties = raw_request["overrides"]["parties"]
        for side in ("player", "opponent"):
            mon = parties[side][0]
            if mon["species"] == 41:
                # Real Level-50 Factory FRONTIER_MON_SHELLDER carrier: Relaxed, SpAtk/HP; all slots CLAMP so either AI side selects it.
                mon.update({"species": 90, "nature": 7, "moves": [128] * 4})
                mon["evs"] = {"hp": 255, "attack": 0, "defense": 0,
                              "speed": 0, "spAttack": 255, "spDefense": 0}
    elif MOVE_ID == 121:
        parties = raw_request["overrides"]["parties"]
        for side in ("player", "opponent"):
            mon = parties[side][0]
            if mon["species"] == 41:
                # Chansey carrier (the T2Q seed 7342 METRONOME -> EGG BOMB user); all slots EGG BOMB so either AI side selects it.
                mon.update({"species": 113, "nature": 0, "gender": "female", "moves": [121] * 4})
    elif MOVE_ID == 198:
        parties = raw_request["overrides"]["parties"]
        for side in ("player", "opponent"):
            mon = parties[side][0]
            if mon["species"] == 41:
                # Marowak carrier (Bone Rush user); all slots BONE RUSH so either AI side selects it.
                mon.update({"species": 105, "nature": 3, "moves": [198] * 4})
    elif MOVE_ID == 158:
        parties = raw_request["overrides"]["parties"]
        for side in ("player", "opponent"):
            mon = parties[side][0]
            if mon["species"] == 41:
                mon.update({"species": 20, "nature": 3, "moves": [158] * 4})
                mon["evs"] = {"hp": 0, "attack": 255, "defense": 0,
                              "speed": 255, "spAttack": 0, "spDefense": 0}
    elif MOVE_ID == 207:
        parties = raw_request["overrides"]["parties"]
        for side in ("player", "opponent"):
            mon = parties[side][0]
            if mon["species"] == 41:
                # Real Level-50 Factory set 34: RATTATA, Docile, Attack/HP.
                mon.update({"species": 19, "nature": 6, "moves": [207] * 4,
                            "item": 187})
                mon["evs"] = {"hp": 255, "attack": 255, "defense": 0,
                              "speed": 0, "spAttack": 0, "spDefense": 0}
    request = validate_request(raw_request, "battle-scene-on")
    reference = (ROOT / "reference" / "pokeemerald").resolve()
    oracle = EmeraldOracle(reference / "pokeemerald.gba", reference / "pokeemerald.map", HARNESS / "oracle" / "bootstrap" / "factory.json")
    lab = BattleLab(oracle, "battle-scene-on")
    setup = lab.prepare(request)
    RGB_DIR.mkdir()
    sprites, matrices, tasks = oracle.symbols["gSprites"], oracle.symbols["gOamMatrices"], oracle.symbols["gTasks"]
    battler_ids = oracle.symbols["gBattlerSpriteIds"]
    faded, unfaded = oracle.symbols["gPlttBufferFaded"], oracle.symbols["gPlttBufferUnfaded"]
    se1_info, se1_tracks = oracle.symbols["gMPlayInfo_SE1"], oracle.symbols["gMPlayTrack_SE1"]
    song_table = oracle.symbols["gSongTable"]
    nm = subprocess.run(["arm-none-eabi-nm", "-a", str(reference / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout
    symbols = {line.split()[2]: int(line.split()[0], 16) | 1 for line in nm.splitlines() if len(line.split()) == 3}
    raw_symbols = {line.split()[2]: int(line.split()[0], 16) for line in nm.splitlines() if len(line.split()) == 3}
    template_names = (
        ("gBatonPassPokeballSpriteTemplate",)
        if MOVE_ID == 226 else
        ("gKarateChopSpriteTemplate", "gBasicHitSplatSpriteTemplate")
        if MOVE_ID == 2 else
        ("gSlidingKickSpriteTemplate", "gBasicHitSplatSpriteTemplate",
         "gSlideMonToOffsetSpriteTemplate",
         "gSlideMonToOriginalPosSpriteTemplate")
        if MOVE_ID in (27, 67) else
        ("gMegaPunchKickSpriteTemplate", "gBasicHitSplatSpriteTemplate")
        if MOVE_ID == 5 else
        ("gLinearStingerSpriteTemplate", "gHandleInvertHitSplatSpriteTemplate")
        if MOVE_ID == 41 else
        ("gSharpTeethSpriteTemplate", "gBasicHitSplatSpriteTemplate")
        if MOVE_ID == 44 else
        ("gClampJawSpriteTemplate", "gBasicHitSplatSpriteTemplate")
        if MOVE_ID == 128 else
        ("gEggThrowSpriteTemplate", "gExplosionSpriteTemplate")
        if MOVE_ID == 121 else
        ("gSpinningBoneSpriteTemplate", "gBasicHitSplatSpriteTemplate")
        if MOVE_ID == 198 else
        ("gWaterBubbleProjectileSpriteTemplate", "gWaterBubbleSpriteTemplate")
        if MOVE_ID == 145 else
        ("gMudsportMudSpriteTemplate",)
        if MOVE_ID == 300 else
        ("gFangSpriteTemplate",) if MOVE_ID == 158 else
        ("gBreathPuffSpriteTemplate", "gAngerMarkSpriteTemplate") if MOVE_ID == 207 else
        ("gGreenStarSpriteTemplate", "gHealingBlueStarSpriteTemplate") if MOVE_ID == 234 else
        ("gBulletSeedSpriteTemplate",) if MOVE_ID == 331 else
        ("gSmallWaterOrbSpriteTemplate",) if MOVE_ID == 346 else
        ("gSmallBubblePairSpriteTemplate", "gWaterHitSplatSpriteTemplate", "gSmallDriftingBubblesSpriteTemplate", "gHorizontalLungeSpriteTemplate") if MOVE_ID == 127 else
        ("gTwisterLeafSpriteTemplate", "gTwisterRockSpriteTemplate", "gBasicHitSplatSpriteTemplate", "gRandomPosHitSplatSpriteTemplate") if MOVE_ID == 239 else
        ("gFangSpriteTemplate", "gPoisonBubbleSpriteTemplate"))
    templates = {name: oracle.symbols[name] for name in template_names}
    task_names = ("AnimTask_ShakeMon", "AnimTask_ShakeMon_Step",
                  "AnimTask_ShakeMon2", "AnimTask_ShakeMon2_Step",
                  "AnimTask_RotateMonSpriteToSide",
                  "AnimTask_RotateMonSpriteToSide_Step",
                  "AnimTask_TranslateMonEllipticalRespectSide",
                  "AnimTask_TranslateMonElliptical",
                  "AnimTask_TranslateMonElliptical_Step",
                  "AnimTask_BlendBattleAnimPal",
                  "AnimTask_BlendColorCycle", "AnimTask_BlendColorCycleLoop",
                  "Task_FadeToBg", "AnimTask_GrowAndShrink",
                  "AnimTask_GrowAndShrink_Step")
    task_funcs = {symbols[name] for name in task_names}
    palette_tags = symbols["sSpritePaletteTags"] & ~1
    tile_tags = symbols["sSpriteTileRangeTags"] & ~1
    software_oam = symbols["gMain"] + 0x38
    visual_task_count = oracle.symbols["gAnimVisualTaskCount"]
    sound_task_count = oracle.symbols["gAnimSoundTaskCount"]
    anim_script_active = oracle.symbols["gAnimScriptActive"]
    anim_script_ptr = raw_symbols["sBattleAnimScriptPtr"]
    source_bounds = {
        "Move_KARATE_CHOP": raw_symbols["Move_KARATE_CHOP"],
        "Move_CROSS_CHOP": raw_symbols["Move_CROSS_CHOP"],
    } if MOVE_ID == 2 else {
        "Move_BATON_PASS": raw_symbols["Move_BATON_PASS"],
        "Move_PERISH_SONG": raw_symbols["Move_PERISH_SONG"],
    } if MOVE_ID == 226 else None
    def u16(a: int) -> int: return oracle.read_u8(a) | (oracle.read_u8(a + 1) << 8)
    def s16(a: int) -> int:
        v = u16(a)
        return v - 0x10000 if v >= 0x8000 else v
    def s8(a: int) -> int:
        v = oracle.read_u8(a)
        return v - 0x100 if v >= 0x80 else v
    def raw(a: int, n: int) -> str:
        return bytes(oracle.read_u8(a + i) for i in range(n)).hex()
    def sprite(slot: int) -> dict:
        base = sprites + slot * 0x44
        matrix_num = (u16(base + 2) >> 9) & 0x1f
        matrix = matrices + matrix_num * 8
        hw_matrix = 0x07000006 + matrix_num * 0x20
        return {"slot":slot,"attr0":u16(base),"attr1":u16(base+2),"attr2":u16(base+4),
                "x":s16(base+0x20),"y":s16(base+0x22),"x2":s16(base+0x24),"y2":s16(base+0x26),
                "template":oracle.read_u32(base+0x14),"callback":oracle.read_u32(base+0x1c),
                "subpriority":oracle.read_u8(base+0x43),"matrixNum":matrix_num,
                **({"invisible":bool(oracle.read_u8(base+0x3e)&4),
                     "animNum":oracle.read_u8(base+0x2a),
                     "animCmdIndex":oracle.read_u8(base+0x2b)} if MOVE_ID in (2, 226, 234) else {}),
                "matrix":{"a":s16(matrix),"b":s16(matrix+2),"c":s16(matrix+4),"d":s16(matrix+6)},
                "hardwareMatrix":{"a":s16(hw_matrix),"b":s16(hw_matrix+8),"c":s16(hw_matrix+16),"d":s16(hw_matrix+24)},
                "data":[s16(base+0x2e+i*2) for i in range(8)]}
    def battler(i: int) -> dict: return sprite(oracle.read_u8(battler_ids + i))
    def active_tasks() -> list[dict]:
        result = []
        for slot in range(16):
            base = tasks + slot * 0x28
            if oracle.read_u8(base + 4) == 0: continue
            func = oracle.read_u32(base)
            if func in task_funcs:
                result.append({"slot":slot,"func":func,"data":[s16(base+8+i*2) for i in range(16)]})
        return result
    rows = []
    started = False
    complete = False
    def capture(frame: int) -> None:
        nonlocal started, complete
        snap = lab.snapshot()
        script_ptr = oracle.read_u32(anim_script_ptr)
        script_active = bool(oracle.read_u8(anim_script_active))
        if MOVE_ID in (2, 226):
            start_name, end_name = (("Move_KARATE_CHOP", "Move_CROSS_CHOP")
                                    if MOVE_ID == 2 else
                                    ("Move_BATON_PASS", "Move_PERISH_SONG"))
            in_source = source_bounds[start_name] <= script_ptr < source_bounds[end_name]
            if not started:
                if snap["engine"]["currentMove"] != MOVE_ID or not script_active or not in_source:
                    return
                started = True
            if complete:
                return
        elif os.environ.get("SBS4_ALL_FRAMES") != "1" and snap["engine"]["currentMove"] != MOVE_ID:
            return
        active = []
        for slot in range(64):
            base = sprites + slot * 0x44
            if oracle.read_u8(base+0x3e) & 1:
                item = sprite(slot)
                if item["template"] in templates.values() or MOVE_ID in (127, 239): active.append(item)
        rgb = oracle.screen_rgb()
        (RGB_DIR / f"{frame:05d}.rgb").write_bytes(rgb)
        rows.append({"frame":frame,"sha256":hashlib.sha256(rgb).hexdigest(),
          **({"scriptPtr":script_ptr,
              "scriptOffset":script_ptr-source_bounds[start_name] if source_bounds[start_name] <= script_ptr < source_bounds[end_name] else None} if MOVE_ID in (2, 226) else {}),
          "player":snap["battlers"]["player"],"opponent":snap["battlers"]["opponent"],
          "playerSprite":battler(0),"opponentSprite":battler(1),"sprites":active,
          "tasks":active_tasks(),"fadedPalette":[u16(faded+i*2) for i in range(512)],
          "unfadedPalette":[u16(unfaded+i*2) for i in range(512)],
          "hardwarePalette":[u16(0x05000000+i*2) for i in range(512)],
          "paletteTags":[u16(palette_tags+i*2) for i in range(16)],
          "tileTags":[u16(tile_tags+i*2) for i in range(128)],
          "softwareOam":[raw(software_oam+i*8,8) for i in range(128)],
          "hardwareOam":[[u16(0x07000000+i*8+j) for j in (0,2,4)] for i in range(128)],
          "hardwareMatrices":[[s16(0x07000006+i*0x20+j)
                               for j in (0,8,16,24)] for i in range(32)],
          "visualTaskCount":oracle.read_u8(visual_task_count),
          "soundTaskCount":oracle.read_u8(sound_task_count),
          "animScriptActive":script_active,
          "se1":{"songHeader":oracle.read_u32(se1_info),"status":oracle.read_u32(se1_info+4),
                 "tracks":[{"flags":oracle.read_u8(se1_tracks+i*0x50),
                            "pan":s8(se1_tracks+i*0x50+0x14),
                            "panX":s8(se1_tracks+i*0x50+0x15)} for i in range(3)]},
          "dispcnt":u16(0x04000000),"bldcnt":u16(0x04000050),"bldalpha":u16(0x04000052),
          "bldy":u16(0x04000054),
          **({"rng2":oracle.read_u32(oracle.symbols["gRng2Value"]),
              "bg1":{"hofs":u16(0x04000014),"vofs":u16(0x04000016),"cnt":u16(0x0400000A)}} if MOVE_ID in (234, 239, 127, 331, 346) else {})})
        if MOVE_ID in (2, 226) and not script_active:
            complete = True
    frame = 0
    capture(frame)
    for segment in request["trace"]["segments"]:
        for _ in range(segment["frames"]):
            oracle.advance(segment.get("buttons", [])); frame += 1; capture(frame)
    if MOVE_ID in (2, 226) and (not rows or not complete):
        raise RuntimeError(f"move {MOVE_ID} entry through first inactive cleanup not captured")
    result = {"schema":"karate-chop-dense-evidence/v1" if MOVE_ID == 2 else "baton-pass-dense-evidence/v1" if MOVE_ID == 226 else "poison-fang-dense-evidence/v2","setup":setup,
      "templates":templates,"taskFuncs":{name:symbols[name] for name in task_names},
      "songHeaders":{"SE_M_RAZOR_WIND2":oracle.read_u32(song_table+160*8),
                     "SE_M_DOUBLE_TEAM":oracle.read_u32(song_table+135*8),
                     "SE_M_HORN_ATTACK":oracle.read_u32(song_table+166*8),
                     "SE_M_BITE":oracle.read_u32(song_table+161*8),
                     "SE_M_LEER":oracle.read_u32(song_table+192*8),
                     "SE_M_SWAGGER":oracle.read_u32(song_table+193*8),
                     "SE_M_SWAGGER2":oracle.read_u32(song_table+194*8),
                     "SE_M_TOXIC":oracle.read_u32(song_table+148*8),
                     "SE_M_MEGA_KICK":oracle.read_u32(song_table+140*8),
                     "SE_M_VITAL_THROW2":oracle.read_u32(song_table+123*8)},"frames":rows}
    if MOVE_ID in (2, 226):
        result["scriptBounds"] = source_bounds
    if MOVE_ID == 2:
        result["songHeaders"]["SE_M_COMET_PUNCH"] = oracle.read_u32(song_table+139*8)
    if MOVE_ID == 226:
        result["songHeaders"]["SE_M_BATON_PASS"] = oracle.read_u32(song_table+224*8)
    OUTPUT.write_text(json.dumps(result) + "\n")
    print(f"wrote {OUTPUT} ({len(rows)} frames; {rows[0]['frame'] if rows else '-'}..{rows[-1]['frame'] if rows else '-'})")
main()
