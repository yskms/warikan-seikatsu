// 対応する言語。**画面の言語は、端末の言語（OSの言語設定。iOS・Androidのアプリごとの言語設定を含む）に従う。**
// アプリの中に、言語を選ぶ画面は無い（`docs/i18n.md`）。
// 言語を足す手順は docs/i18n.md。足すときは、ここ・`plural.ts`・`catalog.ts`・`app.json` の
// `expo-localization` の `supportedLocales` を揃える。

export const SUPPORTED_LOCALES = ['ja', 'en'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

/** 端末の言語に、対応する言語が無いときの言語（世界向けの既定。日本語は、日本語を選んでいる端末にだけ出す）。 */
export const FALLBACK_LOCALE: Locale = 'en';

/** テストと、言語を決める前の既定。端末の言語を読む前に動く処理は、日本語になる（アプリは、最初の描画の前に決める）。 */
export const DEFAULT_LOCALE: Locale = 'ja';

/** 端末の言語の1件（`expo-localization` の `Locale` のうち、使う項目だけ。`src/` は、RN・Expoを import しない）。 */
export interface DeviceLocale {
  languageCode: string | null;
  languageTag: string;
}

function isSupported(code: string): code is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(code);
}

/**
 * 端末の言語（優先順）から、画面の言語を決める。先頭から見て、最初に対応している言語を使う
 * （`['fr-FR', 'ja-JP']` なら日本語。1つも対応していなければ `FALLBACK_LOCALE`）。
 */
export function pickLocale(preferred: readonly DeviceLocale[]): Locale {
  for (const entry of preferred) {
    const code = (entry.languageCode ?? entry.languageTag.split(/[-_]/)[0] ?? '').toLowerCase();
    if (isSupported(code)) return code;
  }
  return FALLBACK_LOCALE;
}
