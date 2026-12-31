import type { Translation } from '../types.ts';
import type { settings as ja } from '../ja/settings.ts';

export const settings: Translation<typeof ja> = {
  'settings.title': 'Settings',
  'settings.group.heading': 'This group',
  'settings.row.categories': 'Categories and splits',
  'settings.row.recurring': 'Recurring expenses',
  'settings.row.members': 'Members and invitations',
  'settings.row.groupSettings': 'Group settings',
  'settings.app.heading': 'App settings (this device only)',
  'settings.row.language': 'Language',
  'settings.row.keypad': 'Keypad layout',
  'settings.account.heading': 'Account',
  'settings.row.deleteAccount': 'Delete account',
  'settings.row.about': 'About this app',

  'about.openFailed': "Couldn't open the page. Make sure a browser is available and try again.",
  'about.openHint': 'Opens in your browser',
  'about.licenses': 'Licenses',
  'about.version': 'Version',

  'languageScreen.lead':
    "Choose the language of the app. This applies only to this device and doesn't change what other members see. Things you've already entered, such as category names, aren't translated.",
  'languageScreen.auto': 'Automatic',
  'languageScreen.autoDescription': "Follows your device's language (currently {language})",

  'keypadScreen.lead':
    'Choose how the digits are arranged on the keypad you use to enter amounts. This setting applies to this device only, not to your group or other members.',

  'licenses.intro': 'This app uses the following open-source software. Tap an item to see the full license text.',
  'licenses.googleHeading': 'Google libraries',
  'licenses.googleIntro':
    "The following Google libraries are not open source. They are provided under the Android Software Development Kit License. Tap an item to see what's included and to read the terms.",
  'licenses.hint.collapseText': 'Hides the full text',
  'licenses.hint.expandText': 'Shows the full text',
  'licenses.hint.collapseDetail': 'Hides the details',
  'licenses.hint.expandDetail': 'Shows what is included and the terms',
  'licenses.includes': 'Includes:\n{items}',
  'licenses.readTerms': 'Read the terms',

  'deleteAccount.bullet': '•',
  'deleteAccount.point1': 'You leave every group you belong to right away, without waiting for the end of the month.',
  'deleteAccount.point2':
    'Your display name becomes "Deleted user". The contents of expenses (including any text you typed in freely) and settlement records stay in the group for the remaining members and are not deleted.',
  'deleteAccount.point3': 'A group where you are the only member left is deleted along with its data.',
  'deleteAccount.point4':
    'If a payment has not been settled, it can no longer be carried over to the next month once you delete your account. The amount and direction stay on record, so the remaining members check it and mark it as settled.',
  'deleteAccount.point5': "This can't be undone.",
  'deleteAccount.lead': 'If you delete your account:',
  'deleteAccount.confirmTitle': 'Delete your account?',
  'deleteAccount.confirmMessage':
    "This can't be undone. Next, you'll verify your identity on the Apple or Google screen you used to sign in.",
  'deleteAccount.confirmAction': 'Delete',
  'deleteAccount.working': "Verifying your identity and deleting your account. Please stay on this screen until it's done.",

  'join.title': 'Invitation to a group',
  'join.titleUnavailable': "This invitation can't be used",
  'join.checking': 'Checking the invitation',
  'join.group': 'Group',
  'join.invitedBy': 'Invited by',
  'join.submit': 'Join',

  'joinByUrl.title': 'Join with an invitation link',
  'joinByUrl.lead':
    "Paste the link you received from the person who invited you. You can also paste the whole message. You don't need to create a group.",
  'joinByUrl.label': 'Invitation link',
  'joinByUrl.submit': 'Continue to confirmation',
};
