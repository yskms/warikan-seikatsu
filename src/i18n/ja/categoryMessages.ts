// カテゴリと負担割合の操作の失敗・案内の文言（`src/services/categoryMessage.ts`）。
export const categoryMessages = {
  'category.failed.save-share': '割合を保存できませんでした。',
  'category.failed.acknowledge-reset': 'お知らせを閉じられませんでした。',
  'category.failed.reset-equal': '負担割合を均等にできませんでした。',
  'category.failed.create': 'カテゴリを追加できませんでした。',
  'category.failed.create-update': 'カテゴリは追加できましたが、入力した内容を反映できませんでした。',
  'category.failed.update': 'カテゴリを変更できませんでした。',
  'category.failed.reorder': '並べ替えを保存できませんでした。',
  'category.unsaved.created':
    'カテゴリは、すでに追加されています。入力した変更は保存されず、名前などは追加したときの内容のままです。',
  'category.unsaved.profileSaved': '先に保存した名前・アイコン・色は、そのまま残ります。ほかの入力した変更は保存されません。',
  'category.unsaved.default': '入力した変更は保存されません。',
  'category.error.conflictReloaded': '他の操作と重なりました。画面を読み直しました。確認して、もう一度お試しください。',
  'category.error.monthClosed': 'この月は、すでに締められています。締めた月の割合は変えられません。',
  'category.error.monthNotEditableRange': 'この月の割合は変えられません。{from}から{to}までの間で選んでください。',
  'category.error.monthNotEditable': 'この月の割合は変えられません。',
  'category.error.membersChanged':
    'メンバーが変わったため、保存できませんでした。画面を読み直しました。確認して、もう一度保存してください。',
  'category.error.categoriesChanged':
    'カテゴリが変わったため、並べ替えを保存できませんでした。画面を読み直しました。もう一度並べ替えてください。',
  'category.error.tooMany': 'カテゴリは30個までです（使わなくしたカテゴリも数えます）。',
  'category.error.currencyMismatch': 'グループの通貨が変わっています。画面を開き直してください。',
  'category.error.forbidden': '脱退が確定しているため、変更できません。',
  'category.error.notFound':
    'グループまたはカテゴリを確認できませんでした。メンバーでなくなったか、グループが削除された可能性があります。',
  'category.error.invalidResponse':
    '結果を確認できませんでした。Wi-Fiの認証画面など、通信環境が原因のこともあります。もう一度操作しても、二重にはなりません。',
} as const;
