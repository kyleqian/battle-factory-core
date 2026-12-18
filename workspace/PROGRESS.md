# Progress ledger

Newest entry on top. Keep only ~3 entries here; archive the rest to
`docs/archive/PROGRESS-archive.md`. Every entry: State / Did / Next / Notes.

---

## 2026-12-18 — CAX31 daily run (supervisor, Opus 5.5, 2026-12-18 13:30 -> 2026-12-19 05:30 UTC): IN PROGRESS

- **Run start (13:30):** master `529cc680b`; **merged `mac/aac2`** (`7bd299e36`, no conflicts: 970 AAC twins re-encoded on the Mac, ISSUES #243 closed); typecheck + audio tests running. Leftovers of the 12-17 run removed (fcs11 worktree, its scan patch saved to `evidence/fcs11/leftover-20261217/`; empty rqa6 branch; hunt worktree). Oracles current.
- **Round hunt 20261218 (day job):** 1,773 rounds, 1,762 match, 11 DIFFER = triage 3 stall / 8 cap-artifact: no engine difference. **Make-up hunt 20261217:** 911 rounds, 906 match, 5 DIFFER = 1 stall / 3 cap / **1 still-differ (2140295, battle 0, 380 / 382 states, both caps hit near 260k frames)** -> rhd4. Luck hunt 20261218: every design already covered.
- **Workers now:** rhd4 (ts: 2140295), rqa6b (integration: ISSUES #194 ONIX attacker remainder, then #148), fcs11b (side: synthetic catcher on `7bd299e36`). Census base `sv-20261218/census-m0` running. **No DEFERRED items.**

## 2026-12-18 — Mac top layer: aac2, the iPhone sound files re-encoded (ISSUES #243 closed)

- **State:** branch `aac2` (Mac), on `59eb64207`; not on the site. Only `src/assets/gen/audio/aac/*.m4a`, the manifest `alt` section, the AAC tool, tests and docs change.
- **Did:** all 970 AAC twins re-encoded with Apple's AAC encoder (`--encoder aac_at`): SEs 96 kbps from their lossless recording (530 / 540 proven byte-for-byte sources, the rest from the Ogg), cries 24 kbps, songs 64 kbps; the 160 arc1 twins made, `alt.pending` gone. CoreAudio decode lag = manifest lead on 970 / 970. SEs vs lossless: old 10.9 -> new 19.7 dB median, none worse; Kyle's confusion sound 8-12 -> 23 dB. AAC set 10.13 -> 14.20 MB. `docs/aac2-apple-aac.md`.
- **Next:** fold it (no conflicts expected outside PROGRESS / ISSUES); the site picks it up with the next deploy (re-upload the engine archive if the stamp is unchanged).
- **Notes:** the box cannot rerun the encode (no AAC encoder, `aac_at` is macOS-only). Audio tests 18 files / 135 pass on the Mac.

---

## 2026-12-18 — CAX31 daily run (supervisor, Opus 5.5, 2026-12-17 13:30 -> stopped 17:34 UTC on the account session limit; no wind-down, no gates)

- **Ended 17:34** (429 session limit): last fold rqa5 `59eb64207`; dcf2 (`e07fe1cab` side merge) and aif2 folded before it; the fcs11 synthetic catcher and the rqa6 worker were killed (fcs11: 2 verdicts identical, 48 / 48 and 122 / 122 menus). The make-up round hunt ran to 00:30 on its own (911 rounds, 906 match, triage 1 still-differ / 1 stall / 3 cap). Leftovers cleaned by the 12-18 run.

- **Run start (13:32):** master `3bef207b8` (the 12-16 run died at ~20:00 on a full disk; 39 GB free now). Stray rqa3 fixtures -> `.integration/evidence/rqa3/untracked-fixtures/`; dead lsc1 worktree saved (`evidence/lsc1/leftover/`) and removed. No day-job round hunt for 12-17 (skipped: dirty checkout). Night hunts of 12-16 (328 rounds): 325 match, 3 DIFFER all `frame budget` (triage running), 29 rounds cut by disk-full tool errors. **Census base `sv-20261217/census-m0` (`3bef207b8`) = 12-16 `census-m4`: identical 200 / 200 both scenes.** m0 typecheck 0. ISSUES `d8f53d756` (#188 UNOWN unreachable, #146 Go! fixed by go246, #152 pxr1 remainder).
- **Folded (each verified by the supervisor):** **aif1** (`02b11a3a6`, battle-rule / AI RNG, `docs/aif1-ai-funcresult-carry.md`): the AI's `funcResult` carries from CheckBadMove through TryToFaint into CheckViability (`battle_ai_script_commands.c:319, 405-414, 572-616`); e.g. a Speed Boost target leaves 3 = HAIL, so a Steel / Ground / Rock Fly / Dig user's `AI_CV_SemiInvulnerable` spends the ROM's TryEncourage draw. ROM labs Skarmory s1 / s4 + Pidgeot control (supervisor re-ran s4: 105 / 104 / 104 / 104, 9 draws). **dcf1** (`8757771bd`, `f7734ece0`, battle rule, `docs/dcf1-stale-current-move.md`): a refused move selection (Taunt / Disable / Choice) leaves `gCurrentMove` set, so a plain switch after a refused Baton Pass carries the stat stages (ROM lab [6,8,6,7], supervisor re-ran it); `ActionFinished` clears the last-landed move at the attacker (Magic Coat bounce; AI Natural Cure roll). **lsc1b** (`e5a12e2aa`): **live-share census 0..999 Scene ON: 100 % of 27,127 move-animation commands live, 0 declines** (was 99.34 % on 10-12; pauses now counted apart); Mach Punch with an ONIX / RATTATA target live (0 px). **tbd9** (`645960bc2`, timing): the Speed Boost print behind BOTH battlers' weather ticks +153 rows (labs 0 / 0 both scenes); score9 46 / 46 +0. **cln37** (aud251 12-12..14 archived), ISSUES, PAPERCUTS. **Census 0..199 `645960bc2` vs base: identical 200 / 200 both scenes** (the fixes are rare cases). Each fold's tests fail on the parent (supervisor).
- **Audit dca3** (Opus, `.integration/briefs/dca3-audit.md`): 5 ROM differences of the "carried global" class (D1 text, D2 AI history, D3 known rhd2 gap, D4 / D5 fixed by dcf1).
- **Workers now:** dcf2 (ts: replay engine side presses `move-refused` probes + D1 `hpOnSwitchout` after Spikes), aif2 (side: D2), rqa4 (integration: ONIX / RATTATA rest gates); make-up round hunt (`sv-20261217/nighthunt`, seeds 2,140,000+, until 00:25). **No DEFERRED items.**
