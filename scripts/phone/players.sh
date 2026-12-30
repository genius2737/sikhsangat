#!/bin/sh
# Run by .github/workflows/phone-build.yml once the emulator is up: the test server with an update waiting, then the two checks.
mkdir -p phone-out
UPDATES=apk/update/app-updates node scripts/phone/standin.mjs apk/server > phone-out/server.txt 2>&1 &
server=$!
sleep 5
node scripts/phone/players-check.mjs apk/emulator.apk phone-out 2>&1 | tee phone-out/players.txt
grep -q '^All checks passed' phone-out/players.txt
result=$?
kill $server
exit $result
