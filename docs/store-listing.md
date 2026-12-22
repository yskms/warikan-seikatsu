# わりかん生活 ストア掲載情報

App Store（iOS）と Google Play（Android）の掲載文・申告の内容。仕様の正は [plan.md](plan.md)・[screens.md](screens.md)・公開しているプライバシーポリシー（`worker/public/privacy-policy.html`）。機能を変えたら、ここも直す。

**貼り付け用の文は、ストアごとのファイルに分けた**（retracks と同じ形。コンソールの入力順に並べ、貼る中身だけをブロックにして、見出しに字数を付けてある）。

- [ios-app-store-listing.md](ios-app-store-listing.md): App Store Connect へ貼る文（名前・サブタイトル・プロモーション用テキスト・概要・新機能・キーワード・URL・App Review のメモ）と、審査・申告の記録（2.3.10の再挑戦、年齢指定、App プライバシーなど）
- [google-play-listing.md](google-play-listing.md): Play Console へ貼る文（リリースノート・アプリ名・簡単な説明・詳しい説明）と、アプリのコンテンツの申告の記録
- このファイル: 共通の設定（1章）、スクリーンショット・グラフィック（4章）、前提（5章）

**状態（2026-12-16）**: iOS・Androidとも 1.0.3 が公開済み（Androidは2026-12-15 14:33、iOSは同日 19:26のメールで確認。[release.md](release.md)）。確かめていないことは、確かめていないと書いた。

- 掲載文に書くのは、**アプリにある機能だけ**。書かないもの: Premium・広告（どちらもリリース後に導入。plan.md 10章）、履歴を見られる期間の制限、ログインなしのお試し（未実装。screens.md 1章）、Web版、銀行・カードの連携、レシートの読み取り、実際の送金・決済（このアプリは金額の計算だけで、送金は扱わない）。
- 広告とアクセス解析を使っていないことは、掲載文にもプライバシーの申告にも書く。**広告を入れる版では、掲載文・申告・プライバシーポリシーを、入れる前に直す**（ポリシーに、そう書いてある）。
- 名前に「同棲」「折半」が入らないので、サブタイトル・キーワード・説明文で補う（plan.md 14章）。

## 1. 共通

| 項目 | 内容 |
|---|---|
| アプリ名 | わりかん生活 |
| 言語 | **掲載は、いまは日本語のみ。** アプリの画面は、日本語と英語に対応した（`i18n.md`。端末の言語に従う。2026-12-22。ブランチ `feat/i18n-en`）が、**英語の掲載文・スクリーンショット・英語圏向けの名前は、まだ作っていない**（利用者が決める。`i18n.md` 6章）。足すときは、掲載文を言語ごとに別に書き、日本語の掲載を弱めない |
| カテゴリ | App Store: **ファイナンス（主）・ライフスタイル（副）に決めた**（2026-11-27）。日本のApp Storeで、夫婦・カップル・同棲向けの共有家計簿・割り勘アプリ（検索に出た約20本）を調べると、評価数の多いものはすべてファイナンスで、ライフスタイルは評価数が数十件以下の数本だけだった（旅行向けの割り勘は旅行）。副カテゴリでライフスタイルも拾う。Google Play: ファイナンスの案。Playの競合のカテゴリは、まだ調べていない（Androidの提出のときに決める） |
| サポートURL | `https://warikan-seikatsu.app/contact` |
| マーケティングURL | `https://warikan-seikatsu.app/` |
| プライバシーポリシーURL | `https://warikan-seikatsu.app/privacy-policy` |
| 利用規約URL | `https://warikan-seikatsu.app/terms` |
| 問い合わせ先のメール | `support@warikan-seikatsu.app`（ポリシーに載せているもの） |
| 提供者 | yskms |
| 価格・内課金・広告 | 無料。アプリ内課金なし。広告なし |
| 対応端末 | iPhoneのみ（`ios/` の `TARGETED_DEVICE_FAMILY = 1`。iPadのスクリーンショットは要らない）。iOS 16.4以上。Android |
| 提供する国 | App Store: 中国本土以外のすべての国・地域（利用者の申告。2026-11-28）。Google Play: すべての国・地域（GoogleはPlayを中国本土で提供していないので、実質、iOSと同じ）。事業者ステータスの申告は、Play Console の指示で、2027年2月までに行う（審査の送信は止まらない。WBS 6.6）。申告しないと、世界中のPlayから、デベロッパープロフィールとアプリが削除される |
| 人数 | グループは5人まで |
| 通貨 | 日本円のほか、米ドル・ユーロなど8通貨（`worker/src/currencies.ts`）。グループごとに選ぶ |

URLのページは、Workerの静的アセット（`worker/public/`）で、本番のドメインで公開済み（2026-11-26）。ストアの掲載情報に入れるURLと、アプリの中のリンク（`src/legal/legalUrls.ts`）は同じ値。

## 2. App Store（iOS）

**[ios-app-store-listing.md](ios-app-store-listing.md) へ移した**（貼り付け用の文と、審査・申告の記録）。

## 3. Google Play（Android）

**[google-play-listing.md](google-play-listing.md) へ移した**（貼り付け用の文と、アプリのコンテンツの申告の記録）。

## 4. スクリーンショット・フィーチャーグラフィック

作成済み（2026-11-26）。

- **フィーチャーグラフィック（Google Play）**: `assets/feature-graphic.png`（1024×500、透過なし）。赤地（`#C8000C`）に白で「わりかん生活」。**仮案**（plan.md 14章）。
- **アプリアイコン**: `assets/icon.png`（1024×1024、透過なし）。Playのストア用は `assets/play-store-icon-512.png`（512×512、`icon.png` を縮小）。
- **スクリーンショット**: 7枚。`assets/store-screenshots/` に、撮影画像（`raw/ja/` がiOSシミュレータの iPhone 18 Pro・1206×2622、`raw-android/ja/` がAndroidエミュレータ・1080×2424）と、見出しを合成した完成品（`ios/ja/` が**1206×2622**、`ios-large/ja/` が1320×2868、`play/ja/` が1080×1920）がある。App Store Connect の iPhone 6.3インチの枠（必須）が受け付けるのは、1179×2556 と 1206×2622 だけなので、**App Storeへ上げるのは `ios/ja/`**（`ios-large/ja/` は、6.9インチの枠に別に上げたいときだけ。1320×2868 はこの枠に入らない。**2026-12-01の再提出では、6.9インチの枠の画像を全部削除し、6.3インチの枠だけにした**）。Playは `play/ja/`。合成は `scripts/store-screenshots/compose.sh`（生成物は手で編集しない）。
  - 見出しは、このアプリの言葉で書いた（plan.md 14章の方針。他のアプリの文言を使わない）。背景は、赤（`#C8000C`。アイコンの地。白い文字が約5.9:1）と、淡いピンク（アクセント `#FC75A4` を白に約32%混ぜた派生色）を交互にした。白に近い中立色は、白いストアのページで画像の縁が消えるので使わない。書体は Noto Sans JP（OFL。`scripts/store-screenshots/fonts/`）。

| 番号 | 見出し | 補足 | 画面 |
|---|---|---|---|
| 01-home | **iOS（1.0.1で申請。2026-12-03）**: iPhoneとAndroidの組み合わせでも使える。（1.0.0で通った見出し〔名前なし。戻さない〕: 「機種が違っても、2人で同じグループ。」。2.3.10 の扱いは [ios-app-store-listing.md](ios-app-store-listing.md) の「2.3.10の再挑戦（1.0.1・1.0.2）」）。**Play**: AndroidとiPhoneの組み合わせでも使える。（iOSの審査中〔2026-11-28〜12-03〕は「共同の生活費を、月ごとにかんたん精算。」にしていた。iOSの公開後、2026-12-03に戻した）。下の注を参照 | 同じアプリで、記録も精算もいっしょに。 | ホーム（11月） |
| 02-shares | 家賃は7:3、食費は半分ずつ。 | 費目ごとに、負担割合を決めておけます。 | カテゴリと負担割合 |
| 03-cap | 外食費は月1万円まで、自分が負担。 | 上限を超えた分は、決めた割合で分担。 | カテゴリの編集（上限額） |
| 04-expense | 入力は、数タップでかんたん。 | 金額・日付・支払った人・費目を選ぶだけ。 | 支出の登録 |
| 05-breakdown | 負担額は、費目ごとに自動で計算。 | 支払額・負担額・差額が、ひと目で分かります。 | ホームの「内訳を見る」 |
| 06-settle | 精算は、今月でも、来月にまとめても。 | 送金ごとに、精算か繰越を選べます。 | ホーム（締めた10月。精算完了・繰越） |
| 07-recurring | 家賃は、毎月自動で登録。 | 固定費は、日付が来ると支出になります。 | 固定費の一覧 |

  - 1枚目の「iPhoneとAndroidでも」は、plan.md 14章の訴求の軸（連携は、機能）。**App Storeでも、Androidの名前入り（B）で通って、公開されている**（2026-12-05。説明文・プロモーション用テキストは1.0.1、1枚目のスクリーンショットは1.0.2。経緯は [ios-app-store-listing.md](ios-app-store-listing.md) の「2.3.10の再挑戦（1.0.1・1.0.2）」）。1.0.0は、2026-11-28に、ガイドライン 2.3.10（他のプラットフォームへの言及）で却下された。Appleに、例外に当たるかと、書き方を質問したが、定型の返事で、答えは無かった（2026-12-01）。そこで、いったん名前を出さない書き方（「スマホの機種が違っても、同じグループを使えます」）で再提出して公開し（2026-12-03）、そのあとで、Bの書き方（「iPhoneとAndroidの組み合わせでも使える」）で再挑戦して、通った。Appleに折れた方針ではない（Appleは質問の中身を見ずに定型で返したので、遠慮しすぎない、という利用者の方針。2026-12-01）。**利用者の指示なしに、iOSの掲載を、名前なしの書き方へ戻さない**（CLAUDE.md）。「メーカーが違っても」は、1.0.0の再提出の審査で、指摘の材料を増やさないため、避けた。**Playの1枚目と詳しい説明からは、iOSの1.0.0の審査中だけ外していた**（2026-11-28〜12-03。別の理由: iOSの審査中に、Androidを先に出すと、「iPhoneとも使える」が、公開前の訴求になるため）。iOSが公開されたので、**2026-12-03に戻した**（利用者の決定。一番のアピールポイント）。`compose.sh` の `headline_play_01` が、Play用の見出し。Play の 9:16（下を切る）では、4枚目のキーパッドが写らない（見出しを「電卓つき」にしないのは、そのため。iOSの完成品は、キーパッドまで写る）。
  - **撮影用のデータは、すべて架空**（人名「あなた」「ゆうな」、品名、金額）。本番のWorkerには通信しない。**偽のサーバー**（`scripts/store-screenshots/fakeServer.js`）が、アプリの `fetch` とログイン状態を差し替える。応答の金額は、コードで計算する（合計・送金額が食い違わない。Nodeで、11月の合計148,090円・あなた99,085円・ゆうな49,005円・ゆうな→あなた16,845円になることを確かめた）。月の状態は、画面に出ない範囲で現実とずれている（`fakeServer.js` の先頭）。
  - **撮り直す手順**:
    1. `scripts/store-screenshots/fake-mode.sh on`（`package.json` の `main` を、偽の入口 `scripts/store-screenshots/entry.js` にする）。
    2. Androidは、`cd android && nice -n 10 ./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a` で release の APK を作り、エミュレータ（`Filto_API_36`）に入れる。iOSは、`xcodebuild -workspace ios/app.xcworkspace -scheme app -configuration Release -sdk iphonesimulator -destination 'id=<UDID>' ONLY_ACTIVE_ARCH=YES build` で release の `.app` を作り、`xcrun simctl install` で入れる。**release で撮る**（debug は LogBox が写る）。
    3. **端末（シミュレータ・エミュレータ）の言語を日本語にする。** 偽のサーバーのデータは日本語だが、画面の文字は、端末の言語で決まる（多言語対応のあと。`i18n.md`）。英語で画面を確かめたあとは、端末の言語・アプリごとの言語設定が英語のままだと、**データは日本語、文字は英語**の画像になる。撮る前に、ホームの見出し（「ホーム」「設定」）が日本語であることを見る。iOSのシミュレータの、アプリごとの設定は `xcrun simctl spawn <UDID> defaults delete com.yskms.warikanseikatsu` で消せる（アプリの設定が、`AppleLanguages` を持っていると、そちらが優先される）。
    4. ステータスバーを揃える。Android: `settings put global sysui_demo_allowed 1` のあと、`am broadcast -a com.android.systemui.demo -e command` に、`enter`・`clock -e hhmm 0941`・`battery -e level 100 -e plugged false`・`network -e wifi show -e level 4 -e fully true`・`network -e mobile hide`・`notifications -e visible false` を順に渡す（戻すときは `exit` と `settings delete global sysui_demo_allowed`）。iOS: `xcrun simctl status_bar <UDID> override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3 --cellularBars 4 --operatorName ''`（戻すときは `clear`）。
    5. 画面を開いて撮る（`adb exec-out screencap -p`、`xcrun simctl io <UDID> screenshot`）。手順: ホーム（01）、設定 → カテゴリと負担割合（02）、外食の行（03）、「＋」で金額 `4280`・費目「食費」を選ぶ（04）、ホームで「内訳を見る」（05）、ホームの月の「＜」で10月（06）、設定 → 固定費（07）。
    6. `scripts/store-screenshots/compose.sh`（必要なら、画像の名前を引数に渡す）。
    7. **`scripts/store-screenshots/fake-mode.sh off` で戻す。** `src/appConfig.test.ts` が、`main` が `expo-router/entry` であることを `npm test` で確かめる（偽の入口のまま出荷しない）。
  - App Store は、1枚から10枚。JPEG・PNG、透過なし。iPhone 6.3インチの枠の対応サイズは、1179×2556・2556×1179・1206×2622・2622×1206（2026-11-27に、App Store Connect の画面で確認した）。Google Play は、スマートフォン用に2〜8枚（JPEG または 24ビットPNG。辺は320〜3840px。長辺は短辺の2倍まで。9:16 の 1080px 以上を4枚以上出すと、おすすめの掲載の対象になる）。

## 5. この内容が前提にしていること

- ログインが必須で、Appleまたは Googleのアカウント（`sub` だけを保存）で認証すること。
- 広告・アクセス解析・内課金が、まだ入っていないこと。入れるときは、掲載文・App プライバシー・データ セーフティ・年齢指定（広告の項目）・ポリシーを、先に直す。
- 画面が日本語だけであること。
- 5人までのグループ、通貨8種、費目・固定費・月締め・精算・繰越・脱退・アカウント削除が、実装済みであること（[wbs.md](wbs.md)）。
