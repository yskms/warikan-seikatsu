// 失敗・完了の文言（`src/services/*Message.ts`）のうち、機能ごとの固有のもの。画面をまたぐ共通の部分は `errors.ts`。
export const messages = {
  // ホームの読み込み
  'home.loadError.invalidRequest':
    'データを読み込めませんでした。グループの状態が変わったかもしれません。アプリを開き直しても直らないときは、最新の版に更新して、お試しください。',
  'home.loadError.invalidResponse':
    'データを読み込めませんでした。Wi-Fiの認証画面など、通信環境が原因のこともあります。直らないときは、アプリを最新の版に更新して、お試しください。',
  'home.loadError.generic': 'データを読み込めませんでした。時間をおいて、もう一度お試しください。',

  // グループの読み込み・作成
  'group.loadError.invalidRequest': 'グループを読み込めませんでした。アプリを最新の版に更新して、お試しください。',
  'group.loadError.invalidResponse':
    'グループを読み込めませんでした。Wi-Fiの認証画面など、通信環境が原因のこともあります。直らないときは、アプリを最新の版に更新して、お試しください。',
  'group.loadError.generic': 'グループを読み込めませんでした。時間をおいて、もう一度お試しください。',
  'group.createError.invalidRequest':
    'グループを作れませんでした。端末の日付と時刻の設定を確認し、アプリを最新の版に更新して、お試しください。',
  'group.createError.invalidResponse':
    'サーバーの応答を読み取れませんでした。Wi-Fiの認証画面など、通信環境が原因のこともあります。グループは作られている場合があるので、アプリを開き直して、確認してください。',
  'group.createError.generic': 'グループを作れませんでした。時間をおいて、もう一度お試しください。',

  // 招待URLの貼り付け・参加
  'join.input.empty': '招待URLを貼り付けてください。',
  'join.input.notFound':
    '招待URLが見つかりません。招待してくれた人から届いたURLを、そのまま貼り付けてください。うまくいかないときは、URLの部分だけを貼り付けてください。',
  'join.unavailable': 'この招待URLは使えません。招待した人に、新しいURLを送ってもらってください。',
  'join.groupFull': 'このグループは満員です（5人まで）。',
  'join.preview.failed': '招待の内容を確認できませんでした。',
  'join.preview.invalidResponse':
    'Wi-Fiの認証画面など、通信環境が原因のこともあります。直らないときは、アプリを最新の版に更新して、お試しください。',
  'join.rejected.invalidRequest': '参加できませんでした。アプリを最新の版に更新して、お試しください。',
  'join.failed.conflict': '他の操作と重なりました。もう一度「参加する」を押してください。',
  'join.failed.network': '通信できませんでした。参加できている場合があります。電波のよいところで、もう一度「参加する」を押してください。',
  'join.failed.serverBusy':
    'サーバーが混み合っています。参加できている場合があります。しばらくしてから、もう一度「参加する」を押してください。',
  'join.failed.invalidResponse':
    'サーバーの応答を読み取れませんでした。参加できている場合があります。もう一度「参加する」を押してください。Wi-Fiの認証画面など、通信環境が原因のこともあります。',
  'join.failed.generic': '参加できませんでした。参加できている場合があります。時間をおいて、もう一度「参加する」を押してください。',

  // 招待の発行・取り消し
  'invite.shareFailed':
    '共有を開けませんでした。招待は作られているので、下の一覧の「共有」から、もう一度お試しください。',
  'invite.issue.failed': '招待を作れませんでした。',
  'invite.issue.groupFull': 'このグループは満員です。',
  'invite.issue.tooMany': '使っていない招待が多すぎます。不要な招待を取り消してから、もう一度お試しください。',
  'invite.issue.forbidden': '脱退が確定しているため、このグループには招待できません。',
  'invite.issue.notFound': 'このグループを開けませんでした。グループの状態が変わったかもしれません。',
  'invite.issue.invalidResponse':
    'サーバーの応答を読み取れませんでした。Wi-Fiの認証画面など、通信環境が原因のこともあります。もう一度お試しください。',
  'invite.revoke.failed': '招待を取り消せませんでした。',
  'invite.revoke.alreadyUsed': 'この招待は、すでに使われています。',
  'invite.revoke.notFound': 'この招待を開けませんでした。グループの状態が変わったかもしれません。',

  // 脱退
  'leave.failed.request': '脱退を選べませんでした。',
  'leave.failed.cancel': '脱退を取り消せませんでした。',
  'leave.error.alreadyRequested': 'すでに脱退を選んでいます。',
  'leave.error.confirmed': 'すでに脱退が確定しています。',
  'leave.error.notLeaving': '脱退は選んでいません。',
  'leave.error.deleteNotAcknowledged':
    '状況が変わり、脱退が確定すると、グループのデータがすべて削除されることになりました。確認し直してください。',
  'leave.error.notFound': 'このグループを開けませんでした。グループの状態が変わったかもしれません。',
  'leave.error.invalidResponse':
    'サーバーの応答を読み取れませんでした。Wi-Fiの認証画面など、通信環境が原因のこともあります。もう一度お試しください。',
  'leave.done.confirmedTitle': '脱退しました',
  'leave.done.confirmedMessage': '脱退が確定しました。精算が残っているときは、そのあいだ、このグループの記録を見られます。',
  'leave.done.groupDeletedTitle': 'グループを削除しました',
  'leave.done.groupDeletedMessage':
    '最後のメンバーが脱退したため、グループのデータをすべて削除しました。元に戻すことはできません。',

  // 月締め・精算・繰越
  'settlement.groupDeleted': '最後の1人が脱退したため、グループのデータをすべて削除しました。元に戻すことはできません。',
  'settlement.previousMonth': '前の月',
  'settlement.failed.close': '締められませんでした。',
  'settlement.failed.settle': '精算済みにできませんでした。',
  'settlement.failed.carry': '繰り越せませんでした。',
  'settlement.confirmInHome.close': '締められたかは、ホームで確認してください。',
  'settlement.confirmInHome.other': '処理されたかは、ホームで確認してください。',
  'settlement.error.conflictClose': '内容が変わりました。確認してから、もう一度締めてください。',
  'settlement.error.conflictOther': '内容が変わりました。画面を確認して、もう一度お試しください。',
  'settlement.error.deleteNotAcknowledged':
    '状況が変わりました。この月を締めると、グループのデータがすべて削除されることになったため、確認し直してください。',
  'settlement.error.monthClosed': 'この月は、すでに締められています。',
  'settlement.error.monthSkipped': 'この月は、締めずに次の月へ進んだため、締められません。',
  'settlement.error.monthNotStarted': 'この月は、まだ始まっていません。',
  'settlement.error.previousNotClosed': '先に{month}を締めてください。',
  'settlement.error.previousUnsettled': '先に{month}分の精算を済ませてください。',
  'settlement.error.transferSettled': 'この送金は、すでに精算済みです。',
  'settlement.error.transferCarried': 'この送金は、すでに繰り越されています。',
  'settlement.error.transferHandled': 'この送金は、すでに処理されています。',
  'settlement.error.notCarryable':
    'この送金は、脱退するメンバーや削除されたユーザーが関わるため、繰り越せません。精算済みにしてください。',
  'settlement.error.notFoundClose':
    'このグループを確認できませんでした。メンバーでなくなったか、グループが削除された可能性があります。',
  'settlement.error.notFoundOther': 'この送金を確認できませんでした。グループの状態が変わったかもしれません。',
  'settlement.error.forbidden': 'この月は、あなたが締められる月ではありません。',
  'settlement.error.invalidResponse':
    '結果を確認できませんでした。Wi-Fiの認証画面など、通信環境が原因のこともあります。{confirm}もう一度操作しても、二重にはなりません。',

  // 支出の保存・削除
  'expense.verb.save': '保存',
  'expense.verb.remove': '削除',
  'expense.error.conflict': '他のメンバーが更新しました。もう一度{verb}してください。',
  'expense.error.monthClosed': 'この月は締められたため、変更できません。シートを閉じて、ホームで確認してください。',
  'expense.error.monthNotRegisterable': 'この月には登録できなくなりました。登録する月を選び直してください。',
  'expense.error.memberUnnamed': 'この月の支出に使えないメンバー',
  'expense.error.memberNamed': '{name}さん',
  'expense.error.memberAsPayerAndSplit':
    '{who}は、この月の支払った人にも負担の対象にもできません。支払った人と負担の分け方を変えてください。',
  'expense.error.memberAsPayer': '{who}は、この月の支払った人にできません。支払った人を選び直してください。',
  'expense.error.memberUnnamedInSplit': 'この月の支出に使えないメンバーが含まれています。負担の分け方を変えてください。',
  'expense.error.memberNamedInSplit': '{name}さんは負担の対象にできません。負担の分け方を変えてください。',
  'expense.error.categoryNotAvailable': 'この費目は使えなくなりました。別の費目を選んでください。',
  'expense.error.currencyMismatch': 'グループの通貨が変わりました。シートを閉じて、開き直してください。',
  'expense.error.notFoundRemove': 'この支出は、すでに削除されています。シートを閉じて、ホームで確認してください。',
  'expense.error.notFound': 'この支出は、すでに削除されたか、見られない状態です。シートを閉じて、ホームで確認してください。',
  'expense.error.forbidden': 'このグループでは、支出を登録・変更できません。',
  'expense.error.invalidRequest': '{verb}できませんでした。アプリを最新の版に更新して、お試しください。',
  'expense.error.network': '通信できませんでした。入力内容はそのままです。電波のよいところで、もう一度お試しください。',
  'expense.error.serverBusy': 'サーバーが混み合っています。入力内容はそのままです。しばらくしてから、もう一度お試しください。',
  'expense.error.invalidResponse':
    '結果を確認できませんでした。Wi-Fiの認証画面など、通信環境が原因のこともあります。もう一度{verb}しても、二重にはなりません。',
  'expense.error.generic': '{verb}できませんでした。時間をおいて、もう一度お試しください。',
} as const;
