// 全言語の辞書をまとめる。**日本語（`ja/`）が正本**。キーは、機能ごとのファイルに分け、名前は `機能.名前` にする
// （別のファイルとキーがぶつからないようにするため）。足したら、全言語に同じキーを足す（足りない・余分なキーは、型検査で
// 落ちる）。言語を足す手順は docs/i18n.md。
import { auth as jaAuth } from './ja/auth.ts';
import { categoryMessages as jaCategoryMessages } from './ja/categoryMessages.ts';
import { common as jaCommon } from './ja/common.ts';
import { errors as jaErrors } from './ja/errors.ts';
import { groupSettingsMessages as jaGroupSettingsMessages } from './ja/groupSettingsMessages.ts';
import { home as jaHome } from './ja/home.ts';
import { messages as jaMessages } from './ja/messages.ts';
import { recurringMessages as jaRecurringMessages } from './ja/recurringMessages.ts';
import { views as jaViews } from './ja/views.ts';
import { auth as enAuth } from './en/auth.ts';
import { categoryMessages as enCategoryMessages } from './en/categoryMessages.ts';
import { common as enCommon } from './en/common.ts';
import { errors as enErrors } from './en/errors.ts';
import { groupSettingsMessages as enGroupSettingsMessages } from './en/groupSettingsMessages.ts';
import { home as enHome } from './en/home.ts';
import { messages as enMessages } from './en/messages.ts';
import { recurringMessages as enRecurringMessages } from './en/recurringMessages.ts';
import { views as enViews } from './en/views.ts';

export const ja = {
  ...jaCommon,
  ...jaErrors,
  ...jaAuth,
  ...jaMessages,
  ...jaCategoryMessages,
  ...jaRecurringMessages,
  ...jaGroupSettingsMessages,
  ...jaHome,
  ...jaViews,
} as const;

export type MessageKey = keyof typeof ja;
export type JaMessages = typeof ja;

export const en: Record<MessageKey, string> = {
  ...enCommon,
  ...enErrors,
  ...enAuth,
  ...enMessages,
  ...enCategoryMessages,
  ...enRecurringMessages,
  ...enGroupSettingsMessages,
  ...enHome,
  ...enViews,
};
