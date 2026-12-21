// 固定費の操作の失敗・案内の文言（`src/services/recurringMessage.ts`）。
export const recurringMessages = {
  'recurring.createdButNotUpdated': '固定費は登録されましたが、直した内容を反映できていません。',
  'recurring.verb.remove': '削除',
  'recurring.verb.pause': '止める操作',
  'recurring.verb.resume': '再開',
  'recurring.verb.save': '保存',
  'recurring.verb.pauseRetry': '操作',
  'recurring.error.conflictClose': '他のメンバーが更新しました。画面を閉じて、固定費の一覧で状態を確認してください。',
  'recurring.error.conflict': '他のメンバーが更新しました。もう一度{verb}してください。',
  'recurring.error.memberUnnamed': '使えないメンバー',
  'recurring.error.memberNamed': '{name}さん',
  'recurring.error.memberAsPayerAndSplit':
    '{who}は、支払う人にも負担の対象にもできません。支払う人と負担の分け方を変えてください。',
  'recurring.error.memberAsPayer': '{who}は、支払う人にできません。支払う人を選び直してください。',
  'recurring.error.memberUnnamedInSplit': '負担の対象に、使えないメンバーが含まれています。負担の分け方を変えてください。',
  'recurring.error.memberNamedInSplit': '{name}さんは負担の対象にできません。負担の分け方を変えてください。',
  'recurring.error.categoryNotAvailable':
    'このカテゴリは、使わない設定になっています。別のカテゴリを選ぶか、カテゴリを「また使う」に戻してください。',
  'recurring.error.currencyMismatch': 'グループの通貨が変わりました。シートを閉じて、開き直してください。',
  'recurring.error.tooMany':
    '登録できる固定費の数の上限に達しました。使わない固定費を削除してから、もう一度お試しください（まだ一度も支出を作っていない固定費は、削除できます）。',
  'recurring.error.inUse': '支出をすでに作った固定費は、削除できません。「止める」か、終了する月を決めてください。',
  'recurring.error.notFoundRemove': 'この固定費は、すでに削除されています。シートを閉じて、一覧で確認してください。',
  'recurring.error.notFound':
    'この固定費は、すでに削除されたか、見られない状態です。シートを閉じて、一覧で確認してください。',
  'recurring.error.forbidden': 'このグループでは、固定費を登録・変更できません。',
  'recurring.error.invalidRequest': '{verb}できませんでした。アプリを最新の版に更新して、お試しください。',
  'recurring.error.network': '通信できませんでした。入力内容はそのままです。電波のよいところで、もう一度お試しください。',
  'recurring.error.serverBusy': 'サーバーが混み合っています。入力内容はそのままです。しばらくしてから、もう一度お試しください。',
  'recurring.error.invalidResponse':
    '結果を確認できませんでした。Wi-Fiの認証画面など、通信環境が原因のこともあります。もう一度{verb}しても、二重にはなりません。',
  'recurring.error.generic': '{verb}できませんでした。時間をおいて、もう一度お試しください。',
  'recurring.skipped.title': '今月の分は作られません',
  'recurring.skipped.body': '必要なら、支出を直接登録してください。',
} as const;
