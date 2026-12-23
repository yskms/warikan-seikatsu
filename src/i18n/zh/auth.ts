import type { Translation } from '../types.ts';
import type { auth as ja } from '../ja/auth.ts';

export const auth: Translation<typeof ja> = {
  'signIn.error.timeout': '登录超时。请重试。',
  'signIn.error.unauthorized': '无法验证你的登录。请重试。',
  'signIn.error.providerFailed': '无法通过 {provider} 登录。请确认此设备已登录 {provider} 账号，然后重试。',
  'signIn.error.providerUnavailable': '此设备暂时还不能使用 {provider} 登录。',
  'signIn.error.storageFailed': '无法将登录信息保存到此设备。请重试。如果问题持续，请尝试重启设备。',
  'signIn.error.generic': '无法登录。请稍后再试。',
  'signOut.error.storageFailed': '无法从此设备清除登录信息。请重试。如果问题持续，请尝试重启设备。',
  'signOut.error.generic': '无法退出登录。请重试。',
  'deleteAccount.error.network': '无法连接网络。账号尚未删除。请在信号良好的地方重试。',
  'deleteAccount.error.serverBusy': '服务器当前繁忙。账号尚未删除。请稍后再试。',
  'deleteAccount.error.unconfirmed': '无法连接服务器，不确定账号是否已删除。请重试。如果返回了登录页面，账号可能已经删除。',
  'deleteAccount.error.sessionExpiredMaybeDeleted': '登录已过期。账号可能已经删除。如果账号仍然存在，请重新登录后再次删除。',
  'deleteAccount.error.sessionExpired': '登录已过期。账号尚未删除。请重新登录。',
  'deleteAccount.error.reauthFailed': '无法确认你的身份，因此账号尚未删除。请重试。',
  'deleteAccount.error.accountMismatch': '这与当前登录的账号不一致，因此账号尚未删除。请用同一个账号重试。',
  'deleteAccount.error.providerUnavailable': '此设备无法用登录时使用的方式确认身份。账号尚未删除。',
  'deleteAccount.error.storageFailed': '无法读取此设备上的登录信息。账号尚未删除。请重试。如果问题持续，请尝试重启设备。',
  'deleteAccount.error.generic': '无法完成账号删除。请稍后再试。',
  'deleteAccount.done.deleted': '账号已删除。',
  'deleteAccount.done.sessionRemains': '此设备上仍保留着登录信息。请点按“退出登录”完成操作。',
  'deleteAccount.done.appleNotRevoked': '如需同时解除“通过 Apple 登录”的关联，请在设备设置的 Apple 账户中打开“通过 Apple 登录”，并停止使用此 App。',
};
