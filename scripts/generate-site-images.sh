#!/usr/bin/env bash
# 公開サイト（worker/public/。トップ `/` と `/en/`）が使う画像を、assets/ から作る。出力はコミットする（デプロイのときに、このスクリプトは走らない）。
# 元の画像（assets/）を直したときや、載せるスクリーンショットを替えるときに、もう一度実行する。
#   - images/shot-*.webp : アプリの画面（ヘッドライン・枠なしの assets/store-screenshots/raw/ja/ を縮小）。トップのギャラリー用。
#   - images/og.jpg      : SNS・検索で出る画像（1200x630。assets/feature-graphic.png の赤い背景を広げたもの）
#   - app-icon.png・apple-touch-icon.png・favicon.ico : アイコン（assets/icon.png から）。
#     favicon.ico と apple-touch-icon.png は、ブラウザ・iOSがルートから自動で取りに来るので、全ページで効く。
# 必要なもの: ImageMagick（`magick`）。macOSなら `brew install imagemagick`。
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
raw="$root/assets/store-screenshots/raw/ja"
out="$root/worker/public"

mkdir -p "$out/images"

# スクリーンショット。幅480px（表示は約224px。2倍の密度まで）。
shot() { # <元のファイル名> <出力名>
  magick "$raw/$1.png" -alpha off -resize 480x -strip -quality 82 "$out/images/shot-$2.webp"
}
shot 01-home home
shot 02-shares shares
shot 03-cap cap
shot 04-expense expense
shot 06-settle settle
shot 07-recurring recurring

# SNS用の画像。feature-graphic.png の背景の赤（左上の画素）で、1200x630に広げる。
bg="$(magick "$root/assets/feature-graphic.png" -format '%[pixel:p{2,2}]' info:)"
magick "$root/assets/feature-graphic.png" -resize 1200x -background "$bg" -gravity center -extent 1200x630 -strip -quality 88 "$out/images/og.jpg"

# アイコン。
magick "$root/assets/icon.png" -resize 192x192 -strip "$out/app-icon.png"
magick "$root/assets/icon.png" -resize 180x180 -strip "$out/apple-touch-icon.png"
magick "$root/assets/icon.png" -define icon:auto-resize=48,32,16 "$out/favicon.ico"

echo "done: $out"
