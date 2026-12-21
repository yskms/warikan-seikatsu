import type { Translation } from '../types.ts';
import type { auth as ja } from '../ja/auth.ts';

export const auth: Translation<typeof ja> = {
  'signIn.error.timeout': 'Sign-in took too long. Please try again.',
  'signIn.error.unauthorized': "Couldn't verify your sign-in. Please try again.",
  'signIn.error.providerFailed':
    "Couldn't sign in with {provider}. Make sure you're signed in to a {provider} account on this device, then try again.",
  'signIn.error.providerUnavailable': "Signing in with {provider} isn't available on this device yet.",
  'signIn.error.storageFailed':
    "Couldn't save your sign-in information on this device. Please try again. If this keeps happening, try restarting your device.",
  'signIn.error.generic': "Couldn't sign in. Please wait a moment and try again.",
  'signOut.error.storageFailed':
    "Couldn't clear your sign-in information from this device. Please try again. If this keeps happening, try restarting your device.",
  'signOut.error.generic': "Couldn't sign out. Please try again.",
  'deleteAccount.error.network':
    "Couldn't connect. Your account has not been deleted. Please check your connection and try again.",
  'deleteAccount.error.serverBusy':
    'The server is busy right now. Your account has not been deleted. Please wait a moment and try again.',
  'deleteAccount.error.unconfirmed':
    "Couldn't reach the server, so we can't tell whether your account was deleted. Please try again. If you are taken back to the sign-in screen, it may already have been deleted.",
  'deleteAccount.error.sessionExpiredMaybeDeleted':
    'Your sign-in has expired. Your account may already have been deleted. If it still exists, sign in again and delete it again.',
  'deleteAccount.error.sessionExpired':
    'Your sign-in has expired. Your account has not been deleted. Please sign in again.',
  'deleteAccount.error.reauthFailed':
    "We couldn't confirm your identity, so your account has not been deleted. Please try again.",
  'deleteAccount.error.accountMismatch':
    "This isn't the account you are signed in with, so your account has not been deleted. Please try again with the same account.",
  'deleteAccount.error.providerUnavailable':
    "This device can't confirm your identity with the method you used to sign in. Your account has not been deleted.",
  'deleteAccount.error.storageFailed':
    "Couldn't read your sign-in information on this device. Your account has not been deleted. Please try again. If this keeps happening, try restarting your device.",
  'deleteAccount.error.generic': "Couldn't finish deleting your account. Please wait a moment and try again.",
  'deleteAccount.done.deleted': 'Your account has been deleted.',
  'deleteAccount.done.sessionRemains':
    'Your sign-in information still remains on this device. Tap "Sign out" to finish.',
  'deleteAccount.done.appleNotRevoked':
    'To also remove the Sign in with Apple connection, open "Sign in with Apple" under your Apple Account in your device settings and stop using this app.',
};
