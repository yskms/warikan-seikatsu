import type { Translation } from '../types.ts';
import type { app as ja } from '../ja/app.ts';

export const app: Translation<typeof ja> = {
  'login.invited': 'To use the app together,\nyou need to sign in to protect your data',
  // アプリ名の英語表記は未決（docs/i18n.md）。決まるまでは、ローマ字のまま
  'login.title': 'Warikan Seikatsu',
  'login.tagline': 'Share living costs your way and settle up every month',
  'login.unreadable': "We couldn't read the sign-in information saved on this device. Please sign in again.",
  'login.apple': 'Sign in with Apple',
  'login.google': 'Sign in with Google',

  'createGroup.title': 'Create a group',
  'createGroup.lead': 'A group is where you record living costs together. You can invite the others later.',
  'createGroup.joinLink': 'Got an invitation? Tap here',
  'createGroup.joinLinkHint': 'Opens a screen where you can paste an invitation link',
  'createGroup.name': 'Group name',
  'createGroup.displayName': 'Your display name',
  'createGroup.displayNamePlaceholder': 'Your name in this group',
  'createGroup.currency': 'Currency',
  'createGroup.currencyHint': "You can't change the currency after you record an expense.",
  'createGroup.signOutHint': 'Signs you out after a confirmation',
  'createGroup.signOut': 'Sign in with a different account',
  'createGroup.submit': 'Create',
  'createGroup.timezoneError': "Couldn't get this device's time zone. Check the date and time settings on your device.",

  'tabs.home': 'Home',
  'tabs.add': 'Add expense',
  'tabs.settings': 'Settings',
};
