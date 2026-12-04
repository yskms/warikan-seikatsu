// 名前などの短い文字列の検査（グループ名・表示名・費目の名前）。DBに依存しない。
import { codePointLength } from './expenseInput.ts';

// 制御文字（改行・タブ・NULを含む）。名前に入ると、表示が崩れる。SQLite の length() は NUL で数えが止まる。
// eslint-disable-next-line no-control-regex
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f-\u009f]/;

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

// 見えない文字だけ（書式文字・結合文字・空白・フィラー）。アイコンの丸に入れても、空の丸になる。
const INVISIBLE_ONLY = /^[\p{Cf}\p{M}\p{Z}\u115f\u1160\u2800\u3164\uffa0]*$/u;

/**
 * 前後の空白を落として、見える文字（字素）がちょうど1つで、`maxLength` コードポイント以下で、制御文字を含まない文字列
 * （アイコンの文字。絵文字は、複数のコードポイントでも1文字）。満たさなければ null。
 * **見えない文字だけ**（ゼロ幅スペース・ZWJ・異体字セレクタ・結合文字だけ・ハングルの埋め字など）も断る: 空の丸のアイコンになり、
 * 「空にすると名前の頭文字に戻る」と思って入れた人に、戻らない理由が分からない（戻すのは `null`）。
 */
export function parseSingleGrapheme(value: unknown, maxLength: number): string | null {
  const label = parseLabel(value, maxLength);
  if (label === null) return null;
  if (INVISIBLE_ONLY.test(label)) return null;
  let count = 0;
  for (const _ of graphemes.segment(label)) {
    count += 1;
    if (count > 1) return null;
  }
  return label;
}

/**
 * 前後の空白を落として、1文字以上、`maxLength` 文字（コードポイント）以下で、制御文字を含まない文字列。
 * 満たさなければ null。上限は、DDLの CHECK（`length()`）と同じ数え方。
 */
export function parseLabel(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed === '' || codePointLength(trimmed) > maxLength) return null;
  if (CONTROL_CHARACTERS.test(trimmed)) return null;
  return trimmed;
}
