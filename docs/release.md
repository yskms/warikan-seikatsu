# ストア提出の手順と状態

ストア用のビルド・提出の手順。秘密情報（keystoreのパスワード、`.p8` など）は書かない。

## 状態（2026-11-28）

**iOS 1.0.0（ビルド番号2）は、2026-11-27 に審査へ提出した。Android 1.0.0（versionCode 3）は、2026-11-28 に審査へ提出した。どちらも結果待ち。** 提出前の自動チェックは、すべて通っている: `npm run typecheck`、`npm test`（1127件）、`npm run release-check`（6件。`ASSET_LINKS` は、2026-11-28 に Play App Signing の鍵へ置き換え、本番へデプロイ済み）、Workerの `npm run typecheck`・`npm test`（862件）、`node scripts/generate-licenses.mjs --check`（142件）。

R8（下の「Android: R8」）を入れた release（`arm64-v8a`、debug署名）を、2026-11-26に確かめた。ビルドは通り（難読化の対応表 `mapping.txt` も出た）、Pixel 3に入れて起動してもJSが動き（端末はロック中で画面は見えない。logcatにクラッシュなし）、エミュレータ（`Filto_API_36`）では、ログイン画面が崩れず出て、「Googleでログイン」を押すとGoogleのアカウント選択（GMS の CredentialChooser）まで届き、クラッシュ・`ClassNotFound` は無かった。`node scripts/generate-licenses.mjs --check --apk <APK>` も通った（`.so` 22種、すべて把握しているもの）。**まだ確かめていないのは**、Play Consoleでの3つの率（AABを上げないと見えない）と、R8入りでログインを最後まで通すこと（手順の5・6で上げたあとに、内部テストの版で行う）。

**AndroidのAAB（2026-11-27）**: `nice -n 10 npx eas-cli@27.11.0 build --local --platform android --profile production --non-interactive --output warikan-seikatsu-1.0.0.aab` で作った（`--non-interactive` でも、アップロード鍵は、EASが作って保管した）。versionCode は 2（リモートの値が無く、ローカルの1から上げた）。ABIは4種（`arm64-v8a`・`armeabi-v7a`・`x86`・`x86_64`）、DEXは1つ（R8）、権限は `INTERNET`・`VIBRATE` だけ。`generate-licenses.mjs --check --apk` は通った（142件・`.so` 22種）。**アップロード鍵**（有効期限 2054-04-14）の証明書のフィンガープリント（公開してよい値。`keytool -printcert -jarfile <AAB>` で出る）:

- SHA-1: `1A:AA:DB:7F:1F:EC:DF:37:7D:02:14:C1:C5:F9:77:8B:B3:6E:72:4A`
- SHA-256: `77:7B:16:25:01:04:41:6A:3E:43:C3:6E:E0:BD:7A:DF:02:6F:FE:84:38:5F:51:FC:5A:F4:E2:28:B2:C2:F8:EF`

Play Consoleの「アプリの署名」で、アップロード鍵として、この値と同じかを見る。

**2回目のAAB（versionCode 3。参加の入口〔`/join-by-url`〕入り。2026-11-28）**: 同じコマンドで、`--output warikan-seikatsu-1.0.0-vc3.aab`。約13.5分（807秒）、65.1MB。アップロード鍵のSHA-1・SHA-256は、1回目と同じ（EASが保管する鍵を使った）。権限は `INTERNET`・`VIBRATE` だけ（`AD_ID` なし）、ABIは4種、DEXは1つ。`generate-licenses.mjs --check --apk` と `release-check` は通った。古いAAB（versionCode 2）は、内部テストへ上げたあとなので、削除した。

**3回目のAAB（1.0.1・versionCode 5。2026-12-03）**: 同じコマンドで、`--output warikan-seikatsu-1.0.1.aab`。約14.5分（873秒）、65.1MB。アップロード鍵のSHA-1・SHA-256は、1回目と同じ。`uses-permission` は `INTERNET`・`VIBRATE`（とandroidx由来のアプリ固有の署名権限）だけ、ABIは4種、DEXは1つ。`generate-licenses.mjs --check --apk`（142件・`.so` 22種）と `release-check` は通った。**versionCode が 5 なのは、1回目のビルドが、ディスクが尽きて失敗したのに、リモートの値を 4 に上げたため**（4は、どこにも出していない。Playは、欠番を許す）。失敗したビルドでも、番号は進む。**このAABは、提出せずに見送った**（Androidの1.0.0〔versionCode 3〕と動作が同じで、出す意味が無いため。利用者の判断。AABは削除済み）。次のAndroidのビルドは、versionCode 6 になる。

**4回目のAAB（1.0.2・versionCode 6。アイコンの文字が入る版。2026-12-04）**: 同じコマンドで、`--output warikan-seikatsu-1.0.2.aab`。**1回で通った**（約18.7分〔1120秒〕、68.3MB。versionCode は 5 から 6）。アップロード鍵のSHA-1・SHA-256は、1回目と同じ。ABIは4種、DEXは1つ（9.5MB）。権限は `INTERNET`・`VIBRATE`（とandroidx由来のもの）だけで、`AD_ID` なし。`generate-licenses.mjs --check --apk`（142件・`.so` 22種）と `release-check`（6件）は通った。**空きは、ビルド前が約10.9GB（11,383,404KB）で、ビルド中の最低が約3.9GB（4,050,476KB。15秒ごとの計測）。使ったのは約7GB**（上の「空きが12GB前後は要る」は、キャッシュが温まっていれば、約11GBでも通る。見張り〔空きが700MBを切ったらビルドだけを止める〕を付けて実行した）。**AABの中の `AndroidManifest.xml` は protobuf なので、`aapt2 dump` は読めない**（`could not identify format of APK`）。versionCode はビルドのログ（`Version code: 6`）、権限は `unzip -p <AAB> base/manifest/AndroidManifest.xml | strings` で見る。**Playの審査へ提出し**（2026-12-04。利用者）、**公開された**（2026-12-05に、利用者が確認）。AABは削除した。

**5回目のAAB（1.0.3・versionCode 7。支出一覧の絞り込み・並べ替えが入る版。2026-12-15）**: 同じコマンドで、`--output warikan-seikatsu-1.0.3.aab`（`--non-interactive`）。**1回で通った**（68.3MB。versionCode は 6 から 7）。アップロード鍵のSHA-1・SHA-256は、1回目と同じ。ABIは4種、DEXは1つ（9.5MB）。権限は `INTERNET`・`VIBRATE`（とandroidx由来のもの）だけで、`AD_ID` なし。`generate-licenses.mjs --check --apk`（142件・`.so` 22種）と `release-check`（6件）は通った。**空きは、ビルド前が約16.3GB、ビルド中の最低が約7.5GB（7,855,164KB。15秒ごとの計測。キャッシュが温まっていたので、前回より浅い）**。空きが700MBを切ったらビルドだけを止める見張り付きで実行した。**Playへのアップロードと審査への提出は、2026-12-15に、利用者が行った**（AABは、提出が済んだので削除した）。**審査を通って、2026-12-15 14:33 に公開された**（Play Consoleの表示。利用者の報告）。

**6回目のAAB（1.0.4・versionCode 8。締めるボタンを控えめにし、月のピッカー・グループ切り替えを中央のカードにする版。2026-12-17）**: 同じコマンドで、`--output warikan-seikatsu-1.0.4.aab`（`--non-interactive`）。**1回で通った**（約12分〔722秒〕、68.3MB。versionCode は 7 から 8）。アップロード鍵のSHA-1・SHA-256は、1回目と同じ。ABIは4種、DEXは1つ（9.5MB）。`uses-permission` は `INTERNET`・`VIBRATE`（とandroidx由来のアプリ固有の署名権限）だけで、`AD_ID` なし。`generate-licenses.mjs --check --apk`（142件・`.so` 22種）と `release-check`（6件）は通った。**空きは、ビルド前が約13.1GB（13,773,832KB）、ビルド中の最低が約5.3GB（5,507,920KB。15秒ごとの計測）で、約7.9GBを使った**。空きが700MBを切ったらビルドだけを止める見張り付きで実行した。**Playへのアップロードと審査への提出は、2026-12-17に、利用者が行った**（入れた文は、案かを確かめていない。AABは、提出が済んだので削除した）。

**7回目のAAB（1.0.5・versionCode 9。テストモードが入る版。2026-12-17）**: 同じコマンドで、`--output warikan-seikatsu-1.0.5.aab`（`--non-interactive`）。**1回で通った**（約11分〔662秒〕、68.3MB。versionCode は 8 から 9）。アップロード鍵のSHA-1・SHA-256は、1回目と同じ。ABIは4種、DEXは1つ（9.5MB）。`uses-permission` は `INTERNET`・`VIBRATE`（とandroidx由来のもの）だけで、`AD_ID` なし。`generate-licenses.mjs --check --apk`（142件・`.so` 22種）と `release-check`（6件）は通った。**空きは、ビルド前が約11.2GB、ビルド中の最低が約3.4GB（3,524,072KB。15秒ごとの計測）で、約7.7GBを使った**（空きが700MBを切ったらビルドだけを止める見張り付き）。**ビルドの前に、空きを増やした**（約5.3GBしか無く、そのままでは尽きるため。利用者の承認を得て、このプロジェクトの `ios/build`〔シミュレータの確認で作ったもの〕・`~/Library/Developer/Xcode/Archives`・`~/.npm/_npx` を消した。計約6.5GB）。**Playへのアップロードと審査への提出は、利用者**（済み。**1.0.5は、iOSとあわせて、2026-12-18に公開された**。AABは、公開を確認したので削除した）。

**8回目のAAB（1.0.6・versionCode 10。多言語対応〔英語〕が入る版。2026-12-22）**: 同じコマンドで、`--output warikan-seikatsu-1.0.6.aab`（`--non-interactive`、`nice -n 10`）。**1回で通った**（約12.5分〔752秒〕、64.8MB。versionCode は 9 から 10）。**前回の68.3MBより小さいのは、`expo-localization` のプラグインが `resourceConfigurations += ["b+ja", "b+en"]` を足し、依存ライブラリの、日本語・英語以外のリソースが外れたため**（`i18n.md` 1章）。アップロード鍵のSHA-1・SHA-256は、1回目と同じ。ABIは4種、DEXは1つ（9.5MB）。`res/xml/locales_config.xml` と `android:localeConfig` が入っている。`uses-permission` は `INTERNET`・`VIBRATE` だけで、`AD_ID` なし（`strings` に出る `DUMP`・`REVOCATION_NOTIFICATION` は、androidx・Google Play services のレシーバー・サービスの `permission` 属性で、前の版と同じ）。`generate-licenses.mjs --check --apk`（143件・`.so` 22種）と `release-check`（9件）は通った。**空きは、ビルド前が約13.6GB、ビルド中の最低が約7.7GB（8,025,424KB。15秒ごとの計測）で、約6GBを使った**（空きが700MBを切ったらビルドだけを止める見張り付き）。**Playへのアップロードと審査への提出は、利用者**（AABは `warikan-seikatsu-1.0.6.aab`。アップロードが済んだら削除する）。

**R8入りの release APK を、エミュレータで起動して確かめた（2026-12-22。`expo-localization` を足した版）**: `npx expo prebuild --clean --platform android --no-install` で `android/` を作り直し（`resourceConfigurations`・R8の4設定・`localeConfig` が入ることを確認）、`cd android && nice -n 10 ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a`（約5.3分、30.2MB、debug署名）。エミュレータ `Filto_API_36`（arm64、API 36。端末の言語は英語）に新規インストール。**確かめたこと**: 起動してログイン画面が英語で出る（2.1秒）、`cmd locale set-app-locales`（アプリごとの言語設定と同じ経路）で日本語・英語を切り替えると、**プロセスが変わらずに（アクティビティを作り直さずに）画面が入れ替わる**、「Look around without signing in」でテストモードに入り、英語のホーム（`$1,480.90`・`December 2026`・Alex と Jamie・費目）が出る、設定・カテゴリと割合・「About this app」・ライセンス（大きな一覧。スクロールも）が開く、テストモードを抜けて「Sign in with Google」を押すと、Google Play services の認証画面（`UnpackingRedirectActivity`）が出る。**logcat に `FATAL EXCEPTION`・`has been rejected`・`ClassNotFound`・`NoClassDefFound` は無い**（`NoSuchMethodException` が2行出たが、別のシステムプロセスのもの）。**確かめていないこと**: Googleのサインインを最後まで通すこと（エミュレータにGoogleアカウントが無い。内部テストの版で、実機で行う）、月締め・精算などの書き込みの画面。確認のあと、アプリを消し、自分で起動したエミュレータを `adb emu kill` で止め、APKは削除した（`android/` は、そのまま）。

**Play App Signing の鍵（アプリ署名鍵。Playが署名し直す鍵）**: 内部テストの版（versionCode 2）を入れたPixel 3の `base.apk` の署名から読んだ（2026-11-28。発行者 `CN=Android, O=Google Inc.`。アップロード鍵とは別の鍵）。Play Consoleの「アプリの署名」の画面の「アプリ署名鍵」と一致するかを、見ておく。
- SHA-1: `82:41:CD:90:88:C8:89:3E:EF:97:A5:22:65:54:53:86:6B:BD:F1:E9`
- SHA-256: `C6:86:FE:32:31:74:85:EF:9F:0E:2D:ED:67:A1:3F:A1:67:DF:B3:0C:74:15:6E:A7:16:97:D0:7F:E3:07:E2:A1`

**Play App Signing は、量子対応のハイブリッド署名で、鍵が3つある**（2026-12-16に、Play Consoleの「アプリの署名」で確認。新規アプリは、アップロード時に既定で有効になる。画面では、使用中の「アプリ署名鍵」が「量子対応（ベータ版）」で、その中に「従来の鍵」と「ポスト量子暗号鍵」がある。上の鍵は「以前のアプリ署名鍵」〔2026-11-27〕として出る）。Android 16以下の端末は、上の古典鍵（v3）で検証し、Android 17（API 37）以上は、新しい古典鍵とML-DSA鍵（APK Signature Scheme v3.2）で検証する。**公式ヘルプは、API提供元（Google CloudのOAuthなど）と `assetlinks.json` に、3つとも登録するよう書いている。** Play Consoleが出す Digital Asset Links のスニペットは、上の古典鍵の1件だけなので、それに合わせて減らさない。

| 鍵（Play Consoleの表示） | 使う端末 | SHA-256 | SHA-1 |
|---|---|---|---|
| 以前のアプリ署名鍵（上と同じ） | Android 16以下 | `C6:86:FE:…:E2:A1` | `82:41:CD:…:F1:E9` |
| アプリ署名鍵 → 従来の鍵 | Android 17以上 | `AE:E7:EE:9F:C9:51:97:CD:B7:18:85:A6:13:A9:F9:15:C0:3D:53:C7:2A:0C:7C:B7:1D:F4:9C:4A:AB:31:21:B6` | `D1:DE:1F:38:7F:BE:00:6B:C3:98:61:17:2C:3B:30:31:2A:AB:F3:F4` |
| アプリ署名鍵 → ポスト量子暗号鍵（ML-DSA） | Android 17以上 | `E3:07:EF:32:BD:27:CC:AF:6C:01:D3:62:09:BE:6E:6D:95:D4:CB:F9:BE:3A:A4:6E:33:DE:B2:3C:C1:2D:6B:90` | `9E:19:16:03:37:F4:DD:60:0F:11:57:BD:D7:1E:3E:06:D8:F3:14:89` |

- `worker/src/site.ts` の `ASSET_LINKS` には、3つのSHA-256を入れ、本番へデプロイした（2026-12-16。`/.well-known/assetlinks.json` が3件を返すことを確認）。Pixel 11（Android 17。Playストアから入れた1.0.3）で、設定の「デフォルトで開く」に `warikan-seikatsu.app` が確認済みのリンクとして出た（2026-12-16。利用者の確認）。`adb shell pm get-app-links` でも `verified`。**Android 17では、アプリの署名（`Signatures`）がML-DSA鍵（`E3:07…`）として扱われる**（`dumpsys package` の `signatures` が `E3:07…` で、`past signatures` に `C6:86…`・`AE:E7…`・`E3:07…`。v3.2の暗黙のローテーション）。古典鍵だけの `ASSET_LINKS` では、Android 17の端末は照合に失敗した可能性が高い（1つずつ外して試してはいない）。
- GoogleログインのAndroidのクライアントは、3つの鍵のSHA-1の分がそろった（古典鍵の分は2026-11-28、新しい2つの分は2026-12-16に作成。Google Cloudは、ML-DSA鍵のSHA-1も、Androidのクライアントとして受け付けた）。同じ実機で、ログアウトしてからGoogleでログインし直せた（2026-12-16。利用者の確認。3つの鍵のうち、Android 17がどれで照合したかは分からない）。
- 鍵のアップグレード（画面の表示では、2027-11-27以降にできる）をすると、新しい2つの鍵が増える。そのときも、同じように `ASSET_LINKS` とクライアントに足す。

**端末から読む手順**（Playの画面を開かずに分かる）: `adb shell pm path com.yskms.warikanseikatsu` で `base.apk` の場所を出し、`adb pull` で取り、`~/Library/Android/sdk/build-tools/<版>/apksigner verify --print-certs --min-sdk-version 24 --max-sdk-version 36 base.apk` で読む。**`--max-sdk-version 36` が要る**（PlayのAPKには、Android 37 向けのハイブリッド署名〔ML-DSA〕も付き、JDKによっては、それが読めずに失敗する）。`keytool -printcert -jarfile` は使えない（v1の署名が無い）。`Source Stamp Signer` の値は、Playのスタンプで、アプリ署名鍵ではない。R8入りでログインを最後まで通すことは、内部テストの版で確かめる（手順の6のあと）。

アプリの版（`app.json` の `version`）は `1.0.5`（2026-12-22に上げた。多言語対応〔英語〕が入る版で、iOSは build 9、Androidは versionCode 10。審査・公開の結果は、まだ。1.0.5は、2026-12-17に上げて、2026-12-18に両ストアで公開された。テストモードが入る版。iOSは build 8、Androidは versionCode 9。1.0.4〔iOSは build 7、Androidは versionCode 8〕は、iOSが2026-12-17に公開された。1.0.3は、2026-12-15に上げて、公開された。1.0.2は、2026-12-04に上げて、公開された。iOSは、公開済みの版と同じ版の番号では出せない）。ビルド番号（iOSの `buildNumber`・Androidの `versionCode`）はEASが持つ（`eas.json` の `appVersionSource: "remote"`・`production` の `autoIncrement`）ので、`app.json` に書かない。

## ディスク

`eas build --local` は、一時ディレクトリへプロジェクトを展開し、依存の取得・ネイティブのビルドをそこで行う。完了すると消えるが、ビルド中は、Androidの全アーキテクチャ・iOSのarchiveそれぞれで数GBを使う。空きは15GB以上を目安にする（CLAUDE.md の全体方針）。

**実測（Android、2026-11-27）**: 全アーキテクチャのAAB（65.1MB）を、`nice -n 10` で作って、約12分（754秒。M4 MacBook Air）。空きは、ビルド前が約20.1GB、ビルド後が約18.6GB（差は約1.5GB。AABと、Gradle・Expoのキャッシュの増加を含む）。**ビルド中の最大値は測っていない**（前後の差だけ）ので、一時ディレクトリの最大使用量は、これより大きい。空きが15GBを切る見込みのときは、先に整理する。

**2回目の実測（2026-11-28）**: 空きは、ビルド前が約12.5GB（13,156,424KB）で、ビルド中の計測では、最低で約9.4GB（9,879,132KB。ビルドの途中の1回の計測。ピークではない）、終了後は、ビルド前とほぼ同じ（約12.5GB。一時ディレクトリは、完了で消える）。**ビルド中は、3.3GB以上を使う**。空きが13GB台でも、通った（目安の15GBを下回ったまま、ビルドした。ディスクが逼迫したときの整理の候補は、DerivedData〔約4.1GB。他のプロジェクトの分を含む〕と、使っていない版のGradleキャッシュ）。
**Androidの3回目の実測（1.0.1・versionCode 5、2026-12-03）**: **空き8.9GB（8,885,648KB）で始めたビルドは、ディスクが尽きて失敗した**（空きの最低は約117MB。EASの出力は「Gradle build failed with unknown error」だけで、原因が出ない。ログを `tail` で絞ると、詳細が残らない。ディスクの推移から、空き不足と判断した）。不要なキャッシュ（CocoaPods・`~/.npm/_npx`・Google・Xcode Archives。計約7.5GB）を消して、空き約11.8GB（12,405,356KB）で再実行したら通った。**空きの最低は約4.5GB（4,484,736KB）で、ビルド中に約7.9GBを使った**（1回目は、約8.7GB以上を使ったことになる。差の理由は未調査）。**Androidのビルドも、空きが12GB前後は要る**（以前の「3.3GB以上」は、キャッシュが温まっていたときの値）。ビルドは、全出力をファイルに残して実行し、空きが700MBを切ったらビルドだけを止める見張りを付けると、ディスクを使い切らずに済む。
**iOSの実測（1.0.1・build 3、2026-12-03）**: 空きは、ビルド前が約8.9GB、ビルド中の最低が約3.6GB（3,603,100KB。15秒ごとの計測）。**iOSのarchiveは、ビルド中に5.3GB以上を使う**（Androidより多い）。空きが9GBを切っていたら、先に整理する。`.ipa` は17MB。

**iOSの2回目の実績（1.0.2・build 5、2026-12-04）**: `nice -n 10 <eas> build --platform ios --profile production --local --non-interactive --output warikan-seikatsu-1.0.2.ipa` で作り、`<eas> submit --platform ios --path <.ipa> --non-interactive` でTestFlightへ。`.ipa` は17.8MB。空きは、ビルド前が約16.2GB、後が約15.2GB。**1回目は、`pod install` の `hermes-engine`（Maven Centralからのダウンロード）の途中で接続が切れて失敗した**（`curl: (56) Recv failure: Connection reset by peer`。一時的なネットワーク障害で、同じコマンドの再実行で通った。build 4 は欠番）。`expo doctor` が、パッチ版の差（expo・expo-constants・expo-router・expo-splash-screenが、1つ前のパッチ版）を警告するが、ビルドは止まらない（依存は、ライセンスの一覧の作り直しが要るので、版の更新のときにまとめて上げる）。**ビルド前の `node scripts/generate-licenses.mjs --check` が、`androidx.loader:loader:1.1.0: POM からライセンスを1つに決められない` で失敗したら**、Gradleのキャッシュに `.pom` が無いだけ（`.aar` だけが残っている。キャッシュを整理したあとに起きた）。`android/` で `nice -n 10 ./gradlew :app:dependencies --configuration releaseRuntimeClasspath --refresh-dependencies -q` を実行すると、POMを取り直して、直る（依存は変わらない）。**2回目（2026-12-17。`org.jetbrains.kotlin:kotlin-stdlib:2.2.20`）も、同じ対処で通った**（取り直したあとに、Gradleのデーモンが残るので、自分で起動したものだけを、PIDを指定して止める）。

**iOSの3回目の実績（1.0.3・build 6、2026-12-15。支出一覧の絞り込み・並べ替えが入る版）**: 版を `1.0.3` に上げ（ブランチ `chore/release-1.0.3`）、提出前の自動チェック（アプリの型検査・`npm test` 1177件・`release-check` 6件、Workerの型検査・`npm test` 891件、`generate-licenses.mjs --check` 142件）は、すべて通った。同じコマンドで、`--output warikan-seikatsu-1.0.3.ipa`。**1回で通った**（`.ipa` は17.8MB。空きは、ビルド前が約15.5GB、後が約15.6GB）。Worker・APIは変えていないので、デプロイは要らない。**`<eas> submit --platform ios --path warikan-seikatsu-1.0.3.ipa --non-interactive` で、TestFlightへアップロードした**（2026-12-15。Appleの処理は5〜10分。ASC App ID `6839769283`）。`.ipa` は、アップロードが済んだので削除した。**`submit` が、自動モードの安全確認の一時的な失敗で、3回、実行されなかった**（コマンドの問題ではない。利用者が実行を指示して、通った）。**審査を通って、2026-12-15 に公開された**（19:26の App Store Connect のメール。利用者の報告）。

**iOSの4回目の実績（1.0.4・build 7、2026-12-17。締めるボタンを控えめにし、月のピッカー・グループ切り替えを中央のカードにする版）**: 版を `1.0.4` に上げ（ブランチ `chore/release-1.0.4`）、提出前の自動チェック（アプリの型検査・`npm test` 1178件・`release-check` 6件、Workerの型検査・`npm test` 891件、`generate-licenses.mjs --check` 142件）は、すべて通った。同じコマンドで、`--output warikan-seikatsu-1.0.4.ipa`。**1回で通った**（約6.8分〔406秒〕、`.ipa` は17.8MB。buildNumber は 6 から 7。空きは、ビルド前が約12.5GB、ビルド中の最低が約9.8GB〔15秒ごとの計測〕）。Worker・APIは変えていない（assetlinks.json の3鍵への変更は、2026-12-16にデプロイ済み）ので、デプロイは要らない。**`<eas> submit --platform ios --path warikan-seikatsu-1.0.4.ipa --non-interactive` で、TestFlightへアップロードした**（2026-12-17。ASC App ID `6839769283`。Appleの処理は5〜10分）。`.ipa` は、アップロードが済んだので削除した。**審査への提出は、2026-12-17に、利用者が行った**（入れた文は、案かを確かめていない）。**TestFlightでの確認は、していない**（利用者の報告）。**審査を通って「Ready for Distribution」になった**（2026-12-17 16:00のApp Store Connectのメール）。

**iOSの5回目の実績（1.0.5・build 8、2026-12-17。テストモードが入る版）**: 版を `1.0.5` に上げ（ブランチ `chore/release-1.0.5`）、提出前の自動チェック（アプリの型検査・`npm test` 1230件・`release-check` 6件、Workerの型検査・`npm test` 891件、`generate-licenses.mjs --check` 142件）は、すべて通った。同じコマンドで、`--output warikan-seikatsu-1.0.5.ipa`。**1回で通った**（約7分〔422秒〕、`.ipa` は17.8MB。buildNumber は 7 から 8。空きは、ビルド前が約12.1GB、ビルド中の最低が約8.0GB）。`.ipa` の中を確かめた: 版 1.0.5・build 8、`com.apple.developer.applesignin`・`applinks:warikan-seikatsu.app`、`get-task-allow` は false、JSバンドルにテストモードの偽のサーバー（`demo-group`）が入っていて、撮影専用の偽のサーバー（`store-screenshots`・`fake-mode`）は入っていない。Worker・APIは変えていないので、デプロイは要らない。**`<eas> submit --platform ios --path warikan-seikatsu-1.0.5.ipa --non-interactive` で、TestFlightへアップロードした**（2026-12-17。ASC App ID `6839769283`。Appleの処理は5〜10分）。`.ipa` は、アップロードが済んだので削除した。**審査への提出は、利用者**（済み。2026-12-18に公開された）。

**iOSの6回目の実績（1.0.6・build 9、2026-12-22。多言語対応〔英語〕が入る版）**: 版を `1.0.6` に上げ（ブランチ `chore/release-1.0.6`）、提出前の自動チェック（アプリの型検査・`npm test` 1270件・`release-check` 9件、Workerの型検査・`npm test` 900件、`generate-licenses.mjs --check` 143件）は、すべて通った。**Workerは、利用者の指示で、先に本番へデプロイした**（2026-12-22。Version `efce110c`。`language` を知らない古いWorkerは400で断るので、Workerが先。migrationは無い。`worker/public/` の英語のページも、同時に公開された。確認は `i18n.md` 2章）。同じコマンドで、`--output warikan-seikatsu-1.0.6.ipa`。**1回で通った**（約7分〔421秒〕、`.ipa` は17.9MB〔17,854,710バイト〕。buildNumber は 8 から 9。空きは、ビルド前が約14.6GB、ビルド中の最低が約10.3GB〔10,813,304KB。15秒ごとの計測〕）。`.ipa` の中を確かめた: 版 1.0.6・build 9、`CFBundleLocalizations` が `ja`・`en`、`com.apple.developer.applesignin`・`applinks:warikan-seikatsu.app`、`get-task-allow` は false、JSバンドルに日本語・英語の辞書とテストモードの偽のサーバー（`demo-group`）が入っていて、撮影専用の偽のサーバー（`store-screenshots`・`fake-mode`）は入っていない（日本語の文字は、Hermesのバイトコードの中でUTF-16なので、`strings` ではなく、バイト列を直接探す）。**`<eas> submit --platform ios --path warikan-seikatsu-1.0.6.ipa --non-interactive` で、TestFlightへアップロードした**（2026-12-22。ASC App ID `6839769283`。Appleの処理は5〜10分）。`.ipa` は、アップロードが済んだので削除した。**審査への提出は、利用者**（新機能の文は `ios-app-store-listing.md`）。


## 手順

**EAS CLI の版: `27.11.0`**（**この1か所だけに書く**。上げるときは、ここを直す）。`eas` コマンドは、グローバルに入れず、版を固定して `npx eas-cli@27.11.0 <コマンド>` で呼ぶ（グローバルのインストールは、fnmでNodeの版を替えると消え、版も固定できない。retracks と同じ運用）。以下の手順の `<eas>` は、この `npx eas-cli@27.11.0` の意味。

1. **自動チェック**: `npm run typecheck`・`npm test`、`worker/` で `npm run typecheck`・`npm test`。
2. **EAS**: `<eas> login` のあと、`<eas> init`（`app.json` に `extra.eas.projectId` が入る。**整形（配列の改行）と、プラグインの展開結果 `extra.router` も書き込まれるので、`projectId` 以外は戻す**。済み: 2026-11-27、プロジェクト `@yskms/warikan-seikatsu`）。対話が要るので、手元の端末で行う。
3. **App Store Connect**: アプリを作る（バンドルID `com.yskms.warikanseikatsu`）。`eas.json` の `submit.production.ios.ascAppId` に、そのアプリのApple IDを入れる。
4. **iOS**: `<eas> build --platform ios --profile production --local` で `.ipa` を作り、`<eas> submit --platform ios --path <.ipa>` でTestFlightへ。Apple Developerの App ID に、Sign in with Apple と Associated Domains が付くか（EASが `app.json` から同期するか）は、**ビルドで確かめる**（未確認。docs/backend-design.md 9章の「公開のWebページ」）。
5. **Android**: `nice -n 10 <eas> build --local --platform android --profile production` で、全アーキテクチャのAABを作る（署名鍵〔アップロード鍵〕は、EASが初回のビルドで作って保管する）。Play Consoleでアプリを作り、AABを内部テストへ上げる。
6. **Play App Signing の鍵を、アプリの設定へ反映する**（Playから入れたアプリは、この鍵で署名し直される）。Play Consoleの「アプリの署名」（メニュー: 「Google Play による保護」→「Google Play ストアの保護」→「Play アプリ署名の管理」→「アプリの署名」。各項目は閉じていて、開かないとSHA-1が出ない。ページ下の Digital Asset Links の値はSHA-256で、SHA-1が要る用途には使えない）で、
   - **ハイブリッド署名（「量子対応」）なら、鍵は3つある**（上の「Play App Signing は、量子対応のハイブリッド署名で」）。下のSHA-256・SHA-1は、3つとも登録する。
   - SHA-256を、`worker/src/site.ts` の `ASSET_LINKS` に入れ、**debug鍵のSHA-256を外す**。`npm run deploy`（`worker/`）で本番へ出す（本番への操作なので、出す前に確認する）。そのあと `npm run release-check` が通ること。
   - SHA-1（アプリ署名鍵・アップロード鍵の両方）で、Google Cloudのプロジェクトに、リリース用のAndroidのクライアントを作る（コードには入れない。docs/backend-design.md 12章）。同意画面を「In production」にするのも、ここ。
7. **提出の直前**: `node scripts/generate-licenses.mjs --check --apk <AAB>`（ライセンスの一覧が今の依存と同じことと、把握していない `.so` が入っていないこと）。Play Consoleで、DEXコードの最適化（難読化・最適化・縮小の3つの率）と、権限の一覧が想定どおりかを見る。
8. **ビルド成果物の後片付け**: `.ipa`・`.aab`・`.apk` は、提出が済んだら消す（全体方針）。

## Android: R8

`plugins/withAndroidR8.js` で、releaseのR8（難読化・最適化・縮小）を有効にしている（CLAUDE.md。外さない）。R8の不具合はreleaseの実行時にしか出ないので、このpluginに触れたとき・RN / Expo / AGPを上げたときは、R8入りの release APK を起動して確かめる。
