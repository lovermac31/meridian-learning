#!/bin/bash
# Run only the unit tests that mention any of the given words.
# usage: bash scripts/atlas/related-tests.sh "Word|OtherWord"
# Stops when nothing matches: with no files, node --test would run every test-like script in the repo.
set -u
cd "$(dirname "$0")/../.." || exit 2
files=()
while IFS= read -r f; do files+=("$f"); done < <(grep -rlE "$1" tests --include='*.test.ts' --include='*.test.tsx' --include='*.test.mjs' | sort -u)
if [ "${#files[@]}" -eq 0 ]; then echo "no unit test mentions: $1"; exit 3; fi
echo "${#files[@]} test files"
node --import tsx --test "${files[@]}"
