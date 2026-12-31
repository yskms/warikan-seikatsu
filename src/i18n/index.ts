// 文言を引く入口（docs/i18n.md）。`t('home.title')`、`t('home.members', { count: 3 })`。
//
// **画面の言語は、設定の「言語」（「自動」なら端末の言語）で決まり、ほとんど変わらない**（変わったときは、ルートが、`key` を
// 変えて、画面を作り直す: `app/_layout.tsx`）。だから `t()` は、いまの言語を、モジュールの変数から読む（React の状態にしない:
// 文言を作る関数は `src/` にあり、Node のテストから直接動かすため）。言語を決める前（と、テスト）は、日本語。
// **文言を、モジュールの読み込み時に決めない**（`const LABEL = t(...)` を、関数の外に書かない。読み込みは、言語を
// 決める前かもしれず、決めたあとに言語が変わっても、古いままになる）。関数の中で `t()` を呼ぶ。
import { en, ja, vi, zh, type JaMessages, type MessageKey } from './catalog.ts';
import { formatMessage, type Params } from './format.ts';
import { FORMATS, type Formats } from './formats.ts';
import { DEFAULT_LOCALE, type Locale } from './locales.ts';
import type { ParamNames } from './types.ts';

export type { Locale } from './locales.ts';
export type { MessageKey } from './catalog.ts';

const CATALOGS: Readonly<Record<Locale, Readonly<Record<MessageKey, string>>>> = { ja, en, zh, vi };

let current: Locale = DEFAULT_LOCALE;

export function getLocale(): Locale {
  return current;
}

/** 画面の言語を決める。変わったことを、画面に知らせるのは、呼び出し側（`platform/locale.ts` の `useAppLocale`）。 */
export function setLocale(locale: Locale): void {
  current = locale;
}

/** `key` の文言が `{値}` を持つときだけ、値の引数を求める（名前は日本語の文言から決まる）。 */
type ParamArgs<K extends MessageKey> = [ParamNames<JaMessages[K]>] extends [never]
  ? []
  : [params: { readonly [P in ParamNames<JaMessages[K]>]: string | number }];

/** いまの言語の文言。 */
export function t<K extends MessageKey>(key: K, ...args: ParamArgs<K>): string {
  return translate(current, key, ...args);
}

/** いまの言語の書式（月名・曜日・日付・区切り。`formats.ts`）。 */
export function formats(): Formats {
  return FORMATS[current];
}

/** 文を並べるときの区切り（日本語・中国語は句点で終わるので、そのまま続ける。英語・ベトナム語は、空白を挟む）。 */
const SENTENCE_SEPARATOR: Readonly<Record<Locale, string>> = { ja: '', en: ' ', zh: '', vi: ' ' };

/**
 * 文を並べて、1つの文言にする（`sentences(失敗の見出し, 理由)`）。**文を `+` や テンプレートで直接つながない**（英語は、
 * 文のあいだに空白が要る。日本語は要らない）。
 */
export function sentences(...parts: readonly string[]): string {
  return parts.join(SENTENCE_SEPARATOR[current]);
}

/** 言語を指定して引く（デモの見本データ・テストなど、いまの言語と別の言語を引きたいとき）。 */
export function translate<K extends MessageKey>(locale: Locale, key: K, ...args: ParamArgs<K>): string {
  const template = CATALOGS[locale][key];
  return formatMessage(template, args[0] as Params | undefined, locale);
}
