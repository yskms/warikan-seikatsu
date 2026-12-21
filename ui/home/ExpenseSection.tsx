// 支出の一覧（docs/screens.md 3章）。その月の支出を全件読み、既定ではサーバーの並び（日付の新しい順）で出す。
// 上に、絞り込みのチップ（費目・支払った人）と並べ替えのボタンを置く（規則は `src/services/expenseListView.ts`）。
// **絞り込みの選択は、この部品が持つ。呼び出し側は月ごとに `key` を変えて使う**（月を切り替えたら、絞り込みを解除する。月によって
// 費目・支払った人が違う）。並べ替えは、月を替えても保つので、呼び出し側（ホーム）が持つ。
// 行をタップすると、編集のシートを開く（詳細は挟まない。締めた月は、読み取り専用で開く。`ui/expense/ExpenseSheet.tsx`）。
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  expenseCountText,
  filterExpenseRows,
  isExpenseFilterActive,
  NO_EXPENSE_FILTER,
  pruneExpenseFilter,
  showSortButton,
  sortExpenseRows,
  toggleFilterId,
  type ExpenseFilter,
  type ExpenseFilterOptions,
  type ExpenseSort,
} from '../../src/services/expenseListView.ts';
import { formats, t } from '../../src/i18n/index.ts';
import type { ExpenseRow } from '../../src/services/homeView.ts';
import { useColors } from '../useColors.ts';
import { CategoryIcon } from './CategoryIcon.tsx';
import { ExpenseFilterChips, ExpenseSortButton } from './ExpenseListControls.tsx';

export function ExpenseSection({
  rows,
  registerable,
  options,
  sort,
  onSortChange,
  onOpen,
}: {
  /** その月の全件。サーバーの並び（日付の新しい順）のまま渡す（並べ替えの前提） */
  rows: ExpenseRow[];
  /** この月が、支出を登録できる月か（月の一覧の `open`）。締めた月・飛ばした月では、＋の案内を出さない */
  registerable: boolean;
  /** 絞り込みの選択肢（`buildExpenseFilterOptions`） */
  options: ExpenseFilterOptions;
  sort: ExpenseSort;
  onSortChange(sort: ExpenseSort): void;
  onOpen(expenseId: string): void;
}) {
  const colors = useColors();
  const [selected, setSelected] = useState<ExpenseFilter>(NO_EXPENSE_FILTER);
  // 取り直したあとに、選んでいた費目などが無くなっていたら、選択から外す（チップが無いまま、一覧が空になるのを避ける）
  const filter = useMemo(() => pruneExpenseFilter(selected, options), [selected, options]);
  const filtering = isExpenseFilterActive(filter);
  const visible = useMemo(() => sortExpenseRows(filterExpenseRows(rows, filter), sort), [rows, filter, sort]);

  return (
    <View style={styles.section}>
      <View style={styles.headingRow}>
        <Text style={[styles.heading, { color: colors.textPrimary }]} accessibilityRole="header">
          {t('homeUi.expenses.heading')}
        </Text>
        {showSortButton(rows.length) ? <ExpenseSortButton sort={sort} onChange={onSortChange} /> : null}
      </View>
      <ExpenseFilterChips
        options={options}
        filter={filter}
        onToggleCategory={(id) => setSelected({ ...filter, categoryIds: toggleFilterId(filter.categoryIds, id) })}
        onTogglePayer={(id) => setSelected({ ...filter, payerIds: toggleFilterId(filter.payerIds, id) })}
      />
      {filtering ? (
        <View style={styles.countRow}>
          <Text
            style={[styles.count, { color: colors.textSecondary }]}
            accessibilityRole="text"
            accessibilityLiveRegion="polite"
          >
            {expenseCountText(rows.length, visible.length, true)}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('homeUi.filter.clear')}
            hitSlop={8}
            onPress={() => setSelected(NO_EXPENSE_FILTER)}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Text style={[styles.clear, { color: colors.textPrimary }]}>{t('homeUi.filter.clearShort')}</Text>
          </Pressable>
        </View>
      ) : null}
      {rows.length === 0 ? (
        <Text style={[styles.empty, { color: colors.textSecondary }]}>
          {registerable ? t('homeUi.expenses.emptyRegisterable') : t('homeUi.expenses.emptyMonth')}
        </Text>
      ) : visible.length === 0 ? (
        <Text style={[styles.empty, { color: colors.textSecondary }]}>{t('homeUi.expenses.emptyFiltered')}</Text>
      ) : (
        visible.map((row) => (
          <Pressable
            key={row.id}
            accessibilityRole="button"
            accessibilityHint={t('homeUi.expenses.openHint')}
            onPress={() => onOpen(row.id)}
            accessibilityLabel={formats().list([row.title, row.subtitle, row.amountText, ...row.badges])}
            style={({ pressed }) => [styles.row, { borderColor: colors.border }, pressed && styles.pressed]}
          >
            <CategoryIcon icon={row.icon} color={row.color} />
            <View style={styles.body}>
              <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
                {row.title}
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
                {row.subtitle}
              </Text>
              {row.badges.length > 0 ? (
                <View style={styles.badges}>
                  {row.badges.map((badge) => (
                    <View key={badge} style={[styles.badge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                      <Text style={[styles.badgeText, { color: colors.textSecondary }]}>{badge}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
            <Text style={[styles.amount, { color: colors.textPrimary }]}>{row.amountText}</Text>
          </Pressable>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 4 },
  headingRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 },
  heading: { fontSize: 17, fontWeight: '700' },
  countRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 4 },
  count: { flexShrink: 1, fontSize: 13 },
  clear: { fontSize: 14, fontWeight: '700', textDecorationLine: 'underline' },
  empty: { fontSize: 14, lineHeight: 20, paddingVertical: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pressed: { opacity: 0.6 },
  body: { flex: 1, gap: 2 },
  title: { fontSize: 16, fontWeight: '600' },
  subtitle: { fontSize: 13 },
  badges: { flexDirection: 'row', gap: 6, marginTop: 2 },
  badge: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  amount: { fontSize: 18, fontWeight: '700' },
});
