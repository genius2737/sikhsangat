#!/bin/sh
# Run by .github/workflows/phone-build.yml once the emulator is up: the test server with every feature on, then every page.
mkdir -p phone-out
ALL_ON=1 node scripts/phone/standin.mjs apk/server > phone-out/server.txt 2>&1 &
server=$!
sleep 5
LOOKING=1 node scripts/phone/screens-check.mjs apk/emulator.apk phone-out 2>&1 | tee phone-out/screens.txt
grep -q '^All .* pages opened' phone-out/screens.txt
result=$?
kill $server
exit $result
