#!/bin/sh
# Run by .github/workflows/phone-build.yml once the emulator is up: the test server, then the checks.
mkdir -p phone-out
node scripts/phone/standin.mjs apk/server > phone-out/server.txt 2>&1 &
server=$!
sleep 5
node scripts/phone/emulator-check.mjs apk/emulator.apk phone-out 2>&1 | tee phone-out/checks.txt
grep -q '^All checks passed' phone-out/checks.txt
result=$?
kill $server
exit $result
