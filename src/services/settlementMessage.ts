// 月締め・精算完了・繰越に失敗したときの、画面に出す文言。失敗の種類は `AuthError.code` と、断られたときの理由
// （`SettlementRejectedError.reason`）で区別する（`message` は英語のログ用で、画面には出さない）。`unauthorized`・
// `not-signed-in` は、層がセッションを捨てて、画面がログイン画面へ戻す（`ui/AuthStateProvider.tsx`）ので、ここの文言は、
// ほとんど見えない。
//
// どの操作も、結果が分からない失敗（通信が切れた、応答が読めない）のあとで同じ操作をやり直しても、二重にはならない
// （済んでいれば 409 `month_closed`・`transfer_not_pending` で断られるだけ）。そのため、文言は「ホームで確認」と「もう一度」を案内する。
import { AuthError } from '../repositories/authError.ts';
import { sentences, t } from '../i18n/index.ts';
import { SettlementRejectedError } from '../repositories/settlementRepository.ts';
import { formatMonthShort } from './dateFormat.ts';

export type SettlementAction = 'close' | 'settle' | 'carry';

/** 最後の1人の脱退で、締めずにグループごと消したとき（`CloseResult` の `group-deleted`）の案内。 */
export function groupDeletedMessage(): string {
  return t('settlement.groupDeleted');
}

/**
 * 締めが断られたあと、確認の内容を読み直そうとして、読み直しも失敗したとき（読み込みの失敗の表示）の文言。断られた理由
 * （「先に10月分の精算を済ませてください」など、次にやることが分かる情報）を捨てず、読み込みの失敗の文言と並べる。
 */
export function withReloadFailure(rejectionMessage: string, loadMessage: string): string {
  return `${rejectionMessage}\n\n${loadMessage}`;
}

function codeOf(error: unknown): string {
  return error instanceof AuthError ? error.code : 'unexpected';
}

/**
 * サーバーが断ったあとは、画面の内容が古い（他のメンバーが先に締めた・処理した、など）ので、読み直す。通信の失敗などは、
 * 読み直しても同じ失敗になりうる（読み直しの失敗が、操作の失敗の文言を隠さないよう、読み直さない）。
 */
export function shouldReloadAfter(error: unknown): boolean {
  return error instanceof SettlementRejectedError;
}

function previousMonthLabel(month: string | null): string {
  return month === null ? t('settlement.previousMonth') : formatMonthShort(month);
}

function failedMessage(action: SettlementAction): string {
  switch (action) {
    case 'close':
      return t('settlement.failed.close');
    case 'settle':
      return t('settlement.failed.settle');
    case 'carry':
      return t('settlement.failed.carry');
  }
}

/** 結果が分からないとき、何で確かめるか（操作ごと） */
function confirmInHome(action: SettlementAction): string {
  return action === 'close' ? t('settlement.confirmInHome.close') : t('settlement.confirmInHome.other');
}

export function settlementErrorMessage(error: unknown, action: SettlementAction): string {
  if (error instanceof SettlementRejectedError) {
    switch (error.reason) {
      case 'conflict':
        // 読み直して1回やり直す、ということはしない（確認した内容が変わりうるため。docs/backend-design.md 9章）。
        // 原因は、他のメンバーの操作とは限らない（脱退月が飛ばされた月の締めは、先に脱退を確定させて409にする。
        // 最後の1人なら、グループごと消える）ので、誰かが操作したとは言わない。読み直せたか（締めのシートは読み直す。精算・
        // 繰越は、ホームが読み直すが、失敗しても投げない）も、この文言では言わない。
        return action === 'close' ? t('settlement.error.conflictClose') : t('settlement.error.conflictOther');
      case 'delete_not_acknowledged':
        // 確認を出したあとで、他のメンバーが脱退済みになった、など。締めると、グループのデータがすべて消えることになったので、
        // 何も消さずに断られた。読み直すと、警告が出る
        return t('settlement.error.deleteNotAcknowledged');
      case 'month_closed':
        return t('settlement.error.monthClosed');
      case 'month_skipped':
        return t('settlement.error.monthSkipped');
      case 'month_not_started':
        return t('settlement.error.monthNotStarted');
      case 'previous_month_not_closed':
        return t('settlement.error.previousNotClosed', { month: previousMonthLabel(error.month) });
      case 'previous_month_unsettled':
        return t('settlement.error.previousUnsettled', { month: previousMonthLabel(error.month) });
      case 'transfer_not_pending':
        if (error.transferStatus === 'settled') return t('settlement.error.transferSettled');
        if (error.transferStatus === 'carried') return t('settlement.error.transferCarried');
        return t('settlement.error.transferHandled');
      case 'transfer_not_carryable':
        return t('settlement.error.notCarryable');
      case 'not_found':
        return action === 'close' ? t('settlement.error.notFoundClose') : t('settlement.error.notFoundOther');
      case 'forbidden':
        return t('settlement.error.forbidden');
      default:
        // 400 など。リクエストはアプリが組み立てるので、残るのは、アプリとサーバーの食い違い
        return sentences(failedMessage(action), t('error.updateApp'));
    }
  }
  switch (codeOf(error)) {
    case 'network':
      return sentences(t('error.network'), confirmInHome(action));
    case 'unavailable':
      return sentences(t('error.serverBusy'), confirmInHome(action));
    case 'unauthorized':
    case 'not-signed-in':
      return t('error.signInUnconfirmed');
    case 'storage-failed':
      return t('error.storageRead');
    case 'invalid-request':
      return sentences(failedMessage(action), t('error.updateApp'));
    case 'invalid-response':
      // 応答が読めない。サーバーでは済んでいるかもしれない。同じ操作をやり直しても、二重にはならない
      return t('settlement.error.invalidResponse', { confirm: confirmInHome(action) });
    default:
      return sentences(failedMessage(action), t('error.tryAgainLater'));
  }
}
