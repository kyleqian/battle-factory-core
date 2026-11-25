"""pcf1: the pixel / probe helpers need PIL (and libmgba), which only /srv/pokebench/vendor/mgba-venv has; the box's system python3 has neither.
`ensure_modules("PIL")` at the top of a script re-executes it under vendor/mgba-venv/bin/python (one stderr line says so) when a module is missing, or exits 2 with one line when the venv is not there."""
import importlib.util
import os
import sys
from pathlib import Path


def venv_python():
    for parent in Path(__file__).resolve().parents:
        candidate = parent / "vendor" / "mgba-venv" / "bin" / "python"
        if candidate.is_file() and os.access(candidate, os.X_OK):
            return candidate
    return None


def ensure_modules(*modules):
    missing = [m for m in modules if importlib.util.find_spec(m) is None]
    main = sys.modules["__main__"]
    if not missing or getattr(main, "__file__", None) is None or getattr(main, "__spec__", None) is not None:
        return  # nothing missing, or imported / run with -m (a test runner): leave the normal ImportError to the import
    venv = venv_python()
    if venv is None or os.environ.get("VENV_PYTHON_REEXEC") == "1":
        raise SystemExit(f"{Path(sys.argv[0]).name}: needs {', '.join(missing)}; run it with vendor/mgba-venv/bin/python (pokebench/vendor/mgba-venv)")
    print(f"{Path(sys.argv[0]).name}: {sys.executable} has no {', '.join(missing)}; re-running under {venv}", file=sys.stderr)
    os.environ["VENV_PYTHON_REEXEC"] = "1"
    os.execv(str(venv), [str(venv), *sys.argv])
