// ログイン（`accountService.signIn`）の失敗を、画面に出す文言にする。失敗の種類は `AuthError.code` で区別する
// （`message` は英語のログ用）。トークン・応答の内容は、`AuthError` にも文言にも載らない。
import type { AuthProvider } from '../domain/types.ts';
import { AuthError } from '../repositories/authError.ts';
import { t } from '../i18n/index.ts';

const PROVIDER_NAMES: Record<AuthProvider, string> = { apple: 'Apple', google: 'Google' };

export function providerName(provider: AuthProvider): string {
  return PROVIDER_NAMES[provider];
}

/**
 * 画面に出す文言。出さないとき（利用者が取りやめた）と、失敗ではないとき（すでにサインイン済み）は `null`。
 * `already-signed-in` は、画面がログイン済みとして扱い直す（呼び出し側が、`isAlreadySignedIn` で見分ける）。
 */
export function signInErrorMessage(error: unknown, provider: AuthProvider): string | null {
  const code = error instanceof AuthError ? error.code : 'unexpected';
  const name = PROVIDER_NAMES[provider];
  switch (code) {
    case 'cancelled':
    case 'already-signed-in':
      return null;
    case 'network':
      return t('error.network');
    case 'unavailable':
      return t('error.serverBusy');
    case 'timeout':
      return t('signIn.error.timeout');
    case 'unauthorized':
      return t('signIn.error.unauthorized');
    case 'provider-failed':
      return t('signIn.error.providerFailed', { provider: name });
    case 'provider-unavailable':
      return t('signIn.error.providerUnavailable', { provider: name });
    case 'storage-failed':
      // ログインは利用者の操作で始まる（端末のロックは解除されている）ので、ロックの案内は出さない。
      return t('signIn.error.storageFailed');
    default:
      return t('signIn.error.generic');
  }
}

/** すでにサインインしている（別の経路で、先にログインが済んでいた）。画面は、ログイン済みとして扱い直す。 */
export function isAlreadySignedIn(error: unknown): boolean {
  return error instanceof AuthError && error.code === 'already-signed-in';
}
