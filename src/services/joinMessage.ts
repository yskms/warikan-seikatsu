// 招待を開いて参加する側（参加確認の画面。docs/screens.md 2章）の、失敗の分類と画面に出す文言。失敗の種類は `AuthError.code` と、
// 断られたときの理由（`InviteRejectedError.reason`）で区別する（`message` は英語のログ用で、画面には出さない）。
// `unauthorized`・`not-signed-in` は、層がセッションを捨てて、画面がログイン画面へ戻す（`ui/AuthStateProvider.tsx`）ので、
// ここの文言は、ほとんど見えない。
//
// 参加（POST）は、結果が分からない失敗のあとに**送り直してよい**: すでに参加していれば、サーバーは使用済みの招待でも
// 409 `already_member`（`groupId` つき）を返す。これを成功として扱い、そのグループを開く（`already-member`）。そのため、
// 結果が分からない失敗の文言は、「参加できている場合があります。もう一度押してください」と案内する。
import { AuthError } from '../repositories/authError.ts';
import { sentences, t } from '../i18n/index.ts';
import { InviteRejectedError } from '../repositories/inviteRepository.ts';
import { findInviteToken } from './inviteLink.ts';

/** 貼り付けが空のとき */
export function inviteInputEmptyMessage(): string {
  return t('join.input.empty');
}

/** 貼り付けた文字の中に、招待URLが無いとき */
export function inviteInputNotFoundMessage(): string {
  return t('join.input.notFound');
}

/**
 * 貼り付けの画面（`/join-by-url`。`ui/join/JoinByUrlScreen.tsx`）で、利用者が貼り付けた文字から、招待のトークンを取り出す
 * （docs/screens.md 2章の「グループ作成」の、「招待を受け取った人の入口」）。
 * 取り出せたら、参加の確認へ渡す（`pendingInvite.set`）。**ここでは、招待が使えるかは調べない**（それは参加確認が、招待の内容を読むときに
 * 決める。使えない招待は、そこで「使えません」と案内する）。招待の文面ごと貼られても読める（`findInviteToken`）。
 */
export function readInviteInput(text: string): { ok: true; token: string } | { ok: false; message: string } {
  if (text.trim().length === 0) return { ok: false, message: inviteInputEmptyMessage() };
  const token = findInviteToken(text);
  return token === null ? { ok: false, message: inviteInputNotFoundMessage() } : { ok: true, token };
}

export function inviteUnavailableMessage(): string {
  return t('join.unavailable');
}

/**
 * 満員の案内。人数の上限（5人）は、サーバーが決める値（`worker/src/limits.ts`）で、**表示にだけ**書く。満員かどうかは、招待内容の
 * 確認の `groupFull` と、参加の409 `group_full` で決める（アプリで人数を数えない）。
 */
export function groupFullMessage(): string {
  return t('join.groupFull');
}

function codeOf(error: unknown): string {
  return error instanceof AuthError ? error.code : 'unexpected';
}

/** 使えない招待か（404。知らないトークン・期限切れ・使用済み・取り消し済み・発行者が抜けた、を区別しない）。 */
function isUnavailable(error: unknown): boolean {
  return error instanceof InviteRejectedError && error.status === 404;
}

/** 招待内容の確認（`preview`）の失敗。`unavailable` はやり直しても同じ。`retry` は、時間をおけば通りうる。 */
export type PreviewFailure = { kind: 'unavailable' } | { kind: 'retry'; message: string };

export function classifyPreviewFailure(error: unknown): PreviewFailure {
  if (isUnavailable(error)) return { kind: 'unavailable' };
  const failed = t('join.preview.failed');
  switch (codeOf(error)) {
    case 'network':
      return { kind: 'retry', message: sentences(failed, t('error.network')) };
    case 'unavailable':
      return { kind: 'retry', message: sentences(failed, t('error.serverBusy')) };
    case 'unauthorized':
    case 'not-signed-in':
      return { kind: 'retry', message: t('error.signInUnconfirmed') };
    case 'storage-failed':
      return {
        kind: 'retry',
        message: t('error.storageRead'),
      };
    case 'invalid-response':
      // サーバーとアプリの食い違いのほかに、JSONでない200（宿のWi-Fiの認証画面など）もこれに当たる（`apiClient.ts`）
      return {
        kind: 'retry',
        message: sentences(failed, t('join.preview.invalidResponse')),
      };
    case 'invalid-request':
      // サーバーが断った（404以外）。やり直しても直らない、アプリとサーバーの食い違い
      return { kind: 'retry', message: sentences(failed, t('error.updateApp')) };
    default:
      return { kind: 'retry', message: sentences(failed, t('error.tryAgainLater')) };
  }
}

/**
 * 参加（`join`）の失敗。
 * - `unavailable`: 使えない招待（確認のあとに、期限切れ・使われた・取り消された）。やり直しても同じ。
 * - `full`: 満員（確認のあとに、ほかの招待で埋まった）。
 * - `already-member`: すでに参加している（結果が分からない失敗のあとの送り直しなど）。成功として、`groupId` のグループを開く
 *   （サーバーが返さなかった・読めなかったときは `null`）。
 * - `failed`: 参加できなかった、または、参加できたか分からない。`message` を出して、もう一度押してもらう。
 */
export type JoinFailure =
  | { kind: 'unavailable' }
  | { kind: 'full' }
  | { kind: 'already-member'; groupId: string | null }
  | { kind: 'failed'; message: string };

// 参加の失敗のあとの案内は、「参加できている場合があります」と「もう一度押してください」を伝える（済んでいれば、押し直すと
// 先へ進める: `already-member`）。

export function classifyJoinFailure(error: unknown): JoinFailure {
  if (isUnavailable(error)) return { kind: 'unavailable' };
  if (error instanceof InviteRejectedError) {
    switch (error.reason) {
      case 'group_full':
        return { kind: 'full' };
      case 'already_member':
        return { kind: 'already-member', groupId: error.groupId };
      case 'conflict':
        // 同時に参加しようとした人と重なった。サーバーでは、片方だけが参加する
        return { kind: 'failed', message: t('join.failed.conflict') };
      default:
        // 400・403 など。入力は画面で検査済みなので、残るのは、アプリとサーバーの食い違い。やり直しても直らない
        return { kind: 'failed', message: t('join.rejected.invalidRequest') };
    }
  }
  switch (codeOf(error)) {
    case 'network':
      return { kind: 'failed', message: t('join.failed.network') };
    case 'unavailable':
      return { kind: 'failed', message: t('join.failed.serverBusy') };
    case 'unauthorized':
    case 'not-signed-in':
      return { kind: 'failed', message: t('error.signInUnconfirmed') };
    case 'storage-failed':
      return {
        kind: 'failed',
        message: t('error.storageRead'),
      };
    case 'invalid-response':
      // 参加の応答から `groupId` を読めなかった。サーバーでは、参加が済んでいるかもしれない（JSONでない200、たとえば
      // 宿のWi-Fiの認証画面なら、済んでいない）。送り直せば、済んでいれば `already-member` になる
      return {
        kind: 'failed',
        message: t('join.failed.invalidResponse'),
      };
    default:
      return { kind: 'failed', message: t('join.failed.generic') };
  }
}
