// 支出の保存・削除に失敗したときの、画面に出す文言。失敗の種類は `AuthError.code` と、断られたときの理由
// （`ExpenseRejectedError.reason`）で区別する（`message` は英語のログ用で、画面には出さない）。入力内容は、どの失敗でも消さない
// （呼び出し側）。`unauthorized`・`not-signed-in` は、層がセッションを捨てて、画面がログイン画面へ戻す
// （`ui/AuthStateProvider.tsx`）ので、ここの文言は、ほとんど見えない。
import { AuthError } from '../repositories/authError.ts';
import { t } from '../i18n/index.ts';
import { ExpenseRejectedError } from '../repositories/expenseRepository.ts';

export type ExpenseWriteAction = 'create' | 'update' | 'remove';

function codeOf(error: unknown): string {
  return error instanceof AuthError ? error.code : 'unexpected';
}

/** 保存しようとした入力のうち、`member_not_available` の原因を見分けるもの（支払者か、負担の対象か）。 */
export interface ExpenseSaveContext {
  /** 支払った人 */
  payerMemberId?: string | null;
  /** 負担の指定（この支出だけ負担を変える）に入れているメンバー。費目の割合なら空 */
  splitMemberIds?: readonly string[];
}

/**
 * 保存・削除できなかったとき。`memberName` は、`member_not_available` で、使えないメンバーの名前を引く（無ければ名前なしの文言）。
 * `member_not_available` は、支払者にも負担の対象にも返る（`field` は無く、`memberId` だけ）ので、`context` で、どちらが
 * 原因かを見分けて、直す場所を案内する（支払者が原因なのに「負担の分け方を変えてください」と言わない）。
 * 通信の失敗は、サーバーで済んでいるかもしれない。登録は同じ `id` で、編集は同じ内容で、削除は2回目が404になるだけなので、
 * どれも「もう一度」でよい。
 */
export function saveExpenseErrorMessage(
  error: unknown,
  action: ExpenseWriteAction,
  memberName: (memberId: string) => string | undefined = () => undefined,
  context: ExpenseSaveContext = {},
): string {
  const verb = action === 'remove' ? t('expense.verb.remove') : t('expense.verb.save');
  if (error instanceof ExpenseRejectedError) {
    switch (error.reason) {
      case 'conflict':
        // 読み直して1回やり直しても、他のメンバーの書き込みと競合した（docs/backend-design.md 8章）
        return t('expense.error.conflict', { verb });
      case 'month_closed':
        return t('expense.error.monthClosed');
      case 'month_not_registerable':
        return t('expense.error.monthNotRegisterable');
      case 'member_not_available': {
        const memberId = error.memberId;
        const name = memberId === null ? undefined : memberName(memberId);
        const asPayer = memberId !== null && memberId === context.payerMemberId;
        const inSplit = memberId !== null && (context.splitMemberIds ?? []).includes(memberId);
        const who = name === undefined ? t('expense.error.memberUnnamed') : t('expense.error.memberNamed', { name });
        if (asPayer && inSplit) return t('expense.error.memberAsPayerAndSplit', { who });
        if (asPayer) return t('expense.error.memberAsPayer', { who });
        return name === undefined ? t('expense.error.memberUnnamedInSplit') : t('expense.error.memberNamedInSplit', { name });
      }
      case 'category_not_available':
        return t('expense.error.categoryNotAvailable');
      case 'currency_mismatch':
        return t('expense.error.currencyMismatch');
      case 'not_found':
        return action === 'remove' ? t('expense.error.notFoundRemove') : t('expense.error.notFound');
      case 'forbidden':
        return t('expense.error.forbidden');
      default:
        // 400（形の違う入力）など。入力は画面で検査済みなので、残るのは、アプリとサーバーの食い違い
        return t('expense.error.invalidRequest', { verb });
    }
  }
  switch (codeOf(error)) {
    case 'network':
      return t('expense.error.network');
    case 'unavailable':
      return t('expense.error.serverBusy');
    case 'unauthorized':
    case 'not-signed-in':
      return t('error.signInUnconfirmed');
    case 'storage-failed':
      return t('error.storageRead');
    case 'invalid-request':
      return t('expense.error.invalidRequest', { verb });
    case 'invalid-response':
      // 応答が読めない。サーバーでは済んでいるかもしれない。同じ内容でやり直しても、二重にはならない（登録は同じ `id`、
      // 編集は同じ内容、削除は2回目が「すでに無い」になるだけ）
      return t('expense.error.invalidResponse', { verb });
    default:
      return t('expense.error.generic', { verb });
  }
}
