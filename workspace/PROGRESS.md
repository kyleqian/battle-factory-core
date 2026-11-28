# Progress ledger

Newest entry on top. Keep only ~3 entries here; archive the rest to
`docs/archive/PROGRESS-archive.md`. Every entry: State / Did / Next / Notes.

---

## 2026-11-28 — psn3 (worker, ts lane, main tree): psn2's Scene OFF secondary Poison / Toxic recipe landed (OFF print was 7 rows early)

- **State:** commit `62d7f0460` on master (base `68a77752e`), not pushed. OFF mass T2 305 -> 298, T2X 312 -> 308, T2Y 188 -> 177, T2Z 239 -> 218, T2W 228 -> 220; psn2 OFF labs all ROM-exact; ON identical; census 0..199 digests identical; gate, typecheck, build green.
- **Did:** `poisonOffNext` + `SCENE_OFF_POISON_STATUS_EXTRA_ROWS` in `battleResolutionPresentation.ts`; named PSN / TOX OFF exception in sa125 / sag130. Doc: aud251 "psn3".
- **Next:** Scene ON point-eff +5 (re-pin sag130 ON), after-berry-cure +2, Poison Fang body.

## 2026-11-28 — rzw1 (worker, ts lane, main tree): Razor Wind's first charging turn gets the E - 2 pre-box pause (box 30 -> 34), Dragon Dance's orb step overruns VBlank (SE 203 +1), Spike Cannon hit 2 trim 7

- **State:** commits `e646495e5` / `03517c2a6` / `8ac5e1f57` on master (base `691c55510`), not pushed. ON mass T2Y 918 -> 904, T2 / T2X / T2Z / T2W and OFF unchanged; census 0..199 both scenes identical; gate (2851), typecheck, build green.
- **Did:** `chargeTurnBoxLeadRows` / gap-print tail, `DRAGON_DANCE_ORB_STEP_LAG`, Spike Cannon in the trim-7 set. Doc: `docs/aud251-s11-scoreboard-refresh.md` "rzw1".
- **Next:** Spike Cannon after hit 2 (print +2, heal chain +4), Curse heal chain +1, Skull Bash.

## 2026-11-27 — eqk1 (worker, ts lane, main tree): Earthquake -5 after a Dig charge: a later action's body after an unprinted charge turn gets the 7 - L body sound clock; lab fsc1-dig-eq 5 -> 0, T2Y / T2Z / T2 ON -5 / -10 / -5

- **State:** commits `511f35ba7` (Dig charge) + `64badd656` (wake-up / in-love head) on master (base `4f0a7fa3e`), not pushed; ON mass T2 1875 -> 1854, T2X 1461 -> 1451, T2Y 1156 -> 1133, T2Z 1743 -> 1701. Census 0..199 both scenes eventsDigest identical; 273 importer tests, typecheck green.
- **Did:** `laterActionAfterUnprintedBody` in `battleResolutionPresentation.ts`. Doc: `docs/aud251-s11-scoreboard-refresh.md` "eqk1".
- **Next:** the other -4 heads (T2Z / T2W, not wake-up / in-love; needs a probe), Razor Wind pre-box pause (chb3 gate).

## 2026-11-27 — ohs1 (worker, ts lane, main tree): Overheat's four SE 147 rows were -3 because each flame creation step overruns VBlank; lab mass 14 -> 2, T2X ON 1485 -> 1461, T2Z ON 1795 -> 1743

- **State:** commit `1d552d832` on master (base `75cda97b8`), not pushed. Census 0..199 both scenes eventsDigest identical; T2 / T2Y / T2W unchanged, 0 missing / 0 extra everywhere.
- **Did:** `OVERHEAT_FLAME_STEP_LAG` in `extract-anim-sound-timing.ts` (variant 358 only), `tests/aud242eMoveAnimSounds.test.ts` Overheat delta 0. Doc: `docs/aud251-s11-scoreboard-refresh.md` "ohs1".
- **Next:** Razor Wind Scene ON box -4 (the E - 2 pre-box pause, chb3 owns it; not landed here); the +1 / -1 after the Overheat hit.
- **Notes:** evidence `.integration/evidence/ohs1/`; measured T2W base is ON 2733 / OFF 228, not bbk1's 3,558 / 238.
