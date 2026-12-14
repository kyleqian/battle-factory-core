// Frame catcher: what a made game's battle text (makeTrace.mjs's .lines.txt lines) shows, for makeTrace.mjs --scan-only (tlp6).
// The win kinds mirror winPress.py's win_kind (the text of the resolution before the battle's "ended (won)").
const EOT = /(poison|sapped|buffeted|pelted|hail|burn)[^|]*\| Foe [^|]* fainted! \| Player defeated/;
const FS = /(FUTURE SIGHT attack|DOOM DESIRE attack)[^|]*\| Foe [^|]* fainted! \| Player defeated/;

// wfb2: a trapping move's wrap print (Bind / Wrap / Fire Spin / Clamp / Whirlpool / Sand Tomb) right after an effectiveness line
const TRAP_EFF = /effective[!…][^|]*\| [^|]*(was squeezed by|was WRAPPED by|was trapped\s+in the vortex|CLAMPED|was trapped\s+by SAND TOMB)/;

export function scanLines(lines) {
  const r = { metronome: false, futureSightHit: false, futureSightWin: false, eotWin: false, trapEff: false };
  let last = null;
  for (const line of lines) {
    const text = line.split(" :: ").slice(1).join(" :: ");
    if (text.includes("-- battle") && text.includes("ended (won")) {
      if (last !== null && FS.test(last)) r.futureSightWin = true;
      else if (last !== null && EOT.test(last)) r.eotWin = true;
    } else if (!text.startsWith("-- ")) {
      last = text;
      if (TRAP_EFF.test(text)) r.trapEff = true;
      if (/METRONOME|waggling a finger/i.test(text)) r.metronome = true;
      if (/took the (FUTURE SIGHT|DOOM DESIRE) attack/.test(text)) r.futureSightHit = true;
    }
  }
  return r;
}

// tlp7: which sides held a King's Rock / Shell Bell at a battle's action menu. `held` is {kingsRock: Set<"player"|"foe">, shellBell: Set<...>}
// (makeTrace.mjs fills it from the orchestrator's kernel parties with noteHeldItems).
export function newHeldItems() {
  return { kingsRock: new Set(), shellBell: new Set() };
}

export function noteHeldItems(held, playerParty, foeParty) {
  for (const [side, party] of [["player", playerParty], ["foe", foeParty]]) {
    for (const m of party ?? []) {
      if (m?.itemName === "ITEM_KINGS_ROCK") held.kingsRock.add(side);
      else if (m?.itemName === "ITEM_SHELL_BELL") held.shellBell.add(side);
    }
  }
}

const sides = (set) => (set.size === 2 ? "both" : set.size === 1 ? [...set][0] : "no");

export function scanLine(seed, lines, frames, battles, held = newHeldItems()) {
  const r = scanLines(lines);
  const yn = (b) => (b ? "yes" : "no");
  return `seed ${seed}: metronome=${yn(r.metronome)} futureSightHit=${yn(r.futureSightHit)} futureSightWin=${yn(r.futureSightWin)} eotWin=${yn(r.eotWin)} trapEff=${yn(r.trapEff)} kingsRock=${sides(held.kingsRock)} shellBell=${sides(held.shellBell)} frames=${frames} battles=${battles}`;
}
