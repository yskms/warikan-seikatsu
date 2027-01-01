// 対応する言語。**画面の言語は、設定の「言語」で選んだもの。「自動」（初期値）なら、端末の言語（OSの言語設定。iOS・Androidの
// アプリごとの言語設定を含む）に従う**（`src/services/languagePreference.ts`・`docs/i18n.md`）。
// 言語を足す手順は docs/i18n.md。足すときは、ここ・`plural.ts`・`catalog.ts`・`app.json` の
// `expo-localization` の `supportedLocales` を揃える。

// `zh` は**簡体字**（`zh-Hans`）。繁体字（`zh-Hant`。台湾・香港・マカオ）は対応していない（`pickLocale` が、繁体字の端末を `zh` に
// しない。将来、繁体字を足すときは `zh-Hant` として別に足す）。
export const SUPPORTED_LOCALES = ['ja', 'en', 'zh', 'vi'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

/** 言語の名前（その言語自身の書き方。設定の「言語」の選択肢）。**訳さない**（読めない言語の画面からでも、自分の言語を選び直せるように）。 */
export const LANGUAGE_NAMES: Readonly<Record<Locale, string>> = { ja: '日本語', en: 'English', zh: '简体中文', vi: 'Tiếng Việt' };

/** 言語の名前を画面読み上げに読ませる言語（BCP 47。iOSの `accessibilityLanguage`）。指定しないと、端末の言語の声で読まれる。 */
export const SPEECH_LANGUAGES: Readonly<Record<Locale, string>> = { ja: 'ja-JP', en: 'en-US', zh: 'zh-CN', vi: 'vi-VN' };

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
  /**
   * **端末の地域設定**（`JP` など）。`expo-localization` の `regionCode`。iOSは「言語と地域」の「地域」で、言語の一覧のどの行にも同じ値が入る。
   * AndroidのMIUIは、独自の地域選択（`ro.miui.region`）の値。**言語そのものの地域ではない**（`zh-TW` の言語でも、地域が `CN` になりうる）。
   * 端末の地域が日本かの判定（`pickLocale` の最後）に使う。無くてもよい（テスト・取れない端末）
   */
  regionCode?: string | null;
  /** **言語そのものの地域**（`zh-TW` の `TW`）。`expo-localization` の `languageRegionCode`。中国語の簡体字・繁体字の見分けで、`regionCode` より先に見る。無くてもよい */
  languageRegionCode?: string | null;
  /** 文字体系（`Hans`・`Hant`）。`expo-localization` の `languageScriptCode`。中国語の簡体字・繁体字の見分けに使う。無くてもよい */
  languageScriptCode?: string | null;
}

function isSupported(code: string): code is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(code);
}

/** 繁体字を使う地域（文字体系が分からないときの判定。`zh-TW`・`zh-HK`・`zh-MO`。Androidは、文字体系を返さないことがある）。 */
const TRADITIONAL_REGIONS: readonly string[] = ['TW', 'HK', 'MO'];

function nonEmpty(value: string | null | undefined): string | undefined {
  return value === null || value === undefined || value === '' ? undefined : value;
}

/**
 * 中国語の端末が、簡体字か。文字体系（`Hans`・`Hant`）が分かれば、それで決める。無ければ、言語タグの中の文字体系（`zh-Hant-TW`）、
 * それも無ければ**言語そのものの地域**（`languageRegionCode`、無ければ言語タグの地域。台湾・香港・マカオは繁体字、それ以外は簡体字）、
 * それも無ければ（`zh` だけのタグ）端末の地域設定（`regionCode`）。**`regionCode` を先に見ない**: 端末の地域設定で、言語の地域ではない
 * （MIUI などで、`zh-TW` の言語に地域 `CN`、`zh-CN` の言語に地域 `TW` が付いても、言語の地域で決める）。繁体字の端末の画面を、
 * 簡体字にしない（読めても、利用者が選んだ表記ではない）ので、そのときは、対応していない言語として、次の言語か、予備の言語へ進む。
 */
function isSimplifiedChinese(entry: DeviceLocale): boolean {
  const parts = entry.languageTag.split(/[-_]/);
  const script = nonEmpty(entry.languageScriptCode) ?? parts.find((part) => /^(hans|hant)$/i.test(part));
  if (script !== undefined) return script.toLowerCase() === 'hans';
  const tagRegion = parts[1] !== undefined && /^[a-z]{2}$/i.test(parts[1]) ? parts[1] : undefined;
  const region = (nonEmpty(entry.languageRegionCode) ?? tagRegion ?? nonEmpty(entry.regionCode))?.toUpperCase();
  return region === undefined || !TRADITIONAL_REGIONS.includes(region);
}

/**
 * 端末の言語（優先順）から、画面の言語を決める。先頭から見て、最初に対応している言語を使う
 * （`['fr-FR', 'ja-JP']` なら日本語）。1つも対応していなければ、端末の地域が日本（`JAPAN_REGION`）なら日本語、それ以外は `FALLBACK_LOCALE`。
 */
export function pickLocale(preferred: readonly DeviceLocale[]): Locale {
  for (const entry of preferred) {
    const code = (entry.languageCode ?? entry.languageTag.split(/[-_]/)[0] ?? '').toLowerCase();
    if (code === 'zh') {
      if (isSimplifiedChinese(entry)) return 'zh';
      continue;
    }
    if (isSupported(code)) return code;
  }
  return preferred.some((entry) => entry.regionCode?.toUpperCase() === JAPAN_REGION) ? 'ja' : FALLBACK_LOCALE;
}
