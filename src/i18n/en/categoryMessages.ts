import type { Translation } from '../types.ts';
import type { categoryMessages as ja } from '../ja/categoryMessages.ts';

export const categoryMessages: Translation<typeof ja> = {
  'category.failed.save-share': "Couldn't save the shares.",
  'category.failed.acknowledge-reset': "Couldn't dismiss the notice.",
  'category.failed.reset-equal': "Couldn't make the shares equal.",
  'category.failed.create': "Couldn't add the category.",
  'category.failed.create-update': "The category was added, but what you entered couldn't be applied.",
  'category.failed.update': "Couldn't change the category.",
  'category.failed.reorder': "Couldn't save the new order.",
  'category.unsaved.created':
    'The category has already been added. Your changes will not be saved, and the name and other details stay as they were when it was added.',
  'category.unsaved.profileSaved':
    'The name, icon and color you saved earlier will stay. Your other changes will not be saved.',
  'category.unsaved.default': 'Your changes will not be saved.',
  'category.error.conflictReloaded':
    'This overlapped with another change, so the screen was reloaded. Please review it and try again.',
  'category.error.monthClosed': "This month has already been closed. Shares for a closed month can't be changed.",
  'category.error.monthNotEditableRange':
    "Shares for this month can't be changed. Please choose a month from {from} to {to}.",
  'category.error.monthNotEditable': "Shares for this month can't be changed.",
  'category.error.membersChanged':
    "The members have changed, so your changes couldn't be saved. The screen was reloaded. Please review it and save again.",
  'category.error.categoriesChanged':
    "The categories have changed, so the new order couldn't be saved. The screen was reloaded. Please reorder again.",
  'category.error.tooMany': 'You can have up to 30 categories (categories you no longer use count too).',
  'category.error.currencyMismatch': "The group's currency has changed. Please reopen this screen.",
  'category.error.forbidden': "You've confirmed that you're leaving, so you can't make changes.",
  'category.error.notFound':
    "Couldn't check the group or category. You may no longer be a member, or the group may have been deleted.",
  'category.error.invalidResponse':
    "Couldn't confirm the result. This can be caused by your connection, such as a Wi-Fi login page. It's safe to try again; it won't be applied twice.",
};
