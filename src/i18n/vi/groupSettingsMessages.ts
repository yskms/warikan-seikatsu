import type { Translation } from '../types.ts';
import type { groupSettingsMessages as ja } from '../ja/groupSettingsMessages.ts';

export const groupSettingsMessages: Translation<typeof ja> = {
  'groupSettings.failed.groupAndMeNotSent': 'Không lưu được tên nhóm và tiền tệ. Cài đặt của bạn cũng chưa được lưu.',
  'groupSettings.failed.group': 'Không lưu được tên nhóm và tiền tệ.',
  'groupSettings.failed.meAfterGroup': 'Đã lưu tên nhóm và tiền tệ, nhưng không lưu được cài đặt của bạn.',
  'groupSettings.failed.me': 'Không lưu được cài đặt của bạn.',
  'groupSettings.error.avatarText': 'Hãy sửa ký tự biểu tượng rồi thử lại.',
  'groupSettings.error.forbidden': 'Thành viên đã xác nhận rời nhóm không thể đổi tên nhóm hoặc tiền tệ.',
  'groupSettings.error.currencyLocked': 'Không thể đổi tiền tệ khi nhóm còn khoản chi, khoản chi định kỳ, phần chia có hạn mức hoặc tháng đã chốt.',
  'groupSettings.error.notFound': 'Không mở được nhóm này. Nhóm có thể đã thay đổi.',
  'groupSettings.error.invalidResponse': 'Không đọc được phản hồi của máy chủ. Nguyên nhân cũng có thể do kết nối mạng, chẳng hạn trang đăng nhập Wi-Fi. Vui lòng thử lại.',
  'groupSettings.discard.partlySaved': 'Tên nhóm và tiền tệ bạn vừa lưu sẽ không được hoàn lại. Các thay đổi bạn đang nhập sẽ không được lưu.',
  'groupSettings.discard.default': 'Nội dung bạn đã nhập sẽ không được lưu.',
};
