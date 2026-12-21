// 脱退を選ぶ・取り消すに失敗したとき、成功したあとの案内の、画面に出す文言。失敗の種類は `AuthError.code` と、断られたときの理由
// （`GroupRejectedError.reason`）で区別する（`message` は英語のログ用で、画面には出さない）。`unauthorized`・`not-signed-in` は、
// 層がセッションを捨てて、画面がログイン画面へ戻す（`ui/AuthStateProvider.tsx`）ので、ここの文言は、ほとんど見えない。
// 読み込みの失敗は、ホームと同じ文言（`loadHomeErrorMessage`）。
import { AuthError } from '../repositories/authError.ts';
import { sentences, t } from '../i18n/index.ts';
import { GroupRejectedError, type LeaveRequested } from '../repositories/groupRepository.ts';

export type LeaveAction = 'request' | 'cancel';

function codeOf(error: unknown): string {
  return error instanceof AuthError ? error.code : 'unexpected';
}

/**
 * サーバーが断ったあと、画面の内容を読み直すか。**断られたら、競合（`conflict`）も含めて、いつも読み直す**。脱退の状態（すでに選んでいる・
 * すでに確定した・選んでいない・もう無い）が、読んだときから変わったときだけでなく、競合も、他のメンバーが書き込んだ（メンバーの
 * 状態が変わったかもしれない）合図で、確認の警告（`leaveDeletesGroup`。最後の1人か）が古くなりうる。読み直さないと、古い警告の
 * まま、押し直すことになる。`delete_not_acknowledged` も、読み直して、警告つきの確認を出し直す。
 */
export function shouldReloadAfterLeave(error: unknown): boolean {
  return error instanceof GroupRejectedError;
}

/**
 * 断られた理由が、グループ（自分の所属）が無いことか（404 `not_found`: グループが消えた・自分が脱退済みになった、など）。このとき、
 * 画面は、所属グループの一覧も読み直す（`reloadGroups`）。いまの画面から先へは、進めない。
 */
export function leaveLostGroup(error: unknown): boolean {
  return error instanceof GroupRejectedError && error.reason === 'not_found';
}

/**
 * 送ったあと、サーバーで済んだか分からない失敗か（サーバーが断った場合は、済んでいない）。通信が切れた・応答が読めない、のあとは、
 * 脱退を選べているかもしれないので、画面は読み直す。
 */
export function leaveResultUnknown(error: unknown): boolean {
  return !(error instanceof GroupRejectedError);
}

/** 脱退を選べなかった・取り消せなかったときの、画面の文言。 */
export function leaveErrorMessage(error: unknown, action: LeaveAction): string {
  const failed = action === 'request' ? t('leave.failed.request') : t('leave.failed.cancel');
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
  }
  if (error instanceof GroupRejectedError) {
    switch (error.reason) {
      case 'leave_already_requested':
        return sentences(failed, t('leave.error.alreadyRequested'));
      case 'leave_confirmed':
        return sentences(failed, t('leave.error.confirmed'));
      case 'not_leaving':
        return sentences(failed, t('leave.error.notLeaving'));
      case 'delete_not_acknowledged':
        // 確認を出したあとで、他のメンバーが脱退済みになった、など。脱退が確定すると、グループのデータがすべて削除されることに
        // なったので、何も消さずに断られた。読み直すと、警告つきの確認になる
        return sentences(failed, t('leave.error.deleteNotAcknowledged'));
      case 'not_found':
        return sentences(failed, t('leave.error.notFound'));
      case 'conflict':
        return sentences(failed, t('error.conflict'));
      default:
        return sentences(failed, t('error.updateApp'));
    }
  }
  if (codeOf(error) === 'invalid-response') {
    // 応答が読めない（JSONでない200、たとえば宿のWi-Fiの認証画面）。サーバーでは、済んでいないかもしれない
    return sentences(failed, t('leave.error.invalidResponse'));
  }
  return sentences(failed, t('error.tryAgainLater'));
}

/** 脱退を選んだ結果。`requested` は、確定するまで取り消せる状態。 */
export type LeaveOutcome = 'requested' | 'confirmed' | 'group-deleted';

export function leaveOutcome(result: LeaveRequested): LeaveOutcome {
  if (result.groupDeleted) return 'group-deleted';
  return result.confirmed ? 'confirmed' : 'requested';
}

export interface LeaveDone {
  title: string;
  message: string;
}

/**
 * 脱退がその場で確定した（`confirmed`）・グループが消えた（`group-deleted`）ときに出す案内。確定するまで取り消せる状態
 * （`requested`）は、画面の表示が変わる（「脱退予定」と「脱退を取り消す」）ので、案内を出さない（`null`）。
 */
export function leaveDone(outcome: LeaveOutcome): LeaveDone | null {
  switch (outcome) {
    case 'requested':
      return null;
    case 'confirmed':
      return {
        title: t('leave.done.confirmedTitle'),
        message: t('leave.done.confirmedMessage'),
      };
    case 'group-deleted':
      return {
        title: t('leave.done.groupDeletedTitle'),
        message: t('leave.done.groupDeletedMessage'),
      };
  }
}
