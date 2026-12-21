// 支出の一覧の、絞り込みのチップと並べ替えのボタン（docs/screens.md 3章の「支出の一覧の絞り込みと並べ替え」）。
// 何を出すか・選ぶ規則は `src/services/expenseListView.ts`。ここは並べて、押された選択を伝えるだけ。
// チップは、支払った人を先に、費目をあとに並べる（人は2、3人で、費目は多いと右へはみ出す。人を後ろに置くと、スクロールしないと見えない）。
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  expenseSortOptions,
  expenseSortLabel,
  showFilterGroup,
  type ExpenseFilter,
  type ExpenseFilterOption,
  type ExpenseFilterOptions,
  type ExpenseSort,
} from '../../src/services/expenseListView.ts';
import { formats, t } from '../../src/i18n/index.ts';
import { paletteColor } from '../../src/theme/palette.ts';
import { useColors } from '../useColors.ts';

/** ホームの本文の左右の余白（`HomeScreen` の `content`）。チップの列を、この余白の外まで広げて、画面の端でスクロールさせる */
const SCREEN_PADDING = 20;

// ---------------------------------------------------------------------------
// 絞り込みのチップ

export function ExpenseFilterChips({
  options,
  filter,
  onToggleCategory,
  onTogglePayer,
}: {
  options: ExpenseFilterOptions;
  filter: ExpenseFilter;
  onToggleCategory(id: string): void;
  onTogglePayer(id: string): void;
}) {
  const colors = useColors();
  const showCategories = showFilterGroup(options.categories, filter.categoryIds);
  const showPayers = showFilterGroup(options.payers, filter.payerIds);
  if (!showCategories && !showPayers) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.chipScroll}
      contentContainerStyle={styles.chips}
      accessibilityLabel={t('homeUi.filter.group')}
    >
      {showPayers
        ? options.payers.map((option) => (
            <Chip
              key={`payer-${option.id}`}
              option={option}
              kind={t('homeUi.filter.payer')}
              selected={filter.payerIds.includes(option.id)}
              onPress={() => onTogglePayer(option.id)}
            />
          ))
        : null}
      {showCategories && showPayers ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}
      {showCategories
        ? options.categories.map((option) => (
            <Chip
              key={`category-${option.id}`}
              option={option}
              kind={t('homeUi.filter.category')}
              selected={filter.categoryIds.includes(option.id)}
              onPress={() => onToggleCategory(option.id)}
            />
          ))
        : null}
    </ScrollView>
  );
}

function Chip({
  option,
  kind,
  selected,
  onPress,
}: {
  option: ExpenseFilterOption;
  kind: string;
  selected: boolean;
  onPress(): void;
}) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={formats().list([kind, option.label])}
      accessibilityHint={selected ? t('homeUi.filter.removeHint') : t('homeUi.filter.addHint')}
      accessibilityState={{ checked: selected }}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { backgroundColor: colors.accent, borderColor: colors.accent }
          : { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && styles.pressed,
      ]}
    >
      {option.color !== undefined ? (
        <View
          importantForAccessibility="no-hide-descendants"
          style={[styles.dot, { backgroundColor: paletteColor(option.color) }, selected && { borderColor: colors.onAccent }]}
        />
      ) : null}
      <Text style={[styles.chipText, { color: selected ? colors.onAccent : colors.textPrimary }, selected && styles.chipTextSelected]}>
        {option.label}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// 並べ替え

export function ExpenseSortButton({ sort, onChange }: { sort: ExpenseSort; onChange(sort: ExpenseSort): void }) {
  const colors = useColors();
  const [open, setOpen] = useState(false);
  const label = expenseSortLabel(sort);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={formats().list([t('homeUi.sort.title'), label])}
        accessibilityHint={t('homeUi.sort.hint')}
        hitSlop={8}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.sortButton, pressed && styles.pressed]}
      >
        <MaterialCommunityIcons name="sort-variant" size={20} color={colors.textSecondary} />
        <Text style={[styles.sortLabel, { color: colors.textSecondary }]}>{label}</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          {/* 外側をタップしたら閉じる */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            style={StyleSheet.absoluteFill}
            onPress={() => setOpen(false)}
          />
          <SafeAreaView edges={['bottom']} style={[styles.sheet, { backgroundColor: colors.background }]}>
            <Text style={[styles.sheetTitle, { color: colors.textPrimary }]} accessibilityRole="header">
              {t('homeUi.sort.title')}
            </Text>
            {expenseSortOptions().map((option) => {
              const selected = option.value === sort;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityLabel={option.label}
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setOpen(false);
                    if (!selected) onChange(option.value);
                  }}
                  style={[styles.option, { borderColor: colors.border }]}
                >
                  <Text style={[styles.optionLabel, { color: colors.textPrimary }, selected && styles.optionSelected]}>
                    {option.label}
                  </Text>
                  {selected ? (
                    <MaterialCommunityIcons name="check" size={20} color={colors.textPrimary} />
                  ) : (
                    <View style={styles.checkSpace} />
                  )}
                </Pressable>
              );
            })}
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  chipScroll: { marginHorizontal: -SCREEN_PADDING, flexGrow: 0 },
  chips: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: SCREEN_PADDING, paddingVertical: 4 },
  divider: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch', marginHorizontal: 2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 18,
  },
  pressed: { opacity: 0.6 },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1, borderColor: 'transparent' },
  chipText: { fontSize: 14 },
  chipTextSelected: { fontWeight: '700' },
  sortButton: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 36 },
  sortLabel: { fontSize: 14, fontWeight: '600' },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 16, paddingHorizontal: 20 },
  sheetTitle: { fontSize: 17, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionLabel: { flex: 1, fontSize: 17 },
  optionSelected: { fontWeight: '700' },
  checkSpace: { width: 20 },
});
