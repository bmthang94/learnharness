# Audit bảo mật LearnHarness ngày 01/12/2026

**Ưu tiên cao nhất là build lại plugin trước khi dùng bản local.** Tại commit `4a419b33`, source đã bỏ runner không có sandbox. Bundle hiện có trong workspace vẫn chứa runner cũ. Chưa xác minh bản desktop đã phát hành chứa bundle nào.

| Mức | Phát hiện | Phạm vi ảnh hưởng |
|---|---|---|
| Cao | Bundle coding-questions còn chạy tiến trình trên máy | Bản local dùng lại bundle cũ |
| Trung bình | Giới hạn tải web và PDF được kiểm tra quá muộn | Backend xử lý nội dung từ URL bên ngoài |
| Trung bình | URL nguồn có thể được chuyển nguyên vẹn sang Jina Reader | Liên kết riêng tư khi trích xuất HTML thất bại |
| Thấp | Action của bên thứ ba dùng tag có thể thay đổi | Job phát hành macOS có quyền ghi và ký bản build |

## Bằng chứng và cách xử lý

1. **Bundle local.** `core-plugins/coding-questions/backend.cjs` có SHA-256 `55e118f7d04906ea05bdba15e1b54df304b4eb960d039c74dd1edd79d64ace61`. Đọc tĩnh cho thấy nó vẫn gọi hàm tạo tiến trình với chương trình và đối số từ cấu hình bài test. Khi plugin cũ được nạp và xử lý bài có cấu hình này, tiến trình con chạy với quyền của người dùng. Server lấy code từ thư mục này tại `src/server/plugins.ts:29`. Commit `b7101c6d` đã thay runner bằng kết quả “not-run” ở `plugins/coding-questions/src/runner.ts:4`. Test hiện có build source trong bộ nhớ, nên vẫn xanh khi bundle trên đĩa đã cũ. `npm run dev` và `npm run build` đều build lại plugin. `npm start` dùng lại bản build. Với workspace hiện tại, chạy `npm run build` trước lần khởi động tiếp theo. Với bản phát hành, kiểm tra backend thực tế trong gói phân phối.
2. **Tài nguyên backend.** `src/agent/tools/web.ts:109` so ngưỡng 5 MiB với Content-Length rồi đọc hết body. Nhánh Jina tại dòng 62 cũng đọc hết body. `src/agent/tools/pdf-read.ts:129` cấp phát toàn bộ PDF trước lần kiểm tra ngưỡng 25 MiB cuối cùng. Máy chủ nguồn kiểm soát lượng dữ liệu gửi. Phản hồi thiếu thông tin độ dài hoặc nở lớn sau giải nén có thể làm backend hết bộ nhớ, gián đoạn phiên đang chạy. Đếm byte thực nhận khi đọc stream và hủy ngay khi vượt ngưỡng, trước khi parse hoặc ghép buffer. Có thể kiểm thử bằng stream nhỏ với ngưỡng cấu hình thấp.
3. **Quyền riêng tư của URL.** Khi HTML hợp lệ nhưng không trích được bài, `src/agent/tools/web.ts:120` chuyển URL gốc sang `fetchViaJina`. Dòng 57 ghép URL đó vào yêu cầu đến dịch vụ ngoài. Với link chia sẻ mang token trong path hoặc query, dịch vụ có thể nhận cả quyền truy cập nội dung. Không có bằng chứng sự cố đã xảy ra. Giữ xử lý link riêng tư ở local và yêu cầu người dùng đồng ý trước khi chuyển nguyên URL cho bên thứ ba.
4. **Chuỗi phát hành.** `.github/workflows/release.yml:123` dùng `maxim-lobanov/setup-xcode@v1` trong job có `contents: write` và các bước ký sau đó. Nếu tag upstream bị thay đổi ngoài ý muốn, mã từ tag chạy trong cùng môi trường build. Ghim action ở commit SHA đã duyệt. Windows có chủ đích phát hành không ký theo `electron-builder.yml`; đây là quyết định sản phẩm đã ghi nhận.

## Dependency

Đã chạy npm audit trên cả 6 lockfile. Lockfile gốc có **10 package bị npm đánh dấu Moderate**, gồm 2 package production và 8 package chỉ xuất hiện khi tính cả dev/build. Không có High hoặc Critical từ npm. Năm lockfile plugin đều trả về 0. Các con số là số package npm đánh dấu, kể cả package cha thừa hưởng cảnh báo.

- Production dùng `hono@4.13.13` và `@hono/node-server@2.1.5` qua MCP SDK. Ưu tiên cập nhật lên bản tương thích từ 4.13.16 và 2.1.6 rồi chạy lại test MCP. Bridge dùng Node HTTP trên loopback và kiểm tra bearer trước khi chuyển request cho SDK tại `src/agent/claude-code/tool-bridge.ts:165`. Chưa xác nhận các điều kiện trong advisory xảy ra trên luồng này. [Advisory của Node adapter](https://github.com/honojs/node-server/security/advisories/GHSA-jpvv-r467-5p4w)
- Nhóm dev/build xuất phát từ minimatch qua Electron Builder và TypeScript ESLint. Cần kiểm tra tính tương thích của package cha khi cập nhật. Registry đề xuất một số thay đổi major, bao gồm hạ phiên bản Electron Builder. [Advisory minimatch](https://github.com/isaacs/minimatch/security/advisories/GHSA-g3hv-75wg-m249)

## Phạm vi và kiểm chứng

Kiểm kê 1.310 file Git theo dõi, quét mẫu credential trên file văn bản và rà sâu các luồng rủi ro ở API, Electron/IPC, công cụ agent, hiển thị nội dung, plugin và CI/release. Tài sản được xem xét gồm token đăng nhập, khóa API, tài liệu học viên, lịch sử chat, quyền chạy tiến trình và thông tin ký bản phát hành.

- Không xác nhận credential thật trong các kết quả quét. Private key trong Git là fixture TLS cho test. File credential ChatGPT local được Git bỏ qua và có quyền 0600. Không đọc giá trị hoặc dùng credential để xác thực.
- API desktop kiểm tra capability theo lần mở ứng dụng. Route upload nằm ngoài matcher tự kiểm tra cùng chính sách. Chế độ browser mặc định bind localhost, việc chia sẻ cổng không có login đã được mô tả trong tài liệu. Plugin cài thêm là code tin cậy theo thiết kế.
- **96/96 test đạt** trên 9 file test tập trung vào desktop API/IPC, file access, KaTeX, route tài liệu, kết nối web, runner mới và release gate. Không chạy payload trên runner cũ. Đánh giá ảnh hưởng bộ nhớ dựa trên thứ tự đọc và kiểm tra trong code.
- Không tìm thấy báo cáo audit cũ trong lịch sử Git của thư mục báo cáo. Đối chiếu lần này dựa trên ba commit sửa gần nhất, source và bundle local. Chưa kiểm tra installer trong dist, bản đang chạy trên thiết bị người dùng, lịch sử secret ở tất cả commit hoặc cấu hình quyền GitHub thực tế.
