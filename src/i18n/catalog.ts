// 全言語の辞書（`ja`・`en`・`zh`・`vi`）をまとめる。**日本語（`ja/`）が正本**。キーは、機能ごとのファイルに分け、名前は `機能.名前` にする
// （別のファイルとキーがぶつからないようにするため）。足したら、全言語に同じキーを足す（足りない・余分なキーは、型検査で
// 落ちる）。言語を足す手順は docs/i18n.md。
import { app as jaApp } from './ja/app.ts';
import { auth as jaAuth } from './ja/auth.ts';
import { categoryMessages as jaCategoryMessages } from './ja/categoryMessages.ts';
import { categoryUi as jaCategoryUi } from './ja/categoryUi.ts';
import { common as jaCommon } from './ja/common.ts';
import { errors as jaErrors } from './ja/errors.ts';
import { expenseUi as jaExpenseUi } from './ja/expenseUi.ts';
import { forms as jaForms } from './ja/forms.ts';
import { groupSettingsMessages as jaGroupSettingsMessages } from './ja/groupSettingsMessages.ts';
import { home as jaHome } from './ja/home.ts';
import { homeUi as jaHomeUi } from './ja/homeUi.ts';
import { membersUi as jaMembersUi } from './ja/membersUi.ts';
import { messages as jaMessages } from './ja/messages.ts';
import { misc as jaMisc } from './ja/misc.ts';
import { recurringMessages as jaRecurringMessages } from './ja/recurringMessages.ts';
import { recurringUi as jaRecurringUi } from './ja/recurringUi.ts';
import { settings as jaSettings } from './ja/settings.ts';
import { views as jaViews } from './ja/views.ts';
import { app as enApp } from './en/app.ts';
import { auth as enAuth } from './en/auth.ts';
import { categoryMessages as enCategoryMessages } from './en/categoryMessages.ts';
import { categoryUi as enCategoryUi } from './en/categoryUi.ts';
import { common as enCommon } from './en/common.ts';
import { errors as enErrors } from './en/errors.ts';
import { expenseUi as enExpenseUi } from './en/expenseUi.ts';
import { forms as enForms } from './en/forms.ts';
import { groupSettingsMessages as enGroupSettingsMessages } from './en/groupSettingsMessages.ts';
import { home as enHome } from './en/home.ts';
import { homeUi as enHomeUi } from './en/homeUi.ts';
import { membersUi as enMembersUi } from './en/membersUi.ts';
import { messages as enMessages } from './en/messages.ts';
import { misc as enMisc } from './en/misc.ts';
import { recurringMessages as enRecurringMessages } from './en/recurringMessages.ts';
import { recurringUi as enRecurringUi } from './en/recurringUi.ts';
import { settings as enSettings } from './en/settings.ts';
import { views as enViews } from './en/views.ts';
import { app as zhApp } from './zh/app.ts';
import { auth as zhAuth } from './zh/auth.ts';
import { categoryMessages as zhCategoryMessages } from './zh/categoryMessages.ts';
import { categoryUi as zhCategoryUi } from './zh/categoryUi.ts';
import { common as zhCommon } from './zh/common.ts';
import { errors as zhErrors } from './zh/errors.ts';
import { expenseUi as zhExpenseUi } from './zh/expenseUi.ts';
import { forms as zhForms } from './zh/forms.ts';
import { groupSettingsMessages as zhGroupSettingsMessages } from './zh/groupSettingsMessages.ts';
import { home as zhHome } from './zh/home.ts';
import { homeUi as zhHomeUi } from './zh/homeUi.ts';
import { membersUi as zhMembersUi } from './zh/membersUi.ts';
import { messages as zhMessages } from './zh/messages.ts';
import { misc as zhMisc } from './zh/misc.ts';
import { recurringMessages as zhRecurringMessages } from './zh/recurringMessages.ts';
import { recurringUi as zhRecurringUi } from './zh/recurringUi.ts';
import { settings as zhSettings } from './zh/settings.ts';
import { views as zhViews } from './zh/views.ts';
import { app as viApp } from './vi/app.ts';
import { auth as viAuth } from './vi/auth.ts';
import { categoryMessages as viCategoryMessages } from './vi/categoryMessages.ts';
import { categoryUi as viCategoryUi } from './vi/categoryUi.ts';
import { common as viCommon } from './vi/common.ts';
import { errors as viErrors } from './vi/errors.ts';
import { expenseUi as viExpenseUi } from './vi/expenseUi.ts';
import { forms as viForms } from './vi/forms.ts';
import { groupSettingsMessages as viGroupSettingsMessages } from './vi/groupSettingsMessages.ts';
import { home as viHome } from './vi/home.ts';
import { homeUi as viHomeUi } from './vi/homeUi.ts';
import { membersUi as viMembersUi } from './vi/membersUi.ts';
import { messages as viMessages } from './vi/messages.ts';
import { misc as viMisc } from './vi/misc.ts';
import { recurringMessages as viRecurringMessages } from './vi/recurringMessages.ts';
import { recurringUi as viRecurringUi } from './vi/recurringUi.ts';
import { settings as viSettings } from './vi/settings.ts';
import { views as viViews } from './vi/views.ts';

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
  ...jaForms,
  ...jaMisc,
  ...jaApp,
  ...jaHomeUi,
  ...jaSettings,
  ...jaExpenseUi,
  ...jaCategoryUi,
  ...jaRecurringUi,
  ...jaMembersUi,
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
  ...enForms,
  ...enMisc,
  ...enApp,
  ...enHomeUi,
  ...enSettings,
  ...enExpenseUi,
  ...enCategoryUi,
  ...enRecurringUi,
  ...enMembersUi,
};

export const zh: Record<MessageKey, string> = {
  ...zhCommon,
  ...zhErrors,
  ...zhAuth,
  ...zhMessages,
  ...zhCategoryMessages,
  ...zhRecurringMessages,
  ...zhGroupSettingsMessages,
  ...zhHome,
  ...zhViews,
  ...zhForms,
  ...zhMisc,
  ...zhApp,
  ...zhHomeUi,
  ...zhSettings,
  ...zhExpenseUi,
  ...zhCategoryUi,
  ...zhRecurringUi,
  ...zhMembersUi,
};

export const vi: Record<MessageKey, string> = {
  ...viCommon,
  ...viErrors,
  ...viAuth,
  ...viMessages,
  ...viCategoryMessages,
  ...viRecurringMessages,
  ...viGroupSettingsMessages,
  ...viHome,
  ...viViews,
  ...viForms,
  ...viMisc,
  ...viApp,
  ...viHomeUi,
  ...viSettings,
  ...viExpenseUi,
  ...viCategoryUi,
  ...viRecurringUi,
  ...viMembersUi,
};
