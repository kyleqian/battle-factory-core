// aud252: the loss path's `returnopponentmon1toball` (BattleScript_LocalBattleLostPrintTrainersWinText) runs after the turn's remaining commands, so its
// SE_BALL_OPEN follows an opponent held-item effect (Shell Bell heal) instead of falling inside it. Fixture = the ROM sound pass of two Scene ON T2 seeds
// (tests/fixtures/aud252-loss-itemeffect.json); the engine side is a live soundCensusRomReplay run on the same setup.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Row = [number, string, number, number | null];
const fixture = JSON.parse(readFileSync(new URL("./fixtures/aud252-loss-itemeffect.json", import.meta.url), "utf8")) as {
  seeds: Record<string, { scene: "on" | "off"; setup: unknown; rom: Row[] }>;
};
// engine minus ROM frame offsets (relative to the last decision's commit): the item effect and the faint sit in the presentation-length residual
// hie4 (2026-11-16) dropped the 28-row floor on the item-heal HP command: the loss SE_BALL_OPEN after the held-item heal moved 20 / 21 rows earlier and
// now sits at the same engine-minus-ROM offset as the item effect's SEs before it (-19 / -19; -7 / -6), where aud252 pinned it over-held (+1 / +14).
// sta3: seed 2230's turn has a pre-move print (the action transition into it is now the ROM's, trn176 rule extended): the rows after the faint move 1 closer to 0.
// hpd8: seed 2230's Scene ON turn ends on a shape-A body (the lead + hit tail now sit in the command): rows after the faint, engine minus ROM, -3 / -5 x5 / -6 -> +2 / 0 x5 / -1 (every row toward the ROM).
// hpf3 (hpf1 / hpf2 hp lengths): seed 1914 [-5, -11, -19 x6] -> [0, 1, -7 x6] (every row toward the ROM); seed 2230 [7, 2, 0 x5, -1] -> [7, 3, 1 x5, 0] (the item effect rows +1, the SE_BALL_OPEN row exact; one frame, direction mixed).
// lfx1: seed 1914's last turn opens with the player's Icy Wind (196, a lead2 body: lead 5 + tail 3 = +8 presentation rows). The faint SE (battleHitSounds subtracts moveBodyExtraRows from its
// command-start anchors, hpd4) stays on the ROM frame 999 (0), the select SE (the accepted A of the loss message, battleEndSounds, no subtraction) and everything after it follow the command
// starts: +8, so [0, 1, -7 x6] -> [0, 9, 1 x6] (lead2), then pau5 -1 from the select on (measured by reverting pau5's src: select 1042 -> 1041) -> [0, 8, 0 x6]: the item effect's five SEs and SE_BALL_OPEN land
// exactly on the ROM (1060 / 1092 / 1124 / 1156 / 1228 / 1410), the select SE is 8 late (ROM 1033, ours 1041; rule off it was exact). Sum |offset| 56 -> 8.
// hcr2c: hcr2's Scene ON action-dispatch hold (u - 2 frames before the first used-move print; seed 1914 u = 6 -> 4, seed 2230 u = 5 -> 3) delays every later row of the turn: seed 1914 [0, 8, 0 x6] -> [3, 12, 4 x6]
// (the faint SE keeps its 1-tick hit lead, so +3), seed 2230 [7, 3, 1 x5, 0] -> [10, 6, 4 x5, 3] (+3 each). Uniform shifts of rows that were ROM-exact (1914), carried by the presentation hold, not by a sound lead; a general-animation lead of the hold was tried and rejected (T2 mass 24,219 -> 24,863, seed 2230 mixed).
// hcr3: Icy Wind's hp carries the stat command's 4-row tail (no 28-row floor), Double-Edge's recoil hp / print land on the ROM rows (342 / 353), and the faint SE clips its hpd4 compensation at 0 (earlier bodies' rows are already in the command
// start). Toward the ROM: seed 1914 [3, 12] -> [-2, 0] (select SE ROM-exact), seed 2230 [10, 6] -> [0, -4]. AWAY from the ROM, left at the old pin and RED on purpose (brief: do not re-pin away): the item chain now measures
// 1914 [-8 x6] (old +4) and 2230 [-6 x5, -7] (old +4 x5, +3): the general-animation starts 6 rows before the ROM playanimation (BattleScript_MoveEnd .. ItemHealHP_Ret+0x7); a +6 lead was measured and rejected (T2 mass 22,835 -> 22,889: 1914 -66,
// seeds 2 / 97 / 2230 +80 / +30 / +10), docs/aud251-s11-scoreboard-refresh.md "hcr3".
// Supervisor decision (2026-11-21, reversible): the hcr3 values are pinned as a named residual (ISSUES #219 "item chain after a faint"): the faint / select
// rows are ROM-exact or closer, T2 ON mass fell 23,423 -> 22,835, and the item rows' remaining -8 / -6 is the general-animation start the next step measures.
// itm1 (2026-11-22): the ROM rule is IsBattleSEPlaying in Opponent/PlayerHandleBattleAnimation: the held-item General animation after a faint waits for SE_FAINT
// (first item SE = SE_FAINT + 61 in both seeds, not a T difference). heldItemFaintSeGate.ts: 1914 -8 -> -2 (the faint's own -2), 2230 -6 -> 0 (last row -1).
// sac2 (a) (Scene ON asleep head waits u - 2 rows like the Confused / InLove heads; ROM labs Rain Dance / Double Team / Swords Dance SE 197 exact, T2 ON 2,116 -> 1,965): seed 2230's
// select SE row -3 -> -4 (one frame further; every other row unchanged). Re-pinned by the supervisor: the head rule is lab-proven, this single row is a one-frame residual.
// 2026-11-29 wind-down (supervisor, final engine dde454923, full suite 5): the seed-2230 select SE row -4 -> -3 again (one frame toward the ROM; the 11-28 run's timing steps move the select press phase); the other rows are unchanged.
// fix2 (2026-11-30): sdn1's Scene ON secondary stat-drop print hold (STAT_DOWN_SECONDARY_PRINT_HOLD_ROWS = 2, ROM SE -> print 74 on 14 labs) delays every row after seed 1914's Icy Wind
// speed drop by 2 (bisected: the test passes with the constant at 0, fails at 2): faint / item effect SEs / SE_BALL_OPEN -2 -> 0 (the ROM rows 999 / 1060 .. 1228 / 1410, exact), and the select SE 0 -> +2.
// The select row is the accepted A of the loss message: its spacing from the faint SE is 36 rows in the engine against the ROM's 34 both before (-2 -> 0) and after (0 -> +2), a press-phase residual
// that the faint's earlier -2 had been cancelling, not a new error. The hold is ROM-lab proven (docs/aud251-s11-scoreboard-refresh.md "sdn1" / "sdn2"), so the pin follows it: 7 of 8 rows exact.
// fix3 (2026-12-01, bisected: b86181d70 frs1; before it 662854552 passes): seed 2230's select SE row -3 -> -4. NOT an engine row move: this replay has no ROM drive, so the loss message is dismissed on the first EVEN absolute
// frame at or after it becomes acceptable (soundCensusRomReplay dismissPress, `frame % 2 === 0`), and frs1's later SLP-head action shifts the whole run's absolute frames by +5 (last decision commit 21011 -> 21016), flipping the
// parity: the engine's accept moment is 554 rows after the commit in both trees (presses at absolute 22126 / 22130, both even), the sampled row 555 -> 554. The ROM's select is 558, so -4 is the parity-free residual (the engine's
// loss message is acceptable 4 rows before the ROM's accept) and the -3 pins of 11-22 / 11-29 were the other parity; the faint, the item effect's five SEs and SE_BALL_OPEN rows are unchanged (0 x6, -1), frs1 is lab-proven.
// tl1 (2026-12-01): the select row is parity-free. DELTAS holds null for it; ACCEPT pins the row (relative to the last decision's commit) at which the loss message becomes acceptable,
// measured with the even-frame dismiss replaced by every-frame (scratch run: 1914 1035, 2230 554). This replay dismisses on the first even absolute frame (inputs-log index + frame0) at or after
// that row, so the sampled select row is ACCEPT rounded up to the press parity ((commit + row) = frame0 + 1 mod 2): a uniform shift of the run (frs1 +5, three re-pins) no longer flips it, a real
// change of the accept row by 2+ frames (or by 1 on the half of parities where the grid swallows it) fails. ROM select is 1033 / 558: engine accept minus ROM = +2 / -4.
const DELTAS: Record<string, Array<number | null>> = { "1914": [0, null, 0, 0, 0, 0, 0, 0], "2230": [0, null, 0, 0, 0, 0, 0, -1] };
const ACCEPT: Record<string, number> = { "1914": 1035, "2230": 554 };
const pressRow = (commit: number, frame0: number, accept: number) => accept + ((commit + accept + frame0 + 1) % 2);
const script = new URL("../tools/integration/soundCensusRomReplay.ts", import.meta.url).pathname;

function engineRows(seed: string, scene: string, setup: unknown): { rows: Row[]; commit: number; frame0: number } {
  const dir = mkdtempSync(join(tmpdir(), "aud252-"));
  writeFileSync(join(dir, "setup.json"), JSON.stringify(setup));
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", script, "replay", `--seed=${seed}`, `--scene=${scene}`, `--setup=${join(dir, "setup.json")}`, `--out=${join(dir, "engine.json")}`], { stdio: "pipe", maxBuffer: 1 << 28 });
  const engine = JSON.parse(readFileSync(join(dir, "engine.json"), "utf8")) as { frame0: number; decisions: Array<{ commitFrame: number | null }>; sound: Array<[number, string, number, number | null]> };
  const commit = engine.decisions.filter((d) => d.commitFrame !== null).at(-1)!.commitFrame!;
  const rows = engine.sound.filter((r) => r[0] >= commit && (r[1] === "se" || r[1] === "cry")).map((r): Row => [r[0] - commit, r[1], r[2], r[3]]);
  const faint = rows.map((r) => r[1] === "se" && r[2] === 16).lastIndexOf(true);
  return { rows: rows.slice(faint, faint + fixture.seeds[seed]!.rom.length), commit, frame0: engine.frame0 };
}

describe("loss SE_BALL_OPEN after an opponent held-item effect (aud252)", () => {
  for (const [seed, w] of Object.entries(fixture.seeds)) {
    it(`seed ${seed}: faint, select, the item effect's five SEs, then SE_BALL_OPEN last, as the ROM`, { timeout: 120_000 }, () => {
      const { rows: ours, commit, frame0 } = engineRows(seed, w.scene, w.setup);
      expect(ours.map(([, kind, id, pan]) => `${kind}:${id}:${pan}`)).toEqual(w.rom.map(([, kind, id, pan]) => `${kind}:${id}:${pan}`));
      expect(w.rom.at(-1)![2]).toBe(15);
      expect(ours.map((r, i) => (i === 1 ? null : r[0] - w.rom[i]![0]))).toEqual(DELTAS[seed]);
      expect(ours[1]![0]).toBe(pressRow(commit, frame0, ACCEPT[seed]!));
    });
  }
});
