import type { Translation } from '../types.ts';
import type { recurringUi as ja } from '../ja/recurringUi.ts';

export const recurringUi: Translation<typeof ja> = {
  'recurringUi.list.empty':
    'No recurring expenses yet. Add things you pay every month, like rent or utilities, and they will be recorded automatically as expenses on the scheduled day each month.',
  'recurringUi.list.paused': 'Paused recurring expenses',
  'recurringUi.list.active': 'Active recurring expenses',
  'recurringUi.list.add': 'Add recurring expense',
  'recurringUi.list.ended': 'Ended recurring expenses',
  'recurringUi.list.note':
    "Recurring expenses are recorded automatically as regular expenses on the scheduled day each month, even if you don't open the app. You can edit the recorded expenses from Home just like any other expense. Changing a recurring expense doesn't change expenses that were already recorded.",
  'recurringUi.list.customSplit': 'The split is changed for this recurring expense only',

  'recurringUi.edit.titleAdd': 'Add recurring expense',
  'recurringUi.edit.titleEdit': 'Edit recurring expense',
  'recurringUi.edit.missing': 'This recurring expense could not be found. Another member may have deleted it.',
  'recurringUi.edit.discardTitle': 'Discard your changes?',
  'recurringUi.edit.discardCreated': 'The recurring expense is already saved. The changes you made will not be applied.',
  'recurringUi.edit.keep': 'Keep editing',
  'recurringUi.edit.unknownMember': 'Unknown',
  'recurringUi.edit.resumeTitle': 'Check how the cost is split',
  'recurringUi.edit.resumeMessage':
    '{split}\n\nCheck that no members changed while it was paused. It will resume with this split.',
  'recurringUi.edit.resumeConfirm': 'Resume with this split',
  'recurringUi.edit.pauseTitle': 'Pause this recurring expense?',
  'recurringUi.edit.pauseMessage':
    "While it is paused, nothing is recorded each month. You can resume it later (months skipped while paused are not filled in).",
  'recurringUi.edit.pauseConfirm': 'Pause',
  'recurringUi.edit.deleteTitle': 'Delete this recurring expense?',
  'recurringUi.edit.deleteMessage':
    "This can't be undone. You can only delete a recurring expense that has never created an expense. If it has, pause it or set an end month instead.",
  'recurringUi.edit.deleteConfirm': 'Delete',
  'recurringUi.edit.pausedHint':
    'Tap "Resume" below to start recording it again from the next scheduled day. Months skipped while paused are not filled in.',
  'recurringUi.edit.endedAt': 'Ended after {month}.',
  'recurringUi.edit.endedNote': 'If you change the end month, it will be recorded again.',
  'recurringUi.edit.notAutomatic': 'Not being recorded automatically',
  'recurringUi.edit.lockedSplit':
    "This recurring expense uses a split method that this app can't change. You can't change the amount or how it is split.",
  'recurringUi.edit.payer': 'Paid by',
  'recurringUi.edit.day': 'Day of the month',
  'recurringUi.edit.descriptionPlaceholder': 'e.g. Rent, internet',
  'recurringUi.edit.startMonth': 'Start month',
  'recurringUi.edit.startHint':
    "Starting this month, it is recorded automatically as an expense on the scheduled day each month. If this month's scheduled day has already passed, this month's expense is not created.",
  'recurringUi.edit.startHintEdit':
    'Changes apply to months that have not been created yet. Expenses already recorded do not change.',
  'recurringUi.edit.endMonthToggle': 'Set an end month',
  'recurringUi.edit.endMonth': 'End month',
  'recurringUi.edit.endMonthHint': 'It is recorded up to and including this month.',
  'recurringUi.edit.noEndMonthHint': "If you don't set one, it keeps being recorded every month until you pause it.",
  'recurringUi.edit.customSplit': 'Change the split for this recurring expense only',
  'recurringUi.edit.saveAndResume': 'Save and resume',
  'recurringUi.edit.resume': 'Resume',
  'recurringUi.edit.pause': 'Pause',
  'recurringUi.edit.saveBeforePause': 'Save your changes before pausing.',
  'recurringUi.edit.delete': 'Delete this recurring expense',
  'recurringUi.edit.saveStayPaused': '{label} (stay paused)',
};
