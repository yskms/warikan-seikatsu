// 画面に出す内容を組み立てる関数（`src/services/memberView.ts`・`leaveView.ts`・`closeView.ts`・`recurringView.ts`）の文言。
export const views = {
  // メンバーの状態・招待の欄・招待の期限
  'member.status.leaveEffective': '{month}で脱退が確定',
  'member.status.leaveRequested': '{month}で脱退予定（{month}を締めるか、{confirmDay}に確定）',
  'member.status.confirmDayNext': '翌月1日',
  'member.status.confirmDay': '{month}1日',
  'member.status.leaving': '脱退が確定（精算が残っています）',
  'member.status.left': '脱退済み',
  'member.invite.full': '1つのグループは{max}人までです。',
  'member.invite.unavailable': 'いまは、招待できません。',
  'member.expiry.expired': '期限切れ',
  'member.expiry.soon': 'まもなく期限切れ',
  'member.expiry.days': 'あと{days}日',
  'member.expiry.daysHours': 'あと{days}日{hours}時間',
  'member.expiry.hours': 'あと{hours}時間',
  'member.expiry.minutes': 'あと{minutes}分',

  // 脱退の欄
  'leave.button.leave': 'このグループから脱退する',
  'leave.button.leaveAndDelete': 'グループを削除して脱退',
  'leave.button.cancel': '脱退を取り消す',
  'leave.payerNote.names': '{names}ほか{rest}件',
  'leave.payerNote.head':
    '{names}の固定費は、支払う人を選び直す必要があります。脱退が確定すると、選び直していない固定費は自動登録が止まります。',
  'leave.payerNote.beforeConfirm': '確定する前に、設定の「固定費」から選び直してください。',
  'leave.payerNote.requestExtra':
    '今月をすでに締めている場合は、脱退を選ぶとすぐ確定するので、脱退する前に選び直してください。',
  'leave.lastMemberWarning':
    'あなたが、このグループの最後のメンバーです。脱退が確定すると、このグループのデータはすべて削除され、元に戻せません。',
  'leave.cancelNote': '取り消すと、このグループに残ります。',
  'leave.confirmTiming': '確定は、今月を締めたとき、または来月1日です。',
  'leave.deleteConfirm.title': 'グループを削除して脱退しますか？',
  'leave.deleteConfirm.timing':
    '確定は、今月を締めたとき、または来月1日です。今月をすでに締めている場合は、すぐに削除されます。',
  'leave.untilConfirmed': '確定するまでは、脱退を取り消せます。',
  'leave.requestNote':
    '脱退を選ぶと、今月を締めたとき、または来月1日に、脱退が確定します。確定するまでは、取り消せます。',
  'leave.requestConfirm.title': 'このグループから脱退しますか？',
  'leave.requestConfirm.line1': '今月で脱退します。今月を締めるか、来月1日に確定します。確定するまでは、取り消せます。',
  'leave.requestConfirm.line2': '今月をすでに締めている場合は、すぐに確定します。',
  'leave.requestConfirm.confirm': '脱退する',

  // 月締めの確認
  'close.title': '{month}を締める',
  'close.notice': '締めた後は、この月の支出を追加・変更・削除できません。',
  'close.label': '締める',
  'close.deleteWarning':
    'あなたが、このグループの最後のメンバーです。この月を締めると、脱退が確定し、月は締めずに、このグループのデータがすべて削除されます。元に戻せません。',
  'close.alreadyClosed': 'この月は、すでに締められています。ホームで、結果を確認してください。',
  'close.deleteConfirm.message': 'このグループの支出・精算の記録はすべて削除され、元に戻せません。',
  'close.midMonth': 'まだ月の途中です。この月の残りの支出は、{month}分として登録します。',
  'close.leaveNoteMe': 'あなたの脱退は、この月を締めると確定します。',
  'close.leaveNoteOther': '{name}さんの脱退は、この月を締めると確定します。',

  // 固定費の一覧・お知らせ
  'recurring.view.unknownCategory': '不明なカテゴリ',
  'recurring.view.day': '毎月{day}日',
  'recurring.view.dayNote': 'その日がない月は、月末日に登録します。',
  'recurring.view.paused.manual': '止めています',
  'recurring.view.paused.payerLeft': '支払う人が脱退しました。支払う人を選び直してください',
  'recurring.view.paused.memberChanged': 'メンバーが変わったため、負担の見直しが必要です',
  'recurring.view.paused.other': '止まっています',
  'recurring.view.categoryArchived': '自動登録されていません（カテゴリが「使わない」設定です）',
  'recurring.view.categoryArchivedHelp':
    'カテゴリを「また使う」に戻すか、別のカテゴリに選び直してください。今月の分が見送られていた場合は、そのあとすぐに登録されます。手で入力した分があれば、あとで片方を削除してください。',
  'recurring.view.ended': '{month}で終了しました',
  'recurring.view.payer': '支払う人 {name}',
  'recurring.view.customSplit': 'この固定費だけ負担を変えています',
  'recurring.view.split.category': 'カテゴリの割合で分けます',
  'recurring.view.split.equal': '{names}で均等に分けます',
  'recurring.view.split.single': '{name}が全額負担します',
  'recurring.view.action.payerLeft': '支払う人を選び直してください',
  'recurring.view.action.memberChanged': '負担の分け方を見直してください',
  'recurring.view.action.other': '内容を確認してください',
  'recurring.view.notice.pausedOne': '{title}の固定費が止まっています。{action}',
  'recurring.view.notice.pausedMany': '固定費が{count}件止まっています。{action}',
  'recurring.view.notice.payerLeavingOne': '{title}の固定費は、支払う人が脱退予定です。支払う人を選び直してください',
  'recurring.view.notice.payerLeavingMany': '固定費{count}件の支払う人が脱退予定です。支払う人を選び直してください',
} as const;
