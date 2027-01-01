# App Store 掲載文（コピペ用）

App Store Connectへ貼る順に並べてある。各ブロックの中身だけを、そのまま貼る。見出しの括弧内は字数と上限（2026-12-15時点。直したら数え直す）。

- 掲載の言語は**英語（English (U.S.)。主の言語）・日本語・中国語（簡体字）・ベトナム語**（**主の言語は、2026-12-24に、日本語から英語へ変えた**〔利用者の報告。1.0.7の審査と一緒に出した。**反映を確認した**〔2026-12-28。公開のAPIで、`country=us`・`de`・`vn` は英語の名前、`jp` は日本語の名前〕。中国語・ベトナム語は、2026-12-24に入力して、1.0.7〔build 11〕が審査を通り、公開された〔2026-12-24 11:22 UTC。日本時間20:22。手動リリースにせず、自動で公開〕）。英語の掲載文・名前・サブタイトルは、下の「2E. 英語のバージョン情報」（2026-12-22に作成。**1.0.6（build 10）に入れて審査に出し、通って公開された**〔2026-12-23〕。日本語のスクリーンショットだけ、古い画像のまま）。日本語の掲載は、英語を足しても変えない。
- 掲載文に書くのは、**アプリにある機能だけ**。書かないもの: Premium・広告（どちらもリリース後に導入。[plan.md](plan.md) 10章）、履歴を見られる期間の制限、ログインなしのお試し（未実装）、Web版、銀行・カードの連携、レシートの読み取り、実際の送金・決済（このアプリは金額の計算だけ）。
- 広告とアクセス解析を使っていないことは、掲載文にもプライバシーの申告にも書く。**広告を入れる版では、掲載文・申告・プライバシーポリシーを、入れる前に直す**。
- Androidの名前を出す書き方（B）は、ガイドライン 2.3.10 を3か所とも通った（日本語の掲載。2026-12-05）。**英語の掲載も、同じ書き方（B）で、指摘なく通った**（1.0.6。2026-12-23に公開）。**利用者の指示なしに、名前なしの書き方へ戻さない**（予備の案は、持たない）（経緯は下の「2.3.10の再挑戦（1.0.1・1.0.2）」）。
- ストア共通の設定（カテゴリ・価格・URL・提供する国）は [store-listing.md](store-listing.md) の1章、スクリーンショットは同4章。Google Play は [google-play-listing.md](google-play-listing.md)。理由・経緯・審査と申告の記録は、このファイルの下の「履歴・設定の記録」。

## 1. アプリ情報（App Store Connectの「アプリ情報」ページ）

### 名前（6/30）

```text
わりかん生活
```

### サブタイトル（20/30）

```text
同棲・夫婦の生活費を、割合で月ごとに精算
```

### カテゴリ

ファイナンス（主）・ライフスタイル（副）。理由は [store-listing.md](store-listing.md) の1章。

### プライバシーポリシーURL

```text
https://warikan-seikatsu.app/privacy-policy
```

## 2E. 英語のバージョン情報（English (U.S.)。2026-12-22に作成。2026-12-23に公開）

**方針（利用者の決定。2026-12-22）**: 主の言語は日本語のまま、英語のローカライズ（English (U.S.)）を足す。日本語の名前「わりかん生活」は変えない。**英語の名前は `Warikan Life: Shared Expenses`（利用者の決定。2026-12-22）**。アイコンは、日本語・英語で共通（「わ」のまま）。書くのは、アプリにある機能だけ（上の冒頭と同じ。料金・広告のプラン、Web版、銀行・カード連携、実際の送金・決済は書かない）。
**入れる前に確かめること**: (1) **名前は、同じストアの別のアプリと、近い綴りにならないこと**（調べたところ、「Warikan」に近い名前のアプリが、App StoreにもPlayにもある〔2026-12-22〕。そのため、ブランド名に「Life」を足し、説明の語〔Shared Expenses〕を付けた）。(2) **Androidの名前を出す書き方（B）が、英語の掲載でも通るかは、審査に出すまで分からない**（日本語のBは、3か所とも通った）。却下されたら、勝手に弱めず、却下の文面をWBS 6.5に記録して、利用者に聞く（予備の案は、持たない）。(3) 英語（米国）の掲載が、英国・豪州・カナダなど、他の英語圏の端末にも出るかは、未確認（出ないなら、同じ文を English (U.K.) などにも入れる）。

**言い回しの見直し（2026-12-23。利用者の指示。ネイティブの目で見た指摘を、アプリ内の用語〔`i18n.md` 1章の用語集・`src/i18n/en`〕と照らして取り込んだ）**: 公開した文（初版）の直訳調を直した。`married partners`→`spouses`、`shared money they spend`→`shared expenses they pay for`、`who should pay whom`→`who owes whom and how much`、`fix the list of transfers (who pays whom)`→`finalize who owes whom and how much`（アプリは送金を扱わないので、`transfers` を避けた）、`exact amounts`→`set amounts`（アプリの `Set amounts` と同じ）、`Set a cap`→`Set a monthly cap`、`move money`→`transfer money`、繰越の文を2文に分けた（`Any amount carried over is added to next month's settlement.`）。`other groups` は、いったん `other households` にしたが、**初版の `other groups` に戻した**（`household` は世帯・家庭の語感が強く、ルームシェアを含む対象に狭い。アプリの用語集の `group` とも合う）。**採らなかった指摘**: `to next month`→`to the next month`（`to next month` は正しい英語で、冠詞は要らない）、`spending cap`（アプリは `cap`。月ごとの上限）、`mark as paid`（アプリは `Mark as settled`）、`records the shared expenses they cover`（`cover` は費用を負担する側の語で、アプリでは、支払った人〔`Paid by`〕と負担する人〔割合・上限額〕が別。`pay for` のほうが、支払った人を指す。同じ説明文の上限額の例の `I cover dining out up to $100` は、負担する側の意味で使っている）。**この版は、ストアに未入力**（ストアに出ているのは初版。入れるのは、利用者の確認のあと）。**入れる場所の制約**: プロモーション用テキストは、版を問わず編集できる。概要は、編集できる版（次の版。1.0.7）が要る（サブタイトル・キーワードは、変えていない）。**Androidの名前を出す書き方（B）の文は、一字も変えていない**（プロモーション用テキストの `Works with iPhone and Android.`・概要の `An iPhone and an Android phone can share the same group`。2.3.10を通った書き方のまま。箇条書きの前半だけ直した）。

### 名前（29/30）

利用者の決定（2026-12-22）。ブランド名は `Warikan Life`。検索される語（shared・expenses）を名前に入れ、split はサブタイトルに入れた。検討した他の案（使わない）: `Warikan: Split Shared Expenses`・`Warikan Seikatsu: Shared Costs`・`Warikan Seikatsu`。

```text
Warikan Life: Shared Expenses
```

### サブタイトル（27/30）

```text
Split rent & bills by ratio
```

### プロモーション用テキスト（168/170）

「Works with iPhone and Android」の部分は、日本語のB（「iPhoneとAndroidの組み合わせでも、同じグループで使えます」）に当たる。

```text
Set each category's split once, like 70/30 for rent and 50/50 for groceries. Record shared expenses and see who owes whom at month's end. Works with iPhone and Android.
```

### 概要（2204/4000）

「Works for three or more people」の行は、日本語のBに当たる（Androidの名前を出す書き方）。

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
• Works for groups of up to 5 people, not just couples. An iPhone and an Android phone can share the same group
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

### このバージョンの新機能（1.1.0。127/4000）

日本語の新機能（下の「2.」の1.1.0）と同じ内容。

```text
You can now choose the app's language under Settings > Language.
"Automatic" (default) follows your device language, as before.
```

### キーワード（100/100）

名前・サブタイトルにある語（warikan・life・shared・expenses・split・rent・bills・ratio）は、重ねない。ちょうど100字なので、足すときは、何かを外す。

```text
couples,roommates,housemate,partner,household,budget,monthly,tracker,living,spouse,joint,cost,settle
```

### URL

サポートURL・マーケティングURLは、日本語と同じ（`https://warikan-seikatsu.app/contact`・`https://warikan-seikatsu.app/`）。**プライバシーポリシーURLは、英語版の `https://warikan-seikatsu.app/en/privacy-policy`**（**入れる場所は、「アプリ情報」ではなく、左メニュー「信頼と安全」の「アプリのプライバシー」→「プライバシーポリシー」の「編集」**。言語を「英語（アメリカ）」にして入れる。確認済みで、入力済み〔2026-12-22。「アプリ情報」の英語（アメリカ）の欄には、名前とサブタイトルしか無い〕。変更は、次のバージョン〔1.0.6〕と一緒に反映される）。

## 2. 日本語のバージョン情報（版のページ。2026-12-24まで、主の言語だった）

### プロモーション用テキスト（97/170）

```text
家賃は7:3、食費は半分ずつ。費目ごとに負担割合を決めておけば、支出を記録するだけで、月末に「誰が誰にいくら」が分かります。iPhoneとAndroidの組み合わせでも、同じグループで使えます。
```

### 概要（919/4000）

説明の「3人以上でも使えます」の行は、Androidの名前を出す書き方（B）。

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
• 3人以上でも使えます（5人まで）。iPhoneとAndroidの組み合わせでも、同じグループを使えます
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

### このバージョンの新機能（1.1.0。76/4000）

**この欄は、その版で変わったことだけを書く。** この版（アプリの中で言語を選べるようにした）には、機種の組み合わせの話題が無いので、プラットフォーム名を書いていない（名前を出さない方針ではない。上の1.0.7までの欄と同じ扱い）。**料金・広告のことは書かない**（広告・Premiumを入れる予定があるため）。Workerのコードは変えていない（プライバシーポリシーの「端末に保存する情報」に、言語の設定を足しただけ）。

```text
設定の「言語（Language）」で、アプリの表示言語を選べるようになりました。
「自動」（初期値）のままなら、これまでどおり端末の言語で表示されます。
```

### キーワード（55/100）

名前・サブタイトルにある語は、重ねない（下の「履歴・設定の記録」）。

```text
折半,割り勘,カップル,ルームシェア,家計簿,家計,共有,共同,ふたり,固定費,繰越,支出,記録,負担,シェア
```

### サポートURL

```text
https://warikan-seikatsu.app/contact
```

### マーケティングURL

```text
https://warikan-seikatsu.app/
```

## 2V. ベトナム語のバージョン情報（ベトナム語・vi。2026-12-23に案を作成。**2026-12-24にストアへ入力し、1.0.7の審査を通って公開された**）

**案（2026-12-23。利用者の指示で、英語の掲載文〔2E〕を元に作った。2026-12-24にストアへ入力し、1.0.7の審査を通って公開された。ネイティブの確認は受けていない）。掲載することは、利用者が決めた（2026-12-23。名前・配信国の変更・ストアへの入力・審査への提出は、内容を報告して、利用者の確認を取ってから）。入れるのは、1.0.7（build 11）の版のページ。** 言語は、App Store Connect の「簡体中国語（Simplified Chinese）」・「ベトナム語」のローカライズ。書くのは、アプリにある機能だけ（上の冒頭と同じ）。アプリ内の用語（`i18n.md` 1章の用語集）に揃えた。**Androidの名前を出す書き方（B）は、英語と同じ形で書いた**（プロモーション用テキストと概要の機種の行）。**2.3.10は、この言語の掲載でも通った**（Bの書き方。1.0.7。2026-12-24に公開）。**これからも、勝手に弱めない**（却下されたら、却下の文面をWBS 6.5に記録して、利用者に聞く）。**App Storeは、中国本土を配信国に入れていない**（簡体字の掲載が出るのは、日本・台湾・シンガポールなど、簡体字の端末の人が使うストア）。
**名前の考え方**: ブランド名「Warikan Life」に、英語の `Shared Expenses` に当たる「Chi tiêu chung」（共同の支出）を足した。サブタイトルは、英語の `Split rent & bills by ratio` に当たるが、30字に収めるため「theo tỷ lệ（割合で）」を外し、「tỷ lệ」はキーワードに入れた。金額の例は、英語と同じドル（ドンは選べる通貨に足したが、掲載文の例は桁が大きくなり読みにくいので、ドルのまま。`i18n.md`）。**ネイティブの確認は受けていない。**

### 名前（28/30）

```text
Warikan Life: Chi tiêu chung
```

### サブタイトル（23/30）

```text
Chia tiền nhà & hóa đơn
```

### プロモーション用テキスト（161/170）

```text
Đặt tỷ lệ chia cho từng danh mục một lần, như 70/30 cho tiền nhà. Ghi các khoản chi chung, cuối tháng biết ai trả ai bao nhiêu. Dùng được trên iPhone và Android.
```

### 概要（2248/4000）

英語の概要（2E）の訳。機種の行（「iPhone and an Android phone」に当たる行）が、Androidの名前を出す書き方（B）。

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
• Dùng được cho nhóm tối đa 5 người, không chỉ các cặp đôi. iPhone và điện thoại Android có thể dùng chung một nhóm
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

### このバージョンの新機能（1.1.0。156/4000）

1.1.0 の文。日本語・英語の新機能（上の「2.」「2E」の1.1.0）の、この言語での言い方。

```text
Bạn có thể chọn ngôn ngữ của ứng dụng tại Cài đặt > Ngôn ngữ (Language).
Nếu giữ mặc định "Tự động", ứng dụng hiển thị theo ngôn ngữ của thiết bị như trước.
```

### キーワード（98/100）

名前・サブタイトルにある語は、重ねない。カンマの前後に空白を入れない。

```text
cặp đôi,vợ chồng,bạn cùng phòng,ở chung,ngân sách,hằng tháng,thanh toán,gia đình,tỷ lệ,sổ chi tiêu
```

### URL

サポートURL・マーケティングURLは、日本語と同じ。**プライバシーポリシーURLは、`https://warikan-seikatsu.app/vi/privacy-policy`**（英語と同じく、「アプリのプライバシー」→「プライバシーポリシー」の「編集」で、言語を切り替えて入れる）。

## 2Z. 中国語（簡体字）のバージョン情報（簡体中国語・zh-Hans。2026-12-23に案を作成。**2026-12-24にストアへ入力し、1.0.7の審査を通って公開された**）

**案（2026-12-23。利用者の指示で、英語の掲載文〔2E〕を元に作った。2026-12-24にストアへ入力し、1.0.7の審査を通って公開された。ネイティブの確認は受けていない）。掲載することは、利用者が決めた（2026-12-23。名前・配信国の変更・ストアへの入力・審査への提出は、内容を報告して、利用者の確認を取ってから）。入れるのは、1.0.7（build 11）の版のページ。** 言語は、App Store Connect の「簡体中国語（Simplified Chinese）」・「ベトナム語」のローカライズ。書くのは、アプリにある機能だけ（上の冒頭と同じ）。アプリ内の用語（`i18n.md` 1章の用語集）に揃えた。**Androidの名前を出す書き方（B）は、英語と同じ形で書いた**（プロモーション用テキストと概要の機種の行）。**2.3.10は、この言語の掲載でも通った**（Bの書き方。1.0.7。2026-12-24に公開）。**これからも、勝手に弱めない**（却下されたら、却下の文面をWBS 6.5に記録して、利用者に聞く）。**App Storeは、中国本土を配信国に入れていない**（簡体字の掲載が出るのは、日本・台湾・シンガポールなど、簡体字の端末の人が使うストア）。
**名前の考え方**: ブランド名「Warikan Life」に、検索される語を足した（英語の `Shared Expenses` に当たるのは「共同开销分账」。「开销」は日常の出費、「分账」は割り勘・分担して会計すること）。サブタイトルは、英語の `Split rent & bills by ratio`（家賃・請求書を、割合で分ける）に当たる。キーワードには、中国語圏で割り勘を指す語「AA制」と、「合租」（ルームシェア）・「同居」を入れた。**「共同开销」は、中国語圏でよく使う言い方か、ネイティブの確認を受けていない**（アプリ内の「支出」「分摊」と、ストアの検索語は、別に考えてよい）。

### 名前（20/30）

```text
Warikan Life: 共同开销分账
```

### サブタイトル（9/30）

```text
房租账单按比例分摊
```

### プロモーション用テキスト（74/170）

```text
为每个类别设定一次分摊比例，例如房租 7:3、伙食 5:5。记录共同支出，月底就能看到谁该付给谁多少。iPhone 和 Android 也能一起用。
```

### 概要（759/4000）

英語の概要（2E）の訳。機種の行（「iPhone and an Android phone」に当たる行）が、Androidの名前を出す書き方（B）。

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
• 不只是情侣，最多 5 人的群组都能使用。iPhone 和 Android 手机也能加入同一个群组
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

### このバージョンの新機能（1.1.0。62/4000）

1.1.0 の文。日本語・英語の新機能（上の「2.」「2E」の1.1.0）の、この言語での言い方。

```text
现在可以在“设置”的“语言（Language）”中选择 App 的显示语言。
保持默认的“自动”时，和以前一样跟随设备语言。
```

### キーワード（49/100）

名前・サブタイトルにある語は、重ねない。カンマの前後に空白を入れない。

```text
AA制,合租,情侣,夫妻,室友,记账,生活费,结算,家庭,共同,日常,预算,同居,伙食,月度,账本
```

### URL

サポートURL・マーケティングURLは、日本語と同じ。**プライバシーポリシーURLは、`https://warikan-seikatsu.app/zh/privacy-policy`**（英語と同じく、「アプリのプライバシー」→「プライバシーポリシー」の「編集」で、言語を切り替えて入れる）。

## 3. スクリーンショット（版のページ。iPhone 6.3インチの枠）

`assets/store-screenshots/ios/ja/`（1206×2622。7枚。`01-home` から `07-recurring` の順）。**英語のローカライズ（English (U.S.)）は、`assets/store-screenshots/ios/en/`（同じ大きさ・同じ順）。****6.3インチの枠だけに上げる**（6.9インチの枠の画像は、全部削除してある）。差し替えるときの注意は、下の「2.3.10の再挑戦」の「次にやること」。撮り方・見出し・サイズは [store-listing.md](store-listing.md) の4章。

## 4. App Reviewに関する情報

### 連絡先

App Store Connect に登録済みのものを使う（個人の連絡先は、docsに書かない）。

### サインイン情報

「サインインが必要です」を**オン**にして、ユーザー名・パスワードの欄には、**審査用アカウントAのID・パスワード**を入れる（欄は1つずつなので、Bは、メモに書く）。値は、この欄とメモだけに入れる（リポジトリには書かない）。

### メモ

**そのまま貼れる、1.0.7用の完成版**（1.0.6・1.0.7の直しを入れてある。App Review は英語の端末で審査することが多いので、本文は英語）。**`<B's ID>`・`<B's password>` の2か所だけ、`<` `>` ごと消して、審査用アカウントBの実際の値に置き換える**（値はリポジトリに無い。いま App Store Connect に入っている前の版のメモの、同じ行から写す）。上限は4,000文字（この文は3956字。Bの値を入れると、数十字増える。App Store Connect の欄の文字数で、4,000以内を確かめる）。

```text
Warikan Life (わりかん生活) is an app for people who share living costs (couples, spouses, roommates). Members record shared expenses, set how each expense category is split (for example 70:30 for rent), close the month, and see who should pay whom. The app only calculates amounts. It does not move money, link bank accounts, or take payments. The screens are in Japanese, English, Simplified Chinese and Vietnamese and follow the device language. The sample group in the demo accounts has a Japanese name and Japanese category names, so some text inside that group appears in Japanese even on an English device.

Sign-in is required. Please sign in with Google using the demo account in the Sign-in Information: tap "Sign in with Google" ("Googleでログイン" on a Japanese device) on the first screen and pick the account (if it is not on the device, choose "Add another account"). The accounts have no 2-step verification.

A second demo account is the other member of the same group, so you can also view the shared expenses from the other member's side: ID <B's ID> / Password <B's password>.

Alternatively, you can sign in with your own Apple Account (Sign in with Apple); there is no username or password in the app. The server stores only an opaque account identifier; it stores no name or email address.

How to try it with the demo accounts: the group "ふたりの生活費" already exists with two members, shared expenses entered by both members, and a closed month (November 2026 / 2026年11月). On Home, use the month selector at the top to switch to November 2026, open the settlement card, and, if a transfer is still unsettled, tap "Mark as settled" (精算完了) or "Carry over" (繰越; moves the amount to the next month). Tap "+" ("Add expense") in the bottom bar to add an expense, and tap a category in the Home breakdown to change its split.

How to try it with your own account: sign in, then enter a group name and your display name. The group is created with default categories (rent, food, daily goods, utilities, dining out, communication, other). A new group has one member, so a two-person settlement needs a second account: open Settings > "Members and invitations", issue an invite URL, and open it on another device signed in with another account. Opening the URL alone does not join the group; the person taps "Join" on a confirmation screen. On Home, tap "Close this month" in the settlement card to fix the month's totals.

A short screen recording of a two-person settlement (closing the month, then marking the transfer as settled) is attached. It was recorded on the iOS Simulator (Japanese screens) with sample data, using the same screens as the submitted build.

User-generated content: text typed by members (group name, display name, category names, expense descriptions) is visible only to members of the same group (up to 5 people, joined by single-use invite URLs that expire in 3 days). Nothing is public, and there is no messaging or search across users.

Cross-platform groups: members of one group can use different phones. The iOS app and the Android app read and write the same group on our server, so a couple where one person uses an iPhone and the other uses an Android phone can record and settle their shared expenses together. Whether the other person can join from their own phone is a deciding factor for our users, so the first screenshot, the description and the promotional text of all four store listings (Japanese, English, Chinese, Vietnamese) say that the app works for an iPhone and Android pair. We believe this is the specific interactive functionality described in Guideline 2.3.10. If you see it differently, please tell us which wording is acceptable and we will change it.

Account deletion: Settings > "Delete account" (アカウントを削除). It asks you to sign in again with the same Apple or Google account.

The app has no ads, no in-app purchases, and no tracking. Privacy policy: https://warikan-seikatsu.app/privacy-policy
```

### メモの変更の記録

貼る文は上のブロックだけ。次は、前の版から何を、なぜ変えたかの記録。

- **1.0.6（画面が英語にも対応したため）**: 冒頭のアプリ名を `Warikan Life (わりかん生活)` にした（英語の端末のホーム画面の名前が「Warikan Life」になるため。審査員が探せるように）。「The screens are in Japanese only.」を、事実に合わせて直し、デモのグループが日本語のままである説明を足した。画面名・ボタン名を、英語の端末での表示にした（日本語は括弧に残した）。2.3.10の段落が、日本語・英語の両方の掲載を指すようにした。初期の費目は、グループを作るときの言語で決まる（英語の端末では Rent・Groceries・Household items・Utilities・Dining out・Phone & internet・Other）。「default categories (rent, food, ...)」は、そのままで意味が合う。
- **1.0.7（画面が中国語・ベトナム語にも対応したため）**: 画面の言語の文を、4言語にした。2.3.10の段落が、**日本語・英語・中国語（簡体字）・ベトナム語の4つの掲載**を指すようにした（1枚目のスクリーンショットの見出しと、プロモーション用テキスト・概要の機種の行は、4言語とも、同じ趣旨の書き方。**2.3.10は、中国語・ベトナム語の掲載でも通った（1.0.7。2026-12-24に公開）。却下されたときは、勝手に弱めず、却下の文面をWBS 6.5に記録して、利用者に聞く**）。新しい通貨（ベトナムドン）と言語は、画面の見た目の追加だけで、デモの手順は変わらない。添付の動画は日本語の画面なので、その旨を足した（月の名前は、英語の端末では `November 2026`）。

### 添付ファイル

`assets/store-screenshots/review/two-person-settlement-ios.mp4`（36秒・約0.5MB。720×1640）。作り方は、下の「添付ファイルの作り方」。

---

## 履歴・設定の記録

### 書き方の方針（名前・サブタイトル・キーワード）

- 名前に「同棲」「折半」が入らないので、サブタイトル・キーワード・説明文で補う（plan.md 14章）。
- 名前・サブタイトルにある語（わりかん・生活・同棲・夫婦・生活費・割合・精算）は、重ねない。
- 「家計簿」は、検索される語として入れる。説明では、個人の家計簿ではないことを書く（誤解させないため）。

### 過去に通った書き方（記録。戻さない）

- **プロモーション用テキスト**: いまの案（B）は、上の貼り付け用のブロック（97字。1.0.1で、Androidの名前を出す書き方〔B〕を申請し、通って公開された。2026-12-04）。
  - 1.0.0で通った書き方（2026-12-01〜）: `家賃は7:3、食費は半分ずつ。費目ごとに負担割合を決めておけば、支出を記録するだけで、月末に「誰が誰にいくら」が分かります。スマホの機種が違っても、同じグループで使えます。`

説明の「3人以上でも使えます」の行は、1.0.1で、Androidの名前を出す書き方（B）にした（2026-12-03）。1.0.0で通った書き方（名前なし）は「• 3人以上でも使えます（5人まで）。スマホの機種が違っても、同じグループを使えます」。

### 過去の新機能（App Store）

App Store Connect の、版のページの「このバージョンの新機能」（4,000文字まで）。**その版で変わったことだけを書く。料金・広告のことは書かない**（広告・Premiumを入れる予定があるため）。プラットフォーム名は、機種の組み合わせに関わる変更が無い版では出てこないだけで、禁じていない（説明文・プロモーション用テキスト・1枚目のスクリーンショットは、Androidの名前入りで通って公開されている。上の冒頭の方針のとおり、利用者の指示なしに、名前なしへ戻さない）。Play のリリースノートは、[google-play-listing.md](google-play-listing.md)。

- **1.0.0**: `初回リリース。`
- **1.0.1**: `招待URLを貼り付けて、グループに参加できるようになりました。グループの作成画面の「招待を受け取った方はこちら」から使えます。`
- **1.0.2**（2026-12-04に、審査へ提出）: 次のブロックの2行。「相手のアプリが古い版のときは、相手の画面では名前の頭文字のまま表示されます。」の一文は、足さない（短い版で確定。利用者の決定。古い版〔1.0.0・1.0.1〕が `avatarText` を読まないための見え方なので、問い合わせが来たら、この説明で答える）。

```
アイコンに出す文字を、名前とは別に決められるようになりました。
「設定」→「グループの設定」の「アイコンの文字」で、好きな1文字（絵文字も使えます）を選べます。空にすると、これまでどおり名前の頭文字になります。
```

- **1.0.3**（2026-12-15に、iOSは審査へ提出した〔利用者。入れた文は、上の案かを確かめていない〕。**審査を通って公開された**〔2026-12-15 19:26のメール〕）: 次のブロックの2行。ホームの支出の一覧の、絞り込みと並べ替え（WBS 7.16）。Worker・APIは変えていないので、古い版のアプリとの食い違いは無い（注意書きは要らない）。

```
ホームの支出の一覧を、費目や支払った人で絞り込めるようになりました。
「支出」の右のボタンから、日付や金額の順に並べ替えることもできます。
```

- **1.0.4**（2026-12-17に、TestFlightへアップロード〔build 7〕。**同日、審査へ提出した**〔利用者。入れた文は、案かを確かめていない。TestFlightでの確認は、していない〕。**審査を通って「Ready for Distribution」になった**〔2026-12-17 16:00のApp Store Connectのメール〕）: 次のブロックの2行。月の途中の「この月を締める」ボタンを控えめにし、月のピッカー・グループの切り替えを中央のカードにした（WBS 8章）。Worker・APIは変えていないので、古い版のアプリとの食い違いは無い（注意書きは要らない）。プラットフォーム名・料金・広告のことは書いていない。

```
月の途中は、「この月を締める」ボタンを控えめな見た目にしました。
月を選ぶ画面とグループの切り替えは、画面の中央に出るようになりました。
```

- **1.0.5**（2026-12-17に、TestFlightへアップロード〔build 8〕。審査へ提出したのは利用者。**2026-12-18に公開された**）: 次のブロックの2行。ログインせずに、見本のデータで画面を見られる「テストモード」（WBS 7.1）。Worker・APIは変えていないので、古い版のアプリとの食い違いは無い（注意書きは要らない）。プラットフォーム名・料金・広告のことは書いていない。

```
ログインせずに、見本のデータで画面を見られる「テストモード」を追加しました。
ログイン画面の「ログインせずに画面を見てみる」から開けます。記録などは、ログインすると使えます。
```

- **1.0.6**（2026-12-22に、build 10を審査へ提出。**2026-12-23に公開された**）: 次のブロックの2行（日本語）と、英語の2行。多言語対応（英語）。プラットフォーム名・料金・広告のことは書いていない。

```
英語の画面に対応しました。端末の言語が英語のときは、英語で表示されます。
日本語の端末では、これまでどおり日本語で表示されます。
```

```
The app is now available in English. It appears in English when your device language is English.
On Japanese devices, it still appears in Japanese.
```

- **1.0.7**（2026-12-24に審査を通って公開された。中国語〔簡体字〕・ベトナム語・ベトナムドンが入る版）: 各言語の版のページに入れた文（日本語・英語・ベトナム語・中国語の順）。

```
中国語（簡体字）とベトナム語に対応しました。端末の言語が、そのどちらかのときは、その言語で表示されます。
通貨に、ベトナムドンを追加しました。
```

```
Added Simplified Chinese and Vietnamese. The app appears in either one when it is your device language.
Added Vietnamese dong (VND) as a currency.
```

```
Ứng dụng đã có tiếng Việt, hiển thị khi ngôn ngữ của thiết bị là tiếng Việt.
Đã thêm Đồng Việt Nam (VND) vào các loại tiền tệ có thể chọn.
```

```
现在支持简体中文。设备语言为简体中文时，App 会以简体中文显示。
新增越南盾（VND）作为可选货币。
```

- **1.0.8**（2026-12-29に審査へ提出し、2026-12-30までに公開された。マイナスの支出が入る版）: 各言語の版のページに入れた文（日本語・英語・ベトナム語・中国語の順）。

```
支出を、マイナスの金額で登録できるようになりました。
割引・払い戻し・収入があったときは、「マイナスにする」をオンにして登録してください。
```

```
You can now register an expense as a negative amount.
For a discount, refund or income, turn on "Make it negative" when you add it.
```

```
Giờ đây bạn có thể ghi khoản chi với số tiền âm.
Khi có giảm giá, hoàn tiền hoặc thu nhập, hãy bật "Đặt thành số âm" khi ghi.
```

```
现在可以用负数金额登记支出。
遇到折扣、退款或收入时，登记时打开“设为负数”即可。
```

- **1.0.9**（2026-12-30に審査へ提出し、2027-01-01までに公開された。マイナスの金額を電卓からそのまま打てる形に直した版）: 各言語の版のページに入れた文（日本語・英語・ベトナム語・中国語の順）。

```
マイナスの金額（割引・払い戻し・収入）は、電卓の「−」からそのまま打てるようになりました。
内容の入力中に、キーボードと電卓が重なる不具合を直しました。
```

```
To enter a negative amount (discount, refund or income), just press "−" first on the keypad.
Fixed the keyboard and keypad overlapping.
```

```
Để nhập số tiền âm, chỉ cần bấm "−" trước trên bàn phím số.
Đã sửa lỗi hai bàn phím hiện chồng lên nhau.
```

```
负数金额（折扣、退款、收入）现在可以先按“−”直接输入。
修复了键盘与金额键盘重叠显示的问题。
```

### 2.3.10の再挑戦（1.0.1・1.0.2）

**これは何か**: 「Androidの名前を出した掲載が、App Storeの審査に通るか」を試した（**2026-12-05に、3か所とも通った**）。1.0.0は、Androidの名前を入れたスクリーンショット・説明文・プロモーション用テキストが、ガイドライン 2.3.10（他のプラットフォームへの言及）で却下された（2026-11-28）。そこで、いったん名前を外した書き方（暫定）で公開し、そのあとで、**Androidの名前を出す書き方（B）で、改めて挑戦した**（利用者の決定。遅れてもよい）。対象は3か所: 1枚目のスクリーンショット（`compose.sh` の `headline[01-home]`）・説明の1行・プロモーション用テキスト。App Review のメモには、2.3.10 の例外の主張（上のメモの「Cross-platform groups」の段落）を足している。

**いまの状態（2026-12-05）**

- 詳しい説明（B）: **通って、公開済み**（1.0.1）。
- プロモーション用テキスト（B）: **通って、公開済み**（1.0.1。2026-12-04。利用者の報告）。
- 1枚目のスクリーンショット（B）: 1.0.1では、差し替わらなかった。**1.0.2で、差し替えて提出し、審査を通って公開された**（2026-12-05。App Store Connect の「Ready for Distribution」のメール）。**これで、3か所とも通った。** ストアのページでも、1枚目はBに替わっている（利用者の報告）。

**経緯（版ごと）**

| 版 | 3か所の書き方 | 結果 |
|---|---|---|
| 1.0.0（build 2。2026-11-27提出） | Androidの名前入り | 2026-11-28に却下（2.3.10 と 5.1.1(v)。WBS 6.5） |
| 1.0.0の再提出（2026-12-01） | プラットフォーム名なし（「機種が違っても」） | 通って、2026-12-03に公開 |
| 1.0.1（build 3。2026-12-03提出。メモは上の英文をそのまま） | B | 審査を通って公開（2026-12-04。利用者の報告）。**詳しい説明は、B（Androidの名前入り）で公開された。1枚目のスクリーンショットは、差し替わらず、前の版のままだった**（原因は未確認）。プロモーション用テキストも、B（Androidの名前入り）で公開された |
| 1.0.2（build 5。2026-12-04提出） | 1枚目のスクリーンショットのBを、差し替えて提出 | 審査を通って公開（2026-12-05。メールで確認。ストアの1枚目も、Bに替わった。利用者の報告）。**ファイル名を変えて上げ直した**（アップロードのときだけ `01-home.png` → `01a-home.png`。リポジトリの画像は、`01-home.png` のまま。1.0.1で差し替わらなかった原因は、メディアライブラリに同じファイル名の画像が残っていたせいかもしれない、という利用者の推測。未確認） |

**Bの書き方**（いまの方針。通って公開された）: 「iPhoneとAndroidの組み合わせでも使える。」。正面から、例外（他と連携する、具体的な機能）を主張する。

**もし、将来、掲載を変えて却下されたら**（3か所とも通ったので、いまは起きていない）: 予備の案は持たない。勝手に名前なしへ戻さず、却下の文面（どこ〔スクリーンショット・説明文・プロモーション用テキスト・新機能の文〕を指摘したか）をWBSの6.5に記録して、利用者に聞く。

**次にやること**

- 1.0.2は通った（2026-12-05）。Bは3か所とも通ったので、この節の挑戦は完了。ストアの1枚目も、Bに替わっている（利用者の報告）。
- スクリーンショットを差し替えるときは、**同じファイル名の画像が、メディアライブラリに残っていないか**を見て、名前を変えて上げる。あわせて、「メディアマネージャー」で「すべてのサイズを表示」を選んで、全サイズの画像が入って保存されているかを、提出の前に確かめる（6.3インチの枠だけを上げると、ほかのサイズの古い画像が残る恐れもある）。どちらも、1.0.1で差し替わらなかった原因の候補で、どれが本当かは分かっていない。

### 年齢指定（Age Rating）

**回答（2026-11-27。App Store Connect の質問に、実際に答えた内容）**: アプリ内コントロール（ペアレンタルコントロール・年齢確認）は、いいえ。機能は、無制限のウェブアクセス・ユーザ生成コンテンツ（定義は「ユーザが作成したコンテンツの**広範な配布**」で、このアプリの入力は同じグループの最大5人にだけ見える）・ソーシャルメディア・メッセージとチャット・位置情報の共有・広告、すべて「いいえ」。成人向けのテーマ・医療・性的内容・暴力・運や偶然に基づくアクティビティは、すべて「なし」。想定の結果は 4+。

**決めること（提出の画面の質問文を読んで）。** 想定:

- 暴力・性的な表現・不適切な言葉・薬物・ギャンブルなどは、すべて「なし」。広告は「いいえ」（広告を表示しない）。「制限のないWebアクセス」は「いいえ」（アプリの中にブラウザを持たない。ポリシーや規約は、外部のブラウザで開く）。
- **ユーザー生成コンテンツ・メッセージ**: 利用者が入力した文字（グループ名・表示名・費目名・支出の内容）は、同じグループのメンバー（最大5人。招待したい人だけ）に見える。公開されず、検索もなく、メンバー間のメッセージ機能も無い。質問文の定義（他の利用者に見える内容か）を読んで答える。「はい」になる場合は、ガイドライン 1.2（通報・ブロックなど）が関わるかを確かめる。通報・ブロックの機能は、作っていない。

### 輸出コンプライアンス

`app.json` の `ios.config.usesNonExemptEncryption: false`（通信は標準のHTTPSだけで、独自の暗号化は無い）。App Store Connect の質問にも、同じ答え（免除される暗号化のみ）で答える。

### App Review のメモの経緯

App Store Connect の「App Review に関する情報」の「メモ」（4,000文字まで）に、上の英文を入れる。**2026-11-29に、デモアカウントを渡す形に変えた**（1.0.0の最初の提出は、デモアカウントなしで出し、2026-11-28に、5.1.1(v)・2.3.10 で却下された。審査員が、「1人で使う簿記メモ」と受け取ったため、共有のグループを確認してもらう）。「サインインが必要です」を**オン**にして、**ユーザー名・パスワードの欄には、Aだけ**を入れる（欄が1つずつなので、Bは、メモに書く）。IDとパスワードは、**この欄とメモだけ**に入れる（リポジトリには書かない）。上のメモの `<B's ID>`・`<B's password>` は、`<` `>` ごと消して、Bの実際の値に置き換える。審査が済んだら、A・Bを、アプリの「アカウントを削除」で消す。**この内容で、2026-12-01 10:24 に再提出した**（審査待ち）。

**5.1.1(v)・2.3.10 への返信**（2026-11-29に送った。Appleの返事は、「必要な調整をして、再提出を」という定型文で、質問への答えは無かった。2026-12-01）の要点: 全機能が、共有のグループに依る（データはサーバー。他のメンバーが記録した支出を、アカウント無しでは見せられない）。単独・オフラインのモードは無い。サインインは、AppleまたはGoogleだけで、メール・名前の入力は求めない（サーバーは、識別子だけを保存）。2.3.10 は、例外に当たるかと、プラットフォーム名を出さない書き方（「機種が違っても」「メーカーが違っても」）の可否を聞いた。

**審査の通りやすさ（2026-12-01に書き直した）**: 1.0.0の最初の提出（2026-11-27。デモアカウントなし）は、2026-11-28に、**5.1.1(v)** と **2.3.10** で却下された。(1) 5.1.1(v)（アカウントベースでない機能に、登録・ログインを求めている）: 審査員は、iPad Airで、1人で使い、「簿記メモ」アプリと受け取った。このアプリは、共有の家計簿（データはサーバー。メンバーで共有）なので、**全機能がアカウントに依る**、と説明する。原文は、「重要なアカウントベースの機能がなければ、ログインなしで使えるようにする」。それでも通らなければ、ログインなしのお試し（[wbs.md](wbs.md) の7.1）を実装する。(2) 2.3.10（他のプラットフォームへの言及）: App Storeの掲載（スクリーンショット・説明文・プロモーション用テキストなど）に、Androidを出さない（下の「そのほか（App Store）」と [store-listing.md](store-listing.md) の4章）。**Appleに質問したが、定型の返事で、答えは無かった**（2026-12-01）。

### 添付ファイルの作り方

`assets/store-screenshots/review/two-person-settlement-ios.mp4`（36秒・約0.5MB。720×1640）を、「添付ファイル」に付ける。2人グループで、月を締めて、送金を精算済みにするまでの画面収録で、1人では精算の画面まで試せないこと（ガイドライン 2.1）への対策。**サンプルデータ（偽のサーバー）で撮ったので、動画の下に「Sample data (iOS Simulator)」と入れ、メモの英文にも、そう書いてある**（実データに見せかけない）。撮り直しは、スクショと同じ仕組み（4章）で、`xcrun simctl io <UDID> recordVideo --codec h264 <出力>.mp4` で録画し、操作は `idb`（`ui tap`）で行う。画面が静止していると、録画に新しいコマが書かれないので、最後に軽くスクロールして、最終状態を収める。ffmpegには文字を描く機能（drawtext）が無いので、注記は、ImageMagickで画像にして重ねる。

### 審査用アカウント

**状態: 作った（2026-11-28。Playの審査用に。iOSにも、2026-11-29から渡している。上の「4. App Reviewに関する情報」のメモ）**。次の方針で作った（以下は、作ったときの方針）。**Play は、「アプリのアクセス権」が提出の前の申告なので、Androidの提出の前に作る**（求められてからでは遅い）。Googleアカウントの新規作成には、電話番号の確認（スマホでQRを読み取り、SMSで確認コード）が要る。電話番号は、作成後に、アカウントから外せるか試す（残ると、審査員が別の場所からログインしたとき、確認コードがあなたのスマホに届き、審査員が入れない）。1つの電話番号で作れるアカウント数には、上限がある。

- **作る**: Googleアカウントを2つ（A・B）作る（数分。メールアドレスはGmailでよい）。**2段階認証は付けない**。電話番号の確認を、審査員の端末で求められないようにする（求められると、審査員がログインできない。Googleが、見慣れない端末からのログインを、確認なしで通すとは限らないので、**提出の前に、別の端末で、実際にログインして確かめる**）。
- **データを入れる**: Aでログインして、グループ（名前「ふたりの生活費」）を作り、Bを招待して参加させる。支出を数件入れる（架空の内容。実在の人名・実際の支出は入れない）。精算を試せるよう、前の月を締めて、送金を未処理のまま残す手もある（審査員が精算まで押すと状態が変わるので、**提出のたびに、元の状態へ作り直す**）。
- **ID・パスワードの置き場**: App Store Connect の「サインイン情報」と、Play Console の「アプリのアクセス権」の入力欄だけ。リポジトリ（docs を含む。公開される）にも、privateのリポジトリにも書かない。
- **提出前に必須**: Googleの同意画面が「本番環境（In production）」であること（[wbs.md](wbs.md) の6.6）。「テスト」のままだと、テストユーザー以外はGoogleでログインできず、審査員が入れない。
- **削除**: 審査が済んだら、2つのアカウントを、アプリの中の「アカウントを削除」で消す（グループごと消える）。

### App プライバシー（App Privacy）

**決めること（提出の画面の説明文を読んで）。** 次の4項目を申告する案。トラッキングはしない。他は「収集しない」。

| データの種類 | 収集 | ユーザーに紐付け | トラッキング | 目的 |
|---|---|---|---|---|
| ユーザーID | する | する | しない | アプリの機能 |
| 名前（グループ内の表示名） | する | する | しない | アプリの機能 |
| その他の金融情報（支出・精算の金額） | する | する | しない | アプリの機能 |
| その他のユーザーコンテンツ（グループ名・費目名・支出の内容） | する | する | しない | アプリの機能 |

- **ユーザーID**: サーバーが保存する、AppleまたはGoogleが付ける識別子（`sub`）。
- **名前**: 表示名は、本名でなくてよいが、本名を入れる人もいる。ニックネームが「名前」に当たるかは、説明文で確かめる。当たらないと決めたときは、「その他のユーザーコンテンツ」に含める（どの種類にも入らない状態は作らない）。
- **その他の金融情報**: 支出の金額と、精算・繰越の金額は、「負債」に近い。当たらないと決めた根拠が弱いので、申告する案にしている。
- AppleやGoogleのアカウントの名前・メールアドレスは、サーバーが保存しない（トークンの中を通るだけ。ポリシーのとおり）ので、収集に数えない。Appleの定義で「収集」にならないことを、説明文で確かめる。
- 位置情報・連絡先・写真・購入履歴・診断データ・広告ID・端末の識別子は、取得しない。

**決めること（SDKのプライバシーマニフェスト）**: Googleのサインイン（`modules/warikan-google-signin`。Singfolioと同じ部品）のiOS用 SDK（GoogleSignIn・AppAuth など）は、自分のマニフェストで、名前・メールアドレス・電話番号・おおまかな位置情報・ユーザーID・デバイスID・利用状況などの収集を宣言している（Singfolioが `ios/Pods/` で読んだとき。Singfolioの `docs/singfolio-store-listing.md` の6章に記録がある）。この表で足りるか、次の案から決める。**(A) に決めた**（2026-11-27。下の「決定」）。

- (A) 上の4項目だけにする（Googleが利用者と直接やり取りする範囲は、Googleの扱い、と読む）
- (B) SDKのマニフェストの種別も申告する（サードパーティのコードが収集するデータも対象、というAppleの説明に沿う。ラベルは大きくなる）
- (C) iOSのGoogleサインインを外し、iOSはAppleだけにする（ガイドライン 4.8は、Sign in with Appleを出していれば満たす。Androidは両方のまま）

**Appleの説明文（App Store Connect の「データ収集」の最初の質問。2026-11-27に確認）**: 「アプリに追加されたすべてのサードパーティ製コードの責任をあなたが負う。サードパーティパートナー（分析ツール、広告ネットワーク、**サードパーティSDK**など）がアプリからデータを収集する場合は、あなたがその旨を回答に示す必要がある」。「収集」は、「送信されたリクエストを即時に処理するために必要な期間よりも長い期間、あなた、またはサードパーティパートナーがデータにアクセスできるように、デバイスからデータを送信すること」。したがって、**(A) は根拠が弱い**（GoogleSignIn SDKは、マニフェストで、次の収集を宣言している）。

このアプリの `ios/Pods/GoogleSignIn` のマニフェスト（2026-11-27に読んだ。すべて、ユーザーに紐付く・トラッキングしない）:

| データの種類 | 目的 |
|---|---|
| 名前、メールアドレス、電話番号、おおよその位置情報 | アプリの機能 |
| ユーザーID | アプリの機能、分析 |
| デバイスID、その他の使用状況データ | 分析 |
| その他のデータ | アプリの機能、分析 |

AppAuth・GTMAppAuth・GTMSessionFetcher・GoogleUtilities のマニフェストは、収集するデータの宣言なし（トラッキングなし）。

**(B) を選ぶ場合の選択**（自前の4項目と、SDKの分の合計）: 連絡先情報 > 名前・メールアドレス・電話番号 / 位置情報 > おおよその位置情報 / ユーザコンテンツ > その他のユーザコンテンツ / 金融情報 > その他の金融情報 / 識別子 > ユーザID・デバイスID / 使用状況データ > その他の使用状況データ / その他のデータ > その他のデータタイプ。すべて、ユーザに紐付け「はい」、トラッキング「いいえ」。目的は、自前の4項目が「アプリの機能」、SDKの分は、上の表のとおり（分析を含む）。**ラベルは大きくなる**（利用者には、「位置情報」「電話番号」まで出る。実際には、このアプリは使わない。SDKの宣言をそのまま写すため）。ラベルは、新しい版を出さずに直せる。

**決定（2026-11-27）: (A)。自前の4項目だけを申告する**（ユーザーID、名前〔グループ内の表示名〕、その他の金融情報、その他のユーザーコンテンツ。どれも、目的は「アプリの機能」、ユーザーに紐付け「はい」、トラッキング「いいえ」）。GoogleSignIn SDKのマニフェストの宣言（名前・メールアドレス・電話番号・おおよその位置情報など）は、写さない。理由:

1. **Appleの「収集」に当たらないものまで載る。** 「収集」は、端末の外へ送り、その場の処理に必要な時間より長く、あなたかパートナーが参照できる状態にすること。SDKのマニフェストは、そのSDKを使うすべてのアプリを覆えるよう、Googleが広めに宣言したもの、と読む（確かめてはいない）。このアプリが電話番号・位置情報を使う経路は無い。サインインの画面（Googleのサービス）での、利用者とGoogleのやり取りは、Googleの扱いの範囲、と読む。
2. **プライバシーポリシー・審査メモと食い違う。** ポリシーには「アカウントの名前・メールアドレスは、アプリでは使わず、保存しない」とあり、審査メモにも同じことを書いた。ラベルでメール・電話番号の収集を出すと、かえって不整合になる。
3. **ラベルの見た目。** 家計のアプリで、パートナーにも入ってもらう。「位置情報」「電話番号」が並ぶと、入ってもらう前に引かれる。
4. **後から直せる。** ラベルは、新しい版を出さずに直せる（上と同じ。私の理解で、現行の画面で確かめる）。(A)で出して、指摘されたら足すほうが、(B)で出して減らすより筋がよい。

**リスク（正直なところ）**: 「Googleが自分のサービスとして扱う範囲は、アプリの収集ではない」という読みは、Appleが明文で保証しているものではない。Appleの説明文は、サードパーティSDKが収集する場合は回答に示すよう求めている。マニフェストの「分析」の分（デバイスID・使用状況）が、SDKから実際にGoogleへ送られているかは、確かめていない（確かめるなら、Simulatorでサインインする間の通信を見る）。**Appleから指摘されたら、(B)の選択（下）へ足す。**

参考: ほかのアプリで、Googleサインインを入れた版を出した前例は、まだ無い（Singfolioは、部品は入っているが、アカウント機能を閉じていて、同じ判断が保留のまま）。App プライバシーの回答は、App Store Connect で、新しい版を出さずに直せる（私の理解。現行の画面で確かめる）ので、最初の提出では、判断がつく案で出して、あとから直せる。

このアプリで `ios/Pods/` の `PrivacyInfo.xcprivacy` を読み直して、決める（Singfolioで読んだのは2026-11-18の版。版が変わっていないか見る）。

### そのほか（App Store）

- **Sign in with Apple（4.8）**: サードパーティのログイン（Google）を出すので、Appleのサインインも同等に出している（iOSは `AppleAuthenticationButton`、AndroidはWeb経由）。
- **アカウントの削除（5.1.1(v)）**: 設定の「アカウントを削除」から、アプリの中で始められる（再認証つき）。
- **プライバシーポリシーへのリンク（5.1.1(i)）**: ストアの掲載情報と、アプリの中（設定の「このアプリについて」、ログイン画面）の両方にある。
- **App Store Connect の Sign in with Apple・Associated Domains の設定**: App IDの Capability が、EASのビルドで付くかは、**未確認**（[release.md](release.md) の手順4）。
