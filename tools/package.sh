#!/usr/bin/env bash
# Builds dist/job-translator-<version>.zip for upload to the Chrome Web Store.
# Only runtime files go in; README, store copy and tools stay out.
set -euo pipefail
cd "$(dirname "$0")/.."

version=$(python3 -c "import json; print(json.load(open('manifest.json'))['version'])")
out="dist/job-translator-$version.zip"

mkdir -p dist
rm -f "$out"
zip -qr "$out" manifest.json src icons -x '*.DS_Store'
echo "Built $out"
unzip -l "$out"
