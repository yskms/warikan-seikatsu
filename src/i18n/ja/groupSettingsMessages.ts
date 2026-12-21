// グループの設定の保存の失敗・案内の文言（`src/services/groupSettingsMessage.ts`）。
export const groupSettingsMessages = {
  'groupSettings.failed.groupAndMeNotSent': 'グループ名・通貨を保存できませんでした。自分の設定も、まだ保存していません。',
  'groupSettings.failed.group': 'グループ名・通貨を保存できませんでした。',
  'groupSettings.failed.meAfterGroup': 'グループ名・通貨は保存しました。自分の設定を保存できませんでした。',
  'groupSettings.failed.me': '自分の設定を保存できませんでした。',
  'groupSettings.error.avatarText': 'アイコンの文字を直して、もう一度お試しください。',
  'groupSettings.error.forbidden': '脱退が確定した人は、グループ名と通貨を変えられません。',
  'groupSettings.error.currencyLocked':
    '支出・固定費・上限額つきの負担・締めた月のどれかがあるあいだは、通貨を変えられません。',
  'groupSettings.error.notFound': 'このグループを開けませんでした。グループの状態が変わったかもしれません。',
  'groupSettings.error.invalidResponse':
    'サーバーの応答を読み取れませんでした。Wi-Fiの認証画面など、通信環境が原因のこともあります。もう一度お試しください。',
  'groupSettings.discard.partlySaved': 'さきほど保存したグループ名・通貨は、元に戻りません。いま入力している変更は、保存されません。',
  'groupSettings.discard.default': '入力した内容は保存されません。',
} as const;
