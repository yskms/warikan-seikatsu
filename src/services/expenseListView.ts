// ホームの支出の一覧の、絞り込みと並べ替え（docs/screens.md 3章の「支出の一覧の絞り込みと並べ替え」）。
// 読み込み済みの、その月の支出の行（`buildExpenseRows` の結果）だけを使い、サーバーには問い合わせない（一覧は、その月の全件を読む）。
// **ここで計算するのは、行を選ぶ・並べるだけ**。絞り込んだ行の金額の合計などは出さない（金額の集計はWorkerだけが行う。CLAUDE.md）。
import { t } from '../i18n/index.ts';
import { unknownCategoryName, type ExpenseRow, type MemberLookup } from './homeView.ts';

// ---------------------------------------------------------------------------
// 並べ替え

export type ExpenseSort = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

/** 既定は、サーバーの並び（日付の新しい順。同じ日付は登録の新しい順）のまま */
export const DEFAULT_EXPENSE_SORT: ExpenseSort = 'date-desc';

export function expenseSortOptions(): readonly { value: ExpenseSort; label: string }[] {
  return [
    { value: 'date-desc', label: t('home.sort.date-desc') },
    { value: 'date-asc', label: t('home.sort.date-asc') },
    { value: 'amount-desc', label: t('home.sort.amount-desc') },
    { value: 'amount-asc', label: t('home.sort.amount-asc') },
  ];
}

export function expenseSortLabel(sort: ExpenseSort): string {
  const options = expenseSortOptions();
  return options.find((option) => option.value === sort)?.label ?? options[0]!.label;
}

/**
 * 行を並べ替える（元の配列は変えない）。**`rows` は、サーバーの並び（日付の新しい順、同じ日付は登録の新しい順）であること**。
 * 日付の古い順は、その逆順（同じ日付は登録の古い順）。金額が同じ行は、サーバーの並びのまま（`Array.prototype.sort` の安定性に
 * 頼らず、元の位置で決める）。
 */
export function sortExpenseRows(rows: readonly ExpenseRow[], sort: ExpenseSort): ExpenseRow[] {
  if (sort === 'date-desc') return [...rows];
  if (sort === 'date-asc') return [...rows].reverse();
  const direction = sort === 'amount-desc' ? -1 : 1;
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => direction * (a.row.amountMinor - b.row.amountMinor) || a.index - b.index)
    .map(({ row }) => row);
}

// ---------------------------------------------------------------------------
// 絞り込み

/** 選んだ費目・支払った人のID。種類の中は「どれか」、種類のあいだは「かつ」。空の種類は、絞り込まない。 */
export interface ExpenseFilter {
  categoryIds: readonly string[];
  payerIds: readonly string[];
}

export const NO_EXPENSE_FILTER: ExpenseFilter = { categoryIds: [], payerIds: [] };

export interface ExpenseFilterOption {
  id: string;
  label: string;
  /** 費目の色のキー（支払った人には無い） */
  color?: string;
}

export interface ExpenseFilterOptions {
  categories: ExpenseFilterOption[];
  payers: ExpenseFilterOption[];
}

/**
 * 絞り込みの選択肢。**その月の行にあるものだけ**（行の無い費目で絞ると、必ず空になる）。
 * 費目は費目の一覧の並び、支払った人はメンバーの並び（`memberIds`）。一覧に無い費目・メンバー（消えた費目、脱退したメンバーなど）は、
 * 末尾に、行に出てきた順で足す（行に出ている名前と同じ。`buildExpenseRows`）。
 */
export function buildExpenseFilterOptions(
  rows: readonly ExpenseRow[],
  categories: readonly { id: string; name: string; color: string }[],
  memberIds: readonly string[],
  lookup: MemberLookup,
): ExpenseFilterOptions {
  const usedCategories = new Set(rows.map((row) => row.categoryId));
  const usedPayers = new Set(rows.map((row) => row.payerMemberId));

  const categoryOptions: ExpenseFilterOption[] = categories
    .filter((category) => usedCategories.has(category.id))
    .map((category) => ({ id: category.id, label: category.name, color: category.color }));
  const knownCategories = new Set(categories.map((category) => category.id));
  for (const id of usedCategories) {
    if (!knownCategories.has(id)) categoryOptions.push({ id, label: unknownCategoryName(), color: 'gray' });
  }

  const payerOptions: ExpenseFilterOption[] = memberIds
    .filter((id) => usedPayers.has(id))
    .map((id) => ({ id, label: lookup.name(id) }));
  const knownMembers = new Set(memberIds);
  for (const id of usedPayers) {
    if (!knownMembers.has(id)) payerOptions.push({ id, label: lookup.name(id) });
  }

  return { categories: categoryOptions, payers: payerOptions };
}

/**
 * 選択肢に無くなったIDを外す。取り直したあとに、選んでいた費目の支出が消えると、チップが無いまま、一覧が空になって抜けられなく
 * なるため。外す必要が無ければ、同じ `filter` を返す。
 */
export function pruneExpenseFilter(filter: ExpenseFilter, options: ExpenseFilterOptions): ExpenseFilter {
  const categoryIds = filter.categoryIds.filter((id) => options.categories.some((option) => option.id === id));
  const payerIds = filter.payerIds.filter((id) => options.payers.some((option) => option.id === id));
  if (categoryIds.length === filter.categoryIds.length && payerIds.length === filter.payerIds.length) return filter;
  return { categoryIds, payerIds };
}

export function isExpenseFilterActive(filter: ExpenseFilter): boolean {
  return filter.categoryIds.length > 0 || filter.payerIds.length > 0;
}

/** 選択をつけ外しする。 */
export function toggleFilterId(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

export function filterExpenseRows(rows: readonly ExpenseRow[], filter: ExpenseFilter): ExpenseRow[] {
  return rows.filter(
    (row) =>
      (filter.categoryIds.length === 0 || filter.categoryIds.includes(row.categoryId)) &&
      (filter.payerIds.length === 0 || filter.payerIds.includes(row.payerMemberId)),
  );
}

/**
 * チップの欄を出すか。選択肢が2つ以上の種類があるときだけ（1つだけの種類は、絞っても変わらない）。選んでいる種類は、
 * 選択肢が減っても、外せるよう出し続ける。
 */
export function showFilterGroup(options: readonly ExpenseFilterOption[], selectedIds: readonly string[]): boolean {
  return options.length >= 2 || selectedIds.length > 0;
}

/** 並べ替えのボタンを出すか。2件以上あるときだけ。 */
export function showSortButton(totalRows: number): boolean {
  return totalRows >= 2;
}

/** 件数の表示。絞り込み中だけ、「12件中3件」の形にする。 */
export function expenseCountText(total: number, shown: number, filtering: boolean): string {
  return filtering ? t('home.expenseCountFiltered', { total, shown }) : t('home.expenseCount', { total });
}
