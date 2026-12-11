#!/usr/bin/env python3
"""Run-directory helpers of run.sh (fcp3), so an interrupted run never destroys a complete earlier result.
  rundir.py swap TMPDIR FINALDIR   put TMPDIR in place of FINALDIR; the old FINALDIR is removed only after the new one is in place
  rundir.py stores RUNDIR          exit 0 when RUNDIR/engine and RUNDIR/rom both hold a complete frame store (for --recompare reuse)
"""
import shutil
import sys
from pathlib import Path

STORE = ("frames.bin", "frames.idx.json", "perframe.u32", "timeline.json")


def swap(tmp, final):
    tmp, final = Path(tmp), Path(final)
    if not tmp.is_dir():
        sys.exit(f"rundir: {tmp} is not a directory")
    old = final.with_name(f".{final.name}.old.{tmp.name.rsplit('.', 1)[-1]}")
    shutil.rmtree(old, ignore_errors=True)
    if final.exists():
        final.rename(old)
    tmp.rename(final)
    shutil.rmtree(old, ignore_errors=True)


def stores(run):
    return all((Path(run) / side / n).is_file() for side in ("engine", "rom") for n in STORE)


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) == 3 and a[0] == "swap":
        swap(a[1], a[2])
    elif len(a) == 2 and a[0] == "stores":
        sys.exit(0 if stores(a[1]) else 1)
    else:
        sys.exit(__doc__)
