#!/usr/bin/env bash
# Google Play の英語用フィーチャーグラフィック（assets/feature-graphic-en.png）を、日本語用（assets/feature-graphic.png）から作る。
# 日本語用の「わりかん生活」のロゴは、画素のまま切り出して使い（描き直さない）、少し上へ上げて、下に「- Warikan Life -」を足す
# （利用者の指定。2026-12-22）。日本語用の画像は、変えない。出力はコミットする。
# 書体: Noto Sans JP Bold（OFL。scripts/store-screenshots/fonts/。スクリーンショットの見出しと同じ）。
# 必要なもの: ImageMagick（`magick`）。
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
src="$root/assets/feature-graphic.png"
font="$root/scripts/store-screenshots/fonts/NotoSansJP-Bold.ttf"
out="$root/assets/feature-graphic-en.png"
red='#C8000C' # アイコンの地・site.css の --brand と同じ

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# ロゴ（白い字）の領域。元の画像では、x 140〜886・y 193〜307 にあり、まわりに余白を付けて切り出す。
magick "$src" -crop 764x134+130+183 +repage "$tmp/logo.png"

# 1024x500 の赤地。ロゴと英語の行の、ひとかたまりが、縦の中央に来る（ロゴの上端 y=131、英語の行の下端 y=約364）。
# Google Play: 透過なし・8ビット（24ビットPNG）。
magick -size 1024x500 "xc:$red" \
  "$tmp/logo.png" -gravity north -geometry +0+121 -composite \
  -font "$font" -pointsize 54 -kerning 7 -fill white -gravity north -annotate +0+320 "- Warikan Life -" \
  -strip -alpha off -depth 8 -colorspace sRGB "$out"

echo "done: $out"
