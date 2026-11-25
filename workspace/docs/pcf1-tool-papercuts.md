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
