// 対応する言語。**画面の言語は、端末の言語（OSの言語設定。iOS・Androidのアプリごとの言語設定を含む）に従う。**
// アプリの中に、言語を選ぶ画面は無い（`docs/i18n.md`）。
// 言語を足す手順は docs/i18n.md。足すときは、ここ・`plural.ts`・`catalog.ts`・`app.json` の
// `expo-localization` の `supportedLocales` を揃える。

export const SUPPORTED_LOCALES = ['ja', 'en'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

/**
 * 端末の言語に、対応する言語が無いときの言語（世界向けの既定）。**ただし、端末の地域が日本なら、日本語**（`pickLocale`）。
 * 多言語になる前は、誰でも日本語で、日本のストアにだけ載せているので、日本に住んで中国語・韓国語などの端末を使う人の画面が、
 * 更新で、突然、英語に変わらないようにする。
 */
export const FALLBACK_LOCALE: Locale = 'en';
/** 対応する言語が無いとき、この地域の端末は日本語にする（上の `FALLBACK_LOCALE` の説明）。 */
export const JAPAN_REGION = 'JP';

/** テストと、言語を決める前の既定。端末の言語を読む前に動く処理は、日本語になる（アプリは、最初の描画の前に決める）。 */
export const DEFAULT_LOCALE: Locale = 'ja';

/** 端末の言語の1件（`expo-localization` の `Locale` のうち、使う項目だけ。`src/` は、RN・Expoを import しない）。 */
export interface DeviceLocale {
  languageCode: string | null;
  languageTag: string;
  /** 地域（`JP` など）。`expo-localization` の `regionCode`。無くてもよい（テスト・取れない端末） */
  regionCode?: string | null;
}

function isSupported(code: string): code is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(code);
}

/**
 * 端末の言語（優先順）から、画面の言語を決める。先頭から見て、最初に対応している言語を使う
 * （`['fr-FR', 'ja-JP']` なら日本語）。1つも対応していなければ、端末の地域が日本（`JAPAN_REGION`）なら日本語、それ以外は `FALLBACK_LOCALE`。
 */
export function pickLocale(preferred: readonly DeviceLocale[]): Locale {
  for (const entry of preferred) {
    const code = (entry.languageCode ?? entry.languageTag.split(/[-_]/)[0] ?? '').toLowerCase();
    if (isSupported(code)) return code;
  }
  return preferred.some((entry) => entry.regionCode?.toUpperCase() === JAPAN_REGION) ? 'ja' : FALLBACK_LOCALE;
}
