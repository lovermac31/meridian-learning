#!/bin/sh
# Site icons from the official badge file. It is only ever shown at its own size or smaller, never enlarged.
# Usage: official-icons.sh <jurassic-english-logo-200.png> <public folder>
set -e
O="$1"; P="$2"
sq() { magick "$O" -background none -gravity center -extent 200x200 -filter Lanczos -resize "$1x$1" "$2"; }
sq 16 "$P/favicon-16x16.png"; sq 32 "$P/favicon-32x32.png"
T=$(mktemp -d); sq 48 "$T/48.png"; magick "$P/favicon-16x16.png" "$P/favicon-32x32.png" "$T/48.png" "$P/favicon.ico"
magick "$O" -filter Lanczos -resize 156x156 -background '#101820' -gravity center -extent 180x180 -flatten "$P/apple-touch-icon.png"
rm -r "$T"
