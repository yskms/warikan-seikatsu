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
| アプリ名 | 日本語: わりかん生活。**英語: `Warikan Life: Shared Expenses`（29字。2026-12-22に、利用者が決めた）**。アイコンは「わ」のまま、全言語で共通。アプリ内の英語の表記は「Warikan Life」（ホーム画面の名前・ログイン画面の題・招待の共有文・英語の公式サイトの法務ページ）で、ストアの名前の「Warikan Life」の部分と揃える。ホーム画面の名前は、端末の言語で替わる（`app.json` の `locales` → `locales/ja.json`・`locales/en.json`。iOSは `InfoPlist.strings` の `CFBundleDisplayName`、Androidは `values-b+en/strings.xml` の `app_name`。`src/appConfig.test.ts` が、`supportedLocales` と揃っていることを見ている）。英語名の理由: 「Warikan」に近い名前の既存アプリ（割り勘系）が、両ストアにあるため、ブランドだけの名前にせず、「Shared Expenses」で用途を足した |
| 言語 | **英語（English (U.S.)・en-US。App Storeの主の言語・Playのデフォルト言語。2026-12-24に、日本語から変えた）と日本語**（利用者の決定。2026-12-22。海外のユーザーにも使ってもらうための多言語対応。`i18n.md`）。日本語の名前「わりかん生活」と日本語の掲載は変えない。英語の名前・掲載文・キーワードは、[ios-app-store-listing.md](ios-app-store-listing.md)・[google-play-listing.md](google-play-listing.md) の「2E」（作成済み。入力済み・公開済み）。**中国語（簡体字）・ベトナム語は、掲載する**（利用者の決定。2026-12-23）。掲載文の案は、同じファイルの「2Z」「2V」（**2026-12-24に、ストアへ入力した**。Play・App Storeとも公開済み（2026-12-24）。App Storeは、配信可能174・配信不可1〔中国本土〕。スクリーンショットは、iOS・Google Play用とも作成済み（2026-12-23）。4章。`i18n.md` 6章）。足すときは、掲載文を言語ごとに別に書く |
| カテゴリ | App Store: **ファイナンス（主）・ライフスタイル（副）に決めた**（2026-11-27）。日本のApp Storeで、夫婦・カップル・同棲向けの共有家計簿・割り勘アプリ（検索に出た約20本）を調べると、評価数の多いものはすべてファイナンスで、ライフスタイルは評価数が数十件以下の数本だけだった（旅行向けの割り勘は旅行）。副カテゴリでライフスタイルも拾う。Google Play: ファイナンスの案。Playの競合のカテゴリは、まだ調べていない（Androidの提出のときに決める） |
| サポートURL | `https://warikan-seikatsu.app/contact` |
| マーケティングURL | `https://warikan-seikatsu.app/` |
| プライバシーポリシーURL | `https://warikan-seikatsu.app/privacy-policy` |
| 利用規約URL | `https://warikan-seikatsu.app/terms` |
| 問い合わせ先のメール | `support@warikan-seikatsu.app`（ポリシーに載せているもの） |
| 提供者 | yskms |
| 価格・内課金・広告 | 無料。アプリ内課金なし。広告なし |
| 対応端末 | iPhoneのみ（`ios/` の `TARGETED_DEVICE_FAMILY = 1`。iPadのスクリーンショットは要らない）。iOS 16.4以上。Android |
| 提供する国 | **2026-12-22の方針: 日本限定をやめ、各OSで配信できる国・地域に広げる**（特別な法規制・サービス上の制約がある地域は除いてよい。**変更は、利用者の確認のあと**）。**記録では、すでに広い**: App Store: 中国本土以外のすべての国・地域（利用者の申告。2026-11-28）。Google Play: すべての国・地域（GoogleはPlayを中国本土で提供していないので、実質、iOSと同じ）。事業者ステータスの申告は、Play Console の指示で、2027年2月までに行う（審査の送信は止まらない。WBS 6.6）。申告しないと、世界中のPlayから、デベロッパープロフィールとアプリが削除される |
| 人数 | グループは5人まで |
| 通貨 | 日本円のほか、米ドル・ユーロなど8通貨（`worker/src/currencies.ts`）。グループごとに選ぶ |

URLのページは、Workerの静的アセット（`worker/public/`）で、本番のドメインで公開済み（2026-11-26）。ストアの掲載情報に入れるURLと、アプリの中のリンク（`src/legal/legalUrls.ts`）は同じ値。

## 2. App Store（iOS）

**[ios-app-store-listing.md](ios-app-store-listing.md) へ移した**（貼り付け用の文と、審査・申告の記録）。

## 3. Google Play（Android）

**[google-play-listing.md](google-play-listing.md) へ移した**（貼り付け用の文と、アプリのコンテンツの申告の記録）。

## 4. スクリーンショット・フィーチャーグラフィック

作成済み（2026-11-26）。

- **フィーチャーグラフィック（Google Play）**: `assets/feature-graphic.png`（1024×500、透過なし）。赤地（`#C8000C`）に白で「わりかん生活」。**仮案**（plan.md 14章）。**英語用は `assets/feature-graphic-en.png`**（日本語の絵の元の画素はそのまま、「わりかん生活」を少し上げて、下に「- Warikan Life -」を足す。利用者の指示。`scripts/generate-feature-graphic-en.sh` で作り直せる。日本語の画像は変えていない）。英語の公式サイトのトップも、この絵を使う（`worker/public/images/hero-en.webp`・`og-en.jpg`。`scripts/generate-site-images.sh`）。
- **アプリアイコン**: `assets/icon.png`（1024×1024、透過なし）。Playのストア用は `assets/play-store-icon-512.png`（512×512、`icon.png` を縮小）。
- **スクリーンショット**: 7枚。`assets/store-screenshots/` に、撮影画像（`raw/ja/` がiOSシミュレータの iPhone 18 Pro・1206×2622、`raw-android/ja/` がAndroidエミュレータ・1080×2424）と、見出しを合成した完成品（`ios/ja/` が**1206×2622**、`ios-large/ja/` が1320×2868、`play/ja/` が1080×1920）がある。App Store Connect の iPhone 6.3インチの枠（必須）が受け付けるのは、1179×2556 と 1206×2622 だけなので、**App Storeへ上げるのは `ios/ja/`**（`ios-large/ja/` は、6.9インチの枠に別に上げたいときだけ。1320×2868 はこの枠に入らない。**2026-12-01の再提出では、6.9インチの枠の画像を全部削除し、6.3インチの枠だけにした**）。Playは `play/ja/`。**英語は、同じ構成で `raw/en/`・`raw-android/en/`（撮影画像）、`ios/en/`・`ios-large/en/`・`play/en/`（完成品）**（2026-12-22。端末の言語を英語にして撮った）。**中国語（簡体字）・ベトナム語も、同じ構成で作成済み（2026-12-23。`raw/zh|vi/`・`raw-android/zh|vi/`、`ios/zh|vi/`・`ios-large/zh|vi/`・`play/zh|vi/`）。**中国語の画面は人民元・李明と王芳、ベトナム語は米ドル・Minh と Lan（金額の数字は英語と同じ。`fakeServer.js`）。**書体は言語ごと**（`compose.sh` の `set_fonts`。日本語 Noto Sans JP、中国語 Noto Sans SC〔GB2312の範囲に絞った版。範囲外の字を使うと欠ける〕、ベトナム語 Noto Sans〔声調記号を含む〕。どれも OFL。`scripts/store-screenshots/fonts/`）。iOSの撮影は、`simctl launch` に `-AppleLanguages "(zh-Hans)" -AppleLocale zh_CN`（ベトナム語は `(vi)`・`vi_VN`）。**中国語・ベトナム語の撮影のとき、キーパッドは、金額に `.` を使う**（英語と同じ。`4` `2` `小数点` `8` `0` で 42.80）。合成は `scripts/store-screenshots/compose.sh`（生成物は手で編集しない。`LANGS=en compose.sh` で英語だけ）。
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

英語の見出し（`compose.sh`。日本語の訳ではなく、英語で自然な言い方。ボタン名はアプリの英語の画面に合わせる。背景の色は日本語と同じ）:

| 番号 | 見出し | 補足 | 画面 |
|---|---|---|---|
| 01-home | **iOS**: iPhone and Android work together.（日本語のBと同じ主張。**Androidの名前を出す書き方は、英語の審査で通った**（1.0.6。中国語・ベトナム語の掲載も、1.0.7で通った））。**Play**: Android and iPhone work together. | Record and settle up together, in one app. | ホーム（今月） |
| 02-shares | Rent 70/30, groceries 50/50. | Set each category's split once. | カテゴリと負担割合 |
| 03-cap | You cover dining out up to $100 a month. | Anything over the cap is split by your ratio. | カテゴリの編集（上限額） |
| 04-expense | Add an expense in a few taps. | Pick the amount, date, payer, and category. | 支出の登録 |
| 05-breakdown | Shares worked out by category. | Paid, share, and the difference at a glance. | ホームの「Show breakdown」 |
| 06-settle | Settle up now, or next month. | Mark each transfer as settled, or carry it over. | ホーム（先月。Mark as settled・Carry over） |
| 07-recurring | Monthly rent, added automatically. | Recurring expenses are created on their due date. | 固定費の一覧 |

  - 1枚目の「iPhoneとAndroidでも」は、plan.md 14章の訴求の軸（連携は、機能）。**App Storeでも、Androidの名前入り（B）で通って、公開されている**（2026-12-05。説明文・プロモーション用テキストは1.0.1、1枚目のスクリーンショットは1.0.2。経緯は [ios-app-store-listing.md](ios-app-store-listing.md) の「2.3.10の再挑戦（1.0.1・1.0.2）」）。1.0.0は、2026-11-28に、ガイドライン 2.3.10（他のプラットフォームへの言及）で却下された。Appleに、例外に当たるかと、書き方を質問したが、定型の返事で、答えは無かった（2026-12-01）。そこで、いったん名前を出さない書き方（「スマホの機種が違っても、同じグループを使えます」）で再提出して公開し（2026-12-03）、そのあとで、Bの書き方（「iPhoneとAndroidの組み合わせでも使える」）で再挑戦して、通った。Appleに折れた方針ではない（Appleは質問の中身を見ずに定型で返したので、遠慮しすぎない、という利用者の方針。2026-12-01）。**利用者の指示なしに、iOSの掲載を、名前なしの書き方へ戻さない**（CLAUDE.md）。「メーカーが違っても」は、1.0.0の再提出の審査で、指摘の材料を増やさないため、避けた。**Playの1枚目と詳しい説明からは、iOSの1.0.0の審査中だけ外していた**（2026-11-28〜12-03。別の理由: iOSの審査中に、Androidを先に出すと、「iPhoneとも使える」が、公開前の訴求になるため）。iOSが公開されたので、**2026-12-03に戻した**（利用者の決定。一番のアピールポイント）。`compose.sh` の `headline_play_01` が、Play用の見出し。Play の 9:16（下を切る）では、4枚目のキーパッドが写らない（見出しを「電卓つき」にしないのは、そのため。iOSの完成品は、キーパッドまで写る）。
  - **撮影用のデータは、すべて架空**（人名「あなた」「ゆうな」、品名、金額）。本番のWorkerには通信しない。**偽のサーバー**（`scripts/store-screenshots/fakeServer.js`）が、アプリの `fetch` とログイン状態を差し替える。応答の金額は、コードで計算する（合計・送金額が食い違わない。Nodeで、11月の合計148,090円・あなた99,085円・ゆうな49,005円・ゆうな→あなた16,845円になることを確かめた）。月の状態は、画面に出ない範囲で現実とずれている（`fakeServer.js` の先頭）。
  - **撮り直す手順**:
    1. `scripts/store-screenshots/fake-mode.sh on`（`package.json` の `main` を、偽の入口 `scripts/store-screenshots/entry.js` にする）。
    2. Androidは、`cd android && nice -n 10 ./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a` で release の APK を作り、エミュレータ（`Filto_API_36`）に入れる。iOSは、`xcodebuild -workspace ios/app.xcworkspace -scheme app -configuration Release -sdk iphonesimulator -destination 'id=<UDID>' ONLY_ACTIVE_ARCH=YES build` で release の `.app` を作り、`xcrun simctl install` で入れる。**release で撮る**（debug は LogBox が写る）。
    3. **端末（シミュレータ・エミュレータ）の言語を、撮る言語（日本語・英語）にする。** 偽のサーバーは、**アプリの画面の言語に合わせて、データを切り替える**（日本語: 円・「あなた」「ゆうな」。英語: 米ドル・Alex と Jamie。**どちらも、端末の日付の月が「今月」**（`fakeServer.js`。支出のシートの日付の初期値が端末の今日なので、月を端末に合わせている。日本語は、2026-11-26の最初の撮影では2026年9〜11月の固定だったが、2026-12-22の撮り直しから、端末の日付にした。金額は同じ）。今月の支出の日は20日まで）。画面の文字とデータの言語がずれないよう、撮る前に、ホームの見出しの言語を見る。**iOS**: `xcrun simctl launch <UDID> com.yskms.warikanseikatsu -AppleLanguages "(en)" -AppleLocale en_US`（起動のたびの指定。端末の設定は変えない。日本語は `(ja)`・`ja_JP`）。アプリごとの設定が `AppleLanguages` を持っていると、そちらが優先される（`xcrun simctl spawn <UDID> defaults delete com.yskms.warikanseikatsu` で消せる）。**Android**: `adb shell cmd locale set-app-locales com.yskms.warikanseikatsu --locales en-US`（戻すときは `--locales ""`）。
    4. ステータスバーを揃える。Android: `settings put global sysui_demo_allowed 1` のあと、`am broadcast -a com.android.systemui.demo -e command` に、`enter`・`clock -e hhmm 0941`・`battery -e level 100 -e plugged false`・`network -e wifi show -e level 4 -e fully true`・`network -e mobile hide`・`notifications -e visible false` を順に渡す（戻すときは `exit` と `settings delete global sysui_demo_allowed`）。iOS: `xcrun simctl status_bar <UDID> override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3 --cellularBars 4 --operatorName ''`（戻すときは `clear`）。
    5. 画面を開いて撮る（`adb exec-out screencap -p`、`xcrun simctl io <UDID> screenshot`）。手順: ホーム（01）、設定 → カテゴリと負担割合（02）、外食の行（03）、「＋」で金額 `4280`・費目「食費」を選ぶ（04）、ホームで「内訳を見る」（05）、ホームの月の「＜」で10月（06）、設定 → 固定費（07）。
    6. `scripts/store-screenshots/compose.sh`（必要なら、画像の名前を引数に渡す）。
    - 撮るときの注意（2026-12-22の英語の撮影で分かったこと）: **Androidのシートは、開いて3秒ほど待ってから撮る**（右端のスクロールバーが写る）。**iOSで `idb` の `tap` を使うときは、ラベルを完全一致で探す**（キーパッドの「2」が、日付のボタン「…Dec 22」に当たって、日付が変わった）。シートを閉じると「変更を破棄しますか」が出る（`Discard` を押す）。固定費の一覧は、品名が長いと、iOSで末尾が省略される（英語は短い品名にした）。
    7. **`scripts/store-screenshots/fake-mode.sh off` で戻す。** `src/appConfig.test.ts` が、`main` が `expo-router/entry` であることを `npm test` で確かめる（偽の入口のまま出荷しない）。
  - App Store は、1枚から10枚。JPEG・PNG、透過なし。iPhone 6.3インチの枠の対応サイズは、1179×2556・2556×1179・1206×2622・2622×1206（2026-11-27に、App Store Connect の画面で確認した）。Google Play は、スマートフォン用に2〜8枚（JPEG または 24ビットPNG。辺は320〜3840px。長辺は短辺の2倍まで。9:16 の 1080px 以上を4枚以上出すと、おすすめの掲載の対象になる）。

## 5. この内容が前提にしていること

- ログインが必須で、Appleまたは Googleのアカウント（`sub` だけを保存）で認証すること。
- 広告・アクセス解析・内課金が、まだ入っていないこと。入れるときは、掲載文・App プライバシー・データ セーフティ・年齢指定（広告の項目）・ポリシーを、先に直す。
- 画面が日本語と英語に対応していること（端末の言語に従う。`i18n.md`）。
- 5人までのグループ、通貨9種（VNDを足した。2026-12-23）、費目・固定費・月締め・精算・繰越・脱退・アカウント削除が、実装済みであること（[wbs.md](wbs.md)）。
