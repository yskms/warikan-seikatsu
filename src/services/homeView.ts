// ホーム（docs/screens.md 3章）に出す内容を、サーバーの応答から組み立てる（画面は、ここの結果を並べるだけ）。
// **負担・精算の計算はしない**（Workerの `computeMonthFromState` だけが計算する。CLAUDE.md）。ここでやるのは、応答の値を
// 表示する形にすること（名前の引き当て、金額の文字列、状態の文言）と、お知らせの出し分けだけ。
import type { CategoryShareRule, CategoryShares } from '../domain/categoryShare.ts';
import type { GroupDetail, GroupMember } from '../domain/group.ts';
import type {
  Category,
  CloseState,
  Expense,
  MonthListItem,
  MonthListStatus,
  MonthStatus,
  MonthView,
  TransferStatus,
} from '../domain/month.ts';
import { formats, t } from '../i18n/index.ts';
import { capTextOf, orderShareMembers, ratioOf } from './categoryView.ts';
import { formatExpenseDate, formatMonth, formatMonthShort, nextMonth, previousMonth } from './dateFormat.ts';
import { formatMoney, formatSignedMoney } from './money.ts';
import { equalRatioText } from './shareFormat.ts';

function unknownMemberName(): string {
  return t('home.unknownMember');
}

/** 費目の一覧に無い費目の名前（読み込みの間に消えた・知らない費目）。 */
export function unknownCategoryName(): string {
  return t('home.unknownCategory');
}

/** 金額を、グループの通貨で表示する関数。 */
export type MoneyFormatter = (amountMinor: number) => string;
export type SignedMoneyFormatter = MoneyFormatter;

export function moneyFormatters(group: Pick<GroupDetail, 'currencyCode' | 'currencyMinorUnit'>): {
  money: MoneyFormatter;
  signed: SignedMoneyFormatter;
} {
  return {
    money: (amountMinor) => formatMoney(amountMinor, group.currencyCode, group.currencyMinorUnit),
    signed: (amountMinor) => formatSignedMoney(amountMinor, group.currencyCode, group.currencyMinorUnit),
  };
}

/**
 * メンバーの名前と色とアイコンの文字を引く。名前は、月の集計の名前（締めた月は、締めた時点の名前）を先に使い、無ければグループのメンバー。
 * アイコンの文字・色は、いまのグループのメンバーのもの（締めた月でも、いまの設定。アイコンは装飾で、履歴の記録ではない）。
 */
export interface MemberLookup {
  name(memberId: string): string;
  /** 色のキー。分からなければ `gray` */
  color(memberId: string): string;
  /** アイコンに出す文字。本人が選んだ文字があればそれ、無ければ `name` の頭文字 */
  initial(memberId: string): string;
}

export function memberLookup(group: Pick<GroupDetail, 'members'>, summary?: Pick<MonthView, 'members'>): MemberLookup {
  const names = new Map<string, string>();
  for (const member of group.members) names.set(member.id, member.displayName);
  // 月の集計の名前を優先する（締めた月は、締めた時点の名前が正しい）
  for (const member of summary?.members ?? []) names.set(member.memberId, member.displayName);
  const colors = new Map(group.members.map((member) => [member.id, member.color]));
  const avatars = new Map(group.members.map((member) => [member.id, member.avatarText]));
  const name = (memberId: string) => names.get(memberId) ?? unknownMemberName();
  return {
    name,
    color: (memberId) => colors.get(memberId) ?? 'gray',
    initial: (memberId) => avatars.get(memberId) ?? initialOf(name(memberId)),
  };
}

/** アイコンに出す頭文字（名前の最初の1文字。コードポイントで数える）。 */
export function initialOf(name: string): string {
  return Array.from(name.trim())[0] ?? '?';
}

/**
 * アイコンに出す文字。本人が選んだ文字（`avatarText`）があればそれ、無ければ名前の頭文字。**メンバーのアイコンは、`initialOf(名前)` を
 * 直接呼ばず、これを通す**（選んだ文字が、画面によって出たり出なかったりしない）。
 */
export function memberInitial(member: Pick<GroupMember, 'displayName' | 'avatarText'>): string {
  return member.avatarText ?? initialOf(member.displayName);
}

// ---------------------------------------------------------------------------
// 月の切り替え

function statusLabel(status: MonthStatus): string {
  switch (status) {
    case 'open':
      return t('home.monthStatus.open');
    case 'skipped':
      return t('home.monthStatus.skipped');
    case 'unsettled':
      return t('home.monthStatus.unsettled');
    case 'settled':
      return t('home.monthStatus.settled');
  }
}

/** 知らない状態（サーバーが足した値。`MonthListStatus`）は、印を出さない（空の文字列）。 */
export function monthStatusLabel(status: MonthListStatus): string {
  return status === 'unknown' ? '' : statusLabel(status);
}

export interface MonthOption {
  month: string;
  label: string;
  statusLabel: string;
  selected: boolean;
}

/** 月のピッカーの選択肢。新しい月を上に並べる（サーバーの一覧は古い順）。 */
export function buildMonthOptions(months: readonly MonthListItem[], selectedMonth: string): MonthOption[] {
  return [...months].reverse().map((item) => ({
    month: item.month,
    label: formatMonth(item.month),
    statusLabel: monthStatusLabel(item.status),
    selected: item.month === selectedMonth,
  }));
}

/** 前・次の月（一覧の中だけ。一覧の端、または一覧に無い月は `null`）。 */
export function neighborMonths(
  months: readonly MonthListItem[],
  selectedMonth: string,
): { previous: string | null; next: string | null } {
  const index = months.findIndex((item) => item.month === selectedMonth);
  if (index < 0) return { previous: null, next: null };
  return { previous: months[index - 1]?.month ?? null, next: months[index + 1]?.month ?? null };
}

// ---------------------------------------------------------------------------
// お知らせ

export interface Notice {
  kind: 'previous-open' | 'previous-unsettled';
  /** タップで移る月 */
  month: string;
  message: string;
}

/**
 * 選んだ月の1つ前の月について、締めていない・精算が残っているときのお知らせ（タップで、その月へ移る）。
 * 一覧に無い月（参加前など）には出さない。締めずに飛ばした月（`skipped`）は、もう締められないので出さない。
 *
 * 「前の月が未締め」は、**選んだ月の `close` が、前の月を先に締めるよう求めているとき**（`previous_month_not_closed`）だけ出す。
 * 前の月が未締めでも、グループで最初の月は、前の月を締めずに締められる（Workerの `evaluateClose` の例外。作成月に支出が無く、
 * 翌月に最初の支出を登録したグループなど。docs/backend-design.md 4章）。その月まで「先に締めてください」と促すと、締められる
 * という `close` と食い違う。この規則はアプリに書き写さず、サーバーの答えに従う。
 *
 * 固定費のお知らせは `recurringView.ts` の `buildRecurringNotices`、メンバーが増減したお知らせは `buildSharesResetNotice` で、
 * それぞれ別に組み立てる（月へ移るものではない）。
 */
export function buildNotices(selectedMonth: string, months: readonly MonthListItem[], close: CloseState): Notice[] {
  const previous = previousMonth(selectedMonth);
  const item = previous === null ? undefined : months.find((entry) => entry.month === previous);
  if (!item) return [];
  const label = formatMonthShort(item.month);
  if (item.status === 'open') {
    if (close.closable || close.reason !== 'previous_month_not_closed') return [];
    return [{ kind: 'previous-open', month: item.month, message: t('home.notice.previousOpen', { month: label }) }];
  }
  if (item.status === 'unsettled') {
    return [{ kind: 'previous-unsettled', month: item.month, message: t('home.notice.previousUnsettled', { month: label }) }];
  }
  return [];
}

// ---------------------------------------------------------------------------
// 「メンバーが増減した」お知らせ

export interface SharesResetNotice {
  /**
   * - `reset`: 均等に戻した（脱退の確定・アカウント削除・1人のグループへの参加）。見直してもらう。
   * - `joined`: 2人以上のグループに参加があり、今の割合を残して、新しいメンバーを0%で足した。均等にするか、カテゴリごとに直してもらう。
   */
  kind: 'reset' | 'joined';
  message: string;
  /** 「確認した」「均等にする」で送る月。この画面が割合を見た月（サーバーは、その月で使われている行の印だけを消す） */
  month: string;
  /** 「確認した」で送る値。この画面が見た、最も新しい `memberChangedAt`（それより新しい印は、見ていないので消さない） */
  through: number;
}

/**
 * 割合を、メンバーの増減に合わせて変えたお知らせ（docs/screens.md 3章）。選んだ月の割合のいずれかの費目に、見直されていない印
 * （`memberChangedAt`）があるときだけ出す。
 * - 文言は、印の種類（`memberChangeKind`）で変える。**使っている費目のどれかが `joined`**（0%で足した）なら、「新しいメンバーの
 *   負担割合は0%です。…」。それ以外（`reset`・知らない種類・種類が無い）は、「メンバーが変わったため、負担割合を均等に戻しました。
 *   見直してください」。種類が混ざるのは、見直していない印が、費目ごとに違う月の行に残っているとき、または、参加のときに今の割合を残せず、その費目だけ均等に戻した
 *   とき（サーバーの安全側の経路。docs/backend-design.md 5章の「参加」）。どちらでも「確認した」「このままでよい」は同じ
 *   で、**`reset` の印も、まとめて消える**。**これは意図した挙動**: 均等に戻った費目が混ざっても、その費目のことは文言では伝えない
 *   （めったに起きない。費目ごとの割合は、内訳とカテゴリの一覧で見直せる）。混ざった種類ごとに、お知らせを分ける形にしない。
 *
 * - **印の有無・種類はサーバーの値で見る**。メンバーの増減の判定・戻した月の判定は、アプリに書き写さない（割合は、その月以前で
 *   最も新しい月の行を引き継ぐので、戻した月より後の月にも出る。サーバーの `memberChangedAt` が、引き継ぎ元の行の印を返す）。
 *   0%のメンバーが誰かも、アプリでは判定しない（手で0%にしたメンバーと区別できない）ので、名前は出さない。
 * - 出すのは、`editable`（締めていない・直せる月・脱退が確定していない）のときだけ。締めた月の割合は直せない。
 * - 使っている費目（アーカイブしていない）に印があるときだけ出す。アーカイブした費目の印だけでは、見直す先が見えない
 *   （費目を戻したときに、その費目の印があれば出る）。`through` には、アーカイブした費目の印も含める（確認で、まとめて消す）。
 * - 割合を読めなかった（`null`。補助の読み込み）ときは、出さない。
 */
export function buildSharesResetNotice(shares: CategoryShares | null): SharesResetNotice | null {
  if (shares === null || !shares.editable) return null;
  const marked = shares.categories.filter((rule) => rule.memberChangedAt !== null);
  const visible = marked.filter((rule) => !rule.archived);
  if (visible.length === 0) return null;
  const joined = visible.some((rule) => rule.memberChangeKind === 'joined');
  return {
    kind: joined ? 'joined' : 'reset',
    message: joined
      ? t('home.sharesNotice.joined')
      : t('home.sharesNotice.reset'),
    month: shares.month,
    through: Math.max(...marked.map((rule) => rule.memberChangedAt!)),
  };
}

/**
 * 「全費目を均等にする」の確認（取り消せない上書きなので、押す前に出す）。**手で直した割合・上限額も戻る**ことと、**この月以降**が
 * 対象であることを伝える（他のメンバーが先に直した割合も上書きする）。
 */
export function equalizeConfirmText(monthLabel: string): { title: string; message: string; confirmLabel: string } {
  return {
    title: t('home.equalize.title'),
    message: t('home.equalize.message', { month: monthLabel }),
    confirmLabel: t('home.equalize.confirm'),
  };
}

// ---------------------------------------------------------------------------
// 「相手を招待する」のカード

export interface InviteCard {
  title: string;
  message: string;
}

/**
 * 1人だけのグループに出す「相手を招待する」カード（docs/screens.md 3章）。月に依らない（選んでいる月とは関係なく、グループの状態で決まる）。
 * 出すのは、サーバーが「いま招待できる」（`canInvite`。満員・自分の脱退の確定を含む）と答え、かつ人数の上限で数える人数
 * （`seatedMembers`。脱退が確定した人は数えない）が1人のとき。**人数・脱退の判定は書き写さない**: 脱退した人しか残っていない
 * グループも、この値で「1人だけ」と分かる。押せないとき（満員など）は、そもそも出さない。
 * カードは、メンバーと招待の画面を開くだけで、自分では発行しない（発行の規則は、その画面だけに置く。CLAUDE.md）。
 *
 * **自分が脱退を選んでいる（`leaveRequestedMonth` がある。確定する前）あいだは、出さない**: 抜けようとしている人に、相手を招待するよう
 * 促さない。最後の1人が脱退を選んでいるときは、月が終われば、グループが消える（サーバーの `canInvite` は true のまま、
 * `seatedMembers` も 1 のままなので、人数の値だけでは分からない）。脱退を取り消せば、また出る。値はサーバーのもの（月の判定はしない）。
 */
export function buildInviteCard(
  group: Pick<GroupDetail, 'canInvite' | 'seatedMembers' | 'memberId' | 'members'>,
): InviteCard | null {
  if (!group.canInvite || group.seatedMembers !== 1) return null;
  const me = group.members.find((member) => member.id === group.memberId);
  if (me !== undefined && me.leaveRequestedMonth !== null) return null;
  return { title: t('home.inviteCard.title'), message: t('home.inviteCard.message') };
}

// ---------------------------------------------------------------------------
// 総額・メンバー別の負担額

export interface TotalModel {
  title: string;
  amountText: string;
  /** 締めた月だけ */
  closedBadge: string | null;
}

export function buildTotal(summary: MonthView, money: MoneyFormatter): TotalModel {
  return {
    title: t('home.total.title', { month: formatMonth(summary.month) }),
    amountText: money(summary.totalMinor),
    closedBadge: summary.closed ? t('home.total.closedBadge') : null,
  };
}

export interface MemberBurden {
  memberId: string;
  name: string;
  initial: string;
  color: string;
  /** その月の負担額。繰越は含めない */
  burdenText: string;
}

export function buildMemberBurdens(summary: MonthView, lookup: MemberLookup, money: MoneyFormatter): MemberBurden[] {
  return summary.members.map((member) => ({
    memberId: member.memberId,
    name: lookup.name(member.memberId),
    initial: lookup.initial(member.memberId),
    color: lookup.color(member.memberId),
    burdenText: money(member.burdenMinor),
  }));
}

/** メンバー別の横並びの列数（3人までは横一列。4人以上は折り返す。screens.md 3章） */
export function memberColumns(count: number): number {
  if (count <= 3) return Math.max(count, 1);
  return count === 4 ? 2 : 3;
}

// ---------------------------------------------------------------------------
// 内訳

export interface Breakdown {
  members: {
    memberId: string;
    name: string;
    paidText: string;
    burdenText: string;
    differenceText: string;
    /** 繰越があるときだけ */
    carriedInText: string | null;
  }[];
  categories: {
    categoryId: string;
    name: string;
    icon: string;
    color: string;
    totalText: string;
    /**
     * その月の負担割合の説明（「割合 7:3（あなた、彼女の順）」「割合 均等」「月¥10,000まであなた、超えた分 0:10（…）」）。
     * 割合が読めなかった・その月に割合が無い費目は `null`。サーバーの値を文字にするだけで、計算はしない。
     */
    shareText: string | null;
    /** 費目の一覧にある費目か（`false` なら、編集のシートを開く先が無い） */
    known: boolean;
    /** メンバーごとの負担額（負担額が0のメンバーは、応答に行が無いことがある） */
    burdens: { memberId: string; name: string; burdenText: string }[];
  }[];
}

/** 割合の文字に、並び（誰の割合か）を添える。均等と、1人だけのときは、添えない。 */
function ratioWithOrder(rule: CategoryShareRule, order: readonly string[], lookup: MemberLookup): string {
  const ratio = ratioOf(rule, order);
  if (ratio === equalRatioText()) return ratio;
  const names = order.filter((memberId) => rule.shares.some((share) => share.memberId === memberId)).map(lookup.name);
  return names.length < 2 ? ratio : t('home.share.ratioWithOrder', { ratio, names: formats().list(names) });
}

/** 内訳の費目の、負担割合の説明（`Breakdown.categories[].shareText`） */
function shareTextOf(
  rule: CategoryShareRule | undefined,
  order: readonly string[],
  lookup: MemberLookup,
  money: MoneyFormatter,
): string | null {
  if (rule === undefined) return null;
  const ratio = ratioWithOrder(rule, order, lookup);
  const cap = capTextOf(rule, { memberOrder: order, memberName: lookup.name, money }, ratio);
  if (cap !== null) return cap;
  return ratio === '' ? null : t('home.share.ratio', { ratio });
}

export function buildBreakdown(
  summary: MonthView,
  lookup: MemberLookup,
  categories: readonly Category[],
  formatters: { money: MoneyFormatter; signed: SignedMoneyFormatter },
  /** その月の費目の負担割合（読めなければ `null`）と、グループのメンバー（割合の並びを、自分が先にするため） */
  shareContext: { shares: CategoryShares | null; members: readonly GroupMember[] },
): Breakdown {
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const rules = new Map((shareContext.shares?.categories ?? []).map((rule) => [rule.categoryId, rule]));
  const order = orderShareMembers(shareContext.shares?.memberIds ?? [], shareContext.members);
  return {
    members: summary.members.map((member) => ({
      memberId: member.memberId,
      name: lookup.name(member.memberId),
      paidText: formatters.money(member.paidMinor),
      burdenText: formatters.money(member.burdenMinor),
      differenceText: formatters.signed(member.differenceMinor),
      carriedInText: member.carriedInMinor === 0 ? null : formatters.signed(member.carriedInMinor),
    })),
    categories: summary.categories.map((row) => {
      const category = categoryById.get(row.categoryId);
      return {
        categoryId: row.categoryId,
        name: category?.name ?? unknownCategoryName(),
        icon: category?.icon ?? 'more',
        color: category?.color ?? 'gray',
        totalText: formatters.money(row.totalMinor),
        shareText: shareTextOf(rules.get(row.categoryId), order, lookup, formatters.money),
        known: category !== undefined,
        burdens: row.burdens.map((burden) => ({
          memberId: burden.memberId,
          name: lookup.name(burden.memberId),
          burdenText: formatters.money(burden.burdenMinor),
        })),
      };
    }),
  };
}

// ---------------------------------------------------------------------------
// 精算

function transferStatusLabel(status: TransferStatus): string {
  switch (status) {
    case 'pending':
      return t('home.transferStatus.pending');
    case 'settled':
      return t('home.transferStatus.settled');
    case 'carried':
      return t('home.transferStatus.carried');
  }
}

export interface TransferLine {
  key: string;
  /** 締めた月の送金のID（精算完了・繰越に渡す）。締める前の見込みは `null` */
  transferId: string | null;
  fromName: string;
  toName: string;
  amountText: string;
  /** 締めた月だけ（未処理・精算済み・繰越済み） */
  statusText: string | null;
  /** 未処理か（締めた月だけ。操作のボタンを出す送金） */
  pending: boolean;
  /** 未処理で、繰り越せるか（サーバーが返す `canCarry`。アプリは規則を持たない）。未処理でない送金は `false` */
  canCarry: boolean;
}

export type SettlementModel =
  | {
      kind: 'estimate';
      title: string;
      lines: TransferLine[];
      /** 先月からの繰越を含むときだけ */
      carryNote: string | null;
      /** 送金が無いとき */
      emptyText: string | null;
      /** 締められない理由（締められるとき、または理由を出さないときは `null`） */
      blockedText: string | null;
      /** 「この月を締める」を押せるか（サーバーが返す `close.closable`） */
      closable: boolean;
      /**
       * 「この月を締める」を控えめに出すか（今月、または今月より後の月。サーバーが返す `currentMonth` との比較）。月の途中は、
       * 締めるボタンを主張させない。今月を早めに締めたあとの翌月（サーバーが `month_not_started` で断る。押せない）は、
       * 押せないボタンが、押せる今月より目立たないよう、同じ扱いにする。表示のためだけで、締められるかの判断には使わない
       * （`closeView.ts` の `midMonthNote` とは別）。`currentMonth` を渡さないときは false
       */
      quietClose: boolean;
    }
  | {
      kind: 'closed';
      title: string;
      /** 未処理の件数の文言（未処理が無ければ `null`） */
      pendingText: string | null;
      lines: TransferLine[];
      /** すべて処理済みのとき */
      doneText: string | null;
      /** 繰越先の月の名前（「12月」。繰越の確認に出す）。繰越先はサーバーが決める。ここは表示用 */
      carryMonthLabel: string;
    };

/** 締められない理由（締める前の月）。締められるとき・月が締め済みのときは `null`。 */
export function closeBlockedText(close: CloseState): string | null {
  if (close.closable) return null;
  const previous = close.month === null ? t('settlement.previousMonth') : formatMonthShort(close.month);
  switch (close.reason) {
    case 'previous_month_not_closed':
      return t('home.closeBlocked.previousNotClosed', { month: previous });
    case 'previous_month_unsettled':
      return t('home.closeBlocked.previousUnsettled', { month: previous });
    case 'month_not_started':
      return t('home.closeBlocked.notStarted');
    case 'month_skipped':
      return t('home.closeBlocked.skipped');
    case 'forbidden':
      return t('home.closeBlocked.forbidden');
    case 'unknown':
      // サーバーが足した理由（古い版のアプリは知らない）。理由は言えないが、押せない理由が無いのは不親切
      return t('home.closeBlocked.unknown');
    case 'month_closed':
      return null;
  }
}

export function buildSettlement(
  summary: MonthView,
  lookup: MemberLookup,
  money: MoneyFormatter,
  currentMonth: string | null = null,
): SettlementModel {
  const lines: TransferLine[] = summary.transfers.map((transfer, index) => {
    const pending = transfer.kind === 'closed' && transfer.status === 'pending';
    return {
      key: transfer.kind === 'closed' ? transfer.id : `estimate-${index}`,
      transferId: transfer.kind === 'closed' ? transfer.id : null,
      fromName: lookup.name(transfer.fromMemberId),
      toName: lookup.name(transfer.toMemberId),
      amountText: money(transfer.amountMinor),
      statusText: transfer.kind === 'closed' ? transferStatusLabel(transfer.status) : null,
      pending,
      canCarry: pending && transfer.kind === 'closed' && transfer.canCarry,
    };
  });
  const monthLabel = formatMonthShort(summary.month);

  if (summary.closed) {
    const pending = lines.filter((line) => line.pending).length;
    const following = nextMonth(summary.month);
    return {
      kind: 'closed',
      title: t('home.settlement.closedTitle', { month: monthLabel }),
      pendingText: pending > 0 ? t('home.settlement.pending', { count: pending }) : null,
      lines,
      doneText: summary.closing?.processed ? t('home.settlement.done', { month: monthLabel }) : null,
      carryMonthLabel: following === null ? t('home.nextMonth') : formatMonthShort(following),
    };
  }

  // 繰越は、送金先なら足し、送金元なら引く値で、全員を足すと0になる。「含む」額は、足す側（正の値）の合計
  const carried = summary.members.reduce((sum, member) => sum + Math.max(member.carriedInMinor, 0), 0);
  return {
    kind: 'estimate',
    title: t('home.settlement.estimateTitle'),
    lines,
    carryNote: carried > 0 ? t('home.settlement.carryNote', { money: money(carried) }) : null,
    emptyText: lines.length === 0 ? t('home.settlement.empty') : null,
    blockedText: closeBlockedText(summary.close),
    closable: summary.close.closable,
    // 月は YYYY-MM なので、文字列のまま比べられる
    quietClose: currentMonth !== null && summary.month >= currentMonth,
  };
}

// ---------------------------------------------------------------------------
// 精算完了・繰越の確認（docs/screens.md 5章）

export interface ConfirmText {
  title: string;
  message: string;
  /** 実行のボタンの文字 */
  confirmLabel: string;
}

/** 「精算完了」の確認。 */
export function settleConfirmText(line: TransferLine): ConfirmText {
  return {
    title: t('home.settleConfirm.title', { from: line.fromName, to: line.toName, amount: line.amountText }),
    message: t('home.settleConfirm.message'),
    confirmLabel: t('home.settleConfirm.confirm'),
  };
}

/** 「繰越」の確認。`carryMonthLabel` は、繰越先の月（`SettlementModel` の `carryMonthLabel`。「12月」）。 */
export function carryConfirmText(line: TransferLine, carryMonthLabel: string): ConfirmText {
  return {
    title: t('home.carryConfirm.title', { amount: line.amountText, month: carryMonthLabel }),
    message: t('home.carryConfirm.message', { from: line.fromName, to: line.toName }),
    confirmLabel: t('home.carryConfirm.confirm'),
  };
}

/** 繰り越せない未処理の送金（脱退するメンバー・削除されたユーザーが関わる）に添える一言。 */
export function carryBlockedText(): string {
  return t('home.carryBlocked');
}

// ---------------------------------------------------------------------------
// 支出の一覧

export interface ExpenseRow {
  id: string;
  /** 絞り込み・並べ替え用（`expenseListView.ts`）。表示には使わない */
  categoryId: string;
  payerMemberId: string;
  amountMinor: number;
  /** 内容。無ければ費目名 */
  title: string;
  /** 内容があるときは費目名、日付、支払った人（内容が無いときは、費目名を出さない） */
  subtitle: string;
  icon: string;
  color: string;
  amountText: string;
  /** 小さな印（「この支出だけ負担を変える」を付けた支出、固定費から作られた支出） */
  badges: string[];
}

export function buildExpenseRows(
  expenses: readonly Expense[],
  categories: readonly Category[],
  lookup: MemberLookup,
  money: MoneyFormatter,
): ExpenseRow[] {
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  return expenses.map((expense) => {
    const category = categoryById.get(expense.categoryId);
    const categoryName = category?.name ?? unknownCategoryName();
    const description = expense.description?.trim() ?? '';
    const meta = `${formatExpenseDate(expense.expenseDate)}${formats().dot}${lookup.name(expense.payerMemberId)}`;
    const badges: string[] = [];
    if (expense.splitMethod !== 'category') badges.push(t('home.badge.customSplit'));
    if (expense.recurringExpenseId !== null) badges.push(t('home.badge.recurring'));
    return {
      id: expense.id,
      categoryId: expense.categoryId,
      payerMemberId: expense.payerMemberId,
      amountMinor: expense.amountMinor,
      title: description === '' ? categoryName : description,
      subtitle: description === '' ? meta : `${categoryName}${formats().dot}${meta}`,
      icon: category?.icon ?? 'more',
      color: category?.color ?? 'gray',
      amountText: money(expense.amountMinor),
      badges,
    };
  });
}
