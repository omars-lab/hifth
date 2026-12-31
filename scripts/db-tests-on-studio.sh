#!/usr/bin/env bash
# The Mac Studio's half of scripts/db-tests-before-push.mjs, which sends it there with the database
# folder and starts it. Not for use on the laptop.
#   db-tests-on-studio.sh <folder>    a throwaway folder under ~/remote-runs/work/, removed at the end
# It makes a new database from every database change, runs the access tests on it, and removes it.
# One run at a time: they share the database's name and ports.
set -euo pipefail
dir=$1
case "$dir" in "$HOME"/remote-runs/work/hifth-db-*) ;; *) echo "ev=db_tests_bad_folder dir=$dir" >&2; exit 2 ;; esac
export PATH="/usr/local/bin:$PATH"
if [ -z "${HIFTH_DB_LOCKED:-}" ]; then
  mkdir -p "$HOME/remote-runs/locks"
  code=0
  HIFTH_DB_LOCKED=1 lockf -k -t 900 "$HOME/remote-runs/locks/hifth-db-tests.lock" bash "$0" "$dir" || code=$?
  [ "$code" -ne 75 ] || echo "ev=db_tests_busy msg=\"another run held the Studio's test database for 15 minutes; try again\"" >&2
  rm -rf "$dir"
  exit "$code"
fi

cd "$dir"
id=hifth-db-tests  # its own name and ports, so a hifth database someone runs there by hand is not touched
sed -i '' -e "s/^project_id = .*/project_id = \"$id\"/" -e 's/= 543\([0-9][0-9]\)$/= 573\1/' supabase/config.toml
gone() { supabase stop --project-id "$id" --no-backup >/dev/null 2>&1 || true; }
trap gone EXIT
trap 'exit 129' HUP
trap 'exit 143' TERM
gone  # what a run that was cut off left behind

node=$(ls -d "$HOME"/.nvm/versions/node/v22.*/bin 2>/dev/null | tail -1 || true)
[ -n "$node" ] || { echo "ev=db_tests_no_node fix=\"nvm install 22, on the Studio\"" >&2; exit 2; }
export PATH="$node:$PATH"
# Only what the tests reach: the database, its web door, sign-in and storage (whose tables they check).
log=$(supabase start --workdir . -x studio,postgres-meta,logflare,vector,edge-runtime,mailpit,imgproxy,realtime,supavisor 2>&1) \
  || { printf '%s\n' "$log" | grep -viE 'key|secret|password|jwt' | tail -20 >&2 || true; echo "ev=db_tests_start_failed" >&2; exit 1; }
HIFTH_DB_TESTS=here node scripts/db-tests-before-push.mjs --always
