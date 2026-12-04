#!/usr/bin/env python3
"""rcp1: self-check of labCompare.rom_prints (one-frame sTextPrinters[0] pulses are not prints). usage: python3 tools/integration/rcp1/check-pulse.py"""
import importlib.util, os
spec = importlib.util.spec_from_file_location("labCompare", os.path.join(os.path.dirname(__file__), "..", "labCompare.py"))
lc = importlib.util.module_from_spec(spec); spec.loader.exec_module(lc)
ptr = 0x08000100
def row(f, tp): return [f, ptr, 0, 0, 0, 0, 0, 0, 0, tp]
rom = {"names": {hex(ptr): "BattleScript_MoveEnd+0x9"},
       "rows": [row(10, 1)] + [row(11, 0)] + [row(100, 1), row(108, 0)] + [row(200, 0x101), row(201, 0)] + [row(300, 1), row(301, 0)]}
got = lc.rom_prints(rom)
assert [g for g, _ in got] == [101], got
print("ok: pulses at 11 / 201 / 301 dropped, the 8-frame print at 101 kept")
