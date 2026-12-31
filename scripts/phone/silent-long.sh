#!/bin/sh
# Run by .github/workflows/phone-build.yml once the emulator is up: the test server with long recordings, then the check.
mkdir -p phone-out
LONG=1 node scripts/phone/standin.mjs apk/server > phone-out/server.txt 2>&1 &
server=$!
sleep 8
node scripts/phone/silent-long.mjs apk/emulator.apk phone-out 2>&1 | tee phone-out/silent.txt
grep -q '^All checks passed' phone-out/silent.txt
result=$?
kill $server
exit $result
