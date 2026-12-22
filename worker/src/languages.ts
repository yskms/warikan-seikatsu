// グループを作るときの言語（初期の費目の名前を決める）。**グループには保存しない**（作ったあとの費目は、利用者が自由に直す名前で、
// メンバーごとに画面の言語が違ってもよい）。アプリ（`src/i18n/locales.ts`）とはコードを共有せず、両側に書く（docs/i18n.md）。
// 言語を足すときは、ここ・`groups.ts` の `DEFAULT_CATEGORY_NAMES`・アプリの `SUPPORTED_LOCALES` を揃える。
export const LANGUAGES = ['ja', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

/** `language` を送らないクライアント（この項目を知らない古いアプリ）は、これまでどおり日本語の費目になる。 */
export const DEFAULT_LANGUAGE: Language = 'ja';

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
}

/**
 * `Accept-Language` から、使う言語を決める（招待URLの案内ページ。ブラウザの言語に合わせる）。品質値（`q`）の高い順に見て、
 * 最初に対応している言語。1つも無い・ヘッダーが無いときは、英語（アプリの `FALLBACK_LOCALE` と同じ）。**ただし、日本からのアクセス
 * （`country` が `JP`。Cloudflareが付ける `request.cf.country`）なら、日本語**（アプリの `JAPAN_REGION` と同じ考え。多言語になる前は、
 * 案内ページは誰にでも日本語だった）。
 */
export function pickLanguage(acceptLanguage: string | null, country?: string | null): Language {
  const fallback: Language = country?.toUpperCase() === 'JP' ? 'ja' : 'en';
  if (acceptLanguage === null) return fallback;
  const candidates = acceptLanguage
    .split(',')
    .map((part, index) => {
      const [tag = '', ...params] = part.trim().split(';');
      const qParam = params.map((param) => param.trim()).find((param) => param.toLowerCase().startsWith('q='));
      const q = qParam === undefined ? 1 : Number(qParam.slice(2));
      return { language: tag.trim().split('-')[0]!.toLowerCase(), q: Number.isFinite(q) ? q : 0, index };
    })
    .filter((candidate) => candidate.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);
  for (const candidate of candidates) {
    if (isLanguage(candidate.language)) return candidate.language;
  }
  return fallback;
}
