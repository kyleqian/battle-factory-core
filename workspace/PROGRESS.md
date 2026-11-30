# Progress ledger

Newest entry on top. Keep only ~3 entries here; archive the rest to
`docs/archive/PROGRESS-archive.md`. Every entry: State / Did / Next / Notes.

---

## 2026-11-30 — rsk1 (ts worker): Rough Skin recoil print right after the hit's bar, +7 -> 0 (`5f617ca7b`)
- **State:** typecheck, test:gate, build green; labs exact (flc1-hb-rough-pl-s1 ON 225 / OFF 208); 16 corpus cells identical base -> after (0 missing / 0 extra), census 0..199 eventsDigest identical both scenes. Pin `tests/rsk1RoughSkinAfterHit.test.ts`.
- **Did:** psm1's 10-row Rough Skin tail counted the 7-row lead twice when the hit's own bar precedes it (tail 3 then); with a print between it stays 10. Section "rsk1" in `docs/aud251-s11-scoreboard-refresh.md`.
- **Next:** t2k17 lead 6 (cure chain -4 / Solar Beam SE -7) needs a two-held-item-chain lab (foe heal, then Toxic + Lum); super-effective + Rough Skin +1.

## 2026-11-29 — csw1 (ts worker): first action after a switch-in cry, hold + (u-2) (`9148456fa`, `4f55415cb`)
- **State:** typecheck green; census 0..199 eventsDigest identical both scenes; corpora OFF/ON improve or hold (T2Z ON 1204 -> 1162, held-out T2T 691 -> 643), 0 missing / 0 extra; test:gate (361 files / 2,851 tests) and build green.
- **Did:** the ROM prints the used-move line u rows after script entry; swt1's 9 was fitted on u = 2, so Body Slam / Sludge Bomb after an AI / voluntary switch-in were early. 32 csw1 labs; Tier-1 pin `csw1SwitchInUsedPrint`.
- **Next:** T2V s4941 d12 -8 x2 (press phase, not this rule), ON Earthquake -5, first hit +1 after a voluntary switch.

## 2026-11-29 — tvo1 (ts worker): T2V Scene OFF 961 -> 301 (`ad316bae0`)
- **State:** typecheck, test:gate (361 files / 2,851 tests), build green; census 0..199 eventsDigest identical both scenes; all other OFF corpora, all ON corpora and held-out T2T identical, 0 missing / 0 extra. `randomRoundSoak` seed 3 Baton Pass fails at the base too.
- **Did:** the OFF Wish cast turn's Pausex20 also precedes the Sandstorm-ends print (one s192 d13 window was ~695 of 961); tvo1 labs + pin; section "tvo1" with the ranked list.
- **Next:** s4941 d12 switch-in hit -8 x2 (73), s7770 d59 Shell Bell -21 (48).
