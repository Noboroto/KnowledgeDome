# Nền tảng kỹ thuật

Tài liệu này là **nguồn duy nhất về stack** của KnowledgeDome. `AGENTS.md`, plan và ghi chú khác chỉ trỏ về đây, **không** ghi lại tên thư viện.

Nó **không** đặt ra requirement nghiệp vụ. Mọi ràng buộc mà stack phải thoả đến từ `PRD.md` (NFR, `PRD-REQ-*`), `game-rules.md` và `decisions.md`; lý do của một lựa chọn đã chốt nằm ở `decisions.md` §O.

**Ba trạng thái, đọc kỹ trước khi dùng:**

| Nhãn | Nghĩa |
|---|---|
| **ĐÃ CHỐT** | Chủ dự án đã quyết; có mục `QĐ-*`. Đổi phải qua chủ dự án |
| **ĐỀ XUẤT** | Phương án hiện hành, có bằng chứng, **chưa chốt**. Phase nền tảng **không** được bắt đầu khi còn mục này |
| **NEEDS CLARIFICATION** | Thiếu thông tin để quyết |

Bằng chứng ghi kèm ngày kiểm (08/12/2026). Thư viện đổi nhanh — kiểm lại trước khi chốt.

---

## 1. Ràng buộc stack phải thoả

| Ràng buộc | Nguồn |
|---|---|
| Thứ tự tín hiệu theo **đồng hồ đơn điệu của server**, độ phân giải **mili-giây**; biên đóng | `NFR-01`, `NFR-02` |
| Timer, điểm, chuông chỉ tính ở server; điểm là hàm của event log append-only | `AGENTS.md` §4, `NFR-12`, `INV-001` |
| Kênh public **không có đường ghi** | `QĐ-088` |
| Đáp án không rời server trước mốc câu khép, trừ phiên có `PERM-045` | `GR-037`, `QĐ-080` |
| Hai hồ sơ cho **cùng một sản phẩm**: container và portable Windows chạy LAN **offline** | `PRD-REQ-085`, `QĐ-089` |
| Định cỡ: 6 trận song song ở container, 1 trận ở portable | `NFR-11`, `QĐ-148` |
| Cài đặt lần đầu bằng dòng lệnh, không wizard trình duyệt | `QĐ-087` |
| Mọi asset self-host, chạy được khi không có Internet | `PRD-REQ-098` |

---

## 2. ĐÃ CHỐT

### 2.1 Thư viện giao diện theo họ màn — `QĐ-165`

| Họ | Màn | Thư viện |
|---|---|---|
| Quản trị | Kho đề, bộ đề, builder, tài khoản, nhật ký, kết quả, dashboard | **Ant Design v6** |
| Vận hành trận | Bàn điều khiển admin, MC | **Ant Design v6** |
| Thi đấu | Thí sinh | **Ant Design v6 có điều kiện** — chỉ ô nhập, dialog, thông báo, nhãn trạng thái; tắt chuyển động *(`token.motion: false`)* và hiệu ứng gợn sóng *(`wave.disabled`)*; bật `zeroRuntime`. Chuông, đồng hồ, khung câu hỏi tự dựng |
| Trình chiếu | Khán giả, overlay | **Không** thư viện component; CSS trên tokens; chuyển động bằng **Motion for React** |

Đo bằng esbuild, JavaScript nén gzip: React thuần 69 KB · màn thí sinh kèm Ant Design 194 KB · bàn điều khiển 350 KB. `zeroRuntime` **không** giảm byte JavaScript; tác dụng của nó là không sinh style lúc chạy.

**Tiêu chí nghiệm thu bắt buộc** của màn thí sinh: độ trễ từ cú bấm tới khung hình phản hồi. Ngưỡng — xem §4.

### 2.2 Hồ sơ portable phục vụ HTTP; máy thí sinh coi máy chủ là nguồn an toàn — `QĐ-166`

- Máy thí sinh mở Chrome với cờ `--unsafely-treat-insecure-origin-as-secure=<địa chỉ máy chủ>` hoặc chính sách doanh nghiệp [`OverrideSecurityRestrictionsOnInsecureOrigin`](https://chromeenterprise.google/policies/#OverrideSecurityRestrictionsOnInsecureOrigin).
- Lý do kỹ thuật: Service Worker, `crypto.subtle`, Keyboard Lock và Wake Lock chỉ có ở nguồn an toàn ([MDN — tính năng giới hạn cho secure context](https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts/features_restricted_to_secure_contexts)).
- Màn thí sinh vào trận theo thứ tự **khoá bàn phím → toàn màn hình → giữ màn sáng**, trong chính cú bấm vào trận. Khi có khoá bàn phím, `Esc` đi vào trang; giữ `Esc` khoảng 2 giây mới thoát toàn màn hình ([Chrome — Keyboard Lock](https://developer.chrome.com/docs/capabilities/web-apis/keyboard-lock)). Trên Chromium dùng `navigator.keyboard.lock()`; Firefox 151+ và Safari 26.4+ dùng tuỳ chọn `requestFullscreen({ keyboardLock: 'browser' })`.
- Bị thoát toàn màn hình thì màn thí sinh hiện lời mời vào lại; trình duyệt đòi một cú bấm của người dùng. Gọi `requestFullscreen()` lần hai trên phần tử **đang** toàn màn hình **không** phải lệnh rỗng — nó vẫn đòi và tiêu cú bấm đó, nên phải kiểm `document.fullscreenElement` trước khi gọi.

### 2.3 Hồ sơ máy chủ chạy bằng Docker Compose — `QĐ-167`

Hồ sơ máy chủ là **một file Docker Compose** dựng toàn bộ dịch vụ của bản cài. Thành phần tối thiểu theo phương án ở §3: ứng dụng *(một container, một tiến trình)* và CSDL; volume có tên cho dữ liệu CSDL và thư mục media. Reverse proxy, lưu trữ đối tượng và mọi dịch vụ thêm chỉ vào Compose khi mục tương ứng ở §3 được chốt. Hồ sơ portable **không** dùng Docker.

### 2.4 Chuông phát tại cú nhấn xuống — `QĐ-164`

Hiện thực bằng sự kiện `pointerdown`, lọc `pointerType === 'mouse'` và nút chính (`button === 0`). Không gắn sự kiện bàn phím nào.

---

## 3. ĐỀ XUẤT — chưa chốt

### 3.1 Server, realtime, hàng đợi

| Mảng | Đề xuất | Dự phòng | Bằng chứng chính |
|---|---|---|---|
| Server | **NestJS 12**, Express adapter, Node 26 LTS, **một tiến trình** cho cả hai hồ sơ | NestJS + Fastify adapter khi đo tải thấy tầng HTTP nghẽn; Fastify 5 thuần | [NestJS v12.0.0](https://github.com/nestjs/nest/releases/tag/v12.0.0) |
| Kênh có xác thực | **Socket.IO 4.8** | `ws` | [Socket.IO delivery guarantees](https://socket.io/docs/v4/delivery-guarantees) |
| Kênh public | **SSE**, `EventSource` gốc, `Last-Event-ID` | — | Một chiều đúng tính chất `QĐ-088` |
| Hàng đợi tín hiệu | **Trong tiến trình**: mỗi trận đúng **một** bộ xử lý tuần tự, là nơi duy nhất ghi event của trận; Postgres lưu bền | Redis Streams / Valkey khi cần nhiều tiến trình | Xem cạm bẫy dưới bảng |
| Khôi phục kết nối | Ảnh chụp trạng thái server **đã lọc theo vai** + số thứ tự event cuối | — | [Socket.IO connection state recovery](https://socket.io/docs/v4/connection-state-recovery) tự nói không phải lúc nào cũng thành công |
| Việc nặng CPU *(xuất gói, sinh biên bản)* | **Worker thread** qua `piscina` | — | Chặn event loop làm tín hiệu sát hạn chót bị đóng dấu quá hạn |
| Redis | **Không dùng ở v1** | Valkey *(BSD-3)* | Redis 8 mang RSALv2/SSPLv1/AGPLv3 ([redis.io/legal/licenses](https://redis.io/legal/licenses/)); không có bản Windows chính thức |

**Cạm bẫy đã xác định — gánh `NFR-01`.** Guard và pipe của NestJS chạy **bất đồng bộ trước** handler ([NestJS — WebSocket guards](https://docs.nestjs.com/websockets/guards)). Đóng dấu thời gian trong handler thì một tín hiệu tới sau có thể nhận dấu sớm hơn tín hiệu tới trước. Dấu thời gian MUST đóng tại middleware `socket.use` đầu tiên — chạy đồng bộ khi gói tới — bằng `process.hrtime.bigint()` kèm số thứ tự nhận, **trước** mọi `await`. Hết giờ lấy mốc là **hạn chót**, không phải lúc callback hẹn giờ thực sự chạy.

### 3.2 Dữ liệu, xác thực, media, đóng gói

| Mảng | Đề xuất | Dự phòng | Bằng chứng chính |
|---|---|---|---|
| CSDL | **PostgreSQL 18 cho cả hai hồ sơ**; portable chạy Postgres như **tiến trình con** do app khởi động và dừng — không đăng ký dịch vụ Windows (§4 #4) | — | Tìm kiếm tiếng Việt bằng `unaccent` + `pg_trgm` đã thử chạy đúng; SQLite FTS5 không đổi *"đ"* thành *"d"* nên tìm *"da nang"* không ra *"Đà Nẵng"* |
| Truy vấn | **Drizzle** | Kysely; Prisma 7 | Prisma 7 còn lỗi tự sinh lệnh xoá index tạo tay và chưa hỗ trợ cột sinh; Prisma 8 mới ở RC |
| Xác thực | **Better Auth**, cấu hình hẹp, **tắt** cookie cache | Tự viết theo mẫu Lucia | [Advisory](https://github.com/better-auth/better-auth/security/advisories) 11/2026 về phiên đã thu hồi còn hiệu lực khi bật cookie cache |
| Phân quyền | **CASL**, bọc trong một hàm `can()` | Casbin | Cửa kiểm hỏi permission (`QĐ-094`) |
| Lưu media | Code đi qua [`flydrive`](https://github.com/flydrive-js/core) *(MIT, 2.2.0)*; backend mặc định là **thư mục cục bộ** (driver `fs`) ở **cả hai** hồ sơ | **SeaweedFS** *(Apache-2.0, 4.57 — 12/2026)* — thêm làm một service trong Compose, nối qua driver `s3` — chỉ khi cần nhân bản, nhiều máy hoặc dung lượng vượt một ổ; đổi bằng cấu hình, không sửa code | Repo [MinIO](https://github.com/minio/minio) đã archive. Cùng backend ở hai hồ sơ giữ hành vi giống nhau (`specs/012`); portable không thêm dịch vụ; media thí sinh mã hoá nên app vẫn đứng giữa đường phát |
| Job nền | **Không** framework queue ở v1 | `pg-boss` khi có job hẹn giờ | — |
| Đóng gói portable | Zip gồm `node.exe` chính thức đã ký, [Postgres bản EDB](https://www.enterprisedb.com/download-postgresql-binaries), CLI quản trị; không kèm trình bọc dịch vụ Windows (§4 #4) | Node SEA khi có chứng thư ký mã | `postgres.exe` từ chối chạy dưới tài khoản admin — khởi qua `pg_ctl` |
| Mã hoá gói contest | `age-encryption` + danh sách SHA-256 mọi file trong phần mã hoá | libsodium | — |
| Excel | **SheetJS CE** | `read-excel-file` + `write-excel-file` | [ExcelJS](https://github.com/exceljs/exceljs) không có commit từ 01/2024 |

### 3.3 Frontend

| Mảng | Đề xuất | Bằng chứng chính |
|---|---|---|
| Build | **React 19 + Vite 8**, SPA, **ba entry**: quản trị *(gồm bàn điều khiển, MC)* · thí sinh · trình chiếu *(khán giả, overlay — không Ant Design)* | Không cần lớp server-render cho bản LAN offline |
| Routing | **TanStack Router**, chỉ ở entry quản trị | Search params có kiểu theo Zod; chặn rời trang khi form chưa lưu |
| State trận | **Zustand** nhận ảnh chụp theo vai + cập nhật đánh số; thiếu số thì xin ảnh chụp mới. Điểm, phán quyết, chuông **không** hiện trước khi server xác nhận | Server-authoritative |
| Dữ liệu thường | **TanStack Query**; sự kiện socket báo cache nào cần làm mới | — |
| Form, bảng | Form và Table của Ant Design, dùng chung schema Zod; trim bằng `z.string().trim()` ở schema dùng chung | — |
| Đề có định dạng *(`QĐ-168`)* | **`@ant-design/x-markdown` 2.x** *(engine `marked`)* + chỉ số dưới/trên + **KaTeX 0.19** *(kèm `mhchem`, `trust: false`)*, lọc qua **DOMPurify 3.5**; renderer thoát chữ cho HTML thô, liên kết, ảnh, tiêu đề. Bộ dựng chạy cả ở server để đánh chỉ mục chữ thuần. **Kiểm lại khi nghiên cứu**: x-markdown kéo theo React *(họ Trình chiếu và Thi đấu không dùng Ant Design)*, nên có thể chỉ giữ `marked` + KaTeX + DOMPurify ở hai họ đó | Cùng module Markdown đã chạy ở JudgeHub *(cùng chủ dự án)* — dùng lại thay vì viết mới; x-markdown thuộc hệ antd mà họ Quản trị đã dùng. KaTeX dựng đồng bộ, không cần mạng, hợp bản LAN offline. Đã xét markdown-it *(tắt luật tốt nhưng lệch engine với JudgeHub)* và TipTap *(soạn WYSIWYG: chuyển ngược ra Markdown kém ổn định với chỉ số và công thức)* |
| Media mã hoá | Tải bản mã hoá trước, giải mã trong worker bằng `@noble/ciphers` khi có key, phát từ blob URL | Chạy được cả khi không có nguồn an toàn |
| Âm thanh | **Web Audio API** trực tiếp | Howler không hẹn giờ phát được và ngừng ra bản từ 09/2023 |
| Overlay | Mức tối thiểu **Chromium 127** | OBS 31/32 nhúng Chromium 127; OBS 33.0 *(10/2026)* lên 150 ([OBS 33.0](https://obsproject.com/blog/obs-studio-33-0-release-notes)) |
| Kiểm thử | Vitest + Testing Library; Playwright cho E2E nhiều vai; đo độ trễ bằng Event Timing API | — |

**Cạm bẫy kích thước.** `import { z } from 'zod'` kéo 94,6 KB; `import * as z from 'zod'` chỉ 25,9 KB. Cần một luật lint ép dạng sau.

---

## 4. Câu hỏi đã trả lời

Sáu câu từng ở trạng thái **NEEDS CLARIFICATION**. Chủ dự án xác nhận câu trả lời ngày 09/12/2026; #1, #3, #4, #5 chốt theo uỷ quyền, không có mục `QĐ-*` riêng.

| # | Câu hỏi | Trả lời | Nguồn |
|---|---|---|---|
| 1 | Ngưỡng độ trễ của màn thí sinh *(`NFR-05` không có ngưỡng mili-giây; §2.1 cần nó làm tiêu chí nghiệm thu)* | **p95 ≤ 50 ms** từ cú bấm tới khung hình; **≤ 33 ms** từ sự kiện server tới khung hình. Đo trên Chrome bản ổn định mới nhất, laptop tầm trung, giảm tốc CPU **×4** | Chốt theo uỷ quyền |
| 2 | Nguồn nhập *"Google Sheet"* | Nhập thẳng bằng **link**, chỉ ở hồ sơ có Internet; tiêu chí nghiệm thu chống SSRF | `QĐ-171` |
| 3 | Thư viện xác thực bắt buộc cột email kể cả khi đăng nhập bằng username | Chấp nhận **email tổng hợp** `<username>@users.invalid` — không hiện ra giao diện, không gửi thư. Đăng nhập vẫn bằng username + password | Chốt theo uỷ quyền |
| 4 | Máy portable có quyền admin để đăng ký dịch vụ Windows và mở tường lửa không? Có ngân sách chứng thư ký mã không? | **Không giả định quyền admin**: portable chạy như **ứng dụng người dùng**, không đăng ký dịch vụ. Windows hỏi mở tường lửa thì người vận hành bấm cho phép. v1 **không ký mã**; tài liệu hướng dẫn vượt SmartScreen | Chốt theo uỷ quyền |
| 5 | Hồ sơ container có đặt sau reverse proxy TLS không? | **Khuyến nghị** đặt hồ sơ container sau reverse proxy TLS khi có tên miền | Chốt theo uỷ quyền |
| 6 | Trạng thái trận nằm trong RAM của một tiến trình — khởi động lại giữa trận thì dựng lại hay chấp nhận mất trận? | **Dựng lại trận từ nhật ký sự kiện**. Phần mất khi server sập chỉ là các event **chưa ghi bền** (`QĐ-070`) | `QĐ-177` |
