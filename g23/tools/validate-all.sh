#!/bin/sh
# Every practice module and topic, JOBS at a time (4): sh g23/tools/validate-all.sh [questions per score band, 200]
cd "$(dirname "$0")/../.." || exit 1
d=$(mktemp -d)
node -e 'global.window={};const f=require("fs");["catalog","topics"].forEach(n=>eval(f.readFileSync("g23/"+n+".js","utf8")));console.log([...new Set(window.G23_PRACTICE.map(p=>p.module))].join("\n"))' > "$d/mods"
N=${1:-200} D=$d xargs -P"${JOBS:-4}" -I{} sh -c 'node g23/tools/validate-practice.js {} $N > "$D/{}.txt" 2>&1 || { echo "FAIL {}"; grep FAIL "$D/{}.txt" | head -3; }' < "$d/mods"
n=$(wc -l < "$d/mods"); k=$(cat "$d"/*.txt | grep -c "PRACTICE CHECK OK"); rm -rf "$d"
[ "$n" -eq "$k" ] && echo "PRACTICE CHECK OK: all $n modules and topics" || { echo "PRACTICE CHECK FAILED: $k of $n modules pass"; exit 1; }
