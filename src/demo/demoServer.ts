// デモ（テスト）モードの、偽のサーバー（読み取りだけ）。アプリの `fetch` の代わりに差し込み、Workerに通信せず、仮名のデータで
// 画面を出す（`platform/apiFetch.ts`。設計は docs/screens.md 1章の「テストモード」）。
//
// - **書き込み（`GET` 以外）は、すべて 403 `demo_mode` で断る**。ここは読み取り専用で、状態を持たない（保存・計算はしない）。
//   画面は、書き込みを始める前に、案内のダイアログを出して止める（`platform/demoGuard.ts`）。ここの断りは、そこを通らない道が
//   あったときの最後の防ぎ。
// - 応答の形は、アプリのRepository（`src/repositories/*.ts`）が読む項目に合わせてある（`demoServer.test.ts` が、実際の
//   Repositoryに通して確かめている）。金額・割合は、ここで計算する（合計や送金額が、画面の中で食い違わないように）。
// - **月は、今日を基準に作る**（今月・先月・先々月）。固定の月だと、時間がたつと、古い月が「今月」のように出る。今月の支出は、
//   今日までの日付に収める。
// - 人名・金額・品名は、すべて架空（`scripts/store-screenshots/fakeServer.js` と同じ。あちらはストア用の撮影専用で、出荷しない）。
//
// 作り物の注意（画面に出ない範囲で、本物のWorkerとずれている）: 今月を「締められる」と答えながら、先月は「精算が残っている」
// （本物のWorkerは、前の月の精算が残っているあいだ、締めさせない）。1つのデータで、「締める前の月」と「締めた後の月
// （精算完了・繰越の操作）」の両方を見せるため。どの操作も、押すと案内が出るだけで、結果は変わらない。

import { getLocale } from '../i18n/index.ts';
import type { Locale } from '../i18n/locales.ts';
import type { ApiFetchLike } from '../repositories/apiClient.ts';
import { SAMPLES, type DemoItem, type DemoSample } from './demoSamples.ts';

export const DEMO_GROUP_ID = 'demo-group';
const ME = 'demo-m1';
const PARTNER = 'demo-m2';

type Body = Record<string, unknown>;
interface Reply {
  status: number;
  body: Body;
}

// ---- 月の計算（`YYYY-MM`） ----

function monthOf(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function shiftMonth(month: string, delta: number): string {
  const [year, mon] = month.split('-').map(Number) as [number, number];
  const index = year * 12 + (mon - 1) + delta;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`;
}

function utcOf(month: string, day: number): number {
  const [year, mon] = month.split('-').map(Number) as [number, number];
  return Date.UTC(year, mon - 1, day, 3);
}

// ---- データ ----

// 費目の名前は言語ごと（`demoSamples.ts`）。それ以外は、言語によらず同じ
const CATEGORY_BASE = [
  { id: 'c1', icon: 'home', color: 'blue' },
  { id: 'c2', icon: 'cart', color: 'green' },
  { id: 'c3', icon: 'detergent', color: 'teal' },
  { id: 'c4', icon: 'bulb', color: 'yellow' },
  { id: 'c5', icon: 'utensils', color: 'orange' },
  { id: 'c6', icon: 'wifi', color: 'purple' },
  { id: 'c7', icon: 'more', color: 'gray' },
] as const;

function categoriesOf(sample: DemoSample) {
  return CATEGORY_BASE.map((base, index) => ({
    ...base,
    name: sample.categoryNames[index] as string,
    sortOrder: index + 1,
    archivedAt: null,
  }));
}

interface Cap {
  memberId: string;
  capMinor: number;
}
interface Rule {
  /** 自分 : 相手（1万分率） */
  shares: [number, number];
  cap: Cap | null;
}
// 費目ごとの負担割合。外食だけ、自分が月1万円まで全額を負担し、超えた分は相手が負担する
const RULES: Record<string, Rule> = {
  c1: { shares: [7000, 3000], cap: null },
  c2: { shares: [5000, 5000], cap: null },
  c3: { shares: [5000, 5000], cap: null },
  c4: { shares: [6000, 4000], cap: null },
  c5: { shares: [0, 10000], cap: { memberId: ME, capMinor: 10000 } },
  c6: { shares: [5000, 5000], cap: null },
  c7: { shares: [5000, 5000], cap: null },
};

// [日（1〜28）, 品名（言語ごとの文言は `demoSamples.ts`）, 費目, 金額, 支払った人]
type Row = [number, DemoItem, string, number, string];
const ROWS_THIS_MONTH: Row[] = [
  [1, 'rent', 'c1', 98000, ME],
  [3, 'supermarket', 'c2', 4280, PARTNER],
  [5, 'drugstore', 'c3', 2860, ME],
  [8, 'utilities', 'c4', 11400, PARTNER],
  [9, 'lunch', 'c5', 3600, ME],
  [12, 'internet', 'c6', 5200, PARTNER],
  [15, 'supermarket', 'c2', 6150, ME],
  [18, 'dinner', 'c5', 7800, PARTNER],
  [22, 'homeStore', 'c3', 3480, PARTNER],
  [24, 'supermarket', 'c2', 5320, ME],
];
const ROWS_LAST_MONTH: Row[] = [
  [1, 'rent', 'c1', 98000, ME],
  [4, 'supermarket', 'c2', 5870, PARTNER],
  [7, 'drugstore', 'c3', 3120, ME],
  [10, 'utilities', 'c4', 9800, PARTNER],
  [13, 'lunch', 'c5', 4400, ME],
  [16, 'supermarket', 'c2', 7320, ME],
  [20, 'internet', 'c6', 5200, PARTNER],
  [26, 'dinner', 'c5', 6900, PARTNER],
  [28, 'supermarket', 'c2', 4160, PARTNER],
];
const ROWS_TWO_MONTHS_AGO: Row[] = [
  [1, 'rent', 'c1', 98000, ME],
  [6, 'supermarket', 'c2', 6480, ME],
  [11, 'utilities', 'c4', 8700, PARTNER],
  [14, 'internet', 'c6', 5200, PARTNER],
  [19, 'dinner', 'c5', 9200, ME],
  [25, 'supermarket', 'c2', 5040, PARTNER],
];

interface Allocation {
  memberId: string;
  burdenMinor: number;
  shareBasisPoints: number | null;
}
interface DemoExpense {
  id: string;
  expenseDate: string;
  targetMonth: string;
  description: string;
  amountMinor: number;
  categoryId: string;
  payerMemberId: string;
  createdByMemberId: string;
  recurringExpenseId: null;
  splitMethod: 'category';
  allocations: Allocation[];
  createdAt: number;
  updatedAt: number;
}

/**
 * 1件の支出を、費目の負担割合（と上限額）で、自分・相手の負担額に分ける。`capUsed` は、同じ費目のそれまでの合計
 * （上限額は、月の費目の合計に対する）。端数は、自分に1円ずつ寄せる。
 */
function allocate(categoryId: string, amount: number, capUsed: number): [number, number] {
  const rule = RULES[categoryId] as Rule;
  const split = (value: number): [number, number] => {
    const mine = Math.floor((value * rule.shares[0]) / 10000);
    return [mine, value - mine];
  };
  if (rule.cap === null) return split(amount);
  const capped = Math.max(0, Math.min(amount, rule.cap.capMinor - capUsed));
  const [mineExcess, partnerExcess] = split(amount - capped);
  return rule.cap.memberId === ME ? [capped + mineExcess, partnerExcess] : [mineExcess, capped + partnerExcess];
}

function buildExpenses(sample: DemoSample, month: string, rows: Row[], lastDay: number): DemoExpense[] {
  // 日付の古い順に並べて、費目ごとの合計を足しながら、負担額を決める。そのあと、新しい順にして返す
  const sorted = rows
    .map(([day, ...rest], index) => ({ day: Math.min(lastDay, Math.max(1, Math.ceil((day * lastDay) / 28))), rest, index }))
    .sort((a, b) => a.day - b.day || a.index - b.index);
  const used = new Map<string, number>();
  const expenses = sorted.map(({ day, rest, index }): DemoExpense => {
    const [item, categoryId, amountMinor, payerMemberId] = rest as [DemoItem, string, number, string];
    const before = used.get(categoryId) ?? 0;
    used.set(categoryId, before + amountMinor);
    const [mine, partner] = allocate(categoryId, amountMinor, before);
    return {
      id: `demo-e-${month}-${index + 1}`,
      expenseDate: `${month}-${String(day).padStart(2, '0')}`,
      targetMonth: month,
      description: sample.items[item],
      amountMinor,
      categoryId,
      payerMemberId,
      createdByMemberId: payerMemberId,
      recurringExpenseId: null,
      splitMethod: 'category',
      allocations: [
        { memberId: ME, burdenMinor: mine, shareBasisPoints: null },
        { memberId: PARTNER, burdenMinor: partner, shareBasisPoints: null },
      ],
      createdAt: utcOf(month, day),
      updatedAt: utcOf(month, day),
    };
  });
  return expenses.reverse();
}

interface MonthData {
  month: string;
  closed: boolean;
  /** 月の一覧の状態 */
  status: 'open' | 'unsettled' | 'settled';
  /** 締めた月の送金の状態 */
  transfer: 'pending' | 'settled' | null;
  expenses: DemoExpense[];
}

function buildWorld(now: Date, locale: Locale) {
  const sample = SAMPLES[locale];
  const current = monthOf(now);
  const last = shiftMonth(current, -1);
  const first = shiftMonth(current, -2);
  const months: MonthData[] = [
    { month: first, closed: true, status: 'settled', transfer: 'settled', expenses: buildExpenses(sample, first, ROWS_TWO_MONTHS_AGO, 28) },
    { month: last, closed: true, status: 'unsettled', transfer: 'pending', expenses: buildExpenses(sample, last, ROWS_LAST_MONTH, 28) },
    // 今月の支出は、今日までの日付に収める
    { month: current, closed: false, status: 'open', transfer: null, expenses: buildExpenses(sample, current, ROWS_THIS_MONTH, now.getDate()) },
  ];
  return { locale, sample, current, first, last, months };
}

type World = ReturnType<typeof buildWorld>;

function memberList(world: World) {
  return [
    {
      id: ME,
      displayName: world.sample.meName,
      color: 'pink',
      avatarText: null,
      status: 'active',
      historyFromMonth: world.first,
      leaveRequestedMonth: null,
      expenseEndMonth: null,
      leaveEffective: false,
      isMe: true,
    },
    {
      id: PARTNER,
      displayName: world.sample.partnerName,
      color: 'blue',
      avatarText: null,
      status: 'active',
      historyFromMonth: world.first,
      leaveRequestedMonth: null,
      expenseEndMonth: null,
      leaveEffective: false,
      isMe: false,
    },
  ];
}

function groupBody(world: World) {
  return {
    id: DEMO_GROUP_ID,
    name: world.sample.groupName,
    currencyCode: world.sample.currencyCode,
    currencyMinorUnit: world.sample.currencyMinorUnit,
    timezone: world.sample.timezone,
    createdAt: utcOf(world.first, 1),
    memberId: ME,
    currencyLocked: true,
    leaveDeletesGroup: false,
    seatedMembers: 2,
    maxMembers: 5,
    canInvite: true,
    members: memberList(world),
  };
}

function groupListItem(world: World) {
  return {
    id: DEMO_GROUP_ID,
    name: world.sample.groupName,
    currencyCode: world.sample.currencyCode,
    currencyMinorUnit: world.sample.currencyMinorUnit,
    timezone: world.sample.timezone,
    createdAt: utcOf(world.first, 1),
    memberId: ME,
    memberStatus: 'active',
    historyFromMonth: world.first,
    leaveRequestedMonth: null,
    expenseEndMonth: null,
  };
}

function monthView(world: World, month: MonthData) {
  const paid: Record<string, number> = { [ME]: 0, [PARTNER]: 0 };
  const burden: Record<string, number> = { [ME]: 0, [PARTNER]: 0 };
  const totals = new Map<string, { total: number; mine: number; partner: number }>();
  for (const expense of month.expenses) {
    paid[expense.payerMemberId] = (paid[expense.payerMemberId] ?? 0) + expense.amountMinor;
    const mine = expense.allocations[0]?.burdenMinor ?? 0;
    const partner = expense.allocations[1]?.burdenMinor ?? 0;
    burden[ME] = (burden[ME] ?? 0) + mine;
    burden[PARTNER] = (burden[PARTNER] ?? 0) + partner;
    const row = totals.get(expense.categoryId) ?? { total: 0, mine: 0, partner: 0 };
    totals.set(expense.categoryId, { total: row.total + expense.amountMinor, mine: row.mine + mine, partner: row.partner + partner });
  }
  const categories = categoriesOf(world.sample).flatMap((category) => {
    const row = totals.get(category.id);
    if (row === undefined) return [];
    return [
      {
        categoryId: category.id,
        totalMinor: row.total,
        burdens: [
          { memberId: ME, burdenMinor: row.mine },
          { memberId: PARTNER, burdenMinor: row.partner },
        ],
      },
    ];
  });
  const members = [
    { id: ME, name: world.sample.meName },
    { id: PARTNER, name: world.sample.partnerName },
  ].map(({ id, name }) => {
    const difference = (paid[id] ?? 0) - (burden[id] ?? 0);
    return {
      memberId: id,
      displayName: name,
      paidMinor: paid[id] ?? 0,
      burdenMinor: burden[id] ?? 0,
      differenceMinor: difference,
      carriedInMinor: 0,
      netMinor: difference,
    };
  });
  // 払いすぎた人へ、足りない人から送る（2人のとき1件）
  const creditor = members.find((member) => member.netMinor > 0);
  const debtor = members.find((member) => member.netMinor < 0);
  const transfers: Body[] = [];
  if (creditor && debtor) {
    const common = { fromMemberId: debtor.memberId, toMemberId: creditor.memberId, amountMinor: creditor.netMinor };
    if (!month.closed) transfers.push(common);
    else {
      const settled = month.transfer === 'settled';
      transfers.push({
        id: `demo-t-${month.month}`,
        ...common,
        status: month.transfer,
        settledAt: settled ? utcOf(shiftMonth(month.month, 1), 2) : null,
        carriedAt: null,
        processedByMemberId: settled ? ME : null,
        canCarry: !settled,
      });
    }
  }
  return {
    month: month.month,
    closed: month.closed,
    closing: month.closed
      ? {
          id: `demo-cl-${month.month}`,
          closedAt: utcOf(shiftMonth(month.month, 1), 1),
          closedByMemberId: ME,
          processed: month.transfer === 'settled',
        }
      : null,
    totalMinor: month.expenses.reduce((sum, expense) => sum + expense.amountMinor, 0),
    members,
    categories,
    transfers,
    close: month.closed ? { closable: false, reason: 'month_closed' } : { closable: true, deletesGroup: false },
  };
}

function sharesView(world: World, month: MonthData) {
  return {
    month: month.month,
    closed: month.closed,
    editable: !month.closed,
    memberIds: [ME, PARTNER],
    categories: categoriesOf(world.sample).map((category) => {
      const rule = RULES[category.id] as Rule;
      return {
        categoryId: category.id,
        sourceMonth: world.first,
        shares: [
          { memberId: ME, basisPoints: rule.shares[0] },
          { memberId: PARTNER, basisPoints: rule.shares[1] },
        ],
        cap: rule.cap,
        archived: false,
        memberChangedAt: null,
        memberChangeKind: null,
      };
    }),
  };
}

// 毎月の固定費（家賃・ネット回線などは費目の負担割合どおり。動画配信・音楽配信は2人で均等）
function recurringList(world: World) {
  const make = (
    id: string,
    item: DemoItem,
    amountMinor: number,
    categoryId: string,
    payerMemberId: string,
    split: Body,
    dayOfMonth: number,
  ) => ({
    id,
    description: world.sample.items[item],
    amountMinor,
    categoryId,
    categoryArchived: false,
    payerMemberId,
    split,
    dayOfMonth,
    startMonth: world.first,
    endMonth: null,
    pausedAt: null,
    pausedReason: null,
  });
  const equal = { method: 'equal', memberIds: [ME, PARTNER] };
  return [
    make('demo-r1', 'rent', 98000, 'c1', ME, { method: 'category' }, 1),
    make('demo-r2', 'internet', 5200, 'c6', PARTNER, { method: 'category' }, 12),
    make('demo-r3', 'water', 3200, 'c4', PARTNER, { method: 'category' }, 15),
    make('demo-r4', 'video', 1490, 'c7', ME, equal, 20),
    make('demo-r5', 'music', 980, 'c7', ME, equal, 20),
    make('demo-r6', 'subscription', 2980, 'c3', ME, { method: 'category' }, 25),
  ];
}

// ---- ルーティング ----

const NOT_FOUND: Reply = { status: 404, body: { error: 'not_found' } };
const DEMO_REFUSED: Reply = { status: 403, body: { error: 'demo_mode' } };

/** `url` から、パスとクエリを取り出す（RNの `URL` に頼らない）。 */
function parse(url: string): { segments: string[]; params: Record<string, string> } {
  const withoutOrigin = url.replace(/^https?:\/\/[^/]+/, '');
  const [path = '', query = ''] = withoutOrigin.split('?');
  const params: Record<string, string> = {};
  for (const pair of query.split('&')) {
    if (pair === '') continue;
    const [key = '', value = ''] = pair.split('=');
    params[decodeURIComponent(key)] = decodeURIComponent(value);
  }
  return { segments: path.split('/').filter(Boolean), params };
}

function route(world: World, method: string, url: string): Reply {
  if (method !== 'GET') return DEMO_REFUSED;
  const { segments, params } = parse(url);
  if (segments.length === 1 && segments[0] === 'groups') return { status: 200, body: { groups: [groupListItem(world)] } };
  if (segments[0] !== 'groups' || segments[1] !== DEMO_GROUP_ID) return NOT_FOUND;
  const rest = segments.slice(2).join('/');
  const monthNamed = (name: string | undefined) => world.months.find((item) => item.month === name);
  if (rest === '') return { status: 200, body: { group: groupBody(world) } };
  if (rest === 'months') {
    return {
      status: 200,
      body: { currentMonth: world.current, months: world.months.map(({ month, status }) => ({ month, status })) },
    };
  }
  if (/^months\/\d{4}-\d{2}\/summary$/.test(rest)) {
    const month = monthNamed(segments[3]);
    return month ? { status: 200, body: monthView(world, month) } : NOT_FOUND;
  }
  if (/^months\/\d{4}-\d{2}\/category-shares$/.test(rest)) {
    const month = monthNamed(segments[3]);
    return month ? { status: 200, body: sharesView(world, month) } : NOT_FOUND;
  }
  if (rest === 'expenses') {
    const month = monthNamed(params.month);
    return month ? { status: 200, body: { month: month.month, closed: month.closed, expenses: month.expenses } } : NOT_FOUND;
  }
  if (rest === 'categories') return { status: 200, body: { categories: categoriesOf(world.sample) } };
  if (rest === 'recurring-expenses') return { status: 200, body: { recurringExpenses: recurringList(world) } };
  if (rest === 'invites') return { status: 200, body: { invites: [] } };
  return NOT_FOUND;
}

/**
 * アプリの `fetch` の代わり。応答は、すぐ返す。データは、作った時点の今日を基準にする（デモに入るたびに、作り直す）。
 * 見本の言語は、画面の言語（`getLocale()`）。デモのあいだに端末の言語が変わったら、次の通信で、その言語で作り直す
 * （日付は、作った時点のまま）。`GET` 以外は、断る（上の説明）。
 */
export function createDemoFetch(options: { now?: () => Date } = {}): ApiFetchLike {
  const at = (options.now ?? (() => new Date()))();
  let world = buildWorld(at, getLocale());
  return (url, init) => {
    if (world.locale !== getLocale()) world = buildWorld(at, getLocale());
    const { status, body } = route(world, init.method, url);
    return Promise.resolve({ ok: status >= 200 && status < 300, status, json: async () => body });
  };
}
