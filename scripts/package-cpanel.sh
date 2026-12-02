#!/usr/bin/env bash
# Builds the site and packages it for cPanel "Setup Node.js App".
# Run on Linux or WSL (not Windows PowerShell) so native files match the server.
# Output: deploy/ folder and methods-consultancy-cpanel.zip
set -euo pipefail

cd "$(dirname "$0")/.."

rm -rf .next deploy methods-consultancy-cpanel.zip
npm install --no-audit --no-fund
BUILD_STANDALONE=1 npm run build

mkdir deploy
cp -r .next/standalone/. deploy/
mkdir -p deploy/.next
cp -r .next/static deploy/.next/static
cp -r public deploy/public

# Passenger on cPanel starts the file named in "Application startup file".
# Next's standalone server.js is that file, so nothing else is needed.
test -f deploy/server.js

(cd deploy && zip -qr ../methods-consultancy-cpanel.zip . -x "*.map")
echo
echo "Done. Upload methods-consultancy-cpanel.zip to cPanel."
du -sh methods-consultancy-cpanel.zip
