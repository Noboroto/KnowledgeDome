# KnowledgeDome — Hệ thống thi đấu Olympia

Nền tảng web tổ chức thi đấu gameshow kiến thức tuỳ biến, mô hình *Đường lên đỉnh Olympia*, chạy luật mùa **O26** làm preset mặc định.

**Toàn bộ tài liệu, spec, plan, task và ghi chú trong repo viết bằng tiếng Việt.**

---

## 1. Nguồn sự thật

**`docs/` là nguồn sự thật DUY NHẤT.** Bản đồ tài liệu: `docs/README.md`. Sổ quyết định: `docs/decisions.md` (`QĐ-001` → `QĐ-188`) — đây là nơi duy nhất ghi *vì sao*. Stack: `docs/tech-stack.md`.

### Thứ bậc nguồn

| # | Đường dẫn | Vai trò |
|---|---|---|
| 1 | `docs/source/` | Tài liệu gốc về nghiệp vụ và sản phẩm. **Không sửa** trừ khi được yêu cầu rõ ràng |
| 2 | `docs/PRD.md` | Requirement cấp sản phẩm và định nghĩa epic. Phải truy nguyên về `docs/source/` |
| 3 | `specs/<feature>/spec.md` | Requirement và user story chuẩn tắc của feature *(Spec Kit)*. **Thắng** mọi mô tả không chính thức trong chat hay trong plan |
| 4 | `plans/<feature ID>/yyyyMMdd-HHmmss <feature/topic>/plan.md` | Kế hoạch kỹ thuật chuẩn tắc của feature đó *(ClaudeKit)* |
| 5 | `specs/<feature>/tasks.md` | Danh sách task thực thi chuẩn tắc *(ClaudeKit)* |
| 6 | `plans/yyyyMMdd-HHmmss <feature/topic>/plan.md` | Kế hoạch kỹ thuật cho việc nhỏ **nằm ngoài** spec *(ClaudeKit)* |

Tầng dưới phải truy nguyên được về tầng trên.

### Quy ước đặt tên tài liệu

**Mọi tài liệu trong repo mang prefix timestamp `yyyyMMdd-HHmmss <topic>`** *(24 giờ, giờ UTC+7 lúc tạo)* — plan, research, review, journal, ghi chú, báo cáo. Prefix đặt ở **thư mục** khi tài liệu có nhiều file, đặt ở **tên file** khi chỉ một file.

**Ngoại lệ duy nhất: `docs/` và `specs/`** — hai thư mục này giữ tên ổn định, không timestamp, vì chúng là nguồn sự thật và bị tham chiếu chéo bằng đường dẫn cố định.

### Quy tắc đặc tả

- **Không bao giờ tự bịa requirement nghiệp vụ.**
- Thiếu thông tin ⇒ đánh dấu `NEEDS CLARIFICATION`. Mâu thuẫn ⇒ đánh dấu `CONFLICT`. Không tự hoà giải.
- Mọi requirement phải trỏ được về nguồn của nó.
- **Phân vai công cụ**: **Spec Kit chỉ sở hữu ĐẶC TẢ** — `specs/<feature>/spec.md`. **ClaudeKit sở hữu mọi thứ từ đó trở xuống** — `plan.md`, `tasks.md`, scout, research, implement, review, test.
- Plan của mọi feature đều do ClaudeKit tạo, đặt trong `plans/` theo quy ước đặt tên bên dưới, và phải truy nguyên về `specs/<feature>/spec.md`. `tasks.md` vẫn đặt trong `specs/<feature>/` để đứng cạnh spec, nhưng do ClaudeKit sinh ra từ plan.
- **`plans/` không bao giờ là nguồn.** Plan là tầng dưới của `spec.md`; một requirement nghiệp vụ **không được phép ra đời ở đó**.
- **Không mở rộng phạm vi feature trong lúc implement.**

> Chi tiết cưỡng chế — 6 cổng chất lượng, định dạng marker, quy tắc sửa đổi — ở `.specify/memory/constitution.md` **bản 1.4.1**.
>
> **Không còn đường nào đưa nội dung ngoài `docs/` vào spec.** `docs/reviews/**`, `public/`, lịch sử git và ghi chú trong chat đều **không** thoả cổng truy nguyên.

---

## 2. Phạm vi phiên bản

| Phiên bản | Nội dung |
|---|---|
| **v1 — Solo contest** | Contest chính thức, thí sinh **cá nhân**, đủ loại vòng và biến thể, kho đề, màn viewer / overlay / MC / admin, hai hồ sơ triển khai *(compose và portable Windows)* |
| **v1.5 — Practice + luật đa ghế** | `matchPurpose: practice` *(`QĐ-169`)*, share-link bộ đề ra ngoài bản cài *(bộ đề công khai **trong** bản cài có ở v1 — `QĐ-183`)*, giao diện luyện tập solo, vai trainer, retention riêng theo `matchPurpose` *(giá trị mặc định ở `QĐ-091`)* · **luật cho 1-12 thí sinh** — chỉ ship luật và sửa controller, **không** migrate schema |
| **v2 — Teams** | Thi đội: bấm chuông cá nhân, điểm về đội |

**Luật v1 đặc tả cho TỐI ĐA 4 THÍ SINH** (`QĐ-007`, `QĐ-105`). Luật gốc O26 viết cho đúng 4 người; **không phát minh luật cho số ghế lớn hơn**.

Trận **dưới 4 thí sinh vẫn chạy được ở v1**: ghế thiếu người thành **ghế bỏ thi** — vô hiệu hoá từ đầu trận, điểm luôn 0, **không xếp hạng** *(cột hạng "—", đứng cuối, không đồng hạng với người thi — `QĐ-173`)* và không tham gia phép phân định hoà — và trận áp **nguyên luật 4 ghế** (`QĐ-105`). Trận **trên 4 ghế** bị **chặn cứng ở cú bấm bắt đầu trận**, vì thang điểm Tăng tốc chỉ định nghĩa cho 4 đơn vị điểm.

Nhưng **lưu trữ dữ liệu và giao diện vẫn làm cho 1-12 người ngay từ v1** — schema, seat model, `scoringUnit`, RuleConfig dạng mảng và toàn bộ UI. Chỉ **thang điểm** cho hơn 4 ghế là chưa có.

**Schema chuẩn bị ĐẦY ĐỦ ngay từ v1** — `Team`, `seat.teamId`, `scoringUnit`, `matchPurpose`, `visibility`/`everPublic`, ACL, retention. Không để dành schema cho phiên bản sau; v1 chỉ chưa bật engine-path tương ứng.

---

## 3. Luật chơi

### Nguồn luật

Source of truth về luật O26 là **Fandom wiki** ([Luật chơi/Olympia 26](https://duong-len-dinh-olympia.fandom.com/vi/wiki/Lu%E1%BA%ADt_ch%C6%A1i/Olympia_26)); bản lưu bất biến ở `docs/source/fandom-olympia-26-luat-choi.md`. Bảng đối chiếu giá trị và biến thể bị loại: `docs/traceability.md`.

Mọi giá trị vẫn là **RuleConfig tuỳ biến được**; contest builder có nút *"Áp dụng luật 2026"* áp preset `O26_DEFAULT@1`.

### Điểm độc lập thời gian

`timeSeconds` là metadata **của từng câu hỏi** — cùng mức 20 điểm có thể câu 15 giây và câu 40 giây. Hệ thống chọn câu theo **mức điểm**, thời gian lấy theo câu; preset chỉ đặt mặc định.

### Kho đề

- **Người tạo contest phải chọn danh sách câu trước khi bắt đầu trận** — tìm kiếm toàn văn, lọc, sắp xếp trên kho đề. Hệ thống **không** tự lấy đề: rút đề chỉ **ngẫu nhiên trong danh sách đã gán**. Pre-flight chặn bắt đầu khi thiếu.
- **Xuất/nhập contest trọn gói**: ZIP gồm Excel câu hỏi *(mặc định; nhận cả CSV và Google Sheet)*, JSON metadata media, và media theo thư mục con từng vòng. Dùng cho luồng soạn trên bản có Internet rồi nhập vào bản portable.

### Mô hình ADVISORY — người vận hành phán quyết

Nguyên tắc nền: **máy độc quyền SỰ KIỆN, người độc quyền PHÁN QUYẾT** (`QĐ-001`). Ba tầng, áp cho mọi câu hỏi dạng *"ai làm X"*:

| Tầng | Vai trò | Phương tiện |
|---|---|---|
| **MC** | Thẩm quyền phán quyết **trên sân khấu** | **Nói** |
| **Admin** | **Cảm biến và cơ cấu chấp hành DUY NHẤT** của hệ thống | **Bấm** |
| **Server** | Sự kiện và thời gian — server time, thứ tự chuông, đồng hồ | Không ai sửa được |

**Màn `/mc` là read-only, trừ đúng MỘT ngoại lệ**: MC duyệt cú **giành quyền điều khiển** khi phiên admin đang giữ mất kết nối (`QĐ-093`) — chỗ duy nhất mà tầng *"bấm"* trống nên không còn ai thi hành lời của MC. Ngoài đó **không tạo bề mặt quyền ghi nào cho MC**; đặc biệt MC **không** duyệt tín hiệu của thí sinh — hàng đợi VCNV vẫn thuộc admin.

Hệ quả:

- **Máy không tự chấm Đúng/Sai.** Với câu gõ, máy chỉ **tô ký tự khác** giữa bài làm và đáp án; admin tự đánh giá chính tả và ý nghĩa tương đồng. **Không viết đường code nào tự cộng trừ điểm từ kết quả so khớp.**
- **Admin chọn vòng nào bắt đầu và lượt của ai.** Hệ thống chỉ **khuyến nghị** theo luật và cấu hình contest — vị trí thí sinh và thứ tự lượt riêng Khởi động đều là **đầu vào của khuyến nghị**, không phải ràng buộc. Lệch luật ⇒ **dialog cảnh báo**, admin bấm Yes là thực hiện. **Không chặn cứng.**
- **Admin toàn quyền mở và đóng đáp án, ô chữ.**
- **Mọi mốc thời gian mà luật gốc mô tả bằng hành vi của MC đều ánh xạ thành một cú bấm của admin** — máy không quan sát được sân khấu. *"MC đọc xong câu hỏi"* ⇒ admin bấm start timer; *"hiệu lệnh của người dẫn chương trình"* ⇒ admin bấm.
- **Mốc do admin bấm là tuyệt đối**: không cửa sổ ân hạn, không trừ bù độ trễ tay người. Van thoát không phải grace mà là **lịch sử đầy đủ** để admin xem lại và gỡ lệnh cấm.
- **Bỏ vòng và chạy lại vòng** được phép, miễn còn câu. **Điểm là hàm của event log; hoàn nguyên là REVERT** — thêm event đảo ngược như `git revert`, không phải `reset --hard`. Lịch sử linear, append-only, **không xoá**; vòng bị bỏ hiện trong biên bản kèm nhãn *"đã bỏ"*. Câu đã dùng **không** trả lại kho.
- **Vòng tính điểm theo thứ hạng (Tăng tốc): một câu là MỘT event điểm cho toàn bộ bảng**, không phải mỗi người một event — hoàn nguyên là đảo cả bảng của câu đó.

### Hai mode trả lời

Cấu hình ở **cấp contest**, một giá trị chung cho mọi vòng.

- **Mode sân khấu** *(mặc định, và là mode mà luật được đặc tả theo)*: thí sinh **đọc** đáp án; máy chỉ dùng để giành quyền trả lời.
- **Mode nhập liệu**: thí sinh **gõ** đáp án.

Áp cho **Khởi động, Về đích, Câu hỏi phụ**. **VCNV và Tăng tốc luôn gõ máy** bất kể mode — ở VCNV, mode chỉ đổi cách **chọn hàng ngang**, và thí sinh vẫn dùng máy để bấm *"Mở chướng ngại vật"*.

**Chọn hàng ngang có đúng MỘT đường vào cho mỗi mode**: sân khấu ⇒ **chỉ admin** click, máy thí sinh không render nút chọn; nhập liệu ⇒ **chỉ thí sinh** click, **admin không chọn thay**. Cả hai đường đều qua hàng đợi và admin xác nhận Yes/No.

**Điểm được phép ÂM**, không có sàn.

### Hàng đợi tín hiệu

- **Mọi tín hiệu của thí sinh vào hàng đợi theo thứ tự tới** (server timestamp). **Không có cơ chế drop** — mọi tín hiệu đã tới server đều có outcome: thực thi, bị từ chối, hoặc **trơ**.
- **Hàng đợi đang hoạt động** đặt lại theo **đích** của tín hiệu; **lịch sử tín hiệu không bao giờ xoá**, để admin xem lại và gỡ lệnh cấm.
- **Chỉ CHẶN ở VCNV** — chọn hàng ngang và *"Mở chướng ngại vật"*: admin duyệt lần lượt, xác nhận mới có hiệu lực. Từ chối ⇒ tín hiệu kế lên, **thí sinh không mất lượt**. Đây là chỗ sửa lỗi bấm nhầm của thí sinh — admin bấm No, không phải bắt thí sinh xác nhận.
- **Khởi động lượt chung, cướp quyền Về đích, Câu hỏi phụ — không chặn**: có chuông là tính ngay theo server timestamp. Hàng đợi vẫn ghi thứ tự làm lưới an toàn.
- **Tiêu chí phân biệt**: tín hiệu *một chiều, hậu quả nặng, không bị ép thời gian* ⇒ chặn. Tín hiệu *đua tốc độ, cửa sổ chặt* ⇒ không chặn, server phân xử ngay.
- Khi người đang giữ quyền bị chấm **Huỷ kết quả**, admin **kích hoạt tay** được một tín hiệu khác còn hiệu lực trong hàng đợi (`QĐ-104`).

---

## 4. Kiến trúc và bảo mật

### Stack

**Stack nằm ở `docs/tech-stack.md`** — nguồn duy nhất, ghi rõ mảng nào **ĐÃ CHỐT** *(có `QĐ-*`)*, mảng nào **ĐỀ XUẤT**, mảng nào **NEEDS CLARIFICATION**. File này **không** ghi tên thư viện; đừng chép stack vào đây hay vào plan. Phase nền tảng không bắt đầu khi `tech-stack.md` còn mục **ĐỀ XUẤT** chưa chốt.

### Kênh và mô hình truy cập

| Kênh | Ai dùng | Cơ chế |
|---|---|---|
| **Có xác thực** | Admin, thí sinh, MC, setter | Kênh realtime **hai chiều**. Đăng nhập bằng username + password, kiểm permission |
| **Public** | Màn khán giả, overlay OBS | **SSE + REST một chiều**, vào bằng **mã phòng 6 số** — không tài khoản, không chờ duyệt. Có rate-limit và nút *"khoá cổng"* của admin |

Kênh public **không có đường ghi**, nên read-only ở đó là tính chất **cấu trúc**, không phải một luật server phải cưỡng chế (`QĐ-088`).

### Zero-trust

**Không bao giờ tin client.** Mọi request và socket event đều verify auth + permission (CASL) ở server, bất kể client là ai, đã join room gì, hay giao diện có ẩn nút hay không. Mọi input validate lại ở server — validate ở frontend chỉ là UX.

### Phạm vi hiển thị đáp án

Đây là hàng rào chống rò đề; sai ở đây là hỏng sản phẩm.

- **Trước mốc CÂU KHÉP**, đáp án chỉ rời server tới phiên giữ permission `PERM-045` `match.readAnswer` *(có xác thực, có audit)* — ở bốn vai dựng sẵn là **Quản trị** và **MC**. Thí sinh, khán giả và overlay **không** nhận.
- **Cửa kiểm hỏi PERMISSION, không hỏi tên vai** (`QĐ-094`).
- **Từ mốc câu khép**, server đẩy đáp án tới thí sinh, khán giả và overlay nếu cờ `revealAnswerAfterJudge` bật — cờ **cấp TRẬN**, mặc định **bật**, đổi được từng trận (`QĐ-062`, `QĐ-080`). v1 chỉ có trận chính thức; trận luyện tập thuộc v1.5 (`QĐ-169`).
- **Câu khép ≠ "đã chấm".** Ở Về đích, cú bấm chấm Sai **mở** cửa sổ cướp quyền 5 giây; câu chỉ khép sau khi cửa sổ đóng **và** người cướp đã được chấm. Công bố sớm là xoá sổ cơ chế cướp quyền.
- Ba ca biên: câu **bị bỏ qua** vẫn công bố · phán quyết **Huỷ kết quả** không tự công bố · đáp án **Chướng ngại vật** theo `GR-012`, nằm ngoài cơ chế này.
- **CẤM đẩy đáp án xuống client trước mốc rồi ẩn bằng một cờ hiển thị.** Đây đúng là lỗi của hệ thống tiền lệ Athena.

### Server-authoritative

Timer, điểm và chuông **chỉ tính ở server**; client chỉ render. **Server time là source of truth duy nhất và là quyết định cuối cùng** cho timeout, thứ tự chuông và thứ hạng tốc độ.

### Nhật ký thao tác

**Nhật ký thao tác mọi thao tác, mọi vai** (`TERM-063`): đăng nhập / đăng xuất / đăng nhập hỏng, CRUD kho đề và bộ đề, quản lý contest, mọi event trong trận, khán giả **bị đuổi**, xuất/nhập, và **xem đáp án**. Bảng chung, append-only, gồm actor · action · target · timestamp · IP.

Bốn ranh giới, đừng đọc sai:

- **Event trong trận vào bằng THAM CHIẾU, không nhân bản** (`QĐ-132`). `MatchEvent` là bảng riêng và là **nguồn để tính điểm**; nhật ký thao tác trỏ tới nó, **không** chép nội dung sang. Nội dung một event có **đúng một** nguồn sự thật.
- **Khán giả VÀO phòng không ghi** (`QĐ-134`). Kênh public cố ý không có định danh người, nên mọi lối giữ dòng đó đều phải bịa một chủ ngữ. Cú **đuổi** thì ghi — đó là phán quyết của admin, có người bấm; đối tượng của dòng là **mã phiên ẩn danh** của kết nối, không phải một người (`QĐ-170`).
- **Mỗi YÊU CẦU xem đáp án để lại một dòng mang KẾT QUẢ** *(đã trả · bị từ chối)*, gồm cả lần bị từ chối (`QĐ-133`). Chuỗi yêu cầu bị từ chối liên tiếp là dấu hiệu **dò đề**; không ghi thì nó vô hình.
- **Bảng này có hạn lưu trữ RIÊNG** (`QĐ-131`), không theo `matchPurpose`. *"Append-only"* là ràng buộc lên **bề mặt sản phẩm** — không đường sửa, không đường xoá cho bất kỳ vai nào; bước dọn theo hạn riêng là đường **duy nhất** một dòng rời hệ thống.

Đọc bằng **hai cửa tách bạch** (`QĐ-135`): `PERM-015` `audit.read` cấp **bản cài**, và `PERM-062` cấp **`CONTEST`**.

---

## 5. UX — bắt buộc

Áp cho **mọi** giao diện trong repo: app React lẫn demo tĩnh `public/`.

### Trạng thái và phản hồi

- **Hiển thị trạng thái hệ thống**: mọi thao tác async — submit, save, validate, load — phải có spinner, progress indicator hoặc skeleton. Không để giao diện im lặng khi đang xử lý.
- **Phản hồi tức thì**: toast thành công hoặc thất bại sau mỗi action, không có độ trễ cảm nhận được. Luồng async theo mẫu `loading → success/error` — app dùng component thông báo chung của thư viện giao diện, demo tĩnh dùng toast component chung.

### Không chặn gửi lại

Nút action chỉ hiện trạng thái loading, **không disable**. Người dùng gửi lại được; server nhận **bản cuối cùng** trước timeout. Dedup và idempotency là việc của **server** (event log), không phải của giao diện.

> **Ngoại lệ**: khoá **theo luật chơi** — chuông bị khoá khi đã trả lời sai, Ngôi sao hy vọng đã dùng, chưa tới lượt — vẫn disable bình thường. Đó là trạng thái game, không phải chống double-submit.

### Chuông

**Nút chuông chỉ nhận cú nhấn chuột** và phát tín hiệu tại **cú nhấn xuống**, không chờ cú nhả (`QĐ-164`); **không** gán phím tắt nào cho chuông, để tránh bấm nhầm khi đang gõ đáp án. Các phím tắt khác giữ nguyên: `Enter` gửi, `1`-`8` chọn hàng ngang.

**Nút *"Mở chướng ngại vật"* được xếp là CHUÔNG** ⇒ cũng chỉ nhận cú nhấn chuột.

### Dialog xác nhận

Đây là **ngoại lệ có chủ đích** của rule *không chặn gửi lại*: nó chống bấm nhầm một hành động không thu hồi được, không phải chống double-submit.

- **Phía admin**: mọi thao tác không hoàn tác được đều qua dialog xác nhận *(nút ghi đúng hành động — §Bốn họ giao diện)* — mở đáp án, mở ô chữ, xác nhận chọn hàng ngang, xác nhận nút *"Mở chướng ngại vật"* của thí sinh.
- **Phía thí sinh: tức thời, không dialog, không rút lại.** *"Thí sinh cần tốc độ, và tự chịu trách nhiệm sai lầm của mình."* Áp cho mọi thao tác đua tốc độ: chuông, *"Mở chướng ngại vật"*, gửi đáp án.
- **Ngoại lệ duy nhất phía thí sinh — chọn hàng ngang ở mode nhập liệu**: thao tác một chiều, hậu quả nặng, **không** bị ép thời gian ⇒ có dialog xác nhận trên máy thí sinh, xác nhận xong thì khoá nút chọn. Khoá là **tạm**: admin bấm No thì **mở lại**. Dialog này **không thay thế** bước admin duyệt — hai lớp khác mục đích: dialog chống bấm nhầm, admin duyệt là phán quyết.

### Vòng Tăng tốc

Nhận **mọi** lần trả lời cho tới khi hết giờ và tính **bản cuối cùng** — không khoá ô nhập hay nút gửi sau lần trả lời đầu. Xếp hạng theo server-received timestamp của bản cuối.

### Bốn họ giao diện

Mỗi họ một ngôn ngữ thị giác, chung **một bộ tokens** *(màu, chữ, khoảng cách, bo góc)*. Thư viện của từng họ: `docs/tech-stack.md` §2.1 (`QĐ-165`).

| Họ | Màn | Phong cách |
|---|---|---|
| **Quản trị** | Kho đề, bộ đề, builder, tài khoản, nhật ký, kết quả, dashboard | Mật độ vừa: sidebar trái cố định, breadcrumb, thanh lọc ngay trên bảng |
| **Vận hành trận** | Bàn điều khiển admin, màn MC | Kiểu bàn điều khiển phát sóng: vùng màn hình cố định, nền trung tính, màu chỉ để báo trạng thái và luôn kèm chữ; mặc định cho **chuột**, có **chế độ cảm ứng** phóng nút lên ≥ 44px |
| **Thi đấu** | Thí sinh | **Tốc độ trên hết**: phản hồi tức thì với cú bấm và sự kiện server, **gần như không motion** — không transition nào đứng giữa thao tác và phản hồi; chỉ chỉ báo trạng thái tĩnh *(đổi màu kèm chữ/icon)*. **Chuông, đồng hồ, khung câu hỏi tự dựng**, không đi qua component của thư viện; độ trễ bấm → vẽ là tiêu chí nghiệm thu |
| **Trình chiếu** | Khán giả, overlay | Gameshow tương phản cao, chữ lớn đọc từ xa; motion sân khấu được phép; màu đáp án luôn kèm hình hoặc chữ |

**Theme theo hệ điều hành** (`prefers-color-scheme`) ở mọi màn, có nút chuyển sáng/tối; lựa chọn của người dùng thắng hệ điều hành. Overlay giữ nền trong suốt bất kể theme.

Dialog phía admin ghi **đúng hành động** trên nút xác nhận *("Mở đáp án", không phải "Yes")*, nêu hậu quả trong thân, và **không** đặt focus mặc định vào nút xác nhận.

### Bố cục theo viewport

Thiết kế chủ đích theo kích thước màn hình. Giữ **nội dung chính của mỗi trang trong một viewport** trên khung nhìn tham chiếu của dự án — không thứ gì quan trọng phải scroll mới thấy — nhưng **không nhồi nhét**: giữ breathing room và whitespace dễ đọc. Cân bằng cả hai chiều hỏng:

- **Không ép scroll.** Phần tử quan trọng nằm dưới fold thì sửa layout: bỏ page header trùng breadcrumb, nén hàng stat-card *hero* thành metric strip mỏng, dùng form 2 cột compact thay vì card xếp dọc từng field. **Bảng dài ưu tiên pagination** với page size theo viewport *(~10-12 dòng)* để header + toolbar + rows + pager vừa một màn — đây là cách sửa chính. Table body scroll nội bộ + sticky header + pager ghim là **fallback** khi ranh giới trang bất tiện *(ví dụ ma trận cố định)*. Chỉ giữ scroll cả trang khi không còn cách hợp lý, và phải giải thích được.
- **Không phí không gian, cũng không quá đặc.** Không để mảng trống lớn hoặc thông tin giá trị thấp chiếm chỗ đẹp; cũng không nén chặt đến rối. Ưu tiên thông tin quan trọng với **vai đang xem**.
- **Dashboard** bố cục theo **Z / F reading model**, đưa thông tin liên quan nhất của từng vai lên trước: admin ⇒ điều khiển trận + hàng chờ duyệt đề `DRAFT` → `ACTIVE`; setter ⇒ câu hỏi của mình + trạng thái duyệt; thí sinh ⇒ trạng thái thi + điểm; khán giả ⇒ sân khấu + bảng điểm.
- **Khung nhìn tham chiếu là 1440×900** *(~844px dưới top-bar 56px)* — mốc để kiểm *"vừa một màn"*. Lớp phủ dựng stream cố định **1920×1080** (`PRD-REQ-073`).
- **Control cùng một hàng ngang cùng chiều cao** *(toolbar, filter bar, hàng nút action)*: một token chiều cao duy nhất, không hardcode `height`, không trộn cỡ control trong một hàng, container `align-items: center`.

### Responsive — ưu tiên

Mọi màn **responsive**, không chỉ chạy đúng ở khung tham chiếu. Thiết kế từ bố cục co giãn *(grid/flex, đơn vị tương đối, `clamp()` cho chữ sân khấu)*, không từ toạ độ cố định.

| Khoảng | Mốc | Yêu cầu |
|---|---|---|
| Điện thoại | 360-599px | **Màn khán giả** dùng tốt — khán giả mở URL phòng trên điện thoại. Màn đọc *(kết quả, nhật ký, kho đề)* đọc được, bảng chuyển sang dạng thẻ hoặc ẩn cột phụ |
| Máy tính bảng | 600-1023px | Mọi màn dùng được; sidebar thu thành drawer |
| Laptop | 1024-1439px | Mọi màn đầy đủ chức năng; **màn điều khiển trận của admin và màn thi đấu của thí sinh không mất control nào** |
| Tham chiếu và lớn hơn | ≥1440px | Mốc *"vừa một màn"*; màn lớn dùng thêm chỗ cho thông tin, không kéo giãn dòng chữ quá rộng |

- **Không cuộn ngang** ở bất kỳ khoảng nào, trừ bảng ma trận cố định có cuộn nội bộ.
- **Vùng chạm ≥ 44px** cho nút trên màn cảm ứng — đặc biệt chuông và nút gửi của thí sinh.
- Màn hiển thị sân khấu *(khán giả, MC)* **co theo khung nhìn**, không cắt chữ; lớp phủ giữ khung 1920×1080 và **scale** cả khung khi nguồn hiển thị khác cỡ.
- Màn **điều khiển trận** là desktop-first: dưới 1024px được phép xếp panel thành tab, nhưng **không ẩn** nút phán quyết, hàng đợi hay đồng hồ.

### Luồng UX

1. **Tab theo việc, không theo tính năng** — trang chi tiết ≤ 6-7 tab; không lồng tab trong tab *(view con dùng segmented control)*; tab và view con nằm trên URL; tab mặc định theo vai và trạng thái *(trận đang chạy ⇒ tab điều khiển)*.
2. **Một việc một chỗ** — mỗi cài đặt hay hành động chỉ sửa được ở **một** nơi; cùng một khái niệm gom về một danh sách.
3. **Đừng hỏi điều hệ thống đã biết** — điền sẵn từ ngữ cảnh *(route, lựa chọn trước)*; suy ra thay vì bắt nhập; preset + *"Nâng cao"* thay cho dàn công tắc *(ví dụ nút "Áp dụng luật 2026")*; không hỏi lại thông tin đã khai.
4. **Chủ động báo việc cần người** — tín hiệu chờ admin duyệt *(hàng đợi VCNV, ghế mất kết nối, giành quyền điều khiển)* hiện badge hoặc banner ở nơi người đó đang đứng; xem lý do và quyết định ngay tại dòng, không bắt rời màn.
5. **Xác nhận tương xứng hậu quả** — không hoàn tác được ⇒ dialog *(§Dialog xác nhận)*; hoàn tác được ⇒ chạy ngay. Nhãn nút nói đúng hiệu lực và phạm vi *("Bỏ vòng — hoàn nguyên điểm vòng này", không phải "Bỏ")*.
6. **Không im lặng, không mất dữ liệu** — không hiện thông điệp lỗi thô; lỗi đọc thì hiện lỗi kèm nút thử lại; trạng thái rỗng có nút bước tiếp theo; form đang sửa chặn rời trang *(cả Huỷ/Back)* khi có thay đổi chưa lưu.
7. **Tiếp cận** — nút chỉ có icon phải có nhãn cho trình đọc màn hình; **trạng thái không chỉ bằng màu** *(đúng/sai, online/offline, khoá/mở luôn kèm chữ hoặc icon)*; header dính không che focus.
8. **Thiết kế tiến hoá được** — các lần cập nhật không làm người dùng bỡ ngỡ:
   - **Khung ứng dụng ổn định**: vị trí sidebar, header, nút Back, khu toast và khu hành động chính của mỗi loại màn giữ nguyên qua các phiên bản; tính năng mới vào **chỗ đã chừa**, không xáo bố cục cũ.
   - **Thành phần co giãn sẵn cho phiên bản sau**: bảng điểm và lưới ghế dựng cho 1-12 ghế và có chỗ cho chế độ đội ngay từ v1, dù v1 chỉ chạy tới 4 ghế solo.
   - **Đổi diện mạo qua tokens**, không qua sửa từng màn.
   - **Bám quy ước của thư viện giao diện** *(`docs/tech-stack.md` §2.1)* cho component chung của màn quản trị để người dùng gặp lại đúng mẫu quen thuộc.
   - **Không đổi giao diện vận hành trận giữa mùa giải**; thay đổi lớn ở màn quản trị đi từng phần, không thay cả khung một lần.

### Điều hướng

Mọi màn có nút **Back** rõ ràng về màn trước hoặc menu. `Esc` = back *(đóng modal trước nếu đang mở)*, `H` = về hub.

> **Ngoại lệ — màn thi đấu của thí sinh**: `Esc` **chỉ xoá ô nhập**, không back. Trình duyệt dùng `Esc` để thoát fullscreen, nên gán back vào đó sẽ làm văng fullscreen giữa trận.
>
> Trang web **không tự chặn được** `Esc` thoát fullscreen. Màn thí sinh vào trận theo thứ tự **khoá bàn phím → fullscreen → giữ màn sáng** trong chính cú bấm vào trận; có khoá thì một lần `Esc` đi vào trang, giữ khoảng 2 giây mới thoát. Bị thoát thì hiện lời mời **vào lại fullscreen**. Điều kiện: máy thí sinh coi máy chủ là nguồn an toàn (`QĐ-166`, `docs/tech-stack.md` §2.2).

---

## 6. Quy ước code

- **DRY.** Không lặp logic, hằng số hay schema. Zod schema, RuleConfig, permission catalog và socket event contract đều đặt ở `packages/shared` dùng chung frontend lẫn backend; validation viết **một lần** bằng Zod, chạy cả hai đầu. Component, hook hoặc util lặp từ hai lần trở lên phải trích xuất.
- **Mọi timer và mức điểm là RuleConfig** — không hard-code luật trong code hay giao diện.
- **Trim mọi input text ở CẢ frontend lẫn backend** — đề, đáp án, bài làm — tránh khoảng trắng đầu cuối phá so khớp.
- **Chỉ tiếng Việt**, không i18n. **Múi giờ thống nhất UTC+7**: database lưu UTC, mọi hiển thị / log / PDF format theo UTC+7, không có thiết lập múi giờ theo người dùng.
- **String giao diện tách ra file constants** (`vi.ts`), không hard-code trong JSX.
- **Animation là module ĐỘC LẬP với engine và rule.** Engine chỉ emit semantic event; ánh xạ event → animation là config phía client. Sửa rule không đụng animation và ngược lại.
- **Media của thí sinh preload ở dạng MÃ HOÁ qua service worker**; key phát đúng lúc reveal theo server time, fallback reveal-only khi service worker không khả dụng. Màn khán giả và overlay preload URL thường.
- **Âm thanh**: engine emit `sound-cue { slot }`; admin tự upload file cho từng slot — slot trống là im lặng, **không** có bộ SFX mặc định. Client pre-download toàn bộ SFX khi vào phòng.
- **Giới hạn kích thước media là env config**, mỗi loại *(ảnh, video, audio)* một ngưỡng riêng. **Không hard-code con số** ở bất kỳ đâu trong code hay giao diện; thông điệp từ chối phải đọc ngưỡng từ config.
- **Font "Be Vietnam Pro"** + fallback font hệ thống hỗ trợ tiếng Việt *(stack chuẩn ở `public/assets/tokens.css`, biến `--font-sans`)*. App thật **self-host** woff2 trong bundle vì bản portable chạy LAN offline — không dùng CDN; demo tĩnh dùng Google Fonts.
- **Commit theo Conventional Commits, KHÔNG AI attribution.**

## Tận dụng package có sẵn

Luật của chủ repo (10/10/2026), áp cho mọi phiên agent và mọi repo trong whitelist Syncthing.

- Trước khi viết một tính năng, module, công cụ hay giao diện: tìm package/thư viện/template đang được bảo trì (npm, PyPI, GitHub, tài liệu qua Context7) và dùng hoặc mở rộng nó. Chỉ tự viết phần không package nào đáp ứng.
- Không viết lại toàn bộ thứ mà một package tốt đã làm được.
- Chọn theo: còn bảo trì (có bản phát hành gần đây), giấy phép phù hợp, hợp stack hiện có, mức độ phổ biến.
- Khi buộc phải tự viết: ghi lý do vào docs hoặc serena memory — đã xét package nào, vì sao loại từng cái.
- Báo cáo/plan so sánh phương án phải liệt kê cả các package chuyên dụng có sẵn, không chỉ framework chung.

---

## 7. Tool policy — MCP trước, built-in sau

Trước khi gõ lệnh, hỏi: *"có MCP tool nào làm việc này không?"* Built-in (Read/Glob/Grep) luôn nạp sẵn nên bị với tới theo phản xạ, trong khi MCP trả lời có cấu trúc, đã đánh chỉ mục, tốn ít token hơn.
Thứ tự: **MCP → built-in (Read/Glob/Grep) → Bash**.

**Bộ nhớ dự án — `serena` memory là nơi tra ĐẦU TIÊN.** Trước khi tự suy luận lại một hành vi hay kết luận *"cái này chắc là…"*, đọc `mem:core` rồi index chủ đề trong `mem:lessons/index`. Có bài học mới đã đo được thì `write_memory` đúng chủ đề và thêm một dòng vào index của chủ đề đó. Memory chỉ **tóm tắt và trỏ đường** — nó không thay `docs/`.

**Điều hướng & sửa code — `serena`** *(áp khi đã có code)*

| Việc | ĐỪNG | DÙNG |
|---|---|---|
| Tìm symbol | `Grep` theo tên | `find_symbol`, `find_declaration`, `find_implementations` |
| Tìm nơi gọi / tham chiếu | `Grep` | `find_referencing_symbols` |
| Xem API của file trước khi đọc | `Read` cả file | `get_symbols_overview` |
| Sửa thân một symbol | `Edit` kèm khối context lớn | `replace_symbol_body`, `insert_after_symbol`, `insert_before_symbol` |
| Đổi tên / thay chuỗi toàn repo | `Grep` + N lần `Edit` | `rename_symbol`, `replace_in_files` *(chạy `dry_run` trước)* |
| Xoá symbol kèm dọn tham chiếu | `Edit` tay từng chỗ | `safe_delete_symbol` |
| Lỗi type/lint của một file | chạy cả typecheck | `get_diagnostics_for_file` |

**Kiến trúc & review — `code-review-graph`** *(áp khi đã có code)*: `get_minimal_context_tool` gọi trước tiên · `get_architecture_overview_tool`, `get_impact_radius_tool` cho bán kính ảnh hưởng · `get_review_context_tool`, `detect_changes_tool` cho một diff · `list_flows_tool`, `get_flow_tool` cho luồng xuyên module.

**Tài liệu & nghiên cứu ngoài**

| Việc | ĐỪNG | DÙNG |
|---|---|---|
| Docs thư viện/framework/CLI | trí nhớ, `WebSearch` | `context7`: `resolve-library-id` → `query-docs` |
| Hiểu repo GitHub bên ngoài | clone về đọc | `deepwiki` |
| Tìm kiếm web | `curl` trong Bash | `exa` / `tavily` / `firecrawl` search |
| Lấy nội dung một trang | `curl` / `wget` | `WebFetch`; `firecrawl_scrape` khi cần render JS |

**Trình duyệt** — mặc định **Playwright MCP** *(kiểm mockup, chụp màn hình theo viewport)*. Dùng `claude-in-chrome` / `chrome-devtools` khi cần đúng phiên Chrome thật đã đăng nhập.

**Vẫn dùng Bash cho**: git, package manager, test runner, build, container, chạy executable.

**Lưu ý vận hành**

- `serena` / `code-review-graph` **không phủ file untracked** — file mới chưa commit phải `Read` trực tiếp, đừng tin index trả rỗng.
- Index rỗng hoặc cũ **không phải** lý do quay về `Grep`: chạy `build_or_update_graph_tool` rồi query lại. Dựng graph **không tính là ghi repo**.
- Tool bị *deferred* ⇒ nạp schema bằng `ToolSearch` **một lần cho cả cụm** (`select:` nhận danh sách phẩy).
- MCP xác thực tương tác có thể vắng trong phiên headless — đừng phụ thuộc trong luồng tự động.

## 8. Chạy agent, review và commit

### Phạm vi được sửa

- Giao cho mỗi agent **danh sách file được sửa** tường minh. Agent phát hiện phải sửa file ngoài danh sách thì **báo về orchestrator rồi dừng**, không tự mở rộng phạm vi.
- **Chỉ orchestrator chạy git ghi**; agent implement chỉ git đọc. Kiểm `git status -sb` trước mỗi commit — working tree có thể dùng chung nhiều phiên.
- Song song **chỉ an toàn khi thuần đọc/sửa file** với ownership tách rời. Việc nặng (install, build, test, lái trình duyệt) chạy tuần tự.

### Nhiều góc nhìn review TRƯỚC KHI commit code

Mỗi commit có thay đổi code đi qua **ít nhất 2 agent review đọc-thuần, mỗi agent một góc nhìn**, cắt theo **loại lỗi**, không theo thư mục:

- **Hồi quy** — đường cũ có đổi hành vi không.
- **Rò dữ liệu / zero-trust** — đáp án có tới được payload của thí sinh, khán giả, overlay trước mốc câu khép không (§4); permission có bị suy ra từ tên vai không.
- **Toàn vẹn dữ liệu** — điểm là hàm của event log; hai nguồn số có thể lệch nhau âm thầm không; hoàn nguyên có thật sự là event đảo ngược không.
- **Biên tập + chất lượng test** — test có chứng minh đúng điều nó khai, hay chỉ assert vào mock của chính nó.

**Test xanh không phải bằng chứng hành vi đúng.** Orchestrator tự thẩm định lại mỗi phát hiện trước khi sửa; reviewer neo phát hiện vào `file:line` cùng một kịch bản hỏng **có thật**.

### Xét theo TOÀN pipeline

Câu hỏi đúng không phải *"hàm này có nhận được đầu vào xấu không"* mà *"đầu vào xấu có đi tới được đây không, sau mọi cổng phía trước"* — Zod ở biên, guard CASL, ràng buộc DB. Cổng phía trước đã chặn thì **không phải phát hiện, không thêm kiểm tra**. Ngoại lệ được phép trùng lớp, phải nói lý do: ranh giới tin cậy đổi chủ · fail-closed cho rò đáp án, quyền, điểm · invariant compiler không giữ được.

### Nhịp cập nhật

Xong **mỗi agent** ⇒ cập nhật trạng thái plan ngay. Xong **mỗi wave** ⇒ commit, trước khi spawn wave kế.

### Soi comment trước commit

Đọc lại diff và xoá: nhật ký công việc *("phase sau sẽ dùng", "đã sửa lỗi…")*, diễn giải lại code, **tham chiếu plan/phase/audit**, comment chết, TODO không chủ, đường dẫn tới thứ git không track *(`plans/` bị gitignore)*. Giữ: **vì sao**, invariant, cạm bẫy đã đo được, tham chiếu `QĐ-*` / `GR-*`.

### Commit message

- Conventional Commits, viết tiếng Việt, **không AI attribution**.
- Hook commit-message chỉ đọc message truyền bằng **`-m`** (nhiều `-m` cho nhiều đoạn); `-F` và heredoc bị từ chối. Message không được chứa tên công cụ AI.

### Chính tả tiếng Việt thống nhất

Dấu đặt theo kiểu `oá/oè/uỷ`: **xoá, khoá, huỷ, hoà, thoả, tuỳ**. Không dùng *xóa / khóa / hủy* trong giao diện, `vi.ts` hay tài liệu.

### Mockup

`public/` là **mockup tĩnh đã đóng băng** — hiện vật của giai đoạn lập kế hoạch, Vercel tự deploy mỗi lần push. Khi implement app thật, có thay đổi thì **không cập nhật mockup**; lệch giữa app và mockup là bình thường, `docs/` vẫn thắng.
