#!/usr/bin/env bash
# 公開サイト（worker/public/。トップ `/` と `/en/`）が使う画像を、assets/ から作る。出力はコミットする（デプロイのときに、このスクリプトは走らない）。
# 元の画像（assets/）を直したときや、載せるスクリーンショットを替えるときに、もう一度実行する。
#   - images/hero.webp   : トップの一番上のバナー（assets/feature-graphic.png。Google Play のフィーチャーグラフィックと同じ絵。切り取らない）
#   - images/hero-en.webp・og-en.jpg : 英語のトップ（/en/）用。assets/feature-graphic-en.png（「わりかん生活」の下に「- Warikan Life -」。scripts/generate-feature-graphic-en.sh で作る）から、hero.webp・og.jpg と同じ作り方で。
#   - images/shot-en-*.webp : 英語のトップ（/en/）用の画面（assets/store-screenshots/raw/en/。米ドル・Alex と Jamie。日本語と同じ7枚）
#   - images/shot-zh-*.webp・shot-vi-*.webp : 中国語（簡体字。/zh/）・ベトナム語（/vi/）のトップ用の画面（raw/zh/・raw/vi/。同じ7枚）。バナー・SNS用の画像は、英語と同じ（hero-en.webp・og-en.jpg。名前が同じ「Warikan Life」）
#   - images/shot-*.webp : アプリの画面（ヘッドライン・枠なしの assets/store-screenshots/raw/ja/ を縮小。英語は shot-en-*.webp）。トップの、スマートフォンの枠の中に載せる。
#     枠は CSS で描く（site.css の .phone）。画像は、実際のアプリの画面だけ（作り物の画面を作らない）。
#   - images/og.jpg      : SNS・検索で出る画像（1200x630。assets/feature-graphic.png の赤い背景を広げたもの）
#   - app-icon.png・apple-touch-icon.png・favicon.ico : アイコン（assets/icon.png から）。
#     favicon.ico と apple-touch-icon.png は、ブラウザ・iOSがルートから自動で取りに来るので、全ページで効く。
# 必要なもの: ImageMagick（`magick`）。macOSなら `brew install imagemagick`。
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
raw="$root/assets/store-screenshots/raw"
out="$root/worker/public"

mkdir -p "$out/images"

# バナー。フラットな赤と白の字なので、ロスレスでも小さい（背景の赤が1段階ずれると、全幅に広げたときに継ぎ目が見える）（site.css の .banner の背景の赤は、この絵の背景と同じ #c8000c）。
magick "$root/assets/feature-graphic.png" -alpha off -strip -define webp:lossless=true "$out/images/hero.webp"
magick "$root/assets/feature-graphic-en.png" -alpha off -strip -define webp:lossless=true "$out/images/hero-en.webp"

# スクリーンショット。幅600px（表示は、最大でも約17rem。2倍の密度までは足りない大きさだが、枠の中で見る大きさでは十分）。
shot() { # <言語> <元のファイル名> <出力名>。日本語は shot-<名前>.webp、ほかは shot-<言語>-<名前>.webp
  local suffix=""; [ "$1" != "ja" ] && suffix="$1-"
  magick "$raw/$1/$2.png" -alpha off -resize 600x -strip -quality 82 "$out/images/shot-$suffix$3.webp"
}
for lang in ja en zh vi; do
  shot $lang 01-home home
  shot $lang 02-shares shares
  shot $lang 03-cap cap
  shot $lang 04-expense expense
  shot $lang 05-breakdown breakdown
  shot $lang 06-settle settle
  shot $lang 07-recurring recurring
done

# SNS用の画像。feature-graphic.png の背景の赤（左上の画素）で、1200x630に広げる。
bg="$(magick "$root/assets/feature-graphic.png" -format '%[pixel:p{2,2}]' info:)"
magick "$root/assets/feature-graphic.png" -resize 1200x -background "$bg" -gravity center -extent 1200x630 -strip -quality 88 "$out/images/og.jpg"
magick "$root/assets/feature-graphic-en.png" -resize 1200x -background "$bg" -gravity center -extent 1200x630 -strip -quality 88 "$out/images/og-en.jpg"

# アイコン。
magick "$root/assets/icon.png" -resize 192x192 -strip "$out/app-icon.png"
magick "$root/assets/icon.png" -resize 180x180 -strip "$out/apple-touch-icon.png"
magick "$root/assets/icon.png" -define icon:auto-resize=48,32,16 "$out/favicon.ico"

echo "done: $out"
