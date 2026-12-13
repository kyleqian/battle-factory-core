// fla4 / tlp4: the named RAM helpers of the ROM key-poll (tools/probe/keyPollCore.py NAMED_RAM, romKeyPoll.py --ram): pure parts only, no emulator.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

const cwd = new URL("..", import.meta.url);

function py(body: string): unknown {
  const code = `
import json, sys
sys.path.insert(0, "tools/probe")
import keyPollCore as c
READELF = """
  1037:  00000000     0 FILE    LOCAL  DEFAULT  ABS text.o
  1038: 020201b0  1152 OBJECT  LOCAL  DEFAULT    1 sTextPrinters
 45278: 00000000     0 FILE    LOCAL  DEFAULT  ABS mon_markings.o
 45279: 0203a124     4 OBJECT  LOCAL  DEFAULT    1 sMenu
 57367: 00000000     0 FILE    LOCAL  DEFAULT  ABS use_pokeblock.o
 57368: 0203bcac     4 OBJECT  LOCAL  DEFAULT    1 sMenu
 64978: 00000000     0 FILE    LOCAL  DEFAULT  ABS menu.o
 64979: 0203cd90    12 OBJECT  LOCAL  DEFAULT    1 sMenu
 24554: 00000000     0 FILE    LOCAL  DEFAULT  ABS start_menu.o
 24555: 0203761c     4 OBJECT  LOCAL  DEFAULT    1 sSaveDialogCallback
 24556: 08123457    12 FUNC    LOCAL  DEFAULT    3 SomeFunc
 99999: 0300aaaa     4 OBJECT  GLOBAL DEFAULT    1 gMain
"""
${body}
`;
  return JSON.parse(execFileSync("python3", ["-c", code], { cwd, encoding: "utf8" }));
}

describe("key-poll named RAM helpers (fla4)", () => {
  it("resolves sMenu to menu.o's, not the other objects' same-named statics; textPrinters and saveDialog by their own file", () => {
    expect(py(`
l = c.parse_readelf_locals(READELF)
print(json.dumps([hex(c.ram_address(n, l)) for n in ("menu", "textPrinters", "saveDialog")] + [sorted(o for o, s in l if s == "sMenu"), ("text", "gMain") in l, ("start_menu", "SomeFunc") in l]))`))
      .toEqual(["0x203cd90", "0x20201b0", "0x203761c", ["menu", "mon_markings", "use_pokeblock"], false, false]);
  });

  it("names the missing object when a symbol is not where the helper expects it", () => {
    expect(py(`
l = c.parse_readelf_locals(READELF)
del l[("menu", "sMenu")]
try: c.ram_address("menu", l)
except KeyError as e: print(json.dumps(str(e)))`)).toContain("no local symbol sMenu in menu.o (defined in: mon_markings, use_pokeblock)");
  });

  it("parses specs: whole helper, windows, fields; rejects unknown names, fields and windows", () => {
    expect(py(`
def err(t):
    try: c.parse_ram(t); return None
    except ValueError as e: return str(e)
print(json.dumps([c.parse_ram("textPrinters"), c.parse_ram("textPrinters:0,3"), c.parse_ram("menu:cursorPos,maxCursorPos"), c.parse_ram("saveDialog"), err("nope"), err("menu:zz"), err("textPrinters:32")]))`))
      .toEqual([["textPrinters", null], ["textPrinters", [0, 3]], ["menu", ["cursorPos", "maxCursorPos"]], ["saveDialog", null],
        expect.stringContaining("unknown --ram helper 'nope'"), expect.stringContaining("unknown field 'zz'"), expect.stringContaining("window 32 outside 0..31")]);
  });

  it("reads active / state at window * 0x24 + 0x1B / 0x1C, the menu fields by struct offset, the save callback as a u32", () => {
    expect(py(`
mem = {0x1000 + 3 * 0x24 + 0x1B: 1, 0x1000 + 3 * 0x24 + 0x1C: 4, 0x2000 + 2: 7, 0x2000 + 4: 9, 0x3000: 0x08001235}
u8 = lambda a: mem.get(a, 0)
u32 = lambda a: mem.get(a, 0)
tp = c.ram_reads("textPrinters", [3, 0])
mn = c.ram_reads("menu", ["cursorPos", "maxCursorPos"])
sd = c.ram_reads("saveDialog")
print(json.dumps([[r[:2] for r in tp], c.read_ram(tp, 0x1000, u8, u32), [r[0] for r in mn], c.read_ram(mn, 0x2000, u8, u32), sd, c.read_ram(sd, 0x3000, u8, u32), len(c.ram_reads("textPrinters")), len(c.ram_reads("menu"))]))`))
      .toEqual([[["textPrinters[3].active", 3 * 0x24 + 0x1B], ["textPrinters[3].state", 3 * 0x24 + 0x1C], ["textPrinters[0].active", 0x1B], ["textPrinters[0].state", 0x1C]],
        [1, 4, 0, 0], ["menu.cursorPos", "menu.maxCursorPos"], [7, 9], [["saveDialog.callback", 0, 4]], [0x08001235], 64, 12]);
  });

  it("sig_diff names the ram part of a signature", () => {
    expect(py(`print(json.dumps([c.sig_diff((0, (), (), (1,)), (0, (), (), (2,))), c.sig_diff((0, (), ()), (0, (), ())), c.sig_diff((1, (), ()), (0, (), ()))]))`)).toEqual(["ram", null, "cb2"]);
  });

  const elf = new URL("../reference/pokeemerald/pokeemerald.elf", import.meta.url);
  it.skipIf(!existsSync(elf))("the real ROM's ELF resolves all three helpers (menu = 0x0203cd90)", () => {
    expect(py(`
import subprocess
l = c.parse_readelf_locals(subprocess.run(["readelf", "-sW", "reference/pokeemerald/pokeemerald.elf"], check=True, capture_output=True, text=True).stdout)
print(json.dumps([hex(c.ram_address(n, l)) for n in ("textPrinters", "menu", "saveDialog")]))`)).toEqual(["0x20201b0", "0x203cd90", "0x203761c"]);
  });
});
