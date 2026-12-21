import type { Translation } from '../types.ts';
import type { messages as ja } from '../ja/messages.ts';

export const messages: Translation<typeof ja> = {
  // Loading the home screen
  'home.loadError.invalidRequest':
    "Couldn't load the data. The group may have changed. If reopening the app doesn't help, update to the latest version and try again.",
  'home.loadError.invalidResponse':
    "Couldn't load the data. This can be caused by your connection, such as a Wi-Fi login page. If it keeps happening, update the app to the latest version and try again.",
  'home.loadError.generic': "Couldn't load the data. Please wait a moment and try again.",

  // Loading and creating groups
  'group.loadError.invalidRequest': "Couldn't load your groups. Please update the app to the latest version and try again.",
  'group.loadError.invalidResponse':
    "Couldn't load your groups. This can be caused by your connection, such as a Wi-Fi login page. If it keeps happening, update the app to the latest version and try again.",
  'group.loadError.generic': "Couldn't load your groups. Please wait a moment and try again.",
  'group.createError.invalidRequest':
    "Couldn't create the group. Check your device's date and time settings, update the app to the latest version, and try again.",
  'group.createError.invalidResponse':
    "Couldn't read the server's response. This can be caused by your connection, such as a Wi-Fi login page. The group may have been created, so reopen the app and check.",
  'group.createError.generic': "Couldn't create the group. Please wait a moment and try again.",

  // Pasting an invite link and joining
  'join.input.empty': 'Please paste the invite link.',
  'join.input.notFound':
    "We couldn't find an invite link. Paste the link you received from the person who invited you, exactly as it is. If that doesn't work, paste just the link itself.",
  'join.unavailable': "This invite link can't be used. Ask the person who invited you to send you a new link.",
  'join.groupFull': 'This group is full (up to 5 people).',
  'join.preview.failed': "Couldn't check the invite.",
  'join.preview.invalidResponse':
    'This can be caused by your connection, such as a Wi-Fi login page. If it keeps happening, update the app to the latest version and try again.',
  'join.rejected.invalidRequest': "Couldn't join. Please update the app to the latest version and try again.",
  'join.failed.conflict': 'This overlapped with another change. Please tap "Join" again.',
  'join.failed.network':
    "Couldn't connect. You may already have joined. Check your connection and tap \"Join\" again.",
  'join.failed.serverBusy':
    'The server is busy right now. You may already have joined. Please wait a moment and tap "Join" again.',
  'join.failed.invalidResponse':
    "Couldn't read the server's response. You may already have joined. Please tap \"Join\" again. This can be caused by your connection, such as a Wi-Fi login page.",
  'join.failed.generic': "Couldn't join. You may already have joined. Please wait a moment and tap \"Join\" again.",

  // Issuing and revoking invites
  'invite.shareFailed':
    "Couldn't open the share sheet. The invite has been created, so try again with \"Share\" in the list below.",
  'invite.issue.failed': "Couldn't create the invite.",
  'invite.issue.groupFull': 'This group is full.',
  'invite.issue.tooMany': 'You have too many unused invites. Revoke the ones you no longer need and try again.',
  'invite.issue.forbidden': "You've confirmed that you're leaving, so you can't invite people to this group.",
  'invite.issue.notFound': "Couldn't open this group. The group may have changed.",
  'invite.issue.invalidResponse':
    "Couldn't read the server's response. This can be caused by your connection, such as a Wi-Fi login page. Please try again.",
  'invite.revoke.failed': "Couldn't revoke the invite.",
  'invite.revoke.alreadyUsed': 'This invite has already been used.',
  'invite.revoke.notFound': "Couldn't open this invite. The group may have changed.",

  // Leaving a group
  'leave.failed.request': "Couldn't choose to leave.",
  'leave.failed.cancel': "Couldn't cancel leaving.",
  'leave.error.alreadyRequested': "You've already chosen to leave.",
  'leave.error.confirmed': 'Your departure has already been confirmed.',
  'leave.error.notLeaving': "You haven't chosen to leave.",
  'leave.error.deleteNotAcknowledged':
    "Things have changed, and all of the group's data will now be deleted when your departure is confirmed. Please review and confirm again.",
  'leave.error.notFound': "Couldn't open this group. The group may have changed.",
  'leave.error.invalidResponse':
    "Couldn't read the server's response. This can be caused by your connection, such as a Wi-Fi login page. Please try again.",
  'leave.done.confirmedTitle': 'You left the group',
  'leave.done.confirmedMessage':
    'Your departure is confirmed. While settlements remain, you can still view this group\'s records.',
  'leave.done.groupDeletedTitle': 'Group deleted',
  'leave.done.groupDeletedMessage':
    'The last member left, so all of the group\'s data has been deleted. This cannot be undone.',

  // Closing months, settling and carrying over
  'settlement.groupDeleted':
    "The last member left, so all of the group's data has been deleted. This cannot be undone.",
  'settlement.previousMonth': 'the previous month',
  'settlement.failed.close': "Couldn't close the month.",
  'settlement.failed.settle': "Couldn't mark it as settled.",
  'settlement.failed.carry': "Couldn't carry it over.",
  'settlement.confirmInHome.close': 'Check the home screen to see whether the month was closed.',
  'settlement.confirmInHome.other': 'Check the home screen to see whether it went through.',
  'settlement.error.conflictClose': 'Things have changed. Please review and close the month again.',
  'settlement.error.conflictOther': 'Things have changed. Please check the screen and try again.',
  'settlement.error.deleteNotAcknowledged':
    "Things have changed. Closing this month will now delete all of the group's data, so please review and confirm again.",
  'settlement.error.monthClosed': 'This month has already been closed.',
  'settlement.error.monthSkipped': "This month was skipped when a later month was closed, so it can't be closed.",
  'settlement.error.monthNotStarted': "This month hasn't started yet.",
  'settlement.error.previousNotClosed': 'Please close {month} first.',
  'settlement.error.previousUnsettled': 'Please settle up {month} first.',
  'settlement.error.transferSettled': 'This payment has already been settled.',
  'settlement.error.transferCarried': 'This payment has already been carried over.',
  'settlement.error.transferHandled': 'This payment has already been handled.',
  'settlement.error.notCarryable':
    "This payment involves a member who is leaving or a deleted user, so it can't be carried over. Please mark it as settled.",
  'settlement.error.notFoundClose':
    "Couldn't check this group. You may no longer be a member, or the group may have been deleted.",
  'settlement.error.notFoundOther': "Couldn't check this payment. The group may have changed.",
  'settlement.error.forbidden': "This isn't a month you can close.",
  'settlement.error.invalidResponse':
    "Couldn't confirm the result. This can be caused by your connection, such as a Wi-Fi login page. {confirm} It's safe to try again; it won't be applied twice.",

  // Saving and deleting expenses
  'expense.verb.save': 'save',
  'expense.verb.remove': 'delete',
  'expense.error.conflict': 'Another member made a change. Please {verb} again.',
  'expense.error.monthClosed': "This month has been closed, so it can't be changed. Close this sheet and check the home screen.",
  'expense.error.monthNotRegisterable': "Expenses can no longer be added to this month. Please choose a different month.",
  'expense.error.memberUnnamed': 'That member',
  'expense.error.memberNamed': '{name}',
  'expense.error.memberAsPayerAndSplit':
    "{who} can't be the payer or have a share this month. Please change the payer and how the cost is split.",
  'expense.error.memberAsPayer': "{who} can't be the payer this month. Please choose a different payer.",
  'expense.error.memberUnnamedInSplit':
    "The split includes a member who can't be used for expenses this month. Please change how the cost is split.",
  'expense.error.memberNamedInSplit': "{name} can't have a share this month. Please change how the cost is split.",
  'expense.error.categoryNotAvailable': "This category can't be used anymore. Please choose a different one.",
  'expense.error.currencyMismatch': "The group's currency has changed. Close this sheet and open it again.",
  'expense.error.notFoundRemove': 'This expense has already been deleted. Close this sheet and check the home screen.',
  'expense.error.notFound':
    "This expense has already been deleted or can't be viewed. Close this sheet and check the home screen.",
  'expense.error.forbidden': "You can't add or change expenses in this group.",
  'expense.error.invalidRequest': "Couldn't {verb} it. Please update the app to the latest version and try again.",
  'expense.error.network': "Couldn't connect. What you entered is still here. Please check your connection and try again.",
  'expense.error.serverBusy':
    'The server is busy right now. What you entered is still here. Please wait a moment and try again.',
  'expense.error.invalidResponse':
    "Couldn't confirm the result. This can be caused by your connection, such as a Wi-Fi login page. It's safe to {verb} again; it won't be applied twice.",
  'expense.error.generic': "Couldn't {verb} it. Please wait a moment and try again.",
};
