// ホームの上に出す、「テストモード（見るだけ）」の表示。デモのあいだ、いつでも「これは見本」と分かるようにする。押すと、案内の
// ダイアログをもう一度出す（`platform/demoGuard.ts`）。デモでなければ、何も出さない。
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { t } from '../../src/i18n/index.ts';
import { showDemoEnterDialog } from '../../platform/demoGuard.ts';
import { demoBadgeLabel } from '../../src/demo/demoMessages.ts';
import { useColors } from '../useColors.ts';
import { useIsDemo } from './useIsDemo.ts';

export function DemoBadge() {
  const colors = useColors();
  if (!useIsDemo()) return null;
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={demoBadgeLabel()}
        accessibilityHint={t('homeUi.demo.badgeHint')}
        hitSlop={8}
        onPress={showDemoEnterDialog}
        style={({ pressed }) => [styles.badge, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}
      >
        <Text style={[styles.label, { color: colors.textPrimary }]}>{demoBadgeLabel()}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center' },
  badge: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  label: { fontSize: 12, fontWeight: '600' },
  pressed: { opacity: 0.8 },
});
