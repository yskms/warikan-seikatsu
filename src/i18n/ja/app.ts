// アプリの入口の画面（ログイン・グループ作成・下のナビ）の文言。
export const app = {
  'login.invited': 'ふたりで使うには、\nデータ保護のためログインが必要です',
  'login.title': 'わりかん生活',
  'login.tagline': 'ふたりの生活費を、決めた割合で月ごとに精算',
  'login.unreadable': 'この端末に保存したログイン情報を読み取れませんでした。ログインし直してください。',
  'login.apple': 'Appleでサインイン',
  'login.google': 'Googleでログイン',

  'createGroup.title': 'グループを作る',
  'createGroup.lead': '生活費を一緒に記録するグループです。相手は、あとから招待できます。',
  'createGroup.joinLink': '招待を受け取った方はこちら',
  'createGroup.joinLinkHint': '招待URLを貼り付ける画面を開きます',
  'createGroup.name': 'グループ名',
  'createGroup.displayName': '自分の表示名',
  'createGroup.displayNamePlaceholder': 'このグループの中での名前',
  'createGroup.currency': '通貨',
  'createGroup.currencyHint': '支出を登録したあとは、通貨を変えられません。',
  'createGroup.signOutHint': '確認のあとで、ログアウトします',
  'createGroup.signOut': '別のアカウントでログインし直す',
  'createGroup.submit': '作成',
  'createGroup.timezoneError': 'この端末のタイムゾーンを取得できませんでした。端末の日付と時刻の設定を確認してください。',

  'tabs.home': 'ホーム',
  'tabs.add': '支出を登録',
  'tabs.settings': '設定',
} as const;
