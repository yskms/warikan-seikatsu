// 締めの確認のシート（docs/screens.md 5章の「締めの確認」）に出す内容を、サーバーの応答から組み立てる。画面
// （`ui/close/CloseSheet.tsx`）は、ここの結果を並べるだけ。**精算の計算も、締められるかの判断もしない**: 送金は集計の
// 応答の見込み、締められるかは `close.closable`（サーバーの答え）に従う（`homeView.ts` の `buildSettlement`）。
// ここでやるのは、表示の文言と、「月の途中」「脱退が確定する」の注意書きの出し分けだけ。
import type { GroupDetail } from '../domain/group.ts';
import type { MonthList, MonthView } from '../domain/month.ts';
import { t } from '../i18n/index.ts';
import { formatMonthShort, nextMonth } from './dateFormat.ts';
import { buildSettlement, memberLookup, moneyFormatters, type TransferLine } from './homeView.ts';

export interface CloseConfirmInput {
  group: GroupDetail;
  months: MonthList;
  summary: MonthView;
}

export interface CloseConfirmModel {
  title: string;
  /**
   * - `ready`: 締められる（「締める」を押せる）
   * - `blocked`: いまは締められない（`statusText` に理由。「締める」は押せない）
   * - `closed`: 開いているあいだに、ほかのメンバーが先に締めた（`statusText` に案内。「締める」は出さない）
   */
  state: 'ready' | 'blocked' | 'closed';
  /** `blocked`・`closed` の理由 */
  statusText: string | null;
  /** 確定する送金（締める前の見込み。締めた月は空） */
  lines: TransferLine[];
  /** 送金が無いとき */
  emptyText: string | null;
  /** 先月からの繰越を含むときだけ */
  carryNote: string | null;
  /** 常に出す注意（締めた後の制限）。締めるとグループが消えるとき（`deletesGroup`）は、締めた月ができないので `null` */
  notice: string | null;
  /** 月の途中で締めるときの注意（目立たせる）。月の途中でなければ `null` */
  midMonthNote: string | null;
  /** この月を脱退月に選んでいるメンバーがいるときの注意（1人につき1行） */
  leaveNotes: string[];
  /**
   * 締めると、締めずにグループのデータがすべて消えるか（サーバーの `close.deletesGroup`）。最後の1人が脱退を選んでいる月で、
   * **最後の1人かの規則は、アプリに書き写さない**。このときは、送金・月の途中・脱退の注意は出さず（月は締められない）、
   * `deleteWarning` と、「締める」の文言・確認ダイアログ（`deleteConfirm`）を出し分ける。
   */
  deletesGroup: boolean;
  /** `deletesGroup` のときの、取り消せない削除の警告（目立たせる）。そうでなければ `null` */
  deleteWarning: string | null;
  /** 実行するボタンの文言。`deletesGroup` のときは、「締める」ではなく、起きることを書く */
  closeLabel: string;
  /** `deletesGroup` のときだけ、押したあとの確認ダイアログ（`Alert`）の内容。そうでなければ `null` */
  deleteConfirm: { title: string; message: string; confirmLabel: string } | null;
}

export function closeNotice(): string {
  return t('close.notice');
}
export function closeLabel(): string {
  return t('close.label');
}
export function deleteGroupCloseLabel(): string {
  return t('leave.button.leaveAndDelete');
}
export function deleteGroupWarning(): string {
  return t('close.deleteWarning');
}
export function alreadyClosedText(): string {
  return t('close.alreadyClosed');
}

export function buildCloseConfirm({ group, months, summary }: CloseConfirmInput): CloseConfirmModel {
  const title = t('close.title', { month: formatMonthShort(summary.month) });
  const lookup = memberLookup(group, summary);
  const { money } = moneyFormatters(group);
  const settlement = buildSettlement(summary, lookup, money);

  if (settlement.kind === 'closed') {
    return {
      title,
      state: 'closed',
      statusText: alreadyClosedText(),
      lines: [],
      emptyText: null,
      carryNote: null,
      notice: closeNotice(),
      midMonthNote: null,
      leaveNotes: [],
      deletesGroup: false,
      deleteWarning: null,
      closeLabel: closeLabel(),
      deleteConfirm: null,
    };
  }

  // 締めると、グループが消える（サーバーの値）。確定する送金は作られないので、見込みの送金・月の途中・脱退の注意は、出さない
  if (summary.close.closable && summary.close.deletesGroup) {
    return {
      title,
      state: 'ready',
      statusText: null,
      lines: [],
      emptyText: null,
      carryNote: null,
      notice: null,
      midMonthNote: null,
      leaveNotes: [],
      deletesGroup: true,
      deleteWarning: deleteGroupWarning(),
      closeLabel: deleteGroupCloseLabel(),
      deleteConfirm: {
        title: t('leave.deleteConfirm.title'),
        message: t('close.deleteConfirm.message'),
        confirmLabel: deleteGroupCloseLabel(),
      },
    };
  }

  // 「月の途中」は、サーバーが返す今月と同じ月を締めるとき。締めたあとの残りの支出は、次の月に登録する（9章の「登録できる月」）
  const following = nextMonth(summary.month);
  const midMonth = months.currentMonth === summary.month;
  // 脱退を選んでいるメンバーの脱退は、その月を締めると確定する（`dueLeaves`。5章の2）。表示だけで、確定はサーバー
  const leaving = group.members.filter(
    (member) => member.status === 'active' && member.leaveRequestedMonth !== null && member.leaveRequestedMonth <= summary.month,
  );

  return {
    title,
    state: settlement.closable ? 'ready' : 'blocked',
    statusText: settlement.blockedText,
    lines: settlement.lines,
    emptyText: settlement.emptyText,
    carryNote: settlement.carryNote,
    notice: closeNotice(),
    midMonthNote: midMonth
      ? t('close.midMonth', { month: following === null ? t('home.nextMonth') : formatMonthShort(following) })
      : null,
    // 自分が脱退を選んでいるときは、「あなた」と言う（自分の名前に「さん」を付けない）
    leaveNotes: leaving.map((member) =>
      member.isMe ? t('close.leaveNoteMe') : t('close.leaveNoteOther', { name: member.displayName }),
    ),
    deletesGroup: false,
    deleteWarning: null,
    closeLabel: closeLabel(),
    deleteConfirm: null,
  };
}
