import type { Translation } from '../types.ts';
import type { errors as ja } from '../ja/errors.ts';

export const errors: Translation<typeof ja> = {
  'error.network': '无法连接网络。请在信号良好的地方重试。',
  'error.serverBusy': '服务器当前繁忙。请稍后再试。',
  'error.signInUnconfirmed': '无法验证你的登录。请重新登录。',
  'error.storageRead': '无法读取保存在此设备上的登录信息。请解锁设备后重试。',
  'error.tryAgain': '请重试。',
  'error.tryAgainLater': '请稍后再试。',
  'error.updateApp': '请将 App 更新到最新版本后重试。',
  'error.networkHint': '也可能是网络环境导致的，例如 Wi-Fi 的认证页面。',
  'error.conflict': '与其他操作发生了冲突。请重试。',
  'error.groupChanged': '群组的状态可能已经改变。',
};
