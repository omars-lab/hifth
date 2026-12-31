#!/usr/bin/env bash
# The Mac Studio's half of scripts/browser-tests.mjs, which sends it there with the checkout's
# files and the built site, and starts it. Not for use on the laptop.
#   browser-tests-on-studio.sh <folder> [playwright test options]
# <folder> is a throwaway folder under ~/remote-runs/work/. The caller fetches the results from
# it and removes it. A run that is cut off removes its own; one cut off while sending goes a day later.
# One run at a time: a run uses about half the Studio, and they share a port.
# Its input is held open by the caller. When it closes (a Ctrl-C, a dropped connection), the run stops.
set -euo pipefail
dir=$1; shift
case "$dir" in "$HOME"/remote-runs/work/hifth-e2e-*) ;; *) echo "ev=browser_tests_bad_folder dir=$dir" >&2; exit 2 ;; esac
lock="$HOME/remote-runs/locks/hifth-browser-tests.lock"
if [ -z "${HIFTH_E2E_LOCKED:-}" ]; then
  mkdir -p "$(dirname "$lock")"
  export HIFTH_E2E_LOCKED=1
  code=0
  lockf -k -s -t 0 "$lock" bash "$0" "$dir" "$@" || code=$?
  if [ "$code" -eq 75 ]; then
    echo "  another run has the Studio's browsers; waiting up to 45 minutes for it"
    code=0
    lockf -k -s -t 2700 "$lock" bash "$0" "$dir" "$@" || code=$?
    [ "$code" -ne 75 ] || echo "ev=browser_tests_busy msg=\"other runs held the Studio's browsers for 45 minutes; try again\"" >&2
  fi
  exit "$code"
fi

find "$HOME/remote-runs/work" -maxdepth 1 -name 'hifth-e2e-*' -mtime +1 ! -path "$dir" -exec rm -rf {} +
node=$(ls -d "$HOME"/.nvm/versions/node/v22.*/bin 2>/dev/null | tail -1 || true)
[ -n "$node" ] || { echo "ev=browser_tests_no_node fix=\"nvm install 22, on the Studio\"" >&2; exit 2; }
export PATH="$dir/.run-bin:$node:/usr/local/bin:$PATH" COREPACK_ENABLE_DOWNLOAD_PROMPT=0
# One test makes a GIF with ffmpeg and skips itself without it; a skip nobody sees is a test lost.
command -v ffmpeg >/dev/null || { echo "ev=browser_tests_no_ffmpeg fix=\"brew install ffmpeg, on the Studio\"" >&2; exit 2; }

cd "$dir"
mkdir -p .run-bin
corepack enable --install-directory "$dir/.run-bin" pnpm
quiet() { "$@" > .run-setup.log 2>&1 < /dev/null || { tail -20 .run-setup.log >&2; echo "ev=browser_tests_setup_failed step=\"$*\"" >&2; exit 2; }; }
quiet pnpm install --frozen-lockfile --prefer-offline
cd apps/web
# Fetches nothing when the browsers this Playwright wants are already there.
quiet node_modules/.bin/playwright install chromium firefox webkit

HIFTH_E2E_PORT=5990 node_modules/.bin/playwright test --workers="${HIFTH_E2E_WORKERS:-8}" "$@" < /dev/null &
run=$!
exec 3<&0
( cat <&3 >/dev/null; touch "$dir/.cut-off"; kill -INT "$run"; sleep 20; kill -KILL "$run" ) 2>/dev/null &
watch=$!
code=0
wait "$run" || code=$?
# The watcher first, then what it was waiting on: the other way round it would take this for a cut-off.
waiting=$(pgrep -P "$watch" || true)
kill "$watch" 2>/dev/null || true
[ -z "$waiting" ] || kill $waiting 2>/dev/null || true
# Nobody is left to fetch the results of a run that was cut off.
[ ! -e "$dir/.cut-off" ] || rm -rf "$dir"
exit "$code"
