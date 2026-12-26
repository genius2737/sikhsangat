#!/bin/sh
# A certificate for https://localhost, made new for one test run and trusted only by the emulator's copy of the app.
# Used by .github/workflows/phone-build.yml: certs.sh <folder>
set -e
mkdir -p "$1"; cd "$1"
openssl req -x509 -newkey rsa:2048 -nodes -days 3 -subj "/CN=Sangat Saathi test run" -keyout ca.key -out ca.crt 2>/dev/null
openssl req -newkey rsa:2048 -nodes -subj "/CN=localhost" -keyout server.key -out server.csr 2>/dev/null
printf 'subjectAltName=DNS:localhost\nbasicConstraints=CA:FALSE\nextendedKeyUsage=serverAuth\n' > ext
openssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 3 -extfile ext -out server.crt 2>/dev/null
rm -f ca.key ca.srl server.csr ext
