import type { Translation } from '../types.ts';
import type { forms as ja } from '../ja/forms.ts';

export const forms: Translation<typeof ja> = {
  'form.month.closedRedirect': '{from} is closed, so this will be recorded under {to}.',
  'form.month.notRegisterableRedirect': "Expenses can't be added to {from}, so this will be recorded under {to}.",
  'form.amount.invalid': "Can't calculate the amount. Please fix the expression.",
  'form.amount.notPositive': 'Enter an amount greater than 0.',
  'form.amount.tooLarge': 'The amount must be {max} or less.',
  'form.save': 'Save',
  'form.saveWithAmount': 'Save {amount}',
  'form.register': 'Add',
  'form.registerWithAmount': 'Add {amount}',
  'form.pickCategory': 'Please choose a category.',
  'form.pickDate': 'Please choose a date.',
  'form.descriptionTooLong': 'The description can be up to {max} characters.',
  'form.expense.splitLocked':
    "This expense uses a split method this app can't edit, so its amount can't be changed.",
  'form.expense.noMonth': 'There is no month you can add expenses to.',
  'form.expense.pickPayer': 'Please choose who paid.',
  'form.expense.repickPayer': 'Please choose who paid again.',
  'form.recurring.splitLocked':
    "This recurring expense uses a split method this app can't edit, so its amount can't be changed.",
  'form.recurring.pickPayer': 'Please choose the payer.',
  'form.recurring.repickPayer': 'Please choose the payer again.',
  'form.recurring.pickDay': 'Please choose the day of the month.',
  'form.recurring.endBeforeStart': 'The end month must be the same as or later than the start month.',
  'form.recurring.resumeUnsupported':
    "This recurring expense uses a split method this app doesn't support, so it can't be resumed. Please update the app to the latest version.",
  'form.recurring.resumePayerUnusable':
    "The payer can't be used, so it can't be resumed. Please choose the payer again.",
  'form.recurring.resumeCategoryArchived':
    "The category is archived, so it can't be resumed. Choose a different category, or restore this category.",
  'form.recurring.resumeFixSplit': 'Please fix how the cost is split.',
  'form.recurring.resumeSplitMemberUnusable':
    "The split includes a member who can't be used. Fix the split, then resume.",
  'form.category.nameRequired': 'Please enter a name.',
  'form.category.nameTooLong': 'The name can be up to {max} characters.',
  'form.category.percentInvalid': 'Enter a share from 0 to 100.',
  'form.category.pickCapMember': 'Please choose who pays up to the cap.',
  'form.category.capRequired': 'Please enter a cap amount.',
  'form.category.capTooLarge': 'The cap amount is too large.',
  'form.category.capNotPositive': 'The cap amount must be greater than 0.',
  'form.percentTotal': 'The shares must add up to 100% (currently {total}%).',
  'form.invalidChars': "Contains characters that can't be used.",
  'form.displayName.required': 'Please enter a display name.',
  'form.displayName.tooLong': 'The display name can be up to {max} characters.',
  'form.groupName.required': 'Please enter a group name.',
  'form.groupName.tooLong': 'The group name can be up to {max} characters.',
  'form.currency.required': 'Please choose a currency.',
  'form.split.percentInvalid': 'Enter a share from 0 to 100 (up to 2 decimal places).',
  'form.split.needOne': 'Please choose at least one person to share the cost.',
  'form.split.pickSingle': 'Please choose who covers the full amount.',
  'form.split.amountUnreadable': "Can't read the amount. Please enter it again.",
  'form.split.enterAmountFirst': 'Please enter the amount above first.',
  'form.split.fixedTotal': 'The amounts must add up to {total} (difference {diff}).',
};
