#!/usr/bin/env python3
"""dgo1: Scene OFF labs, a foe action ahead of the player's Dig strike (foe faster). usage: mklab.py NAME SEED FOEMOVE,FOEMOVE,.. TURNS (FS = the foe's Future Sight 248 set ahead of the strike)."""
import importlib.util, pathlib, sys
here = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("dig3mk", here.parent / "dig3" / "mklab.py")
mk = importlib.util.module_from_spec(spec); spec.loader.exec_module(mk)
if __name__ == "__main__":
    name, seed, foe = sys.argv[1], int(sys.argv[2]), [int(x) for x in sys.argv[3].split(",")]
    turns = [None] * int(sys.argv[4]) if len(sys.argv) > 4 else [None, None]
    mk.make(name, "off", [91, 91, 91, 91], foe, 0, seed, turns, player_speed=0, foe_speed=252)
# dgo1-psn-off (the d21 shape, NOT reproduced: the foe is Poison-immune so no tick): python3 -c "import mklab; mklab.mk.make('dgo1-psn','off',[92,91,92,91],[33]*4,0,1,[None,'RIGHT',None],player_speed=0,foe_speed=252)"
# dgo1-fse-off: python3 mklab.py dgo1-fse 1 248,248,248,248 4 (foe Future Sight x4: the foe's moves are deterministic in ROM and engine); dgo1-fsa-off: mklab.py dgo1-fsa 1 106,248,106,106 (the ROM foe AI diverges from the engine's: NOSEED)
