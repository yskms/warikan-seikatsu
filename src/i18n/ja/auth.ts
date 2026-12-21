// ログイン・ログアウト・アカウント削除の文言。
export const auth = {
  'signIn.error.timeout': 'ログインが時間内に終わりませんでした。もう一度お試しください。',
  'signIn.error.unauthorized': 'ログインを確認できませんでした。もう一度お試しください。',
  'signIn.error.providerFailed':
    '{provider}でログインできませんでした。端末で{provider}のアカウントにサインインしているかを確認して、もう一度お試しください。',
  'signIn.error.providerUnavailable': 'この端末では、{provider}でのログインをまだ使えません。',
  'signIn.error.storageFailed':
    'ログインの情報を、この端末に保存できませんでした。もう一度お試しください。続くときは、端末を再起動してみてください。',
  'signIn.error.generic': 'ログインできませんでした。時間をおいて、もう一度お試しください。',
  'signOut.error.storageFailed':
    'ログアウトの情報を、この端末から消せませんでした。もう一度お試しください。続くときは、端末を再起動してみてください。',
  'signOut.error.generic': 'ログアウトできませんでした。もう一度お試しください。',
  'deleteAccount.error.network':
    '通信できませんでした。アカウントは削除されていません。電波のよいところで、もう一度お試しください。',
  'deleteAccount.error.serverBusy':
    'サーバーが混み合っています。アカウントは削除されていません。しばらくしてから、もう一度お試しください。',
  'deleteAccount.error.unconfirmed':
    'サーバーと通信できず、アカウントが削除されたかどうか分かりません。もう一度お試しください。ログイン画面に戻ったときは、すでに削除されている可能性があります。',
  'deleteAccount.error.sessionExpiredMaybeDeleted':
    'ログインが切れました。アカウントはすでに削除されている可能性があります。残っているときは、ログインし直して、もう一度削除してください。',
  'deleteAccount.error.sessionExpired': 'ログインが切れました。アカウントは削除されていません。ログインし直してください。',
  'deleteAccount.error.reauthFailed':
    '本人確認ができなかったため、アカウントは削除されていません。もう一度お試しください。',
  'deleteAccount.error.accountMismatch':
    'ログイン中のアカウントと違うため、アカウントは削除されていません。同じアカウントで、もう一度お試しください。',
  'deleteAccount.error.providerUnavailable':
    'この端末では、ログインに使った方法での本人確認を使えません。アカウントは削除されていません。',
  'deleteAccount.error.storageFailed':
    'ログインの情報を、この端末から読み取れませんでした。アカウントは削除されていません。もう一度お試しください。続くときは、端末を再起動してみてください。',
  'deleteAccount.error.generic': 'アカウントの削除を完了できませんでした。時間をおいて、もう一度お試しください。',
  'deleteAccount.done.deleted': 'アカウントを削除しました。',
  'deleteAccount.done.sessionRemains':
    'この端末には、ログインの情報が残っています。「ログアウト」を押して、完了してください。',
  'deleteAccount.done.appleNotRevoked':
    'Appleでサインインの連携も解除するには、端末の設定で Apple Account の「Appleでサインイン」を開き、このアプリの使用を停止してください。',
} as const;
