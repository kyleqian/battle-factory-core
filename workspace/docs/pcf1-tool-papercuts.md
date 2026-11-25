# pcf1: dev-loop tool papercuts (no src/ change)

Four papercuts the night's workers each lost 3-15 minutes to. Manual proofs (this worktree, 2026-11-25).

## 1. labCompare: DAMAGE line and `--match-damage`

When the engine's damage roll differs from the ROM's, the hp bar is a different length and every later print / SE row is shifted by that difference: it looks like a timing error and is not evidence.

`labCompare.py table` now compares the per-hit hp deltas in order: ROM = changes of `hp0` / `hp1` in the `hcr3mProbe.py` rows (a change *from* 0 is a faint replacement coming in, not damage), engine =
the new `hps` list of `b4mEngine.ts` (`[frame, battler, from, to]` per `hp` command). One `DAMAGE <lab>.<scene>:` line per lab (after PRINTS, before SUMMARY; also in `DIR/<lab>.<scene>.table.txt`, `DIR/damage.txt` and
the closing `-- damage` block of the console; **not** in `summary.txt` and SUMMARY / PRINTS are unchanged):

- `DIFFERS hit K (ROM frame F, ENG frame G): foe ROM -67 / ENG -71; rows after it are not timing evidence ...; try ENGINE_RNG_SEED=<k>` (the first differing hit; "hit" = the K-th hp change in the lab, both battlers in order)
- `hp changes ROM n / ENG m, the first min(n,m) equal` (a different number of hits: accuracy / crit / order, not a roll)
- `same (n hp changes, every delta equal)`

`--match-damage [--max-seed M]` (opt-in, default M = 63): for a lab whose line says DIFFERS, `b4mEngine.ts <lab> - --seek-damage ROMHPS.json --seeds M` re-runs only the engine for ENGINE_RNG_SEED 0..M and
stops each seed at its first hp change that is not the ROM's (so a seed costs ~100-300 ticks); the first seed that reproduces every ROM hp change is used for a re-run of the engine and the table, and a `DAMAGE ... --match-damage: ENGINE_RNG_SEED=k ...`
line says so (the ROM lab keeps its own seed: this is an engine-side workaround for reading timing, not a fix). `NOSEED` = none in range (raise `--max-seed`; each extra exact hit is ~1/16 of the odds) or a hand-written `APP_STAGES` lab (it ignores the seed).
The ROM-side hp list is read from the existing `.rom.json`, so `--reuse-rom --match-damage` needs no ROM re-probe.

```
$ tools/integration/labCompare.sh --reuse-rom --match-damage --max-seed 1500 --no-prints eqh1-neu-pl-off     # (first without --match-damage: SE 13 ROM 297 ENG 301 +4, SUMMARY exact 1 / offset 1, no hint why)
-- damage (.../damage.txt)
DAMAGE eqh1-neu-pl-off.off: same (2 hp changes, every delta equal)
DAMAGE eqh1-neu-pl-off.off: --match-damage: ENGINE_RNG_SEED=284 reproduces the ROM's hp changes; this table is the engine run with that seed ...
SUMMARY eqh1-neu-pl-off.off: exact 2 / offset 0 / missing 0 / extra 0, mass 0        # was exact 1 / offset 1, mass 4
```
Without `--match-damage` the same lab prints `DAMAGE eqh1-neu-pl-off.off: DIFFERS hit 1 (ROM frame 205, ENG frame 136): foe ROM -67 / ENG -71; rows after it are not timing evidence ...`. 16 seconds for 285 seeds.
Caveat: a non-faint switch-in also changes the active mon's hp in the ROM rows and would read as a (false) DIFFERS; the hit index tells where.

## 2. `sh labCompare.sh`

Before: `sh tools/integration/labCompare.sh` -> `labCompare.sh: 14: set: Illegal option -o pipefail`. Now the script re-execs itself under bash when `BASH_VERSION` is unset (one clear line and exit 2 if there is no bash).
`sh tools/integration/labCompare.sh --help` prints the header; `sh tools/integration/labCompare.sh` -> `labCompare: no lab given (see --help)`.

## 3. `tools/audio/rescoreAll.sh` with a FROM_DIR without `on.seeds` / `off.seeds`

The `*.seeds` files are one per scene (`on.seeds`, `off.seeds`), the seed numbers of the `<seed>-<scene>.{req,setup,drive,frozen,tl,snd}.json` files. Before: `no seeds dir (no *.seeds file in DIR); set the dir explicitly ...`, exit 2, even
though the dir held every seed's files. Now (`tools/integration/evidenceDir.sh` `derive_seeds`) a dir with `<seed>-<scene>.snd.json` files but no `*.seeds` gets them derived into `OUTDIR/.seeds` (a seed counts when all of req / setup / drive / frozen / tl / snd are there) with one line:

```
$ RESCORE_SCENES=off tools/audio/rescoreAll.sh OUT /abs/dir-with-one-seed-and-no-seeds-file
no *.seeds in /abs/dir...: derived on.seeds / off.seeds from its <seed>-<scene>.snd.json files into OUT/.seeds (seeds per scene: on 0 off 1)      # then OUT/2-off.{engine,cmp}.json written, exit 0
$ tools/audio/rescoreAll.sh OUT2 /abs/empty-dir
no seeds dir (no *.seeds file in /abs/empty-dir); expected on.seeds / off.seeds (the seed numbers of the <seed>-on|off.{req,setup,drive,frozen,tl,snd}.json files, whitespace separated); set the dir explicitly (...)   # exit 2
```
(`tools/integration/t2k4/cmd.sh` shares the resolver, so its error line names the expected files too.)

## 4. PIL helper scripts under the system python3

`/usr/bin/python3` has no PIL / numpy / mgba; `/srv/pokebench/vendor/mgba-venv/bin/python` has them. New `tools/venvPython.py` `ensure_modules(...)`: a script run directly re-executes itself under the venv python
(one stderr line: `peek.py: /usr/bin/python3 has no PIL; re-running under /srv/pokebench/vendor/mgba-venv/bin/python`), or exits with one line when the venv is missing. It does nothing when the file is imported or run with `-m` (test runners keep their normal ImportError).
Wired into `tools/integration/pe1PrintPixelProbe.py`, `tools/integration/abs1TextBursts.py`, `tools/frame-catcher/{compare,peek}.py`, `tools/probe/analyze-{message-box,switch-window}.py` (the directly run ones; the other `tools/probe/*.py` PIL users run under `run-mgba-probe.py`, which already picks the venv).

Before: `python3 tools/integration/abs1TextBursts.py RUNDIR` -> `ModuleNotFoundError: No module named 'PIL'`; now the re-exec line, then the script runs. `pe1PrintPixelProbe.py` needs libmgba as well, so it is still run through
`python3 tools/run-mgba-probe.py OUT.json -- python3 tools/integration/pe1PrintPixelProbe.py ...` (bare, it now gets past PIL and stops at `No module named 'mgba'`, the pre-existing message).

Found on the way: `pe1PrintPixelProbe.py ... --png-dir DIR` under `run-mgba-probe.py` wrote its JSON and the PNGs and then died with SIGBUS in the interpreter's final garbage collection (PIL + libmgba loaded together), so the wrapper reported
`probe failed; exit 135`. The script now `os._exit(0)`s after writing its output when `--png-dir` is used (`mGBA probe wrote valid JSON` now).
`python3 -m unittest tools.test_frame_catcher` is unchanged: 6 errors under the system python3 (no numpy, same before this change), OK under the venv python.

# pcf2: four more tool papercuts (no src/ or tests/ change)

Proofs from this worktree, 2026-11-25 (labs `adp1-beat-up-player`, `adp1-rock-smash-player`, `adp1-withdraw-player`, ~25 s each with a fresh ROM probe).

## 1. `sh tools/integration/t2k4/probe.sh` died with "bad trap"

Before (dash is `/bin/sh`; the `ERR` trap is bash-only):
```
$ sh tools/integration/t2k4/probe.sh
trap: ERR: bad trap
```
After: the script re-execs itself under bash when `BASH_VERSION` is unset (same pattern as labCompare.sh, pcf1 item 2; one line and exit 2 if there is no bash), so the usage text and every later message come out:
```
$ sh tools/integration/t2k4/probe.sh; echo exit=$?
# usage: probe.sh [--force] SEED SCENE DECISION [SPAN]  -> $T2K4_DIR/p/SCENE/ (...)
...
exit=2
```

## 2. labCompare.sh: summary lost when the caller's timeout kills it; no way to split a pass

Before: `summary.txt` was appended per lab, but the console showed nothing until the closing "-- summary" block, which a killed run never reaches, and a pass over many labs had to restart from lab 1.
After: each finished lab prints one `labCompare: K done: SUMMARY ...` line (summary.txt / damage.txt lines are appended right then; existing line formats unchanged), and `--resume DIR` (implies `--out DIR`, which must exist) skips labs whose `DIR/<lab>.<scene>.table.txt` already has a SUMMARY line, keeps summary.txt / damage.txt, and the closing block lists every lab done so far:
```
$ timeout 45 tools/integration/labCompare.sh --out /tmp/pcf2-k adp1-beat-up-player adp1-rock-smash-player adp1-withdraw-player   # rc=124, killed during lab 2
$ cat /tmp/pcf2-k/summary.txt
PRINTS adp1-beat-up-player.on: exact 4 / offset 18 / missing 2 / extra 1, mass 744 (first glyph: ROM 24 / ENG 23)
SUMMARY adp1-beat-up-player.on: exact 0 / offset 33 / missing 11 / extra 6, mass 10253 (ROM 44 / ENG 39 se)
$ tools/integration/labCompare.sh --resume /tmp/pcf2-k adp1-beat-up-player adp1-rock-smash-player adp1-withdraw-player
labCompare: run dir /tmp/pcf2-k (resuming)
labCompare: adp1-beat-up-player.on: skipped (--resume: /tmp/pcf2-k/adp1-beat-up-player.on.table.txt exists)
labCompare: adp1-rock-smash-player.on done: SUMMARY adp1-rock-smash-player.on: exact 8 / offset 9 / missing 4 / extra 1, mass 411 (ROM 21 / ENG 18 se)
labCompare: adp1-withdraw-player.on done: SUMMARY adp1-withdraw-player.on: exact 0 / offset 12 / missing 4 / extra 0, mass 104 (ROM 16 / ENG 12 se)
-- summary (/tmp/pcf2-k/summary.txt)      # all three labs, then the -- damage block
```
A table without a SUMMARY line (killed mid-lab) is redone (add `--reuse-rom` to reuse its ROM capture); a table that has one but whose lines are missing from summary.txt / damage.txt (killed between the table write and the appends) gets them re-appended on skip.
Run the same command line again with `--resume DIR` after each timeout until every lab prints "skipped".

## 3. lsd194Census.sh with no `LSD194_SHARDS` runs all 1000 seeds silently

Before: no output about the range; the default is `0 1 2 ... 9` (seeds 0..999, 10+ min per arm) while briefs want 0..199. The default is unchanged. Now one stderr line at start, and the header documents `LSD194_SHARDS="0 1"` for 0..199:
```
$ sh tools/integration/lsd194Census.sh /tmp/cen HEAD:off
lsd194Census: 10 shard(s) of 100 seeds, seeds 0..999 per arm (the default: all ten shards; to restrict, set LSD194_SHARDS, e.g. LSD194_SHARDS="0 1" for seeds 0..199)
$ LSD194_SHARDS="0 1" sh tools/integration/lsd194Census.sh /tmp/cen HEAD:off
lsd194Census: 2 shard(s) of 100 seeds, seeds 0..199 per arm
$ LSD194_SHARDS="3 5 6" sh tools/integration/lsd194Census.sh ...        -> seeds 300..399 500..699 per arm
```
(Checked with an invalid tree-ish so the line shows without running the census; a real `LSD194_SHARDS=0 LSD194_SHARD_SEEDS=2 ... HEAD:off` smoke run printed `1 shard(s) of 2 seeds, seeds 0..1 per arm` and ran.)

## 4. labCompare `--reuse-rom` from a worktree whose main checkout has no labcmp dir

Before: with `--reuse-rom` and no capture anywhere, the script silently re-probed the ROM (no message about the cache at all).
After: a miss says where it looked and what fixes it (stderr):
```
$ tools/integration/labCompare.sh --reuse-rom --out /tmp/pcf2-a adp1-beat-up-player adp1-rock-smash-player
labCompare: adp1-beat-up-player.on: reusing ROM files /tmp/pcf2-before/adp1-beat-up-player.on.{rom,se}.json (...)       # (a hit prints as before)
labCompare: adp1-rock-smash-player.on: --reuse-rom found no ROM capture with this lab file / ROM build / probe scripts / --frames; looked in: /tmp/pcf2-a, /tmp, .integration/evidence/labcmp (not a dir), (the main checkout has no labcmp dir); probing the ROM instead. Fix: --rom-from DIR, DIR = a run dir or a dir of run dirs holding adp1-rock-smash-player.on.{rom,se,fp} (e.g. another checkout's .integration/evidence/labcmp)
```
(The first run here, with `--out /tmp/pcf2-before`, had found nothing and printed nothing; the second reused it through the parent-dir search.)
