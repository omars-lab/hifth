#!/bin/bash
# Retakes the four pictures on the apps design page (docs/design/the-apps.md):
# the Mac app with two pages, the iPad app with the Apple Pencil's pens open,
# the iPad app's "please update" card, and the iPhone app with one page.
#
# Why you run it: the page shows the real apps, so its pictures are retaken
# from the real apps when their look changes.
#
# What it changes: it builds the Mac app and the simulator app, opens each for
# a few seconds, and rewrites docs/design/the-apps/*.jpg. It needs the public
# web build inside the app first:
#     make app-web FLAVOUR=public NO_TAJWEED=1
# It stops if the app holds the private pitch build, because these pictures
# are committed to a public repository. Look at each picture before committing.
#
# Run from the repository root:  scripts/shoot-the-apps.sh
# It logs each step as an ev= line with UTC time to native/shots/the-apps.log.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
out="docs/design/the-apps"
work="native/shots/the-apps"
log="native/shots/the-apps.log"
mkdir -p "$out" "$work"
: > "$log"
say() { echo "$(date -u +%FT%TZ) pid=$$ $*" | tee -a "$log"; }

flavour="$(cat native/WebBundle/.hifth-web-flavour 2>/dev/null || echo none)"
if [ "$flavour" != "public" ]; then
  say "ev=refused flavour=$flavour msg=\"the app holds the $flavour web build; run: make app-web FLAVOUR=public NO_TAJWEED=1\""
  exit 1
fi
if [ -e native/WebBundle/assets/private ]; then
  say "ev=refused msg=\"the app folder holds private data; rebuild the public web build\""
  exit 1
fi
say "ev=start flavour=$flavour"

route="/hafs-kfqc/2:255"
ipad="iPad Pro 13-inch (M5)"
# The app's Apple name is read from the native make file, the one place it is kept.
app_id="$(sed -n 's/^BUNDLE_ID[[:space:]]*:=[[:space:]]*//p' native/Makefile.native)"
[ -n "$app_id" ] || { say "ev=failed msg=\"no BUNDLE_ID line in native/Makefile.native\""; exit 1; }

# 1. The Mac app: the app takes its own picture as it starts.
make app-shot TARGET=mac ROUTE="$route" SHOT_OUT="$work/mac-two-pages.png" >> "$log" 2>&1 </dev/null
say "ev=shot name=mac-two-pages"

# 2. The iPad app with the pens open. The simulator cannot send a squeeze, so
#    the page is handed the same message the app hands it for one.
cat > "$work/pens.js" <<'JS'
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await wait(2500);
  window.__HIFTH_PAGE__?.pencil({ kind: "squeeze", pref: "palette", x: Math.round(innerWidth * 0.5), y: Math.round(innerHeight * 0.45) });
  await wait(900);
  const el = document.querySelector("[data-pencil-pens]");
  return `pens=${el ? "open" : "closed"} radios=${el ? el.querySelectorAll("[role=radio]").length : 0}`;
})()
JS
make app-probe TARGET=ipad ROUTE="$route" EVALFILE="$root/$work/pens.js" DELAY_MS=500 PROBE_SHOT="$work/ipad-pens.png" > "$work/pens-probe.log" 2>&1 </dev/null
grep -q 'pens=open' "$work/pens-probe.log" || { say "ev=failed name=ipad-pens msg=\"the pens did not open; see $work/pens-probe.log\""; exit 1; }
say "ev=shot name=ipad-pens"

# 3. The iPad app's "please update" card. A made-up launch file on this laptop
#    names a lowest version above the app's own, so the app shows its card.
#    The whole simulator screen is photographed, because the card is the
#    app's own and not part of the page.
printf '{"format":1,"lowest":{"ios":"9.9.9","macos":"9.9.9"},"notice":null,"off":[]}' > "$work/made-up-status.json"
udid="$(native/scripts/simulator-udid.sh "$ipad")"
xcrun simctl terminate "$udid" "$app_id" > /dev/null 2>&1 || true
xcrun simctl status_bar "$udid" override --time 9:41 --dataNetwork wifi --wifiMode active --wifiBars 3 --batteryState discharging --batteryLevel 100
SIMCTL_CHILD_HIFTH_STATUS_URL="file://$root/$work/made-up-status.json" SIMCTL_CHILD_HIFTH_ROUTE="$route" \
  xcrun simctl launch "$udid" "$app_id" > /dev/null
sleep 9
xcrun simctl io "$udid" screenshot --type=png "$work/ipad-update-card.png" >> "$log" 2>&1
xcrun simctl terminate "$udid" "$app_id" > /dev/null 2>&1 || true
xcrun simctl status_bar "$udid" clear
say "ev=shot name=ipad-update-card"

# 4. The iPhone app: the same target on a phone simulator.
make app-shot TARGET=ipad IPAD="iPhone 17" ROUTE="$route" SHOT_OUT="$work/iphone-one-page.png" >> "$log" 2>&1 </dev/null
say "ev=shot name=iphone-one-page"

# Smaller copies for the page.
for pair in mac-two-pages:1280 ipad-pens:1100 ipad-update-card:1100 iphone-one-page:1000; do
  name="${pair%%:*}"; size="${pair##*:}"
  test -s "$work/$name.png" || { say "ev=failed name=$name msg=\"no picture was written\""; exit 1; }
  sips -Z "$size" -s format jpeg -s formatOptions 82 "$work/$name.png" --out "$out/$name.jpg" > /dev/null
  say "ev=written file=$out/$name.jpg kb=$(( $(stat -f %z "$out/$name.jpg") / 1024 ))"
done
say "ev=done"
