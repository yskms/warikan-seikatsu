// 画面の言語を決める（docs/i18n.md）。設定の「言語」で選んであればその言語、「自動」（初期値）なら端末の言語から
// （`src/i18n/locales.ts` の `pickLocale`: 端末の言語の優先順の先頭から、最初に対応している言語。1つも無ければ、端末の地域が日本なら
// 日本語、それ以外は英語）。iOS・Androidのアプリごとの言語設定も、`expo-localization` が「端末の言語」として返す（対応する言語は、
// `app.json` の `expo-localization` の `supportedLocales` と揃える）。
//
// 選んだ言語は、この端末のファイルに覚える（アカウント・グループごとには分けない。`lastGroup.ts` と同じく Documents に置く）。
import { getLocales, useLocales } from 'expo-localization';
import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';

import { setLocale } from '../src/i18n/index.ts';
import { pickLocale, type Locale } from '../src/i18n/locales.ts';
import { createLanguagePreference, resolveLocale, type LanguageChoice } from '../src/services/languagePreference.ts';

const FILE_NAME = 'language.txt';

/** 選んだ言語。**読み込み時に、同期で読む**（`textSync`。最初の描画に間に合わせる）。 */
export const languagePreference = createLanguagePreference({
  load() {
    const file = new File(Paths.document, FILE_NAME);
    return file.exists ? file.textSync() : null;
  },
  save(choice) {
    new File(Paths.document, FILE_NAME).write(choice);
  },
});

// 読み込み時にも決める（最初の描画より前に動く処理が、文言を引いても、日本語にならないように）。
setLocale(resolveLocale(languagePreference.get(), getLocales()));

/** いまの選択（「自動」か、言語）。 */
export function useLanguageChoice(): LanguageChoice {
  return useSyncExternalStore(languagePreference.subscribe, languagePreference.get, () => 'auto' as const);
}

/** 「自動」にしたときの言語（選択画面で、いまはどの言語になるかを出す）。 */
export function useDeviceLanguage(): Locale {
  return pickLocale(useLocales());
}

/**
 * 画面の言語。設定の選択か、端末の言語（Androidは、アプリを開いたままでも変えられる）が変わったときに、描き直して知らせる。
 * 描画の最中に `setLocale` を呼ぶのは、子の描画より前に、`t()` が新しい言語を読めるようにするため（同じ値を入れ直すだけで、
 * 副作用は無い）。文言は React の状態ではないので、**呼び出し側が、返した言語を `key` にして、画面を作り直す**
 * （`app/_layout.tsx`）。
 */
export function useAppLocale(): Locale {
  const locale = resolveLocale(useLanguageChoice(), useLocales());
  setLocale(locale);
  return locale;
}

/** 端末の地域の通貨のコード（グループ作成の通貨の初期値に使う。`src/domain/group.ts` の `defaultCurrencyCode`）。取れなければ `null`。 */
export function deviceCurrencyCode(): string | null {
  return getLocales()[0]?.currencyCode ?? null;
}
