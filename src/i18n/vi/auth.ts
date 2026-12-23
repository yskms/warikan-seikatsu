import type { Translation } from '../types.ts';
import type { auth as ja } from '../ja/auth.ts';

export const auth: Translation<typeof ja> = {
  'signIn.error.timeout': 'Đăng nhập mất quá nhiều thời gian. Vui lòng thử lại.',
  'signIn.error.unauthorized': 'Không xác minh được thông tin đăng nhập của bạn. Vui lòng thử lại.',
  'signIn.error.providerFailed': 'Không đăng nhập được bằng {provider}. Hãy kiểm tra xem thiết bị này đã đăng nhập tài khoản {provider} chưa, rồi thử lại.',
  'signIn.error.providerUnavailable': 'Thiết bị này chưa hỗ trợ đăng nhập bằng {provider}.',
  'signIn.error.storageFailed': 'Không lưu được thông tin đăng nhập trên thiết bị này. Vui lòng thử lại. Nếu vẫn bị, hãy khởi động lại thiết bị.',
  'signIn.error.generic': 'Không đăng nhập được. Vui lòng đợi một lát rồi thử lại.',
  'signOut.error.storageFailed': 'Không xóa được thông tin đăng nhập khỏi thiết bị này. Vui lòng thử lại. Nếu vẫn bị, hãy khởi động lại thiết bị.',
  'signOut.error.generic': 'Không đăng xuất được. Vui lòng thử lại.',
  'deleteAccount.error.network': 'Không kết nối được. Tài khoản chưa bị xóa. Vui lòng kiểm tra kết nối rồi thử lại.',
  'deleteAccount.error.serverBusy': 'Máy chủ đang bận. Tài khoản chưa bị xóa. Vui lòng đợi một lát rồi thử lại.',
  'deleteAccount.error.unconfirmed': 'Không kết nối được với máy chủ nên không rõ tài khoản đã bị xóa hay chưa. Vui lòng thử lại. Nếu bạn được đưa về màn hình đăng nhập, tài khoản có thể đã bị xóa.',
  'deleteAccount.error.sessionExpiredMaybeDeleted': 'Phiên đăng nhập đã hết hạn. Tài khoản có thể đã bị xóa. Nếu tài khoản vẫn còn, hãy đăng nhập lại rồi xóa lần nữa.',
  'deleteAccount.error.sessionExpired': 'Phiên đăng nhập đã hết hạn. Tài khoản chưa bị xóa. Vui lòng đăng nhập lại.',
  'deleteAccount.error.reauthFailed': 'Không xác nhận được danh tính của bạn nên tài khoản chưa bị xóa. Vui lòng thử lại.',
  'deleteAccount.error.accountMismatch': 'Đây không phải tài khoản bạn đang đăng nhập nên tài khoản chưa bị xóa. Vui lòng thử lại bằng đúng tài khoản đó.',
  'deleteAccount.error.providerUnavailable': 'Thiết bị này không thể xác nhận danh tính bằng cách bạn đã dùng để đăng nhập. Tài khoản chưa bị xóa.',
  'deleteAccount.error.storageFailed': 'Không đọc được thông tin đăng nhập trên thiết bị này. Tài khoản chưa bị xóa. Vui lòng thử lại. Nếu vẫn bị, hãy khởi động lại thiết bị.',
  'deleteAccount.error.generic': 'Không hoàn tất được việc xóa tài khoản. Vui lòng đợi một lát rồi thử lại.',
  'deleteAccount.done.deleted': 'Đã xóa tài khoản.',
  'deleteAccount.done.sessionRemains': 'Thông tin đăng nhập vẫn còn trên thiết bị này. Hãy nhấn “Đăng xuất” để hoàn tất.',
  'deleteAccount.done.appleNotRevoked': 'Để gỡ cả liên kết “Đăng nhập bằng Apple”, hãy mở “Đăng nhập bằng Apple” trong Tài khoản Apple ở phần cài đặt thiết bị và ngừng sử dụng ứng dụng này.',
};
