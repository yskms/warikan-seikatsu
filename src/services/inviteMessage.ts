// 招待の発行・取り消しに失敗したときの、画面に出す文言。失敗の種類は `AuthError.code` と、断られたときの理由
// （`InviteRejectedError.reason`）で区別する（`message` は英語のログ用で、画面には出さない）。`unauthorized`・`not-signed-in` は、
// 層がセッションを捨てて、画面がログイン画面へ戻す（`ui/AuthStateProvider.tsx`）ので、ここの文言は、ほとんど見えない。
// 読み込みの失敗は、ホームと同じ文言（`loadHomeErrorMessage`）。
import { AuthError } from '../repositories/authError.ts';
import { sentences, t } from '../i18n/index.ts';
import { InviteRejectedError } from '../repositories/inviteRepository.ts';

export type InviteAction = 'issue' | 'revoke';

/**
 * 共有シートを開けなかったとき。招待は、発行の時点でできている（共有に失敗しても取り消されない）ので、一覧の「共有」からやり直せる
 * ことを伝える。
 */
export function shareFailedMessage(): string {
  return t('invite.shareFailed');
}

function codeOf(error: unknown): string {
  return error instanceof AuthError ? error.code : 'unexpected';
}

/**
 * サーバーが断ったあとに、画面の内容を読み直すか。招待できるかの状態や、招待の一覧が、読んだときから変わったとき
 * （満員になった・脱退が確定した・すでに使われた・もう無い）は、読み直す。**未使用の招待が上限（`too_many_invites`）のときも
 * 読み直す**: 別の端末で発行した招待は、読み直すまで一覧に出ないので、「不要な招待を取り消して」と案内しても、取り消すものが画面に
 * 無いことがある。競合（`conflict`）は、読み直しても画面の状態は変わらない。**取り消しの失敗のあとは、もう無いなど一覧が古いことが
 * 多いので、断られたら読み直す**（競合を除く）。
 */
export function shouldReloadAfter(error: unknown, action: InviteAction): boolean {
  if (!(error instanceof InviteRejectedError)) return false;
  if (action === 'revoke') return error.reason !== 'conflict';
  return (
    error.reason === 'group_full' ||
    error.reason === 'forbidden' ||
    error.reason === 'not_found' ||
    error.reason === 'too_many_invites'
  );
}

/**
 * 送ったあと、サーバーで済んだか分からない失敗か（サーバーが断った場合は、済んでいない）。発行でこれに当たったときは、招待が
 * できているかもしれない（トークンはもう分からない）ので、画面は一覧を読み直す。
 */
export function resultUnknown(error: unknown): boolean {
  return !(error instanceof InviteRejectedError);
}

function commonMessage(error: unknown, failed: string): string | null {
  switch (codeOf(error)) {
    case 'network':
      return sentences(failed, t('error.network'));
    case 'unavailable':
      return sentences(failed, t('error.serverBusy'));
    case 'unauthorized':
    case 'not-signed-in':
      return t('error.signInUnconfirmed');
    case 'storage-failed':
      return t('error.storageRead');
    default:
      return null;
  }
}

/** 招待を発行できなかったとき。 */
export function issueInviteErrorMessage(error: unknown): string {
  const failed = t('invite.issue.failed');
  const common = commonMessage(error, failed);
  if (common !== null) return common;
  if (error instanceof InviteRejectedError) {
    switch (error.reason) {
      case 'group_full':
        return sentences(failed, t('invite.issue.groupFull'));
      case 'too_many_invites':
        return sentences(failed, t('invite.issue.tooMany'));
      case 'forbidden':
        return sentences(failed, t('invite.issue.forbidden'));
      case 'not_found':
        return sentences(failed, t('invite.issue.notFound'));
      case 'conflict':
        return sentences(failed, t('error.conflict'));
      default:
        return sentences(failed, t('error.updateApp'));
    }
  }
  if (codeOf(error) === 'invalid-response') {
    // 発行の応答から、招待のIDとトークンを読めなかった。サーバーでは、招待ができているかもしれない（JSONでない200、
    // たとえば宿のWi-Fiの認証画面なら、できていない）。トークンは、この応答でしか分からない
    return sentences(failed, t('invite.issue.invalidResponse'));
  }
  return sentences(failed, t('error.tryAgainLater'));
}

/** 招待を取り消せなかったとき。 */
export function revokeInviteErrorMessage(error: unknown): string {
  const failed = t('invite.revoke.failed');
  const common = commonMessage(error, failed);
  if (common !== null) return common;
  if (error instanceof InviteRejectedError) {
    switch (error.reason) {
      case 'invite_already_used':
        return sentences(failed, t('invite.revoke.alreadyUsed'));
      case 'not_found':
        // サーバーが404にするのは、自分がもうメンバーでない・グループが無い・自分が発行した招待でない、のいずれか。取り消し済みと
        // 期限切れは、404ではなく成功にする（`worker/src/invites.ts`）ので、その理由は書かない
        return sentences(failed, t('invite.revoke.notFound'));
      case 'conflict':
        return sentences(failed, t('error.conflict'));
      default:
        return sentences(failed, t('error.updateApp'));
    }
  }
  return sentences(failed, t('error.tryAgainLater'));
}
