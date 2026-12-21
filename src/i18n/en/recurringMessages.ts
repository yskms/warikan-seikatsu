import type { Translation } from '../types.ts';
import type { recurringMessages as ja } from '../ja/recurringMessages.ts';

export const recurringMessages: Translation<typeof ja> = {
  'recurring.createdButNotUpdated': "The recurring expense was added, but your edits couldn't be applied.",
  'recurring.verb.remove': 'delete',
  'recurring.verb.pause': 'pause',
  'recurring.verb.resume': 'resume',
  'recurring.verb.save': 'save',
  'recurring.verb.pauseRetry': 'pause',
  'recurring.error.conflictClose':
    'Another member made a change. Close this screen and check the status in the recurring expenses list.',
  'recurring.error.conflict': 'Another member made a change. Please {verb} again.',
  'recurring.error.memberUnnamed': 'That member',
  'recurring.error.memberNamed': '{name}',
  'recurring.error.memberAsPayerAndSplit':
    "{who} can't be the payer or have a share. Please change the payer and how the cost is split.",
  'recurring.error.memberAsPayer': "{who} can't be the payer. Please choose a different payer.",
  'recurring.error.memberUnnamedInSplit':
    "The split includes a member who can't be used. Please change how the cost is split.",
  'recurring.error.memberNamedInSplit': "{name} can't have a share. Please change how the cost is split.",
  'recurring.error.categoryNotAvailable':
    'This category is archived. Please choose a different category, or restore this category.',
  'recurring.error.currencyMismatch': "The group's currency has changed. Close this sheet and open it again.",
  'recurring.error.tooMany':
    "You've reached the maximum number of recurring expenses. Delete ones you no longer need and try again (you can delete a recurring expense that hasn't created any expenses yet).",
  'recurring.error.inUse':
    'A recurring expense that has already created expenses can\'t be deleted. Pause it or set an end month instead.',
  'recurring.error.notFoundRemove': 'This recurring expense has already been deleted. Close this sheet and check the list.',
  'recurring.error.notFound':
    "This recurring expense has already been deleted or can't be viewed. Close this sheet and check the list.",
  'recurring.error.forbidden': "You can't add or change recurring expenses in this group.",
  'recurring.error.invalidRequest': "Couldn't {verb} it. Please update the app to the latest version and try again.",
  'recurring.error.network':
    "Couldn't connect. What you entered is still here. Please check your connection and try again.",
  'recurring.error.serverBusy':
    'The server is busy right now. What you entered is still here. Please wait a moment and try again.',
  'recurring.error.invalidResponse':
    "Couldn't confirm the result. This can be caused by your connection, such as a Wi-Fi login page. It's safe to {verb} again; it won't be applied twice.",
  'recurring.error.generic': "Couldn't {verb} it. Please wait a moment and try again.",
  'recurring.skipped.title': "This month's expense won't be created",
  'recurring.skipped.body': 'If you need it, add the expense manually.',
};
