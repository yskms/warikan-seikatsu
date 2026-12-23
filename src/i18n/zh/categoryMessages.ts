import type { Translation } from '../types.ts';
import type { categoryMessages as ja } from '../ja/categoryMessages.ts';

export const categoryMessages: Translation<typeof ja> = {
  'category.failed.save-share': '无法保存分摊比例。',
  'category.failed.acknowledge-reset': '无法关闭该提示。',
  'category.failed.reset-equal': '无法将分摊比例改为平均。',
  'category.failed.create': '无法添加类别。',
  'category.failed.create-update': '类别已添加，但你填写的内容未能应用。',
  'category.failed.update': '无法修改类别。',
  'category.failed.reorder': '无法保存新的顺序。',
  'category.unsaved.created': '类别已经添加。你的修改不会被保存，名称等内容保持添加时的样子。',
  'category.unsaved.profileSaved': '之前已保存的名称、图标和颜色会保留。其他修改不会被保存。',
  'category.unsaved.default': '你的修改不会被保存。',
  'category.error.conflictReloaded': '与其他操作发生了冲突，页面已重新加载。请确认后重试。',
  'category.error.monthClosed': '这个月已经结账。已结账月份的分摊比例不能更改。',
  'category.error.monthNotEditableRange': '这个月的分摊比例不能更改。请在{from}到{to}之间选择。',
  'category.error.monthNotEditable': '这个月的分摊比例不能更改。',
  'category.error.membersChanged': '成员发生了变化，无法保存。页面已重新加载。请确认后再次保存。',
  'category.error.categoriesChanged': '类别发生了变化，无法保存新的顺序。页面已重新加载。请重新排序。',
  'category.error.tooMany': '类别最多 30 个（已停用的类别也计算在内）。',
  'category.error.currencyMismatch': '群组的货币已经改变。请重新打开此页面。',
  'category.error.forbidden': '你已确认退出，因此无法进行更改。',
  'category.error.notFound': '无法确认群组或类别。你可能已不是成员，或者群组已被删除。',
  'category.error.invalidResponse': '无法确认结果。也可能是网络环境导致的，例如 Wi-Fi 的认证页面。再次操作不会重复生效。',
};
