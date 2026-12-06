#!/usr/bin/env bash
# Thin wrapper: tools/test/importers.sh list|run FILE... (see tools/test/importers.ts)
set -euo pipefail
cd "$(dirname "$0")/../.."
exec node --experimental-strip-types --no-warnings tools/test/importers.ts "$@"
