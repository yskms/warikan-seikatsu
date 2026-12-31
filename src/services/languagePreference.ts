// 画面の言語の選択（設定の「言語」。docs/screens.md 6章・docs/i18n.md）。「自動」（端末の言語に合わせる。初期値）か、対応する言語の
// どれか。この端末だけの設定で、サーバーには送らない。端末への読み書きは `platform/locale.ts` が渡す（RN・Expoを import しないので、
// Nodeのテストから実行できる。CLAUDE.md）。
//
// - **読み込みは、作るときに同期で1回**。言語は、最初の描画より前に決まっている必要がある（あとから読むと、端末の言語の画面が一瞬出て、
//   切り替わる）。キーパッドの並びのように、非同期で読む形にしない。
// - **読めない・知らない値は「自動」**（保存してあるものは、書き換えない。対応する言語を足した版から、古い版へ戻しても、次に選ぶまで残る）。
// - **選んだ値は、すぐ反映する**。端末へ書くのに失敗しても、何も起こさない（起動中は選んだ言語のまま。次の起動で、前の値に戻る）。
import { t } from '../i18n/index.ts';
import { LANGUAGE_NAMES, pickLocale, SUPPORTED_LOCALES, type DeviceLocale, type Locale } from '../i18n/locales.ts';
import { createValueStore, type ValueStore } from './valueStore.ts';

export type LanguageChoice = 'auto' | Locale;

/** 選択画面に出す順。 */
export const LANGUAGE_CHOICES: readonly LanguageChoice[] = ['auto', ...SUPPORTED_LOCALES];

/** 保存してある文字列を読む。知らない値は `null`。 */
export function parseLanguageChoice(text: string): LanguageChoice | null {
  const value = text.trim();
  return LANGUAGE_CHOICES.find((choice) => choice === value) ?? null;
}

/** 画面に出す言語を決める。「自動」なら端末の言語から（`pickLocale`）、選んであればその言語。 */
export function resolveLocale(choice: LanguageChoice, device: readonly DeviceLocale[]): Locale {
  return choice === 'auto' ? pickLocale(device) : choice;
}

/** 選択肢の名前。言語の名前は、その言語自身の書き方（`LANGUAGE_NAMES`）で、訳さない。「自動」だけ、画面の言語で出す。 */
export function languageChoiceLabel(choice: LanguageChoice): string {
  return choice === 'auto' ? t('languageScreen.auto') : LANGUAGE_NAMES[choice];
}

export interface LanguageStorage {
  /** 覚えた文字列。無ければ `null`。読めなければ投げてよい（「自動」にする） */
  load(): string | null;
  /** 覚える。失敗したら投げてよい（何も起こさない） */
  save(value: LanguageChoice): void;
}

export interface LanguagePreference extends Pick<ValueStore<LanguageChoice>, 'get' | 'subscribe'> {
  /** 言語を選ぶ。すぐ反映して、端末にも覚える。 */
  choose(choice: LanguageChoice): void;
}

function loadChoice(storage: LanguageStorage): LanguageChoice {
  try {
    const text = storage.load();
    return (text === null ? null : parseLanguageChoice(text)) ?? 'auto';
  } catch {
    return 'auto';
  }
}

export function createLanguagePreference(storage: LanguageStorage): LanguagePreference {
  const store = createValueStore<LanguageChoice>(loadChoice(storage));
  return {
    get: store.get,
    subscribe: store.subscribe,
    choose(choice) {
      store.set(choice);
      try {
        storage.save(choice);
      } catch {
        // 覚えられなくても、この起動中は、選んだ言語で使える
      }
    },
  };
}
