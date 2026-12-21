// 月の切り替え（docs/screens.md 3章）。「◀ 2026年11月 ⌄ ▶」。矢印で前後の月へ、月の表示をタップすると月のピッカーを開く。
// 選べる月は、サーバーの一覧（`GET /groups/:id/months`）をそのまま使う（アプリで計算しない）。
// ピッカーは、画面の中央に出すカード（下端のシートにしない）。下端だと、暗転した画面の下に「月を選ぶ」が出るだけで、
// 押したものの結果だと気づけない（利用者の指摘。2026-12-17）。
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { formats, t } from '../../src/i18n/index.ts';
import { formatMonth } from '../../src/services/dateFormat.ts';
import type { MonthOption } from '../../src/services/homeView.ts';
import { useColors } from '../useColors.ts';

interface MonthHeaderProps {
  month: string;
  previous: string | null;
  next: string | null;
  options: MonthOption[];
  onSelect(month: string): void;
}

export function MonthHeader({ month, previous, next, options, onSelect }: MonthHeaderProps) {
  const colors = useColors();
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <View style={styles.row}>
      <ArrowButton direction="previous" target={previous} onSelect={onSelect} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('homeUi.monthPicker.button', { month: formatMonth(month) })}
        hitSlop={8}
        onPress={() => setPickerOpen(true)}
        style={styles.monthButton}
      >
        <Text style={[styles.month, { color: colors.textPrimary }]}>{formatMonth(month)}</Text>
        <MaterialCommunityIcons name="chevron-down" size={22} color={colors.textSecondary} />
      </Pressable>
      <ArrowButton direction="next" target={next} onSelect={onSelect} />

      <Modal visible={pickerOpen} transparent animationType="fade" onRequestClose={() => setPickerOpen(false)}>
        <View style={styles.backdrop}>
          {/* 外側をタップしたら閉じる */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            style={StyleSheet.absoluteFill}
            onPress={() => setPickerOpen(false)}
          />
          <View style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sheetTitle, { color: colors.textPrimary }]} accessibilityRole="header">
              {t('homeUi.monthPicker.title')}
            </Text>
            <ScrollView style={styles.list}>
              {options.map((option) => (
                <Pressable
                  key={option.month}
                  accessibilityRole="button"
                  accessibilityLabel={option.statusLabel ? formats().list([option.label, option.statusLabel]) : option.label}
                  accessibilityState={{ selected: option.selected }}
                  onPress={() => {
                    setPickerOpen(false);
                    if (!option.selected) onSelect(option.month);
                  }}
                  style={[styles.option, { borderColor: colors.border }]}
                >
                  <Text style={[styles.optionLabel, { color: colors.textPrimary }, option.selected && styles.selected]}>
                    {option.label}
                  </Text>
                  <Text style={[styles.optionStatus, { color: colors.textSecondary }]}>{option.statusLabel}</Text>
                  {option.selected ? (
                    <MaterialCommunityIcons name="check" size={20} color={colors.textPrimary} />
                  ) : (
                    <View style={styles.checkSpace} />
                  )}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function ArrowButton({
  direction,
  target,
  onSelect,
}: {
  direction: 'previous' | 'next';
  target: string | null;
  onSelect(month: string): void;
}) {
  const colors = useColors();
  const disabled = target === null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={direction === 'previous' ? t('homeUi.month.previous') : t('homeUi.month.next')}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={() => target !== null && onSelect(target)}
      style={[styles.arrow, disabled && styles.dimmed]}
    >
      <MaterialCommunityIcons
        name={direction === 'previous' ? 'chevron-left' : 'chevron-right'}
        size={30}
        color={colors.textPrimary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  monthButton: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 44 },
  month: { fontSize: 20, fontWeight: '700' },
  dimmed: { opacity: 0.3 },
  backdrop: { flex: 1, justifyContent: 'center', paddingHorizontal: 24, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { maxHeight: '70%', borderRadius: 20, borderWidth: 1, paddingTop: 16, paddingBottom: 8, paddingHorizontal: 20 },
  sheetTitle: { fontSize: 17, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  list: { flexGrow: 0 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionLabel: { flex: 1, fontSize: 17 },
  selected: { fontWeight: '700' },
  optionStatus: { fontSize: 13 },
  checkSpace: { width: 20 },
});
