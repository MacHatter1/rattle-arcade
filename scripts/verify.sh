#!/usr/bin/env bash
# Native checks for a trusted checkout with a bootstrapped Rattle toolchain.
set -euo pipefail
cd "$(dirname "$0")/.."

bazel="${BAZEL:-bazel}"
flags=(--color=no --curses=no)
if [[ -n "${RATTLE_HOME:-}" ]]; then
  flags+=("--override_module=rattle=$RATTLE_HOME/rattle")
fi

tmp="$(mktemp -d)"
trap 'rm -f "$tmp/rejected.log" "$tmp/replay.bin"; rmdir "$tmp"' EXIT

"$bazel" build "${flags[@]}" //:arcade //controls/good:good //replay:replay

# A syntax error, stale dependency or unavailable compiler must not count
# as a rejection of the deliberately invalid postcondition.
if "$bazel" build "${flags[@]}" //controls/bad:bad >"$tmp/rejected.log" 2>&1; then
  echo "Unexpected success for the broken neon implementation" >&2
  exit 1
fi
if ! grep -Eq 'neon_fixed[-.]returns' "$tmp/rejected.log"; then
  cat "$tmp/rejected.log" >&2
  echo "The negative control failed for an unexpected reason" >&2
  exit 1
fi
echo "Negative control rejected at the neon_fixed return goal"

bazel-bin/replay/replay > "$tmp/replay.bin"
sha256sum -c replay/expected.sha256 < "$tmp/replay.bin"

# Node can run on a different machine from the Rattle toolchain.
if command -v node >/dev/null 2>&1; then
  node scripts/catalog.mjs --from "$tmp/replay.bin" --check
else
  echo "Replay hash matches. Run npm test separately to check the web catalog."
fi
