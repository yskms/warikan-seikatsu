// 言語（設定の「アプリの設定」。docs/screens.md 6章）。「自動」（端末の言語に合わせる。初期値）か、対応する言語から選ぶ。
// この端末だけの設定で、サーバーには送らない（`platform/locale.ts`）。
//
// 選ぶと、すぐ反映する（保存のボタンは無い）。言語が変わると、ルートが画面を作り直す（`app/_layout.tsx` の `key`）。
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formats, t } from '../../src/i18n/index.ts';
import { LANGUAGE_NAMES, SPEECH_LANGUAGES } from '../../src/i18n/locales.ts';
import { languagePreference, useDeviceLanguage, useLanguageChoice } from '../../platform/locale.ts';
import { LANGUAGE_CHOICES, languageChoiceLabel } from '../../src/services/languagePreference.ts';
import { useColors } from '../useColors.ts';

export function LanguageScreen() {
  const colors = useColors();
  const router = useRouter();
  const current = useLanguageChoice();
  const deviceLanguage = useDeviceLanguage();

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/settings');
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.back')} hitSlop={8} onPress={goBack} style={styles.back}>
          <MaterialCommunityIcons name="chevron-left" size={30} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]} accessibilityRole="header">
          {t('settings.row.language')}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.note, { color: colors.textSecondary }]}>{t('languageScreen.lead')}</Text>
        <View accessibilityRole="radiogroup" style={styles.options}>
          {LANGUAGE_CHOICES.map((choice) => {
            const selected = choice === current;
            const label = languageChoiceLabel(choice);
            const description =
              choice === 'auto' ? t('languageScreen.autoDescription', { language: LANGUAGE_NAMES[deviceLanguage] }) : null;
            return (
              <Pressable
                key={choice}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={description === null ? label : formats().list([label, description])}
                // 言語の名前は、その言語の声で読ませる（iOSだけ）。「自動」の行は、画面の言語の文なので、指定しない
                accessibilityLanguage={choice === 'auto' ? undefined : SPEECH_LANGUAGES[choice]}
                onPress={() => languagePreference.choose(choice)}
                style={({ pressed }) => [
                  styles.option,
                  // 選んだ・選んでいないで、枠の太さを変えない（中の文字がずれる）。色だけを変える（キーパッドの並びと同じ）
                  { backgroundColor: colors.surface, borderColor: selected ? colors.accent : colors.border },
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.optionText}>
                  <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>{label}</Text>
                  {description === null ? null : (
                    <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>{description}</Text>
                  )}
                </View>
                {selected ? <MaterialCommunityIcons name="check-circle" size={24} color={colors.textPrimary} /> : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingTop: 4, paddingBottom: 4, gap: 4 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '700', flexShrink: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24, gap: 16 },
  note: { fontSize: 14, lineHeight: 20 },
  options: { gap: 12 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 16, borderRadius: 14, borderWidth: 2, padding: 13, minHeight: 56 },
  optionText: { flex: 1, gap: 2 },
  optionLabel: { fontSize: 17, fontWeight: '600' },
  optionDescription: { fontSize: 14 },
  pressed: { opacity: 0.7 },
});
