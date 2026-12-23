import type { Translation } from '../types.ts';
import type { categoryMessages as ja } from '../ja/categoryMessages.ts';

export const categoryMessages: Translation<typeof ja> = {
  'category.failed.save-share': 'Không lưu được tỷ lệ chia.',
  'category.failed.acknowledge-reset': 'Không đóng được thông báo.',
  'category.failed.reset-equal': 'Không đặt được tỷ lệ chia đều.',
  'category.failed.create': 'Không thêm được danh mục.',
  'category.failed.create-update': 'Danh mục đã được thêm, nhưng nội dung bạn nhập chưa được áp dụng.',
  'category.failed.update': 'Không thay đổi được danh mục.',
  'category.failed.reorder': 'Không lưu được thứ tự mới.',
  'category.unsaved.created': 'Danh mục đã được thêm. Các thay đổi của bạn sẽ không được lưu, tên và các thông tin khác giữ nguyên như lúc thêm.',
  'category.unsaved.profileSaved': 'Tên, biểu tượng và màu bạn đã lưu trước đó vẫn được giữ. Các thay đổi khác sẽ không được lưu.',
  'category.unsaved.default': 'Các thay đổi của bạn sẽ không được lưu.',
  'category.error.conflictReloaded': 'Thao tác này trùng với một thay đổi khác nên màn hình đã được tải lại. Hãy kiểm tra rồi thử lại.',
  'category.error.monthClosed': 'Tháng này đã được chốt. Không thể thay đổi tỷ lệ chia của tháng đã chốt.',
  'category.error.monthNotEditableRange': 'Không thể thay đổi tỷ lệ chia của tháng này. Hãy chọn một tháng từ {from} đến {to}.',
  'category.error.monthNotEditable': 'Không thể thay đổi tỷ lệ chia của tháng này.',
  'category.error.membersChanged': 'Danh sách thành viên đã thay đổi nên không lưu được. Màn hình đã được tải lại. Hãy kiểm tra rồi lưu lại.',
  'category.error.categoriesChanged': 'Các danh mục đã thay đổi nên không lưu được thứ tự mới. Màn hình đã được tải lại. Hãy sắp xếp lại.',
  'category.error.tooMany': 'Bạn có thể có tối đa 30 danh mục (danh mục đã ngừng sử dụng cũng được tính).',
  'category.error.currencyMismatch': 'Tiền tệ của nhóm đã thay đổi. Vui lòng mở lại màn hình này.',
  'category.error.forbidden': 'Bạn đã xác nhận rời nhóm nên không thể thay đổi.',
  'category.error.notFound': 'Không kiểm tra được nhóm hoặc danh mục. Có thể bạn không còn là thành viên, hoặc nhóm đã bị xóa.',
  'category.error.invalidResponse': 'Không xác nhận được kết quả. Nguyên nhân cũng có thể do kết nối mạng, chẳng hạn trang đăng nhập Wi-Fi. Bạn có thể thao tác lại, kết quả sẽ không bị áp dụng hai lần.',
};
