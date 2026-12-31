// 設定・このアプリについて・キーパッドの並び・招待で参加する画面の文言。
export const settings = {
  'settings.title': '設定',
  'settings.group.heading': 'このグループ',
  'settings.row.categories': 'カテゴリと負担割合',
  'settings.row.recurring': '固定費',
  'settings.row.members': 'メンバーと招待',
  'settings.row.groupSettings': 'グループの設定',
  'settings.app.heading': 'アプリの設定（この端末だけ）',
  'settings.row.language': '言語（Language）',
  'settings.row.keypad': 'キーパッドの並び',
  'settings.account.heading': 'アカウント',
  'settings.row.deleteAccount': 'アカウントを削除',
  'settings.row.about': 'このアプリについて',

  'about.openFailed': 'ページを開けませんでした。ブラウザが使えるか確かめて、もう一度お試しください。',
  'about.openHint': 'ブラウザで開きます',
  'about.licenses': 'ライセンス',
  'about.version': 'バージョン',

  'languageScreen.lead':
    'アプリの画面の言語を選びます。この端末だけの設定で、ほかのメンバーの画面は変わりません。カテゴリ名など、登録済みの内容は翻訳されません。',
  'languageScreen.auto': '自動',
  'languageScreen.autoDescription': '端末の言語に合わせます（いまは{language}）',

  'keypadScreen.lead': '金額を入力するキーパッドの、数字の並びを選びます。この端末だけの設定で、グループやほかのメンバーには関係しません。',

  'licenses.intro': 'このアプリは、次のオープンソースソフトウェアを使っています。押すと、ライセンスの全文を表示します。',
  'licenses.googleHeading': 'Googleのライブラリ',
  'licenses.googleIntro':
    '次のGoogleのライブラリは、オープンソースではなく、Android Software Development Kit License のもとで提供されています。押すと、含まれるものを表示し、規約を読めます。',
  'licenses.hint.collapseText': '全文を閉じます',
  'licenses.hint.expandText': '全文を表示します',
  'licenses.hint.collapseDetail': '詳細を閉じます',
  'licenses.hint.expandDetail': '含まれるものと規約を表示します',
  'licenses.includes': '含むもの:\n{items}',
  'licenses.readTerms': '規約を読む',

  'deleteAccount.bullet': '・',
  'deleteAccount.point1': '参加しているすべてのグループから、すぐに脱退します（月の終わりを待ちません）。',
  'deleteAccount.point2':
    '表示名は「削除されたユーザー」になります。支出の内容（自由に入力した文章を含む）や精算の記録は、残るメンバーのために、グループに残り、削除されません。',
  'deleteAccount.point3': '自分だけが残っているグループは、グループごと削除されます。',
  'deleteAccount.point4':
    '精算が済んでいない送金があるときは、削除すると、その送金は次の月への繰越を選べなくなります。金額と送金の向きは残るので、残るメンバーが確認して、精算済みにします。',
  'deleteAccount.point5': '元に戻せません。',
  'deleteAccount.lead': '削除すると、次のようになります。',
  'deleteAccount.confirmTitle': 'アカウントを削除しますか？',
  'deleteAccount.confirmMessage': '元に戻せません。次に、ログインに使ったAppleまたはGoogleの画面で、本人確認をします。',
  'deleteAccount.confirmAction': '削除する',
  'deleteAccount.working': '本人確認と削除を行っています。終わるまで、この画面のままお待ちください。',

  'join.title': 'グループへの招待',
  'join.titleUnavailable': 'この招待は使えません',
  'join.checking': '招待を確認中',
  'join.group': 'グループ',
  'join.invitedBy': '招待した人',
  'join.submit': '参加する',

  'joinByUrl.title': '招待URLで参加',
  'joinByUrl.lead': '招待してくれた人から届いたURLを貼り付けてください。メッセージごと貼り付けても読み取れます。グループを作る必要はありません。',
  'joinByUrl.label': '招待URL',
  'joinByUrl.submit': '参加の確認へ',
} as const;
