// 失敗の文言のうち、画面をまたいで同じものと、文の部品（`sentences()` で、見出しの文につなぐ）。
export const errors = {
  'error.network': '通信できませんでした。電波のよいところで、もう一度お試しください。',
  'error.serverBusy': 'サーバーが混み合っています。しばらくしてから、もう一度お試しください。',
  'error.signInUnconfirmed': 'ログインを確認できませんでした。もう一度ログインしてください。',
  'error.storageRead': 'この端末に保存したログイン情報を読み取れませんでした。端末のロックを解除して、もう一度お試しください。',
  'error.tryAgain': 'もう一度お試しください。',
  'error.tryAgainLater': '時間をおいて、もう一度お試しください。',
  'error.updateApp': 'アプリを最新の版に更新して、お試しください。',
  'error.networkHint': 'Wi-Fiの認証画面など、通信環境が原因のこともあります。',
  'error.conflict': '他の操作と重なりました。もう一度お試しください。',
  'error.groupChanged': 'グループの状態が変わったかもしれません。',
} as const;
