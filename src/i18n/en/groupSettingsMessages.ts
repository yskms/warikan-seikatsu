import type { Translation } from '../types.ts';
import type { groupSettingsMessages as ja } from '../ja/groupSettingsMessages.ts';

export const groupSettingsMessages: Translation<typeof ja> = {
  'groupSettings.failed.groupAndMeNotSent':
    "Couldn't save the group name and currency. Your own settings haven't been saved yet either.",
  'groupSettings.failed.group': "Couldn't save the group name and currency.",
  'groupSettings.failed.meAfterGroup': "The group name and currency were saved, but your own settings couldn't be saved.",
  'groupSettings.failed.me': "Couldn't save your settings.",
  'groupSettings.error.avatarText': 'Please fix the icon text and try again.',
  'groupSettings.error.forbidden': "Members who have confirmed they're leaving can't change the group name or currency.",
  'groupSettings.error.currencyLocked':
    "The currency can't be changed while the group has expenses, recurring expenses, shares with a cap, or closed months.",
  'groupSettings.error.notFound': "Couldn't open this group. The group may have changed.",
  'groupSettings.error.invalidResponse':
    "Couldn't read the server's response. This can be caused by your connection, such as a Wi-Fi login page. Please try again.",
  'groupSettings.discard.partlySaved':
    "The group name and currency you saved a moment ago won't be reverted. The changes you're entering now won't be saved.",
  'groupSettings.discard.default': "What you entered won't be saved.",
};
