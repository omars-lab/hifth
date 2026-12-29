#!/bin/bash
# Wait until no other test run is using a simulator.
#
#   wait-for-simulator.sh <udid> <name> [<most seconds to wait, 900>]
#
# Every checkout shares the default iPad simulator, and two runs on it press each other's app:
# on 2026-12-28 a push was refused by tests that were pressing another session's build. Exit 3
# when it is still in use after the wait. It matches the whole command, because ps cuts a long
# program name short and then finds nothing.
set -euo pipefail
udid=$1 name=$2 most=${3:-900}
in_use() { ps -axo args= | awk -v id="id=$udid" '/bin\/xcodebuild / && index($0, id) && !/awk/ { found = 1 } END { exit !found }'; }
stamp() { date -u +%Y-%m-%dT%H:%M:%SZ; }

in_use || exit 0
[ "$most" -gt 0 ] && echo "$(stamp) ev=simulator_wait name=\"$name\" most=${most}s msg=\"another test run is using it\""
until=$((SECONDS + most))
while [ $SECONDS -lt $until ]; do
  sleep "${WAIT_STEP:-5}"
  in_use || { echo "$(stamp) ev=simulator_free name=\"$name\""; exit 0; }
done
echo "  error: another test run is using \"$name\". Wait for it, or give this run its own: IPAD=\"<its name>\"" >&2
exit 3
