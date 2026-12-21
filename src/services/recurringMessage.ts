// 固定費の保存・止める・再開・削除に失敗したときの、画面に出す文言と、成功のあとの案内。失敗の種類は `AuthError.code` と、
// 断られたときの理由（`RecurringRejectedError.reason`）で区別する（`message` は英語のログ用で、画面には出さない）。入力内容は、
// どの失敗でも消さない（呼び出し側）。`unauthorized`・`not-signed-in` は、層がセッションを捨てて、画面がログイン画面へ戻す
// （`ui/AuthStateProvider.tsx`）ので、ここの文言は、ほとんど見えない。
import type { RecurringSaved, UpdateRecurringRequest } from '../domain/recurring.ts';
import { AuthError } from '../repositories/authError.ts';
import { sentences, t } from '../i18n/index.ts';
import { RecurringRejectedError } from '../repositories/recurringRepository.ts';

/**
 * `create-update` は、登録が済んだあとの、入力の反映（`recurringCreate.ts`）。固定費はもうできているので、文の頭で、それを伝える
 * （伝えないと、登録できなかったと思ってシートを閉じる）。
 */
export type RecurringWriteAction = 'create' | 'create-update' | 'update' | 'pause' | 'resume' | 'remove';

function codeOf(error: unknown): string {
  return error instanceof AuthError ? error.code : 'unexpected';
}

/** 保存しようとした入力のうち、`member_not_available` の原因を見分けるもの（支払う人か、負担の対象か）。 */
export interface RecurringSaveContext {
  payerMemberId?: string | null;
  /** 負担の指定（この固定費だけ負担を変える）に入れているメンバー。カテゴリの割合なら空 */
  splitMemberIds?: readonly string[];
}

/**
 * 失敗の文言。`memberName` は、`member_not_available` で、使えないメンバーの名前を引く（無ければ名前なしの文言）。
 * `member_not_available` は、支払う人にも負担の対象にも返る（`field` は無く、`memberId` だけ）ので、`context` で、どちらが
 * 原因かを見分けて、直す場所を案内する。通信の失敗は、サーバーで済んでいるかもしれない。登録は同じ `id` で、変更・止める・
 * 再開は同じ内容で、やり直しても二重にならない（削除は、2回目が「すでに無い」になるだけ）。
 */
export function saveRecurringErrorMessage(
  error: unknown,
  action: RecurringWriteAction,
  memberName: (memberId: string) => string | undefined = () => undefined,
  context: RecurringSaveContext = {},
): string {
  if (action === 'create-update') {
    return sentences(t('recurring.createdButNotUpdated'), saveRecurringErrorMessage(error, 'update', memberName, context));
  }
  const verb =
    action === 'remove'
      ? t('recurring.verb.remove')
      : action === 'pause'
        ? t('recurring.verb.pause')
        : action === 'resume'
          ? t('recurring.verb.resume')
          : t('recurring.verb.save');
  if (error instanceof RecurringRejectedError) {
    switch (error.reason) {
      case 'conflict':
        // 読み直して1回やり直しても、他のメンバーの書き込みと競合した（docs/backend-design.md 8章）
        return action === 'pause' || action === 'resume' || action === 'remove'
          ? t('recurring.error.conflictClose')
          : t('recurring.error.conflict', { verb });
      case 'member_not_available': {
        const memberId = error.memberId;
        const name = memberId === null ? undefined : memberName(memberId);
        const asPayer = memberId !== null && memberId === context.payerMemberId;
        const inSplit = memberId !== null && (context.splitMemberIds ?? []).includes(memberId);
        const who = name === undefined ? t('recurring.error.memberUnnamed') : t('recurring.error.memberNamed', { name });
        if (asPayer && inSplit) return t('recurring.error.memberAsPayerAndSplit', { who });
        if (asPayer) return t('recurring.error.memberAsPayer', { who });
        return name === undefined ? t('recurring.error.memberUnnamedInSplit') : t('recurring.error.memberNamedInSplit', { name });
      }
      case 'category_not_available':
        return t('recurring.error.categoryNotAvailable');
      case 'currency_mismatch':
        return t('recurring.error.currencyMismatch');
      case 'too_many_recurring_expenses':
        return t('recurring.error.tooMany');
      case 'recurring_expense_in_use':
        return t('recurring.error.inUse');
      case 'not_found':
        return action === 'remove' ? t('recurring.error.notFoundRemove') : t('recurring.error.notFound');
      case 'forbidden':
        return t('recurring.error.forbidden');
      default:
        // 400（形の違う入力）など。入力は画面で検査済みなので、残るのは、アプリとサーバーの食い違い
        return t('recurring.error.invalidRequest', { verb });
    }
  }
  switch (codeOf(error)) {
    case 'network':
      return t('recurring.error.network');
    case 'unavailable':
      return t('recurring.error.serverBusy');
    case 'unauthorized':
    case 'not-signed-in':
      return t('error.signInUnconfirmed');
    case 'storage-failed':
      return t('error.storageRead');
    case 'invalid-request':
      return t('recurring.error.invalidRequest', { verb });
    case 'invalid-response':
      // 応答が読めない。サーバーでは済んでいるかもしれない。同じ内容でやり直しても、二重にはならない
      return t('recurring.error.invalidResponse', { verb: action === 'pause' ? t('recurring.verb.pauseRetry') : verb });
    default:
      return t('recurring.error.generic', { verb });
  }
}

export interface RecurringNotice {
  title: string;
  body: string;
}

/**
 * 保存のあとに出す「今月の分は作られません」の案内。応答の `thisMonthSkipped` は「今月の分を作らない記録がいまある」という
 * 状態なので、止めて再開したときや、内容を直しただけのときも true が返る。案内は、**登録・再開・日・開始月・終了月を変えた操作のあと**に
 * 出し、内容を直しただけのときは出さない（docs/screens.md 6章の「固定費」）。
 * 「登録・再開・日・開始月・終了月を変えた」は、サーバーが「新しく今月の予定日を過ぎた状態」にしうる操作（`isDueThisMonth`）。
 */
export function skippedNotice(change: 'create' | UpdateRecurringRequest, saved: RecurringSaved): RecurringNotice | null {
  if (!saved.thisMonthSkipped) return null;
  // 終了する月も含める: 終了した固定費の終了する月を今月以降に延ばして、今月の予定日をすぎていると、今月の分を作らない記録が残る
  // （サーバーの `isDueThisMonth` は、終了する月も見る）
  const relevant =
    change === 'create' ||
    change.paused === false ||
    change.dayOfMonth !== undefined ||
    change.startMonth !== undefined ||
    change.endMonth !== undefined;
  return relevant ? { title: t('recurring.skipped.title'), body: t('recurring.skipped.body') } : null;
}
