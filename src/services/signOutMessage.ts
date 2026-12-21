// ログアウト（`accountService.signOut`）の失敗を、画面に出す文言にする。失敗するのは、端末の値を消せなかったとき
// （`storage-failed`。やり直せる）だけ。サーバー側の失効まで確認できなかったことは、失敗にしない（`SignOutResult`）。
import { AuthError } from '../repositories/authError.ts';
import { t } from '../i18n/index.ts';

export function signOutErrorMessage(error: unknown): string {
  return error instanceof AuthError && error.code === 'storage-failed'
    ? t('signOut.error.storageFailed')
    : t('signOut.error.generic');
}
