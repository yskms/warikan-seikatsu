# Google Play ストア掲載文（コピペ用）

Play Consoleへ貼る順に並べてある。各ブロックの中身だけを、そのまま貼る。括弧内は字数と上限（2026-12-15時点。直したら数え直す）。

- 掲載の言語は**英語（English, en-US。デフォルト言語）・日本語・中国語（簡体字）・ベトナム語**（**デフォルト言語は、日本語から英語に変わった**〔2026-12-23に審査へ提出し、公開された。2026-12-24に本番のページで確認: `hl=de`・`fr`・`ko` は英語の名前、`hl=ja` は日本語の名前〕。中国語・ベトナム語は、2026-12-24に入力して公開された〔送信 ID 9〕。配信国は、すべて〔利用者の確認。2026-12-24〕）。英語の掲載文・アプリ名は、下の「2E. 英語の掲載情報」（2026-12-22に作成。**Play Consoleに入れて、審査を通り、公開された**〔2026-12-23。送信 ID 7〕）。日本語の掲載は、英語を足しても変えない。掲載文に書くのは、アプリにある機能だけ（書かないもの: [ios-app-store-listing.md](ios-app-store-listing.md) の冒頭と同じ）。
- 簡単な説明に、価格・プロモーションを示す語（「無料」「割引」「ベスト」など）を入れない（Play Consoleの警告になりうる）。
- 詳しい説明は、App Store の概要と同じ文で、**機種の行だけPlay用**（Apple側の制約〔2.3.10〕はPlayには及ばない。一番のアピールポイント）。
- ストア共通の設定（カテゴリ・URL・提供する国）は [store-listing.md](store-listing.md) の1章、スクリーンショット・グラフィックは同4章。App Store は [ios-app-store-listing.md](ios-app-store-listing.md)。理由・経緯・申告の記録は、このファイルの下の「履歴・設定の記録」。

## 1. リリースノート（1.1.0、versionCode 15）

リリースの作成画面の「リリースノート」欄（上限500）。言語タグつきで貼る（486字）。**並びは、Play Console の欄の並び（en-US、ja-JP、vi、zh-CN）に合わせている。**欄に最初からタグが入っているときは、そのタグに合わせる。タグが無い欄なら、タグを外して中身だけを貼る。iOSの「このバージョンの新機能」と同じ文。**中国語（`zh-CN`）・ベトナム語（`vi`）のタグは、下の「2Z」「2V」の掲載を、Play Consoleに足したあとに入れる**（言語を足す前は、その言語のタグを受け付けないことがある。**未確認**）。versionCode は、ビルドの結果で確かめる（EASのリモートの値。1.0.9は14）。

```text
<en-US>
You can now choose the app's language under Settings > Language.
"Automatic" (default) follows your device language, as before.
</en-US>
<ja-JP>
設定の「言語（Language）」で、アプリの表示言語を選べるようになりました。
「自動」（初期値）のままなら、これまでどおり端末の言語で表示されます。
</ja-JP>
<vi>
Bạn có thể chọn ngôn ngữ của ứng dụng tại Cài đặt > Ngôn ngữ (Language).
Nếu giữ mặc định "Tự động", ứng dụng hiển thị theo ngôn ngữ của thiết bị như trước.
</vi>
<zh-CN>
现在可以在“设置”的“语言（Language）”中选择 App 的显示语言。
保持默认的“自动”时，和以前一样跟随设备语言。
</zh-CN>
```

字数は、4つのタグを合わせて、500以内（タグ込みで486字）。

## 2E. 英語の掲載情報（English, en-US。2026-12-22に作成。2026-12-23に公開）

**方針（利用者の決定。2026-12-22）**: デフォルト言語は日本語のまま、英語の翻訳（掲載情報）を足す。日本語の名前「わりかん生活」は変えない。**英語の名前は `Warikan Life: Shared Expenses`（利用者の決定。2026-12-22）**。入れる場所: 「ユーザーを増やす」→「ストアでの表示」→「ストアの掲載情報」→ 言語の管理（翻訳を追加）→ English（英語）。**Playの掲載は、国ではなく言語で出し分ける**（利用者の端末の言語が、掲載の言語にない場合は、デフォルト言語の日本語が出る。英語圏以外の端末には、日本語の掲載が出る）。英語（米国）の掲載が、英国・豪州などの英語の端末にも出るかは、**未確認**。
**入れる前に確かめること**: 名前は、別のアプリと近い綴りにならないこと（「Warikan」に近い名前のアプリが、PlayにもApp Storeにもある〔2026-12-22〕。そのため、ブランド名に「Life」を足し、説明の語〔Shared Expenses〕を付けた）。

**言い回しの見直し（2026-12-23。利用者の指示。ネイティブの目で見た指摘を、アプリ内の用語〔`i18n.md` 1章の用語集・`src/i18n/en`〕と照らして取り込んだ）**: 公開した文（初版）の直訳調を直した。`married partners`→`spouses`、`shared money they spend`→`shared expenses they pay for`、`who should pay whom`→`who owes whom and how much`、`fix the list of transfers (who pays whom)`→`finalize who owes whom and how much`（アプリは送金を扱わないので、`transfers` を避けた）、`exact amounts`→`set amounts`（アプリの `Set amounts` と同じ）、`Set a cap`→`Set a monthly cap`、`move money`→`transfer money`、繰越の文を2文に分けた（`Any amount carried over is added to next month's settlement.`）。`other groups` は、いったん `other households` にしたが、**初版の `other groups` に戻した**（`household` は世帯・家庭の語感が強く、ルームシェアを含む対象に狭い。アプリの用語集の `group` とも合う）。**採らなかった指摘**: `to next month`→`to the next month`（`to next month` は正しい英語で、冠詞は要らない）、`spending cap`（アプリは `cap`。月ごとの上限）、`mark as paid`（アプリは `Mark as settled`）、`records the shared expenses they cover`（`cover` は費用を負担する側の語で、アプリでは、支払った人〔`Paid by`〕と負担する人〔割合・上限額〕が別。`pay for` のほうが、支払った人を指す。同じ説明文の上限額の例の `I cover dining out up to $100` は、負担する側の意味で使っている）。**この版は、ストアに未入力**（ストアに出ているのは初版。入れるのは、利用者の確認のあと）。**簡単な説明**は、`rent and bills` が家賃と請求書だけに見えるのを直し、`by category` を足した（`rent, bills` は検索される語なので残した。**80/80で、余裕が無い**）。**Androidの名前を出す行**（`An Android phone and an iPhone can share the same group`）の語順・文は、変えていない（Playは Android を先に書く）。

### アプリ名（29/30）

App Store の英語の名前と同じ（利用者の決定。2026-12-22）。

```text
Warikan Life: Shared Expenses
```

### 簡単な説明（80/80）

価格・プロモーションを示す語を入れない。

```text
Split rent, bills and more by category and settle up monthly. For 2 to 5 people.
```

### 詳しい説明（2204/4000）

App Store の英語の概要と同じ文で、**機種の行だけPlay用**（日本語と同じ扱い。Android を先に書く）。

```text
Warikan Life is an app for tracking shared living expenses and calculating who owes whom each month, based on the split ratios you choose. It works for couples, spouses, roommates, and other groups of 2 to 5 people.

Keep your wallets and bank accounts separate. Each person simply records the shared expenses they pay for. At the end of the month, you can see who owes whom and how much. The app only calculates amounts. It does not transfer money or process payments.

What you can do
• Set a split ratio for each category. Choose 70:30 for rent and 50:50 for groceries once, and you won't need to enter it for each expense
• Set a monthly cap on one person's share. For example: "I cover dining out up to $100 a month, and anything above that is split by ratio"
• Change the split for a single expense: by ratio, equally, by set amounts, or one person pays all
• Recurring expenses such as rent and subscriptions are added automatically each month
• Enter amounts on a keypad with a built-in calculator
• Totals are calculated by month. Close the month to finalize who owes whom and how much
• For each amount owed, mark it as settled or carry it over to next month. Any amount carried over is added to next month's settlement
• Works for groups of up to 5 people, not just couples. An Android phone and an iPhone can share the same group
• Choose a currency for each group (US dollars, euros, Japanese yen, and more)
• Light mode and dark mode

Getting started
1. Sign in with Apple or Google
2. Create a group and set your categories and split ratios
3. Send an invite link so the others can join
4. Each person records the shared expenses they pay for
5. Close the month and settle up

Privacy and trust
• Your Apple or Google account name and email address are not used or stored by the app
• No ads and no analytics
• Each invite link can be used only once and expires after 3 days. Opening a link does not automatically add you to a group
• You can delete your account at any time from within the app

The app does not connect to bank accounts or credit cards, and does not scan receipts. It's not a personal budgeting app; it's designed specifically for managing expenses you share with others.
```

### 英語のグラフィック

- アプリアイコン: 日本語と共通（「わ」。`assets/play-store-icon-512.png`）。
- フィーチャーグラフィック: **英語用 `assets/feature-graphic-en.png`**（1024×500、透過なし。日本語の `assets/feature-graphic.png` の「わりかん生活」の下に、「- Warikan Life -」を足した。作り方は `scripts/generate-feature-graphic-en.sh`）。日本語の画像は変えていない。
- スマートフォンのスクリーンショット: `assets/store-screenshots/play/en/`（1080×1920。7枚。`01-home` から `07-recurring` の順）。

## 2. 日本語の掲載情報（ja-JP。2026-12-24まで、デフォルト言語だった）

「ユーザーを増やす」→「ストアでの表示」→「ストアの掲載情報」。

### アプリ名（6/30）

```text
わりかん生活
```

### 簡単な説明（37/80）

```text
同棲・夫婦・ルームシェアの生活費を、費目ごとの割合で月ごとにかんたん精算。
```

### 詳しい説明（911/4000）

```text
わりかん生活は、一緒に暮らす人との共同の生活費を記録して、決めた負担割合で月ごとに精算するアプリです。同棲カップル、夫婦、ルームシェアなど、2人から5人まで使えます。

財布や口座は、別々のままで大丈夫。共同で使ったお金だけを、それぞれが記録します。月末には、誰が誰にいくら払えばよいかが分かります。実際の送金や決済は扱いません。

できること
• 費目ごとに、負担割合を決められます。家賃は7:3、食費は5:5のように、一度決めれば、支出のたびに入力する必要はありません
• 上限額つきの負担。「外食は月1万円まで自分が払い、超えた分は割合で分ける」といった決め方もできます
• この支出だけ負担を変えたいときは、割合・均等・金額を指定・1人が全額、から選べます
• 家賃やサブスクなど、毎月の支出は固定費として自動で登録
• 電卓つきのキーパッドで、金額を計算しながら入力
• 月ごとに集計して、月を締めると、送金の一覧（誰が誰にいくら）が確定します
• 送金ごとに「精算する」か「次の月に繰り越す」かを選べます。今月の分を、来月にまとめて精算することもできます
• 3人以上でも使えます（5人まで）。iPhoneとAndroidの組み合わせでも使えます
• 通貨は、グループごとに選べます（日本円、米ドルなど）
• ライトモード・ダークモードに対応

はじめかた
1. AppleまたはGoogleでログイン
2. グループを作って、費目と負担割合を決める
3. 招待URLを送って、相手に参加してもらう
4. 共同で使ったお金を、それぞれ記録する
5. 月末に締めて、精算する

安心して使うために
• AppleやGoogleのアカウントの名前・メールアドレスは、アプリでは使わず、保存しません
• 広告も、アクセス解析もありません
• 招待URLは、1回しか使えず、3日で無効になります。開いただけでは参加しません
• アカウントは、アプリの中からいつでも削除できます

銀行口座やクレジットカードとの連携、レシートの読み取りはありません。個人の家計簿ではなく、共同で使ったお金だけを管理するためのアプリです。
```

## 2V. ベトナム語の掲載情報（vi。2026-12-23に案を作成。**2026-12-24にPlay Consoleへ入力し、公開された**）

**案（2026-12-23。利用者の指示で、英語の掲載情報〔2E〕を元に作った。2026-12-24にPlay Consoleへ入力し、公開された。送信 ID 9。ネイティブの確認は受けていない）。掲載することは、利用者が決めた（2026-12-23。名前・配信国の変更・Play Consoleへの入力・審査への提出は、内容を報告して、利用者の確認を取ってから）。入れるのは、1.0.7（versionCode 12）のリリースと同じとき。** 入れる場所: 「ユーザーを増やす」→「ストアでの表示」→「ストアの掲載情報」→ 言語の管理 → 中国語（簡体字）・ベトナム語。**Playの掲載は、国ではなく言語で出し分ける**（端末の言語が掲載の言語にあれば、その言語が出る）。アプリ内の用語（`i18n.md` 1章の用語集）に揃えた。簡単な説明に、価格・プロモーションを示す語を入れない。詳しい説明は、App Store の案と同じ文で、**機種の行だけPlay用**（Android を先に書く）。
App Storeの案（2V）と同じ名前・文。グラフィック: アプリアイコンは共通。フィーチャーグラフィックは、英語と同じ絵の `assets/feature-graphic-en.png`（下の「ベトナム語のグラフィック」）。スクリーンショットは、iOS用（`assets/store-screenshots/ios/vi/`）・Play用（`play/vi/`。1080×1920）とも作成済み（2026-12-23。`store-listing.md` 4章）。

### アプリ名（28/30）

```text
Warikan Life: Chi tiêu chung
```

### 簡単な説明（79/80）

```text
Chia tiền nhà, hóa đơn theo danh mục, thanh toán hằng tháng. Cho 2 đến 5 người.
```

### 詳しい説明（2248/4000）

```text
Warikan Life là ứng dụng ghi lại các khoản chi sinh hoạt chung và tính xem mỗi tháng ai trả cho ai bao nhiêu, dựa trên tỷ lệ chia do bạn chọn. Ứng dụng phù hợp với các cặp đôi, vợ chồng, bạn cùng phòng và những nhóm từ 2 đến 5 người.

Bạn không cần gộp ví hay tài khoản ngân hàng. Mỗi người chỉ cần ghi lại những khoản chi chung mà mình đã trả. Cuối tháng, bạn sẽ thấy ai trả cho ai và bao nhiêu. Ứng dụng chỉ tính số tiền, không chuyển tiền và không xử lý thanh toán.

Bạn có thể làm gì
• Đặt tỷ lệ chia cho từng danh mục. Chọn 70:30 cho tiền nhà và 50:50 cho đồ ăn một lần, rồi không cần nhập lại cho từng khoản chi
• Đặt hạn mức hằng tháng cho phần chi của một người. Ví dụ: "Tôi chịu tiền ăn ngoài tối đa 100 đô la mỗi tháng, phần vượt quá sẽ chia theo tỷ lệ"
• Đổi cách chia cho từng khoản chi: theo tỷ lệ, chia đều, nhập số tiền, hoặc 1 người trả toàn bộ
• Các khoản chi định kỳ như tiền nhà và dịch vụ đăng ký được thêm tự động mỗi tháng
• Nhập số tiền bằng bàn phím số có máy tính tích hợp
• Tổng được tính theo tháng. Chốt tháng để xác định ai trả cho ai và bao nhiêu
• Với mỗi khoản phải trả, bạn có thể đánh dấu đã thanh toán hoặc chuyển sang tháng sau. Số tiền được chuyển sẽ được cộng vào khoản thanh toán của tháng sau
• Dùng được cho nhóm tối đa 5 người, không chỉ các cặp đôi. Điện thoại Android và iPhone có thể dùng chung một nhóm
• Chọn đơn vị tiền tệ cho từng nhóm (đô la Mỹ, euro, yên Nhật và nhiều loại khác)
• Chế độ sáng và chế độ tối

Bắt đầu
1. Đăng nhập bằng Apple hoặc Google
2. Tạo nhóm, rồi đặt danh mục và tỷ lệ chia
3. Gửi đường dẫn mời để những người khác tham gia
4. Mỗi người ghi lại các khoản chi chung mà mình đã trả
5. Chốt tháng và thanh toán

Quyền riêng tư và sự tin cậy
• Ứng dụng không sử dụng và không lưu tên hay địa chỉ email của tài khoản Apple hoặc Google của bạn
• Không có quảng cáo và không có phân tích dữ liệu
• Mỗi đường dẫn mời chỉ dùng được một lần và hết hạn sau 3 ngày. Mở đường dẫn không tự động đưa bạn vào nhóm
• Bạn có thể xóa tài khoản bất cứ lúc nào ngay trong ứng dụng

Ứng dụng không kết nối với tài khoản ngân hàng hay thẻ tín dụng, và không quét hóa đơn. Đây không phải ứng dụng quản lý chi tiêu cá nhân, mà được thiết kế riêng để quản lý các khoản chi bạn chia sẻ với người khác.
```

### リリースノート（言語タグつき）

```text
<vi>
Ứng dụng đã có tiếng Việt, hiển thị khi ngôn ngữ của thiết bị là tiếng Việt.
Đã thêm Đồng Việt Nam (VND) vào các loại tiền tệ có thể chọn.
</vi>
```

### ベトナム語のグラフィック

- アプリアイコン: 共通（`assets/play-store-icon-512.png`）。
- フィーチャーグラフィック: **英語用と同じ `assets/feature-graphic-en.png`**（1024×500、透過なし。名前が同じ「Warikan Life」なので、専用の絵は作らない）。
- スマートフォンのスクリーンショット: `assets/store-screenshots/play/vi/`（1080×1920。7枚。`01-home` から `07-recurring` の順）。

## 2Z. 中国語（簡体字）の掲載情報（zh-CN。2026-12-23に案を作成。**2026-12-24にPlay Consoleへ入力し、公開された**）

**案（2026-12-23。利用者の指示で、英語の掲載情報〔2E〕を元に作った。2026-12-24にPlay Consoleへ入力し、公開された。送信 ID 9。ネイティブの確認は受けていない）。掲載することは、利用者が決めた（2026-12-23。名前・配信国の変更・Play Consoleへの入力・審査への提出は、内容を報告して、利用者の確認を取ってから）。入れるのは、1.0.7（versionCode 12）のリリースと同じとき。** 入れる場所: 「ユーザーを増やす」→「ストアでの表示」→「ストアの掲載情報」→ 言語の管理 → 中国語（簡体字）・ベトナム語。**Playの掲載は、国ではなく言語で出し分ける**（端末の言語が掲載の言語にあれば、その言語が出る）。アプリ内の用語（`i18n.md` 1章の用語集）に揃えた。簡単な説明に、価格・プロモーションを示す語を入れない。詳しい説明は、App Store の案と同じ文で、**機種の行だけPlay用**（Android を先に書く）。
App Storeの案（2Z）と同じ名前・文。グラフィック: アプリアイコンは共通。フィーチャーグラフィックは、英語と同じ絵の `assets/feature-graphic-en.png`（下の「中国語（簡体字）のグラフィック」）。スクリーンショットは、iOS用（`assets/store-screenshots/ios/zh/`）・Play用（`play/zh/`。1080×1920）とも作成済み（2026-12-23。`store-listing.md` 4章）。

### アプリ名（20/30）

```text
Warikan Life: 共同开销分账
```

### 簡単な説明（30/80）

```text
按类别分摊房租、账单等开销，每月结算。适合 2 至 5 人。
```

### 詳しい説明（759/4000）

```text
Warikan Life 是一款记录共同生活开销的 App，按你设定的分摊比例，计算每个月谁该付给谁多少。适合情侣、夫妻、室友等 2 至 5 人的群组。

钱包和银行账户不必合并。每个人只需记录自己为共同生活付出的开销，月底就能看到谁该付给谁多少。App 只负责计算金额，不负责汇款，也不处理支付。

功能
• 为每个类别设定分摊比例。房租 7:3、伙食 5:5，设定一次，之后记账时就不必每次再输入
• 为某个人的分摊额设定每月上限。例如“外出就餐我每月最多承担 100 元，超出的部分按比例分摊”
• 单笔支出也可以改变分摊方式：按比例分摊、平均分摊、指定金额，或由一人全额承担
• 房租、订阅等固定支出，每月自动登记
• 用内置计算器的数字键盘输入金额
• 按月汇总。月底结账后，就确定了谁该付给谁多少
• 每一笔应付款项，可以标记为已结清，也可以结转到下个月。结转的金额会加到下个月的结算中
• 不只是情侣，最多 5 人的群组都能使用。Android 手机和 iPhone 也能加入同一个群组
• 每个群组可以选择货币（美元、欧元、日元等）
• 浅色模式和深色模式

开始使用
1. 用 Apple 或 Google 账号登录
2. 创建群组，设定类别和分摊比例
3. 发送邀请链接，让其他人加入
4. 每个人记录自己为共同生活付出的开销
5. 月底结账并结算

隐私与信任
• App 不使用也不保存你的 Apple 或 Google 账号的姓名和邮箱地址
• 没有广告，也没有数据分析
• 每个邀请链接只能使用一次，3 天后失效。打开链接并不会自动加入群组
• 随时可以在 App 内删除账号

App 不连接银行账户或信用卡，也不扫描收据。它不是个人记账 App，而是专为管理与他人共同承担的开销而设计。
```

### リリースノート（言語タグつき）

```text
<zh-CN>
现在支持简体中文。设备语言为简体中文时，App 会以简体中文显示。
新增越南盾（VND）作为可选货币。
</zh-CN>
```

### 中国語（簡体字）のグラフィック

- アプリアイコン: 共通（`assets/play-store-icon-512.png`）。
- フィーチャーグラフィック: **英語用と同じ `assets/feature-graphic-en.png`**（1024×500、透過なし。名前が同じ「Warikan Life」なので、専用の絵は作らない）。
- スマートフォンのスクリーンショット: `assets/store-screenshots/play/zh/`（1080×1920。7枚。`01-home` から `07-recurring` の順）。

## 3. グラフィック（同じ「ストアの掲載情報」）

- アプリアイコン: `assets/play-store-icon-512.png`（512×512）
- フィーチャーグラフィック: `assets/feature-graphic.png`（1024×500、透過なし）
- スマートフォンのスクリーンショット: `assets/store-screenshots/play/ja/`（1080×1920。7枚。`01-home` から `07-recurring` の順）

撮り方・見出し・サイズは [store-listing.md](store-listing.md) の4章。

---

## 履歴・設定の記録

### 配信国（国・地域）の変え方

Play Console → アプリを選ぶ → 「テストとリリース」→「本番」（Production）→「国 / 地域」（Countries / regions）タブ → 「国 / 地域を追加」または「国 / 地域を編集」→ 保存（Googleのヘルプの原文で確認。2026-12-24。日本語の画面での名前は未確認）。変更は、本番の今後のリリースすべてに効く。段階的公開の途中は、国を外せない。クローズド・オープンテストは、本番と同期するのが初期状態（別にするなら「同期を解除」）。内部テストは、国の指定が効かない。

### 掲載文の方針

文字数の上限は、Play Console の制限（アプリ名は30、簡単な説明は80、詳細な説明は4000）。

- **詳細な説明**: App Store の概要（[ios-app-store-listing.md](ios-app-store-listing.md)）と同じ文。**ただし、その行（「• 3人以上でも使えます（5人まで）。」のあとの、機種の文。App Storeでは、版ごとに書き方を変えている）は、Playでは「• 3人以上でも使えます（5人まで）。iPhoneとAndroidの組み合わせでも使えます」にする**（Apple側の制約〔2.3.10〕は、Playには及ばない。一番のアピールポイント）。iOSの審査中（2026-11-28〜12-03）は、公開前の訴求になるので、「• 3人以上でも使えます（5人まで）」にしていた。iOSが公開されたので、2026-12-03に戻した。

### 過去のリリースノート

- **リリースノート（1.0.0）**: `初回リリース。`
- **リリースノート（1.0.1）**: `アプリの版を1.0.1に更新しました。機能の変更はありません。`（**使わなかった案**。Androidの1.0.1は、動作が1.0.0と同じで、出さずに見送った〔2026-12-03。WBS 6.5〕。次にAndroidを出すときの、書き方の参考。2026-12-03。Androidの1.0.1〔versionCode 5〕は、1.0.0〔versionCode 3〕から、コードの変更が無い。参加の入口〔招待URLの貼り付け〕は、versionCode 3 から入っているので、iOSの1.0.1の「新機能」〔[ios-app-store-listing.md](ios-app-store-listing.md)〕をそのまま使わない。2026-12-03 に入れた、招待URLの案内ページの、ストアへのインストールボタンと、「アプリで開く」が効かなかったときの案内は、Worker側〔`worker/public/`〕の変更で、本番に出ている。アプリの版とは関係なく、ストアの更新にも入らないので、書かない）
- 1.0.2・1.0.3・1.0.4・1.0.5・1.0.6・1.0.7・1.0.8・1.0.9: iOSの「このバージョンの新機能」と同じ文（文面は [ios-app-store-listing.md](ios-app-store-listing.md) の「過去の新機能」。1.1.0は、上の貼り付け用のブロック）。**1.0.2のぶんは、Playに実際に入れた文を記録していない**。

### アプリのコンテンツの申告

- **広告**: 広告を含まない。
- **アプリのアクセス権（Play Consoleの画面名は「ログインの詳細」）**: ログインが必要な機能があるので、「はい」にして、審査用のGoogleアカウントA・B（[ios-app-store-listing.md](ios-app-store-listing.md) の「審査用アカウント」）を、**別々のセット**で入れる（名前: `Test account A (Google sign-in)`・`Test account B (second member)`。ユーザー名はアドレス全体）。IDとパスワードは、この欄だけに入れる（docsには書かない）。**「アクセスに必要なその他の情報」は500文字まで。英語で書く**（Play Consoleの指示）。Aの欄には、「第1画面の「Googleでログイン」を押し、このアカウントを選ぶ（端末に無ければ「別のアカウントを追加」）」「グループ「ふたりの生活費」がある」「精算は、ホームの精算のカードから、送金を「精算完了」にする」「招待は、設定の「メンバーと招待」」を書き、Bの欄には、同じグループの2人目で、招待の確認用であることを書く。**1.0.6から、画面は英語にも対応するので、この欄の手順は、英語の端末でも通じる書き方にする**（ボタン名は、英語の端末で `Sign in with Google`・`Settings` → `Members and invitations`・`Mark as settled`。日本語の名前と並べて書く）。Appleでのサインインは、Androidでは、WebのApple認証を経由するので、手順には書かない（認証情報も、Googleの分だけ）。末尾のチェック（これらのログイン情報を、Googleと信頼できるパートナーの端末でのテストに使うことを許可する）は、任意。入れると、第三者が、このアカウントでログインして、データを変える。**「このログイン情報で、すべての機能と内容を制限なく使える」というチェック（申告）は、A・Bのデータを作り、別の端末でログインできることを確かめてから入れる**（WBS 6.7）。
- **ターゲット ユーザー**: **決めること**: 13歳以上（子供向けではない。13歳未満を含めない）を第一案にする。金額を扱うが、実際の決済は無い。
- **コンテンツのレーティング（IARC）**: **回答済み**（2026-11-28）。カテゴリは「その他のすべてのアプリの種類」、暴力・性的な表現・不適切な言葉・薬物・ギャンブル・広告・位置情報・課金は、すべて「なし」、「ユーザー コンテンツの共有」（音声通話・SMS・画像／オーディオの共有で、他の利用者と交流する機能）は「いいえ」（同じグループのメンバーにだけ見える文字の入力は、この質問の対象と読まなかった）。結果は、全地域で最も低い区分（ブラジル: すべての年齢層、ESRB: 全ユーザー対象、PEGI 3、USK: すべての年齢層、その他: 3歳以上。コンテンツ記述子なし）で、iOSの想定（4+）と整合する。Play Console の場所は、「モニタリングと改善」→「ポリシーとプログラム」→「アプリのコンテンツ」→「コンテンツのレーティング」。
- **健康アプリの申告**: 健康に関する機能は無い（「健康に関する機能が一切ない」を選ぶ）。
- **金融機能の申告**: **決めること**（質問文を読んで）。このアプリは、金額の計算だけで、送金・決済・貸付・投資・暗号資産などを扱わない。
- **データ セーフティ**: **回答した**（2026-11-28。プレビューまで進めて保存）。下の表のうち、上の4行（ユーザーID・名前・その他の財務情報・その他のユーザー作成コンテンツ）を、「収集する・共有しない・一時的な処理ではない・必須・目的は『アプリの機能』と『アカウント管理』」で申告した。**最後の行（Googleのトークンの名前・メールアドレス）は、申告していない**（保存せず `sub` だけを読む、一時的な処理で、収集に数えない読み）。アカウントの作成方法は OAuth。削除は、アプリ内と削除用URL。アカウントを削除せずに、一部のデータの削除を依頼する方法は、「いいえ」。SDKが端末から送るデータは、iOSと同じ判断で、自前の4項目だけにした（Googleのサインインは、GoogleのPlay servicesの機能として、Googleが扱う範囲、と読む。**確かめてはいない**。指摘されたら足す）。

| データの種類 | 収集 | 共有 | 目的 | 任意か |
|---|---|---|---|---|
| 個人情報 > ユーザーID | する | しない | アプリの機能・アカウント管理 | 必須（ログインが必要） |
| 個人情報 > 名前（グループ内の表示名） | する | しない | アプリの機能・アカウント管理 | 必須（参加・作成のときに入力） |
| 金融情報 > その他の金融情報（支出・精算の金額） | する | しない | アプリの機能 | 必須（アプリの中心の機能） |
| アプリのアクティビティ > その他のユーザー作成コンテンツ（グループ名・費目名・支出の内容） | する | しない | アプリの機能 | 必須 |
| 個人情報 > 名前、メールアドレス（Googleのトークンの中身） | する（一時的に処理。保存しない） | しない | アカウント管理 | Googleでサインインしたときだけ |

- **「共有」の読み方**: 同じグループのメンバーに見えるのは、利用者自身の操作で共有するデータで、第三者への提供ではない、と読む。**Playの定義は、申告のときに確かめる**。Cloudflare（サーバー・データベース・メール転送）は、運営者の代わりに処理する事業者で、共有に数えない読み。これも定義で確かめる。
- **名前・メールアドレスの行（一時的な処理）**: Googleのトークン（`email`・`name`・`picture`）は、サーバーに届く。保存せず、`sub` だけを読む（ポリシーのとおり）。Playは、メモリの上だけで処理するデータも、回答に含めるよう求める場合がある。**現行のコンソールで、条件を確かめる**（Singfolioも同じ扱い）。Androidだけの申告で、iOSの表には入れない。
- データは、転送中に暗号化される（HTTPS。HTTPは拒否する）。
- **削除の手段**: アプリの中で、アカウントを削除できる（設定の「アカウントを削除」）。**Webの窓口は、案内だけ**（`https://warikan-seikatsu.app/privacy-policy#account-deletion`。サインインできない人は、同じAppleまたはGoogleのアカウントでサインインし直して削除する。運営者は、メールアドレスも名前も保存しないので、メールの依頼から、アカウントを引けない）。Playは、Webの窓口で、アプリを入れ直さずに、削除を依頼できることを求める。**この窓口が要件を満たすと読まれるかは、未確認**。Play Console の削除URLの欄（データ セーフティ）が、ストア掲載に出す条件として挙げる3つ（アプリ名への言及・手順の目立つ表示・削除と保持するデータの種類と保持期間）に合わせて、2026-11-28 に文面を直した（「わりかん生活」のアカウント、と明記。残る記録の保存期間は、グループが削除されるまで）。アカウントを削除せずに、一部のデータの削除を依頼できるか（任意の質問）は、「いいえ」。足りないと指摘されたときの案は、WBS 6.7 に書いた（Webでサインインして削除するページを置く、など）。
- **削除したあとに残るもの**（ポリシーに書いてある。申告にも、そのまま書く）: 他のメンバーがいるグループの、支出・締め・精算の記録は、表示名を「削除されたユーザー」に置き換えて残る。支出の内容として自由に入力した文字も、消さない。他のメンバーがいないグループは、グループごと削除する。
- **Googleのサインインの同意画面（Google Auth Platform）**: 公開状態を「本番環境」にする。アプリ名・サポートメール・ホームページ・プライバシーポリシーのURLが要る。基本のスコープ（`openid`・`email`・`profile`）だけなので、機密のスコープの検証は不要（Singfolioの調べによる）。未実施（[wbs.md](wbs.md) の6.6）。
