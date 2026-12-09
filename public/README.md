# KnowledgeDome — mockup tĩnh v1

Mockup HTML/CSS/JS thuần cho mọi màn v1, dữ liệu giả, không kết nối máy chủ. Dùng để duyệt bố cục, luồng và ngôn ngữ thị giác trước khi làm app thật.

> **Mockup đã đóng băng.** Khi implement app, thay đổi thiết kế **không** cập nhật về đây. Lệch giữa app và mockup là bình thường — `docs/` và `specs/` thắng.

## Chạy

Mở `index.html` trực tiếp (`file://`) là chạy: không ES module, không `fetch`, không bước build. Hoặc phục vụ qua HTTP:

```bash
python3 -m http.server 8000 --directory public   # http://localhost:8000
```

Vercel tự deploy mỗi lần push: Root Directory = `public`, framework preset *Other*, không build command.

## Bản đồ

| Đường dẫn | Vai trò |
|---|---|
| `index.html` | Hub: chọn màn **theo vai** hoặc **theo vòng thi** (ô bảng mở đúng trạng thái bằng `?state=`), kèm khu *Ngoài v1* tách riêng |
| `kit.html` | Bộ thành phần của bốn họ giao diện — mẫu chuẩn cho mọi trang |
| `<màn>.html` | Một màn hoặc một cụm màn trong bản kê `S-xx`; mã màn ghi trên hub |
| `assets/tokens.css` | Tokens một nguồn: màu, chữ, khoảng cách, bo góc, chiều cao control, sáng/tối |
| `assets/base.css` | Shell quản trị, lưới bàn điều khiển, nguyên tố sân khấu (chuông, đồng hồ, khung câu, bảng điểm, bàn cờ VCNV), tiện ích |
| `assets/app.js` | `window.KD`: theme, chế độ cảm ứng, toast, `mockAsync`, dialog xác nhận, phím tắt, nạp kịch bản, shell, thanh demo, đồng hồ, chuông |
| `assets/vi.js` | Chuỗi giao diện dùng chung |
| `assets/pages/<màn>.js` | Script riêng từng màn; chuỗi riêng gom ở khối `S` đầu file |
| `mock/admin-data.js` | `KD_ADMIN` — kho đề, bộ đề, contest, trận, tài khoản, nhật ký. **Có đáp án** |
| `mock/ops-data.js` | `KD_OPS` — dữ liệu chỉ phía admin/MC theo từng trạng thái trận: hàng đợi tín hiệu, bài gửi, khuyến nghị |
| `mock/scenario/<id>.js` | Ảnh chụp dữ liệu màn public/thí sinh nhận ở một mốc trận; quy ước trong `mock/scenario/_schema.js` |
| `lib/antd/antd-6.7.3.css` | CSS antd tĩnh cho họ Quản trị và Vận hành trận |

## Bốn họ giao diện

Theo `AGENTS.md` §5 và `docs/tech-stack.md` §2.1 (`QĐ-165`). Body mang class họ:

| Class | Họ | Màn |
|---|---|---|
| `kd-fam-admin` | Quản trị — class antd, sidebar + breadcrumb | Kho đề, bộ đề, builder, contest, kết quả, tài khoản, nhật ký, lưu trữ |
| `kd-fam-ops` | Vận hành trận — bàn điều khiển phát sóng, có chế độ cảm ứng | Phòng chờ, bàn điều khiển, MC |
| `kd-fam-play` | Thi đấu — mọi transition tắt, chuông/đồng hồ/khung câu tự dựng | Thí sinh |
| `kd-fam-stage` | Trình chiếu — không antd, motion sân khấu | Khán giả, overlay (`html.kd-overlay`, nền trong suốt; `?bg=checker` để xem ngoài OBS) |

Theme theo hệ điều hành, có nút chuyển; lựa chọn của người dùng thắng hệ điều hành.

## Hàng rào đáp án

Mockup giữ đúng ranh giới của app thật (`AGENTS.md` §4):

- Trang **thí sinh, khán giả, overlay** chỉ nạp `mock/scenario/*.js`. File của trạng thái **trước mốc câu khép** không chứa đáp án dưới bất kỳ dạng nào — kiểm bằng `grep -il answer`.
- Trang **quản trị, bàn điều khiển, MC** tra đáp án qua `KD_ADMIN.questionById(id)`; không trang public nào nạp `admin-data.js` hay `ops-data.js`.
- Không có đáp án nào được đẩy xuống rồi ẩn bằng class.

## Thanh demo

Màn trận có thanh demo ở mép dưới (viền gạch) để chuyển trạng thái kịch bản; thanh này **không** có trong app thật. Deep-link một trạng thái bằng `?state=<id>`.

## CSS antd tĩnh

Mockup không chạy React, nên lấy **CSS thật của antd** thay vì dựng lại giao diện bằng thư viện khác — để màn quản trị trông đúng như app sẽ dùng (`QĐ-165`).

- Đã xét: nạp React + antd qua CDN (cần mạng, nặng, lệch hướng chạy `file://`); Bootstrap/Pico (khác thư viện của app, mockup sẽ dẫn sai kỳ vọng). Chọn xuất CSS tĩnh.
- Cách sinh: `antd@6.7.3` + `@ant-design/static-style-extract@2` (`extractStyle`), hai `ConfigProvider` với `cssVar.key` `kd-light` / `kd-dark` (`theme.darkAlgorithm`), `hashed: false`, token `colorPrimary #2457d6`, `borderRadius 8`, font Be Vietnam Pro. Biến token toàn cục sinh thêm bằng `theme.getDesignToken` + `token2CSSVar` (SSR không tự đăng ký). Selector được phạm vi hoá dạng hậu duệ `.kd-light .ant-*`, nên đổi class trên `<html>` là đổi theme.
- Trang dùng **markup HTML của component antd** (class `ant-*`) như mẫu trong `kit.html`; hành vi do `assets/app.js` đảm nhiệm.

## Mã tự viết thay vì thư viện

- **Tô ký tự khác ở màn chấm** (`assets/pages/console.js`, `diffHtml`): Levenshtein + dò ngược, khoảng 30 dòng. Đã xét `diff` (jsdiff) và `diff-match-patch`. Cả hai làm được, nhưng mockup chạy `file://` không bước build, nên vendor một thư viện chỉ để so hai chuỗi ngắn là thừa. Mã này chỉ để hiển thị, không chấm điểm. App thật chọn thư viện theo `docs/tech-stack.md`.

## Font

Be Vietnam Pro qua Google Fonts — được phép ở demo tĩnh. App thật self-host woff2 (`AGENTS.md` §6).
