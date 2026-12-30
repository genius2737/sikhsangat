#!/bin/bash
# Makes /home/user/kit ready on GitHub's machine: stand-in for every outside site, private test data, the browser. Run from the
# checked out code. Nothing outside is asked by the app; only `live` runs (LIVE=1) open the real address, to look and listen.
set -e
K=/home/user/kit; sudo mkdir -p /home/user; sudo chown "$USER" /home/user; ln -sfn "$PWD" /home/user/sikhsangat
mkdir -p $K/shots $K/out $K/cert $K/smoke/tools/node_modules/playwright; cp -r scripts/deep-check/* $K/
echo '{}' > $K/smoke/tools/package.json; cp $K/browser.cjs $K/smoke/tools/node_modules/playwright/index.js; echo '{"name":"playwright","main":"index.js"}' > $K/smoke/tools/node_modules/playwright/package.json
cd $K
openssl req -x509 -newkey rsa:2048 -nodes -keyout cert/k.pem -out cert/c.pem -days 60 -subj /CN=standin 2>/dev/null
openssl x509 -in cert/c.pem -pubkey -noout | openssl pkey -pubin -outform der | openssl dgst -sha256 -binary | base64 > cert/spki.txt
[ -f tone.mp3 ] || { command -v ffmpeg >/dev/null || { sudo apt-get update -qq; sudo apt-get install -y -qq ffmpeg >/dev/null; }; ffmpeg -loglevel error -y -f lavfi -i sine=440:duration=${TONE:-20} -q:a 9 tone.mp3; }
node run-seed.mjs /home/user/sikhsangat $K/data > seed.log 2>&1 || true
node flags.mjs /home/user/sikhsangat $K/data
(setsid node $K/standin.mjs /home/user/sikhsangat > $K/standin.log 2>&1 &); sleep 2; curl -s -o /dev/null -w 'stand-in %{http_code}\n' 'http://127.0.0.1:8442/?u=https%3A%2F%2Fapi.banidb.com%2Fv2%2Fbanis'
