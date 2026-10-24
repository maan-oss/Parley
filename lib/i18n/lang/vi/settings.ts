import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const vi: Translation<typeof en> = {
  "appLock.biometric": "Mở khóa bằng vân tay hoặc khuôn mặt",
  "appLock.useBiometric": "Dùng vân tay hoặc khuôn mặt",
  "appLock.biometricReason": "Mở khóa Parley",
  "import.media.clear": "Xóa phương tiện",
  "import.media.clearTitle": "Xóa phương tiện khỏi tất cả thiết bị của bạn?",
  "import.media.clearText": "Ảnh, video và tệp trong cuộc trò chuyện này sẽ bị xóa khỏi tất cả thiết bị của bạn. Tin nhắn vẫn được giữ lại.",
  "import.media.clearConfirm": "Xóa phương tiện",
  "import.media.cleared": "Đã xóa phương tiện",
  "import.contacts.title": "Liên hệ từ tệp",
  "import.contacts.text": "Dùng tệp liên hệ (.vcf) từ điện thoại, iCloud hoặc Google Contacts của bạn.",
  "import.contacts.choose": "Chọn tệp liên hệ",
  "import.contacts.count_one": "{count} liên hệ có số điện thoại",
  "import.contacts.count_other": "{count} liên hệ có số điện thoại",
  "import.contacts.find": "Tìm trên Parley",
  "import.contacts.error": "Tệp này không có liên hệ nào có số điện thoại.",
  "import.row.title": "Nhập trò chuyện",
  "import.row.sub": "Nhập trò chuyện từ WhatsApp hoặc Telegram",
  "import.title": "Trò chuyện đã nhập",
  "import.empty.title": "Chưa có trò chuyện nào được nhập",
  "import.empty.text": "Các cuộc trò chuyện bạn nhập được mã hóa đầu cuối. Chúng hiển thị trên tất cả thiết bị của bạn và Parley không thể đọc được.",
  "import.count_one": "{count} tin nhắn",
  "import.count_other": "{count} tin nhắn",
  "import.files_one": "{count} tệp",
  "import.files_other": "{count} tệp",
  "import.choose": "Chọn một tệp",
  "import.another": "Chọn tệp khác",
  "import.reading": "Đang đọc tệp…",
  "import.review.title": "Chọn những gì cần nhập",
  "import.review.text": "Đánh dấu các trò chuyện muốn nhập. Sau đó chọn tên của bạn trong mỗi trò chuyện.",
  "import.review.me": "Tên nào là bạn?",
  "import.review.notSure": "Không chắc",
  "import.review.import_one": "Nhập {count} trò chuyện",
  "import.review.import_other": "Nhập {count} trò chuyện",
  "import.review.none": "Chọn một trò chuyện",
  "import.saving": "Đang nhập… {done} / {total}",
  "import.done.title": "Đã nhập trò chuyện",
  "import.done.text": "Chúng đã ở đây và sẽ đến các thiết bị khác của bạn khi đồng bộ.",
  "import.missing_one": "{count} tệp không có trong bản xuất nên không thể hiển thị.",
  "import.missing_other": "{count} tệp không có trong bản xuất nên không thể hiển thị.",
  "import.error.notExport": "Đây không phải bản xuất từ WhatsApp hoặc Telegram.",
  "import.error.read": "Parley không thể đọc tệp đó.",
  "import.viewer.note": "Được mã hóa đầu cuối. Parley không thể đọc các cuộc trò chuyện này, và chúng hiển thị trên tất cả thiết bị của bạn.",
  "import.syncing": "Đang gửi tới các thiết bị khác của bạn…",
  "import.media.missing": "Không có trong bản xuất",
  "import.media.open": "Mở",
  "import.remove": "Xóa trò chuyện",
  "import.remove.title": "Xóa trò chuyện này?",
  "import.remove.text": "Cuộc trò chuyện sẽ bị xóa khỏi thiết bị này và các thiết bị khác của bạn. Tệp xuất của bạn không thay đổi.",
  "import.remove.confirm": "Xóa",
  "import.how.title": "Cách xuất",
  "import.how.whatsapp": "Trong WhatsApp, mở trò chuyện và chọn Xuất trò chuyện. Chọn Bao gồm phương tiện để nhập ảnh và tin nhắn thoại, rồi lưu tệp.",
  "import.how.telegram": "Trong Telegram Desktop, chọn Xuất lịch sử trò chuyện rồi chọn JSON. Sau đó chọn tệp đó ở đây.",
  "chats.showUpdates": "Hiện cập nhật",
  "chats.showUpdatesOn": "Cập nhật sẽ hiện trong danh sách trò chuyện",
  "chats.showUpdatesOff": "Cập nhật đã bị ẩn khỏi danh sách trò chuyện",
  "notify.testAlert": "Gửi thông báo thử nghiệm",
  "notify.testAlertSub": "Gửi một thông báo đến mỗi thiết bị của bạn",
  "notify.testAlertOff": "Hãy bật thông báo ở trên trước",
  "notify.testAlertSend": "Gửi",
  "notify.testSent": "Đã gửi thông báo thử nghiệm. Thông báo sẽ đến trong vài giây.",
  "notify.testNone": "Chưa có thiết bị nào được thiết lập để nhận thông báo.",
  "notify.testBody": "Thông báo đang hoạt động trên thiết bị này.",
  "privacy.messagesQuestion": "Ai có thể nhắn tin cho bạn",
  "privacy.messagesNote": "Người không thể nhắn tin cho bạn sẽ được thông báo khi họ thử bắt đầu trò chuyện. Trò chuyện bạn đã chia sẻ với họ vẫn mở.",
  "privacy.noMessagesSub": "Không ai có thể bắt đầu trò chuyện với bạn",
  "backup.sub": "Giữ tin nhắn trong một tệp chỉ mở được bằng cụm mật khẩu của bạn",
  "backup.saveTitle": "Lưu bản sao lưu",
  "backup.saveBody": "Parley ghi các tin nhắn mà trình duyệt này đã đọc vào một tệp, và mã hóa tệp đó bằng cụm mật khẩu của bạn. Parley không giữ tệp này. Nếu bạn làm mất cụm mật khẩu, bản sao lưu sẽ không thể mở được.",
  "backup.passphrase": "Cụm mật khẩu",
  "backup.again": "Nhập lại",
  "backup.save": "Lưu bản sao lưu",
  "backup.saving": "Đang tạo bản sao lưu…",
  "backup.saved_one": "Đã lưu bản sao lưu của {count} tin nhắn.",
  "backup.saved_other": "Đã lưu bản sao lưu của {count} tin nhắn.",
  "backup.restoreTitle": "Khôi phục bản sao lưu",
  "backup.restoreBody": "Chọn tệp sao lưu và nhập cụm mật khẩu của tệp đó. Tin nhắn sẽ quay lại trên trình duyệt này, và trang sẽ tải lại.",
  "backup.file": "Tệp sao lưu",
  "backup.restore": "Khôi phục",
  "backup.restoring": "Đang khôi phục…",
  "backup.restored_one": "Đã khôi phục {count} tin nhắn. Đang tải lại…",
  "backup.restored_other": "Đã khôi phục {count} tin nhắn. Đang tải lại…",
  back: "Quay lại cài đặt",
  title: "Cài đặt",
  "section.account": "Tài khoản",
  "section.privacy": "Quyền riêng tư",
  "section.devices": "Thiết bị đã liên kết",
  "section.chats": "Trò chuyện",
  "section.notifications": "Thông báo",
  "section.appearance": "Giao diện",
  "section.accessibility": "Trợ năng",
  "section.storage": "Dữ liệu của bạn",
  "section.help": "Trợ giúp và thông tin",
  "section.notFound": "Không tìm thấy",
  "section.missing": "Trang cài đặt đó không tồn tại.",
  "appearance.theme": "Chế độ",
  "appearance.themeLight": "Sáng",
  "appearance.themeDark": "Tối",
  "appearance.languageHint": "Menu và nhãn sẽ đổi ngay lập tức. Tin nhắn vẫn giữ ngôn ngữ mà chúng đã được viết.",
  "home.aboutEmpty": "Thêm một dòng giới thiệu",
  "home.accountSub": "Ảnh, tên, tên người dùng, số điện thoại, mật khẩu, dữ liệu của bạn",
  "home.privacySub": "Lần truy cập gần nhất, ảnh, giới thiệu, nhóm, trạng thái, xác nhận đã đọc, người bị chặn",
  "home.devicesSub": "Nơi bạn đã đăng nhập, liên kết thiết bị mới",
  "home.chatsSub": "Trò chuyện mới, lưu trữ, phương tiện, trò chuyện đã khóa",
  "home.notificationsSub": "Tin nhắn, nhóm, cuộc gọi, âm thanh tin nhắn",
  "home.accessibilitySub": "Chuyển động, cỡ chữ, độ tương phản",
  "home.helpSub": "Câu hỏi, phím tắt, những gì Parley chưa làm được",
  "home.signOut": "Đăng xuất",
  "home.signingOut": "Đang đăng xuất…",
  "home.signOutTitle": "Đăng xuất khỏi Parley?",
  "home.signOutBody": "Trình duyệt này sẽ quên các trò chuyện và khóa của bạn. Bạn có thể đăng nhập lại bất cứ lúc nào.",
  "home.signOutAction": "Đăng xuất",
  "home.signedInAs": "Đã đăng nhập với {handle}",
  "account.photoUpdated": "Đã cập nhật ảnh hồ sơ",
  "account.photoRemoved": "Đã xóa ảnh hồ sơ",
  "account.name": "Tên",
  "account.about": "Giới thiệu",
  "account.saveProfile": "Lưu hồ sơ",
  "account.profileSaved": "Đã lưu hồ sơ",
  "account.saving": "Đang lưu…",
  "profile.editName": "Sửa tên",
  "profile.editAbout": "Sửa giới thiệu",
  "profile.addAbout": "Thêm một dòng giới thiệu về bạn",
  "profile.hint": "Chạm vào tên, dòng giới thiệu hoặc ảnh bìa của bạn để thay đổi.",
  "profile.bannerUpdated": "Đã cập nhật ảnh bìa",
  "profile.bannerRemoved": "Đã xóa ảnh bìa",
  "bump.open": "Chạm để chia sẻ",
  "bump.title": "Chạm để chia sẻ",
  "bump.listenTitle": "Chạm hai điện thoại vào nhau",
  "bump.timeout": "Không có điện thoại nào ở đủ gần",
  "bump.again": "Thử lại",
  "bump.desktop": "Chạm điện thoại chỉ hoạt động giữa hai điện thoại, với Parley mở trên cả hai",
  "bump.noSound": "Trình duyệt này không thể chia sẻ bằng âm thanh",
  "bump.micOff": "Hãy cho phép micro để Parley thực hiện chạm điện thoại",
  "bump.save": "Lưu liên hệ",
  "bump.notNow": "Để sau",
  "bump.saved": "Đã lưu vào danh bạ của bạn",
  "username.title": "Tên người dùng",
  "username.changed": "Tên người dùng của bạn bây giờ là {handle}",
  "username.wait": "Bạn vừa đổi tên người dùng. Bạn có thể đổi lại vào {date}.",
  "username.invalid": "Hãy dùng 3 đến 24 chữ cái thường, số, dấu chấm hoặc dấu gạch dưới.",
  "username.rules": "3 đến 24 chữ cái thường, số, dấu chấm hoặc dấu gạch dưới. Bạn có thể đổi tên người dùng mỗi 14 ngày một lần. Tên cũ sẽ được giải phóng để bất kỳ ai cũng có thể lấy, và những người biết bạn sẽ thấy tên mới.",
  "username.change": "Đổi tên người dùng",
  "phone.title": "Số điện thoại",
  "phone.placeholder": "Không bắt buộc, ví dụ +84 900 000 000",
  "phone.hint": "Mọi người có thể tìm thấy bạn qua số điện thoại khi tìm kiếm trên Parley. Số của bạn không bao giờ hiện cho ai trong kết quả tìm kiếm.",
  "phone.save": "Lưu số điện thoại",
  "phone.saved": "Đã lưu số điện thoại",
  "phone.removed": "Đã xóa số điện thoại",
  "password.title": "Mật khẩu",
  "password.mismatch": "Mật khẩu mới không khớp nhau.",
  "password.changed": "Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất.",
  "password.current": "Mật khẩu hiện tại",
  "password.newPlaceholder": "Mật khẩu mới (từ {min} ký tự trở lên)",
  "password.new": "Mật khẩu mới",
  "password.againPlaceholder": "Nhập lại mật khẩu mới",
  "password.confirm": "Xác nhận mật khẩu mới",
  "password.changing": "Đang đổi…",
  "password.change": "Đổi mật khẩu",
  "twoStep.title": "Xác minh hai bước",
  "passkeys.title": "Khóa truy cập",
  "passkeys.intro": "Đăng nhập bằng vân tay, khuôn mặt hoặc khóa màn hình thay vì mật khẩu.",
  "passkeys.none": "Chưa có khóa truy cập nào.",
  "passkeys.addedOn": "Đã thêm vào {date}",
  "passkeys.lastUsed": "Dùng lần cuối {date}",
  "passkeys.neverUsed": "Chưa dùng",
  "passkeys.namePlaceholder": "Đặt tên cho khóa truy cập này",
  "passkeys.add": "Thêm khóa truy cập",
  "passkeys.remove": "Xóa",
  "passkeys.removeTitle": "Xóa khóa truy cập này?",
  "passkeys.removeText": "Bạn sẽ không thể đăng nhập bằng khóa này nữa.",
  "passkeys.removed": "Đã xóa khóa truy cập",
  "passkeys.added": "Đã thêm khóa truy cập",
  "passkeys.unsupported": "Trình duyệt này không thể dùng khóa truy cập.",
  "passkeys.defaultName": "Khóa truy cập",
  "twoStep.turnedOn": "Xác minh hai bước đang bật",
  "twoStep.turnedOff": "Xác minh hai bước đang tắt",
  "twoStep.checking": "Đang kiểm tra…",
  "twoStep.onText": "Đang bật. Đăng nhập cần có mã từ ứng dụng xác thực của bạn.",
  "twoStep.yourPassword": "Mật khẩu của bạn",
  "twoStep.passwordLabel": "Mật khẩu để tắt xác minh hai bước",
  "twoStep.turnOff": "Tắt",
  "twoStep.turnOffButton": "Tắt xác minh hai bước",
  "twoStep.setupText": "Thêm khóa này vào một ứng dụng xác thực (Google Authenticator, 1Password, Authy), rồi nhập mã sáu chữ số mà ứng dụng hiển thị.",
  "twoStep.copyKey": "Sao chép khóa thiết lập",
  "twoStep.keyCopied": "Đã sao chép khóa thiết lập",
  "twoStep.codePlaceholder": "Mã 6 chữ số",
  "twoStep.codeLabel": "Mã từ ứng dụng của bạn",
  "twoStep.turnOn": "Bật",
  "twoStep.offText": "Đang tắt. Thêm bước thứ hai để đăng nhập từ thiết bị mới.",
  "twoStep.setUp": "Thiết lập",
  "recovery.title": "Mã khôi phục",
  "recovery.created": "Đã tạo mã khôi phục mới. Mã cũ không còn hoạt động.",
  "recovery.text": "Dùng mã này cùng tên người dùng để đặt lại mật khẩu đã quên. Tạo mã mới sẽ làm mã cũ ngừng hoạt động.",
  "recovery.passwordLabel": "Mật khẩu để tạo mã khôi phục mới",
  "recovery.createCode": "Tạo mã mới",
  "recovery.createNew": "Tạo mã khôi phục mới",
  "recovery.sheetTitle": "Mã khôi phục mới của bạn",
  "recovery.sheetText": "Hãy ghi lại và cất ở nơi an toàn. Mã sẽ không được hiển thị lại.",
  "recovery.saved": "Tôi đã lưu",
  "data.download": "Tải dữ liệu của tôi",
  "data.downloadSub": "Tệp ZIP gồm trò chuyện, cuộc gọi, trạng thái, cài đặt và phương tiện của bạn",
  "data.preparing": "Đang chuẩn bị tệp tải xuống của bạn",
  "deleteAccount.row": "Xóa tài khoản",
  "deleteAccount.rowSub": "Xóa hồ sơ, các trò chuyện bạn đã bắt đầu và dữ liệu của bạn",
  "deleteAccount.title": "Xóa tài khoản của bạn?",
  "deleteAccount.body": "Không thể hoàn tác. Bạn sẽ rời khỏi mọi nhóm, tin nhắn của bạn sẽ bị xóa khỏi các trò chuyện, và liên hệ của bạn sẽ thấy “Tài khoản đã xóa” ở vị trí của bạn.",
  "deleteAccount.name": "Tài khoản đã xóa",
  "deleteAccount.passwordLabel": "Mật khẩu để xóa tài khoản",
  "deleteAccount.keep": "Giữ tài khoản",
  "deleteAccount.deleting": "Đang xóa…",
  "visibility.everyone": "Mọi người",
  "visibility.contacts": "Danh bạ của tôi",
  "visibility.nobody": "Không ai",
  "privacy.lastSeen": "Lần truy cập gần nhất trực tuyến",
  "privacy.lastSeenQuestion": "Ai có thể thấy lần cuối bạn trực tuyến",
  "privacy.lastSeenNote": "Nếu bạn chọn Không ai, bạn cũng sẽ không thể xem thời gian truy cập gần nhất của người khác.",
  "privacy.photo": "Ảnh hồ sơ",
  "privacy.photoQuestion": "Ai có thể thấy ảnh hồ sơ của bạn",
  "privacy.about": "Giới thiệu",
  "privacy.aboutQuestion": "Ai có thể thấy dòng giới thiệu của bạn",
  "privacy.groups": "Nhóm",
  "privacy.groupsQuestion": "Ai có thể thêm bạn vào nhóm",
  "privacy.groupsNote": "Những người không thể thêm bạn sẽ được thông báo, và có thể gửi cho bạn một liên kết để tham gia thay thế.",
  "privacy.calls": "Cuộc gọi",
  "privacy.silenceCalls": "Tắt chuông cuộc gọi từ người lạ",
  "privacy.silenceCallsSub": "Cuộc gọi từ những người không có trong danh bạ của bạn sẽ không đổ chuông. Chúng sẽ hiện trong Cuộc gọi dưới dạng nhỡ.",
  "privacy.messages": "Tin nhắn",
  "privacy.readReceipts": "Xác nhận đã đọc",
  "privacy.readReceiptsSub": "Dấu tích xanh khi bạn đã đọc tin nhắn",
  "privacy.typing": "Chỉ báo đang nhập",
  "privacy.typingSub": "Cho phép mọi người thấy khi bạn đang nhập",
  "privacy.blocked": "Đã chặn ({count})",
  "privacy.noneBlocked": "Không chặn ai",
  "privacy.unknownPerson": "Người lạ",
  "privacy.unblocked": "Đã bỏ chặn",
  "devices.title": "Dùng Parley trên trình duyệt khác",
  "devices.text": "Hiện một mã ở đây, quét hoặc nhập mã ở đó, rồi cho phép. Trình duyệt mới không cần mật khẩu.",
  "devices.signedIn": "Đã đăng nhập",
  "devices.thisDevice": "{device} · thiết bị này",
  "devices.activeNow": "Đang hoạt động · từ {since}",
  "devices.lastActive": "Hoạt động lần cuối {when} · từ {since}",
  "devices.signOut": "Đăng xuất {device}",
  "devices.signedOut": "Đã đăng xuất khỏi thiết bị đó",
  "devices.othersTitle": "Đăng xuất các thiết bị khác?",
  "devices.othersBody": "Trên mọi thiết bị trừ thiết bị này, bạn sẽ cần đăng nhập lại.",
  "devices.othersAction": "Đăng xuất các thiết bị khác",
  "devices.othersDone": "Đã đăng xuất các thiết bị khác",
  "devices.signOutAll": "Đăng xuất khỏi mọi thiết bị khác",
  "devices.label": "{browser} trên {os}",
  "devices.browser": "Trình duyệt",
  "devices.unknownOs": "Thiết bị không xác định",
  "timer.off": "Tắt",
  "timer.offSub": "Tin nhắn sẽ được giữ cho đến khi ai đó xóa",
  "timer.24h": "24 giờ",
  "timer.24hSub": "Tin nhắn sẽ biến mất sau một ngày",
  "timer.7d": "7 ngày",
  "timer.7dSub": "Tin nhắn sẽ biến mất sau một tuần",
  "timer.90d": "90 ngày",
  "timer.90dSub": "Tin nhắn sẽ biến mất sau ba tháng",
  "chats.display": "Hiển thị",
  "chats.enterSends": "Enter để gửi",
  "chats.enterSendsSub": "Trên máy tính: Enter để gửi, Shift+Enter để xuống dòng",
  "chats.listOpensOn": "Danh sách trò chuyện mở ở",
  "chats.newChats": "Trò chuyện mới",
  "chats.timer": "Tin nhắn tự biến mất mặc định",
  "chats.timerOffSub": "Tắt. Trò chuyện mới sẽ giữ lại tin nhắn",
  "chats.timerOn": "Trò chuyện mới bắt đầu với {length}",
  "chats.timerOff": "Trò chuyện mới sẽ giữ lại tin nhắn",
  "chats.timerNote": "Áp dụng cho các trò chuyện mới trong danh sách của bạn. Mỗi trò chuyện vẫn có thể đổi bộ hẹn giờ riêng từ màn hình thông tin của nó.",
  "chats.archive": "Lưu trữ",
  "chats.keepArchived": "Giữ trò chuyện ở mục lưu trữ",
  "chats.keepArchivedOn": "Tin nhắn mới sẽ không đưa chúng ra khỏi mục lưu trữ",
  "chats.keepArchivedOff": "Tin nhắn mới sẽ đưa chúng trở lại",
  "chats.links": "Liên kết",
  "chats.linkPreviews": "Xem trước liên kết",
  "chats.linkPreviewsOn": "Thẻ cho liên kết web trong trò chuyện",
  "chats.linkPreviewsOff": "Không có thẻ, và không tải gì cho liên kết bạn gửi",
  "chats.voiceTranscripts": "Bản chép lời tin nhắn thoại",
  "chats.voiceTranscriptsOn": "Tin nhắn thoại sẽ đi kèm một bản văn bản.",
  "chats.voiceTranscriptsOff": "Tin nhắn thoại được gửi mà không có bản văn bản.",
  "chats.voiceTranscriptsNote": "Chrome và Edge gửi âm thanh đến dịch vụ nhận dạng giọng nói của họ để chép thành văn bản, nên nội dung văn bản đến từ dịch vụ đó. Các trình duyệt khác không gửi văn bản nào.",
  "chats.linkPreviewsNote": "Khi bạn gửi một liên kết, máy chủ Parley sẽ tải trang đó một lần để tạo thẻ của nó, nên trang web chỉ thấy máy chủ, không thấy bạn. Tắt tính năng này và sẽ không có gì được tải cho các liên kết bạn gửi.",
  "chats.history": "Lịch sử",
  "chats.clearAll": "Xóa tất cả trò chuyện",
  "chats.clearAllSub": "Làm trống mọi trò chuyện. Các trò chuyện vẫn nằm trong danh sách của bạn.",
  "chats.clearAllTitle": "Xóa tất cả trò chuyện?",
  "chats.clearAllBody": "Mọi tin nhắn sẽ bị xóa khỏi trò chuyện của bạn. Nhóm và liên hệ vẫn được giữ lại.",
  "chats.clearAllAction": "Xóa tất cả",
  "chats.cleared": "Đã xóa tất cả trò chuyện",
  "locked.count_one": "{count} trò chuyện, mở bằng mã PIN của bạn",
  "locked.count_other": "{count} trò chuyện, mở bằng mã PIN của bạn",
  "locked.none": "Hiện không có trò chuyện nào bị khóa",
  "locked.start": "Khóa một trò chuyện từ màn hình thông tin để bắt đầu",
  "locked.show": "Hiện trong danh sách trò chuyện",
  "locked.showOn": "Một dòng ở đầu Trò chuyện",
  "locked.showOff": "Chỉ mở chúng từ đây",
  "locked.showLabel": "Hiện trò chuyện đã khóa trong danh sách trò chuyện",
  "locked.changePin": "Đổi mã PIN",
  "locked.changePinSub": "Mã PIN mở mọi trò chuyện đã khóa",
  "locked.turnOff": "Tắt khóa trò chuyện",
  "locked.turnOffSub": "Mở khóa mọi trò chuyện và quên mã PIN",
  "locked.currentPin": "Nhập mã PIN hiện tại",
  "locked.currentPinHint": "Mã bạn dùng để mở các trò chuyện đã khóa.",
  "locked.newPin": "Chọn mã PIN mới",
  "locked.newPinHint": "4 đến 6 chữ số.",
  "locked.newPinAgain": "Nhập lại mã PIN mới",
  "locked.pinChanged": "Đã đổi mã PIN",
  "locked.turnOffHint": "Mọi trò chuyện đã khóa sẽ quay lại Trò chuyện, và mã PIN sẽ bị quên.",
  "locked.turnedOff": "Khóa trò chuyện đã tắt. Các trò chuyện đã khóa đã quay lại Trò chuyện.",
  "notify.desktopOn": "Thông báo trên máy tính đang bật",
  "notify.stayOff": "Thông báo vẫn tắt",
  "notify.pushOn": "Thông báo đang bật cho trình duyệt này",
  "notify.pushOff": "Thông báo đang tắt cho trình duyệt này",
  "notify.closedOn": "Đang bật cho trình duyệt này, ngay cả khi Parley đã đóng",
  "notify.closedOff": "Nhận tin nhắn và cuộc gọi trên trình duyệt này khi Parley đã đóng",
  "notify.blocked": "Đã chặn trong cài đặt trang web của trình duyệt",
  "notify.closedUnsupported": "Trình duyệt này không thể hiện thông báo khi Parley đã đóng",
  "notify.messages": "Tin nhắn",
  "notify.messagesSub": "Tin nhắn mới trong trò chuyện một-một",
  "notify.groups": "Nhóm",
  "notify.groupsSub": "Tin nhắn mới trong nhóm và kênh thông báo",
  "notify.calls": "Cuộc gọi",
  "notify.callsSub": "Cuộc gọi thoại và video đến",
  "notify.previews": "Hiện nội dung xem trước",
  "notify.previewsSub": "Nội dung tin nhắn trong thông báo",
  "notify.sounds": "Âm thanh",
  "notify.soundsSub": "Có âm thanh đi kèm mỗi thông báo",
  "notify.permGranted": "Đang bật khi Parley mở ở thẻ khác",
  "notify.permUnsupported": "Không được hỗ trợ trên trình duyệt này",
  "notify.permDefault": "Cho phép thông báo hiện khi bạn đang ở nơi khác",
  "notify.desktop": "Thông báo trên máy tính",
  "notify.allow": "Cho phép",
  "notify.on": "Bật",
  "notify.off": "Tắt",
  "notify.closed": "Thông báo khi Parley đã đóng",
  "notify.sendFor": "Gửi thông báo cho tôi về",
  "notify.tone": "Âm thanh tin nhắn",
  "notify.play": "Phát {tone}",
  "notify.toneOn": "Phát khi có tin nhắn đến trong lúc Parley đang mở, trừ khi trò chuyện đó đang hiển thị hoặc đã bị tắt thông báo.",
  "notify.toneOff": "Âm thanh đang tắt, nên tin nhắn đến một cách im lặng. Hãy bật Âm thanh ở trên để nghe âm này.",
  "notify.footer": "Thông báo trên máy tính hiện khi Parley đang mở ở thẻ nền. Thông báo khi Parley đã đóng được thiết lập riêng cho từng trình duyệt. Trên iPhone và iPad, hãy thêm Parley vào Màn hình chính trước, rồi bật thông báo ở đó.",
  "tone.glass": "Kính",
  "tone.glassHint": "Hai tiếng gõ thanh",
  "tone.pop": "Pop",
  "tone.popHint": "Một tiếng bật nhanh đi lên",
  "tone.chime": "Chuông",
  "tone.chimeHint": "Ba nốt đi lên",
  "tone.drop": "Giọt nước",
  "tone.dropHint": "Một giọt nước rơi xuống",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Được lưu cho tài khoản của bạn",
  "storage.chats": "Trò chuyện",
  "storage.texts": "Tin nhắn văn bản",
  "storage.media": "Ảnh, tin nhắn thoại và nhãn dán",
  "storage.documents": "Tài liệu",
  "storage.none": "Không có",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Trạng thái",
  "storage.statusesValue": "{mine} của bạn · {others} từ người khác",
  "storage.calls": "Mục nhật ký cuộc gọi",
  "storage.note": "Trò chuyện của bạn được lưu trên máy chủ Parley, nên chúng xuất hiện trên mọi thiết bị bạn đăng nhập. Trạng thái biến mất sau 24 giờ. Tin nhắn tự biến mất theo cài đặt của từng trò chuyện.",
  "storage.zipNote": "Tệp ZIP chứa một tệp JSON gồm mọi thứ trong tài khoản của bạn, cùng ảnh, video, tin nhắn thoại và tài liệu bạn có thể xem. Hãy xóa tài khoản trong mục Tài khoản để xóa mọi thứ.",
  "a11y.motion": "Chuyển động và độ tương phản",
  "a11y.reduceMotion": "Giảm chuyển động",
  "a11y.reduceMotionSub": "Tắt phần lớn hiệu ứng động",
  "a11y.highContrast": "Độ tương phản cao",
  "a11y.highContrastSub": "Viền và chữ đậm hơn",
  "a11y.textSize": "Cỡ chữ",
  "a11y.sizeDefault": "Mặc định",
  "a11y.sizeLarger": "Lớn hơn",
  "a11y.sizeLargest": "Lớn nhất",
  "a11y.textNote": "Chữ sẽ lớn lên trên toàn bộ ứng dụng.",
  "help.shortcutsSub": "Tìm kiếm, trò chuyện mới, lưu trữ, gửi tin nhắn",
  "help.questions": "Câu hỏi thường gặp",
  "help.q1": "Làm sao để tìm ai đó?",
  "help.a1": "Chạm vào nút soạn tin trong Trò chuyện và tìm theo tên, tên người dùng hoặc số điện thoại. Người đó chỉ hiện nếu họ có tài khoản Parley.",
  "help.q2": "Làm sao để tạo nhóm?",
  "help.a2": "Chạm vào nút soạn tin, chọn Nhóm mới, chọn người, rồi đặt tên.",
  "help.q3": "Cộng đồng là gì?",
  "help.a3": "Cộng đồng có một kênh thông báo mà chỉ quản trị viên mới được đăng, cùng với bất kỳ nhóm nào mà thành viên của cộng đồng tạo ra. Hãy tham gia một cộng đồng từ mục Cộng đồng.",
  "help.q4": "Cuộc gọi đã lên lịch hoạt động thế nào?",
  "help.q5": "Cuộc gọi nhóm hoạt động thế nào?",
  "help.q6": "Làm sao để ẩn một trò chuyện?",
  "help.a6": "Mở màn hình thông tin của trò chuyện và bật Khóa trò chuyện. Trò chuyện sẽ chuyển đến mục Trò chuyện đã khóa ở đầu Trò chuyện, và mở bằng mã PIN của bạn.",
  "help.version": "Parley {version}",
  "home.pick": "Chọn một mục để xem và thay đổi cài đặt của mục đó.",
  "chats.theme": "Chủ đề trò chuyện",
  "wallpaper.plain": "Trơn",
  "wallpaper.photo": "Ảnh của bạn",
  "wallpaper.upload": "Tải ảnh lên",
  "wallpaper.change": "Đổi ảnh",
  "wallpaper.uploading": "Đang tải ảnh lên…",
  "wallpaper.photoSet": "Đã đặt ảnh làm chủ đề trò chuyện",
  "wallpaper.photoRemoved": "Đã xóa ảnh",
  "wallpaper.remove": "Xóa ảnh",
  "privacy.seen": "Người khác thấy gì",
  "privacy.seenNote": "Danh bạ của tôi là những người bạn đã trò chuyện hoặc gọi. Những người bạn chặn sẽ không thấy gì trong số này.",
  "privacy.everyoneSub": "Bất kỳ ai trên Parley",
  "privacy.contactsSub": "Những người bạn đã trò chuyện hoặc gọi",
  "privacy.hiddenSub": "Ẩn với mọi người",
  "privacy.noAddSub": "Không ai có thể thêm bạn",
  "privacy.photoNote": "Những người không xem được ảnh của bạn sẽ thấy chữ cái đầu tên bạn.",
  "privacy.blockedTitle": "Đã chặn",
  "privacy.blockedNote": "Người bị chặn không thể nhắn tin hoặc gọi cho bạn, và không thể thấy lần truy cập gần nhất, ảnh hoặc giới thiệu của bạn.",
  "privacy.howToBlock": "Để chặn ai đó, hãy mở thông tin trò chuyện của họ.",
  "privacy.unblock": "Bỏ chặn",
  "privacy.unblockName": "Bỏ chặn {name}",
  "notify.style": "Kiểu thông báo",
  "notify.reactions": "Biểu cảm",
  "notify.reactionsSub": "Khi ai đó bày tỏ cảm xúc với tin nhắn của bạn",
  "chats.callLog": "Lịch sử cuộc gọi",
  "chats.callLogNote": "Nhật ký cuộc gọi cũ hơn mức này sẽ bị xóa, giống như tin nhắn tự biến mất. Cuộc gọi nhỡ vẫn hiện trong trò chuyện cho đến khi các tin nhắn của nó biến mất.",
  "chats.callLogOff": "Lịch sử cuộc gọi được giữ cho đến khi bạn xóa",
  "chats.callLogOn": "Nhật ký cuộc gọi sẽ bị xóa sau {length}",
  "chats.fullQuality": "Gửi ảnh ở chất lượng gốc",
  "chats.fullQualitySub": "Ảnh giữ nguyên kích thước và chi tiết",
  "appLock.title": "Khóa ứng dụng",
  "appLock.note": "Yêu cầu mã PIN để mở Parley trên thiết bị này. Đây không phải khóa điện thoại của bạn. Mã chỉ lưu trên thiết bị này và khóa màn hình; các trò chuyện vẫn giữ nguyên.",
  "appLock.onSub": "Bật. Parley yêu cầu mã PIN sau khi bạn vắng mặt một lúc",
  "appLock.offSub": "Tắt. Parley mở mà không cần mã PIN",
  "appLock.setTitle": "Bật khóa ứng dụng",
  "appLock.turnOn": "Bật",
  "appLock.on": "Khóa ứng dụng đang bật",
  "appLock.off": "Khóa ứng dụng đang tắt",
  "appLock.change": "Đổi mã PIN",
  "appLock.changeSub": "Chọn mã PIN khóa ứng dụng mới",
  "appLock.changed": "Đã đổi mã PIN khóa ứng dụng",
  "appLock.turnOff": "Tắt khóa ứng dụng",
  "appLock.offHint": "Nhập mã PIN khóa ứng dụng để tắt",
  "appLock.after": "Khóa sau",
  "appLock.now": "Ngay lập tức",
  "appLock.oneMinute": "Vắng mặt 1 phút",
  "appLock.fiveMinutes": "Vắng mặt 5 phút",
  "appLock.newPin": "Mã PIN mới",
  "appLock.newPinHint": "4 đến 6 chữ số",
  "appLock.again": "Nhập lại",
  "appLock.currentPin": "Mã PIN hiện tại",
  "appLock.currentPinHint": "Mã PIN bạn đang dùng",
  "appLock.enter": "Nhập mã PIN của bạn",
  "appLock.lockedHint": "4 đến 6 chữ số",
  "appLock.lockedTitle": "Parley đang bị khóa",
  "appLock.lockedSub": "Nhập mã PIN khóa ứng dụng để mở",
  "appLock.unlock": "Mở khóa",
  "clockOff": "Đồng hồ thiết bị của bạn lệch {minutes} phút, nên thời gian trên tin nhắn bạn gửi có thể không đúng. Hãy bật ngày và giờ tự động trong cài đặt thiết bị.",
  "home.invite": "Mời bạn bè",
  "home.inviteSub": "Gửi cho ai đó liên kết Parley",
  "home.inviteText": "Tham gia Parley cùng mình nhé",
  "help.feedbackSub": "Cho nhóm biết điều gì đang hoạt động tốt và điều gì chưa",
  "help.privacy": "Chính sách quyền riêng tư",
  "help.privacySub": "Cách Parley xử lý dữ liệu của bạn",
  "storage.sent": "Đã gửi",
  "storage.received": "Đã nhận",
  "storage.mediaSent": "Ảnh, video, tin nhắn thoại và tệp đã gửi",
  "storage.mediaReceived": "Ảnh, video, tin nhắn thoại và tệp đã nhận",
  "storage.lessData": "Dùng ít dữ liệu hơn cho cuộc gọi",
  "storage.lessDataOn": "Chất lượng thấp hơn, ít dữ liệu hơn",
  "storage.lessDataOff": "Chất lượng đầy đủ",
  "storage.lessDataNote": "Giảm chất lượng hình ảnh và âm thanh của cuộc gọi để dùng ít dữ liệu di động hơn. Áp dụng từ cuộc gọi tiếp theo.",
  "storage.usage": "Mức sử dụng mạng",
  "storage.usageNote": "Những gì trình duyệt này đã gửi và nhận từ {date}. Cuộc gọi không được tính: âm thanh và hình ảnh của chúng đi trực tiếp giữa các thiết bị.",
  "storage.resetUsage": "Đặt lại số đếm",
  "privacy.protectIp": "Bảo vệ địa chỉ IP trong cuộc gọi",
  "privacy.protectIpSub": "Cuộc gọi của bạn đi qua máy chủ chuyển tiếp của Parley, nên người bạn gọi không thể thấy địa chỉ IP của bạn. Chất lượng cuộc gọi có thể giảm đôi chút.",
  "privacy.cameraEffects": "Cho phép hiệu ứng camera",
  "privacy.cameraEffectsSub": "Bộ lọc và nền cho camera của bạn trong cuộc gọi video. Khi tắt, nút hiệu ứng sẽ bị ẩn.",
  "privacy.callFiltering": "Cuộc gọi từ người lạ",
  "privacy.callFilteringNote": "Người lạ là những người không có trong danh bạ của bạn. Cuộc gọi từ danh bạ của bạn luôn đổ chuông.",
  "privacy.filterNever": "Đổ chuông như bình thường",
  "privacy.filterNeverSub": "Cuộc gọi từ bất kỳ ai có thể gọi cho bạn đều đổ chuông.",
  "privacy.filterAsk": "Hỏi lý do họ gọi",
  "privacy.filterAskSub": "Họ sẽ được yêu cầu cho biết họ là ai và vì sao họ gọi. Bạn sẽ thấy lời họ nói khi cuộc gọi đổ chuông và quyết định có trả lời hay không.",
  "help.setupSub": "Tên và ảnh của bạn, trò chuyện cần chuyển sang và thông báo",
  "help.a4": "Mở Cuộc gọi và chạm vào Lên lịch, hoặc chạm vào Lên lịch trong thông tin của một người. Chọn người, ngày và giờ. Parley sẽ nhắc bạn trước năm phút, và cuộc gọi bắt đầu từ thẻ của nó trong mục Sắp tới.",
  "help.a5": "Chạm vào nút gọi trong một nhóm. Cuộc gọi thoại hoặc video sẽ đổ chuông cho mọi người đang rảnh trong nhóm; trò chuyện thoại không đổ chuông cho ai và mọi người tham gia khi muốn. Bất kỳ ai trong nhóm đều có thể tham gia cuộc gọi đang diễn ra từ biểu ngữ ở đầu trò chuyện. Tối đa 16 người.",
  "locked.note": "Khóa trò chuyện giúp ẩn trò chuyện khỏi màn hình của bạn, và thông báo của chúng không hiện tên hay nội dung. Trò chuyện đã khóa vẫn được mã hóa đầu cuối như mọi trò chuyện khác; mã PIN chỉ ẩn chúng trên thiết bị này.",
  "qr.open": "Mã QR",
  "qr.title": "Mã QR",
  "qr.mine": "Mã của tôi",
  "qr.scan": "Quét mã",
  "qr.contact": "Liên hệ Parley",
  "qr.codeLabel": "Mã QR để nhắn tin cho {name} trên Parley",
  "qr.private": "Mã QR của bạn là riêng tư. Bất kỳ ai bạn chia sẻ đều có thể quét để nhắn tin cho bạn, ngay cả khi chỉ danh bạ của bạn mới được nhắn tin.",
  "qr.copyLink": "Sao chép liên kết",
  "qr.copied": "Đã sao chép liên kết",
  "qr.shareText": "Nhắn tin cho {name} trên Parley",
  "qr.reset": "Đặt lại mã QR",
  "qr.resetTitle": "Đặt lại mã QR của bạn?",
  "qr.resetBody": "Mã QR và liên kết hiện tại của bạn sẽ ngừng hoạt động. Ai đang có chúng sẽ cần mã mới của bạn.",
  "qr.resetAction": "Đặt lại",
  "qr.resetDone": "Đã đặt lại mã QR",
  "qr.pointCamera": "Hướng camera vào mã QR Parley",
  "qr.scanHint": "Quét mã QR Parley của một người để xem đó là ai và nhắn tin cho họ.",
  "qr.fromPhoto": "Quét từ ảnh",
  "qr.scanAgain": "Quét lại",
  "qr.reading": "Đang đọc ảnh…",
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they go: standard or HD, as Your data → Media upload quality says. On, they go up as they were taken, which takes more data. Documents always go up as they are.", // en
  "storage.device": "On this device", // en
  "storage.manage": "Manage storage", // en
  "storage.manageSub": "{size} of media on this device", // en
  "storage.manageSubNone": "No media kept on this device yet", // en
  "storage.network": "Network", // en
  "autoDownload.title": "Media auto-download", // en
  "autoDownload.mobile": "When using mobile data", // en
  "autoDownload.wifi": "When connected on Wi-Fi", // en
  "autoDownload.none": "No media", // en
  "autoDownload.all": "All media", // en
  "autoDownload.photos": "Photos", // en
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Videos", // en
  "autoDownload.documents": "Documents", // en
  "autoDownload.audioSub": "Voice messages and audio files", // en
  "autoDownload.documentsSub": "Kept on this device, so they open at once", // en
  "autoDownload.note": "Your own media always shows. Media that waits shows a small blurred picture and its size; tap it to download. Most computers don’t tell the browser which network they’re on, so Parley counts them as Wi-Fi, and no browser can tell when a phone is roaming.", // en
  "autoDownload.sheetNote": "What’s ticked downloads by itself on this network. Anything else waits for a tap.", // en
  "quality.title": "Media upload quality", // en
  "quality.row": "Photos and videos", // en
  "quality.standard": "Standard quality", // en
  "quality.standardSub": "Smaller and quicker to send, best on mobile data", // en
  "quality.hd": "HD quality", // en
  "quality.hdSub": "Sharper, and about four times larger", // en
  "quality.note": "Each photo and video can still go the other way: tap HD before you send it.", // en
  "manage.onDevice": "Media on this device", // en
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data", // en
  "manage.legendFree": "Free for Parley", // en
  "manage.barLabel": "Storage this browser gives Parley: {media} of media, {other} of other data, {free} free", // en
  "manage.honest": "Your chats and their files stay on Parley’s server, sealed so only the people in each chat can open them. Deleting here frees space on this device only: a file downloads again when you open it.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Photos, videos, voice messages and documents you open are kept on this device, so they never download twice.", // en
  "manage.sort": "Sort", // en
  "manage.largest": "Largest", // en
  "manage.newest": "Newest", // en
  "manage.selectAll": "Select all", // en
  "manage.selectNone": "Select none", // en
  "manage.selected_one": "{count} selected · {size}", // en
  "manage.selected_other": "{count} selected · {size}", // en
  "manage.delete": "Delete from this device", // en
  "manage.deleteTitle_one": "Delete {count} file from this device?", // en
  "manage.deleteTitle_other": "Delete {count} files from this device?", // en
  "manage.deleteBody": "They stay in the chat. They download again from Parley’s server when you open them.", // en
  "manage.freeUp": "Free up space", // en
  "manage.freeUpTitle": "Free up {size}?", // en
  "manage.freeUpBody": "The messages stay. This chat’s photos, videos, voice messages and documents leave this device, and download again when you open them.", // en
  "manage.freed": "Freed {size}", // en
  "manage.pick": "Select {name}", // en
  "manage.chatEmpty": "Nothing from this chat is on this device", // en
  "manage.back": "Back to Manage storage", // en
  "manage.file": "File", // en
  "manage.files_one": "{count} file", // en
  "manage.files_other": "{count} files", // en
  "section.payments": "Payments", // en
  "home.paymentsSub": "Your UPI ID for payment requests", // en
  "payments.yourId": "Your UPI ID", // en
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Enter a UPI ID like name@bank.", // en
  "payments.nameLabel": "Name shown to payers", // en
  "payments.sealedNote": "Sealed for your own devices. Others see it only on payment cards you send them.", // en
  "payments.saved": "UPI ID saved", // en
  "payments.cantSave": "This device can’t save it yet. Open Parley on one of your other devices, then try again.", // en
  "payments.emptyTitle": "Add your UPI ID", // en
  "payments.emptyBody": "So people can pay you from a payment request, in their own UPI app. It’s sealed for your devices; others see it only on the cards you send them.", // en
  "payments.add": "Add UPI ID", // en
  "payments.change": "Change UPI ID", // en
  "payments.shownAs": "Shown as {name}", // en
  "payments.idNote": "Payment requests you send carry this UPI ID, sealed in the card.", // en
  "payments.showQr": "Show my UPI QR", // en
  "payments.showQrSub": "A code anyone can scan to pay you", // en
  "payments.qrLabel": "UPI QR code to pay {name}", // en
  "payments.qrScan": "Scan with any UPI app to pay", // en
  "payments.remove": "Remove UPI ID", // en
  "payments.removeTitle": "Remove your UPI ID?", // en
  "payments.removeBody": "It’s removed from all your devices. Cards you’ve already sent keep the UPI ID they carry.", // en
  "payments.lockedTitle": "Saved on your other devices", // en
  "payments.lockedSub": "Sealed so only your devices can read it", // en
  "payments.lockedNote": "It shows here once one of your other devices with Parley open has sent this one the key.", // en
  "payments.lockedForm": "Your saved UPI ID is sealed for your other devices and can’t be read here yet. Open Parley on one of them, or type it here.", // en
  "payments.howTitle": "How payments work", // en
  "payments.how1": "Attach → Payment in a chat asks someone to pay you, splits a bill in a group, or pays someone. Pay with UPI opens the payer’s own UPI app with the amount filled in; on a computer it shows a UPI QR code to scan.", // en
  "payments.how2": "Parley doesn’t move money and can’t see payments. “I’ve paid” and “Received” are what people tap on the card, so check your UPI app or bank to be sure.", // en
  "payments.how3": "Cards are end-to-end encrypted: the server never sees the amount, the note or anyone’s UPI ID.", // en
  "storage.power": "Power saving", // en
  "storage.powerOff": "Off", // en
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatic", // en
  "storage.powerNote": "Stickers and GIFs show a still picture, video messages don’t play by themselves, most motion stops and surfaces are drawn solid instead of blurred, so Parley uses less battery.", // en
  "storage.powerAutoNote": "Turns on by itself while the battery is below {percent} and not charging.", // en
  "storage.powerAutoNow": "On now: the battery is at {percent}.", // en
  "storage.powerAutoUnknown": "This browser doesn’t say how charged the battery is, so Automatic stays off here.", // en
  "section.chatBackup": "Chat backup", // en
  "chatBackup.row": "Chat backup", // en
  "chatBackup.rowOff": "Off", // en
  "chatBackup.rowLast": "Last backup: {when}", // en
  "chatBackup.rowNone": "On, the first backup hasn’t finished", // en
  "chatBackup.offTitle": "Back up your chats", // en
  "chatBackup.offBody": "Get your messages back if you lose or change your phone, with no other device needed. Only your recovery key or passkey can open the backup. Parley can’t.", // en
  "chatBackup.turnOn": "Turn on backup", // en
  "chatBackup.onTitle": "Your chats are backed up", // en
  "chatBackup.noneYetTitle": "Backup is on", // en
  "chatBackup.noneYet": "The first backup hasn’t finished yet.", // en
  "chatBackup.lastBackup": "Last backup", // en
  "chatBackup.size": "Size", // en
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Made on this device", // en
  "chatBackup.madeOn": "Made on {device}", // en
  "chatBackup.otherDevice": "{device} makes your backups. Back up now to make them on this device instead.", // en
  "chatBackup.deviceGone": "The device that made your backups has signed out. Back up now to carry on from this device.", // en
  "chatBackup.olderOnServer": "Parley’s server lists an older backup than the last one this device made, so a new one is due now.", // en
  "chatBackup.backUpNow": "Back up now", // en
  "chatBackup.preparing": "Sealing your messages…", // en
  "chatBackup.backingUp": "Backing up… {percent}", // en
  "chatBackup.sent": "{size} sent, end-to-end encrypted", // en
  "chatBackup.finishing": "Finishing…", // en
  "chatBackup.doneToast": "Your chats are backed up.", // en
  "chatBackup.settings": "Back up", // en
  "chatBackup.frequency": "Back up automatically", // en
  "chatBackup.daily": "Daily", // en
  "chatBackup.dailySub": "Once a day, while Parley is open", // en
  "chatBackup.weekly": "Weekly", // en
  "chatBackup.weeklySub": "Once a week, while Parley is open", // en
  "chatBackup.monthly": "Monthly", // en
  "chatBackup.monthlySub": "Once a month, while Parley is open", // en
  "chatBackup.off": "Off", // en
  "chatBackup.offSub": "Only when you tap Back up now", // en
  "chatBackup.videos": "Include videos", // en
  "chatBackup.videosOn": "Videos play on a new phone", // en
  "chatBackup.videosOff": "Videos stay locked on a new phone", // en
  "chatBackup.wifi": "Back up on Wi-Fi only", // en
  "chatBackup.wifiOn": "Automatic backups wait for Wi-Fi", // en
  "chatBackup.wifiOff": "Automatic backups use mobile data too", // en
  "chatBackup.settingsNote": "A backup holds your messages’ text and the keys to your photos, videos and documents. The files themselves stay on Parley’s server, sealed, so a backup stays small.", // en
  "chatBackup.protection": "End-to-end encryption", // en
  "chatBackup.byKey": "Protected with a recovery key", // en
  "chatBackup.byKeySub": "Your 64-digit key opens it", // en
  "chatBackup.byPasskey": "Protected with a passkey", // en
  "chatBackup.byPasskeySub": "Your fingerprint, face or screen lock opens it", // en
  "chatBackup.protectionNote": "Parley can’t open your backup or reset its key. Without your key or passkey, the backup can’t be restored.", // en
  "chatBackup.changeTitle": "Change protection", // en
  "chatBackup.changeKey": "Change recovery key", // en
  "chatBackup.changeKeySub": "Get a new key. The old one stops working.", // en
  "chatBackup.usePasskey": "Use a passkey instead", // en
  "chatBackup.usePasskeySub": "Unlock it with your fingerprint, face or screen lock", // en
  "chatBackup.useKey": "Use a recovery key instead", // en
  "chatBackup.useKeySub": "A 64-digit key that works on any phone", // en
  "chatBackup.changeNote": "Your backup is sealed again right away. The old protection stops working once that’s done.", // en
  "chatBackup.restoreRow": "Restore from backup", // en
  "chatBackup.restoreRowSub": "Bring back messages from your backup on this device", // en
  "chatBackup.fileGroup": "Backup file", // en
  "chatBackup.fileRow": "Backup file", // en
  "chatBackup.turnOff": "Turn off backup", // en
  "chatBackup.turnOffSub": "Deletes your backup from Parley’s server", // en
  "chatBackup.turnOffTitle": "Turn off chat backup?", // en
  "chatBackup.turnOffBody": "Your backup is deleted from Parley’s server now. The messages on your devices stay.", // en
  "chatBackup.turnOffAction": "Turn off", // en
  "chatBackup.turnedOff": "Chat backup is off. Your backup was deleted.", // en
  "chatBackup.protectTitle": "Protect your backup", // en
  "chatBackup.protectBody": "Choose what opens your backup. Parley can’t open it, and can’t reset it for you.", // en
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Your fingerprint, face or screen lock. Best when your passkeys move with you to a new phone.", // en
  "chatBackup.passkeyNo": "This browser can’t lock a backup with a passkey.", // en
  "chatBackup.keyOption": "64-digit recovery key", // en
  "chatBackup.keyOptionSub": "Write it down or keep it in a password manager. Works on any phone.", // en
  "chatBackup.recommended": "Recommended", // en
  "chatBackup.continue": "Continue", // en
  "chatBackup.keyTitle": "Your recovery key", // en
  "chatBackup.keyBody": "Write it down or save it somewhere safe, away from this phone. You’ll need it to restore your chats, and Parley can’t show it again.", // en
  "chatBackup.keyAria": "Recovery key, 16 groups of 4 digits", // en
  "chatBackup.copy": "Copy", // en
  "chatBackup.copied": "Key copied. Paste it somewhere safe.", // en
  "chatBackup.download": "Save as file", // en
  "chatBackup.saved": "I’ve saved it", // en
  "chatBackup.group": "Group {n}", // en
  "chatBackup.groupDigits": "Group {n}: {digits}", // en
  "chatBackup.confirmTitle": "Confirm your key", // en
  "chatBackup.confirmBody": "Type groups {a} and {b} of your recovery key, so you know you have it.", // en
  "chatBackup.confirmWrong": "That doesn’t match your key. Check those two groups and try again.", // en
  "chatBackup.showAgain": "Show key", // en
  "chatBackup.confirm": "Turn on backup", // en
  "chatBackup.confirmChange": "Use the new key", // en
  "chatBackup.passkeyWaiting": "Use your passkey to lock the backup…", // en
  "chatBackup.passkeyName": "Chat backup", // en
  "chatBackup.keyFileTitle": "Parley chat backup: recovery key for @{handle}", // en
  "chatBackup.keyFileNote": "Keep this somewhere safe, away from your phone. It opens your chat backup, and Parley can’t reset it.", // en
  "chatBackup.restoreTitle": "Restore your chats", // en
  "chatBackup.restoreFrom": "Backup from {when}", // en
  "chatBackup.restoreSize": "{size}, made on {device}", // en
  "chatBackup.restoreBody": "Enter the recovery key you saved when you turned on backup.", // en
  "chatBackup.restorePasskeyBody": "This backup is locked with a passkey. Use it to restore your chats.", // en
  "chatBackup.keyLabel": "Recovery key", // en
  "chatBackup.keyPlaceholder": "64 digits", // en
  "chatBackup.keyCount": "{count} of 64 digits", // en
  "chatBackup.restore": "Restore", // en
  "chatBackup.restorePasskey": "Restore with passkey", // en
  "chatBackup.notNow": "Not now", // en
  "chatBackup.checking": "Checking your key…", // en
  "chatBackup.downloading": "{got} of {total}", // en
  "chatBackup.restoring": "Restoring… {percent}", // en
  "chatBackup.restoredTitle": "Chats restored", // en
  "chatBackup.restored_one": "{count} message came back from your backup.", // en
  "chatBackup.restored_other": "{count} messages came back from your backup.", // en
  "chatBackup.restoredNone": "Everything in your backup was already on this device.", // en
  "chatBackup.restoredNote": "A message that arrived after {when} shows “Waiting for this message” until you tap Ask again, so the sender’s phone sends it again.", // en
  "chatBackup.close": "Done", // en
  "chatBackup.unlockTitle": "Back up from this device", // en
  "chatBackup.unlockBody": "Enter your recovery key once, so this device can make your backups.", // en
  "chatBackup.unlockPasskeyBody": "Use your passkey once, so this device can make your backups.", // en
  "chatBackup.unlock": "Continue", // en
  "chatBackup.unlockPasskey": "Use passkey", // en
  "chatBackup.offerOther": "You can also approve this device on a phone or computer that’s signed in.", // en
  "import.auto": "Each chat in the file comes in at once. Parley finds your name in each one.", // en
  "import.source.whatsapp": "Pick the .zip or .txt you exported", // en
  "import.source.telegram": "Pick the result.json you exported", // en
  "chatBackup.downloaded": "Downloaded", // en
};
