import type { Translation } from '../types.ts';
import type { homeUi as ja } from '../ja/homeUi.ts';

export const homeUi: Translation<typeof ja> = {
  'homeUi.settlement.closeMonth': 'Close this month',
  'homeUi.settlement.settle': 'Mark as settled',
  'homeUi.settlement.carry': 'Carry over',

  'homeUi.monthPicker.title': 'Choose a month',
  'homeUi.monthPicker.button': '{month}. Choose a month',
  'homeUi.month.previous': 'Previous month',
  'homeUi.month.next': 'Next month',

  'homeUi.groupSwitcher.button': '{name}. Switch group',
  'homeUi.groupSwitcher.title': 'Choose a group',

  'homeUi.transfer.a11y': '{from} to {to}, {amount}',
  'homeUi.transfer.a11yWithStatus': '{from} to {to}, {amount}, {status}',

  'homeUi.expenses.heading': 'Expenses',
  'homeUi.expenses.emptyRegisterable': 'Tap + to add an expense.',
  'homeUi.expenses.emptyMonth': 'There are no expenses this month.',
  'homeUi.expenses.emptyFiltered': 'No expenses match the filters.',
  'homeUi.expenses.openHint': 'Opens this expense',
  'homeUi.filter.group': 'Filter expenses',
  'homeUi.filter.clear': 'Clear filters',
  'homeUi.filter.clearShort': 'Clear',
  'homeUi.filter.payer': 'Paid by',
  'homeUi.filter.category': 'Category',
  'homeUi.filter.removeHint': 'Removes this filter',
  'homeUi.filter.addHint': 'Filters by this',
  'homeUi.sort.title': 'Sort',
  'homeUi.sort.hint': 'Opens the sort options',

  'homeUi.invite.a11y': '{title}. {message}',
  'homeUi.invite.hint': 'Opens the screen where you create an invitation link',
  'homeUi.breakdown.toggle': 'Show breakdown',
  'homeUi.breakdown.paid': 'Paid',
  'homeUi.breakdown.burden': 'Share',
  'homeUi.breakdown.difference': 'Difference',
  'homeUi.breakdown.carriedIn': 'Carried over',
  'homeUi.breakdown.byCategory': 'By category',
  'homeUi.breakdown.categoryHint': "Edit this category's split and settings",
  'homeUi.breakdown.burdenOf': "{name}'s share",

  'homeUi.notice.openMonthHint': 'Opens that month',
  'homeUi.notice.openCategoriesHint': 'Opens the category list',
  'homeUi.notice.keep': 'Keep as is',
  'homeUi.notice.confirmed': 'Got it',
  'homeUi.notice.ackHint': "Dismisses this notice. The splits won't change",
  'homeUi.notice.equalize': 'Split all categories equally',
  'homeUi.notice.equalizeHint':
    'After a confirmation, sets the split of every category from this month on to equal shares for all members',
  'homeUi.notice.openRecurringHint': 'Opens that recurring expense',
  'homeUi.notice.openRecurringListHint': 'Opens the recurring expenses list',
  'homeUi.saved': 'Recorded under {month}',

  'homeUi.close.abort': 'Not now',
  'homeUi.close.transfers': 'Payments to be finalized',

  'homeUi.signOut.title': 'Sign out?',
  'homeUi.signOut.message': 'Sign in again to pick up where you left off.',

  'homeUi.stepper.previous': 'Previous month for {label}',
  'homeUi.stepper.next': 'Next month for {label}',
  'homeUi.dayGrid.label': 'Day of the month',
  'homeUi.dayGrid.day': 'Day {day}',
  'homeUi.demo.badgeHint': 'Tap to see what demo mode is',
};
