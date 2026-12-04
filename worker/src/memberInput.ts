// メンバーに関わるリクエストの本文の検査（参加・自分の名前と色の変更）。形は docs/backend-design.md 9章
// 「招待・参加・脱退」「グループ・メンバー」。
import { unknownKey, type ParseResult } from './expenseInput.ts';
import { MAX_AVATAR_TEXT_LENGTH, MAX_DISPLAY_NAME_LENGTH } from './limits.ts';
import { MEMBER_COLORS } from './membership.ts';
import { parseLabel, parseSingleGrapheme } from './textInput.ts';

export interface JoinInput {
  displayName: string;
}

/**
 * 参加の本文: `{ "displayName": "…" }`。表示名は、前後の空白を落として、1〜20文字（コードポイント）。
 * 知らない項目は断る（打ち間違いを黙って捨てない）。
 */
export function parseJoin(body: Record<string, unknown>): ParseResult<JoinInput> {
  for (const key of Object.keys(body)) {
    if (key !== 'displayName') return { ok: false, field: key };
  }
  const displayName = parseLabel(body.displayName, MAX_DISPLAY_NAME_LENGTH);
  if (displayName === null) return { ok: false, field: 'displayName' };
  return { ok: true, value: { displayName } };
}

/** 自分の名前・色・アイコンの文字の変更。送った項目だけを変える。 */
export interface UpdateMeInput {
  displayName?: string;
  color?: string;
  /** アイコンの文字。`null` は「名前の頭文字に戻す」（`undefined`＝送っていない、とは別） */
  avatarText?: string | null;
}

/**
 * `{ "displayName"?: "…", "color"?: "pink", "avatarText"?: "🐱" | null }`。1つ以上。色は、メンバーの色の一覧
 * （`MEMBER_COLORS`）のキー。他のメンバーと同じ色も選べる（重ならない色を選ぶのは、参加のときだけ）。
 * `avatarText` は、前後の空白を落として、見える文字（字素）が1つ（絵文字も可。他のメンバーと同じ文字も選べる）。`null` は、名前の
 * 頭文字に戻す。空の文字列は断る（戻すのは `null`）。
 */
export function parseUpdateMe(body: Record<string, unknown>): ParseResult<UpdateMeInput> {
  const extra = unknownKey(body, ['displayName', 'color', 'avatarText']);
  if (extra !== null) return { ok: false, field: extra };
  if (Object.keys(body).length === 0) return { ok: false, field: '' };
  const value: UpdateMeInput = {};
  if (body.displayName !== undefined) {
    const displayName = parseLabel(body.displayName, MAX_DISPLAY_NAME_LENGTH);
    if (displayName === null) return { ok: false, field: 'displayName' };
    value.displayName = displayName;
  }
  if (body.color !== undefined) {
    if (typeof body.color !== 'string' || !(MEMBER_COLORS as readonly string[]).includes(body.color)) {
      return { ok: false, field: 'color' };
    }
    value.color = body.color;
  }
  if (body.avatarText !== undefined) {
    if (body.avatarText === null) {
      value.avatarText = null;
    } else {
      const avatarText = parseSingleGrapheme(body.avatarText, MAX_AVATAR_TEXT_LENGTH);
      if (avatarText === null) return { ok: false, field: 'avatarText' };
      value.avatarText = avatarText;
    }
  }
  return { ok: true, value };
}
