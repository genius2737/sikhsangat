#!/bin/sh
# Run by .github/workflows/phone-build.yml once the emulator is up: the test server with an update waiting, behind a door that is shut at first.
mkdir -p phone-out
UPDATES=apk/update/app-updates node scripts/phone/standin.mjs apk/server 8792 > phone-out/server.txt 2>&1 &
server=$!
sleep 5
node scripts/phone/update-check.mjs apk/emulator.apk phone-out 2>&1 | tee phone-out/update.txt
grep -q '^All checks passed' phone-out/update.txt
result=$?
kill $server
exit $result
