import type { Translation } from '../types.ts';
import type { membersUi as ja } from '../ja/membersUi.ts';

export const membersUi: Translation<typeof ja> = {
  'membersUi.title': 'Members and invitations',
  'membersUi.members': 'Members',
  'membersUi.former': 'Former members',
  'membersUi.you': ' (you)',
  'membersUi.invite.heading': 'Invitations',
  'membersUi.invite.issue': 'Create and share an invitation link',
  'membersUi.invite.validity': 'An invitation link is valid for 3 days after it is created. Once one person joins, the link can no longer be used.',
  'membersUi.invite.unused': 'Unused invitations',
  'membersUi.invite.share': 'Share',
  'membersUi.invite.revoke': 'Revoke',
  'membersUi.invite.cannotReshare':
    'You can only share a link again from the screen where you created it. If you can\'t share an invitation again, revoke it and create a new one.',
  'membersUi.invite.dialogTitle': 'Invitation',
  'membersUi.invite.revokeTitle': 'Revoke this invitation?',
  'membersUi.invite.revokeMessage': 'The invitation link you sent will no longer work.',
  'membersUi.invite.abort': 'Not now',
  'membersUi.leave.heading': 'Leave group',

  'groupUi.title': 'Group settings',
  'groupUi.loadError': "Couldn't load the group information. Please try again.",
  'groupUi.discardTitle': 'Discard your changes?',
  'groupUi.keep': 'Keep editing',
  'groupUi.groupSection': 'Group',
  'groupUi.name': 'Group name',
  'groupUi.frozenNote': "Your departure has been confirmed, so you can't change the group name or currency.",
  'groupUi.currency': 'Currency',
  'groupUi.currencyLocked':
    "You can't change the currency while there are any expenses, recurring expenses, splits with a cap, or closed months.",
  'groupUi.currencyLockedGeneral': "You can't change the currency once you have recorded expenses or recurring expenses.",
  'groupUi.meSection': 'You (settings in this group)',
  'groupUi.displayName': 'Your display name',
  'groupUi.avatarText': 'Icon character',
  'groupUi.avatarPlaceholder': 'First letter of your name ({initial})',
  'groupUi.avatarNote': 'One character shown in your icon. Emoji work too. If you leave it empty, the first letter of your name is used.',
  'groupUi.color': 'Your color',
  'groupUi.colorNote': 'The color of your member icon. You can pick the same color as another member.',
};
