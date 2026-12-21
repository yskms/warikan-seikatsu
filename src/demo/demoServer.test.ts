// デモの偽のサーバー（`demoServer.ts`）のテスト。`npm test` で実行する。応答を、**実際のRepositoryに通して**、アプリが読める形で
// あること（形の違う応答は `invalid-response` になる）と、数字が画面の中で食い違わないこと、月が今日を基準に作られること、
// 書き込みを断ることを確かめる。
/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { setLocale } from '../i18n/index.ts';
import { AuthError } from '../repositories/authError.ts';
import { createCategoryRepository } from '../repositories/categoryRepository.ts';
import { createCategorySharesRepository } from '../repositories/categorySharesRepository.ts';
import { createExpenseRepository, ExpenseRejectedError } from '../repositories/expenseRepository.ts';
import { createGroupRepository, GroupRejectedError } from '../repositories/groupRepository.ts';
import { createInviteRepository } from '../repositories/inviteRepository.ts';
import { createMonthRepository } from '../repositories/monthRepository.ts';
import { createRecurringRepository } from '../repositories/recurringRepository.ts';
import { createSettlementRepository } from '../repositories/settlementRepository.ts';
import { DEMO_SESSION } from './demoMode.ts';
import { createDemoFetch, DEMO_GROUP_ID, shiftMonth } from './demoServer.ts';

function setup(now: Date) {
  const fetchImpl = createDemoFetch({ now: () => now });
  return {
    fetchImpl,
    groups: createGroupRepository(fetchImpl),
    months: createMonthRepository(fetchImpl),
    expenses: createExpenseRepository(fetchImpl),
    categories: createCategoryRepository(fetchImpl),
    shares: createCategorySharesRepository(fetchImpl),
    recurring: createRecurringRepository(fetchImpl),
    invites: createInviteRepository(fetchImpl),
    settlements: createSettlementRepository(fetchImpl),
  };
}

// 2026-12-17（今月は12月）
const NOW = new Date(2026, 11, 17, 12);

describe('shiftMonth', () => {
  it('年をまたいで月を動かす', () => {
    assert.equal(shiftMonth('2026-12', 1), '2027-01');
    assert.equal(shiftMonth('2027-01', -1), '2026-12');
    assert.equal(shiftMonth('2027-01', -2), '2026-11');
    assert.equal(shiftMonth('2026-03', 0), '2026-03');
  });
});

describe('偽のサーバー: 読み込みが、アプリのRepositoryで読める', () => {
  it('グループの一覧・情報・メンバー', async () => {
    const { groups } = setup(NOW);
    const list = await groups.list(DEMO_SESSION);
    assert.equal(list.length, 1);
    assert.equal(list[0]?.id, DEMO_GROUP_ID);
    const group = await groups.get(DEMO_SESSION, DEMO_GROUP_ID);
    assert.equal(group.members.length, 2);
    assert.equal(group.members.filter((member) => member.isMe).length, 1);
    assert.equal(group.memberId, group.members.find((member) => member.isMe)?.id);
    assert.equal(group.leaveDeletesGroup, false);
  });

  it('月の一覧は、今日を基準にした3か月（先々月・先月・今月）', async () => {
    const { months } = setup(NOW);
    const list = await months.list(DEMO_SESSION, DEMO_GROUP_ID);
    assert.equal(list.currentMonth, '2026-12');
    assert.deepEqual(
      list.months.map((item) => [item.month, item.status]),
      [
        ['2026-10', 'settled'],
        ['2026-11', 'unsettled'],
        ['2026-12', 'open'],
      ],
    );
  });

  it('年をまたぐときも、今月・先月・先々月になる', async () => {
    const { months } = setup(new Date(2027, 0, 2, 9));
    const list = await months.list(DEMO_SESSION, DEMO_GROUP_ID);
    assert.equal(list.currentMonth, '2027-01');
    assert.deepEqual(
      list.months.map((item) => item.month),
      ['2026-11', '2026-12', '2027-01'],
    );
  });

  it('どの月も、集計・支出・負担割合が読め、数字が食い違わない', async () => {
    const { months, expenses, shares } = setup(NOW);
    for (const { month, status } of (await months.list(DEMO_SESSION, DEMO_GROUP_ID)).months) {
      const summary = await months.summary(DEMO_SESSION, DEMO_GROUP_ID, month);
      const list = await expenses.list(DEMO_SESSION, DEMO_GROUP_ID, month);
      const split = await shares.get(DEMO_SESSION, DEMO_GROUP_ID, month);
      assert.equal(summary.month, month);
      assert.equal(summary.closed, status !== 'open');
      assert.equal(list.closed, summary.closed);
      assert.equal(split.editable, status === 'open');
      // 総額は支出の合計、費目の合計の合計、負担額の合計、支払った額の合計が、すべて等しい
      const total = list.expenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
      assert.equal(summary.totalMinor, total);
      assert.equal(summary.categories.reduce((sum, category) => sum + category.totalMinor, 0), total);
      assert.equal(summary.members.reduce((sum, member) => sum + member.burdenMinor, 0), total);
      assert.equal(summary.members.reduce((sum, member) => sum + member.paidMinor, 0), total);
      for (const category of summary.categories) {
        assert.equal(category.burdens.reduce((sum, burden) => sum + burden.burdenMinor, 0), category.totalMinor);
      }
      // 送金は、1件。払いすぎた人の差額と同じ額で、送る人は足りない人
      assert.equal(summary.transfers.length, 1);
      const transfer = summary.transfers[0];
      const creditor = summary.members.find((member) => member.netMinor > 0);
      assert.equal(transfer?.toMemberId, creditor?.memberId);
      assert.equal(transfer?.amountMinor, creditor?.netMinor);
      // 支出の日付は、その月の中。新しい順
      for (const expense of list.expenses) assert.equal(expense.expenseDate.slice(0, 7), month);
      const dates = list.expenses.map((expense) => expense.expenseDate);
      assert.deepEqual(dates, [...dates].sort().reverse());
    }
  });

  it('今月の支出は、今日までの日付に収まる（月の初めでも、先の日付が出ない）', async () => {
    for (const today of [1, 2, 9, 17, 28, 31]) {
      const { expenses } = setup(new Date(2026, 11, today, 12));
      const list = await expenses.list(DEMO_SESSION, DEMO_GROUP_ID, '2026-12');
      assert.ok(list.expenses.length > 0);
      for (const expense of list.expenses) {
        assert.ok(Number(expense.expenseDate.slice(8)) <= today, `${expense.expenseDate} は、${today}日より先`);
        assert.ok(Number(expense.expenseDate.slice(8)) >= 1);
      }
    }
  });

  it('締めた月: 先々月は精算済み、先月は精算の操作が出る（未処理）', async () => {
    const { months } = setup(NOW);
    const settled = (await months.summary(DEMO_SESSION, DEMO_GROUP_ID, '2026-10')).transfers[0];
    const pending = (await months.summary(DEMO_SESSION, DEMO_GROUP_ID, '2026-11')).transfers[0];
    assert.deepEqual([settled?.kind, settled?.kind === 'closed' ? settled.status : null], ['closed', 'settled']);
    assert.deepEqual(
      [pending?.kind, pending?.kind === 'closed' ? pending.status : null, pending?.kind === 'closed' ? pending.canCarry : null],
      ['closed', 'pending', true],
    );
  });

  it('今月は、締められる（確認のシートまで見せる）', async () => {
    const { months } = setup(NOW);
    const summary = await months.summary(DEMO_SESSION, DEMO_GROUP_ID, '2026-12');
    assert.deepEqual(summary.close, { closable: true, deletesGroup: false });
    assert.equal(summary.closing, null);
  });

  it('編集のシートが開ける: 支出1件が、負担額つきで読める', async () => {
    const { expenses } = setup(NOW);
    const list = await expenses.list(DEMO_SESSION, DEMO_GROUP_ID, '2026-12');
    const target = list.expenses[0];
    assert.ok(target);
    const detail = await expenses.get(DEMO_SESSION, DEMO_GROUP_ID, '2026-12', target.id);
    assert.ok(detail);
    assert.equal(detail.allocations.length, 2);
    assert.equal(
      detail.allocations.reduce((sum, allocation) => sum + allocation.burdenMinor, 0),
      detail.amountMinor,
    );
  });

  it('外食の上限額: 自分が1万円まで全額、超えた分は相手が負担する', async () => {
    const { months } = setup(NOW);
    const summary = await months.summary(DEMO_SESSION, DEMO_GROUP_ID, '2026-12');
    const eatingOut = summary.categories.find((category) => category.categoryId === 'c5');
    // 今月の外食は、3,600円と7,800円（合計11,400円）。上限1万円まで、自分。残り1,400円は、相手
    assert.equal(eatingOut?.totalMinor, 11400);
    assert.deepEqual(
      eatingOut?.burdens.map((burden) => burden.burdenMinor),
      [10000, 1400],
    );
  });

  it('費目・固定費・負担割合・招待', async () => {
    const { categories, recurring, shares, invites } = setup(NOW);
    assert.equal((await categories.list(DEMO_SESSION, DEMO_GROUP_ID)).length, 7);
    assert.equal((await recurring.list(DEMO_SESSION, DEMO_GROUP_ID)).length, 6);
    const split = await shares.get(DEMO_SESSION, DEMO_GROUP_ID, '2026-12');
    assert.equal(split.categories.length, 7);
    assert.deepEqual(await invites.list(DEMO_SESSION, DEMO_GROUP_ID), []);
  });

  it('知らないグループ・月は、404（`invalid-request`）', async () => {
    const { months, expenses } = setup(NOW);
    await assert.rejects(months.list(DEMO_SESSION, 'other-group'), (error) => error instanceof AuthError && error.code === 'invalid-request');
    await assert.rejects(months.summary(DEMO_SESSION, DEMO_GROUP_ID, '2020-01'), (error) => error instanceof AuthError && error.code === 'invalid-request');
    await assert.rejects(expenses.list(DEMO_SESSION, DEMO_GROUP_ID, '2020-01'), (error) => error instanceof AuthError && error.code === 'invalid-request');
  });
});

describe('偽のサーバー: 書き込みは、すべて断る', () => {
  it('支出の登録・編集・削除は、403 demo_mode', async () => {
    const { expenses } = setup(NOW);
    const isDemoRefusal = (error: unknown) =>
      error instanceof ExpenseRejectedError && error.status === 403 && error.reason === 'demo_mode';
    await assert.rejects(
      expenses.create(DEMO_SESSION, DEMO_GROUP_ID, {
        id: 'x',
        expenseDate: '2026-12-01',
        targetMonth: '2026-12',
        amountMinor: 100,
        categoryId: 'c1',
        payerMemberId: 'demo-m1',
        split: { method: 'category' },
      } as never),
      isDemoRefusal,
    );
    await assert.rejects(expenses.update(DEMO_SESSION, 'e', { description: 'x' } as never), isDemoRefusal);
    await assert.rejects(expenses.remove(DEMO_SESSION, 'e'), isDemoRefusal);
  });

  it('グループの変更・精算・招待も、断る', async () => {
    const { groups, settlements, invites, fetchImpl } = setup(NOW);
    await assert.rejects(
      groups.requestLeave(DEMO_SESSION, DEMO_GROUP_ID),
      (error) => error instanceof GroupRejectedError && error.status === 403,
    );
    await assert.rejects(settlements.settle(DEMO_SESSION, 'demo-t-2026-11'));
    await assert.rejects(invites.create(DEMO_SESSION, DEMO_GROUP_ID));
    // どの方法でも、`GET` 以外は断る
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE'] as const) {
      const response = await fetchImpl('https://example.invalid/groups/demo-group/months', {
        method,
        headers: {},
        credentials: 'omit',
        signal: new AbortController().signal,
      });
      assert.equal(response.status, 403);
      assert.deepEqual(await response.json(), { error: 'demo_mode' });
    }
  });
});

describe('偽のサーバー: 英語の見本', () => {
  // 英語は、金額の数字を日本語と同じにして、ドル（小数2桁）として出す（`demoSamples.ts`）。言語は、画面の言語に従う
  async function inEnglish<T>(run: (env: ReturnType<typeof setup>) => Promise<T>): Promise<T> {
    setLocale('en');
    try {
      return await run(setup(NOW));
    } finally {
      setLocale('ja');
    }
  }

  it('グループ・メンバー・費目・固定費が英語で、通貨は米ドル', async () => {
    await inEnglish(async ({ groups, categories, recurring }) => {
      const group = await groups.get(DEMO_SESSION, DEMO_GROUP_ID);
      assert.equal(group.name, 'Our household');
      assert.equal(group.currencyCode, 'USD');
      assert.equal(group.currencyMinorUnit, 2);
      assert.deepEqual(
        group.members.map((member) => member.displayName),
        ['Alex', 'Jamie'],
      );
      const list = await categories.list(DEMO_SESSION, DEMO_GROUP_ID);
      assert.equal(list[0]?.name, 'Rent');
      assert.equal(list.length, 7);
      const items = await recurring.list(DEMO_SESSION, DEMO_GROUP_ID);
      assert.equal(items[0]?.description, 'Rent');
    });
  });

  it('支出の内容も英語で、日本語の文字が混ざらない', async () => {
    await inEnglish(async ({ months, expenses }) => {
      for (const { month } of (await months.list(DEMO_SESSION, DEMO_GROUP_ID)).months) {
        const list = await expenses.list(DEMO_SESSION, DEMO_GROUP_ID, month);
        assert.ok(list.expenses.length > 0);
        for (const expense of list.expenses) assert.doesNotMatch(expense.description ?? '', /[\u3040-\u30ff\u4e00-\u9fff]/);
      }
    });
  });

  it('金額は、日本語と同じ数字（外食の上限額も同じ計算）', async () => {
    await inEnglish(async ({ months }) => {
      const summary = await months.summary(DEMO_SESSION, DEMO_GROUP_ID, '2026-12');
      const eatingOut = summary.categories.find((category) => category.categoryId === 'c5');
      assert.deepEqual(
        eatingOut?.burdens.map((burden) => burden.burdenMinor),
        [10000, 1400],
      );
    });
  });

  it('デモのあいだに言語が変わったら、次の通信から、その言語になる', async () => {
    const { groups } = setup(NOW);
    try {
      setLocale('en');
      assert.equal((await groups.get(DEMO_SESSION, DEMO_GROUP_ID)).name, 'Our household');
      setLocale('ja');
      assert.equal((await groups.get(DEMO_SESSION, DEMO_GROUP_ID)).name, 'ふたりの生活費');
    } finally {
      setLocale('ja');
    }
  });
});
