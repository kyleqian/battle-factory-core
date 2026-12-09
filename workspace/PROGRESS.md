# Progress ledger

Newest entry on top. Keep only ~3 entries here; archive the rest to
`docs/archive/PROGRESS-archive.md`. Every entry: State / Did / Next / Notes.

---

## 2026-12-09 — mix3 (ts lane worker): weather-tick / Heal Bell / White Herb / Bide set-up, 4 rules (`5532ab63f` `aafca6b8a` `4829de614` `d5b29c54c`, fixes `e7deaf409` `cf4bf79ec`), Scene ON mostly
- **State:** labs exact after (dighail mass 47 / 56 -> 14, healbellhail ON 48 -> 0 / OFF 8 -> 0, herb-tw ON 25 / 30 -> 0, bide-direct 56 -> 2); score9 vs base-15e685e36: ON T2E -69, T2O -33, T2V -25, T2X -8, T2I -5, T2J -2, 0 missing / 0 extra; T2I OFF +18 (seed 8561, OFF herb half) removed in `cf4bf79ec` (re-scored: T2I OFF 312, +0); census eventsDigest identical 200 / 200 both scenes at `cf4bf79ec`; gate / typecheck / importers green.
- **Next:** section "mix3" of `docs/aud251-s11-scoreboard-refresh.md` (Left: OFF herb needs a next-action lab, T2J 4456 sleep -> Sandstorm, T2L 1489).

---

## 2026-12-08 — pzw1 (ts lane worker): Wish cast's Pausex20 gap before the in-love / confusion-ends head, 1 rule (`a8e201744`), Scene OFF sound timing only
- **State:** labs exact after (pzw1-wishlove-hd-off head print -49 -> 0, SE 239 -48 -> +1; pzw1-wishconf-off head print -49 -> 0); score9 vs pzw1base: T2E OFF mass 860 -> 666 (-194), everything else +0, 0 missing / 0 extra; census eventsDigest identical 200 / 200 both scenes, sound digest unchanged; typecheck, test:gate, Wish tests green.
- **Next:** section "pzw1" of `docs/aud251-s11-scoreboard-refresh.md` (Left: wake-up head after a Wish cast, paralysis / sleep / frozen heads need ROM labs, sth1 release heads).

---

## 2026-12-08 — etk1 (ts lane worker): Truant loaf head + Wish heal after any message, 2 rules (`bde522020` `35f900ef0`, refinement `e6efaf0d2`), Scene ON / OFF sound timing only
- **State:** labs exact after (etk1-tru / trs SE 234 -7 / -8 -> 0, wsf heal print / SE 180 -3 -> +1 / +0); score9 vs hds1: T2E ON -456, T2O -140, T2J -72, T2G -36, T2W -34, T2U +12 (explained: Wrap-print Wish heal, fixed by `e6efaf0d2`), 0 missing / 0 extra (T2E's 40 Metronome rows aside); census eventsDigest 200 / 200 both scenes; typecheck, named tests, `test:gate` green.
- **Next:** section "etk1" of `docs/aud251-s11-scoreboard-refresh.md` (Left: weather -> Leftovers -> Leech drain +3, all of lead B needs a clamped-stat lab field).

---

## 2026-12-08 — hds1 (ts lane worker): the immobilised head family, 4 rules (`54e1d6bab` `73a5c57f7` `8fafa52bd` `0f4f5414e`), Scene ON sound / print timing only
- **State:** labs exact after (icc-3/6 and ilf-1/2/3 SE 212 -10 / -2 -> 0, cfp-2 head print -5 -> 0, sef-1 / slf-3 SE 197 +3 / +1 -> 0); score9 vs rec11b ON: T2G -134, T2O -68, T2L -56, T2Q -54, T2S -36, 0 missing / 0 extra (T2E's 40 Metronome rows aside); census eventsDigest 200 / 200 both scenes; typecheck, named tests, importers, `test:gate` green.
- **Next:** NoMovesLeft heads (T2Q 8373, T2J 4456) need a PP override in the lab schema; details in section "hds1" of `docs/aud251-s11-scoreboard-refresh.md`.

---

## 2026-12-08 — rec11 (ts lane worker): landed rcp11 a / b and rcp12 a / b1 (4 commits `a30821ed4` `64531941f` `21a046945` `3a65dc15d`), sound timing only
- **State:** all four green; score9 vs `final-e059cef81`: T2M ON -180, T2Q OFF -34, T2F ON -372 / OFF -77 (vs t2f1-t2f), rest +0; b1 on top (vs rec11a): T2F ON -26 / OFF -6, T2Q ON -11 / OFF +1 (D4 noise); 0 missing / 0 extra; census eventsDigest identical 200 / 200 both scenes.
- **Next:** section "rec11" at the end of `docs/aud251-s11-scoreboard-refresh.md` (Left: rcp12 b2, T2F ON residual, Refresh body gaps).

---

## 2026-12-08 — CAX31 daily run (supervisor, Opus 5.5, 2026-12-07 13:30 -> 2026-12-08 05:30 UTC): wind-down: ~22 sound / print timing rules in both scenes (held-out T2H ON -9 %, tuning ON -9 %), T2H is now the held-out set, no battle-rule change, round hunt clean

- **State:** master clean, no push. **No DEFERRED items.** Final engine `e059cef81` (later commits: tests / tools / docs only). **ENGINE_BUILD `eb-3381693f269c02ea`** (dist-lib of `8867aaefb`; tell the website).
  Evidence `.integration/validation/sv-20261207/`; briefs + supervisor ledger `.integration/briefs/` (`supervisor-notes.txt`). Run start: master `597a46267` (no Mac delivery); oracles current; luck 20261207: nothing to run.
- **Website (Mac):** no API change; no new audio files; **no battle-rule change** (census eventsDigest identical 200 / 200 both scenes vs `500c2a719`). **Play changes (older recorded games replay on their own build only):** ~22 ROM-measured sound / print timing rules (each shifts later presses): Roar slide length (ON), item-heal print after a charge turn, Rain / Sun line after a faint-replacement Spikes hit, confused two-turn second turns (both sides; OFF foe), Razor Wind miss at a digger (OFF), foe release after an item-heal tail and a locked miss at a digger, Yawn after a sandstorm tick, the Substitute-damaged print (+1 row), Dynamic Punch's hit tail and the effectiveness line before a confusion secondary (ON), Scene OFF Focus Band after a crit (60 rows shorter), full-HP Wish print and the weather tick after it, the trap tick after the weather loop, held-item heals after a paralysis icon / Wrap tick / White Herb / Ingrain, Curse's clamped-stat prints.
- **Gameplay (day job + item 0d):** round hunt 20261207: 2,021 rounds, 2,003 match, 18 DIFFER; `triageRoundHunt.sh` (32 min): 9 stall, 5 cap artifact, 4 to rht7: 1 reader artifact (half-encrypted box, PP garbage), 1 late-entry Struggle stall, 2 replay-tool limit (`constructionCursor`): **no engine difference**; triage gains `tool-limit` and PP-based `reader-artifact`. Run-start replay on `597a46267` **44 / 44** (1,611 states) + **134 / 134** stages + Open **7 / 7** (`docs/replay-ledger.md`). No wind-down replay: no battle-rule change.
- **Sound (S11):** **0 missing / 0 extra on all 20 corpora x 2 scenes.** Final `e059cef81` vs `final-500c2a719`: **held-out T2H ON 3,916 -> 3,571 (-9 %) / OFF 717 -> 697**; tuning (no T2G) ON 27,850 -> 25,352 / OFF 4,337 -> 4,264; T2Q 2,967 -> 2,033; T2N 3,473 -> 2,772; T2J 3,083 -> 2,689 / 592 -> 574; T2I 2,425 -> 2,253 / 374 -> 324; T2L -107; T2O -68 / -5; new **T2G** (t2g1, `Random(20261216)`) 3,627 -> 3,312 / 762 -> 501; no cell worse. Steps (sections of `docs/aud251-s11-scoreboard-refresh.md`): rec10 (rfo2, rcp10 a / b, cnf6, dgo1 A), cnf7, sth1, slp3, fpr1, cnf8, pz1, hic9; corpus t2g1 (+ held-out swap); post-freeze t2f1.
- **Tooling / cleanup:** rht7 triage classes; `run-subagent.sh` finish requirement defers to the brief's gates (PAPERCUTS, 12 hits); cln30 (20 aud251 sections of 12-05 to `docs/archive/`); PROGRESS 12-05 entry and handoff 12-06 block archived; 30 score9 run dirs of 12-05 -> `score9/archive-20261205.tar.zst`, fbd2 / ywn1 / hic3 evidence compressed; `sv-20261204` deleted (three-run rule); disk 22 -> 38 GB free.
- **Judgments (reversible):** held-out swap (T2H 40 seeds held out, T2Q tuning; `SCORE9_HELDOUT` default `t2h`); sth1 kept with T2M +24 (an unmasked error; fpr1 then fixed it); hic9 + pz1 both added the full-HP Wish 11-row lead: merged they stacked, so hic9's duplicate was dropped (`e059cef81`); cnf7's two rules kept though corpora +0 (lab-proven); hic9's T2U +5 is D4 noise; sa125's coverage guard 1/5 -> 1/4.5 for cnf8b's ON-only hold (`8867aaefb`).
- **Gates (final engine `e059cef81`):** vanilla 0:20 OFF **20 / 20**, ON **20 / 20**; 0:60 default / winning / winning-swap **60 / 60** each; varied-RNG winning carry 0 / 14 / 28 + winning-swap carry 0 **100 / 100** each (0 crash / 0 hang). Full suite `e9bd2475c` **18,406 passed / 1 failed** (sa125 guard, fixed in `8867aaefb`, 11 / 11); mid-run `56341c053` 18,356 / 0. typecheck / build / build:lib 0. `play:random --minutes 10 --scene both --lobby-new-challenge`: ON 32 battles / 12 swaps, OFF 69 / 29; **0 page / console / contained errors, 0 overlays**, 0 Lobby / stall / crash restarts.
- **After the freeze (engine unchanged):** t2f1 drew **T2F** (`Random(20261217)`, ON 3,411 / OFF 565, 0 / 0) and ranked all nine tuning corpora on the final engine (section "t2f1"); **rcp11** (recipes only, `tools/integration/rcp11/`): (a) Scene ON Refresh cure hold 32 -> 1 row (T2F ON -240), (b) Scene OFF stat-berry `Pausex20` after a Sunlight tick / faint replacement (T2Q OFF -34, T2F OFF -77); both READY, census identical, no cell worse. **rcp12**: (a) READY, player Dig / Fly first charge behind a retained locked foe action +9 (T2M ON -180, T2F ON -132); (b1) Focus Punch lead before a paralysed head, score9 unfinished at the deadline: re-score before landing.
- **Next:** handoff "Next work" status block: (00) land rcp11 a / b and rcp12 a, then rcp12 b1 after its score9; (0) `triageRoundHunt.sh` on the newest round hunt; (1) a fresh corpus at run start (`Random(20261218)`); (2) t2f1's ranked leads (ON Dig first charge SE 175, release-head residual, paralysed head SE 119; OFF head after `Pausex20` in all 9 corpora); (3) `NoMovesLeft` / 0-PP shapes wait for a top-layer lab PP field.
