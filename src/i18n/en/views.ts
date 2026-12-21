import type { Translation } from '../types.ts';
import type { views as ja } from '../ja/views.ts';

export const views: Translation<typeof ja> = {
  // Member status, invite section, invite expiry
  'member.status.leaveEffective': 'Departure confirmed as of {month}',
  'member.status.leaveRequested': 'Leaving after {month} (confirmed when {month} is closed, or on {confirmDay})',
  'member.status.confirmDayNext': 'the 1st of next month',
  'member.status.confirmDay': '{month} 1',
  'member.status.leaving': 'Departure confirmed (settlement pending)',
  'member.status.left': 'Left the group',
  'member.invite.full': 'A group can have up to {max} people.',
  'member.invite.unavailable': "You can't invite anyone right now.",
  'member.expiry.expired': 'Expired',
  'member.expiry.soon': 'Expires soon',
  'member.expiry.days': '{days, plural, one {# day} other {# days}} left',
  'member.expiry.daysHours':
    '{days, plural, one {# day} other {# days}} {hours, plural, one {# hour} other {# hours}} left',
  'member.expiry.hours': '{hours, plural, one {# hour} other {# hours}} left',
  'member.expiry.minutes': '{minutes, plural, one {# minute} other {# minutes}} left',

  // Leave section
  'leave.button.leave': 'Leave this group',
  'leave.button.leaveAndDelete': 'Delete group and leave',
  'leave.button.cancel': 'Cancel leaving',
  'leave.payerNote.names': '{names} and {rest, plural, one {# other} other {# others}}',
  'leave.payerNote.head':
    'The recurring expenses for {names} need a new payer. Once your departure is confirmed, recurring expenses that still have no new payer stop being added automatically.',
  'leave.payerNote.beforeConfirm': 'Choose a new payer under "Recurring expenses" in Settings before it is confirmed.',
  'leave.payerNote.requestExtra':
    "If you've already closed this month, your departure is confirmed as soon as you choose to leave, so choose a new payer before you leave.",
  'leave.lastMemberWarning':
    "You're the last member of this group. Once your departure is confirmed, all of the group's data will be deleted and can't be restored.",
  'leave.cancelNote': 'If you cancel, you will stay in this group.',
  'leave.confirmTiming': 'It will be confirmed when you close this month, or on the 1st of next month.',
  'leave.deleteConfirm.title': 'Delete the group and leave?',
  'leave.deleteConfirm.timing':
    "It will be confirmed when you close this month, or on the 1st of next month. If you've already closed this month, the group is deleted right away.",
  'leave.untilConfirmed': 'You can cancel leaving until it is confirmed.',
  'leave.requestNote':
    'If you choose to leave, your departure is confirmed when you close this month, or on the 1st of next month. You can cancel until then.',
  'leave.requestConfirm.title': 'Leave this group?',
  'leave.requestConfirm.line1':
    "You'll leave after this month. It will be confirmed when you close this month, or on the 1st of next month. You can cancel until then.",
  'leave.requestConfirm.line2': "If you've already closed this month, it is confirmed right away.",
  'leave.requestConfirm.confirm': 'Leave',

  // Confirming a month close
  'close.title': 'Close {month}',
  'close.notice': "After closing, you can't add, change or delete expenses for this month.",
  'close.label': 'Close month',
  'close.deleteWarning':
    "You're the last member of this group. If you close this month, your departure is confirmed, the month is not closed, and all of the group's data is deleted. This can't be undone.",
  'close.alreadyClosed': 'This month has already been closed. Check the result on the home screen.',
  'close.deleteConfirm.message':
    "All of this group's expenses and settlement records will be deleted and can't be restored.",
  'close.midMonth': "This month isn't over yet. Expenses from now on will be recorded under {month}.",
  'close.leaveNoteMe': 'Your departure will be confirmed when this month is closed.',
  'close.leaveNoteOther': "{name}'s departure will be confirmed when this month is closed.",

  // Recurring expenses list and notices
  'recurring.view.unknownCategory': 'Unknown category',
  'recurring.view.day': 'Monthly on day {day}',
  'recurring.view.dayNote': 'In months without that day, it is added on the last day of the month.',
  'recurring.view.paused.manual': 'Paused',
  'recurring.view.paused.payerLeft': 'The payer has left. Please choose a new payer',
  'recurring.view.paused.memberChanged': 'Members changed, so the split needs to be reviewed',
  'recurring.view.paused.other': 'Stopped',
  'recurring.view.categoryArchived': 'Not being added automatically (the category is archived)',
  'recurring.view.categoryArchivedHelp':
    "Restore the category or choose a different one. If this month's expense was skipped, it will be added right afterward. If you already entered it by hand, delete one of the two later.",
  'recurring.view.ended': 'Ended in {month}',
  'recurring.view.payer': 'Paid by {name}',
  'recurring.view.customSplit': 'This recurring expense has its own split',
  'recurring.view.split.category': 'Split by the category shares',
  'recurring.view.split.equal': 'Split equally among {names}',
  'recurring.view.split.single': '{name} covers the full amount',
  'recurring.view.action.payerLeft': 'Please choose a new payer',
  'recurring.view.action.memberChanged': 'Please review how the cost is split',
  'recurring.view.action.other': 'Please check the details',
  'recurring.view.notice.pausedOne': 'The recurring expense {title} has stopped. {action}',
  'recurring.view.notice.pausedMany':
    '{count, plural, one {# recurring expense has} other {# recurring expenses have}} stopped. {action}',
  'recurring.view.notice.payerLeavingOne': 'The payer for the recurring expense {title} is leaving. Please choose a new payer',
  'recurring.view.notice.payerLeavingMany':
    'The payers for {count} recurring expenses are leaving. Please choose new payers',
};
