#!/bin/bash
# Usage: sheet.sh <captureDir> <view d|m> <height> <width> <slug>... -> <captureDir>/sheet-<view>.jpg (first screens side by side)
D=$1; V=$2; H=$3; W=$4; shift 4; F=(); for s in "$@"; do F+=("$D/$s-$V.jpg"); done
magick "${F[@]}" -crop "x$H+0+0" +repage -resize "${W}x" +append "$D/sheet-$V.jpg"
