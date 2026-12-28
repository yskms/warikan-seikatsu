/// <reference types="node" />
// migration 0010（支出の金額・負担額をマイナスにできるようにする。テーブルの作り直し）の検査。
// 0001〜0009 を適用したDBに、支出・締めのデータを入れてから 0010 を適用し、データ・索引・外部キーが保たれることを確かめる
// （schema.test.ts は、最初から全部を適用したDBを見るので、「データがある状態での作り直し」は、ここで見る）。
// wrangler の経路ではなく node:sqlite で流す（外部キーは有効。`PRAGMA defer_foreign_keys` は、トランザクションの外では
// 効かないので、0010 の順序そのものが、違反を起こさないことも確かめる）。
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { workerDir } from './localDatabase.ts';

const migrationsDir = path.join(workerDir, 'migrations');
const files = readdirSync(migrationsDir)
  .filter((name) => name.endsWith('.sql'))
  .sort();

function apply(db: DatabaseSync, predicate: (name: string) => boolean): void {
  for (const name of files.filter(predicate)) db.exec(readFileSync(path.join(migrationsDir, name), 'utf8'));
}

const is0010 = (name: string) => name.startsWith('0010_');
const before0010 = (name: string) => name < '0010_';

/** 0009 までを適用して、支出と締めのデータを入れたDB。 */
function seededDatabase(): DatabaseSync {
  const db = new DatabaseSync(':memory:'); // 外部キーは、既定で有効
  apply(db, before0010);
  db.exec(`
    INSERT INTO users (id, created_at) VALUES ('u1', 1);
    INSERT INTO expense_groups (id, name, currency_code, currency_minor_unit, timezone, created_at)
      VALUES ('g1', 'ふたり', 'JPY', 0, 'Asia/Tokyo', 1), ('g2', 'べつ', 'JPY', 0, 'Asia/Tokyo', 1);
    INSERT INTO group_members (id, group_id, user_id, display_name, color, history_from_month, joined_at)
      VALUES ('a', 'g1', 'u1', 'あなた', 'pink', '2026-11', 1), ('b', 'g1', NULL, '相手', 'blue', '2026-11', 1),
             ('x', 'g2', NULL, '別の人', 'pink', '2026-11', 1);
    INSERT INTO categories (id, group_id, name, icon, color, created_at)
      VALUES ('c1', 'g1', '食費', 'cart', 'blue', 1), ('c2', 'g2', '食費', 'cart', 'blue', 1);
    INSERT INTO expenses (id, group_id, expense_date, target_month, description, amount_minor, category_id,
                          payer_member_id, created_by_member_id, split_method, created_at, updated_at)
      VALUES ('e1', 'g1', '2026-11-19', '2026-11', '夕食', 4280, 'c1', 'a', 'a', 'category', 1, 2),
             ('e2', 'g1', '2026-11-20', '2026-11', NULL, 1000, 'c1', 'b', 'a', 'equal', 3, 4),
             ('e3', 'g2', '2026-11-21', '2026-11', NULL, 500, 'c2', 'x', 'x', 'single', 5, 6);
    INSERT INTO expense_allocations (group_id, expense_id, member_id, burden_minor, share_basis_points)
      VALUES ('g1', 'e2', 'a', 500, NULL), ('g1', 'e2', 'b', 500, NULL), ('g2', 'e3', 'x', 500, NULL);
    INSERT INTO monthly_closings (id, group_id, target_month, currency_code, currency_minor_unit, data_version,
                                  closed_by_member_id, closed_at)
      VALUES ('m1', 'g1', '2026-10', 'JPY', 0, 1, 'a', 1);
    INSERT INTO closing_member_summaries (group_id, closing_id, member_id, display_name_snapshot, paid_minor,
                                          burden_minor, difference_minor, carried_in_minor, net_minor)
      VALUES ('g1', 'm1', 'a', 'あなた', 100000, 83000, 17000, 0, 17000), ('g1', 'm1', 'b', '相手', 45000, 62000, -17000, 0, -17000);
    INSERT INTO closing_category_burdens (group_id, closing_id, category_id, member_id, total_minor, burden_minor)
      VALUES ('g1', 'm1', 'c1', 'a', 145000, 83000), ('g1', 'm1', 'c1', 'b', 145000, 62000);
  `);
  return db;
}

const rows = (db: DatabaseSync, sql: string) => db.prepare(sql).all();

describe('migration 0010（支出の金額・負担額をマイナスにできるようにする）', () => {
  it('適用前は、マイナスの金額・負担額・支払額が入らない', () => {
    const db = seededDatabase();
    assert.throws(() =>
      db.exec(`INSERT INTO expenses (id, group_id, expense_date, target_month, amount_minor, category_id, payer_member_id,
                 created_by_member_id, split_method, created_at, updated_at)
               VALUES ('neg', 'g1', '2026-11-19', '2026-11', -3000, 'c1', 'a', 'a', 'category', 1, 1)`),
    );
    db.close();
  });

  it('既存の行が、そのまま残る（支出・負担額・締めの結果）', () => {
    const db = seededDatabase();
    const snapshot = {
      expenses: rows(db, 'SELECT * FROM expenses ORDER BY id'),
      allocations: rows(db, 'SELECT * FROM expense_allocations ORDER BY expense_id, member_id'),
      summaries: rows(db, 'SELECT * FROM closing_member_summaries ORDER BY closing_id, member_id'),
      burdens: rows(db, 'SELECT * FROM closing_category_burdens ORDER BY closing_id, category_id, member_id'),
    };
    apply(db, is0010);
    assert.deepEqual(rows(db, 'SELECT * FROM expenses ORDER BY id'), snapshot.expenses);
    assert.deepEqual(rows(db, 'SELECT * FROM expense_allocations ORDER BY expense_id, member_id'), snapshot.allocations);
    assert.deepEqual(rows(db, 'SELECT * FROM closing_member_summaries ORDER BY closing_id, member_id'), snapshot.summaries);
    assert.deepEqual(
      rows(db, 'SELECT * FROM closing_category_burdens ORDER BY closing_id, category_id, member_id'),
      snapshot.burdens,
    );
    assert.equal(snapshot.expenses.length, 3);
    assert.equal(snapshot.allocations.length, 3);
    db.close();
  });

  it('外部キーの違反が無く、参照先が一時の名前（_new）のまま残らない', () => {
    const db = seededDatabase();
    apply(db, is0010);
    assert.deepEqual(rows(db, 'PRAGMA foreign_key_check'), []);
    const references = (table: string) =>
      (rows(db, `SELECT "table" AS target FROM pragma_foreign_key_list('${table}')`) as { target: string }[]).map(
        (row) => row.target,
      );
    assert.ok(references('expense_allocations').includes('expenses'));
    for (const table of ['expenses', 'expense_allocations', 'closing_member_summaries', 'closing_category_burdens']) {
      assert.ok(
        references(table).every((target) => !target.endsWith('_new')),
        `${table} の外部キーが、一時の名前を参照している`,
      );
    }
    const names = (rows(db, "SELECT name FROM sqlite_master WHERE name LIKE '%\\_new' ESCAPE '\\'") as { name: string }[]).map(
      (row) => row.name,
    );
    assert.deepEqual(names, []);
    db.close();
  });

  it('外部キーの検査は、作り直したあとも効く（別のグループのメンバーを支払者にできない・負担額の親が無い行を入れられない）', () => {
    const db = seededDatabase();
    apply(db, is0010);
    assert.throws(() =>
      db.exec(`INSERT INTO expenses (id, group_id, expense_date, target_month, amount_minor, category_id, payer_member_id,
                 created_by_member_id, split_method, created_at, updated_at)
               VALUES ('bad', 'g1', '2026-11-19', '2026-11', 100, 'c1', 'x', 'a', 'category', 1, 1)`),
    );
    assert.throws(() =>
      db.exec(`INSERT INTO expense_allocations (group_id, expense_id, member_id, burden_minor)
               VALUES ('g1', 'no-such-expense', 'a', 100)`),
    );
    db.close();
  });

  it('索引と UNIQUE が作り直されている（group_id が先頭の索引が、4つのテーブルにある）', () => {
    const db = seededDatabase();
    const indexNames = () =>
      (rows(db, "SELECT name FROM sqlite_master WHERE type = 'index' AND name LIKE 'idx_%' ORDER BY name") as { name: string }[]).map(
        (row) => row.name,
      );
    const beforeNames = indexNames();
    apply(db, is0010);
    assert.deepEqual(indexNames(), beforeNames);
    for (const table of ['expenses', 'expense_allocations', 'closing_member_summaries', 'closing_category_burdens']) {
      const n = (
        rows(
          db,
          `SELECT COUNT(*) AS n FROM pragma_index_list('${table}') l
            WHERE (SELECT i.name FROM pragma_index_info(l.name) i WHERE i.seqno = 0) = 'group_id'`,
        ) as { n: number }[]
      )[0]!.n;
      assert.ok(n > 0, `${table} に group_id が先頭の索引が無い`);
    }
    // expense_allocations の外部キーの参照先（id, group_id）の UNIQUE
    const unique = rows(
      db,
      `SELECT l.name AS name FROM pragma_index_list('expenses') l WHERE l."unique" = 1 AND l.origin = 'u'`,
    );
    assert.equal(unique.length, 1);
    db.close();
  });

  it('マイナスの金額・負担額・支払額が入り、0の金額と上限を超える金額は入らない', () => {
    const db = seededDatabase();
    apply(db, is0010);
    const insertExpense = (id: string, amount: number) =>
      db.exec(`INSERT INTO expenses (id, group_id, expense_date, target_month, amount_minor, category_id, payer_member_id,
                 created_by_member_id, split_method, created_at, updated_at)
               VALUES ('${id}', 'g1', '2026-11-19', '2026-11', ${amount}, 'c1', 'a', 'a', 'equal', 1, 1)`);
    insertExpense('neg', -3000);
    insertExpense('neg-max', -1_000_000_000_000);
    assert.throws(() => insertExpense('zero', 0));
    assert.throws(() => insertExpense('over', 1_000_000_000_001));
    assert.throws(() => insertExpense('under', -1_000_000_000_001));
    db.exec(`INSERT INTO expense_allocations (group_id, expense_id, member_id, burden_minor)
             VALUES ('g1', 'neg', 'a', -1500), ('g1', 'neg', 'b', -1500)`);
    // 締めの結果: 受け取った割引で、支払額・負担額・費目の合計がマイナスになりうる。差額の式は、そのまま検査される
    db.exec(`INSERT INTO monthly_closings (id, group_id, target_month, currency_code, currency_minor_unit, data_version,
               closed_by_member_id, closed_at) VALUES ('m2', 'g1', '2026-11', 'JPY', 0, 2, 'a', 1)`);
    db.exec(`INSERT INTO closing_member_summaries (group_id, closing_id, member_id, display_name_snapshot, paid_minor,
               burden_minor, difference_minor, carried_in_minor, net_minor)
             VALUES ('g1', 'm2', 'a', 'あなた', -3000, -1500, -1500, 0, -1500)`);
    assert.throws(() =>
      db.exec(`INSERT INTO closing_member_summaries (group_id, closing_id, member_id, display_name_snapshot, paid_minor,
                 burden_minor, difference_minor, carried_in_minor, net_minor)
               VALUES ('g1', 'm2', 'b', '相手', -3000, -1500, 1, 0, 1)`),
    );
    db.exec(`INSERT INTO closing_category_burdens (group_id, closing_id, category_id, member_id, total_minor, burden_minor)
             VALUES ('g1', 'm2', 'c1', 'a', -3000, -1500)`);
    db.close();
  });

  it('送金の額は、正のまま（0以下は入らない）', () => {
    const db = seededDatabase();
    apply(db, is0010);
    const insertTransfer = (id: string, amount: number) =>
      db.exec(`INSERT INTO settlement_transfers (id, group_id, closing_id, from_member_id, to_member_id, amount_minor)
               VALUES ('${id}', 'g1', 'm1', 'b', 'a', ${amount})`);
    assert.throws(() => insertTransfer('t-neg', -1));
    assert.throws(() => insertTransfer('t-zero', 0));
    insertTransfer('t-ok', 17000);
    db.close();
  });
});
