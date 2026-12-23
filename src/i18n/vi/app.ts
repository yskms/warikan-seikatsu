import type { Translation } from '../types.ts';
import type { app as ja } from '../ja/app.ts';

export const app: Translation<typeof ja> = {
  'login.invited': 'Để dùng cùng nhau,\nbạn cần đăng nhập để bảo vệ dữ liệu',
  'login.title': 'Warikan Life',
  'login.tagline': 'Chia chi phí sinh hoạt theo tỷ lệ bạn chọn và thanh toán mỗi tháng',
  'login.unreadable': 'Không đọc được thông tin đăng nhập đã lưu trên thiết bị này. Vui lòng đăng nhập lại.',
  'login.apple': 'Đăng nhập bằng Apple',
  'login.google': 'Đăng nhập bằng Google',
  'createGroup.title': 'Tạo nhóm',
  'createGroup.lead': 'Nhóm là nơi cùng ghi lại chi phí sinh hoạt. Bạn có thể mời những người khác sau.',
  'createGroup.joinLink': 'Nhận được lời mời? Nhấn vào đây',
  'createGroup.joinLinkHint': 'Mở màn hình để dán liên kết mời',
  'createGroup.name': 'Tên nhóm',
  'createGroup.displayName': 'Tên hiển thị của bạn',
  'createGroup.displayNamePlaceholder': 'Tên của bạn trong nhóm này',
  'createGroup.currency': 'Tiền tệ',
  'createGroup.currencyHint': 'Sau khi ghi khoản chi, bạn không thể đổi tiền tệ.',
  'createGroup.signOutHint': 'Đăng xuất sau khi xác nhận',
  'createGroup.signOut': 'Đăng nhập lại bằng tài khoản khác',
  'createGroup.submit': 'Tạo',
  'createGroup.timezoneError': 'Không lấy được múi giờ của thiết bị này. Hãy kiểm tra cài đặt ngày và giờ trên thiết bị.',
  'tabs.home': 'Trang chủ',
  'tabs.add': 'Thêm khoản chi',
  'tabs.settings': 'Cài đặt',
};
