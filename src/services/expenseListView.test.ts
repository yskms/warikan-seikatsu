// 支出の一覧の絞り込み・並べ替えのテスト。`npm test` で実行する。行を選ぶ・並べることだけを確かめる（金額の合計は出さない）。
/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  buildExpenseFilterOptions,
  DEFAULT_EXPENSE_SORT,
  EXPENSE_SORT_OPTIONS,
  expenseCountText,
  expenseSortLabel,
  filterExpenseRows,
  isExpenseFilterActive,
  NO_EXPENSE_FILTER,
  pruneExpenseFilter,
  showFilterGroup,
  showSortButton,
  sortExpenseRows,
  toggleFilterId,
} from './expenseListView.ts';
import { memberLookup, type ExpenseRow } from './homeView.ts';
import type { GroupDetail, GroupMember } from '../domain/group.ts';

const member = (id: string, displayName: string): GroupMember => ({
  id,
  displayName,
  color: 'pink',
  avatarText: null,
  status: 'active',
  historyFromMonth: '2026-10',
  leaveRequestedMonth: null,
  expenseEndMonth: null,
  leaveEffective: false,
  isMe: id === 'm1',
});

const members = [member('m1', 'あなた'), member('m2', '彼女')];
const lookup = memberLookup({ members } as Pick<GroupDetail, 'members'>);
const memberIds = members.map((item) => item.id);

const categories = [
  { id: 'c1', name: '食費', color: 'green' },
  { id: 'c2', name: '日用品', color: 'blue' },
  { id: 'c3', name: '光熱費', color: 'yellow' },
];

const row = (id: string, patch: Partial<ExpenseRow> = {}): ExpenseRow => ({
  id,
  categoryId: 'c1',
  payerMemberId: 'm1',
  amountMinor: 1000,
  title: id,
  subtitle: '',
  icon: 'cart',
  color: 'green',
  amountText: '',
  badges: [],
  ...patch,
});

const ids = (rows: readonly ExpenseRow[]) => rows.map((item) => item.id);

describe('支出の一覧の並べ替え', () => {
  // サーバーの並び（日付の新しい順）。金額は、a=300, b=500, c=300, d=100
  const rows = [
    row('a', { amountMinor: 300 }),
    row('b', { amountMinor: 500 }),
    row('c', { amountMinor: 300 }),
    row('d', { amountMinor: 100 }),
  ];

  it('既定は、日付の新しい順（サーバーの並びのまま）', () => {
    assert.equal(DEFAULT_EXPENSE_SORT, 'date-desc');
    assert.deepEqual(ids(sortExpenseRows(rows, 'date-desc')), ['a', 'b', 'c', 'd']);
  });

  it('日付の古い順は、サーバーの並びの逆', () => {
    assert.deepEqual(ids(sortExpenseRows(rows, 'date-asc')), ['d', 'c', 'b', 'a']);
  });

  it('金額の高い順・低い順。金額が同じ行は、サーバーの並びのまま', () => {
    assert.deepEqual(ids(sortExpenseRows(rows, 'amount-desc')), ['b', 'a', 'c', 'd']);
    assert.deepEqual(ids(sortExpenseRows(rows, 'amount-asc')), ['d', 'a', 'c', 'b']);
  });

  it('元の配列を変えない', () => {
    const before = ids(rows);
    for (const option of EXPENSE_SORT_OPTIONS) sortExpenseRows(rows, option.value);
    assert.deepEqual(ids(rows), before);
  });

  it('選べる並びは4つで、表示の文言を引ける', () => {
    assert.deepEqual(
      EXPENSE_SORT_OPTIONS.map((option) => option.label),
      ['日付の新しい順', '日付の古い順', '金額の高い順', '金額の低い順'],
    );
    assert.equal(expenseSortLabel('amount-desc'), '金額の高い順');
  });
});

describe('支出の一覧の絞り込み', () => {
  const rows = [
    row('a', { categoryId: 'c1', payerMemberId: 'm1' }),
    row('b', { categoryId: 'c2', payerMemberId: 'm2' }),
    row('c', { categoryId: 'c1', payerMemberId: 'm2' }),
    row('d', { categoryId: 'c3', payerMemberId: 'm1' }),
  ];

  it('選んでいなければ、全件', () => {
    assert.deepEqual(ids(filterExpenseRows(rows, NO_EXPENSE_FILTER)), ['a', 'b', 'c', 'd']);
    assert.equal(isExpenseFilterActive(NO_EXPENSE_FILTER), false);
  });

  it('費目は、選んだもののどれか', () => {
    const filter = { categoryIds: ['c1', 'c3'], payerIds: [] };
    assert.deepEqual(ids(filterExpenseRows(rows, filter)), ['a', 'c', 'd']);
    assert.equal(isExpenseFilterActive(filter), true);
  });

  it('支払った人は、選んだ人のどれか', () => {
    assert.deepEqual(ids(filterExpenseRows(rows, { categoryIds: [], payerIds: ['m2'] })), ['b', 'c']);
    assert.deepEqual(ids(filterExpenseRows(rows, { categoryIds: [], payerIds: ['m1', 'm2'] })), ['a', 'b', 'c', 'd']);
  });

  it('費目と支払った人の両方を選ぶと、両方に当てはまる行だけ', () => {
    assert.deepEqual(ids(filterExpenseRows(rows, { categoryIds: ['c1'], payerIds: ['m2'] })), ['c']);
  });

  it('当てはまる行が無ければ、空', () => {
    assert.deepEqual(filterExpenseRows(rows, { categoryIds: ['c3'], payerIds: ['m2'] }), []);
  });

  it('絞り込んだあとに並べ替えても、行は増減しない', () => {
    const filtered = filterExpenseRows(rows, { categoryIds: ['c1'], payerIds: [] });
    assert.deepEqual(ids(sortExpenseRows(filtered, 'date-asc')), ['c', 'a']);
  });

  it('選択のつけ外し', () => {
    assert.deepEqual(toggleFilterId([], 'c1'), ['c1']);
    assert.deepEqual(toggleFilterId(['c1'], 'c2'), ['c1', 'c2']);
    assert.deepEqual(toggleFilterId(['c1', 'c2'], 'c1'), ['c2']);
  });
});

describe('絞り込みの選択肢', () => {
  it('その月の行にある費目・支払った人だけ。費目は一覧の並び、人はメンバーの並び', () => {
    const rows = [
      row('a', { categoryId: 'c3', payerMemberId: 'm2' }),
      row('b', { categoryId: 'c1', payerMemberId: 'm1' }),
      row('c', { categoryId: 'c3', payerMemberId: 'm1' }),
    ];
    const options = buildExpenseFilterOptions(rows, categories, memberIds, lookup);
    assert.deepEqual(options.categories, [
      { id: 'c1', label: '食費', color: 'green' },
      { id: 'c3', label: '光熱費', color: 'yellow' },
    ]);
    assert.deepEqual(options.payers, [
      { id: 'm1', label: 'あなた' },
      { id: 'm2', label: '彼女' },
    ]);
  });

  it('一覧に無い費目・メンバーも、行に出ている名前で、末尾に1つずつ足す', () => {
    const rows = [
      row('a', { categoryId: 'zzz', payerMemberId: 'm9' }),
      row('b', { categoryId: 'zzz', payerMemberId: 'm9' }),
      row('c', { categoryId: 'c1', payerMemberId: 'm1' }),
    ];
    const options = buildExpenseFilterOptions(rows, categories, memberIds, lookup);
    assert.deepEqual(options.categories.map((option) => option.label), ['食費', '不明な費目']);
    assert.deepEqual(options.payers.map((option) => option.id), ['m1', 'm9']);
    assert.equal(options.payers[1]?.label, '不明なメンバー');
  });

  it('行が無ければ、選択肢も無い', () => {
    assert.deepEqual(buildExpenseFilterOptions([], categories, memberIds, lookup), { categories: [], payers: [] });
  });

  it('選択肢に無くなったIDを、選択から外す（外すものが無ければ、同じ値を返す）', () => {
    const options = buildExpenseFilterOptions([row('a', { categoryId: 'c1' }), row('b', { categoryId: 'c2' })], categories, memberIds, lookup);
    const same = { categoryIds: ['c1'], payerIds: ['m1'] };
    assert.equal(pruneExpenseFilter(same, options), same);
    assert.deepEqual(pruneExpenseFilter({ categoryIds: ['c1', 'c3'], payerIds: ['m2'] }, options), {
      categoryIds: ['c1'],
      payerIds: [],
    });
  });

  it('チップの欄は、選択肢が2つ以上あるときだけ出す。選んでいる欄は、選択肢が減っても出し続ける', () => {
    const one = [{ id: 'c1', label: '食費' }];
    const two = [...one, { id: 'c2', label: '日用品' }];
    assert.equal(showFilterGroup([], []), false);
    assert.equal(showFilterGroup(one, []), false);
    assert.equal(showFilterGroup(two, []), true);
    assert.equal(showFilterGroup(one, ['c1']), true);
  });
});

describe('支出の一覧の見出し', () => {
  it('並べ替えのボタンは、2件以上あるときだけ', () => {
    assert.equal(showSortButton(0), false);
    assert.equal(showSortButton(1), false);
    assert.equal(showSortButton(2), true);
  });

  it('件数は、絞り込み中だけ「12件中3件を表示」', () => {
    assert.equal(expenseCountText(12, 12, false), '12件');
    assert.equal(expenseCountText(12, 3, true), '12件中3件を表示');
    assert.equal(expenseCountText(12, 0, true), '12件中0件を表示');
  });

  it('長いダッシュを含まない', () => {
    const texts = [...EXPENSE_SORT_OPTIONS.map((option) => option.label), expenseCountText(2, 1, true)];
    for (const text of texts) assert.ok(!/[\u2014\u2015\u2E3A\u2E3B]/.test(text), text);
  });
});
