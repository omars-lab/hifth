#!/bin/bash
# Wait until no other test run is using a simulator, then hold it for this one.
#
#   wait-for-simulator.sh <udid> <name> <holder pid, or "look"> [<most seconds to wait, 900>]
#
# Every checkout shares the default iPad simulator, and two runs on it press each other's app:
# on 2026-12-28 a push was refused by tests that were pressing another session's build. The holder
# is the `make` that runs the tests: the hold covers all it does, its restarts included, and ends
# when it does, however it ends. "look" only asks. Exit 3 when still in use after the wait.
# A running xcodebuild counts too: a checkout from before the hold takes none. The whole command
# is matched, because ps cuts a long program name short and then finds nothing.
set -euo pipefail
udid=$1 name=$2 holder=$3 most=${4:-900}
# A link is made whole or not at all, so two runs can't both take it. It points at "pid,started".
hold="${HIFTH_HOLDS:-/tmp}/hifth-simulator-$udid"
# In one language and time zone, whatever the session's own are, so two can compare it.
started() { LC_ALL=C TZ=UTC ps -o lstart= -p "$1" 2>/dev/null | tr -s ' ' '_' || true; }
testing() { ps -axo args= | awk -v id="id=$udid" '/bin\/xcodebuild / && index($0, id) && !/awk/ { found = 1 } END { exit !found }'; }
# Held by a run that is still going. The same pid with another start time is somebody else.
held() {
  local by pid
  by=$(readlink "$hold") || return 1
  pid=${by%%,*}
  [ -n "$(started "$pid")" ] && [ "${by#*,}" = "$(started "$pid")" ]
}
# A make inside the one that holds it may go on.
ours() {
  local by pid=$holder
  [ "$holder" != look ] && by=$(readlink "$hold") || return 1
  while [ -n "$pid" ] && [ "$pid" -gt 1 ]; do
    [ "$pid" = "${by%%,*}" ] && return 0
    pid=$(ps -o ppid= -p "$pid" | tr -d ' ')
  done
  return 1
}
take() {
  if held; then ours; return; fi
  if testing; then return 1; fi
  [ "$holder" = look ] && return 0
  local mine
  mine="$holder,$(started "$holder")"
  rm -f "$hold"
  ln -s "$mine" "$hold" 2>/dev/null || return 1
  # Two that found the same dead hold may each clear it, so look again before going on.
  sleep 0.3
  [ "$(readlink "$hold")" = "$mine" ]
}
stamp() { date -u +%Y-%m-%dT%H:%M:%SZ; }

take && exit 0
[ "$most" -gt 0 ] && echo "$(stamp) ev=simulator_wait name=\"$name\" most=${most}s msg=\"another test run is using it\""
until=$((SECONDS + most))
while [ $SECONDS -lt $until ]; do
  sleep "${WAIT_STEP:-5}"
  take && { echo "$(stamp) ev=simulator_free name=\"$name\""; exit 0; }
done
echo "  error: another test run is using \"$name\". Wait for it, or give this run its own: IPAD=\"<its name>\"" >&2
exit 3
