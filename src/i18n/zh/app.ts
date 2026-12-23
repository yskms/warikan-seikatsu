import type { Translation } from '../types.ts';
import type { app as ja } from '../ja/app.ts';

export const app: Translation<typeof ja> = {
  'login.invited': '要一起使用，\n需要登录以保护你的数据',
  'login.title': 'Warikan Life',
  'login.tagline': '按约定的比例分摊生活费，每月结算',
  'login.unreadable': '无法读取保存在此设备上的登录信息。请重新登录。',
  'login.apple': '通过 Apple 登录',
  'login.google': '通过 Google 登录',
  'createGroup.title': '创建群组',
  'createGroup.lead': '群组用来一起记录生活费。其他人可以稍后再邀请。',
  'createGroup.joinLink': '收到邀请？点这里',
  'createGroup.joinLinkHint': '打开用于粘贴邀请链接的页面',
  'createGroup.name': '群组名称',
  'createGroup.displayName': '你的显示名称',
  'createGroup.displayNamePlaceholder': '你在这个群组里的名字',
  'createGroup.currency': '货币',
  'createGroup.currencyHint': '记录支出后，就不能更改货币了。',
  'createGroup.signOutHint': '确认后退出登录',
  'createGroup.signOut': '用其他账号重新登录',
  'createGroup.submit': '创建',
  'createGroup.timezoneError': '无法获取此设备的时区。请检查设备的日期和时间设置。',
  'tabs.home': '首页',
  'tabs.add': '添加支出',
  'tabs.settings': '设置',
};
