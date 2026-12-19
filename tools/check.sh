#!/bin/bash
# Everything that must pass before a change reaches Gabe, fastest first.
#   bash tools/check.sh          build check, unit tests, journeys, slow network, every-screen check (quick)
#   bash tools/check.sh --full   also the every-screen check in all layouts and looks, and the update test
set -eo pipefail
cd "$(dirname "$0")/.."
echo "1. Build";            node tools/build.mjs --check
echo "2. Unit tests";       TZ=Europe/London node --test tests/unit/*.test.mjs 2>&1 | grep -E "^# (pass|fail)"
echo "2b. Before and after"; node tests/golden/run.mjs check
echo "2c. Testers' data"; node tests/migrate/run.mjs
echo "3. Journeys";         node tests/journeys.mjs
echo "3b. One handler per tap"; node tests/taps.mjs home && node tests/taps.mjs diet && node tests/taps.mjs workout && node tests/taps.mjs reminders && node tests/taps.mjs timer && node tests/taps.mjs settings && node tests/tour.mjs && node tools/dead-overrides.mjs --check && node tools/hooks.mjs --check
echo "4. Slow network";     node tests/network.mjs
if [ "$1" == "--full" ]; then
 echo "5. Every screen";    node tests/screens.mjs
 echo "6. Updates";         bash tests/update/run.sh
else
 echo "5. Every screen (quick)"; node tests/screens.mjs --quick | head -3
fi
