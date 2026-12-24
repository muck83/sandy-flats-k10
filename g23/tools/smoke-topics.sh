#!/bin/sh
# Browser test of every practice topic (or those matching $1, a grep pattern), JOBS at a time (4): sh g23/tools/smoke-topics.sh ['^g8-']
# Each topic: every skill at three scores, laptop and phone: question, miss screen, worked example; errors, scrolling, overflow.
cd "$(dirname "$0")/../.." || exit 1
out=${TMPDIR:-/tmp}/g23-smoke; mkdir -p "$out"; rm -f "$out"/*.txt
ls g23/practice/topics | sed 's/\.js$//' | grep -E "${1:-.}" | awk '{print $1, 8900+NR}' | xargs -P${JOBS:-4} -L1 sh -c 'g=$(echo "$0" | sed "s/^g\([0-9]*\)-.*/\1/"); timeout 300 node g23/tools/serve.js $1 node g23/tools/smoke-practice.js $0 g${g}01 > "'"$out"'/$0.txt" 2>&1; grep -q "SMOKE OK" "'"$out"'/$0.txt" || { echo "FAIL $0"; head -6 "'"$out"'/$0.txt"; }'
n=$(grep -l "SMOKE OK" "$out"/*.txt | wc -l); t=$(ls "$out"/*.txt | wc -l); echo "TOPIC SMOKE: $n of $t topics OK"; [ "$n" = "$t" ]
