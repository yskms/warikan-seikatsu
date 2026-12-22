// 画面の言語を、端末の言語から決める（docs/i18n.md）。決め方は `src/i18n/locales.ts` の `pickLocale`（端末の言語の優先順の
// 先頭から、最初に対応している言語。1つも無ければ、端末の地域が日本なら日本語、それ以外は英語）。iOS・Androidのアプリごとの言語設定も、`expo-localization` が
// 「端末の言語」として返す（対応する言語は、`app.json` の `expo-localization` の `supportedLocales` と揃える）。
import { getLocales, useLocales } from 'expo-localization';

import { setLocale } from '../src/i18n/index.ts';
import { pickLocale, type Locale } from '../src/i18n/locales.ts';

// 読み込み時にも決める（最初の描画より前に動く処理が、文言を引いても、日本語にならないように）。
setLocale(pickLocale(getLocales()));

/**
 * 端末の言語に追従する。端末の言語が変わったとき（Androidは、アプリを開いたままでも変えられる）に、描き直して知らせる。
 * 描画の最中に `setLocale` を呼ぶのは、子の描画より前に、`t()` が新しい言語を読めるようにするため（同じ値を入れ直すだけで、
 * 副作用は無い）。文言は React の状態ではないので、**呼び出し側が、返した言語を `key` にして、画面を作り直す**
 * （`app/_layout.tsx`）。
 */
export function useDeviceLocale(): Locale {
  const locale = pickLocale(useLocales());
  setLocale(locale);
  return locale;
}

/** 端末の地域の通貨のコード（グループ作成の通貨の初期値に使う。`src/domain/group.ts` の `defaultCurrencyCode`）。取れなければ `null`。 */
export function deviceCurrencyCode(): string | null {
  return getLocales()[0]?.currencyCode ?? null;
}
