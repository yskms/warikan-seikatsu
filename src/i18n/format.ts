// 文言のテンプレートの展開。書き方は2つだけ（ICU MessageFormat の一部）:
//   `{name}`                                          値を入れる
//   `{count, plural, one {# item} other {# items}}`   複数形（`#` は数）。日本語は、複数形を使わない
// 中身の `{}` は入れ子にできる（複数形の枠の中に `{name}` を書ける）。
import { pluralCategory } from './plural.ts';
import type { Locale } from './locales.ts';

export type Params = Readonly<Record<string, string | number>>;

/** `{` に対応する `}` の位置（入れ子を数える）。無ければ -1。 */
function closingBrace(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === '{') depth += 1;
    else if (text[i] === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** `one {…} other {…}` を、区分 → 本文の表にする。 */
function parseForms(text: string): Map<string, string> {
  const forms = new Map<string, string>();
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i);
    if (open === -1) break;
    const close = closingBrace(text, open);
    if (close === -1) break;
    forms.set(text.slice(i, open).trim(), text.slice(open + 1, close));
    i = close + 1;
  }
  return forms;
}

export function formatMessage(template: string, params: Params | undefined, locale: Locale): string {
  let out = '';
  let i = 0;
  while (i < template.length) {
    const open = template.indexOf('{', i);
    if (open === -1) {
      out += template.slice(i);
      break;
    }
    out += template.slice(i, open);
    const close = closingBrace(template, open);
    if (close === -1) {
      // 閉じていない。壊れたテンプレートは、そのまま出す（`i18n.test.ts` が、全言語の文言の形を検べる）
      out += template.slice(open);
      break;
    }
    const inner = template.slice(open + 1, close);
    const comma = inner.indexOf(',');
    if (comma === -1) {
      const value = params?.[inner.trim()];
      out += value === undefined ? `{${inner}}` : String(value);
    } else {
      const name = inner.slice(0, comma).trim();
      const rest = inner.slice(comma + 1);
      const kind = rest.slice(0, rest.indexOf(',')).trim();
      const raw = params?.[name];
      const n = typeof raw === 'number' ? raw : Number(raw);
      if (kind === 'plural' && raw !== undefined && Number.isFinite(n)) {
        const forms = parseForms(rest.slice(rest.indexOf(',') + 1));
        const body = forms.get(pluralCategory(locale, n)) ?? forms.get('other') ?? '';
        out += formatMessage(body.replaceAll('#', String(n)), params, locale);
      } else {
        out += `{${inner}}`;
      }
    }
    i = close + 1;
  }
  return out;
}

/** テンプレートに書いてある値の名前（`{name}`・`{count, plural, …}` の `count`。複数形の枠の中の `{name}` も含む）。検査用。 */
export function placeholderNames(template: string): string[] {
  const names = new Set<string>();
  let i = 0;
  while (i < template.length) {
    const open = template.indexOf('{', i);
    if (open === -1) break;
    const close = closingBrace(template, open);
    if (close === -1) break;
    const inner = template.slice(open + 1, close);
    const comma = inner.indexOf(',');
    if (comma === -1) {
      names.add(inner.trim());
    } else {
      names.add(inner.slice(0, comma).trim());
      const rest = inner.slice(comma + 1);
      const forms = parseForms(rest.slice(rest.indexOf(',') + 1));
      for (const body of forms.values()) for (const nested of placeholderNames(body)) names.add(nested);
    }
    i = close + 1;
  }
  return [...names].sort();
}
