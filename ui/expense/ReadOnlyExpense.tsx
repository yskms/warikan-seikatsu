// 締めた月の支出の、読み取り専用の表示（docs/screens.md 4章）。キーパッド・保存・削除は出さない。
// 負担の方法は、種類だけを言葉で出す（メンバーごとの負担額は、ホームの内訳が正で、ここでは計算しない）。
import { StyleSheet, Text, View } from 'react-native';

import { formats, t } from '../../src/i18n/index.ts';
import type { ExpenseFormContext } from '../../src/services/expenseForm.ts';
import { formatMonth, formatExpenseDate } from '../../src/services/dateFormat.ts';
import { formatMoney } from '../../src/services/money.ts';
import { useColors } from '../useColors.ts';

function splitLabels(): Record<string, string> {
  return {
    category: t('expenseUi.readOnly.split.category'),
    ratio: t('expenseUi.readOnly.split.ratio'),
    equal: t('expenseUi.readOnly.split.equal'),
    fixed: t('expenseUi.readOnly.split.fixed'),
    single: t('expenseUi.readOnly.split.single'),
  };
}

export function ReadOnlyExpense({ ctx }: { ctx: ExpenseFormContext }) {
  const colors = useColors();
  const expense = ctx.editing;
  if (expense === null) return null;
  const category = ctx.categories.find((item) => item.id === expense.categoryId);
  const payer = ctx.members.find((item) => item.id === expense.payerMemberId);
  const labels = splitLabels();
  const rows: [string, string][] = [
    [t('expenseUi.amount'), formatMoney(expense.amountMinor, ctx.currencyCode, ctx.minorUnit)],
    [t('expenseUi.category'), category?.name ?? t('expenseUi.readOnly.unknownCategory')],
    [expense.amountMinor < 0 ? t('expenseUi.payer.negative') : t('expenseUi.payer'), payer?.displayName ?? t('expenseUi.readOnly.unknownMember')],
    [t('expenseUi.date'), formatExpenseDate(expense.expenseDate)],
    [t('expenseUi.readOnly.registeredMonth'), formatMonth(expense.targetMonth)],
    [t('expenseUi.readOnly.description'), expense.description ?? t('expenseUi.readOnly.none')],
    // 自分のキーだけを引く（サーバー由来の値で、`constructor` のような継承された名前から、関数を引かない）
    [t('expenseUi.readOnly.splitMethod'), Object.hasOwn(labels, expense.splitMethod) ? labels[expense.splitMethod]! : t('expenseUi.readOnly.split.other')],
  ];
  return (
    <View style={styles.box}>
      <Text style={[styles.note, { color: colors.textSecondary }]}>
        {t('expenseUi.readOnly.note')}
      </Text>
      {rows.map(([label, value]) => (
        <View key={label} accessible accessibilityLabel={formats().list([label, value])} style={[styles.row, { borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
          <Text style={[styles.value, { color: colors.textPrimary }]}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 4 },
  note: { fontSize: 14, lineHeight: 20, marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  label: { fontSize: 14 },
  value: { fontSize: 16, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
});
