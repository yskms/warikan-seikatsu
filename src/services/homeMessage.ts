// ホームのデータを読めなかったときの文言。失敗の種類は `AuthError.code` で区別する（`message` は英語のログ用で、画面には
// 出さない）。`unauthorized`・`not-signed-in` は、層がセッションを捨てて、画面がログイン画面へ戻す
// （`ui/AuthStateProvider.tsx`）ので、ここの文言は、ほとんど見えない。
import { AuthError } from '../repositories/authError.ts';
import { t } from '../i18n/index.ts';

function codeOf(error: unknown): string {
  return error instanceof AuthError ? error.code : 'unexpected';
}

export function loadHomeErrorMessage(error: unknown): string {
  switch (codeOf(error)) {
    case 'network':
      return t('error.network');
    case 'unavailable':
      return t('error.serverBusy');
    case 'unauthorized':
    case 'not-signed-in':
      return t('error.signInUnconfirmed');
    case 'storage-failed':
      return t('error.storageRead');
    case 'invalid-request':
      // サーバーが受け付けなかった（400・403・404・409）。やり直しても直らない（グループを抜けた、月の範囲が変わった、
      // アプリとサーバーの食い違い）ので、時間をおく案内は、誤解のもと。
      return t('home.loadError.invalidRequest');
    case 'invalid-response':
      // 応答が読めない。サーバーとアプリの食い違いのほかに、JSONでない200（宿のWi-Fiの認証画面など）もこれに当たる。
      return t('home.loadError.invalidResponse');
    default:
      return t('home.loadError.generic');
  }
}
