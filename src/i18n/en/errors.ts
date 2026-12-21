import type { Translation } from '../types.ts';
import type { errors as ja } from '../ja/errors.ts';

export const errors: Translation<typeof ja> = {
  'error.network': "Couldn't connect. Please check your connection and try again.",
  'error.serverBusy': 'The server is busy right now. Please wait a moment and try again.',
  'error.signInUnconfirmed': "Couldn't verify your sign-in. Please sign in again.",
  'error.storageRead':
    "Couldn't read the sign-in information saved on this device. Unlock your device and try again.",
  'error.tryAgain': 'Please try again.',
  'error.tryAgainLater': 'Please wait a moment and try again.',
  'error.updateApp': 'Please update the app to the latest version and try again.',
  'error.networkHint': 'This can be caused by your connection, such as a Wi-Fi login page.',
  'error.conflict': 'This overlapped with another change. Please try again.',
  'error.groupChanged': 'The group may have changed.',
};
