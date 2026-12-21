// rpa12c: offline re-score of stored text-action cmp.json files with the current compare (battleActionCompare + textActionKnownRows).
//   node --experimental-strip-types tools/integration/rpa12cRescore.ts CMP.json...
import { readFileSync } from "node:fs";
import { battleActionCompare, type ActionRecord, type BattleActionEntry } from "./actionReplay.ts";

const out: Record<string, unknown>[] = [];
for (const file of process.argv.slice(2)) {
  const cmp = JSON.parse(readFileSync(file, "utf8"));
  for (const b of cmp.battles ?? []) {
    for (const a of b.battleAction?.actions ?? []) {
      if (a.applied !== true) continue;
      const side = (k: "rom" | "engine"): ActionRecord => ({
        turn: a.turn, action: a.action, end: k === "rom" ? a.romEnd : a.engineEnd, presses: a.rows.map((r: any) => r[k]).filter((p: unknown) => p !== null),
        ...(a.pages === undefined ? {} : { pages: a.pages[k], menuReady: a.pages.menuReady[k], stalls: a.pages.stalls[k] }),
      });
      const entry: BattleActionEntry = { battle: b.battleIndex ?? 0, turn: a.turn, action: a.action };
      const re = battleActionCompare([entry], [side("rom")], [side("engine")], a.romOutcome ?? null, typeof cmp.challengeNum === "number" ? cmp.challengeNum : null).actions as Record<string, unknown>[];
      const x = re[0]!;
      out.push({ file: file.split("/").slice(-3).join("/"), seed: cmp.seed, challengeNum: cmp.challengeNum, turn: a.turn, action: a.action, was: { match: a.match, matchExceptKnown: a.matchExceptKnown ?? null }, now: { match: x.match, matchExceptKnown: x.matchExceptKnown, knownDifference: x.knownDifference ?? null, knownText: x.knownText ?? null }, menuReady: a.pages?.menuReady, pages: a.pages ? a.pages.rom?.join(",") === a.pages.engine?.join(",") : null });
    }
  }
}
for (const o of out) console.log(JSON.stringify(o));
console.log(JSON.stringify({ rounds: out.length, matchExceptKnown: out.filter((o: any) => o.now.matchExceptKnown === true).length, match: out.filter((o: any) => o.now.match === true).length }));
