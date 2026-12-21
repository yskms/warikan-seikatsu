// 複数形の区分（ICU の plural category のうち、このアプリで使う `one` と `other` だけ）。
// `Intl.PluralRules` は使わない（Hermes で有無が分からない。`src/` は Node のテストから直接実行する）。
// 言語を足すときは、ここに規則を足す（足さない言語は、`other` だけ＝複数形を区別しない）。
import type { Locale } from './locales.ts';

export type PluralCategory = 'one' | 'other';

export function pluralCategory(locale: Locale, n: number): PluralCategory {
  switch (locale) {
    case 'en':
      return n === 1 ? 'one' : 'other';
    case 'ja':
      return 'other';
  }
}
