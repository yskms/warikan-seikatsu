// グループを作るときの言語（初期の費目の名前を決める）。**グループには保存しない**（作ったあとの費目は、利用者が自由に直す名前で、
// メンバーごとに画面の言語が違ってもよい）。アプリ（`src/i18n/locales.ts`）とはコードを共有せず、両側に書く（docs/i18n.md）。
// 言語を足すときは、ここ・`groups.ts` の `DEFAULT_CATEGORY_NAMES`・アプリの `SUPPORTED_LOCALES` を揃える。
// `zh` は簡体字（アプリの `zh` と同じ。繁体字は対応していない: `pickLanguage`）。
export const LANGUAGES = ['ja', 'en', 'zh', 'vi'] as const;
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
  const entries = acceptLanguage.split(',').map((part, index) => {
    const [tag = '', ...params] = part.trim().split(';');
    const qParam = params.map((param) => param.trim()).find((param) => param.toLowerCase().startsWith('q='));
    const q = qParam === undefined ? 1 : Number(qParam.slice(2));
    return { parts: tag.trim().toLowerCase().split('-'), q: Number.isFinite(q) ? q : 0, index };
  });
  // 中国語は簡体字だけ。繁体字（`zh-Hant`・`zh-TW`・`zh-HK`・`zh-MO`）は、簡体字のページにしない（対応していない言語として、次の候補へ）。
  const isTraditional = (parts: string[]) =>
    parts[0] === 'zh' && (parts.includes('hant') || (!parts.includes('hans') && ['tw', 'hk', 'mo'].includes(parts[1] ?? '')));
  // ブラウザは、`zh-TW,zh;q=0.9` のように、繁体字のあとに、字体を指定しない `zh` を並べる（台湾の Chrome の既定）。繁体字の利用者に簡体字を
  // 見せないよう、繁体字が挙がっているときは、字体も地域も無い `zh` は使わない（`zh-CN` のように、簡体字だと分かるものは使う）。
  const traditionalListed = entries.some((entry) => entry.q > 0 && isTraditional(entry.parts));
  const candidates = entries
    .map(({ parts, q, index }) => ({
      language: isTraditional(parts) || (traditionalListed && parts.length === 1 && parts[0] === 'zh') ? '' : parts[0]!,
      q,
      index,
    }))
    .filter((candidate) => candidate.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);
  for (const candidate of candidates) {
    if (isLanguage(candidate.language)) return candidate.language;
  }
  return fallback;
}
