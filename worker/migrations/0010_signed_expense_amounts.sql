-- 支出の金額と負担額を、マイナス（割引・払い戻し・収入）にできるようにする。
--
-- 一度本番へ適用したマイグレーションは書き換えない。スキーマを変えるときは、次の番号の
-- ファイルを足す（`npm run migrations:create -- <名前>`）。
-- 設計は docs/backend-design.md（2章「端数」、9章「支出API」、付録A）。付録Aを変えたら、ここも揃える。
--
-- 変えるもの（SQLiteは、CHECK を ALTER で変えられないので、テーブルを作り直す）
-- - expenses.amount_minor            : 1〜10^12 から、0を除く -10^12〜10^12
-- - expense_allocations.burden_minor : 0〜10^12 から、-10^12〜10^12（マイナスの支出の負担額は0以下）
-- - closing_member_summaries         : paid_minor・burden_minor の「0以上」を外す（受け取った割引が、支払い額を下回りうる）
-- - closing_category_burdens         : total_minor・burden_minor の「0以上」を外す（費目の月合計がマイナスになりうる）
-- 変えないもの: settlement_transfers.amount_minor（送金は、差額から作るので、いつも正）、recurring_expenses（固定費はマイナスにしない）、
-- 上限額（category_month_settings.cap_minor）。
--
-- 作り直しの手順（外部キーの違反が、途中のどこでも起きない順序にしてある）
-- 1. 新しいテーブルを、別の名前で作る。新しい expense_allocations は、新しい expenses を参照する。
-- 2. 親から先に、データを写す。
-- 3. 古いテーブルを、子から先に消す（expense_allocations → expenses）。どちらも ON DELETE CASCADE ではなく、
--    ほかのテーブルから参照されていない（expenses を参照するのは expense_allocations だけ）ので、消えるのは、写し終えた古い行だけ。
--    closing_member_summaries・closing_category_burdens は、どこからも参照されていない。
-- 4. 新しいテーブルを、元の名前に変える。RENAME は、ほかのテーブルの外部キーの参照先も書き換えるので、
--    新しい expense_allocations の参照先は、expenses になる。
-- 5. 消えた索引（と、UNIQUE）を作り直す。グループの配下のテーブルには、group_id が先頭の索引が必須（0005・0006の冒頭）。
-- 実行のあとは `PRAGMA foreign_key_check` が空であること（worker/test/migration0010.test.ts が確かめる）。
--
-- 本番へ適用する前に、D1のTime Travelの復元点を控える（`wrangler d1 time-travel info`）。

PRAGMA defer_foreign_keys = on;

-- 1. 新しいテーブル
CREATE TABLE expenses_new (
  id TEXT PRIMARY KEY NOT NULL,
  group_id TEXT NOT NULL REFERENCES expense_groups (id),
  expense_date TEXT NOT NULL CHECK (expense_date GLOB '[0-9][0-9][0-9][0-9]-[01][0-9]-[0-3][0-9]'),
  target_month TEXT NOT NULL CHECK (target_month GLOB '[0-9][0-9][0-9][0-9]-[01][0-9]'),
  description TEXT CHECK (description IS NULL OR length(description) <= 100),
  -- マイナスは、割引・払い戻し・収入（支払った人は、受け取った人）。0は登録できない。
  amount_minor INTEGER NOT NULL CHECK (amount_minor BETWEEN -1000000000000 AND 1000000000000 AND amount_minor <> 0),
  category_id TEXT NOT NULL,
  payer_member_id TEXT NOT NULL,
  created_by_member_id TEXT NOT NULL,
  split_method TEXT NOT NULL CHECK (split_method IN ('category', 'equal', 'ratio', 'fixed', 'single')),
  recurring_expense_id TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (category_id, group_id) REFERENCES categories (id, group_id),
  FOREIGN KEY (payer_member_id, group_id) REFERENCES group_members (id, group_id),
  FOREIGN KEY (created_by_member_id, group_id) REFERENCES group_members (id, group_id),
  -- recurring_expense_id がNULLなら、SQLiteは複合外部キーを検査しない。
  FOREIGN KEY (recurring_expense_id, group_id) REFERENCES recurring_expenses (id, group_id),
  -- target_month と expense_date の関係は制限しない（8章）。
  UNIQUE (id, group_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE expense_allocations_new (
  group_id TEXT NOT NULL,
  expense_id TEXT NOT NULL,
  member_id TEXT NOT NULL,
  -- 支出の金額と同じ符号（マイナスの支出では0以下）。符号が全員で同じことは、Workerが保証する。
  burden_minor INTEGER NOT NULL CHECK (burden_minor BETWEEN -1000000000000 AND 1000000000000),
  share_basis_points INTEGER CHECK (share_basis_points IS NULL OR share_basis_points BETWEEN 0 AND 10000),
  PRIMARY KEY (expense_id, member_id),
  FOREIGN KEY (expense_id, group_id) REFERENCES expenses_new (id, group_id),
  FOREIGN KEY (member_id, group_id) REFERENCES group_members (id, group_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE closing_member_summaries_new (
  group_id TEXT NOT NULL,
  closing_id TEXT NOT NULL,
  member_id TEXT NOT NULL,
  display_name_snapshot TEXT NOT NULL,
  paid_minor INTEGER NOT NULL,
  burden_minor INTEGER NOT NULL,
  difference_minor INTEGER NOT NULL,
  carried_in_minor INTEGER NOT NULL DEFAULT 0,
  net_minor INTEGER NOT NULL,
  PRIMARY KEY (closing_id, member_id),
  FOREIGN KEY (closing_id, group_id) REFERENCES monthly_closings (id, group_id),
  FOREIGN KEY (member_id, group_id) REFERENCES group_members (id, group_id),
  CHECK (difference_minor = paid_minor - burden_minor),
  CHECK (net_minor = difference_minor + carried_in_minor)
) STRICT, WITHOUT ROWID;

CREATE TABLE closing_category_burdens_new (
  group_id TEXT NOT NULL,
  closing_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  member_id TEXT NOT NULL,
  total_minor INTEGER NOT NULL,
  burden_minor INTEGER NOT NULL,
  PRIMARY KEY (closing_id, category_id, member_id),
  FOREIGN KEY (closing_id, group_id) REFERENCES monthly_closings (id, group_id),
  FOREIGN KEY (category_id, group_id) REFERENCES categories (id, group_id),
  FOREIGN KEY (member_id, group_id) REFERENCES group_members (id, group_id)
) STRICT, WITHOUT ROWID;

-- 2. データを写す（親から）
INSERT INTO expenses_new (
  id, group_id, expense_date, target_month, description, amount_minor, category_id, payer_member_id,
  created_by_member_id, split_method, recurring_expense_id, created_at, updated_at
)
SELECT
  id, group_id, expense_date, target_month, description, amount_minor, category_id, payer_member_id,
  created_by_member_id, split_method, recurring_expense_id, created_at, updated_at
FROM expenses;

INSERT INTO expense_allocations_new (group_id, expense_id, member_id, burden_minor, share_basis_points)
SELECT group_id, expense_id, member_id, burden_minor, share_basis_points FROM expense_allocations;

INSERT INTO closing_member_summaries_new (
  group_id, closing_id, member_id, display_name_snapshot, paid_minor, burden_minor, difference_minor,
  carried_in_minor, net_minor
)
SELECT
  group_id, closing_id, member_id, display_name_snapshot, paid_minor, burden_minor, difference_minor,
  carried_in_minor, net_minor
FROM closing_member_summaries;

INSERT INTO closing_category_burdens_new (group_id, closing_id, category_id, member_id, total_minor, burden_minor)
SELECT group_id, closing_id, category_id, member_id, total_minor, burden_minor FROM closing_category_burdens;

-- 3. 古いテーブルを消す（子から）。テーブルと一緒に、索引も消える。
DROP TABLE expense_allocations;
DROP TABLE expenses;
DROP TABLE closing_member_summaries;
DROP TABLE closing_category_burdens;

-- 4. 元の名前に変える
ALTER TABLE expenses_new RENAME TO expenses;
ALTER TABLE expense_allocations_new RENAME TO expense_allocations;
ALTER TABLE closing_member_summaries_new RENAME TO closing_member_summaries;
ALTER TABLE closing_category_burdens_new RENAME TO closing_category_burdens;

-- 5. 索引を作り直す
CREATE INDEX idx_expenses_group_month ON expenses (group_id, target_month, expense_date);
CREATE INDEX idx_expense_allocations_group ON expense_allocations (group_id);
CREATE INDEX idx_closing_member_summaries_group ON closing_member_summaries (group_id);
CREATE INDEX idx_closing_category_burdens_group ON closing_category_burdens (group_id);
