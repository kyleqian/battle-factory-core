// Frame catcher: what a made game's battle text (makeTrace.mjs's .lines.txt lines) shows, for makeTrace.mjs --scan-only (tlp6).
// The win kinds mirror winPress.py's win_kind (the text of the resolution before the battle's "ended (won)").
const EOT = /(poison|sapped|buffeted|pelted|hail|burn)[^|]*\| Foe [^|]* fainted! \| Player defeated/;
const FS = /(FUTURE SIGHT attack|DOOM DESIRE attack)[^|]*\| Foe [^|]* fainted! \| Player defeated/;

export function scanLines(lines) {
  const r = { metronome: false, futureSightHit: false, futureSightWin: false, eotWin: false };
  let last = null;
  for (const line of lines) {
    const text = line.split(" :: ").slice(1).join(" :: ");
    if (text.includes("-- battle") && text.includes("ended (won")) {
      if (last !== null && FS.test(last)) r.futureSightWin = true;
      else if (last !== null && EOT.test(last)) r.eotWin = true;
    } else if (!text.startsWith("-- ")) {
      last = text;
      if (/METRONOME|waggling a finger/i.test(text)) r.metronome = true;
      if (/took the (FUTURE SIGHT|DOOM DESIRE) attack/.test(text)) r.futureSightHit = true;
    }
  }
  return r;
}

export function scanLine(seed, lines, frames, battles) {
  const r = scanLines(lines);
  const yn = (b) => (b ? "yes" : "no");
  return `seed ${seed}: metronome=${yn(r.metronome)} futureSightHit=${yn(r.futureSightHit)} futureSightWin=${yn(r.futureSightWin)} eotWin=${yn(r.eotWin)} frames=${frames} battles=${battles}`;
}
