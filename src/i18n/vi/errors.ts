import type { Translation } from '../types.ts';
import type { errors as ja } from '../ja/errors.ts';

export const errors: Translation<typeof ja> = {
  'error.network': 'Không kết nối được. Vui lòng kiểm tra kết nối rồi thử lại.',
  'error.serverBusy': 'Máy chủ đang bận. Vui lòng đợi một lát rồi thử lại.',
  'error.signInUnconfirmed': 'Không xác minh được thông tin đăng nhập của bạn. Vui lòng đăng nhập lại.',
  'error.storageRead': 'Không đọc được thông tin đăng nhập đã lưu trên thiết bị này. Hãy mở khóa thiết bị rồi thử lại.',
  'error.tryAgain': 'Vui lòng thử lại.',
  'error.tryAgainLater': 'Vui lòng đợi một lát rồi thử lại.',
  'error.updateApp': 'Vui lòng cập nhật ứng dụng lên phiên bản mới nhất rồi thử lại.',
  'error.networkHint': 'Nguyên nhân cũng có thể do kết nối mạng, chẳng hạn trang đăng nhập Wi-Fi.',
  'error.conflict': 'Thao tác này trùng với một thay đổi khác. Vui lòng thử lại.',
  'error.groupChanged': 'Nhóm có thể đã thay đổi.',
};
