import type { Translation } from '../types.ts';
import type { groupSettingsMessages as ja } from '../ja/groupSettingsMessages.ts';

export const groupSettingsMessages: Translation<typeof ja> = {
  'groupSettings.failed.groupAndMeNotSent': '无法保存群组名称和货币。你自己的设置也尚未保存。',
  'groupSettings.failed.group': '无法保存群组名称和货币。',
  'groupSettings.failed.meAfterGroup': '群组名称和货币已保存，但无法保存你自己的设置。',
  'groupSettings.failed.me': '无法保存你的设置。',
  'groupSettings.error.avatarText': '请修改图标文字后重试。',
  'groupSettings.error.forbidden': '已确认退出的成员无法更改群组名称和货币。',
  'groupSettings.error.currencyLocked': '只要群组中有支出、固定支出、设有上限的分摊或已结账的月份，就无法更改货币。',
  'groupSettings.error.notFound': '无法打开这个群组。群组可能已经改变。',
  'groupSettings.error.invalidResponse': '无法读取服务器的响应。也可能是网络环境导致的，例如 Wi-Fi 的认证页面。请重试。',
  'groupSettings.discard.partlySaved': '刚才保存的群组名称和货币不会恢复原状。你现在输入的修改不会被保存。',
  'groupSettings.discard.default': '你输入的内容不会被保存。',
};
