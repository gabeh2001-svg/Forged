#!/bin/bash
# Update test: serves the live version (origin/main) as A, this working tree as B, and B with the version bumped as C,
# then checks the move A -> B -> C keeps the data, waits while busy, switches in one tap, opens offline and puts back a copy.
# Usage: bash tests/update/run.sh   (needs Chromium from Playwright and python3)
set -e
cd "$(dirname "$0")/../.."
export SRV=$(mktemp -d)
mkdir -p $SRV/A $SRV/B $SRV/C
for f in index.html sw.js; do git show origin/main:$f > $SRV/A/$f; done
cp index.html sw.js version.json $SRV/B/
V=$(grep -o "const VERSION='[0-9.]*'" sw.js | grep -o "[0-9.]*[0-9]")
N=$(python3 -c "a,b='$V'.split('.');print(a+'.'+str(int(b)+1))")
sed -E "s/const VERSION=[\"']$V[\"']/const VERSION='$N'/" index.html > $SRV/C/index.html
sed "s/const VERSION='$V'/const VERSION='$N'/" sw.js > $SRV/C/sw.js
printf '{"v":"%s"}\n' "$N" > $SRV/C/version.json
for d in A B C; do cp manifest.json swell-icon-180.png swell-icon-512.png $SRV/$d/; done
# distinct file times, or the test server answers "not modified" and the browser never sees the new worker
touch -d '-2 hours' $SRV/A/*; touch -d '-1 hour' $SRV/B/*; touch $SRV/C/*
ln -sfn $SRV/A $SRV/live
python3 tests/update/serve.py & S=$!; sleep 1
node tests/update/update.mjs || R=$?
node tests/update/onesignal.mjs || R=$?; kill $S; rm -rf $SRV; exit ${R:-0}
