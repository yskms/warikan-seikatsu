// 設定（docs/screens.md 6章）。いま作ってあるのは、「このグループ」の「カテゴリと負担割合」・「固定費」・「メンバーと招待」・
// 「グループの設定」と、「アプリの設定」の言語・キーパッドの並び、「アカウント」のログアウト・アカウントを削除、このアプリについて。
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formats, t } from '../../src/i18n/index.ts';
import { demoMode } from '../../platform/demoMode.ts';
import { demoExitLabel, demoSettingsNote } from '../../src/demo/demoMessages.ts';
import { keypadLayoutLabel } from '../../src/services/keypadLayout.ts';
import { languageChoiceLabel } from '../../src/services/languagePreference.ts';
import { useLanguageChoice } from '../../platform/locale.ts';
import { useCurrentGroup } from '../CurrentGroup.tsx';
import { useIsDemo } from '../demo/useIsDemo.ts';
import { PrimaryButton } from '../PrimaryButton.tsx';
import { useColors } from '../useColors.ts';
import { useKeypadLayout } from '../useKeypadLayout.ts';
import { useSignOut } from '../useSignOut.ts';

export function SettingsScreen() {
  const colors = useColors();
  const router = useRouter();
  const group = useCurrentGroup();
  const { confirmSignOut, busy, error } = useSignOut();
  const demo = useIsDemo();
  const keypadLayout = keypadLayoutLabel(useKeypadLayout());
  const language = languageChoiceLabel(useLanguageChoice());
  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: colors.textPrimary }]} accessibilityRole="header">
          {t('settings.title')}
        </Text>

        <View style={styles.section}>
          <Text style={[styles.heading, { color: colors.textSecondary }]} accessibilityRole="header">
            {t('settings.group.heading')}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('settings.row.categories')}
            onPress={() => router.push({ pathname: '/categories', params: { groupId: group.id } })}
            style={({ pressed }) => [styles.row, { borderBottomColor: colors.border }, pressed && styles.pressed]}
          >
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{t('settings.row.categories')}</Text>
            <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('settings.row.recurring')}
            onPress={() => router.push({ pathname: '/recurring', params: { groupId: group.id } })}
            style={({ pressed }) => [styles.row, { borderBottomColor: colors.border }, pressed && styles.pressed]}
          >
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{t('settings.row.recurring')}</Text>
            <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('settings.row.members')}
            onPress={() => router.push({ pathname: '/members', params: { groupId: group.id } })}
            style={({ pressed }) => [styles.row, { borderBottomColor: colors.border }, pressed && styles.pressed]}
          >
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{t('settings.row.members')}</Text>
            <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('settings.row.groupSettings')}
            onPress={() => router.push({ pathname: '/group-settings', params: { groupId: group.id } })}
            style={({ pressed }) => [styles.row, { borderBottomColor: colors.border }, pressed && styles.pressed]}
          >
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{t('settings.row.groupSettings')}</Text>
            <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} />
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={[styles.heading, { color: colors.textSecondary }]} accessibilityRole="header">
            {t('settings.app.heading')}
          </Text>
          {/* 現在の選択を、行の右に出す */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={formats().list([t('settings.row.language'), language])}
            onPress={() => router.push('/language')}
            style={({ pressed }) => [styles.row, { borderBottomColor: colors.border }, pressed && styles.pressed]}
          >
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{t('settings.row.language')}</Text>
            <View style={styles.rowValue}>
              <Text style={[styles.rowValueText, { color: colors.textSecondary }]}>{language}</Text>
              <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} />
            </View>
          </Pressable>
          {/* 現在の並びを、行の右に出す（選ぶ画面は、2つの並びの小さな図つき） */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={formats().list([t('settings.row.keypad'), keypadLayout])}
            onPress={() => router.push('/keypad-layout')}
            style={({ pressed }) => [styles.row, { borderBottomColor: colors.border }, pressed && styles.pressed]}
          >
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{t('settings.row.keypad')}</Text>
            <View style={styles.rowValue}>
              <Text style={[styles.rowValueText, { color: colors.textSecondary }]}>{keypadLayout}</Text>
              <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} />
            </View>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={[styles.heading, { color: colors.textSecondary }]} accessibilityRole="header">
            {t('settings.account.heading')}
          </Text>
          {/* デモ（テスト）モードは、ログインしていない。ログアウト・アカウントの削除は無く、テストモードを終える操作だけを出す
              （`platform/demoMode.ts`。ログイン画面へ戻る） */}
          {demo ? (
            <>
              <Text style={[styles.demoNote, { color: colors.textSecondary }]}>{demoSettingsNote()}</Text>
              <PrimaryButton label={demoExitLabel()} variant="secondary" onPress={() => demoMode.exit()} />
            </>
          ) : (
            <>
              {error ? (
                <Text style={[styles.error, { color: colors.error }]} accessibilityRole="alert" accessibilityLiveRegion="polite">
                  {error}
                </Text>
              ) : null}
              <PrimaryButton label={t('common.signOut')} variant="secondary" busy={busy} onPress={confirmSignOut} />
              {/* 削除の画面で、説明を読んでから、本人確認を経て削除する。ログアウトの最中は、押せない（セッションを捨てる最中に、
                  削除の手順を始めない） */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('settings.row.deleteAccount')}
                accessibilityState={{ disabled: busy }}
                disabled={busy}
                onPress={() => router.push('/delete-account')}
                style={({ pressed }) => [styles.row, { borderBottomColor: colors.border }, busy && styles.dimmed, pressed && styles.pressed]}
              >
                <Text style={[styles.rowLabel, { color: colors.error }]}>{t('settings.row.deleteAccount')}</Text>
                <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} />
              </Pressable>
            </>
          )}
        </View>

        <View style={styles.section}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('settings.row.about')}
            onPress={() => router.push('/about')}
            style={({ pressed }) => [styles.row, { borderBottomColor: colors.border }, pressed && styles.pressed]}
          >
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{t('settings.row.about')}</Text>
            <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, gap: 24 },
  title: { fontSize: 24, fontWeight: '700' },
  section: { gap: 12 },
  heading: { fontSize: 13, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52, borderBottomWidth: StyleSheet.hairlineWidth },
  rowLabel: { fontSize: 16, fontWeight: '600' },
  rowValue: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rowValueText: { fontSize: 15 },
  error: { fontSize: 14, lineHeight: 20 },
  demoNote: { fontSize: 14, lineHeight: 20 },
  pressed: { opacity: 0.7 },
  dimmed: { opacity: 0.5 },
});
