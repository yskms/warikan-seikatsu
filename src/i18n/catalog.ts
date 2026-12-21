// 全言語の辞書をまとめる。**日本語（`ja/`）が正本**。キーは、機能ごとのファイルに分け、名前は `機能.名前` にする
// （別のファイルとキーがぶつからないようにするため）。足したら、全言語に同じキーを足す（足りない・余分なキーは、型検査で
// 落ちる）。言語を足す手順は docs/i18n.md。
import { auth as jaAuth } from './ja/auth.ts';
import { common as jaCommon } from './ja/common.ts';
import { errors as jaErrors } from './ja/errors.ts';
import { messages as jaMessages } from './ja/messages.ts';
import { auth as enAuth } from './en/auth.ts';
import { common as enCommon } from './en/common.ts';
import { errors as enErrors } from './en/errors.ts';
import { messages as enMessages } from './en/messages.ts';

export const ja = {
  ...jaCommon,
  ...jaErrors,
  ...jaAuth,
  ...jaMessages,
} as const;

export type MessageKey = keyof typeof ja;
export type JaMessages = typeof ja;

export const en: Record<MessageKey, string> = {
  ...enCommon,
  ...enErrors,
  ...enAuth,
  ...enMessages,
};
