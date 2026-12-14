#!/usr/bin/env bash
# Run from a clean checkout. The publishing job never executes a downloaded package.
set -euo pipefail
version=$(python3 -c 'import tomllib; print(tomllib.load(open("python/pyproject.toml", "rb"))["project"]["version"])')
base="https://github.com/sonnypyo/caniglass/releases/download/v$version"
mkdir dist
cd dist
for file in "caniglass-$version-py3-none-any.whl" "caniglass-$version.tar.gz"; do
  curl --proto '=https' -fsSL --retry 3 "$base/$file" -o "$file"
  grep -F "  $file" ../python/SHA256SUMS | sha256sum -c -
done
