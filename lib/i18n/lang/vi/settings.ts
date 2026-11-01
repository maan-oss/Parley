import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const vi: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Ai có thể nhắn tin cho bạn",
  "privacy.messagesNote": "Người không thể nhắn tin cho bạn sẽ được báo khi họ cố bắt đầu trò chuyện.",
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
  "section.chatBackup": "Sao lưu trò chuyện",
  "chatBackup.row": "Sao lưu trò chuyện",
  "chatBackup.rowOff": "Tắt",
  "chatBackup.rowLast": "Lần sao lưu gần nhất: {when}",
  "chatBackup.rowNone": "Bật, bản sao lưu đầu tiên chưa xong",
  "chatBackup.offTitle": "Sao lưu trò chuyện của bạn",
  "chatBackup.offBody": "Lấy lại tin nhắn nếu bạn mất hoặc đổi điện thoại, không cần thiết bị nào khác. Chỉ khóa khôi phục hoặc khóa truy cập của bạn mới mở được bản sao lưu. Parley không thể.",
  "chatBackup.turnOn": "Bật sao lưu",
  "chatBackup.onTitle": "Trò chuyện của bạn đã được sao lưu",
  "chatBackup.noneYetTitle": "Sao lưu đang bật",
  "chatBackup.noneYet": "Bản sao lưu đầu tiên chưa xong.",
  "chatBackup.lastBackup": "Lần sao lưu gần nhất",
  "chatBackup.size": "Dung lượng",
  "chatBackup.when": "{day}, {time}",
  "chatBackup.madeHere": "Được tạo trên thiết bị này",
  "chatBackup.madeOn": "Được tạo trên {device}",
  "chatBackup.otherDevice": "{device} đang tạo các bản sao lưu của bạn. Hãy sao lưu ngay để chuyển sang tạo trên thiết bị này.",
  "chatBackup.deviceGone": "Thiết bị tạo các bản sao lưu của bạn đã đăng xuất. Hãy sao lưu ngay để tiếp tục từ thiết bị này.",
  "chatBackup.olderOnServer": "Máy chủ Parley ghi nhận một bản sao lưu cũ hơn bản gần nhất mà thiết bị này đã tạo, nên cần sao lưu mới ngay.",
  "chatBackup.backUpNow": "Sao lưu ngay",
  "chatBackup.preparing": "Đang mã hóa tin nhắn của bạn…",
  "chatBackup.backingUp": "Đang sao lưu… {percent}",
  "chatBackup.sent": "Đã gửi {size}, được mã hóa đầu cuối",
  "chatBackup.finishing": "Đang hoàn tất…",
  "chatBackup.doneToast": "Trò chuyện của bạn đã được sao lưu.",
  "chatBackup.settings": "Sao lưu",
  "chatBackup.frequency": "Tự động sao lưu",
  "chatBackup.daily": "Hằng ngày",
  "chatBackup.dailySub": "Mỗi ngày một lần, khi Parley đang mở",
  "chatBackup.weekly": "Hằng tuần",
  "chatBackup.weeklySub": "Mỗi tuần một lần, khi Parley đang mở",
  "chatBackup.monthly": "Hằng tháng",
  "chatBackup.monthlySub": "Mỗi tháng một lần, khi Parley đang mở",
  "chatBackup.off": "Tắt",
  "chatBackup.offSub": "Chỉ khi bạn chạm vào Sao lưu ngay",
  "chatBackup.videos": "Bao gồm video",
  "chatBackup.videosOn": "Video phát được trên điện thoại mới",
  "chatBackup.videosOff": "Video vẫn bị khóa trên điện thoại mới",
  "chatBackup.wifi": "Chỉ sao lưu qua Wi-Fi",
  "chatBackup.wifiOn": "Sao lưu tự động sẽ chờ có Wi-Fi",
  "chatBackup.wifiOff": "Sao lưu tự động dùng cả dữ liệu di động",
  "chatBackup.settingsNote": "Bản sao lưu chứa nội dung văn bản của tin nhắn và khóa của ảnh, video, tài liệu. Bản thân các tệp vẫn nằm trên máy chủ Parley ở dạng mã hóa, nên bản sao lưu luôn nhỏ.",
  "chatBackup.protection": "Mã hóa đầu cuối",
  "chatBackup.byKey": "Được bảo vệ bằng khóa khôi phục",
  "chatBackup.byKeySub": "Mở bằng khóa 64 chữ số của bạn",
  "chatBackup.byPasskey": "Được bảo vệ bằng khóa truy cập",
  "chatBackup.byPasskeySub": "Mở bằng vân tay, khuôn mặt hoặc khóa màn hình của bạn",
  "chatBackup.protectionNote": "Parley không thể mở bản sao lưu hay đặt lại khóa của bạn. Nếu không có khóa khôi phục hoặc khóa truy cập, bản sao lưu không thể khôi phục.",
  "chatBackup.changeTitle": "Thay đổi cách bảo vệ",
  "chatBackup.changeKey": "Đổi khóa khôi phục",
  "chatBackup.changeKeySub": "Nhận khóa mới. Khóa cũ sẽ ngừng hoạt động.",
  "chatBackup.usePasskey": "Dùng khóa truy cập thay thế",
  "chatBackup.usePasskeySub": "Mở khóa bằng vân tay, khuôn mặt hoặc khóa màn hình",
  "chatBackup.useKey": "Dùng khóa khôi phục thay thế",
  "chatBackup.useKeySub": "Khóa 64 chữ số dùng được trên mọi điện thoại",
  "chatBackup.changeNote": "Bản sao lưu sẽ được mã hóa lại ngay. Sau khi xong, cách bảo vệ cũ sẽ ngừng hoạt động.",
  "chatBackup.restoreRow": "Khôi phục từ bản sao lưu",
  "chatBackup.restoreRowSub": "Đưa tin nhắn từ bản sao lưu về thiết bị này",
  "chatBackup.fileGroup": "Tệp sao lưu",
  "chatBackup.fileRow": "Tệp sao lưu",
  "chatBackup.turnOff": "Tắt sao lưu",
  "chatBackup.turnOffSub": "Xóa bản sao lưu của bạn khỏi máy chủ Parley",
  "chatBackup.turnOffTitle": "Tắt sao lưu trò chuyện?",
  "chatBackup.turnOffBody": "Bản sao lưu sẽ bị xóa khỏi máy chủ Parley ngay bây giờ. Tin nhắn trên thiết bị của bạn vẫn còn.",
  "chatBackup.turnOffAction": "Tắt",
  "chatBackup.turnedOff": "Đã tắt sao lưu trò chuyện. Bản sao lưu của bạn đã bị xóa.",
  "chatBackup.protectTitle": "Bảo vệ bản sao lưu",
  "chatBackup.protectBody": "Hãy chọn thứ dùng để mở bản sao lưu. Parley không thể mở nó, và cũng không thể đặt lại giúp bạn.",
  "chatBackup.passkeyOption": "Khóa truy cập",
  "chatBackup.passkeyOptionSub": "Vân tay, khuôn mặt hoặc khóa màn hình của bạn. Phù hợp nhất nếu khóa truy cập của bạn được chuyển theo sang điện thoại mới.",
  "chatBackup.passkeyNo": "Trình duyệt này không thể khóa bản sao lưu bằng khóa truy cập.",
  "chatBackup.keyOption": "Khóa khôi phục 64 chữ số",
  "chatBackup.keyOptionSub": "Hãy ghi lại hoặc lưu trong trình quản lý mật khẩu. Dùng được trên mọi điện thoại.",
  "chatBackup.recommended": "Nên dùng",
  "chatBackup.continue": "Tiếp tục",
  "chatBackup.keyTitle": "Khóa khôi phục của bạn",
  "chatBackup.keyBody": "Hãy ghi lại hoặc cất ở nơi an toàn, không phải trên điện thoại này. Bạn sẽ cần nó để khôi phục trò chuyện, và Parley không thể hiển thị lại.",
  "chatBackup.keyAria": "Khóa khôi phục, 16 nhóm 4 chữ số",
  "chatBackup.copy": "Sao chép",
  "chatBackup.copied": "Đã sao chép khóa. Hãy dán vào nơi an toàn.",
  "chatBackup.download": "Lưu thành tệp",
  "chatBackup.saved": "Tôi đã lưu",
  "chatBackup.group": "Nhóm {n}",
  "chatBackup.groupDigits": "Nhóm {n}: {digits}",
  "chatBackup.confirmTitle": "Xác nhận khóa của bạn",
  "chatBackup.confirmBody": "Hãy nhập nhóm {a} và {b} của khóa khôi phục để chắc rằng bạn đã lưu nó.",
  "chatBackup.confirmWrong": "Không khớp với khóa của bạn. Hãy kiểm tra hai nhóm đó rồi thử lại.",
  "chatBackup.showAgain": "Hiện khóa",
  "chatBackup.confirm": "Bật sao lưu",
  "chatBackup.confirmChange": "Dùng khóa mới",
  "chatBackup.passkeyWaiting": "Hãy dùng khóa truy cập để khóa bản sao lưu…",
  "chatBackup.passkeyName": "Sao lưu trò chuyện",
  "chatBackup.keyFileTitle": "Sao lưu trò chuyện Parley: khóa khôi phục cho @{handle}",
  "chatBackup.keyFileNote": "Hãy cất khóa này ở nơi an toàn, không phải trên điện thoại. Khóa này mở bản sao lưu trò chuyện của bạn, và Parley không thể đặt lại.",
  "chatBackup.restoreTitle": "Khôi phục trò chuyện",
  "chatBackup.restoreFrom": "Bản sao lưu từ {when}",
  "chatBackup.restoreSize": "{size}, được tạo trên {device}",
  "chatBackup.restoreBody": "Hãy nhập khóa khôi phục bạn đã lưu khi bật sao lưu.",
  "chatBackup.restorePasskeyBody": "Bản sao lưu này được khóa bằng khóa truy cập. Hãy dùng khóa đó để khôi phục trò chuyện.",
  "chatBackup.keyLabel": "Khóa khôi phục",
  "chatBackup.keyPlaceholder": "64 chữ số",
  "chatBackup.keyCount": "{count}/64 chữ số",
  "chatBackup.restore": "Khôi phục",
  "chatBackup.restorePasskey": "Khôi phục bằng khóa truy cập",
  "chatBackup.notNow": "Để sau",
  "chatBackup.checking": "Đang kiểm tra khóa…",
  "chatBackup.downloading": "{got}/{total}",
  "chatBackup.restoring": "Đang khôi phục… {percent}",
  "chatBackup.restoredTitle": "Đã khôi phục trò chuyện",
  "chatBackup.restored_one": "Đã khôi phục {count} tin nhắn từ bản sao lưu.",
  "chatBackup.restored_other": "Đã khôi phục {count} tin nhắn từ bản sao lưu.",
  "chatBackup.restoredNone": "Mọi thứ trong bản sao lưu đều đã có trên thiết bị này.",
  "chatBackup.restoredNote": "Tin nhắn đến sau {when} sẽ hiện “Đang chờ tin nhắn này” cho đến khi bạn chạm vào Yêu cầu lại để điện thoại của người gửi gửi lại.",
  "chatBackup.close": "Xong",
  "chatBackup.unlockTitle": "Sao lưu từ thiết bị này",
  "chatBackup.unlockBody": "Hãy nhập khóa khôi phục một lần để thiết bị này có thể tạo bản sao lưu.",
  "chatBackup.unlockPasskeyBody": "Hãy dùng khóa truy cập một lần để thiết bị này có thể tạo bản sao lưu.",
  "chatBackup.unlock": "Tiếp tục",
  "chatBackup.unlockPasskey": "Dùng khóa truy cập",
  "chatBackup.offerOther": "Bạn cũng có thể phê duyệt thiết bị này trên điện thoại hoặc máy tính đã đăng nhập.",
  "back": "Quay lại cài đặt",
  "title": "Cài đặt",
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
  "home.accountSub": "Hồ sơ, tên người dùng, mật khẩu",
  "home.privacySub": "Lần truy cập gần nhất, xác nhận đã đọc",
  "home.devicesSub": "Nơi bạn đang đăng nhập",
  "home.chatsSub": "Sao lưu, lịch sử, chất lượng ảnh",
  "home.notificationsSub": "Tin nhắn, nhóm và cuộc gọi",
  "home.accessibilitySub": "Chủ đề, cỡ chữ, ngôn ngữ",
  "home.helpSub": "Câu hỏi, báo lỗi, quyền riêng tư",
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
  "bump.open": "Chạm để chia sẻ",
  "bump.title": "Chạm để chia sẻ",
  "bump.listenTitle": "Chạm hai điện thoại vào nhau",
  "bump.timeout": "Không có điện thoại nào ở đủ gần",
  "bump.again": "Thử lại",
  "bump.noSound": "Trình duyệt này không thể chia sẻ bằng âm thanh",
  "bump.micOff": "Hãy cho phép micro để Parley thực hiện chạm điện thoại",
  "bump.save": "Lưu liên hệ",
  "bump.notNow": "Để sau",
  "bump.saved": "Đã lưu vào danh bạ của bạn",
  "username.title": "Tên người dùng",
  "username.changed": "Tên người dùng của bạn bây giờ là {handle}",
  "username.wait": "Bạn vừa đổi tên người dùng. Bạn có thể đổi lại vào {date}.",
  "username.invalid": "Hãy dùng 3 đến 24 chữ cái thường, số, dấu chấm hoặc dấu gạch dưới.",
  "username.rules": "3 đến 24 chữ cái thường, số, dấu chấm hoặc dấu gạch dưới. Bạn có thể đổi tên người dùng mỗi 14 ngày một lần.",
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
  "twoStep.setupText": "Hãy thêm khóa này vào ứng dụng xác thực, rồi nhập mã sáu chữ số mà ứng dụng hiển thị.",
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
  "privacy.lastSeenNote": "Nếu chọn Không ai, bạn cũng sẽ không thấy thời gian truy cập gần nhất của người khác.",
  "privacy.photo": "Ảnh hồ sơ",
  "privacy.photoQuestion": "Ai có thể thấy ảnh hồ sơ của bạn",
  "privacy.about": "Giới thiệu",
  "privacy.aboutQuestion": "Ai có thể thấy dòng giới thiệu của bạn",
  "privacy.groups": "Nhóm",
  "privacy.groupsQuestion": "Ai có thể thêm bạn vào nhóm",
  "privacy.groupsNote": "Người không thể thêm bạn vẫn có thể gửi cho bạn liên kết để tham gia.",
  "privacy.calls": "Cuộc gọi",
  "privacy.callFiltering": "Cuộc gọi từ người lạ",
  "privacy.callFilteringNote": "Cuộc gọi từ danh bạ của bạn luôn đổ chuông.",
  "privacy.filterNever": "Đổ chuông như bình thường",
  "privacy.filterNeverSub": "Cuộc gọi từ bất kỳ ai có thể gọi cho bạn đều đổ chuông.",
  "privacy.filterAsk": "Hỏi lý do họ gọi",
  "privacy.filterAskSub": "Họ cho biết họ là ai và lý do gọi trước khi đổ chuông.",
  "privacy.silenceCalls": "Tắt chuông cuộc gọi từ người lạ",
  "privacy.silenceCallsSub": "Các cuộc gọi này không đổ chuông và hiện là cuộc gọi nhỡ.",
  "privacy.protectIp": "Bảo vệ địa chỉ IP trong cuộc gọi",
  "privacy.protectIpSub": "Cuộc gọi đi qua máy chủ chuyển tiếp của Parley, nên địa chỉ IP của bạn được ẩn.",
  "privacy.cameraEffects": "Cho phép hiệu ứng camera",
  "privacy.cameraEffectsSub": "Bộ lọc và phông nền trong cuộc gọi video.",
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
  "chats.timerNote": "Mỗi trò chuyện có thể đổi hẹn giờ riêng trong màn hình thông tin.",
  "chats.archive": "Lưu trữ",
  "chats.keepArchived": "Giữ trò chuyện ở mục lưu trữ",
  "chats.keepArchivedOn": "Tin nhắn mới sẽ không đưa chúng ra khỏi mục lưu trữ",
  "chats.keepArchivedOff": "Tin nhắn mới sẽ đưa chúng trở lại",
  "chats.showUpdates": "Hiện cập nhật",
  "chats.showUpdatesOn": "Cập nhật sẽ hiện trong danh sách trò chuyện",
  "chats.showUpdatesOff": "Cập nhật đã bị ẩn khỏi danh sách trò chuyện",
  "chats.links": "Liên kết",
  "chats.linkPreviews": "Xem trước liên kết",
  "chats.linkPreviewsOn": "Thẻ cho liên kết web trong trò chuyện",
  "chats.linkPreviewsOff": "Không có thẻ, và không tải gì cho liên kết bạn gửi",
  "chats.voiceTranscripts": "Bản chép lời tin nhắn thoại",
  "chats.voiceTranscriptsOn": "Tin nhắn thoại sẽ đi kèm một bản văn bản.",
  "chats.voiceTranscriptsOff": "Tin nhắn thoại được gửi mà không có bản văn bản.",
  "chats.voiceTranscriptsNote": "Chrome và Edge gửi âm thanh đến dịch vụ nhận dạng giọng nói của họ. Các trình duyệt khác không tạo văn bản.",
  "chats.linkPreviewsNote": "Máy chủ Parley tải mỗi liên kết một lần để tạo thẻ xem trước.",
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
  "locked.note": "Khóa trò chuyện giúp ẩn trò chuyện khỏi màn hình của bạn, và thông báo của chúng không hiện tên hay nội dung. Trò chuyện đã khóa vẫn được mã hóa đầu cuối như mọi trò chuyện khác; mã PIN chỉ ẩn chúng trên thiết bị này.",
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
  "notify.testAlert": "Gửi thông báo thử nghiệm",
  "notify.testAlertSub": "Gửi một thông báo đến mỗi thiết bị của bạn",
  "notify.testAlertOff": "Hãy bật thông báo ở trên trước",
  "notify.testAlertSend": "Gửi",
  "notify.testSent": "Đã gửi thông báo thử nghiệm. Thông báo sẽ đến trong vài giây.",
  "notify.testNone": "Chưa có thiết bị nào được thiết lập để nhận thông báo.",
  "notify.testBody": "Thông báo đang hoạt động trên thiết bị này.",
  "notify.blocked": "Đã chặn trong cài đặt trang web của trình duyệt",
  "notify.closedUnsupported": "Trình duyệt này không thể hiện thông báo khi Parley đã đóng",
  "notify.messages": "Tin nhắn",
  "notify.messagesSub": "Tin nhắn mới trong trò chuyện một-một",
  "notify.groups": "Nhóm",
  "notify.groupsSub": "Tin nhắn mới trong nhóm và kênh thông báo",
  "notify.calls": "Cuộc gọi",
  "notify.callsSub": "Cuộc gọi thoại và video đến",
  "clockOff": "Đồng hồ thiết bị của bạn lệch {minutes} phút, nên thời gian trên tin nhắn bạn gửi có thể không đúng. Hãy bật ngày và giờ tự động trong cài đặt thiết bị.",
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
  "appLock.biometric": "Mở khóa bằng vân tay hoặc khuôn mặt",
  "appLock.useBiometric": "Dùng vân tay hoặc khuôn mặt",
  "appLock.biometricReason": "Mở khóa Parley",
  "import.media.clear": "Xóa phương tiện",
  "import.media.clearTitle": "Xóa phương tiện khỏi tất cả thiết bị của bạn?",
  "import.media.clearText": "Ảnh, video và tệp trong cuộc trò chuyện này sẽ bị xóa khỏi tất cả thiết bị của bạn. Tin nhắn vẫn được giữ lại.",
  "import.media.clearConfirm": "Xóa phương tiện",
  "import.media.cleared": "Đã xóa phương tiện",
  "chats.callLog": "Lịch sử cuộc gọi",
  "chats.fullQuality": "Gửi ảnh ở chất lượng gốc",
  "chats.fullQualitySub": "Ảnh giữ nguyên kích thước và chi tiết",
  "chats.callLogOff": "Lịch sử cuộc gọi được giữ cho đến khi bạn xóa",
  "chats.callLogOn": "Nhật ký cuộc gọi sẽ bị xóa sau {length}",
  "chats.callLogNote": "Các cuộc gọi cũ hơn sẽ tự động bị xóa.",
  "notify.reactions": "Biểu cảm",
  "notify.reactionsSub": "Khi ai đó bày tỏ cảm xúc với tin nhắn của bạn",
  "notify.previews": "Hiện nội dung xem trước",
  "notify.previewsSub": "Hiện nội dung tin nhắn mới trong thông báo",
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
  "tone.silent": "Im lặng",
  "tone.silentHint": "Không có âm thanh",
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
  "storage.note": "Trò chuyện được lưu trên máy chủ Parley, nên mọi thiết bị bạn đăng nhập đều hiển thị.",
  "storage.sent": "Đã gửi",
  "storage.received": "Đã nhận",
  "storage.mediaSent": "Ảnh, video, tin nhắn thoại và tệp đã gửi",
  "storage.mediaReceived": "Ảnh, video, tin nhắn thoại và tệp đã nhận",
  "storage.lessData": "Dùng ít dữ liệu hơn cho cuộc gọi",
  "storage.lessDataOn": "Chất lượng thấp hơn, ít dữ liệu hơn",
  "storage.lessDataOff": "Chất lượng đầy đủ",
  "storage.lessDataNote": "Giảm chất lượng cuộc gọi để tốn ít dữ liệu di động hơn.",
  "storage.usage": "Mức sử dụng mạng",
  "storage.usageNote": "Tính từ {date}. Không bao gồm cuộc gọi.",
  "storage.resetUsage": "Đặt lại thống kê",
  "storage.power": "Tiết kiệm pin",
  "storage.powerOff": "Tắt",
  "storage.powerOn": "On",
  "storage.powerAuto": "Tự động",
  "storage.powerNote": "Dừng hầu hết chuyển động và hình ảnh để Parley tốn ít pin hơn.",
  "storage.powerAutoNote": "Tự bật khi pin dưới {percent} và không sạc.",
  "storage.powerAutoNow": "Đang bật: pin còn {percent}.",
  "storage.powerAutoUnknown": "Trình duyệt này không cho biết mức pin, nên chế độ Tự động luôn tắt ở đây.",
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
  "help.setupSub": "Tên và ảnh của bạn, trò chuyện cần chuyển sang và thông báo",
  "help.shortcutsSub": "Tìm kiếm, trò chuyện mới, lưu trữ, gửi tin nhắn",
  "help.questions": "Câu hỏi thường gặp",
  "help.q1": "Làm sao để tìm ai đó?",
  "help.a1": "Chạm vào nút soạn tin trong Trò chuyện và tìm theo tên, tên người dùng hoặc số điện thoại. Người đó chỉ hiện nếu họ có tài khoản Parley.",
  "help.q2": "Làm sao để tạo nhóm?",
  "help.a2": "Chạm vào nút soạn tin, chọn Nhóm mới, chọn người, rồi đặt tên.",
  "help.q3": "Cộng đồng là gì?",
  "help.a3": "Cộng đồng có một kênh thông báo mà chỉ quản trị viên mới được đăng, cùng với bất kỳ nhóm nào mà thành viên của cộng đồng tạo ra. Hãy tham gia một cộng đồng từ mục Cộng đồng.",
  "help.q4": "Cuộc gọi đã lên lịch hoạt động thế nào?",
  "help.a4": "Mở Cuộc gọi và chạm vào Lên lịch, hoặc chạm vào Lên lịch trong thông tin của một người. Chọn người, ngày và giờ. Parley sẽ nhắc bạn trước năm phút, và cuộc gọi bắt đầu từ thẻ của nó trong mục Sắp tới.",
  "help.q5": "Cuộc gọi nhóm hoạt động thế nào?",
  "help.a5": "Chạm vào nút gọi trong một nhóm. Cuộc gọi thoại hoặc video sẽ đổ chuông cho mọi người đang rảnh trong nhóm; trò chuyện thoại không đổ chuông cho ai và mọi người tham gia khi muốn. Bất kỳ ai trong nhóm đều có thể tham gia cuộc gọi đang diễn ra từ biểu ngữ ở đầu trò chuyện. Tối đa 64 người.",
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
  "privacy.seenNote": "Danh bạ của tôi là những người bạn đã từng trò chuyện hoặc gọi điện.",
  "privacy.everyoneSub": "Bất kỳ ai trên Parley",
  "privacy.contactsSub": "Những người bạn đã trò chuyện hoặc gọi",
  "privacy.hiddenSub": "Ẩn với mọi người",
  "privacy.noAddSub": "Không ai có thể thêm bạn",
  "privacy.photoNote": "Những người không xem được ảnh của bạn sẽ thấy chữ cái đầu tên bạn.",
  "privacy.blockedTitle": "Đã chặn",
  "privacy.blockedNote": "Người bị chặn không thể nhắn tin, gọi điện hay xem hồ sơ của bạn.",
  "privacy.howToBlock": "Để chặn ai đó, hãy mở thông tin trò chuyện của họ.",
  "privacy.unblock": "Bỏ chặn",
  "privacy.unblockName": "Bỏ chặn {name}",
  "notify.style": "Kiểu thông báo",
  "home.invite": "Mời bạn bè",
  "home.inviteSub": "Gửi cho ai đó liên kết Parley",
  "home.inviteText": "Tham gia Parley cùng mình nhé",
  "help.feedbackSub": "Cho nhóm biết điều gì đang hoạt động tốt và điều gì chưa",
  "help.privacy": "Chính sách quyền riêng tư",
  "help.privacySub": "Cách Parley xử lý dữ liệu của bạn",
  "section.manageStorage": "Quản lý bộ nhớ",
  "home.storageMediaSub": "Bộ nhớ, tải xuống",
  "chats.fullQualityHdNote": "Khi tắt, ảnh sẽ được thu nhỏ trước khi gửi.",
  "storage.device": "Trên thiết bị này",
  "storage.manage": "Quản lý bộ nhớ",
  "storage.manageSub": "{size} phương tiện trên thiết bị này",
  "storage.manageSubNone": "Chưa có phương tiện nào được lưu trên thiết bị này",
  "storage.network": "Mạng",
  "autoDownload.title": "Tự động tải xuống phương tiện",
  "autoDownload.mobile": "Khi dùng dữ liệu di động",
  "autoDownload.wifi": "Khi kết nối Wi-Fi",
  "autoDownload.none": "Không tải phương tiện",
  "autoDownload.all": "Tất cả phương tiện",
  "autoDownload.photos": "Ảnh",
  "autoDownload.audio": "Âm thanh",
  "autoDownload.videos": "Video",
  "autoDownload.documents": "Tài liệu",
  "autoDownload.audioSub": "Tin nhắn thoại và tệp âm thanh",
  "autoDownload.documentsSub": "Lưu trên thiết bị này để mở được ngay",
  "autoDownload.note": "Phương tiện của chính bạn luôn hiển thị. Máy tính luôn được tính là dùng Wi-Fi.",
  "autoDownload.sheetNote": "Những mục được đánh dấu sẽ tự tải xuống trên mạng này. Các mục khác chờ bạn chạm.",
  "quality.title": "Chất lượng tải lên phương tiện",
  "quality.row": "Ảnh và video",
  "quality.standard": "Chất lượng tiêu chuẩn",
  "quality.standardSub": "Nhỏ hơn và gửi nhanh hơn, phù hợp nhất với dữ liệu di động",
  "quality.hd": "Chất lượng HD",
  "quality.hdSub": "Sắc nét hơn, và lớn hơn khoảng bốn lần",
  "quality.note": "Bạn vẫn có thể chọn khác cho từng ảnh và video: chạm vào HD trước khi gửi.",
  "manage.onDevice": "Phương tiện trên thiết bị này",
  "manage.legendMedia": "Phương tiện",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Bộ nhớ trình duyệt này dành cho Parley: {media} phương tiện, {other} dữ liệu khác, còn trống {free}",
  "manage.honest": "Xóa ở đây chỉ giải phóng dung lượng trên thiết bị này. Tệp sẽ được tải lại khi bạn mở.",
  "manage.review": "Xem lại và xóa mục",
  "manage.large": "Lớn hơn 5 MB",
  "manage.chats": "Trò chuyện",
  "manage.statuses": "Cập nhật trạng thái",
  "manage.other": "Other media",
  "manage.otherSub": "Từ các trò chuyện mà trình duyệt này lâu rồi chưa mở",
  "manage.count_one": "{count} tệp · {size}",
  "manage.count_other": "{count} tệp · {size}",
  "manage.files_one": "{count} tệp",
  "manage.files_other": "{count} tệp",
  "manage.emptyTitle": "Chưa có gì được lưu ở đây",
  "manage.emptyText": "Phương tiện bạn mở được lưu trên thiết bị này, nên không bao giờ phải tải hai lần.",
  "manage.sort": "Sắp xếp",
  "manage.largest": "Lớn nhất",
  "manage.newest": "Mới nhất",
  "manage.selectAll": "Chọn tất cả",
  "manage.selectNone": "Bỏ chọn tất cả",
  "manage.selected_one": "Đã chọn {count} · {size}",
  "manage.selected_other": "Đã chọn {count} · {size}",
  "manage.delete": "Xóa khỏi thiết bị này",
  "manage.deleteTitle_one": "Xóa {count} tệp khỏi thiết bị này?",
  "manage.deleteTitle_other": "Xóa {count} tệp khỏi thiết bị này?",
  "manage.deleteBody": "Tệp vẫn còn trong trò chuyện và sẽ được tải lại từ máy chủ Parley khi bạn mở.",
  "manage.freeUp": "Giải phóng dung lượng",
  "manage.freeUpTitle": "Giải phóng {size}?",
  "manage.freeUpBody": "Tin nhắn vẫn còn. Ảnh, video, tin nhắn thoại và tài liệu của trò chuyện này sẽ bị xóa khỏi thiết bị và được tải lại khi bạn mở.",
  "manage.freed": "Đã giải phóng {size}",
  "manage.pick": "Chọn {name}",
  "manage.chatEmpty": "Không có gì của trò chuyện này trên thiết bị",
  "manage.back": "Quay lại Quản lý bộ nhớ",
  "manage.file": "Tệp",
  "section.payments": "Thanh toán",
  "home.paymentsSub": "ID UPI của bạn cho yêu cầu thanh toán",
  "payments.yourId": "ID UPI của bạn",
  "payments.idLabel": "ID UPI",
  "payments.idPlaceholder": "tencuaban@bank",
  "payments.idInvalid": "Hãy nhập ID UPI dạng ten@bank.",
  "payments.nameLabel": "Tên hiển thị với người thanh toán",
  "payments.sealedNote": "Được mã hóa cho các thiết bị của bạn. Người khác chỉ thấy trên thẻ thanh toán bạn gửi cho họ.",
  "payments.saved": "Đã lưu ID UPI",
  "payments.cantSave": "Thiết bị này chưa lưu được. Hãy mở Parley trên một thiết bị khác của bạn, rồi thử lại.",
  "payments.emptyTitle": "Thêm ID UPI của bạn",
  "payments.emptyBody": "Để mọi người có thể thanh toán cho bạn từ yêu cầu thanh toán, ngay trong ứng dụng UPI của họ. ID được mã hóa cho các thiết bị của bạn; người khác chỉ thấy trên thẻ bạn gửi cho họ.",
  "payments.add": "Thêm ID UPI",
  "payments.change": "Đổi ID UPI",
  "payments.shownAs": "Hiển thị là {name}",
  "payments.idNote": "Yêu cầu thanh toán bạn gửi sẽ mang ID UPI này, được mã hóa trong thẻ.",
  "payments.showQr": "Hiện mã QR UPI của tôi",
  "payments.showQrSub": "Mã mà ai cũng có thể quét để thanh toán cho bạn",
  "payments.qrLabel": "Mã QR UPI để thanh toán cho {name}",
  "payments.qrScan": "Quét bằng bất kỳ ứng dụng UPI nào để thanh toán",
  "payments.remove": "Xóa ID UPI",
  "payments.removeTitle": "Xóa ID UPI của bạn?",
  "payments.removeBody": "ID sẽ bị xóa khỏi mọi thiết bị của bạn. Các thẻ đã gửi vẫn giữ ID UPI có trong đó.",
  "payments.lockedTitle": "Đã lưu trên các thiết bị khác của bạn",
  "payments.lockedSub": "Được mã hóa để chỉ thiết bị của bạn đọc được",
  "payments.lockedNote": "ID sẽ hiện ở đây khi một thiết bị khác của bạn đang mở Parley gửi khóa sang thiết bị này.",
  "payments.lockedForm": "ID UPI đã lưu được mã hóa cho các thiết bị khác của bạn và chưa đọc được ở đây. Hãy mở Parley trên một trong số đó, hoặc nhập ID tại đây.",
  "payments.howTitle": "Cách thanh toán hoạt động",
  "payments.how1": "Đính kèm → Thanh toán trong trò chuyện để yêu cầu ai đó thanh toán cho bạn, chia hóa đơn trong nhóm, hoặc thanh toán cho ai đó. Thanh toán bằng UPI mở ứng dụng UPI của người thanh toán với số tiền đã điền sẵn; trên máy tính, ứng dụng hiện mã QR UPI để quét.",
  "payments.how2": "Parley không chuyển tiền và không thể thấy các khoản thanh toán. “Tôi đã thanh toán” và “Đã nhận” chỉ là những gì mọi người chạm trên thẻ, vì vậy hãy kiểm tra ứng dụng UPI hoặc ngân hàng để chắc chắn.",
  "payments.how3": "Thẻ được mã hóa đầu cuối: máy chủ không bao giờ thấy số tiền, ghi chú hay ID UPI của bất kỳ ai.",
  "import.auto": "Mọi trò chuyện trong tệp được nhập cùng lúc. Parley tự tìm tên bạn trong từng trò chuyện.",
  "import.source.whatsapp": "Chọn tệp .zip hoặc .txt bạn đã xuất",
  "import.source.telegram": "Chọn tệp result.json bạn đã xuất",
  "chatBackup.downloaded": "Đã tải xuống",
  "chats.callLogKeep": "Giữ đến khi xóa",
  "chats.callLogKeepSub": "Cuộc gọi được giữ cho đến khi bạn xóa.",
  "chats.callLogDay": "1 ngày",
  "chats.callLogDaySub": "Cuộc gọi bị xóa sau một ngày.",
  "chats.callLogWeek": "1 tuần",
  "chats.callLogWeekSub": "Cuộc gọi bị xóa sau một tuần.",
  "chats.callLogQuarter": "3 tháng",
  "chats.callLogQuarterSub": "Cuộc gọi bị xóa sau ba tháng.",
  "data.downloadAction": "Tải xuống",
  "data.started": "Đã bắt đầu tải xuống",
  "data.preparing": "Đang chuẩn bị tệp tải xuống của bạn",
  "notify.status": "Trạng thái",
  "notify.statusSub": "Thông báo khi có người nhắc đến bạn trong cập nhật trạng thái",
  "notify.outgoingSound": "Âm thanh tin nhắn gửi đi",
  "notify.outgoingSoundSub": "Phát âm báo của trò chuyện khi bạn gửi tin nhắn",
  "security.title": "Bảo mật",
  "security.notify": "Thông báo bảo mật",
  "appearance.themeAuto": "Tự động",
  "appearance.themeNote": "Tự động theo chế độ sáng hoặc tối của điện thoại.",
  "security.notifyOn": "Nhận cảnh báo trên các thiết bị khác khi tài khoản của bạn được đăng nhập ở nơi mới.",
  "security.alertTitle": "Có lượt đăng nhập mới vào tài khoản của bạn",
  "security.alertBody": "{device}. Nếu đó không phải bạn, hãy đăng xuất thiết bị đó trong Cài đặt → Thiết bị đã liên kết.",
  "strict.group": "Chế độ nghiêm ngặt",
  "strict.title": "Chế độ nghiêm ngặt",
  "strict.sub": "Riêng tư và bảo mật chặt nhất",
  "strict.onSub": "Chỉ danh bạ mới liên lạc được với bạn",
  "strict.offNote": "Dành cho bất kỳ ai có thể bị nhắm đến: nhà báo, nhà hoạt động, người của công chúng, hoặc người đang bị quấy rối.",
  "strict.onNote": "Các cài đặt bị thay đổi sẽ được giữ cố định khi chế độ đang bật. Tắt chế độ sẽ đưa chúng về như cũ.",
  "strict.held": "Chế độ nghiêm ngặt đặt mục này. Hãy tắt chế độ đó để thay đổi.",
  "strict.heldShort": "Tắt khi chế độ nghiêm ngặt đang bật",
  "strict.askTitle": "Bật chế độ nghiêm ngặt?",
  "strict.askBody": "Chặn những đường kẻ lạ dùng để lừa đảo và cài phần mềm gián điệp.",
  "strict.lineMessages": "Chỉ danh bạ mới nhắn tin được cho bạn",
  "strict.lineProfile": "Chỉ danh bạ thấy lần cuối truy cập, ảnh và giới thiệu",
  "strict.lineGroups": "Chỉ danh bạ mới thêm được bạn vào nhóm",
  "strict.lineCalls": "Cuộc gọi từ người lạ không đổ chuông",
  "strict.lineIp": "Cuộc gọi đi qua máy chuyển tiếp của Parley, ẩn IP của bạn",
  "strict.lineLinks": "Không xem trước liên kết",
  "strict.lineAlerts": "Thông báo bảo mật vẫn bật",
  "strict.askNote": "Tắt bất cứ lúc nào để trả mọi thứ về như cũ.",
  "strict.turnOn": "Bật",
  "strict.turnedOn": "Đã bật chế độ nghiêm ngặt",
  "strict.turnedOff": "Đã tắt chế độ nghiêm ngặt. Cài đặt của bạn đã trở lại như cũ.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.directoryTitle": "A key you don’t know is listed for your account", // en
  "security.directoryBody": "Parley’s key directory lists a key for your account that isn’t one of your devices. Check Settings → Linked devices and sign out any you don’t recognise.", // en
  "security.directoryCheckTitle": "Your account’s keys couldn’t be confirmed", // en
  "security.directoryCheckBody": "Parley’s key directory showed this device something that doesn’t add up. Compare safety numbers in person before you share anything private.", // en
  "section.family": "Family", // en
  "home.familySub": "Supervise a teen’s account, or join a family", // en
  "home.familySupervising": "Supervising {name}", // en
  "home.familySupervisingMany_one": "Supervising {count} account", // en
  "home.familySupervisingMany_other": "Supervising {count} accounts", // en
  "home.familySupervisedBy": "Supervised by {name}", // en
  "home.familyWaiting": "Waiting for {name} to confirm", // en
  "family.alertTitle": "Family", // en
  "family.intro.title": "Family supervision", // en
  "family.intro.text": "A parent or carer can choose who reaches a teen on Parley. Messages stay end-to-end encrypted: nobody in the family can read them, and neither can Parley.", // en
  "family.start.group": "Get started", // en
  "family.start.supervise": "Supervise a teen’s account", // en
  "family.start.superviseSub": "Show a code for your teen to enter on their phone", // en
  "family.start.join": "Join a family", // en
  "family.start.joinSub": "Enter the code from your parent or carer", // en
  "family.sees.title": "What a parent sees", // en
  "family.sees.groups": "When the teen joins or leaves a group, and how many people are in it", // en
  "family.sees.size": "When a group the teen is in reaches 30, 100 or 250 people", // en
  "family.sees.requests": "When the teen gets a message request, but not who it’s from", // en
  "family.sees.approve": "Who wants to message the teen or add them to a group, if the parent chose to say yes or no to those", // en
  "family.never.title": "What a parent never sees", // en
  "family.never.messages": "Messages, photos, voice notes, calls or status updates", // en
  "family.never.who": "Who the teen talks to", // en
  "family.never.groups": "Group names, or who is in them", // en
  "family.never.note": "Parley can’t read messages either: they’re end-to-end encrypted. Every alert the parent gets also shows to the teen, in their chat with each other.", // en
  "family.code.title": "Supervise a teen’s account", // en
  "family.code.making": "Making a code…", // en
  "family.code.label": "Family code {digits}", // en
  "family.code.qr": "QR code for joining {name}’s family", // en
  "family.code.orType": "Or type this code on their phone", // en
  "family.code.until": "Works until {time}", // en
  "family.code.step1": "On your teen’s phone, open Parley and go to Settings → Family.", // en
  "family.code.step2": "Tap Join a family, then scan this code or type the six digits.", // en
  "family.code.step3": "They see your name and exactly what you can see, and say yes. Then you confirm here.", // en
  "family.code.expiredTitle": "This code has run out", // en
  "family.code.expiredText": "Codes work for 15 minutes. Make a new one when your teen is ready.", // en
  "family.code.new": "New code", // en
  "family.code.failed": "Couldn’t make a code", // en
  "family.confirm.title": "{name} entered your code", // en
  "family.confirm.text": "Confirm only if this is your teen’s account. Next you choose who can reach them.", // en
  "family.confirm.yes": "Confirm", // en
  "family.confirm.no": "Not my teen", // en
  "family.confirm.done": "You now supervise {name}’s account", // en
  "family.confirm.declined": "Done. {name} isn’t linked to you.", // en
  "family.join.title": "Join a family", // en
  "family.join.enter": "Enter the six-digit code from your parent or carer.", // en
  "family.join.codeLabel": "Family code", // en
  "family.join.continue": "Continue", // en
  "family.join.scan": "Scan their code", // en
  "family.join.type": "Type the code instead", // en
  "family.join.pointCamera": "Point your camera at the code on their phone", // en
  "family.join.who": "{name} will supervise your account", // en
  "family.join.can": "{name} will be able to", // en
  "family.join.canRules": "Choose who can message you and who can add you to groups", // en
  "family.join.canApps": "Turn channels and Meet people on or off, and set quiet hours", // en
  "family.join.canAlerts": "Get the alerts below. You’ll see each one too.", // en
  "family.join.cant": "{name} won’t be able to read your messages or see who you talk to.", // en
  "family.join.leave": "You can ask to end it at any time. It ends 7 days later, or sooner if {name} agrees.", // en
  "family.join.yes": "Join", // en
  "family.join.joining": "Joining…", // en
  "family.join.sent": "Now {name} confirms on their phone", // en
  "family.join.back": "Use another code", // en
  "family.pending.title": "Waiting for {name}", // en
  "family.pending.text": "{name} confirms on their phone. Nothing changes until they do.", // en
  "family.pending.cancel": "Cancel", // en
  "family.pending.cancelled": "Cancelled. You’re not in a family.", // en
  "family.teen.title": "Your account is supervised by {name}", // en
  "family.teen.since": "Since {date}", // en
  "family.teen.setTitle": "What {name} has set", // en
  "family.teen.messages": "Who can message you", // en
  "family.teen.groups": "Who can add you to groups", // en
  "family.teen.channels": "Channels", // en
  "family.teen.meet": "Meet people", // en
  "family.teen.profile": "Who sees your status, photo, about and last seen", // en
  "family.teen.quiet": "Quiet hours", // en
  "family.teen.media": "Media from people who aren’t your contacts", // en
  "family.teen.mediaValue": "Waits for you to tap it", // en
  "family.teen.lockedNote": "These stay as {name} set them while you’re supervised. Ask them if you’d like one changed.", // en
  "family.teen.messagesContacts": "Your contacts", // en
  "family.teen.messagesApprove": "Your contacts, and people {name} says yes to", // en
  "family.teen.groupsContacts": "Your contacts", // en
  "family.teen.groupsApprove": "Only with {name}’s yes", // en
  "family.teen.groupsNobody": "Nobody. Invite links still work.", // en
  "family.teen.profileContacts": "Your contacts", // en
  "family.teen.profileNobody": "Nobody", // en
  "family.teen.sees.title": "What {name} sees", // en
  "family.teen.sees.groups": "When you join or leave a group, and how many people are in it", // en
  "family.teen.sees.size": "When a group you’re in reaches 30, 100 or 250 people", // en
  "family.teen.sees.requests": "When you get a message request, but not who it’s from", // en
  "family.teen.sees.approve": "Who wants to message you or add you to a group, so they can say yes or no", // en
  "family.teen.never.title": "What {name} never sees", // en
  "family.teen.never.messages": "Your messages, photos, voice notes, calls or status updates", // en
  "family.teen.never.who": "Who you talk to", // en
  "family.teen.never.groups": "Group names, or who is in them", // en
  "family.teen.never.note": "Parley can’t read your messages either. Every alert {name} gets also shows to you, in your chat with them.", // en
  "family.teen.askEnd": "Ask to end supervision", // en
  "family.teen.askEndSub": "{name} is told. It ends after 7 days, or sooner if they agree.", // en
  "family.teen.askEndTitle": "Ask to end supervision?", // en
  "family.teen.askEndBody": "{name} will be told. Supervision ends on {date}, or sooner if they agree. You can change your mind until then.", // en
  "family.teen.askEndAction": "Ask to end", // en
  "family.teen.asked": "{name} was told", // en
  "family.teen.ending": "Supervision ends on {date}", // en
  "family.teen.endingSub": "Or sooner, if {name} agrees.", // en
  "family.teen.keep": "Keep supervision", // en
  "family.teen.kept": "Supervision stays on. {name} was told.", // en
  "family.on": "On", // en
  "family.off": "Off", // en
  "family.quiet.span": "{from} to {to}", // en
  "family.setBy": "Set by {name}", // en
  "family.held": "{name} set this in Family. Ask them if you’d like it changed.", // en
  "family.quietRow": "Quiet hours", // en
  "family.quietRowSub": "{span}, set by {name}. Only {name}’s calls ring then.", // en
  "family.parent.pick": "Whose account", // en
  "family.parent.since": "Supervised since {date}", // en
  "family.parent.reach": "Who can reach {name}", // en
  "family.parent.messages": "Who can message {name}", // en
  "family.parent.groups": "Who can add {name} to groups", // en
  "family.parent.messagesContacts": "Contacts only", // en
  "family.parent.messagesContactsSub": "People {name} doesn’t know can’t start a chat", // en
  "family.parent.messagesApprove": "Contacts, and people you say yes to", // en
  "family.parent.messagesApproveSub": "Someone new waits for your yes before {name} sees anything from them", // en
  "family.parent.groupsContacts": "Contacts only", // en
  "family.parent.groupsContactsSub": "Only people {name} knows can add them", // en
  "family.parent.groupsApprove": "Ask me first", // en
  "family.parent.groupsApproveSub": "Each time someone adds {name} to a group, you say yes or no", // en
  "family.parent.groupsNobody": "Nobody", // en
  "family.parent.groupsNobodySub": "{name} can still join with an invite link someone sends them", // en
  "family.parent.use": "What {name} can use", // en
  "family.parent.channels": "Channels", // en
  "family.parent.channelsSub": "Following public channels", // en
  "family.parent.meet": "Meet people", // en
  "family.parent.meetSub": "Finding, and being found by, people they don’t know", // en
  "family.parent.profile": "Who sees their status, photo, about and last seen", // en
  "family.parent.profileContacts": "Contacts only", // en
  "family.parent.profileContactsSub": "Anyone else sees only their name", // en
  "family.parent.profileNobody": "Nobody", // en
  "family.parent.profileNobodySub": "No one sees their status, photo, about or last seen", // en
  "family.parent.profileGroup": "Profile", // en
  "family.parent.quiet": "Quiet hours", // en
  "family.parent.quietSub": "No alerts on {name}’s phone between these times. Your calls still ring.", // en
  "family.parent.quietFrom": "From", // en
  "family.parent.quietTo": "To", // en
  "family.parent.quietNote": "On {name}’s own clock, wherever they are.", // en
  "family.parent.media": "Media from people they don’t know", // en
  "family.parent.mediaSub": "Photos, videos and files from people who aren’t {name}’s contacts wait for a tap. Always on.", // en
  "family.parent.waiting": "Waiting for you", // en
  "family.parent.askMessage": "Wants to message {name}", // en
  "family.parent.askGroup_one": "Wants to add {name} to a group of {count} person", // en
  "family.parent.askGroup_other": "Wants to add {name} to a group of {count} people", // en
  "family.parent.askNote": "You see who is asking, so you can decide. You never see what they wrote.", // en
  "family.parent.allow": "Say yes", // en
  "family.parent.decline": "Say no", // en
  "family.parent.allowLabel": "Say yes to {name}", // en
  "family.parent.declineLabel": "Say no to {name}", // en
  "family.parent.allowedMessage": "Done. {name} sees it in their message requests.", // en
  "family.parent.allowedGroup": "Done. {name} is in the group now.", // en
  "family.parent.declined": "Done. {name} won’t see it.", // en
  "family.parent.endAsked": "{name} asked to end supervision", // en
  "family.parent.endAskedSub": "It ends on {date}. You can agree and end it now.", // en
  "family.parent.agree": "End it now", // en
  "family.parent.end": "Stop supervising", // en
  "family.parent.endTitle": "Stop supervising {name}?", // en
  "family.parent.endBody": "Their settings stay as they are now, and become theirs to change. You’ll both be told.", // en
  "family.parent.endAction": "Stop supervising", // en
  "family.parent.ended": "You no longer supervise {name}’s account", // en
  "family.parent.another": "Supervise another account", // en
  "family.parent.anotherSub": "Each teen has their own settings", // en
  "family.channelsOff.title": "Channels are off", // en
  "family.channelsOff.text": "{name} turned off channels for your account in Family. You can ask them about it.", // en
  "family.meetOff.title": "Meet people is off", // en
  "family.meetOff.text": "{name} turned off Meet people for your account, so people you don’t know can’t find you here.", // en
  "chats.voiceTranscriptsNoteLocal": "Your voice messages are written down on this device. The recording doesn’t leave it.", // en
  "chats.voiceTranscriptsNoteSoon": "This browser can write {language} down on this device once it has downloaded it, which starts with your next voice message. Until then, its speech service hears each recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteService": "To write a voice message down, this browser’s speech service hears the recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteNone": "This browser can’t write voice messages down, so they’re sent without words.", // en
  "section.business": "Business tools", // en
  "home.businessSub": "Profile, hours, catalogue, labels", // en
  "home.businessOn": "On · {category}", // en
  "business.introTitle": "Parley for business", // en
  "business.introBody": "Everything a small shop needs, free: a business profile, opening hours, greeting and away notes, quick replies, labels and a catalogue. No fees per message, no ads, and your chats stay end-to-end encrypted.", // en
  "business.account": "Business account", // en
  "business.accountOn": "Customers see your business profile and the Business mark", // en
  "business.accountOff": "Turn on to use the tools below", // en
  "business.turnedOn": "Business tools are on", // en
  "business.turnedOff": "Business tools are off. Your profile is kept for when you turn them back on.", // en
  "business.cantLoad": "Business tools didn’t load. Check your connection and try again.", // en
  "business.profileTitle": "Business profile", // en
  "business.profileNote": "Your business profile is public: anyone on Parley who can see you can read it, as they can your name and photo.", // en
  "business.category": "Category", // en
  "business.description": "Description", // en
  "business.descriptionHint": "What you sell or do, in a line or two", // en
  "business.address": "Address", // en
  "business.addressHint": "Where customers can find you", // en
  "business.website": "Website", // en
  "business.websiteHint": "shop.example.com", // en
  "business.email": "Email", // en
  "business.emailHint": "orders@example.com", // en
  "business.notSet": "Not set", // en
  "business.saved": "Saved", // en
  "business.hoursTitle": "Opening hours", // en
  "business.hoursRow": "Hours", // en
  "business.hoursNone": "Not set, so customers never see you as closed", // en
  "business.hoursSummary": "{state} · {when}", // en
  "business.hoursSetHint": "While you’re closed, your away note shows by itself.", // en
  "business.hoursZone": "Time zone", // en
  "business.hoursZoneHint": "Your hours are kept in this time zone, so customers anywhere see when you’re open.", // en
  "business.hoursOpen": "Opens", // en
  "business.hoursClose": "Closes", // en
  "business.hoursOpenOn": "Opens on {day}", // en
  "business.hoursCloseOn": "Closes on {day}", // en
  "business.hoursAllDay": "Open 24 hours", // en
  "business.hoursClosed": "Closed", // en
  "business.hoursDay": "Open on {day}", // en
  "business.hoursPastMidnight": "Closes after midnight", // en
  "business.hoursSaved": "Opening hours saved", // en
  "business.hoursCleared": "Opening hours removed", // en
  "business.hoursRemove": "Remove opening hours", // en
  "business.hoursNoneOpen": "Open at least one day, or remove your opening hours.", // en
  "business.notesTitle": "Messages to customers", // en
  "business.notesNote": "These show in your customers’ own app. Nothing is sent as a message, so your chats stay end-to-end encrypted.", // en
  "business.greeting": "Greeting", // en
  "business.greetingSub": "Shows at the top of a new chat with you", // en
  "business.greetingPlaceholder": "Hi! Thanks for getting in touch. How can we help?", // en
  "business.away": "Away note", // en
  "business.awaySub": "Shows above the message box while you’re closed", // en
  "business.awayPlaceholder": "We’re closed right now. We’ll reply as soon as we open.", // en
  "business.awayNow": "Away now", // en
  "business.awayNowSub": "Show your away note now, whatever your hours say", // en
  "business.awayNowNeedsNote": "Write an away note first, then turn on Away now.", // en
  "business.toolsTitle": "Tools", // en
  "business.quickReplies": "Quick replies", // en
  "business.quickRepliesSub": "Type / in a chat to use one", // en
  "business.labels": "Labels", // en
  "business.labelsSub": "Sort your chats: New customer, Paid…", // en
  "business.catalogue": "Catalogue", // en
  "business.catalogueSub": "Show what you sell, and send it into any chat", // en
  "business.preview": "See your profile as customers do", // en
  "business.previewTitle": "Your business profile", // en
  "business.free": "Free for every business. No fees per message, no paid badges, no ads.", // en
  "business.category.shop": "Shop", // en
  "business.category.food": "Food and drink", // en
  "business.category.grocery": "Grocery", // en
  "business.category.clothing": "Clothing and shoes", // en
  "business.category.beauty": "Beauty, salon and spa", // en
  "business.category.health": "Health and medical", // en
  "business.category.education": "Education and tuition", // en
  "business.category.professional": "Professional services", // en
  "business.category.home": "Home services and repairs", // en
  "business.category.auto": "Cars and bikes", // en
  "business.category.travel": "Travel and hotels", // en
  "business.category.events": "Events and photography", // en
  "business.category.tech": "Phones, computers and electronics", // en
  "business.category.other": "Other business", // en
  "business.quick.title": "Quick replies", // en
  "business.quick.empty": "No quick replies yet. Save the answers you give most, then type / in any chat to send one.", // en
  "business.quick.add": "New quick reply", // en
  "business.quick.edit": "Edit quick reply", // en
  "business.quick.shortcut": "Shortcut", // en
  "business.quick.shortcutHint": "Letters and numbers, no spaces", // en
  "business.quick.text": "Reply", // en
  "business.quick.delete": "Delete quick reply", // en
  "business.quick.taken": "Another quick reply already has this shortcut.", // en
  "business.quick.limit": "You can save up to {max} quick replies.", // en
  "business.quick.defaultThanks": "Thank you for your order! We’ll let you know as soon as it’s ready.", // en
  "business.quick.defaultShortcut": "thanks", // en
  "business.quick.saved": "Quick reply saved", // en
  "business.quick.deleted": "Quick reply deleted", // en
  "business.labels.title": "Labels", // en
  "business.labels.hint": "Put labels on chats from a chat’s menu or its info, then filter by them in Chats.", // en
  "business.labels.add": "New label", // en
  "business.labels.edit": "Edit label", // en
  "business.labels.name": "Label name", // en
  "business.labels.color": "Colour", // en
  "business.labels.colorName": "Colour {n}", // en
  "business.labels.delete": "Delete label", // en
  "business.labels.deleteTitle": "Delete this label?", // en
  "business.labels.deleteBody": "It comes off every chat it’s on. The chats stay as they are.", // en
  "business.labels.chats_one": "{count} chat", // en
  "business.labels.chats_other": "{count} chats", // en
  "business.labels.limit": "You can have up to {max} labels.", // en
  "business.labels.empty": "No labels yet.", // en
  "business.labels.default.newCustomer": "New customer", // en
  "business.labels.default.newOrder": "New order", // en
  "business.labels.default.pendingPayment": "Pending payment", // en
  "business.labels.default.paid": "Paid", // en
  "business.labels.default.orderComplete": "Order complete", // en
  "business.items.title": "Catalogue", // en
  "business.items.empty": "Add what you sell: a photo, a name and a price. Customers see it on your profile, and you can send any item into a chat.", // en
  "business.items.add": "Add item", // en
  "business.items.edit": "Edit item", // en
  "business.items.count": "{count} of {max}", // en
  "business.items.photos": "Photos", // en
  "business.items.addPhoto": "Add photo", // en
  "business.items.removePhoto": "Remove photo", // en
  "business.items.photosHint": "Up to {max} photos. The first one shows in your catalogue.", // en
  "business.items.name": "Name", // en
  "business.items.price": "Price", // en
  "business.items.priceHint": "Leave empty to show no price", // en
  "business.items.currency": "Currency", // en
  "business.items.description": "Description", // en
  "business.items.link": "Link", // en
  "business.items.linkHint": "A web page for this item, if it has one", // en
  "business.items.delete": "Remove from catalogue", // en
  "business.items.deleteTitle": "Remove this item?", // en
  "business.items.deleteBody": "It goes from your catalogue. Cards you’ve already sent stay in their chats.", // en
  "business.items.saved": "Item saved", // en
  "business.items.removed": "Item removed", // en
  "business.items.uploading": "Adding photo…", // en
  "business.items.full": "Your catalogue is full ({max} items). Remove one to add another.", // en
  "business.items.photoFailed": "That photo couldn’t be added. Try another one.", // en
  "autoDownload.roaming": "When roaming", // en
  "autoDownload.roamingNote": "What’s ticked downloads by itself while your phone is roaming. Anything else waits for a tap.", // en
  "autoDownload.roamingUnknown": "What’s ticked downloads by itself while your phone is roaming. This device can’t tell when it’s roaming, so on mobile data it follows the mobile data list. The Android app can tell.", // en
  "autoDownload.strangers": "From people who aren’t your contacts", // en
  "autoDownload.strangersOn": "Only when you tap", // en
  "autoDownload.strangersOff": "As the lists above say", // en
  "autoDownload.strangersSwitch": "Only when you tap, from people who aren’t your contacts", // en
  "cleanup.title": "Remove old media from this device", // en
  "cleanup.off": "Off", // en
  "cleanup.30d": "After 30 days", // en
  "cleanup.90d": "After 90 days", // en
  "cleanup.1y": "After 1 year", // en
  "cleanup.offSub": "Media stays on this device until you delete it", // en
  "cleanup.30dSub": "For a phone that’s short on space", // en
  "cleanup.90dSub": "Keeps about the last three months", // en
  "cleanup.1ySub": "Keeps about the last year", // en
  "cleanup.note": "Media this device has kept for longer goes, when Parley opens and once a day. Starred messages, your saved files and chat theme photos keep theirs. Only the copy on this device goes: the message stays, and its media downloads again when you open it.", // en
  "cleanup.pending": "Runs when Parley opens, and once a day after that.", // en
  "cleanup.last_one": "Last run {when}: removed {count} file, freeing {size}.", // en
  "cleanup.last_other": "Last run {when}: removed {count} files, freeing {size}.", // en
  "cleanup.lastNone": "Last run {when}: nothing was old enough to remove.", // en
  "cleanup.done_one": "Removed {count} old file from this device, freeing {size}", // en
  "cleanup.done_other": "Removed {count} old files from this device, freeing {size}", // en
  "cleanup.doneNone": "Nothing on this device is old enough to remove yet", // en
  "manage.legendPhotos": "Photos", // en
  "manage.legendVideos": "Videos", // en
  "manage.legendAudio": "Audio", // en
  "manage.legendDocuments": "Documents", // en
  "manage.legendOtherMedia": "Other media", // en
  "manage.kindValue": "{kind} {size}", // en
  "manage.barKinds": "Storage this browser gives Parley. Media: {kinds}. Other data: {other}. Free: {free}.", // en
  "manage.biggest": "Biggest files", // en
  "manage.biggestSub": "Everything on this device, largest first, with its chat and date", // en
  "manage.rowLabel": "{name}, {place}, {date}, {size}", // en
  "manage.showMore_one": "Show {count} more", // en
  "manage.showMore_other": "Show {count} more", // en
  "manage.dupes": "Duplicates", // en
  "manage.dupesChecking": "Looking for copies…", // en
  "manage.dupesCheckingCount_one": "Comparing {count} file…", // en
  "manage.dupesCheckingCount_other": "Comparing {count} files…", // en
  "manage.dupesNone": "None found", // en
  "manage.dupesFound_one": "{count} extra copy · {size} to free", // en
  "manage.dupesFound_other": "{count} extra copies · {size} to free", // en
  "manage.dupesFree": "{size} to free", // en
  "manage.dupesSub_one": "{count} extra copy of a file kept here", // en
  "manage.dupesSub_other": "{count} extra copies of files kept here", // en
  "manage.dupesAll": "Keep one of each", // en
  "manage.dupesAllBody": "One copy of each file stays on this device. The others leave it: their messages stay, and download again when you open them.", // en
  "manage.copies_one": "{count} copy · {size}", // en
  "manage.copies_other": "{count} copies · {size} each", // en
  "manage.frees": "Frees {size}", // en
  "manage.keep": "Keep", // en
  "manage.keepWhich": "Which copy to keep", // en
  "manage.keepThis": "Keep this copy: {name}, {place}, {date}", // en
  "manage.keepOne": "Keep one, delete the rest", // en
  "manage.dupesEmptyTitle": "No duplicates on this device", // en
  "manage.dupesEmptyText": "When the same file is kept here twice, sent in two chats or sent again, it shows here.", // en
  "manage.dupesNote": "Copies are found by what’s in them, not their names, and only among files that are wholly on this device. The copies you delete stay in their chats and download again when you open them.", // en
  "strict.lineMedia": "Media from strangers waits until you tap it", // en
};
