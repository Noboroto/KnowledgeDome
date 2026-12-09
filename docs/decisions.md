# Sổ quyết định

> **Đây là nơi DUY NHẤT ghi lý do.** Các tài liệu đặc tả (`game-rules.md`, `game-state-machine.md`, `glossary.md`, `traceability.md`) chỉ nói **cái đang là**; khi cần biết **vì sao lại thế**, tra mã `QĐ-*` ở đây.
>
> **Phụ thuộc một chiều**: đặc tả trỏ vào sổ này; sổ này **không** trỏ ngược vào số hiệu của đặc tả. Nhờ vậy đánh số lại đặc tả không làm hỏng sổ, và ngược lại.

## Cách đọc

| Trường | Nghĩa |
|---|---|
| **Quyết định** | Phát biểu chuẩn tắc. Đây là thứ đặc tả phải phản ánh. |
| **Vì sao** | Lý do chọn, và **phương án bị loại** khi có. Phần này tồn tại để lần sau không ai mở lại một cuộc tranh luận đã xong. |
| **Hệ quả** | Những chỗ khác buộc phải theo. |
| **Nguồn** | Luật gốc, phát biểu của chủ dự án, hoặc suy luận từ quyết định khác. |

**Mỗi mục nói trạng thái HIỆN HÀNH.** Khi một quyết định sau đổi một vế của quyết định trước, vế đó được viết lại ngay trong mục cũ kèm trỏ tới mục mới; sổ không giữ chuỗi trung gian. Lịch sử thay đổi tra ở `git log`.

**Ba hạng nguồn, không trộn lẫn:**

- **`[LUẬT GỐC]`** — đọc thẳng từ `source/fandom-olympia-26-luat-choi.md`. Không sửa được, chỉ diễn giải.
- **`[CHỦ DỰ ÁN]`** — phát biểu trực tiếp. Sửa được, nhưng phải qua chủ dự án.
- **`[SUY RA]`** — hệ quả bắt buộc của các mục trên. Sửa được bằng lập luận, nếu chỉ ra được chỗ suy luận sai.

**Tiền tố `QĐ-` cố ý khác `Đ-` cũ** — thấy `Đ-` là biết đang đọc tài liệu chưa dọn.

**Số hiệu là ĐỊNH DANH, không phải chỉ mục.** Mục mới nhận số kế tiếp còn trống và được đặt vào **đúng chương chủ đề** của nó — nên thứ tự đọc không nhất thiết tăng dần. Đây là chủ đích: đánh số lại mỗi lần thêm một quyết định sẽ làm mọi trích dẫn cũ trôi nghĩa, kể cả trích dẫn nằm ngoài repo. Mục bị thay **trọn vẹn** thì bị xoá khỏi sổ, và số của nó **không cấp lại**.

---

# A. Nguyên tắc nền

Bảy mục dưới đây chi phối mọi mục còn lại. Mâu thuẫn với chúng là dấu hiệu mục kia sai, không phải chúng sai.

### QĐ-001 — Máy độc quyền SỰ KIỆN, người độc quyền PHÁN QUYẾT

**Quyết định.** Ba tầng, không chồng vai:

| Tầng | Vai trò | Phương tiện |
|---|---|---|
| **MC** | Thẩm quyền phán quyết **trên sân khấu** | **Nói** |
| **Admin** | **Cảm biến và cơ cấu chấp hành DUY NHẤT** của hệ thống | **Bấm** |
| **Server** | Sự kiện và thời gian — server time, thứ tự chuông, đồng hồ | Không ai sửa được |

Áp cho **mọi** câu hỏi dạng *"ai làm X"*: nếu X là một phán quyết game thì **MC nói, admin bấm**.

**Vì sao.** Máy không quan sát được sân khấu. Mọi cố gắng cho máy suy đoán ý định của con người đều tạo ra một nhánh sai mà không ai gỡ được giữa buổi thi.

**Hệ quả.** Màn `/mc` là **READ-ONLY, trừ đúng MỘT ngoại lệ**: MC duyệt cú **giành quyền điều khiển** khi phiên admin đang giữ mất kết nối (`QĐ-093`) — chỗ duy nhất mà tầng *"bấm"* trống nên không còn ai thi hành lời của MC. Ngoài đó, **không tạo bề mặt quyền ghi nào cho MC**. Mọi mốc thời gian mà luật gốc mô tả bằng hành vi của MC đều thành một cú bấm của admin (`QĐ-027`).

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-002 — Hệ thống ADVISORY: máy khuyến nghị, admin quyết

**Quyết định.** Máy **không** tự chấm Đúng/Sai và **không** cưỡng chế thứ tự vòng hay lượt — nó **khuyến nghị** và **cảnh báo**. Admin **luôn ép được** qua dialog Yes/No.

**Vì sao.** Thẩm quyền thuộc ban tổ chức. Một hệ thống cưỡng chế sẽ chặn đúng lúc cần linh hoạt nhất, và người vận hành không có đường vòng.

**Hệ quả.** Vị trí thí sinh và thứ tự lượt riêng Khởi động là **đầu vào của khuyến nghị**, không phải ràng buộc. Conflict luật ⇒ dialog cảnh báo, admin bấm Yes là thực hiện.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-003 — Chỉ có BA chỗ chặn cứng

**Quyết định.** Hệ thống chỉ chặn cứng ở **ngưỡng bất khả thi vật lý** — nơi vòng hoặc pha đó không còn nghĩa:

1. Cửa sổ cướp quyền Về đích cần **≥2** thí sinh.
2. Câu hỏi phụ cần **≥2** thí sinh.
3. **Cửa vào vòng thiếu câu** thì không mở được vòng đó (`QĐ-042`).

Mọi lệch luật khác **chỉ cảnh báo**.

**Vì sao.** Ba ngưỡng này không phải lựa chọn thẩm mỹ: dưới ngưỡng thì thao tác không có đối tượng. Ngưỡng thứ ba là chỗ **ghi đè tiền lệ Athena** — bản cũ chỉ cảnh báo khi thiếu đề, và hậu quả là một vòng chạy dở rồi tắc.

**Hệ quả.** Ngưỡng thứ ba **không ép được**, nên phải có lối thoát: `QĐ-043` cho admin bổ sung câu tại cửa vào vòng.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-004 — Thao tác ở INVALID STATE là nhánh KHÔNG TỒN TẠI

**Quyết định.** Một thao tác không hợp lệ **cho đối tượng ở trạng thái đó** thì nút **không bật**; nếu tín hiệu vẫn tới được thì server từ chối và admin thấy **toast**. Đây **không phải** chặn cứng và **không ép được**.

**Vì sao.** Hai thứ trông giống nhau nhưng khác hẳn về quyền: *chặn cứng* là **ngưỡng tài nguyên** (số người, số câu) — có thể tưởng tượng việc nới ra; *invalid state* là **thao tác không có đối tượng** — nới ra thì không có nghĩa gì. Trộn hai hạng sẽ khiến con số ba của `QĐ-003` trôi dần.

**Hệ quả.** Ba lớp phản hồi tách bạch: **toast** (không ép được) · **dialog cảnh báo** (ép được) · **dialog xác nhận** (chống bấm nhầm).

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-005 — Chống bấm nhầm chỉ ở phía ADMIN

**Quyết định.**

- **Phía thí sinh**: tức thời, **không dialog**, không rút lại — *"thí sinh cần tốc độ, và tự chịu trách nhiệm sai lầm của mình"*.
- **Phía admin**: mọi thao tác **không hoàn tác được** đều qua **dialog Yes/No**.
- **Ngoại lệ duy nhất phía thí sinh**: chọn hàng ngang ở mode nhập liệu (`QĐ-019`) — thao tác một chiều, hậu quả nặng, **không bị ép thời gian**.

**Vì sao.** Dialog tốn giây. Ở chỗ đua tốc độ, một giây là kết quả trận. Ở chỗ không đua tốc độ, một cú bấm nhầm không thu hồi được thì đắt hơn nhiều.

**Hệ quả.** Lỗi bấm nhầm của thí sinh được sửa bằng **admin bấm No** ở hàng đợi (`QĐ-021`), không phải bằng nút "huỷ" phía thí sinh.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-006 — Mốc do admin bấm là TUYỆT ĐỐI

**Quyết định.** **Không** cửa sổ ân hạn, **không** trừ bù độ trễ tay người. Thời gian do server quyết định.

**Vì sao.** Grace kéo theo ba khoản nợ: một con số ma không căn cứ, một **biên mới** (bấm đúng mép ân hạn là trong hay ngoài), và nó làm mờ nguyên tắc *"server time là quyết định cuối cùng"*.

**Hệ quả.** Van thoát **không phải** grace mà là **sửa được sau**: lịch sử giữ đầy đủ để admin xem lại và can thiệp.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-103 — Xung đột CHƯA CÓ LUẬT: giải bằng HÀNG ĐỢI, hết cách mới NGẪU NHIÊN

**Quyết định.** Mọi tình huống hai hay nhiều bên cùng tranh một thứ **mà sổ này chưa có luật phân xử** đều đi qua đúng hai bước, theo thứ tự:

1. **HÀNG ĐỢI** — xếp theo **server timestamp**, thuần FIFO, biên đóng. Bên tới trước thắng. Không ưu tiên theo vai, theo loại tín hiệu, hay theo bất cứ thuộc tính nào khác của bên tranh (`INV-007`).
2. **NGẪU NHIÊN** — chỉ khi bước 1 **không phân định được**, tức các timestamp **bằng nhau ở mili-giây**. Server bốc, kết quả **có hiệu lực ngay**, không ai xác nhận.

**Đây là LUẬT LẤP CHỖ TRỐNG, không phải luật đè.** Nó chỉ chạy ở chỗ **chưa có** phân xử. Ba nhóm dưới đây **đã có** luật riêng và `QĐ-103` **không** với tới:

| Đã có luật | Phân xử hiện hành | Nguồn |
|---|---|---|
| Nhiều admin cùng **giành quyền điều khiển** | **Chủ contest thắng**, rồi mới tới server timestamp | `QĐ-093` vế 4 |
| Nhiều người **cùng mốc thời gian ở Tăng tốc** | **Chia bậc** — cùng nhận một mức điểm, **không bốc thăm** | `GR-014` *(Tăng tốc: đồng thời gian)*, luật gốc từ Olympia 7 |
| **Hoà điểm cuối trận** | Vòng **Câu hỏi phụ**; hết 3 câu chưa phân định mới bốc thăm, và bốc thăm đó **cần admin xác nhận** | `QĐ-055`, `GR-023`, `GR-025` |

**Ranh giới với `QĐ-001` — đây là chỗ dễ đọc sai nhất.** `QĐ-103` phân xử **THỨ TỰ**, không phân xử **ĐÚNG/SAI**. Máy được quyền quyết *"ai tới trước"* vì đó là **sự kiện** — thứ máy độc quyền. Máy **không bao giờ** được bốc thăm để quyết một câu trả lời đúng hay sai, một ghế thắng hay thua, hay bất cứ thứ gì luật gốc giao cho người. Gặp một xung đột thuộc hạng **phán quyết**, đường đúng vẫn là `QĐ-001`: MC nói, admin bấm — **không** phải bốc thăm.

**Vì sao hàng đợi trước, ngẫu nhiên sau.** Hàng đợi là thứ đã có sẵn ở khắp hệ thống (`INV-007`) và nó **công bằng theo cách kiểm chứng được**: ai bấm trước thì thắng, và lịch sử chỉ ra được. Ngẫu nhiên không kiểm chứng được như thế, nên nó chỉ dùng ở đúng chỗ hàng đợi **không còn thông tin để phân định**. Đảo thứ tự hai bước này là vứt đi một dữ kiện thật để lấy một con xúc xắc.

**Vì sao ngẫu nhiên thay vì một quy tắc tất định** *(bốc theo id nhỏ hơn, theo thứ tự chữ cái)*: mọi quy tắc như thế đều **thiên vị ổn định** — cùng một bên luôn thắng mọi lần chạm mốc, và không ai chủ ý chọn điều đó. Ngẫu nhiên không thiên vị ai, và ở tần suất mà nó xảy ra thì không đáng dựng thêm cơ chế.

**RÀNG BUỘC BẮT BUỘC — kết quả bốc phải thành EVENT.** Server ghi kết quả vào nhật ký như một **sự kiện đã xảy ra**, không bao giờ tính lại lúc phát lại. Không có ràng buộc này thì `GR-028` *(điểm là hàm **tất định** của event log — phát lại cho cùng kết quả)* vỡ ngay: cùng một chuỗi event sẽ cho hai kết quả khác nhau ở hai lần phát lại. Đây là đúng khuôn `EVENT-027` đã dùng cho bốc thăm Câu hỏi phụ — kết quả bốc là **event trong log**, không phải một phép tính.

**Hệ quả.**

- Đóng ca **hai phiên admin cùng nhận một quyền điều khiển TRỐNG** (`PRD-REQ-108`, `FR-020b` của `specs/001-xac-thuc-phan-quyen`): quyền trống **không** đi qua đường giành nên `QĐ-093` vế 4 không với tới ⇒ rơi vào `QĐ-103` — server timestamp, bằng nhau thì bốc.
- Mọi lần bước 2 chạy **MUST vào `AuditLog`** kèm nhãn chỉ rõ kết quả do bốc — để người vận hành xem lại phân biệt được *"thắng vì tới trước"* với *"thắng vì bốc trúng"*.
- Đây là **luật cuối cùng được tra**, không phải luật đầu tiên. Gặp xung đột thì thứ tự tra là: luật riêng của tình huống → pattern của một quyết định trùng khuôn → `QĐ-103`.

*Nguồn*: `[CHỦ DỰ ÁN]` · vế *"kết quả bốc phải thành event"*: `[SUY RA]` từ `GR-028` + `EVENT-027`

---

# B. Phạm vi phiên bản

### QĐ-007 — v1 đặc tả LUẬT cho đúng 4 thí sinh; schema và UI làm cho 1-12

**Quyết định.** Luật v1 chỉ viết cho **đúng 4 thí sinh** — luật gốc O26 viết cho 4 người, và hệ thống **không phát minh luật** cho số ghế khác. Nhưng **schema, seat model, `scoringUnit`, RuleConfig dạng mảng và giao diện** làm cho **1-12 người ngay từ v1**. v1.5 chỉ ship **luật + sửa controller**, không migrate schema, không dựng lại UI.

**Vì sao.** Phát minh luật cho số ghế khác là bịa requirement. Nhưng để dành schema cho phiên bản sau thì phải migrate — đắt hơn nhiều so với làm đủ ngay.

**Hệ quả.** Cấu hình 4 ghế mà **runtime tụt còn 3** (rớt quá grace, bị loại, bỏ cuộc) là tình huống của **v1**, không hoãn được: hệ thống cảnh báo, **admin quyết** (`QĐ-002`).

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-105 — Dưới 4 thí sinh vẫn chạy được bằng GHẾ BỎ THI; trên 4 thì chặn

**Quyết định.** Hàng rào số ghế của v1 nằm ở **cú bấm bắt đầu trận**, và nó **không** phải *"khác 4 thì chặn"*. Năm vế:

1. **Trên 4 ghế ⇒ chặn cứng, không ép được.** Thang điểm Tăng tốc `40/30/20/10` chỉ định nghĩa cho **đúng 4 đơn vị điểm** (`GR-013` C5, `GR-014`); chạy 5-12 ghế là chạy vào một nhánh không ai đặc tả. Bước **gán ghế** vẫn nhận 1-12 (`QĐ-007`) — chỉ cú **bắt đầu trận** mới đòi.
2. **Dưới 4 ghế ⇒ trận chạy được, vẫn áp LUẬT 4 GHẾ.** Ghế thiếu người được bù thành **ghế bỏ thi**: đúng cơ chế **vô hiệu hoá ghế** đã có (`GR-036` C5, `TERM-032`), đặt ngay từ trước cú bấm bắt đầu trận. Ghế bỏ thi ở lại trận, giữ **vị trí**, điểm **luôn 0**, không thao tác được gì.
3. **Không xếp hạng** (`QĐ-173`) — ghế bỏ thi vào bảng điểm với **0đ**, nhưng cột hạng ghi **"—"**, nó **đứng cuối bảng** và **không bao giờ đồng hạng** với người thi. **Phép tìm nhóm hoà cần phân định chỉ xét ghế HOẠT ĐỘNG.**
4. **Lượt vẫn được cấp** — ghế bỏ thi vẫn có 6 câu Khởi động lượt riêng và một lượt Về đích; **admin bỏ qua bằng tay**. Mọi công thức pre-flight giữ nguyên theo **số ghế đã gán** (`GR-017` §Biên: `3 × số ghế` mỗi mức), không đổi mẫu số.
5. **Chặn cứng theo GIỚI HẠN PHIÊN BẢN là một hạng riêng**, không phải chỗ chặn cứng thứ tư của `QĐ-003`. Ba chỗ chặn cứng của `INV-014` là chặn của **luật chơi** và giữ nguyên con số ba. Hạng mới chỉ chứa đúng một mục — số ghế > 4 — và **biến mất hoàn toàn** khi v1.5 mở khoá luật đa ghế, thay vì buộc phải sửa một bất biến.

**Vì sao.** *"Khác 4 thì chặn"* cấm luôn cả những trận mà luật 4 ghế **chạy đúng không cần sửa gì**: Tăng tốc xếp hạng **chỉ trên tập người được chấm Đúng** nên ghế bỏ thi không giữ chỗ trong thang; VCNV có luật **quay lại vị trí số 1** khi còn hàng ngang chưa chọn (`GR-007` C4) nên 4 hàng ngang vẫn được hỏi hết với 2 người; cướp quyền đã có `GR-020` C6 *(admin quyết, máy cảnh báo)*. Cái thiếu duy nhất khi số ghế **lớn hơn** 4 là **thang điểm** — thứ không nguồn nào cho.

Chọn **ghế bỏ thi** thay vì *"trận N ghế"* vì nó không đẻ luật mới: mọi đường xử lý vẫn thấy đúng 4 ghế, và trạng thái *bỏ thi* là cờ **đã có sẵn** cho ca thí sinh bỏ cuộc giữa trận.

**Vì sao vế 3 có mệnh đề "chỉ xét ghế hoạt động".** `INV-018` cho phép điểm âm, nên về lý thuyết mọi thí sinh thật cùng âm thì hai ghế bỏ thi 0đ thành nhóm hoà **dẫn đầu**, và `GR-022` sẽ đòi phân định cho hai ghế không có người bấm chuông — trong khi `INV-014` chặn cứng *"Câu hỏi phụ cần ≥2 thí sinh"* ⇒ trận **kẹt ở LOBBY**. Chủ dự án đánh giá ca này **không xảy ra trên thực tế**; mệnh đề giữ lại chỉ để hệ thống **không có ngõ cụt**, không phải để mô tả một tình huống được trông đợi.

**Hệ quả.** `NON-GOAL-012` phải đọc lại: v1 không có đường xử lý luật cho số ghế **> 4**; số ghế **< 4** đi qua đường ghế bỏ thi. Số dư *"đúng 12 câu"* nuôi vòng Câu hỏi phụ (`GR-017` §Biên, `QĐ-081`) **không đổi**, vì mẫu số vẫn là số ghế đã gán.

*Nguồn*: `[CHỦ DỰ ÁN]` · vế 3: `QĐ-173` · nền: `QĐ-007`, `QĐ-003`, `QĐ-002` · cơ chế mượn lại: `GR-036` C5, `GR-020` C6, `GR-007` C4

### QĐ-068 — v1 khoá cứng BỐN hàng ngang VCNV; cấu hình vẫn nhận 5-8

**Quyết định.** v1 **khoá cứng `rowCount = 4`**. Mô hình dữ liệu, RuleConfig và giao diện vẫn nhận **5-8** để phiên bản sau chỉ việc mở khoá, nhưng **engine-path cho ≠ 4 chưa tồn tại** và cửa tạo contest **không cho chọn** giá trị khác.

**Vì sao.** Băng điểm Chướng ngại vật cho 5-8 hàng **không tồn tại trong bất kỳ nguồn nào** — bịa ra là bịa requirement. Khoá cứng ở tầng **cấu hình** thì rẻ và gỡ được; để mở mà không có luật thì hệ thống chạy vào một nhánh không ai đặc tả.

**Hệ quả.** Cùng khuôn với `QĐ-007`: **hạ tầng làm sẵn, luật để sau**. Không migrate schema khi mở khoá.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-069 — v1 khoá cứng playlist BỐN vòng chuẩn

**Quyết định.** Playlist v1 **luôn là bốn vòng**, đúng thứ tự luật gốc: **Khởi động → Vượt chướng ngại vật → Tăng tốc → Về đích**. **Câu hỏi phụ không phải vòng thứ năm** — nó là nhánh phân định, chỉ mở khi có hoà trong `tieBreakPositions` (`GR-022`).

Không lặp vòng, không đổi thứ tự, không bớt vòng ở **thiết kế** contest.

**Vì sao.** Playlist tuỳ ý là mục tiêu dài hạn, nhưng luật gốc **không có** tình huống *"chạy Khởi động hai lần trong một trận"*: điểm cộng dồn thế nào, cờ Ngôi sao hy vọng có đặt lại không, thứ tự lượt tính theo lần chạy nào — không câu nào trong nguồn trả lời được.

**Đừng nhầm với `QĐ-035`.** Bỏ vòng và **chạy lại** vòng vẫn được phép — đó là **sửa sự cố** một vòng đã hỏng, khác hẳn việc **thiết kế** một contest có hai vòng Khởi động. Thứ tự **chạy** vẫn do admin quyết (`QĐ-002`); thứ bị khoá là **cấu hình** playlist.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-085 — v1 khoá cứng phạm vi phân định hoà: CHỈ vị trí NHẤT

**Quyết định.** `tieBreakPositions` ở v1 **luôn là `[1]`**. Cửa tạo contest **không cho chọn** giá trị khác. Mô hình dữ liệu và cấu hình luật vẫn **nhận** mảng nhiều vị trí mà không lỗi cấu trúc — nhưng **đường xử lý không tồn tại**.

Hoà ở mọi vị trí khác vị trí nhất ⇒ ghi **đồng hạng**, hạng kế nhảy qua. Đây không phải ca lỗi, đó là `GR-022` C4 đã có sẵn.

**Vì sao — đây là khoá cứng THỨ BA, cùng khuôn với hai cái đã có.** `QĐ-068` khoá `rowCount = 4` và `QĐ-069` khoá playlist bốn vòng, cả hai vì cùng một lý do: **luật cho giá trị khác không tồn tại trong nguồn, mở ra là bịa luật.** `tieBreakPositions` rơi đúng vào khuôn đó mà chưa bị khoá. Luật gốc chỉ mô tả chọn ra **một** người thắng.

**Chỗ thiếu KHÔNG phải luật của một lượt phân định, mà là luật ĐIỀU PHỐI nhiều lượt.** Cơ chế Câu hỏi phụ tự nó không phụ thuộc vị trí — 3 câu, chuông, không cộng điểm, chạy cho hạng 2 cũng hoạt động y hệt. Thứ không có nguồn là bốn điều dưới đây, và cả bốn chỉ xuất hiện khi có **từ hai nhóm hoà trở lên**:

- **Thứ tự phân định.** Hoà ở hạng 1 và hoà ở hạng 3 cùng lúc thì giải nhóm nào trước, và giải xong nhóm đầu có phải tính lại nhóm sau không.
- **Ngân sách câu.** 3 câu cho mỗi nhóm hay 3 câu dùng chung. Pre-flight (`GR-031`) hiện kiểm **một** con số cố định; với N nhóm nó phải kiểm `3N`, mà N chỉ biết được **tại cú bấm chốt trận** — sau khi cửa vào vòng đã đóng.
- **Tái nhập `STATE-007`.** `GR-022` C7 chốt *"chốt trận lần hai **không** vào lại Câu hỏi phụ"*. Với nhiều nhóm, cú bấm thứ hai **phải** vào lại cho nhóm chưa giải — tức phải viết lại chính cái guard chống vòng lặp mà `QĐ-083` dựng lên.
- **Va chạm với `QĐ-083` vế 5.** Event tie-break mất hiệu lực khi nhóm không còn bằng điểm **và không còn đúng `position`**. Với nhiều nhóm, một lần admin sửa điểm ở `LOBBY` có thể làm mất hiệu lực nhóm này mà giữ nguyên nhóm kia — trạng thái hợp lệ nhưng chưa ai đặc tả cách đọc.

Khoá `[1]` xoá cả bốn khỏi v1 mà **không mất tính năng nào đang có nguồn**.

**Hệ quả.**

- **`GR-022` C1 và C4 giữ nguyên văn.** Chúng đã viết theo `tieBreakPositions`, nên khoá giá trị không đụng câu chữ — chỉ thu hẹp tập giá trị đầu vào.
- **`traceability.md` chuyển dòng *"Câu hỏi phụ cho nhiều nhóm hoà"*** từ nhóm *cấu hình được* sang nhóm **v1 khoá cứng**, cạnh `rowCount` và playlist. Ghi chú *"v1 khoá cứng **hai** thứ"* thành **ba**.
- **`QĐ-083` §Ba ca biên vẫn đúng nguyên văn.** Ca *"sửa điểm làm hoà nhóm khác"* nay chỉ có nghĩa: sửa điểm tạo ra một nhóm hoà **mới ở vị trí nhất**. Vẫn là `TIE_BREAK` lần hai, vẫn tiêu 3 câu, vẫn tối đa 4 lần với kho dư 12 câu.
- **Ví dụ `tieBreakPositions = [1,2]` trong `QĐ-083`** là minh hoạ cho phương án *"+1đ"* đã bị loại, **không phải** cấu hình v1 hỗ trợ. Giữ nguyên vì nó đang chứng minh một lập luận, không đang mô tả sản phẩm.

*Nguồn*: `[CHỦ DỰ ÁN]` · `[SUY RA]` từ `QĐ-068`, `QĐ-069` *(cùng khuôn)*

### QĐ-089 — Số trận song song: mục tiêu định cỡ là SÁU, không phải chặn cứng

**Quyết định.** Một bản cài được định cỡ và kiểm thử tải cho **tối đa 6 trận chạy đồng thời**; trường hợp thường trực là **1-2 trận**.

Con số này là **mục tiêu vận hành**, **không** phải ràng buộc chức năng: hệ thống **không đếm** số trận đang chạy và **không từ chối** trận thứ bảy. Không rule, không transition, không guard nào đọc nó.

**Vì sao không biến nó thành chặn cứng.** `PS-8` đã được giải ở tầng kiến trúc — trạng thái thuộc về **trận**, không phải biến toàn cục (`QĐ-039`) — và lời giải đó đúng với mọi N. Thêm một hạn ngạch nghĩa là thêm một ca hỏng mới *(từ chối mở trận vì lý do không liên quan tới luật chơi)* để đổi lấy đúng con số không.

Cái con số dùng để làm là **định cỡ máy** và **dựng bài kiểm thử tải**. `INV-014` chốt chỉ có **ba** chỗ chặn cứng; đây không phải chỗ thứ tư.

**Theo hồ sơ.** **6** là mục tiêu của **hồ sơ máy chủ**; **hồ sơ portable** có mục tiêu riêng là **1 trận** (`QĐ-148`). Nguyên tắc *"mục tiêu, không phải chặn cứng"* áp cho cả hai con số.

**Hệ quả.** Con số đến từ chủ dự án, nhưng vế *"nhiều trận song song là nhu cầu thật"* của `ASSUMPTION-002` **vẫn là giả định chưa kiểm chứng** — 6 là kỳ vọng, không phải quan sát.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-148 — Mục tiêu định cỡ số trận song song đặt THEO HỒ SƠ: 6 máy chủ, 1 portable

**Quyết định.** Con số của `QĐ-089` được khai rõ là thuộc **hồ sơ máy chủ dựng bằng container**. **Hồ sơ portable** có mục tiêu định cỡ riêng: **1 trận chạy đồng thời**.

| Hồ sơ triển khai | Mục tiêu định cỡ |
|---|---|
| Máy chủ dựng bằng container | **6** trận đồng thời *(thường trực 1-2)* |
| Portable chạy LAN offline | **1** trận đồng thời |

**Cả hai con số vẫn là mục tiêu vận hành, không phải chặn cứng.** Nguyên tắc của `QĐ-089` áp nguyên vẹn cho **mọi** hồ sơ và **mọi** giá trị: hệ thống **không đếm** số trận đang chạy và **không từ chối** một trận vì vượt mục tiêu. Mở trận **thứ hai** trên bản portable phải chạy được, đúng như mở trận **thứ bảy** trên hồ sơ máy chủ. `INV-014` vẫn đúng **ba** chỗ chặn cứng.

**Vì sao không để một con số chung.** `NFR-11` viết *"một bản cài"* mà không nói hồ sơ nào, và hai hồ sơ khác nhau về **hạng phần cứng**: một laptop mang ra hội trường và một máy chủ trong phòng máy. Một con số dùng chung thì hoặc bóp nghẹt hồ sơ máy chủ, hoặc đặt một kỳ vọng laptop không đỡ nổi — và bài kiểm thử tải của hồ sơ còn lại mất ngưỡng để hướng tới. Đây là **cùng loại** với việc `PRD-REQ-019` để ngưỡng media đặt theo từng bản triển khai.

**Vì sao portable là 1 chứ không phải một con số nhỏ hơn 6.** Bản portable là máy của **một** hội trường, và một hội trường chạy **một** trận. Con số 1 nói ra hình dạng thật của ca dùng thay vì chọn một giá trị trung gian không dẫn được từ đâu.

**Chỗ dễ đọc sai nhất.** Con số **1** trông giống một hạn ngạch. Nó không phải. `QĐ-089` khai nguyên tắc chứ không khai con số, và nguyên tắc đó không đổi theo giá trị: con số 1 dùng để **định cỡ máy và dựng bài kiểm thử tải**, không dùng để từ chối gì.

**Hệ quả.**

- **`NFR-11`** khai hai mục tiêu theo hồ sơ, giữ nguyên vế *"không đếm, không từ chối"*.
- **Bài kiểm thử tải tách làm hai**, mỗi hồ sơ một ngưỡng.
- **`ASSUMPTION-002` không đổi hạng**: *"nhiều trận song song là nhu cầu thật"* vẫn là giả định chưa kiểm chứng, và nay chỉ còn nói về **hồ sơ máy chủ**.
- **`QĐ-067` không bị đụng tới**: hai vế còn mở ở đó nói về **số viewer đồng thời** và **ngưỡng độ trễ** — một trục khác với số trận.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-089` · `PRD-REQ-085`, `PRD-REQ-087`, `NFR-11`

### QĐ-008 — Một contest có nhiều TÀI KHOẢN admin, nhưng đúng MỘT PHIÊN điều khiển

**Quyết định.** Ràng buộc *"một admin"* đặt ở tầng **phiên**, không ở tầng tài khoản. Một contest được gán **nhiều tài khoản** quyền admin; tại một thời điểm chỉ **một phiên** giữ quyền điều khiển. Các phiên admin khác **xem được, không bấm được** — cùng bề mặt hiển thị, khác quyền ghi.

**Vì sao.** Khoá theo **tài khoản** thì mất người là mất trận: admin ốm, máy hỏng, đổi ca giữa buổi đều thành sự cố không lối thoát. Khoá theo **phiên** giữ nguyên toàn bộ lợi ích của một-người-bấm — không tranh chấp phán quyết, không khoá đồng thời, thứ tự ghi tất định — mà vẫn có **người thay thế**.

**Hệ quả.** Phải có cơ chế **chuyển quyền điều khiển** giữa hai phiên, và mọi lần chuyển đều vào `AuditLog`. Mỗi event vẫn mang **đúng một** `actor` = phiên đang giữ quyền lúc bấm ⇒ mô hình event log không đổi gì.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-009 — v1 luôn có người điều khiển

**Quyết định.** Không có luồng v1 nào chạy mà không có admin.

**Hệ quả.** Rủi ro *"không ai chấm"* dồn hết sang tính năng luyện tập của v1.5, nơi nó được giải bằng phạm vi khác (`QĐ-040`).

*Nguồn*: `[CHỦ DỰ ÁN]`

---

### QĐ-149 — `ASSUMPTION-002` đọc theo trục HỒ SƠ; portable không mang giả định này

**Quyết định.** Giả định *"nhiều trận song song là nhu cầu thật"* áp cho **hồ sơ máy chủ**, không áp cho hồ sơ portable. Con số **tối đa 6, thường trực 1-2** là mục tiêu định cỡ **của hồ sơ máy chủ** (`QĐ-089`, `QĐ-148`). Hồ sơ portable có mục tiêu **1 trận**, và con số đó **không phải một giả định chờ kiểm chứng** — nó là hình dạng của ca dùng: một máy mang tới **một** hội trường cho **một** buổi phát sóng.

**Vì sao.** `QĐ-148` tách mục tiêu định cỡ theo hồ sơ nhưng chỉ sửa `NFR-11`; `ASSUMPTION-002` vẫn nói *"tối đa 6, thường 1-2"* không phân biệt hồ sơ, nên cụm *"thường trực 1-2"* mất chủ ngữ. Một giả định **chưa kiểm chứng** mà mô tả sai trục thì phép kiểm chứng nó cũng vô nghĩa.

**Vì sao portable không mang giả định.** Giả định tồn tại để đánh dấu chỗ *"chưa ai đo"*. Với portable thì không có gì để đo: một hội trường chạy một trận là quan sát trực tiếp về ca dùng, không phải kỳ vọng về nhu cầu.

**Hệ quả.**

- **`ASSUMPTION-002` viết lại** trong `PRD.md` §18 theo trục hồ sơ.
- **Phép kiểm chứng** giả định này chỉ chạy trên hồ sơ máy chủ; bài kiểm thử tải của portable hướng tới **1 trận** và không cần đợi giả định nào.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-089`, `QĐ-148` · `NFR-11`, `ASSUMPTION-002`


### QĐ-159 — Ngưỡng kích thước media DÙNG CHUNG cho cả hai hồ sơ

**Quyết định.** Ngưỡng kích thước media là **một bộ giá trị duy nhất** cho một bản cài, **không** tách theo hồ sơ triển khai. Hai hồ sơ dùng **cùng** bộ ngưỡng mặc định; ngưỡng vẫn **cấu hình được** ở mức bản cài và vẫn **không hard-code**.

**Vì sao không tách theo hồ sơ.** Ngưỡng tồn tại để **gói contest mang đi được** (`PRD-REQ-019` §Rationale) — mà gói đi từ hồ sơ máy chủ **sang** hồ sơ portable. Nếu hồ sơ máy chủ có ngưỡng rộng hơn thì nó tạo ra đúng những gói mà portable không nuốt nổi, tức ngưỡng rộng hơn ở đầu này **phá** mục đích của ngưỡng ở đầu kia. Một bộ chung, lấy theo ràng buộc chặt hơn, là cách duy nhất ngưỡng làm được việc của nó.

**Vì sao đơn giản hơn đáng kể.** Một trục cấu hình thay vì hai · không có ca *"gói hợp lệ ở đây, bị từ chối ở kia"* · thông điệp từ chối nêu **một** con số và con số đó đúng ở mọi bản cài.

**Hệ quả.** `specs/012` `FR-021` viết lại: ngưỡng là **một** bộ giá trị cấp bản cài, bỏ mệnh đề *"hai hồ sơ đặt được hai giá trị khác nhau"* · `specs/003` `FR-011` không đổi — nó vốn chỉ đòi ngưỡng **tồn tại và cấu hình được** · con số cụ thể vẫn **không** thuộc `docs/` (`PRD-REQ-019` §Note).

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `PRD-REQ-019` · `QĐ-067`

### QĐ-160 — *"Hồ sơ triển khai"*, *"bản cài"*, *"bản triển khai"* là MỘT khái niệm

**Quyết định.** Ba cụm chỉ **cùng một** khái niệm: **một bản cài đang chạy của sản phẩm**. Khái niệm đó có **đúng hai** giá trị:

| Giá trị | Nghĩa |
|---|---|
| **Máy chủ** | Bản cài dựng bằng container, chạy trên máy chủ |
| **Portable** | Bản cài chạy LAN offline trên Windows |

Không có tầng trung gian: **một bản cài mang đúng một hồ sơ**, và không hồ sơ nào phục vụ nhiều bản cài.

**Vì sao phải chốt.** `PRD-REQ-019` nói *"từng bản triển khai"*, `NFR-11` nói *"một bản cài"*, `PRD-REQ-085` nói *"hai hồ sơ"*. Ba cụm cho cùng một thứ khiến **phạm vi đặt** của mọi ngưỡng vận hành không xác định được: đặt ở *hồ sơ* và đặt ở *bản cài* là hai điều khác nhau nếu hai khái niệm đó khác hạng.

**Hệ quả.** `docs/glossary.md` nhận một `TERM-*` mới khai ba cụm là tên thay thế của cùng một khái niệm · mọi ngưỡng vận hành đặt ở phạm vi **bản cài**, và *"theo hồ sơ"* đọc là *"theo bản cài, vì mỗi bản cài mang đúng một hồ sơ"* · `NFR-11` giữ nguyên câu chữ và nay đọc được chính xác.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `PRD-REQ-085`, `PRD-REQ-019`, `NFR-11` · `QĐ-148`

### QĐ-169 — Trận `practice` dời sang v1.5; v1 GIỮ trường `matchPurpose` nhưng không dựng đường chạy

**Quyết định.** Trận `practice` **không thuộc v1**. v1 **giữ** trường `matchPurpose` trong schema, nhưng **không** dựng đường chạy nào cho giá trị `practice`: không đường tạo trận practice, không phép lọc kho đề đảo chiều của `QĐ-040`, không nhánh engine riêng. Đường chạy `practice` thuộc **v1.5**.

**Vì sao.** Vế dời phạm vi là phát biểu của chủ dự án. Vế giữ trường là hệ quả của nguyên tắc *"schema chuẩn bị đầy đủ ngay từ v1"* (`AGENTS.md` §2), cùng khuôn `QĐ-007` và `QĐ-068`: hạ tầng làm sẵn để v1.5 không phải migrate, đường chạy để sau.

**Hệ quả.**

- Ở v1 mọi trận mang `matchPurpose = official` — không còn đường nào sinh giá trị kia.
- `QĐ-040` giữ nguyên câu chữ và là đặc tả của đường chạy `practice` khi v1.5 dựng nó.
- Hai ô hạn lưu trữ của `QĐ-140` vẫn bày ngay từ v1; `QĐ-140` vốn viết cho đúng ca *"chưa trận nào mang giá trị đó"*.

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026: "dời sang v1.5; schema v1 vẫn giữ `matchPurpose`")* · nền: `QĐ-007`, `QĐ-040`, `QĐ-068`, `QĐ-140` · `AGENTS.md` §2

### QĐ-183 — Bộ đề công khai TRONG BẢN CÀI có ở v1; share-link ra ngoài để v1.5

**Quyết định.** v1 có cờ **công khai trong bản cài** cho bộ đề: setter khác **thấy và dùng lại** được bộ đề đó. Thao tác đặt cờ là `PERM-010` `questionSet.publish`. **Liên kết chia sẻ ra ngoài bản cài** thuộc **v1.5**.

**Vì sao.** Cờ công khai trong bản cài đã có đủ hạ tầng ở v1 — `PERM-010` và hàng rào `everPublic` (`QĐ-071`) — và giải được việc setter dùng lại đề của nhau mà không đưa đề ra khỏi bản cài. Share-link là đường đưa đề **ra ngoài**, và nó nằm trong nhóm tính năng v1.5 của `AGENTS.md` §2.

**Không đổi gì.** Đặt cờ vẫn kéo theo `everPublic` **một chiều** cho mọi câu trong bộ (`QĐ-071`).

*Nguồn*: `[CHỦ DỰ ÁN]` *(chốt theo uỷ quyền, chủ dự án xác nhận 09/12/2026)* · căn cứ: `PERM-010` và `QĐ-071` đã có ở v1; `AGENTS.md` §2 xếp share-link vào v1.5 · nền: `QĐ-063`, `QĐ-071`


# C. Điểm và event log

### QĐ-010 — Máy KHÔNG phán xử đáp án

**Quyết định.** Với câu gõ, máy **chỉ highlight ký tự khác** giữa bài làm và đáp án. Admin tự đánh giá chính tả và ý nghĩa tương đồng. **Không viết đường code nào tự cộng/trừ điểm từ so khớp.**

**Vì sao.** Ban tổ chức quyết định đúng/sai.

**Hệ quả.** Mâu thuẫn *"chính tả nghiêm ngặt vs normalize"* **tan** — không có nhánh máy nào tự quyết, nên normalize và highlight chỉ là **trợ giúp hiển thị**. Bỏ dấu khi so khớp nghĩa là *"đừng tô đỏ chỗ khác dấu"*, **không** nghĩa là *"công nhận đúng"*.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-011 — Điểm là hàm của event log; hoàn nguyên là THÊM event

**Quyết định.** Điểm không phải một con số bị sửa trực tiếp — nó là `reduce(event log)`. Hoàn nguyên = **thêm event đảo ngược**, như `git revert`, **không phải** `git reset --hard`. Lịch sử **linear, append-only, không bao giờ xoá**.

**Vì sao.** Với event log, hoàn nguyên một event ở giữa là well-defined. Ràng buộc cũ *"undo chỉ event chấm gần nhất"* tồn tại vì điểm từng là số bị sửa trực tiếp — nay không cần nữa.

**Hệ quả.** Bỏ vòng VCNV sinh event đảo ngược **chỉ cho event điểm của VCNV**; điểm Tăng tốc giữ nguyên. Không có khái niệm *"quay về snapshot mốc vòng"*.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-012 — Điểm được phép ÂM

**Quyết định.** Không có sàn điểm. Điểm âm tham gia bình thường vào xếp lượt Về đích, điều kiện hoà, và hiển thị.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-013 — Độ hạt của một event điểm: hai hình dạng, không tranh nhau

**Quyết định.** Hai hình dạng, dùng ở hai chỗ:

| | Hình dạng | Dùng ở |
|---|---|---|
| **E1** | Một event cho **một** người; chống trùng theo `(câu, thí sinh, loại phán quyết)` | Mọi vòng **trừ** Tăng tốc |
| **E2** | Một event cho **cả bảng** | **Tăng tốc** |

**Vì sao.** Điểm Tăng tốc là hàm của **thứ hạng**, mà thứ hạng là quan hệ **giữa những người được chấm Đúng** — điểm của A phụ thuộc phán quyết dành cho B. Tách thành bốn event độc lập thì mỗi event không tự đứng được, và replay từng phần cho ra bảng sai.

**Hệ quả.** Không cần khoá chống trùng dùng chung cho E1 và E2 — vì `QĐ-014` bỏ hẳn thao tác sửa từng phần một event E2. Hai hình dạng **không bao giờ phải nói chuyện với nhau**.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-014 — Một câu đi qua ĐÚNG MỘT phán quyết; sai thì admin cộng tay

**Quyết định.** Sau khi admin chấm, nút chấm **khoá** và nút *"Câu kế tiếp"* hiện lên. **Không có** bấm lại, **không có** đổi phán quyết tại chỗ, **không có** cơ chế tính lại thứ hạng. Sửa một phán quyết đã chốt đi qua **điều chỉnh điểm thủ công**, mỗi ghế một event kèm lý do bắt buộc.

**Vì sao.** Hệ thống không quan tâm tới sai lầm — nó chỉ cần **một** cơ chế sửa sai đơn giản. Một cơ chế tính lại tự động sẽ là đường code duy nhất tự sinh điểm mà không qua phán quyết của người.

**Hệ quả.** Ở Tăng tốc, admin **tự tính delta** kể cả phần dây chuyền — một ghế từ Sai thành Đúng thì những người xếp sau tụt một bậc, có thể phải sửa tới bốn ghế cho một lỗi. Đây là **cái giá được chấp nhận có chủ ý**: đổi lấy một mô hình mà người vận hành giữ trọn trong đầu.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-015 — Điểm số là thông tin CÔNG KHAI với mọi vai

**Quyết định.** Bảng điểm hiển thị cho viewer, overlay, thí sinh, MC, admin. Chỉ **đáp án** mới bị giới hạn (`QĐ-051`).

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-083 — Kết quả Câu hỏi phụ là EVENT THỨ HẠNG, không phải event điểm

**Quyết định.** Bốn vế:

1. **Vật ghi là một event cấp trận, loại riêng — `TIE_BREAK_RESOLVED`**, nằm trong cùng nhật ký append-only với mọi event khác. **Một loại event cho cả hai đường thắng**: được chấm Đúng ở một trong ba câu, hoặc thắng bốc thăm. Trường `method` phân biệt hai đường.
2. **Nó KHÔNG phải event điểm.** Không cộng, không trừ, không xuất hiện trong `reduce(event log)` ra bảng điểm. Bảng điểm sau tie-break **y hệt** bảng điểm trước tie-break.
3. **Độ ưu tiên: chỉ sắp trong nhóm BẰNG ĐIỂM.** Thứ hạng là `f(điểm, các event tie-break)`, trong đó vế sau chỉ được phép sắp thứ tự **bên trong** một nhóm cùng điểm. Nó **không bao giờ** đảo được thứ tự hai người khác điểm.
4. **Hoàn nguyên được, bằng đúng cơ chế chung** — vòng `TIE_BREAK` xong thì trận về **`LOBBY`**, chưa niêm phong. Muốn gỡ kết quả thì **bỏ vòng `TIE_BREAK`** như bỏ bất kỳ vòng nào khác (`QĐ-034`). Không có cơ chế hoàn nguyên riêng cho vòng này.
5. **Một event tie-break chỉ CÒN HIỆU LỰC khi nhóm của nó vẫn đang bằng điểm** và vẫn ở đúng `position`, đo tại **mốc đọc**. Không còn thoả ⇒ event **mất đối tượng**, tự động không áp dụng — không xoá, không đánh dấu vô hiệu, không cảnh báo. Vì thế event mang thêm `scoreAtResolution`.

**Vì sao không cộng 1 điểm cho người thắng.** Phương án *"+1đ"* từng được cân nhắc và bị loại. Nó có ba ưu điểm thật — nằm gọn trong mô hình `QĐ-011`, tự khử mọi tình huống hoà, và giữ thứ hạng là hàm của **một** nguồn duy nhất. Nhưng nó hỏng ở bốn chỗ:

- **Nó sửa LUẬT chứ không sửa mô hình dữ liệu.** `QĐ-055` chốt *"không cộng điểm"* với lý do đọc thẳng từ luật gốc.
- **Biên bản nói dối.** Bảng điểm cuối in `101 – 100`, một con số **chưa từng xảy ra trên sân khấu**. Cả ý nghĩa của vòng này là *"hai người bằng điểm"*.
- **Đẻ ra hoà mới.** Với `tieBreakPositions = [1,2]`, nhóm vị trí 2 đang ở 99 thắng tie-break rồi lên 100 — bằng nhóm vị trí 1 vừa phân định xong.
- **`+1` là số ma** trong một hệ mà mọi giá trị điểm đều là bội của mức và `scoringUnit` cấu hình được; và ở nhánh bốc thăm nó thành *"trúng thăm được 1 điểm"*.

**Vì sao chốt `TIE_BREAK` → `LOBBY`, không thẳng `FINISHED`.** Hai tài liệu từng nói ngược nhau: `GR-023` C1 và `GR-025` C2 ghi *về `LOBBY`*, còn `STATE-007`, `STATE-016`, `T-017`, `T-019` ghi *thẳng `FINISHED`*. Chọn **`LOBBY`** vì nó giữ được **cửa sửa sai cho đúng cái vòng quyết định người vô địch**: `FINISHED` niêm phong ngay, nên một cú chấm nhầm ở câu tie-break là chung cục, không đường gỡ. Giá phải trả là **hai** cú bấm Chốt trận thay vì một, cộng một mệnh đề guard — và guard đó **không phải luật mới**, nó suy ra thẳng từ vế 3.

**Hai hệ quả của `LOBBY`, và cách vế 5 giải cả hai.**

- **Vòng lặp tái nhập.** Tie-break không đổi điểm ⇒ cú Chốt trận thứ hai lại thấy nhóm hoà cũ và lại vào `TIE_BREAK`. **Giải:** `GR-022` **bỏ qua** nhóm đã có `TIE_BREAK_RESOLVED` **còn hiệu lực** ⇒ đóng sổ theo thứ hạng đã phân định.
- **Admin sửa điểm sau tie-break** (`QĐ-035` mở ở `LOBBY`) ⇒ nguy cơ *"người thắng tie-break lại thua điểm"* mà `TERM-038` khẳng định không thể có. **Giải:** sửa điểm làm nhóm không còn bằng điểm ⇒ event **mất đối tượng** ⇒ phép phân định chạy lại trên bảng điểm mới. Đây là hành vi **đúng**, không phải ca lỗi: điểm mới là điểm đúng, thứ hạng phải theo nó.

**Ba ca biên đã kiểm.** Sửa điểm làm **hết hoà** ⇒ đóng sổ theo điểm · sửa điểm làm **hoà nhóm khác** ⇒ vào `TIE_BREAK` lần hai, tiêu thêm 3 câu *(kho dư 12 câu ⇒ tối đa 4 lần, cửa vào vòng vẫn kiểm như thường)* · sửa điểm rồi **sửa ngược lại** ⇒ event **sống lại**, vì tiêu chí là *trạng thái hiện tại* chứ không phải *đã từng bị đụng* — nhất quán với `QĐ-011`.

**Hệ quả.**

- **Vòng Câu hỏi phụ về `LOBBY`, không về `FINISHED`** — đích của `GR-023` C1, `GR-025` C2, `STATE-007`, `STATE-016`, `T-017`, `T-019`. Đóng sổ cần một cú `EVENT-007` **thứ hai**.
- **Nút Chốt trận không phải "đúng một lần trong đời một trận"**: nó tắt trong lúc một vòng đang chạy *(gồm `TIE_BREAK`)* và **sống lại khi trận về `LOBBY`**. *"Một chiều"* nghĩa là mỗi cú bấm chỉ được phân giải một lần. Cú bấm thứ hai có guard riêng — `GR-022` C7.
- **Gỡ một kết quả tie-break đi qua bỏ vòng `TIE_BREAK`**, không qua hoàn nguyên (`GR-028`) hay điều chỉnh thủ công (`GR-029`): hai đường đó là đường **điểm**, mà vòng này không sinh điểm.
- **Sau khi trận `FINISHED` thì hết cửa** — niêm phong áp cho kết quả tie-break y như mọi thứ khác (`QĐ-037`).
- **`TERM-021` có `TIE_BREAK_RESOLVED`** trong danh sách loại event đã đặt tên.
- **Nhánh bốc thăm không phải làm lại gì**: `EVENT-027` *(xác nhận kết quả bốc thăm)* là cái sinh ra `TIE_BREAK_RESOLVED` với `method = 'random-draw'`. Các lần bốc trước vẫn nằm nguyên trong log theo `QĐ-011`.

*Nguồn*: `[CHỦ DỰ ÁN]`

---

### QĐ-152 — Dấu Đúng/Sai trước cú bấm CHỐT CÂU là lựa chọn tạm, sửa tự do

**Quyết định.** Ở **hai vòng chấm theo lô** — Tăng tốc và câu hàng ngang VCNV — dấu Đúng/Sai admin đặt cho từng ghế là **lựa chọn tạm**: sửa lại được **không giới hạn số lần** cho tới cú bấm **chốt câu**. Sự kiện điểm chỉ sinh **tại** cú bấm đó. Sau chốt câu thì **không có** đường đổi phán quyết của một người; sửa sai đi qua **điều chỉnh điểm thủ công**.

**Vì sao đây không phải luật mới.** Nó là hệ quả bắt buộc của hai mệnh đề đã có: `STATE-005` §Cấm khai *"một câu = **MỘT** event cho toàn bộ bảng"*, và ghi chú của chính state đó khai *"cú bấm **chốt câu** **chính là** phán quyết"*. Nếu event chỉ sinh tại chốt câu thì dấu đặt trước đó **chưa phải phán quyết** — nên nó sửa được là tính chất cấu trúc, không phải một quyền được cấp thêm.

**Vì sao vẫn phải ghi.** `INV-009` đang phát biểu mệnh đề này như một **suy luận** từ `GR-013` §Bấm trùng và `GR-008` §Thứ tự đánh giá, mà hai chỗ đó chỉ nói về mốc **sau** chốt câu và về thứ tự ba bước — không chỗ nào phát biểu quyền sửa tự do. Một bất biến đứng trên suy luận là chỗ dễ bị lật khi có người đọc lại nguồn.

**Vì sao KHÔNG đặt giới hạn số lần sửa.** Giới hạn sẽ là một **luật mới**, không phải một phép làm rõ: nó cần một con số không nguồn nào hàm ý, và nó chống một hành vi chưa ai chỉ ra là có hại. Admin sửa dấu nhiều lần trước khi chốt là **đang cân nhắc**, đúng mô hình `QĐ-001` — máy giữ sự kiện, người phán quyết.

**Không đổi gì.** Mốc chốt câu vẫn là mốc khép ở hai vòng này · `INV-009` vẫn đúng ở vế *"một câu chỉ khép một lần"* · lịch sử các bản đã gửi vẫn không xoá.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-013`, `QĐ-014`, `QĐ-053`, `QĐ-059` · `INV-009`, `STATE-005`, `GR-008`, `GR-013`

### QĐ-173 — Ghế bỏ thi KHÔNG xếp hạng

**Quyết định.** Ghế bỏ thi (`QĐ-105`) **không nhận thứ hạng**. Ở mọi bảng có cột hạng, cột đó ghi **"—"** cho ghế bỏ thi; ghế bỏ thi **đứng cuối bảng** và **không bao giờ đồng hạng** với một ghế có người thi. Nó vẫn hiện trên bảng điểm với điểm **0**.

**Vì sao.** Ghế bỏ thi là ghế **không có người**, tồn tại chỉ để luật 4 ghế chạy nguyên (`QĐ-105`). Xếp nó như một ghế 0đ thì — vì điểm được phép âm (`QĐ-012`) — một thí sinh thật âm điểm sẽ đứng **dưới** một ghế trống, và một thí sinh thật 0đ sẽ **đồng hạng** với nó. Cả hai ca đều ghi vào biên bản một kết quả mà không ai thi.

**Hệ quả.**

- **Viết lại vế 3 của `QĐ-105`.**
- Thứ hạng của người thi tính **trên tập ghế có người**; ghế bỏ thi không chiếm bậc nào.
- Phép tìm nhóm hoà cần phân định vẫn **chỉ xét ghế hoạt động** (`GR-022`).

**Không đổi gì.** Ghế **bị vô hiệu hoá giữa trận** vẫn ở trên bảng xếp hạng như cũ (`GR-036` C5) — mục này chỉ nói về ghế bỏ thi, đặt từ trước cú bấm bắt đầu trận.

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026: "không xếp hạng: cột hạng ghi '—', đứng cuối bảng, không bao giờ đồng hạng với người thi")* · nền: `QĐ-012`, `QĐ-105` · `GR-022`, `GR-036` C5b

### QĐ-177 — Khởi động lại server giữa trận ⇒ DỰNG LẠI trận từ nhật ký sự kiện

**Quyết định.** Khi tiến trình server khởi động lại trong lúc một trận **chưa đóng sổ**, hệ thống **dựng lại trạng thái trận từ nhật ký sự kiện** của trận đó, thay vì coi trận đang chạy là mất.

**Vì sao.** Điểm đã là **hàm tất định** của nhật ký sự kiện (`QĐ-011`, `GR-028`), nên nhật ký là nguồn đủ để dựng lại. Câu hỏi còn mở ở `tech-stack.md` §4 #6 chỉ là có dùng nguồn đó hay chấp nhận mất trận; chủ dự án chọn dựng lại.

**Hệ quả.**

- `tech-stack.md` §4 #6 có câu trả lời.
- Phát lại **không bốc lại** kết quả ngẫu nhiên: kết quả bốc đã là event trong log (`QĐ-103`).
- **Viết lại vế "server sập" của `QĐ-070`**: ranh giới đã chấp nhận là mất **phần event chưa ghi bền**, không phải mất trận.

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026: "dựng lại trận từ nhật ký event")* · nền: `QĐ-011`, `QĐ-103` · `GR-028`


# D. Hai mode trả lời

### QĐ-016 — Hai mode; SÂN KHẤU là mặc định và là mode luật được đặc tả theo

**Quyết định.**

| Mode | Nội dung |
|---|---|
| **Sân khấu** *(mặc định)* | Thí sinh **đọc** đáp án; máy chỉ dùng để **giành quyền trả lời** |
| **Nhập liệu** | Thí sinh **gõ** đáp án |

Luật được viết theo **mode sân khấu**; mode nhập liệu là **biến thể**.

**Hệ quả ngược trực giác.** Mode sân khấu **không** làm nhẹ yêu cầu phần cứng — VCNV và Tăng tốc vẫn buộc gõ máy (`QĐ-018`), nên mỗi thí sinh vẫn cần thiết bị nhập liệu đầy đủ.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-017 — Mode đặt ở cấp CONTEST, một giá trị chung cho mọi vòng

**Quyết định.** Một contest **không trộn** hai mode.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-018 — VCNV và Tăng tốc LUÔN gõ máy

**Quyết định.** Ở **Tăng tốc**, không có mode. Ở **VCNV**, đáp án hàng ngang và câu ô trung tâm **luôn gõ máy**; mode chỉ đổi **cách chọn hàng ngang**, còn đáp án Chướng ngại vật thì **theo mode**.

**Vì sao.** Luật gốc nói thẳng *"các thí sinh trả lời bằng máy tính"* ở hai vòng này. Phát biểu đó **được giữ nguyên, không bị ghi đè** — không có mâu thuẫn với nguồn.

*Nguồn*: `[LUẬT GỐC]`

### QĐ-019 — Chủ thể thao tác đi theo MODE, một đường vào cho mỗi mode

**Quyết định.** Áp cho **chọn hàng ngang**, **chọn gói Về đích**, và **đặt Ngôi sao hy vọng**:

| Mode | Ai thao tác |
|---|---|
| **Sân khấu** | Thí sinh **nói miệng**, **admin bấm**. Máy thí sinh **không render** nút đó |
| **Nhập liệu** | **Thí sinh** tự bấm; admin **không** chọn thay |

**Vì sao.** Hai đường vào song song cho cùng một thao tác tạo ra tranh chấp không có trọng tài. Một mode, một đường.

**Hai ngoại lệ có chủ ý.**
1. **Chọn gói Về đích, mode nhập liệu** vẫn giữ fallback admin chọn hộ `20/20/20` khi thí sinh không chọn kịp — luật cần một đường thoát để lượt thi không tắc, còn chọn hàng ngang thì không có mốc "quá hạn" tương đương.
2. **Chọn hàng ngang, mode nhập liệu** có **dialog xác nhận trên máy thí sinh** — ngoại lệ duy nhất của `QĐ-005`. Xác nhận xong thì khoá nút chọn; khoá là **tạm**, admin bấm No thì mở lại. Dialog này **không thay thế** bước admin duyệt: dialog chống bấm nhầm, admin duyệt là phán quyết.

*Nguồn*: `[CHỦ DỰ ÁN]`

---

# E. Tín hiệu và hàng đợi

### QĐ-020 — Mọi tín hiệu vào hàng đợi; KHÔNG có cơ chế drop

**Quyết định.** Mọi tín hiệu của thí sinh vào hàng đợi theo **server timestamp**. Khái niệm *"drop tín hiệu"* đã bị loại khỏi hệ thống. **Hàng đợi đang hoạt động** reset sau mỗi **vòng** rồi tái sử dụng; **lịch sử tín hiệu KHÔNG BAO GIỜ xoá**.

**Vì sao.** Lịch sử đầy đủ là van thoát thay cho grace (`QĐ-006`) — admin xem lại được và can thiệp được khi có sự cố.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-021 — Hàng đợi chỉ CHẶN ở VCNV

**Quyết định.**

| Vòng · tín hiệu | Chặn |
|---|---|
| **VCNV** — chọn hàng ngang, *"Mở chướng ngại vật"* | **CÓ** — admin duyệt Yes mới có hiệu lực |
| Khởi động lượt chung — chuông | Không |
| Về đích — cướp quyền 5 giây | Không |
| Câu hỏi phụ — chuông | Không |

**Tiêu chí.** Tín hiệu **một chiều, hậu quả nặng, không bị ép thời gian** ⇒ chặn. Tín hiệu **đua tốc độ, cửa sổ chặt** ⇒ không chặn, server phân xử ngay; hàng đợi chỉ là lưới an toàn.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-022 — Từ chối một tín hiệu KHÔNG làm thí sinh mất lượt

**Quyết định.** Admin bấm No ⇒ tín hiệu kế tiếp lên, và ghế bị từ chối **giữ nguyên lượt** của mình. Ở mode nhập liệu, nút chọn của ghế đó **mở lại**.

**Vì sao.** Đây là cơ chế sửa lỗi bấm nhầm của thí sinh (`QĐ-005`). Nếu reject làm mất lượt thì nó thành hình phạt, và admin sẽ ngại dùng.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-023 — Chuông chỉ nhận cú nhấn chuột và tự khoá ngay khi bấm

**Quyết định.** **Không gán hotkey** cho chuông — tránh bấm nhầm khi đang gõ đáp án. Chuông chỉ nhận **chuột**, và tín hiệu phát tại **cú nhấn xuống**, không chờ cú nhả (`QĐ-164`). Nút tự khoá **ở frontend, trước khi gửi**. Nút *"Mở chướng ngại vật"* của VCNV **được xếp là chuông** ⇒ cũng chỉ nhận cú nhấn chuột, cũng tự khoá. Điều kiện **gỡ** khoá theo `QĐ-111`: chuông thường gỡ khi câu kết thúc; nút *"Mở chướng ngại vật"* có hạn mức **một PHÁN QUYẾT Đúng/Sai cho cả vòng** — tín hiệu bị **từ chối** hoặc bị chấm **Huỷ kết quả** không tiêu hạn mức, và nút **mở lại**.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-164 — Chuông phát tín hiệu tại cú NHẤN XUỐNG, không chờ cú nhả

**Quyết định.** Chuông — và nút *"Mở chướng ngại vật"*, vốn được xếp là chuông (`QĐ-023`) — phát tín hiệu **ngay tại cú nhấn xuống** nút chính của chuột. Hệ thống **không** chờ cú nhả nút như một cú *click* thông thường. Vẫn **không** có phím nào kích hoạt chuông.

**Vì sao.** Một cú *click* chỉ hoàn tất khi người chơi **nhả** nút. Khoảng thời gian giữ nút — vài chục tới hơn trăm mili-giây, khác nhau theo từng người — vì thế bị cộng vào trước khi tín hiệu rời máy, trong khi chênh lệch quyết định thắng thua giữa hai thí sinh đua chuông thường chỉ vài chục mili-giây. Thứ tự chuông phải đo **phản xạ**, không đo thói quen giữ chuột. Phát tại cú nhấn xuống loại bỏ biến số đó.

**Phương án bị loại.** *Giữ cú click*: mất đi khả năng *"nhấn nhầm rồi kéo chuột ra ngoài để huỷ"* là cái giá chấp nhận được, vì phía thí sinh vốn **không có đường rút lại** một thao tác đua tốc độ — *"thí sinh tự chịu trách nhiệm sai lầm của mình"*.

**Hệ quả.** Đặc tả phát biểu chuông là *"chỉ nhận cú nhấn chuột"* (`GR-034`, `PRD-REQ-064`) · cú nhấn phải là nút chính của chuột; cú nhấn chuột phải, chuột giữa hay thao tác bàn phím **không** phát chuông · quyết định này **không** mở chuông cho màn cảm ứng.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-023` · `NFR-01`

### QĐ-024 — Tín hiệu đến sau khi đã có người giành quyền: ghi nhận nhưng TRƠ

**Quyết định.** Tín hiệu vẫn vào lịch sử kèm timestamp, nhưng **không** đổi người giữ quyền và **không** sinh hệ quả nào.

**Vì sao.** *Trơ* khác *drop*: drop là mất dấu, trơ là có dấu mà không có hiệu lực. Lịch sử trơ chính là căn cứ để admin can thiệp khi có tranh chấp.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-111 — Khoá nút chuông gắn với PHÁN QUYẾT, không gắn với câu hay vòng

**Quyết định.** Nút chuông vẫn **tự khoá ngay tại cú bấm**, ở frontend, trước khi gửi — vế này của `QĐ-023` **không đổi**. Cái đổi là điều kiện **GỠ khoá**, và nó tách theo loại nút:

| Loại nút | Gỡ khoá khi |
|---|---|
| **Chuông thường** — Khởi động lượt chung · cướp quyền Về đích · Câu hỏi phụ | **câu kết thúc** ⇒ gỡ cho mọi ghế |
| **"Mở chướng ngại vật"** | khoá chỉ thành **vĩnh viễn trong lần chạy vòng** khi tín hiệu đã đi qua một phán quyết **Đúng** hoặc **Sai**. Bị admin **từ chối** hoặc bị chấm **Huỷ kết quả** ⇒ **mở lại**, ghế bấm lại được trong cùng vòng |

Hạn mức *"một lần đoán, sai thì loại"* của luật gốc đếm theo **PHÁN QUYẾT**, **không** theo cú bấm.

**Vì sao.** Hai mục đích khác nhau bị gộp vào một cơ chế: **chống một cú bấm run tay thành hai tín hiệu** *(mục đích thật của `QĐ-023`)*, và **đánh dấu ghế đã tiêu lượt**. Quyết định này tách chúng ra.

Hai nhánh Đúng/Sai **tự** cưỡng chế hạn mức mà không cần khoá: chấm **Đúng** ⇒ vòng kết thúc, nút biến mất cho **mọi** ghế (`GR-009` C10); chấm **Sai** ⇒ ghế mang cờ *bị loại*, máy ghế đó **không hiển thị gì** (`GR-009` C9, `STATE-022`). Khoá vĩnh viễn vì thế chỉ **thừa ra** ở đúng nhánh **Huỷ kết quả** — nhánh mà `GR-009` C6b nói thẳng là *"thí sinh **KHÔNG bị loại**"*.

**Huỷ kết quả tiêu TÍN HIỆU, không tiêu QUYỀN của ghế.** `GR-009` C6b khai *"tín hiệu sang **đã xử lý**"*, và `INV-006` đòi mọi tín hiệu đã tới server đều có outcome và ở lại lịch sử. Cùng lập luận cho cú **bấm No**: `GR-009` C8 đã hứa *"thí sinh không mất lượt"*, và lời hứa đó là suông nếu nút không mở lại — y hệt lập luận `GR-007` C2 đã dùng cho nút chọn hàng ngang.

**Chứng cứ trong nguồn.** `GR-032` §Kích hoạt tay khai tập ứng viên gồm *"ghế **vừa bị Huỷ kết quả** ở chính câu/vòng đó *(được đưa lại, tức **nhận lượt thứ hai**)*"* — nguồn **đã** cho ghế đó một lượt thứ hai, chỉ khác là qua đường admin kích hoạt tay. Quyết định này cho ghế **tự bấm lại**; cùng nguyên tắc `QĐ-061`, khác đường vào.

**Hệ quả cần biết, không phải luật mới.** `GR-009` C7 chốt băng điểm theo **số hàng ngang đã hỏi tại mốc admin xác nhận**. Ghế bấm lại sau một cú Huỷ kết quả được xác nhận ở mốc **muộn hơn**, nên băng của lần sau có thể **thấp hơn** lần đầu *(60 → 50 → 40…)*. Đây là hệ quả tự nhất quán của `GR-009`, nêu ra để không ai đọc băng tụt thành lỗi.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-114 — Outcome của một tín hiệu phải được báo về CHÍNH MÁY ĐÃ PHÁT

**Quyết định.** `INV-006` *(mọi tín hiệu đã tới server đều có outcome)* kéo theo một **nghĩa vụ hiển thị**: outcome đó MUST được báo về **chính máy đã phát tín hiệu**, không chỉ về màn admin.

Phương tiện là **nhãn trên chính nút vừa bấm**, theo nhóm *mờ kèm nhãn* của `QĐ-112` — **không** dùng lớp phủ hay toast riêng. Nhãn phân biệt ít nhất ba kết cục: **đã giành quyền** · **thua tốc độ, tín hiệu trơ** · **đang chờ admin duyệt**.

Việc báo này **không đổi trạng thái nào của luật**: tín hiệu trơ vẫn không đổi người giữ quyền, không mở lại chuông, không gián đoạn đồng hồ.

**Vì sao.** Một ghế bấm chuông rồi thấy nút khoá mà không có tín hiệu nào khác thì **không phân biệt được** ba tình huống hoàn toàn khác nhau — *"tôi giành được quyền"*, *"tôi thua tốc độ"*, *"máy tôi mất kết nối"*. Mục tiêu của EPIC-008 là *"thí sinh luôn biết mình đang ở đâu"*, và `INV-006` chỉ có nghĩa với **admin** nếu outcome không bao giờ đi ngược về người phát.

**Vì sao không dùng lớp phủ.** Thêm một lớp phủ là thêm một thứ **che màn thi đấu đúng lúc căng nhất**, và nó phình `STATE-033`…`STATE-040` thêm một trạng thái chỉ để nói một câu mà cái nhãn đã nói được. Nút lúc đó **vốn đã** phải mang nhãn theo `QĐ-112`.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-025 — Hai tín hiệu cùng mốc thời gian: hàng đợi tự quyết

**Quyết định.** Bằng nhau tới **millisecond** thì thứ tự do hàng đợi quyết định, không có quy tắc phá hoà nào thêm.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-026 — Đặt Ngôi sao hy vọng ở mode nhập liệu KHÔNG cần admin duyệt

**Quyết định.** Tín hiệu có hiệu lực **ngay** khi tới — Về đích là vòng hàng đợi không chặn (`QĐ-021`).

**Vì sao.** Cụm *"admin duyệt Yes/No"* trong tài liệu cũ là **lỗi diễn đạt** mô tả **mode sân khấu**, nơi admin **là người bấm** nên khái niệm *"duyệt tín hiệu"* không tồn tại. Về sau bị đọc thành *"admin duyệt tín hiệu của thí sinh"*, tạo ra một mâu thuẫn không có thật.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-104 — Admin KÍCH HOẠT TAY một tín hiệu chuông khác khi người giữ quyền bị Huỷ kết quả

**Quyết định.** Khi người đang giữ quyền trả lời bị chấm **Huỷ kết quả**, admin **kích hoạt tay** được **một tín hiệu chuông bất kỳ còn hiệu lực** trong hàng đợi để người phát tín hiệu đó thành người giữ quyền mới. Sáu vế:

1. **Phạm vi** — áp cho **mọi vòng có giành quyền bằng chuông**: Khởi động lượt chung · cướp quyền Về đích · Câu hỏi phụ · **và tín hiệu *"Mở chướng ngại vật"* của VCNV** *(nút này được xếp là chuông — `QĐ-023`)*.
2. **Trigger** — chỉ phán quyết **Huỷ kết quả**. Chấm **Sai** giữ nguyên số học của luật gốc và **không** mở đường kích hoạt.
3. **Ứng viên** — đúng hai nhóm: tín hiệu **trơ chưa từng được xử lý** (`QĐ-024`), và ghế **vừa bị chấm Huỷ kết quả** ở chính câu đó *(hoặc chính vòng đó ở VCNV)* — tức admin đưa lại được chính người vừa bị huỷ, cho họ lượt thứ hai. **Không** phải ứng viên: ghế **bị loại** khỏi vòng VCNV, và ghế đang bị **vô hiệu hoá**. Tín hiệu phải còn hiệu lực với **đích** của nó — cùng một **câu** ở ba vòng chuông, cùng một **vòng** ở VCNV.
4. **Chọn lệch thứ tự** — hệ thống **khuyến nghị** tín hiệu sớm nhất chưa xử lý, nhưng admin chọn ứng viên khác được. Lệch khuyến nghị ⇒ **dialog cảnh báo lệch luật Yes/No**, nêu rõ ghế bị vượt và thứ tự gốc, **không** bắt nhập lý do. Đây là cảnh báo hạng thường của `QĐ-002`, **không** phải hạng phá huỷ.
5. **Ba tham số** — **đồng hồ**: cấp lại **trọn** cửa sổ suy nghĩ của vòng, tính từ mốc admin bấm kích hoạt *(Khởi động lượt chung 3 giây · Câu hỏi phụ 15 giây cố định · Về đích và tín hiệu Chướng ngại vật không có đồng hồ trả lời riêng nên không mở cửa sổ nào)*. **Số lần**: bám theo **đích** — **một lần cho mỗi CÂU** ở ba vòng chuông; **một lần cho mỗi phán quyết Huỷ kết quả** ở VCNV, chuỗi chỉ dừng khi hàng đợi tín hiệu Chướng ngại vật của vòng đã cạn, **không** có trần tổng. **Hình phạt**: **y hệt** người giành quyền bình thường của vòng đó — không có bảng điểm riêng cho người được kích hoạt.
6. **Mốc câu khép lùi** — câu chỉ khép sau khi người được kích hoạt **đã được chấm**, hoặc cửa sổ vừa cấp lại đã đóng và admin đã chốt câu. Trước mốc mới đó **không** công bố đáp án.

**Vì sao.** `QĐ-020` cấm cơ chế drop và `QĐ-024` giữ tín hiệu thua tốc độ ở trạng thái **trơ** — dữ liệu đã nằm sẵn đó, có thứ tự, có timestamp. Cụm *"hàng đợi vẫn ghi thứ tự để admin can thiệp khi có sự cố"* vốn là **lời hứa chưa có cơ chế**: nó nói admin can thiệp được nhưng không nói bằng đường nào. Mục này là cơ chế đó.

*Huỷ kết quả* được chọn làm trigger duy nhất vì nó **đã** mang nghĩa *"lượt này coi như không xảy ra"* (`QĐ-061`). Mở thêm cho *Sai* sẽ biến một câu thành chuỗi nhiều người cướp liên tiếp — luật gốc chỉ có **một** người giành quyền cho mỗi câu, và số học của `−5`, `−½ giá trị câu` viết cho đúng một người.

**Vì sao cho chọn tuỳ ý thay vì ép đúng thứ tự.** Ép thứ tự sẽ là một **chặn cứng thứ tư**, trái `QĐ-003`. Mẫu đúng là mẫu đã dùng cho thứ tự lượt Về đích: máy khuyến nghị, admin quyết, lệch thì cảnh báo (`QĐ-002`). `QĐ-025` và quy tắc FIFO thuần **không** bị đụng — chúng chi phối **thứ tự xử lý bình thường** của hàng đợi; đây là **can thiệp ngoại lệ của người**, hiện rõ trên màn điều khiển và vào nhật ký. Lệnh cấm *"đừng thêm tiêu chí ưu tiên thí sinh không quan sát được"* nhắm vào **quy tắc máy ẩn**, không nhắm vào một quyết định của admin.

**Vì sao ghế bị loại KHÔNG phải ứng viên.** Loại khỏi vòng là hệ quả của một phán quyết đã hoàn tất (`QĐ-057`); kích hoạt tay là đường sửa **một cú bấm nhầm chưa ngã ngũ**, không phải đường gỡ một phán quyết đã xong. Muốn gỡ thì đi cửa **bỏ vòng** hoặc **cộng tay** (`QĐ-035`, `QĐ-011`).

**Hệ quả.**

- Tín hiệu *"Mở chướng ngại vật"* nhận **lựa chọn phán quyết thứ ba là Huỷ kết quả** — trước đó chỉ có Đúng/Sai. Đây là đường để admin khép một tín hiệu **đã xác nhận** mà **không loại** thí sinh; nó **không** sinh điểm cho ai, và băng điểm vẫn chốt tại **mốc admin xác nhận** tín hiệu được kích hoạt (`QĐ-052`).
- `INV-009` *"một câu đúng MỘT phán quyết"* phải đọc là ***"một câu KHÉP một lần"***, không phải *"mỗi câu một cú bấm chấm"* — vì Về đích vốn đã chấm người thi chính rồi chấm người cướp, và một câu hàng ngang VCNV chấm **từng** thí sinh. Đơn vị chống trùng của một phán quyết là bộ ba *(câu, thí sinh, loại phán quyết)*.
- Đây là **biến thể ngoài luật gốc O26** — luật gốc chỉ có một người giành quyền cho mỗi câu. Ghi vào `traceability.md` §Biến thể ngoài luật O26.

*Nguồn*: `[CHỦ DỰ ÁN]` · vế trơ: `QĐ-024` · vế không-drop: `QĐ-020` · vế cảnh báo ép được: `QĐ-002`, `QĐ-003`

---

# F. Đồng hồ và mốc thời gian

### QĐ-027 — Mọi mốc của MC ánh xạ thành MỘT cú bấm của admin

**Quyết định.**

| Mốc trong luật gốc | Sự kiện hệ thống |
|---|---|
| *"MC đọc xong câu hỏi"* | Admin bấm **start timer** |
| *"hiệu lệnh của người dẫn chương trình"* (Câu hỏi phụ) | Admin **bấm** — admin là người **nghe** hiệu lệnh |
| *"câu hỏi được đọc lên **hoặc** hiện lên màn hình"* (đóng cửa sổ NSHV) | Admin bấm **hiển thị câu hỏi** — mốc đến trước |
| *"MC công bố đáp án"* | Admin bấm **mở đáp án** (`QĐ-048`) — **không** phải mốc cắt; `hạn chót` là hạn nhận bài duy nhất (`QĐ-110`) |

**Vì sao.** Hệ quả trực tiếp của `QĐ-001`: máy không quan sát được sân khấu, admin là cảm biến.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-028 — "Hiển thị câu hỏi" và "start timer" là HAI thao tác, thứ tự cố định

**Quyết định.** Không gộp được. Hiển thị trước, start timer sau.

**Vì sao.** Gộp lại là **phá luật**: khoảng giữa hai mốc chính là lúc MC đọc, và hai thứ sống trong khoảng đó — cửa sổ chuông của Khởi động lượt chung, và mốc đóng cửa sổ Ngôi sao hy vọng. Gộp thì cửa sổ chuông co lại đúng bằng thời gian suy nghĩ, còn cửa sổ NSHV mất mốc đóng.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-029 — Biên thời gian là biên ĐÓNG

**Quyết định.** Tới **đúng** mốc hạn là **hợp lệ**. Bản quá hạn **không bị máy loại thẳng** — nó vào lịch sử màn admin, **tô đỏ**, admin quyết.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-030 — Đồng hồ khoá THÍ SINH, không khoá ADMIN; và không bao giờ đóng băng

**Quyết định.** Hết giờ thì ô nhập của thí sinh khoá, nút chấm của admin **không** khoá. Một cửa sổ thời gian đã mở thì **chạy hết theo server time** — hệ thống không tự dừng ở bất kỳ ngưỡng nào, kể cả khi có người mất kết nối, và **không thao tác nào đóng băng đồng hồ**.

**Hai ngoại lệ tường minh của vế thứ nhất.** Nút **start timer** tự khoá sau lần bấm đầu; và ở vòng thí sinh **gõ đáp án**, nút **chấm** khoá tới **`hạn chót + padding`** — tới khi **cửa sổ giữ bản tới muộn** đã đóng; riêng vòng **Khởi động** mở ngay tại **`hạn chót`** (`QĐ-109`) — tránh chấm khi thí sinh còn đang sửa.

**Phân biệt KHÉP với ĐÓNG BĂNG.** Bất biến này cấm **đóng băng** — giữ đồng hồ lại rồi thả ra, vì thời gian đã trôi thì không lấy lại được. Nó **không** cấm một cửa sổ **kết thúc sớm** khi lý do tồn tại của nó đã hết (`QĐ-031`, `QĐ-034`).

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-031 — Tín hiệu KHÔNG GIÀNH QUYỀN không đụng đồng hồ; tín hiệu GIÀNH QUYỀN thì khép cửa sổ

**Quyết định.**

| Loại tín hiệu | Tác động lên đồng hồ |
|---|---|
| **Không giành quyền** — bài làm VCNV, *"Mở chướng ngại vật"* | **Không đụng gì.** Thứ bị hoãn là **việc HIỂN THỊ**, không phải thời gian |
| **Giành quyền, Khởi động lượt chung** | **Thay** bằng đồng hồ mới: 3 giây tính từ mốc giành được quyền |
| **Giành quyền, Câu hỏi phụ** | **Khép** cửa sổ 15 giây ngay tại timestamp của tín hiệu; **không** chạy tiếp, **không** có đồng hồ thay thế |

**Vì sao vế thứ ba.** Luật đã chốt *trả lời sai ⇒ cả nhóm sang câu kế*, nên sau khi một người giành quyền thì **không còn ai được bấm nữa** — đếm tiếp là đếm cho một cửa sổ đã hết đối tượng.

**Phương án bị loại.** Tiền lệ Athena *dừng rồi chạy tiếp từ chỗ dừng*. Nó **đúng với luật của Athena** — ở đó câu **vẫn mở** cho những người còn lại thử tiếp. KnowledgeDome chọn luật ngược theo đúng luật gốc, nên hành vi đồng hồ buộc phải khác.

**Không có đồng hồ trả lời riêng ở Câu hỏi phụ.** Luật gốc **im lặng có chủ ý**: nó nói rõ *"tính từ lúc giành được quyền"* ở Khởi động lượt chung và *"suy nghĩ **và trả lời**"* ở Về đích, nhưng ở Câu hỏi phụ chỉ ghi *"Thời gian suy nghĩ cho mỗi câu hỏi là 15 giây"* — và **không** có chế tài cho việc bấm chuông rồi im lặng. Ba chỗ vắng cùng lúc không phải sót. Bấm rồi im ⇒ admin chấm Sai ⇒ sang câu kế.

*Nguồn*: `[LUẬT GỐC]` + `[CHỦ DỰ ÁN]`

### QĐ-109 — CỬA SỔ GIỮ BẢN TỚI MUỘN, để admin còn phán quyết Đúng/Sai trên nó

**Quyết định.** Nút gửi trên máy thí sinh tắt **đúng tại hạn chót**, ở **mọi** vòng — không đâu có thêm một giây thao tác nào. Sau hạn chót, server vẫn **giữ** một bản gửi tới trong khoảng `(hạn chót, hạn chót + padding]` và **tô đỏ** nó là **quá hạn**, để nó còn đi qua **phán quyết Đúng/Sai** của admin. Quá mốc đó, server **từ chối** — bản ấy không còn là đối tượng chấm được.

`padding` là **cấu hình luật**, mặc định **5 giây**. Ở vòng **Khởi động** **không có biên trên**: bản tới muộn bao nhiêu cũng được giữ và chấm được.

**Nút chấm và nút *chốt câu* ở kênh gõ chỉ mở từ `hạn chót + padding`** — tức khi không còn bản nào có thể tới nữa. Riêng Khởi động mở ngay tại **hạn chót**, không chờ.

**Vì sao gọi là GIỮ, không gọi là "dung sai".** Chữ *dung sai* nghe như hệ thống **khoan nhượng** cho bản tới muộn — như thể nó được tha thứ và thành hợp lệ. Không phải: bản đó **vẫn là bản quá hạn**, vẫn tô đỏ, và số phận của nó vẫn do **admin phán quyết Đúng/Sai** như mọi bản khác. Thứ cửa sổ này bảo vệ là **quyền phán quyết**, không phải quyền của thí sinh. Đặt tên theo *dung sai* sẽ mời người đọc suy ra một sự khoan nhượng mà quy tắc không hề cấp.

**Vì sao cửa sổ này tồn tại.** Để **bảo vệ tính đúng đắn trước độ trễ mạng**. Một bản phát ra lúc `12,998` giây mà tới server lúc `13,040` là bản thí sinh gửi **kịp**; loại thẳng nó là phạt thí sinh vì đường truyền, và là **máy tự quyết** đúng chỗ `QĐ-001` giao cho người. `QĐ-029` đã chốt *"bản quá hạn không bị máy loại thẳng, admin quyết"* — mục này chỉ nêu **biên trên** của lời hứa đó, thứ `QĐ-029` để trống.

**Đây KHÔNG phải ân hạn, và ranh giới đó phải giữ.** `QĐ-006` nói mốc admin là **tuyệt đối, không cửa sổ ân hạn**. Cửa sổ này không phá điều đó vì nó **không cấp thêm thời gian thao tác** cho ai: nút gửi đã tắt, thí sinh không bấm được nữa, và bản tới trong cửa sổ **vẫn bị tô đỏ là quá hạn** chứ không thành hợp lệ. Đọc nó thành *"thí sinh được gửi thêm 5 giây"* là đọc sai, và là cách đọc duy nhất khiến nó chỏi `QĐ-006`.

**Vì sao nút chấm phải chờ cửa sổ đóng.** Ở **Tăng tốc** và **câu hàng ngang VCNV**, một câu sinh **một** sự kiện điểm cho **toàn bảng** tại cú bấm *chốt câu* (`QĐ-013`, `QĐ-053`). Nếu một bản chấm được còn tới sau cú bấm đó thì nó đòi **tính lại cả bảng**, mà `QĐ-014` cấm tính lại. Chờ cửa sổ đóng làm tình huống đó **bất khả thi về cấu trúc** thay vì phải viết một nhánh xử lý cho nó.

**Vì sao Khởi động được nới cả hai vế.** Vòng này chấm **từng người**, không có bảng chung nào để một bản tới muộn phá. Một bản tới sau khi admin đã chấm chỉ nằm trong lịch sử: nó không lật được phán quyết đã chốt (`QĐ-014`), và sửa sai vẫn đi qua điều chỉnh điểm tay. Ép Khởi động phải chờ 5 giây trước mỗi lần chấm là trả một cái giá thật cho một rủi ro không tồn tại — cửa sổ suy nghĩ ở đây chỉ **3 giây**.

**Hệ quả.**

- Bảng *Kênh trả lời* phải đổi mốc mở nút chấm từ *"hết giờ"* thành *"khi cửa sổ giữ bản tới muộn đã đóng"*, kèm ngoại lệ Khởi động.
- `padding` vào tập cấu hình luật của contest builder, mặc định 5 giây — **không hard-code**.
- Biên vẫn là **biên đóng** (`QĐ-029`): bản tới đúng mốc `hạn chót + padding` được giữ.
- **Quyền sở hữu đặc tả**: quy tắc *giữ hay từ chối một bản gửi* thuộc **engine** (EPIC-006); *mốc mở nút chấm* thuộc **màn điều khiển của admin** (EPIC-007).

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-110 — Khởi động KHÔNG có mốc cắt riêng; hạn chót là hạn nhận bài duy nhất

**Quyết định.** Bỏ mốc *"công bố đáp án"* với vai trò **mốc cắt** của vòng Khởi động. **Hạn chót của câu là hạn nhận bài duy nhất**, và bản được ghi nhận là bản hợp lệ **cuối cùng trước hạn chót**. Việc đưa đáp án lên màn hình đi qua **cú bấm mở đáp án chung** của admin (`QĐ-048`), **không** phải một mốc riêng của vòng đời câu.

Hệ quả về số mốc: một câu có tối đa **bốn** mốc bấm — **hiển thị câu · start timer · bắt đầu thực hành** *(chỉ câu thực hành)* **· phán quyết**.

**Vì sao.** Mốc cắt tạo ra **hai thứ cùng đóng một cửa** mà không cái nào thắng: hạn chót của đồng hồ, và cú bấm của admin. Nguồn còn thêm một vế thứ ba — *"chấm xong thì nút gửi khoá lại"* — nên thành **ba** mốc tranh nhau đóng cùng một cửa nhận bài. Không tổ hợp nào trong ba cái đó được quy định thứ tự, nên mọi hiện thực đều là một lựa chọn ngầm.

Bỏ mốc cắt giải xong bằng cách **xoá tranh chấp** thay vì xếp thứ tự cho nó: chỉ còn đồng hồ đóng cửa nhận bài, và việc **công bố** tách hẳn khỏi việc **chốt bản nào được tính**. Hai việc đó vốn khác nhau — `QĐ-048` đã cho admin toàn quyền mở đáp án bất cứ lúc nào, nên một mốc riêng chỉ để công bố là dư.

**Cái mất và vì sao chấp nhận được.** Mốc cắt là ánh xạ của *"MC công bố đáp án"* trong luật gốc. Bỏ nó **không** làm mất mốc đó trên sân khấu — MC vẫn công bố, admin vẫn bấm mở đáp án. Thứ bị bỏ chỉ là việc dùng cú bấm ấy làm **hạn nhận bài**, một vai mà đồng hồ đã đảm nhiệm.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-113 — NGUYÊN TẮC HAI TRỤC: giành lượt lấy người ĐẦU TIÊN, đáp án lấy bản CUỐI CÙNG

**Quyết định.** Mọi cơ chế có **nhiều tín hiệu từ cùng một ghế** phân xử theo đúng một trong hai trục, và **không** được áp quy tắc của trục này sang trục kia:

| Trục | Câu hỏi nó trả lời | Quy tắc |
|---|---|---|
| **GIÀNH QUYỀN** | *ai* được làm | tín hiệu **ĐẦU TIÊN** theo server timestamp |
| **NỘI DUNG** | làm ra *cái gì* | bản **CUỐI CÙNG** hợp lệ trước mốc đóng |

**Hệ quả trực tiếp.** Người **cướp quyền** ở Về đích tính **bản CUỐI**, y như mọi vai khác. Vòng này **không có `hạn chót` riêng** cho người cướp; mốc đóng là **cú bấm chấm của admin** theo quy tắc chung đã có ở `GR-006` §Đồng thời — **không** đẻ thêm giá trị cấu hình thời gian nào.

**Vì sao.** Đối chiếu toàn bộ 37 rule thì `GR-020` là **ngoại lệ duy nhất**. Trục giành quyền lấy đầu tiên ở `GR-003`, `GR-007`; trục nội dung lấy bản cuối ở `GR-006`, `GR-015`, `GR-017`, `GR-018`.

Chứng cứ mạnh nhất là `GR-015`: **Tăng tốc xếp hạng theo tốc độ** — nơi có lý do mạnh nhất để lấy bản đầu — mà nguồn **vẫn** lấy mốc của **bản cuối**. Nếu ngay cả ở đó *"cuối"* thắng, thì *"đầu"* ở `GR-020` không đứng được như một nguyên tắc.

Thêm nữa, **nguyên tắc nền số 21** vốn đã khai *"**LUÔN** ghi nhận đáp án CUỐI CÙNG"*. `GR-020` vì thế không chỉ lệch một rule khác — nó chỏi chính một nguyên tắc nền. Và vế *"chỉ tính bản đầu tiên"* của `GR-020` **không** truy về `QĐ` nào: §Nguồn của rule đó dẫn `QĐ-012`, `QĐ-021`, `QĐ-025`, `QĐ-058`, `QĐ-061`, và **không mục nào** trong năm mục ấy nói tới bản đầu.

**Một chỗ dễ đọc nhầm.** *"Giành lượt lấy người đầu tiên"* là quy tắc **phân xử giữa các ghế đang đua**; nó **không** nói *"mỗi ghế chỉ được đua một lần"*. Hạn mức số lần một ghế được chấm là một trục **thứ ba** — xem `QĐ-111`.

*Nguồn*: `[CHỦ DỰ ÁN]`

---

# G. Điều khiển trận

### QĐ-032 — `LOBBY` là CỬA VÀO VÒNG; enum cấp trận có 4 giá trị

**Quyết định.** Trạng thái nghỉ của trận có **một** giá trị duy nhất, dùng **cả trước vòng đầu tiên lẫn giữa hai vòng**. Enum cấp trận: `LOBBY` · *vòng đang chạy* · `TIE_BREAK` · `FINISHED`.

**Vì sao.** Hai trạng thái nghỉ cũ khác nhau đúng **một** điều: lần mở vòng đầu tiên trong đời một trận kèm **đóng băng cấu hình**. Khác biệt nằm trên **một cạnh**, không nằm ở **bản thân trạng thái** — và điều kiện *"chưa vòng nào từng chạy"* suy ra được từ event log, không cần cờ lưu trữ.

**Hệ quả.** Nội dung trình diễn giữa hai vòng (giao lưu, giải lao, video hình hiệu) **không cần** trạng thái riêng — nó là **lớp phủ** admin bật/tắt.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-033 — Pipeline vòng ĐỘC LẬP

**Quyết định.** Mở một vòng ⇒ vòng đó bắt đầu **sạch**: mọi cờ phạm vi vòng được đặt lại. Một vòng chỉ được đọc **ba** thứ: RuleConfig đã đóng băng · danh sách câu đã gán · **bảng điểm hiện tại**. **Cấm mọi phụ thuộc ẩn** giữa các vòng. Mọi ràng buộc *"sau vòng X"* đọc thành *"tại thời điểm MỞ vòng Y"*.

**Vì sao — đây là quyết định về ĐỘ TIN CẬY, không phải tiện dụng.** Hồ sơ triển khai là **portable LAN, không có kỹ sư trực**. Thứ cứu được một buổi thi đang hỏng là mô hình mà người vận hành **giữ trọn trong đầu**: *"sửa điểm, mở lại vòng"*. Mọi trạng thái ẩn cần dọn thêm đều là một cách để buổi thi hỏng.

**Bằng chứng thực địa.** Lỗi duy nhất trong `bug.txt` của Athena chính là vi phạm nguyên tắc này — chạy lại vòng Về đích mà trạng thái cửa sổ cướp quyền của lần chạy trước không được dọn ⇒ treo toàn bộ nút giành quyền.

**Hệ quả.** Bỏ Tăng tốc hay bỏ Về đích **không làm mất tiền đề** của vòng sau. Cờ Ngôi sao hy vọng cũng theo phạm vi vòng — chạy lại Về đích thì ngôi sao **hồi sinh**, vì nếu không thì chạy lại vòng không khôi phục được tình trạng ban đầu và thí sinh mất quyền vì lỗi hệ thống chứ không phải vì lựa chọn của mình.

**Ngoại lệ duy nhất** là cờ **hành chính** của admin — `QĐ-047` — vì nó không do vòng nào sinh ra.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-034 — Mọi vòng vào và ra qua `LOBBY`; có cửa ra khẩn cấp giữ điểm

**Quyết định.** Không có đường vòng → vòng. Một vòng có **bốn** cửa ra, tất cả đều về `LOBBY`:

| Cửa ra | Điểm |
|---|---|
| Kết thúc vòng (đã đủ câu) | giữ |
| **Kết thúc vòng khẩn cấp** — bấm được cả khi **chưa đủ câu** | **giữ nguyên** |
| Bỏ vòng | revert |
| Chạy lại vòng | revert rồi chạy mới |

**Vì sao cần cửa ra khẩn cấp.** Nếu bắt mọi vòng ra qua `LOBBY` mà chỉ có ba cửa cũ thì admin đang ở giữa một vòng hỏng bị khoá lại: *kết thúc vòng* đòi đủ câu, còn *bỏ* và *chạy lại* đều **mất điểm**. Cửa thứ tư là chỗ giữ được điểm đã ghi.

**Hệ quả.** Câu đang mở khép bằng **Huỷ kết quả** — không sinh điểm cho ai, và **không** ép mọi ghế thành SAI: cú bấm *"kết thúc khẩn cấp"* phát biểu *"vòng này hỏng"*, ép thành SAI ở đó là tự chấm trá hình. Biên bản gắn nhãn **"kết thúc sớm"**.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-035 — Bỏ vòng và chạy lại vòng

**Quyết định.** Admin được bỏ hẳn hoặc chạy lại một vòng, với điều kiện kho đề còn câu.

| Khía cạnh | Quyết định |
|---|---|
| Điểm | **Revert** các event điểm của vòng đó |
| Biên bản | **Giữ đầy đủ**; vòng bị bỏ hiện kèm nhãn *"đã bỏ"* |
| Viewer / overlay | Thấy số **đột ngột thay đổi** — không hiệu ứng, không thông báo. Có chủ đích |
| Câu đã dùng | **KHÔNG** trả lại kho (`QĐ-044`) |
| Điều chỉnh điểm thủ công của admin | **KHÔNG** tự revert — đó là phán quyết của người, không thuộc vòng nào |
| Vòng đang chạy vs đã kết thúc | **Cùng quy tắc**, chỉ khác kích thước tập event |

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-036 — Trận KHÔNG tự đóng sổ: `LOBBY` giữ trận cho tới khi admin bấm

**Quyết định.** Hết playlist chỉ làm hệ thống **gợi ý** chốt. Trận nằm ở `LOBBY` bao lâu tuỳ admin. Phép tính điều kiện hoà chạy **tại cú bấm "Chốt trận"**, không phải lúc vòng cuối kết thúc.

**Vì sao.** Trước quyết định này, hai cạnh rời `LOBBY` bật **tự động** ⇒ khoảnh khắc vòng cuối khép lại là thứ hạng đã chốt. Điều đó **mâu thuẫn với chính quyền sửa điểm ở `LOBBY`**: cửa sổ để sửa không tồn tại trên thực tế. Nay cửa sổ đó là cả khoảng trận đứng ở `LOBBY`, và điểm sửa **được tính vào** phép phân định hoà — sửa điểm có thể **tạo ra** hoặc **gỡ** một nhóm hoà.

**Hệ quả.** Hộp thoại chốt trận **phải nói rõ hệ quả** — *"chốt xong sẽ không sửa được điểm nữa"* (`QĐ-037`). Mở công bố kết quả **trước** khi chốt vẫn hợp lệ, nhưng bảng đó là **tạm thời**.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-037 — `FINISHED` là terminal và NIÊM PHONG

**Quyết định.** Vào tới `FINISHED` thì bảng điểm **không đổi được nữa**: không điều chỉnh điểm, không chạy lại vòng, không sửa phán quyết. Trạng thái này **chỉ đọc**.

**Vì sao.** Đây là **nửa còn lại** của `QĐ-036`, không phải một ràng buộc rời. `QĐ-036` mở cửa sổ sửa điểm; mục này đóng nó tại mốc chốt. Có cả hai thì mô hình gọn đúng một câu: **sửa trước khi chốt; chốt rồi thì hết.** Đó cũng là thứ làm cú bấm chốt trận có sức nặng thật.

**Hệ quả.** Van thoát sau khi chốt còn đúng **một** cái và nó không đụng vào trận cũ: **tạo trận mới** (`QĐ-039`). Biên bản trận cũ giữ nguyên từng dòng — muốn ghi nhận rằng nó sai thì ghi ở trận mới, không sửa ngược quá khứ.

**Phương án bị loại.** Cho phép **chạy lại vòng sau `FINISHED`** — **bác**, vì chạy lại vòng làm đổi điểm. Nhu cầu đằng sau nó được đáp ứng sớm hơn ở `LOBBY` và muộn hơn ở trận mới.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-038 — Trận bỏ dở đóng sổ bằng NHÃN, không phải bằng trạng thái thứ năm

**Quyết định.** Admin bấm *"Huỷ trận"* ⇒ trận về `FINISHED` với `matchClosedReason = "bỏ dở"`. **Điểm giữ nguyên**, **không phân định thứ hạng, không có người thắng**. Enum cấp trận **giữ 4 giá trị**.

**Vì sao.** Thứ cần phân biệt *hoàn thành* với *bỏ dở* **không phải engine** — không transition nào rẽ nhánh theo nó, không luật chơi nào đọc nó. Thứ cần nó là **biên bản, thống kê và retention**. Đó đúng là hạng của một **thuộc tính đóng sổ**, không phải của một trạng thái. Đề xuất thêm state `ABANDONED` bị **bác ở dạng state, giữ ở dạng nhãn**.

**Trường đi kèm.** `matchClosedReason` (`hoàn thành` | `bỏ dở`) · `closedBy` · `closedAt` · `reason` (**bắt buộc** khi bỏ dở).

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-039 — Contest là BẢN THIẾT KẾ, Match là MỘT LẦN CHẠY

**Quyết định.** Một contest chứa nhiều trận. Nút *"Bắt đầu trận mới"* truy cập được **sau khi** trận trước đã đóng sổ, với điều kiện **kho đề còn đủ** cho pre-flight.

**Đây KHÔNG phải transition rời `FINISHED`.** Nó **khởi tạo một thể hiện máy trạng thái mới**; trận cũ ở nguyên `FINISHED` vĩnh viễn, biên bản không đổi một dòng. Vẽ nó thành cạnh `FINISHED → LOBBY` sẽ làm `FINISHED` mất tính terminal mà chẳng được gì — thứ đổi là **trận nào đang chạy**, thuộc cấp **contest**.

**Ranh giới.**

| Thuộc CONTEST | Thuộc TRẬN |
|---|---|
| Mã phòng 6 số · kho đề · cấu hình gốc · **phạm vi no-repeat** | Điểm · event log · ghế đã gán · biên bản · cấu hình **đã đóng băng** |

> **Không phải *"cờ"* no-repeat.** No-repeat **không cấu hình được, không tắt được** — xem `QĐ-044`. Nó là **phạm vi** *(ranh giới tính không-lặp là một contest)*, không phải một công tắc thuộc contest.

**Hệ quả.** Viewer/overlay **không phải join lại** giữa hai trận. Trận mới **chưa đóng băng cấu hình** — nó đọc cấu hình contest **hiện tại** rồi đóng băng của riêng nó, nên sửa RuleConfig **giữa hai trận** là hợp lệ và không đụng trận đã chạy.

**Ràng buộc suy ra.** Một contest chỉ có **một trận đang chạy** tại một thời điểm — mã phòng thuộc contest, nên hai trận song song sẽ đụng nhau ở cùng một phòng.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-040 — Tách PRACTICE CONTEST khỏi CONTEST THẬT

**Quyết định.** Hai tầng cờ:

| Tầng | Cờ | Dùng để |
|---|---|---|
| **Contest** | `contestPurpose: official \| practice` | Phân biệt contest thật với practice contest |
| **Match** | `matchPurpose: official \| practice` | Chọn phép lọc kho đề, `revealAnswerAfterJudge` mặc định, retention |

Trong một **contest thật**, trận `practice` **chỉ được gán câu ĐÃ HIỂN THỊ** ở các trận thật trước đó.

**Vì sao — lý do chính là CHỐNG LỘ ĐỀ.** Hệ quả trực tiếp: **không thể dùng contest thật để tổng duyệt TRƯỚC trận**, vì pool luyện tập chỉ gồm câu đã lộ. Đây là **cơ chế**, không phải kỷ luật con người. Muốn tổng duyệt thật thì tạo practice contest riêng.

**Lợi ích thứ hai.** Câu hỏi cũ *"trận practice có tiêu kho đề không"* có hai đáp án đều xấu — **có tiêu** thì một buổi tổng duyệt đốt sạch kho đề trận thật; **không tiêu** thì `QĐ-044` phải có ngoại lệ. Quyết định này **né cả hai**: mọi câu trận practice chạm **đã tiêu rồi**, nên nó **không thể tiêu thêm** — không phải vì được miễn, mà vì không còn gì để tiêu.

**Hệ quả — phép lọc kho đề ĐẢO CHIỀU.** Cùng một nút tạo trận, hai phép kiểm đối nhau; đây là chỗ dễ hiện thực nhầm nhất:

| `matchPurpose` | Pool gán được |
|---|---|
| `official` | Câu **CHƯA** hiển thị |
| `practice` (trong contest thật) | **CHỈ** câu **ĐÃ** hiển thị |

**Vế *"contest thật phải chạy ít nhất một lần mới practice được"* là HỆ QUẢ, không phải guard riêng**: contest chưa chạy thì pool đã-dùng rỗng, pre-flight tự chặn. Ghi ở dạng hệ quả vì dạng đó xử đúng luôn ca trận **bỏ dở** — nó đã lộ vài câu nên vẫn cho ra pool hợp lệ.

**Practice contest không cần luật mới**: phạm vi no-repeat vốn theo từng contest, nên nó tự tách khỏi mọi contest thật.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-186 — Điều chỉnh điểm thủ công được BÁO ở màn thí sinh và màn MC, dưới tên "Hệ thống"

**Quyết định.** Mỗi lần **điều chỉnh điểm thủ công** sinh **một dòng báo** trên **màn thí sinh** và **màn MC**, theo đúng mẫu:

> *"Hệ thống: điểm ghế n được điều chỉnh ±d"*

- Dòng **không** kèm lý do và **không** kèm người bấm.
- Dòng hiện **tĩnh**, ngay **dưới bảng điểm**.
- **Màn khán giả và lớp phủ không nhận dòng này** — hai kênh public chỉ thấy **số điểm mới** (`QĐ-076`).

**Phán quyết *Huỷ kết quả* KHÔNG sinh dòng này**: nó không phải điều chỉnh điểm và không đổi điểm.

**Điều chỉnh có lượng bằng 0 KHÔNG sinh dòng này**: không có thay đổi nào để báo. Event của nó vẫn ghi vào biên bản như mọi điều chỉnh khác (`GR-029` C3).

**Vì sao.** Điều chỉnh tay đổi điểm mà không đi qua một phán quyết người ngồi trước bảng điểm nhìn thấy. Thí sinh và MC là hai vai đang trực tiếp theo dõi con số đó — và MC là người giải thích chuyện đang xảy ra trên sân khấu (`QĐ-076`). Chủ ngữ *"Hệ thống"* thay người bấm vì thí sinh không thấy hậu trường (`QĐ-185`).

**Không đổi gì.** Lý do điều chỉnh vẫn **bắt buộc** và vẫn nằm trong event cùng biên bản (`QĐ-014`) · kênh public vẫn không được báo gì về can thiệp (`QĐ-076`).

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026, phiên mockup UX: "Hệ thống: điểm ghế n được điều chỉnh ±d")* · vế *Huỷ kết quả*: `[CHỦ DỰ ÁN]` *(chốt theo mặc định, 09/12/2026)* · vế *lượng bằng 0*: `[CHỦ DỰ ÁN]` *(chốt theo uỷ quyền 09/12/2026)* · nền: `QĐ-014`, `QĐ-061`, `QĐ-076`, `QĐ-185` · `GR-029` C3

---

# H. Kho đề

### QĐ-041 — Luật cho bao nhiêu câu thì đúng bấy nhiêu

**Quyết định.** Hệ thống **không bao giờ tự sinh câu thứ N+1**. Số câu của một vòng là con số cố định của luật.

**Hệ quả.** Biên *"lớn hơn max"* của mọi vòng **không tồn tại**, và **"kho đề cạn giữa vòng" không tồn tại** — nhu cầu của vòng đã được kiểm đủ tại cửa vào. Nút *"Câu kế tiếp"* ở câu cuối cùng đã chuyển dạng thành *"Kết thúc lượt"*.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-042 — Kho đề kiểm tại CỬA VÀO TỪNG VÒNG

**Quyết định.** Thiếu câu cho một vòng thì **không mở được vòng đó** — chặn cứng thứ ba của `QĐ-003`, **không ép được**.

**Vì sao.** Kiểm ở cửa vào từng vòng thay vì một lần lúc bắt đầu trận: admin đổi thứ tự vòng được (`QĐ-002`), nên không có "danh sách vòng sẽ chạy" để kiểm trước.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-043 — Danh sách câu đã gán sửa được tại CỬA VÀO VÒNG

**Quyết định.** Ở `LOBBY`, admin thêm/bớt câu và sửa thông tin câu trong danh sách đã gán. Pre-flight chạy lại sau khi sửa. **Không** gỡ được câu **đã hiển thị**.

**Vì sao.** Đây là **lối thoát duy nhất** của ngưỡng chặn cứng `QĐ-042` — không có nó thì một vòng thiếu câu là mất hẳn. Còn cấm gỡ câu đã hiển thị là để bịt đường lách: gỡ rồi thêm lại sẽ vô hiệu hoá `QĐ-044`.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-044 — Câu ĐÃ HIỂN THỊ thì không bao giờ trả lại kho

**Quyết định.** *"Đã dùng"* = **đã hiển thị cho thí sinh**, không phải *"đã chấm"*. Câu bị bỏ qua, câu của vòng bị bỏ, câu của hàng ngang chưa hỏi khi cả sân bị loại — **đều tiêu**. Ngược lại, câu **đã rút nhưng chưa hiển thị** là **chưa tiêu, trả lại kho**.

**Vì sao.** *"Điểm hoàn được, đề đã lộ thì không."* Rút mà chưa hiển thị thì chưa ai thấy đề ⇒ chưa lộ — đây cũng là thứ giữ cho việc admin bấm No ở hàng đợi **không có tác dụng phụ**.

**Phạm vi.** No-repeat tính **theo từng contest**, đi xuyên qua mọi trận của contest đó.

**No-repeat KHÔNG cấu hình được.** Nó là một **phạm vi**, không phải một **cờ** — không tồn tại giá trị tắt, không cửa nào trong giao diện bật/tắt nó, và không rule nào đọc một tham số điều khiển nó.

*Vì sao không cho tắt.* Tắt no-repeat là mở lại đúng ba thứ mà cả cụm quyết định kho đề dựng lên để chặn: hỏi lại câu đã lộ trên sóng · vô hiệu hoá hàng rào `everPublic` *(`QĐ-071`)* bằng một công tắc trông vô hại · và làm phép suy số trận từ kho đề mất nghĩa. Nếu về sau thật sự cần *"cho phép lặp"*, đó phải là một quyết định riêng có lý do riêng, **không phải một cờ nằm sẵn chờ ai đó bật**.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-071 — Hàng rào `everPublic` gắn với THAO TÁC, không gắn với MỐC THỜI GIAN

**Quyết định.** Bất cứ khi nào một câu được **đưa vào danh sách gán của một trận official** — ở pre-flight trước trận, ở `LOBBY` qua `QĐ-043`, hay bằng bất kỳ đường nào về sau — hàng rào `everPublic` **chạy y hệt**: chặn cứng, **ép được** với **xác nhận hai bước**, vào `AuditLog`.

**`everPublic` là thuộc tính của CÂU, đi theo câu qua import/export.** `usedInContest` thuộc về **contest** nên đặt lại khi nhập vào contest khác; `everPublic` **không** — nó là dấu vết *"câu này đã từng lộ"*, và sự lộ đó không mất đi vì đổi contest.

**Không áp cho trận `practice`**: kho của practice contest **cố ý** là đề public.

**Vì sao.** Hàng rào cũ được viết khi chỉ có **một** cửa vào — pre-flight. `QĐ-043` mở cửa thứ hai, import mở cửa thứ ba. Cả ba quyết định đều đúng trong phạm vi của mình, nhưng chỗ hở giữa chúng cho một chuỗi **ba bước hợp lệ** vô hiệu hoá toàn bộ cơ chế chống rò đề: tạo trận với danh sách sạch → bấm start → ở `LOBBY` thêm câu đã lộ vào. Không ép, không audit, vì hàng rào không được gọi ở đó.

Gắn hàng rào vào **thao tác** thì mọi cửa mở về sau **tự được bảo vệ**, không phải nhớ vá từng cái.

**Đây là bài học của `QĐ-042` lặp lại**: ở đó, kiểm kho đề **một lần trước trận** là sai vì vòng mở ở nhiều thời điểm; lời giải là kiểm **tại từng cửa vào vòng**. Cùng dạng lỗi, cùng cách sửa.

Và là **cùng lỗ hổng với `QĐ-063`** nhìn từ hướng khác: ở đó là *gỡ nhãn public khỏi câu đã lộ*, ở đây là *đưa câu đã lộ vào bằng cửa sau*. Một kết cục, hai đường.

**Hệ quả.** Không viết nhánh mới — cửa của `QĐ-043` và luồng import **gọi lại đúng** hàng rào đã có. Không thêm chỗ chặn cứng nào: `QĐ-003` giữ nguyên **ba** chỗ, vì đây vẫn là **cùng một** hàng rào, chỉ được gọi ở nhiều điểm hơn. Vẫn ép được — chỉ là ép có dấu vết.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-107 — Vòng đời dữ liệu câu hỏi: mã hiển thị DUY NHẤT, xoá MỀM, phiên bản theo cú bấm Save

**Quyết định.** Ba vế, đều thuộc kho đề và đều là **hạ tầng dữ liệu**, không phải luật chơi:

1. **Mã hiển thị duy nhất toàn hệ thống.** `displayId` của một câu **không được trùng** với câu nào khác; hệ thống từ chối lưu bản mới hoặc bản sửa mang mã đã tồn tại. Mã mang một tiền tố ngắn chỉ loại câu. Câu vẫn có thêm một **định danh nội bộ ổn định** riêng, không đổi kể cả khi `displayId` bị sửa — đây mới là thứ đi trong gói xuất/nhập (`QĐ-071`).
2. **Xoá MỀM, không xoá cứng.** Câu xoá được ở **cả** `DRAFT` lẫn `ACTIVE`; câu đã xoá biến khỏi tìm kiếm và khỏi danh sách chọn cho contest, nhưng **không mất dữ liệu nào** — `everPublic`, cờ đã-dùng, và mọi tham chiếu từ nhật ký của các trận cũ đều giữ nguyên.
3. **Phiên bản theo cú bấm Save — bản TỐI GIẢN ở v1.** Câu `ACTIVE` sửa được tự do, kể cả sau khi đã lên sóng; **mỗi cú bấm Save tạo một phiên bản mới**, và mỗi lần một câu được hiển thị trong một trận thì trận ghi lại **phiên bản nào** đã dùng. v1 chỉ cần **lưu và xem lại nội dung từng phiên bản**; **màn so sánh diff và thao tác quay về bản cũ KHÔNG thuộc v1**.

**Vì sao.** Vế 2: xoá cứng phá `everPublic` — hàng rào chống rò đề — và làm biên bản trận cũ trỏ vào hư không. Nhưng kho đề dùng nhiều mùa **phải** có đường gỡ câu hỏng, nếu không nó chỉ phình ra.

Vế 3 giải một lỗi thật: sửa một câu sau trận A rồi in biên bản trận A sẽ in ra nội dung **mới**, sai với thứ đã lên sóng — mà biên bản là công cụ phân xử khiếu nại (`QĐ-077`). Không khoá sửa câu đã lên sóng, vì kho đề là tài sản dùng lại và một lỗi chính tả phải sửa được ngay.

**Vì sao chỉ TỐI GIẢN.** Đây từng là mục PRD **chỉ định để cắt** nếu hụt thời gian. Phần thật sự cần cho tính đúng đắn là **lưu bản và biết trận đã dùng bản nào**; màn diff và revert là tiện nghi cho người soạn đề, hoãn được mà không mất gì.

**Hệ quả.** `PRD.md` §11 EPIC-002 và §20.1 phải bỏ mệnh đề *"trừ đánh phiên bản khi sửa câu đã duyệt"*. Vế *"trận ghi phiên bản nào đã dùng"* thuộc **nhật ký sự kiện của trận** (`INV-022`), tức EPIC-006, không phải kho đề.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-071` *(`everPublic` một chiều)*, `QĐ-077` *(biên bản theo lần chạy)*, `QĐ-044`

### QĐ-082 — VCNV chọn theo BỘ; hàng ngang không phải câu độc lập

**Quyết định.** Bốn vế:

1. **Đơn vị chọn tay và đơn vị rút của vòng VCNV là một BỘ**, không phải sáu mục rời. Một bộ gồm: **1 Chướng ngại vật** *(từ khoá ẩn + hình ảnh 5 miếng ghép)* · **4 hàng ngang** · **1 câu ô trung tâm**.
2. **Bốn hàng ngang mang số thứ tự CỐ ĐỊNH trong bộ** — `1` đến `4` — và số đó ứng với **một miếng ghép ở một góc cố định** của hình. Hàng ngang **không hoán đổi được** giữa các bộ, cũng **không hoán đổi được cho nhau** trong cùng một bộ.
3. **Một bộ chỉ khả dụng cho vòng VCNV khi CẢ SÁU thành phần đều chưa dùng.** Mất một thành phần là **vỡ bộ**: bộ đó không mở được vòng VCNV nữa, dù năm thành phần kia còn nguyên.
4. **Pre-flight vòng VCNV kiểm theo bộ nguyên vẹn**, không kiểm theo số câu: cần **≥1 bộ**.

**Vì sao.** Luật gốc nói thẳng, và nói ở hai chỗ: *"Có 4 từ hàng ngang, **cũng chính là 4 gợi ý liên quan đến Chướng ngại vật** mà các thí sinh phải đi tìm"*, và *"4 miếng ghép **tương ứng với** 4 từ hàng ngang ở 4 góc và **được đánh số cố định**"*.

Nghĩa là hàng ngang **không phải câu hỏi độc lập** — nó là **gợi ý của một Chướng ngại vật cụ thể**. Ghép 4 hàng ngang bất kỳ với một Chướng ngại vật bất kỳ thì vòng vẫn **chạy trót lọt về mặt kỹ thuật** — đủ câu, đủ điểm, đủ miếng ghép — nhưng **trò chơi mất nghĩa**: không còn gì để suy ra, và băng điểm 60/50/40/30 thưởng cho việc *suy luận sớm* trở thành thưởng cho việc *đoán mò*.

**Đây là chỗ đặc tả từng thiếu.** `GR-031` chỉ mô tả **một** cơ chế duy nhất — *"server rút ngẫu nhiên trong danh sách đã gán"* — và cụm *"gợi ý liên quan"* của luật gốc **không xuất hiện ở bất kỳ tài liệu đặc tả nào**. Một hiện thực đọc đúng `GR-031` mà không đọc luật gốc sẽ rút 4 hàng ngang rời nhau, và **không phép kiểm nào bắt được lỗi đó**.

**Hệ quả.**

- **`GR-031` có đúng một ngoại lệ**: ở vòng VCNV, phép rút chọn **một bộ**, rồi dùng trọn sáu thành phần của bộ đó. Bốn vòng kia rút **từng câu** như cũ.
- **Số câu không đổi.** Một bộ = 5 câu *(4 hàng ngang + 1 ô trung tâm)* + 1 Chướng ngại vật. Sàn một trận vẫn là **69 câu + 1 bộ**; chỉ **đơn vị chọn** đổi, không phải con số.
- **Nối thẳng với `QĐ-081` vế 3.** Đây chính là lý do kho VCNV xếp **cuối** trong thứ tự ưu tiên rút của Câu hỏi phụ: mượn một hàng ngang ra làm câu tie-break là **vỡ nguyên một bộ** — mất 6 thành phần để lấy 1. Giao diện phải **cảnh báo** khi admin chỉ định một hàng ngang làm Câu hỏi phụ, và nói rõ bộ nào sẽ vỡ.
- **Người ra đề soạn theo bộ**, không soạn hàng ngang rời. Kho VCNV là **kho các bộ**, không phải kho câu.
- **Import/export đi theo bộ** — tách một hàng ngang khỏi bộ khi xuất là tạo ra dữ liệu không dùng được ở nơi nhận.

*Nguồn*: luật gốc §Vượt chướng ngại vật, hai câu đầu · `[SUY RA]` từ chính hai câu đó

### QĐ-084 — BỐN loại gói xuất, có đủ ở CẢ HAI hồ sơ triển khai

**Quyết định.** Sản phẩm xuất được **bốn** loại gói, và **cả hồ sơ máy chủ lẫn hồ sơ portable đều có đủ bốn** — đây là chức năng của lõi, không phải tính năng riêng của bản có Internet.

| | Gói | Nội dung | Chiều |
|---|---|---|---|
| **X1** | **Gói contest** | Câu hỏi · metadata media · media theo vòng · cấu hình luật · **danh sách người tham gia đã mã hoá** (`QĐ-086`, tuỳ chọn) | **Ra và vào** — nhập thành contest **nháp** |
| **X2** | **Toàn bộ kết quả + nhật ký sự kiện** | Mọi trận của contest: nhật ký sự kiện đầy đủ, điểm, thứ hạng, hoàn nguyên, người bấm, lý do | **Chỉ ra** |
| **X3** | **Bản kê câu đã dùng** | `questionId` · `usedAt` · `matchId` | **Ra và vào** — hợp vào cờ đã dùng |
| **X4** | **Kết quả rút gọn** | Bảng điểm cuối · thứ hạng · người thắng, theo từng trận | **Chỉ ra** |

**Chỉ X1 và X3 nhập lại được.** Không có đường mang **kết quả** từ portable về máy chủ trung tâm — đó là **ranh giới chấp nhận có chủ đích**, không phải chỗ thiếu đặc tả. Thứ duy nhất cần quay ngược là *"câu nào đã lộ"*, và X3 gánh trọn việc đó.

**Một nguồn, ba phép chiếu.** X2, X3, X4 **đều sinh từ nhật ký sự kiện**; X3 và X4 là **phép chiếu của X2**, không phải ba đường sinh dữ liệu độc lập. Chỉ X1 đọc nguồn khác — cấu hình contest và kho đề — vì contest là **bản thiết kế**, không phải lần chạy (`QĐ-039`).

**Vì sao ràng buộc "một nguồn".** Ba đường tính riêng nghĩa là **ba** chỗ tính điểm và **hai** chỗ định nghĩa *"đã dùng"*. Đủ để bốn gói nói ba con số khác nhau về cùng một trận, mà không phép kiểm nào bắt được.

**X3 là phép HỢP, không phải ghi đè.** Nhập bản kê chỉ đặt cờ `usedInContest` từ `false` sang `true`, **không bao giờ** ngược lại — vì `TERM-048` khai cờ này **một chiều vĩnh viễn**. Chiều `true → false` là lỗ hổng chống rò đề, cùng loại với lỗ hổng `everPublic` mà `QĐ-071` chặn. Đổi lại được ba tính chất miễn phí: **idempotent** *(nhập lại cùng file là no-op)*, **trộn được nhiều nguồn** *(hai máy portable, nhập theo thứ tự nào cũng ra một kết quả)*, và **không tồn tại ca "nhập nhầm file làm mất cờ"**.

**Đánh dấu "đã dùng" hàng loạt bằng tay là ĐƯỜNG VÀO THỦ CÔNG của cùng cơ chế đó** — không phải một đường ghi thứ hai. Admin lọc trong danh sách gán, chọn nhiều, xác nhận; nhập X3 chỉ là *cùng thao tác ấy nhưng danh sách do máy điền sẵn*. Nhờ vậy khi file hỏng vẫn còn đường tay, và cờ `usedInContest` chỉ có **một** cửa ghi.

**Ranh giới đáp án — X2 là một đường rò đề nếu không gác.** Ba biện pháp **bắt buộc**:

- **X2 xuất theo `questionId`**, chỉ nhúng nội dung câu khi người xuất có quyền đọc kho đề;
- **mỗi lần xuất X2 vào `AuditLog`** — nó là một lần *"xem đáp án"* ở quy mô lớn;
- **X4 không chứa đáp án, và không chứa cả `questionId`** — chỉ điểm, thứ hạng, người thắng.

**Thứ tự gác** (`QĐ-126`): `PERM-020` là **cửa từ chối duy nhất** và chạy trước hết, với **một** thông điệp không đổi theo trạng thái trận hay theo quyền đọc kho đề.

**Thời điểm xuất.** X4 **chỉ từ trận đã `FINISHED`** — chưa chốt thì chưa có thứ hạng (`GR-022`). Trận `FINISHED` nhãn `bỏ dở` **xuất được** X4, hai trường *thứ hạng* và *người thắng* **để trống**, kèm nhãn và lý do (`QĐ-124`): gói không được **khẳng định** một thứ hạng không tồn tại. X2 xuất được **mọi lúc**, kể cả giữa trận, nhưng gói phải đóng dấu **"trận chưa đóng sổ"**.

**Ranh giới với biên bản PDF (`QĐ-077`).** Biên bản là **một trận, cho người đọc**, in theo lần chạy kèm nhãn *đã bỏ / đã chạy lại / kết thúc sớm*. X2 và X4 là **cấp contest, cho máy đọc**, gộp mọi trận. Không cái nào thay cái nào — nhưng **sinh từ cùng nguồn**, nếu không biên bản và gói sẽ trôi khỏi nhau.

**Điều kiện cần: định danh câu ổn định.** X3 ghép được và X2 đọc lại được **chỉ khi** `questionId` sống sót qua xuất → nhập của X1. Gói contest **mang định danh ổn định của câu** và nhập **giữ nguyên**. `QĐ-071` *(`everPublic` đi theo câu qua import/export)* cũng dựa trên điều kiện này.

**Hệ quả.**

- ***"Không có đường mang kết quả về"* là ranh giới chấp nhận có chủ đích**, cùng loại với `RISK-009` — **không phải** một mục rủi ro mở, nên không nằm trong bảng `PRD.md` §18. *(`RISK-010` trong bảng đó là một rủi ro khác — dữ liệu cá nhân lộ qua vật mang, `QĐ-086`.)*
- **Thống kê ghi ngược kho đề (`PRD-REQ-081`) chỉ áp cho trận chạy trên CÙNG bản cài.** Trận chạy trên portable đóng góp đúng **một bit** *"đã dùng"*, không đóng góp số liệu. Đây là cái giá đã biết của việc bỏ đồng bộ kết quả. Nội dung của *"số liệu"* đó — ba nhóm trường, mọi trận đã đóng sổ đóng góp, tách hai bộ theo `matchPurpose` — ở `QĐ-127`; giới hạn *cùng bản cài* độc lập với phép tách đó.
- **X2 là van thoát của hạn lưu trữ.** `QĐ-077` yêu cầu job dọn không đụng biên bản đã xuất; với X2 câu đó có nghĩa vật lý — gói đã xuất nằm **ngoài** hệ thống. Xuất trước khi hết hạn thì bằng chứng phân xử còn nguyên mà dữ liệu trong máy vẫn dọn đúng hạn.
- **Nhập X3 phải có bản xem trước ba nhóm** trước khi cho bấm: *sẽ chuyển sang đã dùng* · *đã ở trạng thái đó, bỏ qua* · **không thuộc danh sách gán của contest đích** — nhóm thứ ba **báo rõ và không tự áp**, vì cờ này gắn với contest chứ không gắn với câu.
- **Cả hai đường ghi đều qua dialog Yes/No** (`QĐ-072`, không hoàn tác được) và ghi `AuditLog` kèm nguồn là *tay* hay *bản kê nào*. **Không** sinh `MatchEvent` — đây là thao tác cấp contest, không thuộc trận nào.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-086 — Gói contest MANG danh sách người tham gia, và danh sách đó LUÔN mã hoá

**Quyết định.** Gói contest (`QĐ-084` X1) có thêm một phần: **danh sách người tham gia**. Bảy vế:

1. **Bật/tắt được khi xuất.** Gói không kèm danh sách vẫn là gói hợp lệ.
2. **Danh sách LUÔN ở dạng đã mã hoá**, kể cả khi nó không mang mật khẩu nào. Không có biến thể *"để nguyên chữ cho dễ đọc"*.
3. **Chìa khoá KHÔNG nằm trong gói.** Người xuất đặt một cụm mật khẩu và truyền qua kênh khác. Người nhập **bắt buộc** nhập đúng cụm đó. Sai cụm mật khẩu, hoặc gói bị sửa một byte ⇒ **từ chối toàn bộ**, không nhập nửa vời. Gói không kèm danh sách thì không hỏi gì.
4. **Cách xử lý mật khẩu là THIẾT LẬP của người xuất**, hai lựa chọn, ghi vào phần mô tả gói để bên nhập biết cách dựng:
   - **(a) Tạo mật khẩu mới lúc nhập, kèm phiếu tài khoản in được** — mặc định. Mật khẩu cũ **không** rời hệ thống nguồn.
   - **(b) Giữ mật khẩu hiện tại** — tiện hơn cho thí sinh, đổi lại là đưa dấu vết mật khẩu ra khỏi hệ thống.
5. **Chỉ người ĐƯỢC GÁN vào contest** — thí sinh, MC, và **tài khoản admin của contest** (`QĐ-087`). Không bao giờ xuất toàn bộ danh bạ của bản cài.
6. **Trùng tên đăng nhập ở bên nhận thì HỎI, không tự nối** — ba lựa chọn: nối vào tài khoản sẵn có · tạo tài khoản mới có hậu tố · huỷ nhập. Tự nối là trao quyền của một người cho một người khác chỉ vì trùng tên.
7. **Vai tuỳ biến đi kèm.** Vai do đơn vị tự định nghĩa ở bản nguồn phải xuất kèm định nghĩa, nếu không bên nhận dựng lại được tài khoản mà không dựng lại được quyền.

**Vì sao phải có.** Bản có Internet và bản portable là **hai hệ tài khoản độc lập** — người tạo ở bên này không tồn tại ở bên kia, còn ghế thì trỏ tới người. Gói không mang danh sách thì nhập xong **không ai đăng nhập được**, và admin phải gõ lại toàn bộ tài khoản cùng phép gán ghế ngay tại hội trường. Mất gần hết giá trị của chữ *"trọn gói"* trong `GOAL-009`.

**Vì sao mã hoá là bắt buộc chứ không phải tuỳ chọn.** Nội dung này là **dữ liệu cá nhân của người tham gia** — tên, trường, lớp — đi trên một chiếc USB. Ở phương án (b) nó còn mang thêm dấu vết mật khẩu, thứ mà `AGENTS.md` §Zero-trust xếp cao nhất. Để tuỳ chọn nghĩa là sẽ có người tắt nó đúng vào lần cần nhất. Đây cũng là **`RISK-007` ở dạng thứ hai**: không phải lộ qua mã phòng, mà lộ qua vật mang.

**Vì sao (a) là mặc định mà không phải là ép buộc.** (a) an toàn hơn thật — mật khẩu cũ không rời hệ nguồn, nên kể cả lộ cụm mật khẩu gói thì cũng không lộ mật khẩu nào đang dùng ở bản trung tâm. Nhưng (b) là thứ duy nhất cho thí sinh đăng nhập bằng đúng mật khẩu quen, và người xuất là người biết ngày thi của mình phát phiếu được hay không. Nên: mặc định (a), đổi được, và giao diện nói rõ cái giá của từng lựa chọn ngay cạnh chỗ chọn.

**Điểm yếu nhất của sơ đồ là chính cụm mật khẩu do người đặt** — giao diện phải kiểm độ mạnh lúc xuất. Không có cách nào bù chỗ này bằng kỹ thuật.

**Hệ quả.**

- **`EPIC-003` hết mục *out of scope*** về danh sách thí sinh.
- **Xuất và nhập danh sách đều vào `AuditLog`**, tách riêng khỏi lần xuất gói — đây là một lần **dữ liệu cá nhân rời hệ thống**, không cùng hạng với xuất câu hỏi.
- **Tài liệu vận hành phải nói: xoá gói sau ngày thi.** Gói đã ra khỏi hệ thống thì hạn lưu trữ (`QĐ-091`) không với tới được nó.
- **Phiếu tài khoản là hiện vật in ra** — nó thừa hưởng đúng vấn đề của mọi thứ in ra, và tài liệu vận hành phải nhắc thu lại hoặc huỷ.

*Nguồn*: `[CHỦ DỰ ÁN]`

---

### QĐ-153 — Câu Chướng ngại vật mang ĐÚNG MỘT gợi ý và KHÔNG có phương án

**Quyết định.** Chướng ngại vật mang **đúng một** gợi ý, và gợi ý đó **chính là câu ô trung tâm** của bộ, lưu ở **một** trường (`QĐ-176`). Câu Chướng ngại vật **không** có trường gợi ý tách riêng (`clues[]`). *(Vế **không có phương án** nay thừa: `QĐ-162` đã bỏ trường danh sách phương án khỏi mọi câu hỏi.)*

**Vì sao.** Luật gốc chỉ có **một** gợi ý cuối, đặt ở ô trung tâm, đưa ra sau khi cả 4 hàng ngang đã mở. Không chỗ nào trong nguồn hàm ý nhiều hơn một, nên một mảng độ dài tuỳ ý là **sức chứa không có nhu cầu** — và mỗi phần tử thừa là một chỗ giao diện phải quyết định hiển thị thế nào. Vế *"không có trường gợi ý tách riêng"* viết lại theo `QĐ-176`: luật gốc nói miếng ghép ở ô trung tâm *"cũng là gợi ý cuối cùng"*, nên một trường gợi ý thứ hai chỉ là bản sao có thể lệch.

**Không đổi gì.** Bốn hàng ngang vẫn là bốn câu hỏi riêng, mỗi câu có đáp án của mình · câu ô trung tâm vẫn cho **+10** khi đúng (`GR-011`) · bộ Chướng ngại vật vẫn phải nguyên vẹn mới dùng được cho vòng VCNV (`GR-031` C3b).

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `source/fandom-olympia-26-luat-choi.md` §Vượt chướng ngại vật · `GR-009`, `GR-011`

### QĐ-154 — Xoá mềm câu hỏi là MỘT CHIỀU, và nó GỠ tư cách thành viên

**Quyết định.** Hai vế:

1. **Không có thao tác phục hồi.** Một câu đã xoá mềm **không** quay lại được trạng thái dùng được; hệ thống không có đường ngược trên bất kỳ bề mặt nào.
2. **Xoá mềm GỠ tư cách thành viên** của câu trong mọi bộ đề và mọi bộ Chướng ngại vật mà nó đang thuộc về — không phải chỉ ẩn câu đi.

**Vì sao một chiều.** Xoá mềm tồn tại để giữ **dữ liệu lịch sử** — trận đã chạy vẫn tra ra được nội dung câu đã lên sóng (`INV-022`). Nó **không** tồn tại như một thùng rác có thể lục lại. Thêm đường phục hồi là thêm một trạng thái thứ ba *(đã xoá nhưng lấy lại được)* mà không ca dùng nào đòi.

**Vì sao gỡ tư cách thành viên.** Nếu chỉ ẩn câu mà giữ tư cách, một bộ Chướng ngại vật sẽ **trông nguyên vẹn** trong khi một thành phần của nó đã biến mất — và phép kiểm kho đề đếm **bộ nguyên vẹn**, không đếm câu (`GR-031` C3b). Giữ tư cách nghĩa là để phép kiểm nói dối. Gỡ tư cách làm bộ đó **vỡ ngay**, đúng cách `GR-031` C3c đã xử ca hàng ngang bị dùng làm Câu hỏi phụ.

**Hệ quả.** Bộ Chướng ngại vật mất một thành phần vì xoá mềm ⇒ **vỡ**, không dùng cho vòng VCNV nữa · giao diện MUST cảnh báo trước khi xoá mềm một câu đang là thành phần của một bộ, nêu rõ bộ nào sẽ vỡ — cùng khuôn `GR-031` C3c.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-107` · `GR-031` C3b, C3c · `INV-022`

### QĐ-155 — Lưu câu thiếu media ĐƯỢC; chỉ cảnh báo, không thử lại

**Quyết định.** Khi việc tải media lên **thất bại giữa chừng** lúc người ra đề lưu một câu hỏi, hệ thống **vẫn lưu câu** ở dạng **thiếu media**, và hiện một **cảnh báo** nêu rõ tệp nào chưa lên được. Hệ thống **MUST NOT** tự thử lại, và **MUST NOT** chặn cú lưu.

**Vì sao không chặn.** Phần chữ của câu là công sức đã bỏ ra; ném nó đi vì một tệp hỏng là mất dữ liệu của người dùng để đổi lấy một trạng thái sạch mà không ai cần.

**Vì sao không thử lại tự động.** Người ra đề đang ngồi trước màn hình và biết tệp nào của mình; một vòng thử lại ngầm chỉ làm chậm phản hồi và giấu mất nguyên nhân thật *(tệp quá ngưỡng, tệp hỏng, mạng đứt)*. Cảnh báo nói thẳng thì người đó tải lại — một thao tác, có chủ đích.

**Hệ quả.** Câu thiếu media **vẫn ở `DRAFT`** và vẫn đi qua cửa duyệt như thường; việc một câu có đủ media hay chưa là chuyện người duyệt nhìn thấy · phép kiểm kho đề trước trận vẫn là hàng rào cuối, không phải cú lưu.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `PRD-REQ-019` · `GR-031`

### QĐ-156 — Cụm mật khẩu KHÔNG được lưu; mỗi lần xuất khai lại

**Quyết định.** Cụm mật khẩu bảo vệ danh sách người tham gia **không bao giờ được lưu** ở bất kỳ đâu trong hệ thống — nó là chìa để mã hoá dữ liệu, không phải một thiết lập của contest. Hệ quả trực tiếp: **mỗi lần xuất là một lần khai lại cụm mật khẩu**, và hệ thống **không** có khái niệm *"dùng lại cụm đã đặt lần trước"*.

**Vì sao câu hỏi tự tan.** Câu hỏi *"xuất lại nhiều lần có bắt buộc cụm mới không"* giả định hệ thống **nhớ** cụm cũ để mà chọn giữa dùng lại hay bắt mới. Nó không nhớ. Không có gì để dùng lại, nên không có lựa chọn nào phải khai.

**Hệ quả.**

- Hai gói xuất từ cùng một contest ở hai thời điểm khác nhau **có thể** dùng cùng một cụm hoặc hai cụm khác nhau — đó là lựa chọn của người gõ, hệ thống không biết và không cần biết.
- Hệ thống **MUST NOT** có ô *"ghi nhớ cụm mật khẩu"*, **MUST NOT** gợi ý lại cụm cũ, và **MUST NOT** kiểm rằng cụm mới khác cụm cũ.
- Điểm yếu còn lại vẫn đúng như `RISK-010` khai — **độ mạnh của cụm do người đặt** — và không bù được bằng kỹ thuật.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-086` · `NFR-24b`, `RISK-010`

### QĐ-157 — Chặn xuất và nhập gói contest CHỈ khi kho đề RỖNG

**Quyết định.** Gói contest có **0 câu hỏi** MUST bị chặn ở **cả** bước xuất lẫn bước nhập. Gói có **từ 1 câu trở lên** MUST được chấp nhận, kể cả khi số câu chưa đủ để chạy bất kỳ vòng nào.

**Vì sao chặn ở 0.** Một gói rỗng không mang gì để trao đổi; cho nó đi qua là dựng một hiện vật hợp lệ về hình thức mà vô nghĩa về nội dung, và người nhập chỉ phát hiện ra khi mở gói ở máy đích.

**Vì sao KHÔNG chặn ở "chưa đủ chạy vòng".** Đó là việc của **phép kiểm kho đề trước trận** (`GR-031` C3), chạy ở **cửa vào vòng** với con số nhu cầu thật của từng vòng. Đẩy phép kiểm đó lên bước xuất là kiểm sai chỗ: gói contest là **vật mang**, và soạn đề dở dang rồi mang sang máy khác soạn tiếp là một ca dùng hợp lệ của `JOURNEY-003`.

**Hệ quả.** Ngưỡng chặn là **một** con số duy nhất và nó là **0** · thông điệp từ chối nói rõ *"gói không có câu hỏi nào"*, không nói về đủ hay thiếu cho một vòng.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-084` · `GR-031` C3 · `JOURNEY-003`


### QĐ-168 — Nội dung đề có ĐỊNH DẠNG, lưu dưới dạng Markdown; đáp án chuẩn vẫn là chuỗi thuần

**Quyết định.** Bốn trường văn bản của câu hỏi nhận nội dung có định dạng: **nội dung câu**, **giải thích**, **gợi ý**, **ghi chú**. Nguồn lưu là **Markdown**. Bộ cú pháp được bật gồm: đậm, nghiêng, gạch ngang, danh sách, xuống dòng, bảng, mã ngắn, chỉ số dưới *(`H~2~O`)*, chỉ số trên *(`x^2^`)*, công thức toán và hoá học *(`$…$`, `$$…$$`, `\ce{…}`)*. Bộ bị **tắt** gồm: HTML thô, liên kết, ảnh nhúng, tiêu đề. **Đáp án chuẩn** và **từ khoá Chướng ngại vật** giữ nguyên là **chuỗi thuần**, không định dạng.

**Vì sao.** Đề kiến thức cần công thức (H₂SO₄, x², tích phân), cần nhấn mạnh một chữ, và cần danh sách cho câu sắp xếp. Viết những thứ đó bằng chữ thuần thì sai nghĩa hoặc khó đọc trên sân khấu. Chọn Markdown thay cho HTML vì ba lẽ:

- nó vẫn đọc được khi ô Excel hay CSV chỉ chứa chữ thuần, nên luồng xuất/nhập gói giữ nguyên;
- tìm kiếm toàn văn chạy trên chữ đã bỏ cú pháp;
- nó không mang mã chạy được.

Các ứng dụng đố vui phổ biến cũng cung cấp đúng nhóm này: đậm, nghiêng, chỉ số trên và dưới, công thức.

Đáp án giữ là chuỗi thuần vì máy **tô ký tự khác** giữa bài gõ và đáp án (`QĐ-001`), và **số chữ đáp án** được đếm từ đáp án. Định dạng trong đáp án sẽ làm sai cả hai.

Ba thứ bị tắt vì những lý do sau:

- **Liên kết**: bấm vào sẽ đưa thí sinh ra khỏi màn thi toàn màn hình (`QĐ-166`).
- **Ảnh nhúng**: phải đi qua trường media để được tải trước ở dạng mã hoá (`AGENTS.md` §6).
- **Tiêu đề**: phá thang chữ của bốn họ giao diện.

**Hệ quả.**

- Mọi nơi hiển thị nội dung câu đều đi qua **một** bộ dựng dùng chung. Đó là màn soạn, màn duyệt, bàn điều khiển, MC, thí sinh, khán giả, lớp phủ và biên bản. HTML sinh ra **luôn qua bộ lọc whitelist** trước khi vào DOM.
- Danh sách, kết quả tìm kiếm và nhật ký hiện **chữ đã bỏ cú pháp**.
- Trim đầu-cuối (`GR-027`) áp lên **nguồn Markdown**.
- Gói xuất/nhập mang **nguồn Markdown** trong ô Excel/CSV.
- Phiên bản câu lưu **nguồn**, không lưu HTML đã dựng.
- Màn soạn có thanh công cụ cho người không thuộc cú pháp, và có xem trước trực tiếp.
- Hàng rào đáp án (§4) không đổi: định dạng là chuyện **hiển thị**, không phải một đường đưa dữ liệu mới xuống client.

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026: "Đề cần support rich text, markdown")* · nền: `QĐ-001`, `QĐ-107`, `QĐ-166`, `GR-027`

### QĐ-171 — Nhập Google Sheet bằng LINK, chỉ ở hồ sơ có Internet; bắt buộc chống SSRF

**Quyết định.** Nhập câu hỏi nhận **đường dẫn Google Sheet**: server tải nội dung từ link rồi nhập. Nguồn này chỉ có ở **hồ sơ có Internet** — bản portable chạy LAN offline (`QĐ-160`) không có nó. Tính năng MUST mang **tiêu chí nghiệm thu chống SSRF**: link do người dùng đưa vào MUST NOT dùng được để khiến server gọi tới một địa chỉ ngoài đích đã định.

**Vì sao.** `AGENTS.md` §3 đã kể Google Sheet là một nguồn nhập, nhưng chưa nói nhập bằng cách nào; `tech-stack.md` §4 #2 từng đề xuất người dùng tải file về rồi nhập như thường. Chủ dự án chọn nhập thẳng bằng link. Giới hạn hồ sơ là hệ quả: bản portable không ra được Internet. Hàng rào SSRF là cái giá của việc cho server gọi một URL do người dùng cung cấp.

**Không đổi gì.** Nhập từ file bảng tính tải lên vẫn như cũ, ở cả hai hồ sơ.

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026: "nhập trực tiếp bằng link, chỉ hồ sơ có Internet; AC chống SSRF")* · nền: `QĐ-160` · `AGENTS.md` §3

### QĐ-176 — Câu ô trung tâm VCNV CHÍNH LÀ gợi ý cuối: lưu ở MỘT trường

**Quyết định.** Câu hỏi ở **ô trung tâm** của bộ VCNV **chính là gợi ý cuối** về Chướng ngại vật, nên dữ liệu lưu nó ở **một trường**. **Ảnh** và **từ khoá** Chướng ngại vật lưu **riêng**.

**Vì sao.** Luật gốc nói thẳng: *"1 miếng ghép ở ô trung tâm và cũng là gợi ý cuối cùng"*, và *"câu hỏi trong gợi ý cuối cùng sẽ được đưa ra ở ô trung tâm"* (`source/fandom-olympia-26-luat-choi.md` §Vượt chướng ngại vật). Hai trường cho cùng một thứ thì hai bản lệch nhau được, và giao diện phải chọn hiện bản nào.

**Hệ quả.**

- Bộ VCNV vẫn đủ sáu thành phần của `QĐ-082`.
- Mốc **20 điểm** *"sau gợi ý cuối"* (`QĐ-057`) đọc là mốc câu ô trung tâm đã được đưa ra.
- **Viết lại `QĐ-153`**: bỏ trường `clues[]` tách riêng của câu Chướng ngại vật; gợi ý duy nhất của nó là câu ô trung tâm.

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026: "câu ô trung tâm CHÍNH là gợi ý cuối (luật O26 dòng 45) ⇒ một trường; ảnh và từ khoá lưu riêng")* · `[LUẬT GỐC]` §Vượt chướng ngại vật · nền: `QĐ-057`, `QĐ-082`, `QĐ-153`

### QĐ-182 — KHÔNG có danh sách đáp án tương đương ở v1

**Quyết định.** Câu hỏi v1 mang **một** đáp án chuẩn; **không** có trường danh sách đáp án tương đương. Admin phán quyết; máy chỉ **tô khác biệt** giữa bài làm và đáp án chuẩn đó. Các biến thể được chấp nhận ghi vào trường **giải thích đáp án** để admin và MC đọc.

**Vì sao.** Mô hình ADVISORY (`QĐ-001`, `QĐ-010`): đúng hay sai là phán quyết của người, nên thứ hệ thống cần đưa cho người phán quyết là **chữ để đọc**, không phải một danh sách để so. Chương trình thật để người cố vấn quyết tại chỗ, và không ứng dụng Olympia nào trong số đã khảo sát có danh sách này.

**Không đổi gì.** Đáp án chuẩn vẫn là chuỗi thuần (`QĐ-168`) · máy vẫn **không** tự cộng trừ điểm từ kết quả so khớp (`QĐ-010`).

*Nguồn*: `[CHỦ DỰ ÁN]` *(chốt theo uỷ quyền, chủ dự án xác nhận 09/12/2026)* · căn cứ: mô hình ADVISORY; chương trình thật để cố vấn quyết tại chỗ; ứng dụng Olympia đã khảo sát không có danh sách này · nền: `QĐ-001`, `QĐ-010`, `QĐ-168`

### QĐ-184 — Dashboard phần setter: khối "câu của tôi" kèm trạng thái duyệt, CHỈ ĐỌC

**Quyết định.** Dashboard của vai **Người ra đề** có khối ***"câu của tôi"*** kèm **trạng thái duyệt** của từng câu. Khối này **chỉ đọc** và chỉ dùng dữ liệu **sẵn có**: không thêm thao tác, không thêm trường dữ liệu.

**Vì sao.** `AGENTS.md` §5 đã định nghĩa dashboard theo vai — setter thấy câu hỏi của mình và trạng thái duyệt. Mục này chốt phần đó thành requirement mà không thêm luật nghiệp vụ nào.

*Nguồn*: `[CHỦ DỰ ÁN]` *(chốt theo uỷ quyền, chủ dự án xác nhận 09/12/2026)* · căn cứ: `AGENTS.md` §5 *Bố cục theo viewport* · nền: `QĐ-063`, `QĐ-064`

---

# I. Ghế, kết nối, và quyền thao tác

### QĐ-093 — GIÀNH quyền điều khiển: chỉ khi holder mất kết nối; có MC thì MC duyệt

**Quyết định.** Bên cạnh **chuyển quyền** hợp tác của `QĐ-008` — người đang giữ chủ động giao — có thêm một đường **một phía**: **giành quyền**. Năm vế:

1. **Chỉ mở khi phiên đang giữ MẤT KẾT NỐI.** Holder còn kết nối thì **không ai giành được**, kể cả chủ contest; muốn đổi người thì dùng chuyển quyền hợp tác. Đây là nhánh **không tồn tại**, nút không bật — không phải chặn cứng, không phải cảnh báo ép được.
2. **Contest CÓ MC ⇒ MC duyệt.** Cú giành lên màn `/mc` dưới dạng prompt **không đóng được**; MC bấm Duyệt hoặc Từ chối. Đây là **quyền ghi DUY NHẤT của MC trong toàn hệ thống**.
3. **Contest KHÔNG có MC ⇒ giành có hiệu lực NGAY và ÂM THẦM.** Không dialog xác nhận, không thông báo cho thí sinh, khán giả hay lớp phủ — cùng khuôn *"khán giả không được báo gì về can thiệp của admin"* (`QĐ-076`).
4. **Ưu tiên chủ contest.** Nhiều admin cùng giành trong một cửa sổ ⇒ **chủ contest thắng**; ngoài ra theo server timestamp, biên đóng. Chủ contest = **tài khoản đã tạo contest**, thuộc tính cố định, **không gán lại được**, **không phải một vai** và **không phải một permission**.
5. **Không chặn flow chương trình.** Trong lúc chờ MC quyết: đồng hồ **vẫn chạy**, vòng **vẫn tiếp**, thí sinh **vẫn bị khoá theo giờ**. Không đóng băng đồng hồ (`QĐ-030`), không tự tạm dừng trận (`QĐ-070`).

**Vì sao MC được một quyền ghi mà `QĐ-001` vẫn đứng.** Ba tầng của `QĐ-001` là **MC phán quyết, admin thi hành**. Ở mọi tình huống khác admin còn đó để bấm hộ. Ở đúng tình huống này, **admin đang giữ quyền đã mất kết nối** — tầng "bấm" trống, nên không còn ai thi hành lời của MC. Đây là chỗ **duy nhất** trong hệ thống mà điều đó xảy ra, và vì thế là ngoại lệ **duy nhất**. MC vẫn **không** duyệt tín hiệu của thí sinh, **không** phán quyết Đúng/Sai, **không** mở đáp án.

**Vì sao không cho giành khi holder còn online.** Một quyền cướp giữa trận từ người đang bấm là thứ không có cách nào phân biệt với thao tác phá hoại, và nó sẽ được dùng nhầm nhiều hơn được dùng đúng. Mất kết nối là **điều kiện quan sát được của server**, nên nó là cửa duy nhất mở được mà không cần tin ai.

**Rủi ro đã chấp nhận** *(chủ dự án chấp nhận tường minh)*:

- Trong lúc chờ MC quyết, **không ai điều khiển** trong khi đồng hồ vẫn chạy. Van thoát sau đó là `GR-029` chỉnh điểm tay và `GR-030` bỏ / chạy lại vòng.
- Contest **không có MC**: bất kỳ admin nào cũng vào được ngay khi holder rớt mạng, **không ai duyệt**. Một admin nhầm lẫn hoặc cố ý đều đi qua.
- **Rớt mạng giả** *(rút dây, tắt Wi-Fi của chính mình)* không phân biệt được với rớt mạng thật — server chỉ thấy mất kết nối.
- Chủ contest nghỉ việc hoặc mất tài khoản ⇒ mất luôn ưu tiên; không có đường gán lại.

**Hệ quả.**

- `EVENT-049` chuyển quyền · `EVENT-050` giành quyền · `EVENT-051` MC duyệt/từ chối · `STATE-039` prompt phía MC · `T-091`→`T-096`.
- **Mọi cú giành, duyệt và từ chối đều vào `AuditLog`** — kể cả cú giành bị từ chối, và kể cả cú giành mất đối tượng vì holder kết nối lại.
- **Màn `/mc` là read-only TRỪ ĐÚNG MỘT ngoại lệ**, không phải *"read-only tuyệt đối"* — xem `QĐ-001` §Hệ quả và `QĐ-074`.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-097 — Quyền điều khiển TRỐNG: nhận NGAY, không qua MC

**Quyết định.** Quyền điều khiển là thuộc tính **nhiều nhất một giá trị** trên một trận: nó trỏ tới **một** phiên admin, hoặc **TRỐNG**. Trống là trạng thái **hợp lệ**, không phải sự cố. Ba vế:

1. **Xác lập lần đầu**: phiên admin **đầu tiên** vào trận nhận quyền.
2. **Đăng xuất chủ động NHẢ quyền** — khác mất kết nối (`QĐ-070`), nơi phiên vẫn giữ quyền và chờ quay lại.
3. **Từ trạng thái TRỐNG, bất kỳ phiên admin nào nhận được NGAY**: không chờ MC duyệt, không dialog xác nhận, kể cả khi contest có MC đang kết nối. Mỗi lần nhận vào `AuditLog`.

**Vì sao trống KHÔNG đi qua đường giành.** Cửa duyệt của `QĐ-093` tồn tại để bảo vệ **một phiên đang giữ** khỏi bị cướp. Quyền trống thì **không có ai để bảo vệ** — bắt nó chờ MC duyệt chỉ tái tạo đúng chỗ khoá chết mà `QĐ-095` đã cảnh báo: trận không ai điều khiển trong khi đồng hồ vẫn chạy, và cửa mở khoá lại phụ thuộc một người thứ ba.

**Phân xử khi nhiều phiên cùng nhận: theo `QĐ-103`** — server timestamp, bằng nhau ở mili-giây thì bốc. **Ưu tiên chủ contest của `QĐ-093` vế 4 KHÔNG áp ở đây**: nó là luật của đường **giành**, mà trống không đi qua đường giành.

*Nguồn*: `[CHỦ DỰ ÁN]` · vế phân xử đồng thời: `QĐ-103`

### QĐ-098 — *"Contest CÓ MC"* đo bằng PHIÊN ĐANG KẾT NỐI, không bằng phép gán

**Quyết định.** Điều kiện rẽ nhánh giữa `QĐ-093` vế 2 *(chờ MC duyệt)* và vế 3 *(hiệu lực ngay)* MUST đo bằng **có phiên MC đang kết nối tại thời điểm cú giành**, MUST NOT đo bằng việc contest có một phép gán vai MC.

**Vì sao.** Lớp duyệt của MC chỉ có nghĩa khi **có người thật đang nhìn prompt**. Đo bằng phép gán thì một contest có MC ghi danh nhưng hôm đó không ai đăng nhập sẽ tạo ra một cú giành treo mà **không phiên nào trên hệ thống giải được** — trong lúc đồng hồ vẫn chạy. Đó không phải rủi ro `QĐ-093` đã chấp nhận; rủi ro đã chấp nhận là *"chờ MC quyết"*, tức giả định có MC để quyết.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-099 — Prompt duyệt KHÔNG có ngưỡng thời gian; MC cuối cùng rớt thì rơi về nhánh không-MC

**Quyết định.** Hai vế:

1. **Không đặt ngưỡng thời gian nào** cho prompt duyệt cú giành. Còn ít nhất một phiên MC kết nối thì prompt **tiếp tục chờ**, bao lâu cũng được.
2. **Phiên MC CUỐI CÙNG còn kết nối mà rớt** trong lúc prompt đang chờ ⇒ cú giành **rơi về nhánh không-MC** của `QĐ-093` vế 3 và có hiệu lực **ngay**, kèm một dòng nhật ký ghi rõ lý do chuyển nhánh.

**Vì sao không đặt ngưỡng.** Một con số chờ ở đây là **số ma** — không luật gốc nào và không quyết định nào trong sổ này hàm ý được nó, cùng lý do `QĐ-006` từ chối cửa sổ ân hạn. Điều kiện *"còn phiên MC nào không"* là **quan sát được của server**, nên nó là cửa đúng, y như `QĐ-093` chọn *mất kết nối* thay vì một ngưỡng thời gian.

**Vì sao mốc là phiên CUỐI CÙNG.** Với nhiều phiên MC (`QĐ-100`), chuyển nhánh ngay khi **một** phiên rớt sẽ để một MC rớt mạng cướp mất quyền quyết của những MC còn đang ngồi đó.

*Nguồn*: `[CHỦ DỰ ÁN]` · `[SUY RA]` từ `QĐ-006` *(không đặt số ma làm ngưỡng)*

### QĐ-100 — Nhiều phiên MC: ACCEPT BẤT KỲ, quyết định tới trước thắng

**Quyết định.** Prompt duyệt cú giành lên **mọi** phiên MC đang kết nối, và **bất kỳ phiên nào** cũng quyết được — **không** có phiên MC chính, **không** thứ tự ưu tiên. Quyết định **tới server đầu tiên** theo server timestamp là quyết định có hiệu lực, **bất kể** nó là Duyệt hay Từ chối; server đóng prompt ở mọi phiên còn lại. Quyết định tới sau **bị từ chối, không lật** kết quả, nhưng **vẫn vào `AuditLog`** kèm trạng thái bị từ chối.

**Prompt "không đóng được" nói về MC, không nói về server.** MC không tự tắt được prompt; server đóng nó khi — và chỉ khi — cú giành đã phân giải.

**Vì sao không có MC chính.** Mọi phiên MC đều mang cùng một permission `PERM-054`; dựng thêm khái niệm *"MC chính"* là thêm một trạng thái phải gán, phải chuyển giao khi người đó rớt, và phải kiểm ở cửa duyệt — ba thứ để đổi lấy không gì cả. Quyết định này **không cấp thêm quyền nào**: `QĐ-094` *(MC giữ đúng một permission ghi)* đứng nguyên.

**Vì sao không ưu tiên "Từ chối thắng".** Một luật như thế biến bất kỳ MC nào thành người phủ quyết, và nó nói rằng hệ thống tin cú Từ chối hơn cú Duyệt — không có căn cứ nào cho việc đó. Server timestamp là phân xử duy nhất, đúng khuôn `QĐ-103` bước 1.

*Nguồn*: `[CHỦ DỰ ÁN]` · vế phân xử: `QĐ-103`

### QĐ-045 — Quá grace thì hệ thống CHỈ TÔ NỔI BẬT; admin là người quyết

**Quyết định.** Grace **120 giây** giữ ghế và state-sync. Quá grace, hệ thống **chỉ tô nổi bật** ghế trên màn admin kèm thời lượng mất kết nối — **không tự loại, không tự xoá**. Không có chính sách dropout tự động nào; `dropoutPolicy` **không tồn tại**.

**Hệ quả.** Grace là **khuyến nghị**, không phải ràng buộc: admin can thiệp sớm cũng được. Ghế mất kết nối giữa vòng **không cản trận chạy tiếp**.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-046 — Ghế kết nối lại được khôi phục kể cả GIỮA CÂU

**Quyết định.** Server đẩy đủ dữ kiện để client **dựng lại đúng màn đang thi**, kể cả khi câu đang mở và đồng hồ đang chạy.

**Ba ràng buộc.**
1. **Đồng hồ không reset** — client dựng lại từ **hạn chót theo server time**, không phải từ *"còn N giây"*. Mất kết nối **không mua thêm thời gian**.
2. **Không có đáp án trong gói** — payload đi qua đúng bộ lọc theo vai như mọi kênh khác. Khôi phục **không phải** đường vòng để lộ dữ liệu.
3. **Không sinh event** — khôi phục là thao tác **đọc**, không phải ghi.

**Thứ không khôi phục được**: ký tự đang gõ dở mà **chưa gửi** — nó chưa bao giờ tới server.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-047 — v1 KHÔNG có kick; dùng VÔ HIỆU HOÁ / KÍCH HOẠT LẠI

**Quyết định.** Admin bật/tắt quyền thao tác của một ghế, **đảo ngược được**, dùng **mọi lúc** trong một trận chưa đóng sổ — kể cả giữa một câu đang mở. Ghế bị vô hiệu hoá **vẫn ở trong trận**: giữ nguyên điểm, giữ nguyên vị trí, vẫn trên mọi bảng; chỉ **mất quyền thao tác** và không được đề xuất lượt.

**Vì sao bỏ ràng buộc "chỉ ở `LOBBY`" của phiên bản kick.** Ràng buộc cũ dựng trên tính **một chiều** của kick: rời một ghế khỏi trận giữa lúc câu đang mở làm hụt đầu vào của những phép tính đang dở. Vô hiệu hoá **không rời ai** — mọi phép tính vẫn đủ đầu vào, chỉ là ghế đó không nộp gì. Bắt đợi `LOBBY` sẽ làm mất đúng tình huống cần nó nhất: **máy một ghế chết giữa vòng**.

**Đây là cờ HÀNH CHÍNH, phạm vi TRẬN, nằm NGOÀI `QĐ-033`.** `QĐ-033` dọn cờ **do một vòng sinh ra**; cờ này do **admin** sinh ra và tồn tại tới khi admin gỡ. Nếu bị dọn mỗi lần mở vòng thì một ghế hỏng máy sẽ tự sống lại giữa trận.

**Không có luật riêng cho ghế bị vô hiệu hoá.** Giữa một câu, nó được xử **y như ghế không trả lời**. Thấy bất công ⇒ admin **cộng tay** (`QĐ-014`). Cố ý không thêm ngoại lệ — mỗi ngoại lệ là một nhánh phải kiểm thử.

**Vô hiệu hoá KHÔNG phải hệ quả của mất kết nối** — hai chuyện độc lập, hai nút khác nhau.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-172 — Gán ghế ở cấp CONTEST làm mặc định; CHỤP vào trận lúc bắt đầu; đổi được ở phòng chờ

**Quyết định.** Ba vế:

1. **Gán ghế và vị trí đặt ở cấp contest**, làm **bản gán mặc định** cho mọi trận của contest đó.
2. **Trận chụp bản gán mặc định lúc bắt đầu.** Từ đó trận giữ bản của riêng nó.
3. **Bản gán của trận đổi được ở phòng chờ.**

**Vì sao.** Contest là bản thiết kế, trận là một lần chạy (`QĐ-039`); một contest chạy nhiều trận với cùng người thi thì gán lại từ đầu ở mỗi trận là việc lặp. Chụp vào trận là đúng khuôn mọi cấu hình khác của contest: trận đọc cấu hình **hiện tại** rồi giữ bản của riêng nó, nên sửa contest giữa hai trận không đụng trận đã chạy (`QĐ-039` §Hệ quả).

**Hệ quả.**

- *Phòng chờ* là **`LOBBY` của trận, trước cú bấm bắt đầu trận**.
- Đổi ghế ở phòng chờ **chỉ áp cho trận đó**; **không** ghi ngược về bản gán mặc định của contest.
- Sửa bản gán mặc định ở contest **chỉ áp cho các trận chưa chụp**; trận đã chụp giữ bản của riêng nó.
- **Cú đổi ghế đầu tiên ở phòng chờ là một lần chụp sớm**: trận lấy bản mặc định hiện tại, áp thay đổi, và từ đó giữ bản của riêng nó. Sửa mặc định sau đó **không** đè thay đổi ở phòng chờ. Trận chưa ai đổi ở phòng chờ vẫn chụp lúc bắt đầu.
- Ranh giới của `QĐ-039` giữ nguyên: *ghế đã gán* vẫn thuộc **trận** — nay là bản chụp từ mặc định của contest.

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026: "gán ở contest làm mặc định, chụp vào trận lúc bắt đầu, đổi được ở phòng chờ")* · ba vế đầu của *Hệ quả*: `[CHỦ DỰ ÁN]` *(chốt theo uỷ quyền 09/12/2026)* · vế chụp sớm: `[SUY RA]` — thay đổi có chủ đích của người vận hành không được mất âm thầm vì một lần sửa mặc định · nền: `QĐ-039` · `STATE-001`

### QĐ-180 — MC THẤY ghế mất kết nối, chỉ đọc

**Quyết định.** Màn MC hiện **cờ mất kết nối** của từng ghế trên **bảng điểm MC**. Đây là thông tin **chỉ đọc**: MC không có nút nào cho ghế mất kết nối; phán quyết *giữ* / *gia hạn* vẫn là của admin (`QĐ-045`, `QĐ-181`).

**Vì sao.** MC là thẩm quyền **nói** trên sân khấu (`QĐ-001`) và cần biết một ghế đang mất kết nối để thông báo. Thêm một thông tin đọc không thêm quyền ghi nào: `QĐ-093` — MC có đúng một quyền ghi — giữ nguyên.

*Nguồn*: `[CHỦ DỰ ÁN]` *(chốt theo uỷ quyền, chủ dự án xác nhận 09/12/2026)* · căn cứ: MC là thẩm quyền nói (`QĐ-001`); không thêm quyền ghi (`QĐ-093`) · nền: `QĐ-045`

### QĐ-181 — "GIỮ" khác "GIA HẠN" ở ghế mất kết nối

**Quyết định.** Hai lựa chọn của admin cho ghế mất kết nối (`QĐ-045`) có **hai hiệu lực khác nhau**:

| Lựa chọn | Hiệu lực |
|---|---|
| **Giữ** | Chờ **không hạn**. Tắt cảnh báo nổi bật trên màn admin; ghế **vẫn mang nhãn mất kết nối** |
| **Gia hạn** | Hạn mới = **thời điểm bấm Gia hạn** + `disconnectGraceMs` *(RuleConfig)*; tới hạn mà ghế chưa nối lại thì **cảnh báo lại** |

**Cả hai không sinh event điểm.**

**Vì sao.** `GR-036` C3 chỉ nói cả hai là *"chờ tiếp"* — hai nút cùng một hiệu lực thì một nút thừa. Cách tách này cho hai nút hai hiệu lực mà không thêm luật: không tự loại, không tự vô hiệu hoá, máy vẫn chỉ báo (`QĐ-045`).

**Vì sao khoảng gia hạn tính từ cú bấm**, không cộng vào hạn chờ hiện tại: người vận hành đoán được mốc cảnh báo kế tiếp chỉ bằng *"bây giờ + ngưỡng"*, bất kể bấm trước hay sau ngưỡng.

**Không đổi gì.** Ngưỡng chờ mặc định vẫn **120 giây** (`QĐ-045`) · vô hiệu hoá vẫn là quyết định riêng, không phải hệ quả của mất kết nối (`QĐ-047`).

*Nguồn*: `[CHỦ DỰ ÁN]` *(chốt theo uỷ quyền, chủ dự án xác nhận 09/12/2026; mốc gốc của khoảng gia hạn chốt theo uỷ quyền 09/12/2026)* · căn cứ: `GR-036` C3 · nền: `QĐ-045`, `QĐ-047`

---

# J. Hiển thị và bảo mật

### QĐ-070 — Admin mất kết nối là ca của CLIENT, không có cơ chế riêng

**Quyết định.** Admin là **một client như mọi client**. Rớt mạng thì quay lại và **khôi phục từ state của server** — cùng cơ chế với ghế thí sinh (`QĐ-046`). **Không** đóng băng đồng hồ, **không** tự tạm dừng trận, **không** có vai dự phòng tự động.

**Server sập không làm mất trận**: khởi động lại thì trận được dựng lại từ nhật ký sự kiện (`QĐ-177`). Ranh giới đã chấp nhận là **phần event chưa ghi bền** lúc sập — phần đó mất, không có cơ chế cứu riêng; đây là ranh giới có chủ đích, không phải chỗ thiếu đặc tả.

**Vì sao.** Mọi phương án *"máy tự xử khi vắng admin"* đều đụng `QĐ-001`: máy không được tự phán quyết. Đóng băng đồng hồ thì đụng `QĐ-030`. Đường duy nhất còn lại — cũng là đường rẻ nhất — là **coi admin như client** và dựa vào chính cơ chế khôi phục đã có.

**Hệ quả.** Trong lúc admin vắng, **đồng hồ vẫn chạy** và thí sinh vẫn bị khoá theo giờ. Đây là **hệ quả được chấp nhận**, không phải lỗi. Van thoát sau sự cố là **điều chỉnh điểm thủ công** (`GR-029`) hoặc **bỏ / chạy lại vòng** (`GR-030`) — admin xem lại lịch sử rồi quyết.

Vì quyền điều khiển gắn với **phiên** (`QĐ-008`), một tài khoản admin khác **tiếp quản được** khi phiên cũ mất kết nối.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-048 — Admin TOÀN QUYỀN mở và đóng đáp án, ô chữ

**Quyết định.** Quyền không điều kiện. Thao tác **mở** đi qua **dialog Yes/No** để tránh bấm nhầm.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-049 — Màn công bố kết quả là LỚP PHỦ, không phải một bước của luồng thi

**Quyết định.** Lớp hiển thị bảng xếp hạng, **chồng lên** trạng thái đang chạy mà **không huỷ** nó. Hệ thống **gợi ý** mở ở hai mốc — hết vòng và hết trận — nhưng admin mở/đóng **tuỳ ý, bất cứ lúc nào**. **Không có bộ đếm tự đóng.**

**Ba ràng buộc nội dung.**
1. Thứ hạng **do server tính và đẩy xuống**; client chỉ render. Client tự tính thì một máy lỡ mất một lệnh điểm sẽ hiện bảng khác server.
2. Hoà điểm ⇒ **ĐỒNG HẠNG**, hạng kế **nhảy qua** số người đồng hạng.
3. Điểm hiển thị = `reduce(event log)` tại thời điểm mở; **điểm âm hiển thị bình thường**.

**Nhịp lộ từng người là ANIMATION client-side**, không phải engine.

**Mở ở `TIE_BREAK`**: nhóm chưa phân định hiện **ĐỒNG HẠNG** — đúng như trạng thái thật lúc đó. Không ẩn bảng, không bịa thứ tự tạm: bảng xếp hạng là **ảnh chụp** của `reduce(event log)`, và ở mốc đó hai người **đang** bằng điểm nhau thật.

**Lớp phủ áp cho MỌI vai, gồm cả máy thí sinh** — điểm vốn đã công khai với mọi vai (`QĐ-015`) nên không lộ thêm gì.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-050 — Banner tạm dừng: chặn toàn cục, KHÔNG CHỮ

**Quyết định.** Lớp phủ chặn **toàn bộ** thao tác trên máy thí sinh và báo tạm dừng trên viewer/overlay. **Không chữ, không lý do.** Máy admin **không bị phủ**. **Chỉ bật được khi không đồng hồ nào đang chạy.**

**Vì sao có ràng buộc đồng hồ, và chiều ngược lại của nó.** Nếu bật được lúc đồng hồ chạy thì thí sinh bị chặn trong khi giờ vẫn trôi. Chiều ngược lại là **suy ra và bắt buộc**: **không start timer được khi banner đang bật** — thiếu nó thì admin cứ mở banner lúc rảnh rồi start timer, đúng cái tình huống muốn tránh.

**Hệ quả.** Không tồn tại thời điểm nào banner và một đồng hồ đang chạy cùng có mặt, nên câu hỏi *"banner có đóng băng đồng hồ không"* **không có chủ ngữ** — `QĐ-030` không cần ngoại lệ.

*Nguồn*: `[CHỦ DỰ ÁN]` + `[SUY RA]` (chiều thứ hai)

### QĐ-115 — Banner tạm dừng CHE TOÀN BỘ màn thí sinh, không chỉ chặn thao tác

**Quyết định.** Trên **máy thí sinh**, banner tạm dừng **che toàn bộ màn**: thí sinh **không thấy** bảng điểm, **không thấy** đồng hồ, **không thấy** câu hỏi. Nó **không** chỉ là một lớp báo hiệu chồng lên giao diện còn đọc được.

Đây là **ngoại lệ tường minh và duy nhất** của `PRD-REQ-067` *(máy thí sinh hiện bảng điểm của tất cả các ghế, realtime)*.

**Che ≠ đổi.** Dữ liệu bên dưới **vẫn chảy** — server vẫn đẩy, client vẫn nhận, banner chỉ phủ lên trên. Tắt banner ⇒ thí sinh thấy **trạng thái hiện tại**, kể cả điểm đã đổi trong lúc bị che *(admin vẫn điều chỉnh điểm, bỏ vòng, hoàn nguyên được — `STATE-040` §Cho phép)*. Vì thế `INV-021` **không** bị đụng, và **không** phát sinh bài toán đồng bộ lại khi tắt banner.

**Vì sao.** Banner tạm dừng tồn tại để **trận dừng thật**. Nếu thí sinh vẫn thấy câu hỏi đang mở và vẫn theo dõi được bảng điểm để tính toán, thì thứ đang dừng chỉ là **đồng hồ**, không phải **trận** — và banner tụt xuống thành một thông báo trang trí.

Nó cũng khớp chính `QĐ-050`: banner **KHÔNG CHỮ**, *"khán giả tự hiểu từ bối cảnh sân khấu"*. Một tấm che cố ý **không truyền đạt gì** mà vẫn để lộ bảng điểm bên dưới là mâu thuẫn nội tại.

**Không đụng bất biến nào.** `INV-016` *(đồng hồ không đóng băng)* không có chủ ngữ ở đây — `QĐ-050` đã khai banner và đồng hồ **loại trừ lẫn nhau**, nên dưới banner **không có đồng hồ nào** để chạy hay để đóng băng. `INV-021` giữ nguyên vì che không phải đổi.

**Phạm vi.** Chỉ **máy thí sinh**. Màn khán giả và lớp phủ dựng stream giữ nguyên hành vi của `QĐ-050` — báo hiệu thuần thị giác. Màn admin **không bị phủ**. Màn MC cũng **không bị phủ** — xem `QĐ-116`.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-116 — Banner tạm dừng KHÔNG phủ màn MC

**Quyết định.** Banner tạm dừng tác động lên đúng **hai** loại màn:

| Loại màn | Tác động |
|---|---|
| **Máy thí sinh** | Che **toàn bộ** màn *(`QĐ-115`)* **và** chặn **toàn bộ** thao tác |
| **Màn khán giả · lớp phủ dựng stream** | Báo hiệu **trận đang tạm dừng**, thuần thị giác, **không chữ** |

**Hai loại màn KHÔNG bị phủ**: **màn admin** *(đã khai ở `QĐ-050`)* và **màn MC**. Trên màn MC, câu hỏi và đáp án **vẫn đọc được**, và prompt duyệt cú **giành quyền điều khiển** *(`QĐ-093`)* **vẫn bấm được** trong lúc banner đang bật.

**Vì sao — hai lập luận độc lập.**

1. **Vế *"chặn thao tác"* không có đối tượng trên màn MC.** Màn `/mc` là **read-only** trừ đúng một prompt (`QĐ-001`, `QĐ-093`). Nhóm lớp phủ chặn-toàn-cục được định nghĩa bằng việc nó **chặn thao tác**; áp nó lên một màn không có thao tác nào thì chỉ còn vế *"che nội dung"* — mà che nội dung của MC là **phá đúng lý do màn MC tồn tại**: MC là người **đọc câu hỏi** trên sân khấu.
2. **Phương án ngược lại đẻ ra một ca kẹt mà nguồn không có.** Tổ hợp *(banner đang bật × phiên admin giữ quyền **mất kết nối** × một admin khác bấm giành)* **dựng được**. Nếu banner chặn cả prompt `STATE-039` thì cú giành **không ai duyệt được**, và trận kẹt ở **đúng tình huống** `QĐ-093` được viết ra để cứu.

**MC vẫn biết trận đang tạm dừng — qua kênh người, không qua lớp phủ.** MC là vai **có mặt tại sân khấu** và là người tuyên bố việc tạm dừng bằng **lời** (`QĐ-001` tầng MC). Đây cùng khuôn với chính `QĐ-050`: banner **không chữ** vì *"khán giả tự hiểu từ bối cảnh sân khấu"*.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-117 — Banner tạm dừng và lớp công bố kết quả LOẠI TRỪ LẪN NHAU

**Quyết định.** Ràng buộc **hai chiều**: không mở được **lớp công bố kết quả** khi **banner tạm dừng** đang bật, và không mở được **banner** khi **lớp công bố** đang bật.

Ở cả hai chiều, nút **không bật**; lệnh lọt tới server thì bị **từ chối** kèm phản hồi hạng **invalid state**; **không ép được**.

**Đây là INVALID STATE, không phải chỗ chặn cứng thứ tư.** Ba chỗ chặn cứng của luật chơi (`QĐ-003`) đều là **ngưỡng tài nguyên**. Cặp này là một **thao tác không có đối tượng** ở trạng thái hiện tại — cùng hạng với cặp *banner × đồng hồ* của `QĐ-050`, và cùng cách phản hồi.

**Vì sao — và phương án bị loại.** Câu hỏi gốc là *"lớp nào hiển thị trên cùng khi hai lớp cùng bật"*. Có hai đường trả lời:

- **Dựng thứ tự chồng lớp** *(bị loại)*: mở một trục mới phải duy trì cho **mọi cặp** lớp phủ về sau, và mỗi lớp phủ thêm vào phải trả lời lại câu hỏi đó.
- **Loại trừ** *(chọn)*: **dùng lại** một pattern đã có trong hệ thống — chính `QĐ-050` — và đóng hẳn câu hỏi cho cặp duy nhất dựng được trên hai kênh public. Nó cũng buộc admin **kết thúc dứt điểm** phần công bố trước khi tạm dừng trận, thay vì để hai thông điệp trình diễn chồng nhau trên sóng.

**Hệ quả — thu hẹp một bất biến, không phủ định nó.** *"Nhiều lớp phủ bật cùng lúc là hợp lệ"* (`QĐ-049`, `QĐ-050`) chịu **một ngoại lệ đã liệt kê**. Vế đó vốn được viết làm **hệ quả** của lập luận *"đừng nhét lớp phủ vào enum cấp trận"*; quyết định này **không** nhét chúng vào enum — nó chỉ thêm **một** guard giữa **hai** lớp cụ thể. Mọi tổ hợp lớp phủ khác vẫn bật cùng lúc được, và mở/đóng lớp phủ vẫn **không** đổi trạng thái bên dưới.

**Không mở rộng.** Quyết định này **không** được đọc thành một quy tắc thứ tự chồng lớp hay một quy tắc loại trừ chung cho các cặp lớp phủ khác.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-096 — Khán giả và lớp phủ vào bằng ĐÚNG URL; không tài khoản, không vai, không bước nhập mã

**Quyết định.** Hai kênh public — **màn khán giả** và **lớp phủ dựng stream** — vào phòng bằng **một URL**. Ba vế:

1. **Mã phòng 6 số nằm TRONG URL.** Mở đúng URL là vào phòng — **không** màn đăng nhập, **không** bước nhập mã riêng, **không** chờ duyệt.
2. **Không tài khoản và không vai.** Hai kênh này nằm **ngoài** hệ phân quyền: không `User`, không phép gán, không permission nào trong catalog (`QĐ-094`, `permissions.md` §8). Chúng không phải một vai có túi rỗng.
3. **URL là thứ DUY NHẤT giữ quyền vào.** Ai có URL thì vào được; không có yếu tố thứ hai.

**Vì sao.** Khán giả là số đông và ẩn danh — không phát tài khoản cho từng người được, và một bước gõ mã trước giờ phát sóng chỉ là ma sát: người tổ chức vẫn phải phát cái gì đó, nên phát thẳng đường dẫn là hình thái ít bước nhất. Với lớp phủ thì càng rõ: phần mềm dựng stream nhận **một URL**, nó không có chỗ cho ai gõ mã.

**Hệ quả về bảo mật, đã chấp nhận.** URL **rò dễ hơn** mã gõ tay — nó nằm trong lịch sử trình duyệt, trong ảnh chụp màn hình, trong tin nhắn chuyển tiếp, và trong thanh địa chỉ khi lên hình. Đây là `AS-5` ở dạng nặng hơn: *ai có đường dẫn đều thấy tên và trường lớp của thí sinh*. Hàng rào còn lại **không đổi** và là toàn bộ những gì có: **rate-limit** cổng khán giả và nút **khoá cổng** của admin (`QĐ-067`, `PRD-REQ-086`). Tài liệu vận hành phải nói thẳng: **coi đường dẫn phòng như một thứ phát ra thì không thu lại được.**

**Không đổi gì.** Chiều truyền — hai kênh vẫn **một chiều, không có đường ghi** (`QĐ-088`) · phạm vi đáp án — lớp phủ vẫn nhận từ mốc câu khép (`QĐ-080`) · read-only vẫn là tính chất **cấu trúc**.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-178 — Thẻ xem trước của URL phòng khán giả chỉ mang TÊN CONTEST

**Quyết định.** HTML ban đầu của URL phòng khán giả mang **thẻ xem trước** theo chuẩn **Open Graph** và **Twitter Card**, để ứng dụng nhắn tin và mạng xã hội dựng được thẻ khi đường dẫn được chia sẻ. Nội dung thẻ là **tên contest**. Thẻ **MUST NOT** chứa đề, đáp án hay điểm, ở **bất kỳ** thời điểm nào của trận. **Cổng đang khoá** (`QĐ-102`) vẫn trả **thẻ tĩnh** đó.

**Vì sao.** Đường dẫn phòng được phát đi qua tin nhắn (`QĐ-096`). Bộ dựng thẻ của các nền tảng đọc HTML **không cần phiên, không cần quyền**, nên thứ nằm trong thẻ coi như đã công bố cho bất kỳ ai cầm link — vì thế thẻ chỉ mang tên contest và không bao giờ mang dữ liệu trận. Thẻ tĩnh không mở phiên khán giả nào, nên khoá cổng không có gì để chặn ở đó.

**Không đổi gì.** Hàng rào đáp án (`GR-037`) — thẻ không phải một đường dữ liệu trận · khoá cổng vẫn chặn **phiên khán giả mới** (`PRD-REQ-086`).

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026: thẻ xem trước URL phòng — Open Graph, Twitter Card)* · nền: `QĐ-096`, `QĐ-102` · `GR-037`

### QĐ-179 — Lớp phủ vào bằng MÃ PHÒNG CHUNG, URL riêng `/overlay`, KHÔNG token

**Quyết định.** Lớp phủ dựng stream vào phòng bằng **cùng mã phòng 6 số** với màn khán giả, qua **URL riêng** có đường dẫn `/overlay`. **Không** có token hay yếu tố thứ hai riêng cho lớp phủ.

**Vì sao.** Lớp phủ chỉ đọc **đúng dữ liệu public** của màn khán giả, qua một kênh không có đường ghi (`QĐ-088`) — token không bảo vệ thêm được gì. Ứng dụng Olympia đã khảo sát cũng tách trang lớp phủ và cho vào bằng cùng mã phòng.

**Hệ quả.** Ai có URL khán giả cũng suy ra được URL lớp phủ, và lớp phủ vào được kể cả khi cổng đang khoá (`QĐ-102`). Đây là **chủ đích**, không phải lỗ hổng: lộ URL lớp phủ không lộ thêm dữ liệu nào. **Viết lại §Vì sao của `QĐ-102`** cho khớp.

*Nguồn*: `[CHỦ DỰ ÁN]` *(chốt theo uỷ quyền, chủ dự án xác nhận 09/12/2026)* · căn cứ: `QĐ-088`; ứng dụng Olympia đã khảo sát tách trang lớp phủ, vào bằng cùng mã phòng · nền: `QĐ-096`, `QĐ-102`

### QĐ-051 — Đáp án chỉ rời server tới ADMIN và MC **trước mốc công bố**

**Quyết định.** Trước mốc công bố, thí sinh, viewer và overlay **không** nhận đáp án chuẩn. Admin và MC được xem **mọi lúc**, không phụ thuộc cấu hình, mỗi lần xem vào audit.

**Thi hành bằng PERMISSION, không bằng tên vai** (`QĐ-094`). Quyền này là `PERM-045` `match.readAnswer`; hai vai nêu trên là hai vai **dựng sẵn** giữ nó, không phải điều kiện của cửa kiểm.

**Mốc công bố là CÂU KHÉP** (`QĐ-080`). Từ mốc đó, đáp án được đẩy tới **thí sinh, viewer và overlay** theo cờ `revealAnswerAfterJudge`; overlay nhận **cùng lúc và cùng điều kiện với viewer**, không có lệnh cấm riêng nào.

**Hệ quả.** Mọi kênh đều đi qua cùng một bộ lọc theo vai — kể cả gói khôi phục kết nối (`QĐ-046`) và lớp công bố (`QĐ-049`).

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-080 — Công bố đáp án tại mốc CÂU KHÉP, cho cả overlay

**Quyết định.** Bốn vế, không tách rời được:

1. **Mốc công bố là CÂU KHÉP**, không phải *"đã chấm"*. Câu khép = **không còn ai được trả lời câu đó nữa**. Ở Khởi động, VCNV hàng ngang, VCNV ô trung tâm và Tăng tốc, hai mốc **trùng nhau**. Ở **Về đích** thì không: cú bấm *chấm Sai* của người thi chính **chính là** cú mở cửa sổ cướp quyền (`GR-018`), nên câu chỉ khép **sau khi cửa sổ cướp đóng và người cướp đã được chấm** — hoặc hết 5 giây không ai bấm.
2. **Phạm vi người nhận là cả bốn vai còn lại**: thí sinh · viewer · **overlay**. Overlay **không** có lệnh cấm riêng.
3. **`revealAnswerAfterJudge` là cờ cấp trận, mặc định BẬT cho cả `official` lẫn `practice`.** Admin tắt được cho từng trận. **Không đường nào vòng qua cờ** — kể cả câu bị bỏ qua ở vế 4.
4. **Ba ca biên:**
   - **Câu bị bỏ qua** *(Khởi động lượt chung, hết 3 giây không ai bấm chuông — `GR-005`)*: câu **chưa từng được chấm** nhưng **đã tiêu**. **VẪN công bố.**
   - **Phán quyết *Huỷ kết quả*** (`QĐ-061`): **KHÔNG** tự công bố.
   - **Chướng ngại vật**: **KHÔNG** theo cơ chế này. Đáp án Chướng ngại vật giữ nguyên `GR-012` — lộ khi có người giải đúng, hoặc khi admin bấm công bố.

**Vì sao.**

*Vì sao mốc là **câu khép** chứ không phải **đã chấm**.* Ở Về đích hai mốc lệch nhau, và lệch đúng vào chỗ đắt nhất trận. Công bố tại *chấm Sai* nghĩa là: A sai ⇒ đáp án hiện lên mọi màn hình ⇒ B bấm chuông trong 5 giây, đọc lại thứ vừa thấy ⇒ **B +30, A −30**. Cướp quyền là cơ chế chuyển điểm lớn nhất của vòng quyết định; công bố sớm **xoá sổ nó** và biến vòng thành cuộc thi bấm chuột. Đây là **sai luật gốc**, không phải lệch trải nghiệm.

Chọn *"câu khép"* thay vì *"đã chấm, trừ Về đích"* vì nó **không đẻ nhánh đặc biệt**: mốc này đã có sẵn trong đặc tả — `TERM-031` ghi *"cửa sổ cướp **thuộc về câu và khép theo câu**"*, và `STATE-021 → EVENT-003` chính là nó.

*Vì sao mở cho overlay.* Overlay là kênh đẩy dữ liệu cho phần mềm dựng hình. Công bố đáp án trên sóng sau khi đã chấm là chuẩn của gameshow truyền hình; một lệnh cấm tuyệt đối *(phương án bị loại)* chỉ khiến người dựng hình phải chèn tay đáp án từ một nguồn khác.

*Vì sao `GOAL-005` không bị vi phạm.* Mục tiêu là *"đáp án không bao giờ tới client **trước lúc công bố**"*. Tại mốc câu khép, câu đã hỏi xong và đề đã lộ — không còn gì để giữ. Ràng buộc chỉ **dịch chỗ**: không phải *ai được thấy* mà **đáp án được phép rời server vào lúc nào**.

*Vì sao Huỷ kết quả không tự công bố, trong khi câu bị bỏ qua thì có.* Câu bị bỏ qua là một kết cục **bình thường** của luật — MC đọc đáp án lên là việc thường ngày. *Huỷ kết quả* thì gần như luôn gắn với **tình huống sự cố đang được xử lý**: câu chỉ có bản gửi quá hạn, hoặc câu đang mở bị khép vì kết thúc vòng khẩn cấp (`QĐ-034`). Tự đẩy đáp án lên sân khấu giữa lúc admin đang chữa sự cố là gây nhiễu. Admin vẫn **mở tay được** theo `QĐ-048`.

*Vì sao Chướng ngại vật đứng ngoài.* Đáp án Chướng ngại vật không thuộc một câu hỏi nào — nó là đích của cả vòng. Cuốn nó theo quy tắc công bố tự động sẽ **kết thúc vòng sớm** ngay khi hàng ngang đầu tiên khép.

**Hệ quả.**

- **Ràng buộc kỹ thuật bắt buộc**: server chỉ đẩy đáp án **tại đúng mốc công bố**. **Cấm** đẩy đáp án xuống client sớm rồi ẩn bằng một cờ hiển thị. Đây là **lỗi của tiền lệ Athena** — nó nạp toàn bộ ngân hàng đề xuống mọi máy client, mã hoá bằng phép dịch ký tự, và chỉ dựa vào một cờ `Visibility` của giao diện; đáp án nằm sẵn trong bộ nhớ máy thí sinh suốt trận. Đó đúng là `PS-6`.
- **Công bố là một chiều ở phía engine**: đã công bố thì engine không tự thu lại. Quyền **đóng thủ công** của admin giữ nguyên theo `QĐ-048`.
- `INV-017` không có ngoại lệ riêng cho overlay; vế *"không thứ gì tự lộ"* của `GR-008` áp cho **bài làm của thí sinh khác**, không áp cho **đáp án chuẩn** sau mốc câu khép.
- Ba loại thông tin có ba chế độ: **đáp án chuẩn** = mật tới mốc câu khép, sau đó công khai theo cờ · **bài làm của thí sinh khác** = ẩn tạm thời, lộ khi admin bấm · **điểm số** = công khai luôn luôn.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-118 — Đáp án Chướng ngại vật tới CẢ overlay: đứng ngoài cơ chế công bố chỉ đổi THỜI ĐIỂM, không đổi NGƯỜI NHẬN

**Quyết định.** Khi đáp án **Chướng ngại vật** lộ theo `GR-012` — có người giải đúng, hoặc admin bấm công bố — nó tới **cả màn khán giả lẫn lớp phủ dựng stream**, **cùng lúc và cùng điều kiện**. Không có lệnh cấm riêng nào cho lớp phủ ở đường này.

**Hai trục, đừng trộn.**

| Trục | Đáp án Chướng ngại vật |
|---|---|
| **THỜI ĐIỂM** — lộ lúc nào | **Ngoài** cơ chế của `QĐ-080`: không theo mốc câu khép, không theo cờ `revealAnswerAfterJudge`; theo `GR-012` |
| **NGƯỜI NHẬN** — lộ cho ai | **Trong** phạm vi chung: hai kênh public nhận **như nhau**, theo `QĐ-080` vế 2 |

`QĐ-080` vế 4 loại Chướng ngại vật khỏi **trục thứ nhất**, và chỉ trục thứ nhất. Trục thứ hai theo `QĐ-080` vế 2: overlay **không** có lệnh cấm riêng.

**Vì sao phương án ngược lại bị loại.** Giữ lệnh cấm riêng ở đúng đường này biến **bản phát sóng** — kênh đông người xem nhất — thành kênh **duy nhất** không thấy khoảnh khắc mở toàn bộ miếng ghép, tức **cao trào của cả vòng** Vượt chướng ngại vật. `QĐ-102` đã khai lớp phủ là *"chính buổi phát sóng, không phải khán giả của nó"*. Nó cũng **không bảo vệ được gì**: tới mốc đó đề đã lộ cho toàn bộ khán giả tại chỗ.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-072 — Ba hạng cảnh báo giao diện, phân biệt bằng thứ chúng bảo vệ

**Quyết định.** Đúng **ba** hạng, không hơn:

| Hạng | Dùng khi | Hình thức | Bắt lý do |
|---|---|---|---|
| **Toast** | Thao tác ở **invalid state** — không tồn tại đường thực hiện | Thông báo trôi, **nói rõ vì sao** | Không |
| **Dialog Yes/No** | Thao tác **không hoàn tác được** nhưng hợp lệ — mở đáp án, xác nhận tín hiệu, điều chỉnh điểm | Hộp thoại hai nút | Chỉ điều chỉnh điểm |
| **Dialog phá huỷ** | Bỏ vòng · chạy lại vòng · kết thúc sớm · huỷ trận | **Không tắt được** bằng `Esc` hay click ra ngoài | **Có** |

**Hình thức chi tiết từng tầng dialog** — cách thoát, bắt lý do, phím tắt — ở `QĐ-108`; ở đó *điều chỉnh điểm* là một tầng riêng, nằm giữa Yes/No thường và phá huỷ.

**Thao tác ĐÓNG hiển thị không có dialog.** Dialog chống thứ **không thu hồi được**; đóng lại thì mở lại được và không lộ thêm gì.

**Cảnh báo lệch luật là dialog Yes/No, không bắt lý do.** Nó **nêu tên luật đang bị lệch** và **không tự đóng** — admin có thể đang nhìn chỗ khác.

**Vì sao.** Toast và dialog trông giống nhau với người dùng nhưng khác nhau ở chỗ **ép được hay không**: toast là *"không có đường này"*, dialog là *"có đường, bạn chắc chưa"*. Trộn hai thứ thì admin học sai mô hình và sẽ hoảng khi gặp toast giữa trận.

Mỗi loại invalid state phải có **thông điệp riêng**. Một câu chung chung giữa lúc đang chạy chương trình thì vô dụng.

**`Esc` ở màn thí sinh mode sân khấu**: **không làm gì** — ba vòng đó không có ô nhập để xoá, và `Esc` không bao giờ là nút quay lại ở màn thi đấu.

*Nguồn*: `[SUY RA]` từ `QĐ-004`, `QĐ-005`

### QĐ-108 — Hạng dialog xác định bằng CÁCH THOÁT; "bắt lý do" là trục riêng

**Quyết định.** Hạng của một dialog xác định bằng **cách thoát khỏi nó**. *"Bắt nhập lý do"* là một **trục độc lập**, **không** suy ra được từ hạng. Ba tầng:

| Tầng | `Esc` | Click ra ngoài | Bắt lý do | Phím tắt `Y`/`N` |
|---|---|---|---|---|
| **Phá huỷ** — bỏ vòng · chạy lại vòng · kết thúc sớm · huỷ trận | Không đóng | Không đóng | **Có** | **Không** |
| **Điều chỉnh điểm** | **Đóng, và KHÔNG lưu thay đổi** | **Không đóng** | **Có** | Có |
| **Yes/No thường** — mở đáp án · mở ô chữ · xác nhận tín hiệu · **cảnh báo lệch luật** | Đóng = **No** | Đóng = **No** | Không | Có |

**Vì sao điều chỉnh điểm là một tầng RIÊNG.** Nó có **hai** thuộc tính mà không tầng nào khác có cùng lúc: nó **đổi bảng điểm** như một thao tác phá huỷ, nhưng lại được dùng **thường xuyên** — đây là van thoát duy nhất cho mọi sai lầm trong trận (`QĐ-014` §*"sai thì admin cộng tay"*). Xếp nó vào phá huỷ thì một thao tác dùng nhiều lần mỗi trận bị khoá cứng đường thoát nhanh; xếp vào Yes/No thường thì một click chệch ra ngoài làm mất cả lượng điểm lẫn lý do vừa gõ. Tầng giữa giải đúng cả hai: **`Esc` là đường thoát nhanh có chủ đích**, **click ra ngoài không phải** — vì click chệch là tai nạn, còn `Esc` thì không ai nhấn nhầm.

**Vì sao `Esc` ở tầng giữa phải KHÔNG lưu.** Nếu nó lưu thì `Esc` thành một cú xác nhận ẩn, và admin mất đường huỷ bỏ sau khi đã gõ lý do.

**Vì sao hạng phá huỷ không có phím tắt.** Ở tầng đó admin **đang gõ lý do**, tay đã ở trên bàn phím — gán `Y` vào đó là đặt một phím bỏ vòng ngay cạnh ô nhập. Cùng lập luận đã dùng cho chuông ở `QĐ-023`: chỗ nào tay đang gõ thì chỗ đó không gán phím cho thao tác không thu hồi được.

**Hệ quả.**

- Bốn loại phản hồi phải **phân biệt được bằng mắt**: toast, và ba tầng dialog trên. `QĐ-072` nói ba là đếm **hạng cảnh báo**; đây đếm **tầng dialog**.
- `PRD.md` và máy trạng thái mô tả **hai trục** — cách thoát và bắt lý do — thay vì một danh sách thao tác.

*Nguồn*: `[CHỦ DỰ ÁN]` · vế phím tắt: `[CHỦ DỰ ÁN]` + `[SUY RA]` từ `QĐ-023`

### QĐ-112 — Control không bấm được: ẨN khi mất nghĩa, MỜ KÈM NHÃN khi bị luật cấm

**Quyết định.** Một control mà người dùng không bấm được có **hai** kết cục hiển thị, và tiêu chí phân định là **control đó có nghĩa ở pha hiện tại hay không**:

| Nhóm | Kết cục | Ca |
|---|---|---|
| **Mất nghĩa ở pha này** | **KHÔNG render**; thao tác không phản hồi | ngoài cửa sổ chuông · Câu hỏi phụ trước mốc start timer · ghế **bị loại** khỏi vòng · ghế **bị vô hiệu hoá** · mode sân khấu với nút chọn hàng ngang, chọn gói và Ngôi sao hy vọng · hàng ngang **đã mở** · nút Ngôi sao hy vọng sau mốc hiển thị câu |
| **Có nghĩa, nhưng ghế này bị luật cấm** | **render vô hiệu hoá KÈM NHÃN** nêu lý do | **sáu** ca, **sáu nhãn khác nhau**: đã bấm & bị chấm Sai ở câu này · Ngôi sao hy vọng đã dùng · lượt chọn hàng ngang đã dùng · chưa tới lượt · đang chờ admin duyệt · tín hiệu đã **trơ** vì thua tốc độ *(`QĐ-114`)* |

**Cả hai** kết cục cho ra *"không tín hiệu nào được tạo"*, nên vế mà mọi nguồn đều đồng ý **không bị đụng tới**.

**Vì sao.** `PRD-REQ-072` đòi hệ thống *"**đánh dấu rõ** đó là khoá theo luật chơi"* — mà **một nút đã ẩn thì không đánh dấu được gì**. Chọn *"ẩn hết"* cho gọn sẽ làm requirement đó **mất đối tượng** ở đúng những ca nó được viết ra để phục vụ, và chỏi mục tiêu *"thí sinh luôn biết mình đang ở đâu"*: ghế bị chấm Sai thấy nút biến mất sẽ không phân biệt được **luật cấm** với **máy hỏng**.

**Hai trục đừng lẫn.** Hạng **invalid state** của `PRD.md` §9.4 nói về **quyền ép được** *(không ép được, khác hẳn cảnh báo lệch luật vốn ép được)* — nó **không** tự nó quy định ẩn hay mờ. Mục này quy định trục hiển thị; §9.4 quy định trục quyền.

***"Chưa tới lượt"* thuộc nhóm mờ.** `GR-034` C5 đã xếp nó cạnh *đã trả lời sai* và *đã dùng hết quyền* trong cùng một dòng *"khoá theo luật chơi"*; tách nó ra sẽ chẻ chính danh sách của nguồn.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-073 — Màn chấm của admin

**Quyết định.**

- **Tô so với ĐÁP ÁN CHUẨN** — câu mang **một** đáp án chuẩn, không có danh sách đáp án tương đương; biến thể được chấp nhận ghi ở trường **giải thích đáp án** để admin đọc rồi phán quyết. Vế này viết lại theo `QĐ-182`.
- **Giữ `wordCount`** như gợi ý phụ: nguồn có ngoại lệ *"cùng tổng số chữ cái"*, admin cần con số đó để áp.
- **Tăng tốc chấm trên MỘT màn, cả bốn ghế cạnh nhau** — xếp hạng là phép tính trên toàn bảng (`QĐ-013`), chấm từng người một thì admin không thấy được thứ mình đang xếp.
- **Admin xem được lịch sử bài gửi** của một ghế, không chỉ bản đang tính. Cần cho phân xử khiếu nại; và `QĐ-029` đã giao cho admin quyền sửa, nên phải cho admin dữ liệu để sửa đúng.
- **Bản hợp lệ và bản quá hạn hiện CẠNH NHAU**, bản quá hạn tô đỏ, và **nút chấm bật được cho cả hai**. Khoá cứng bản quá hạn là lấy mất quyền phán quyết mà `QĐ-010` đã giao.

*Nguồn*: `[SUY RA]` từ `QĐ-010`, `QĐ-013`, `QĐ-029` · vế 1: `QĐ-182`

### QĐ-074 — Thao tác tay của admin THẮNG mọi cờ tự động

**Quyết định.** Admin bấm mở đáp án ⇒ đáp án ra tới **mọi vai đang xem**, kể cả khi `revealAnswerAfterJudge` **TẮT**. Cờ đó là **mặc định tự động**; cú bấm là **quyết định thủ công**, và thủ công thắng. Mỗi lần mở vào `AuditLog`.

**Mở/đóng hiển thị KHÔNG đụng tới điểm.** Hai trục khác nhau: điểm chỉ đổi qua event (`QĐ-011`). Đóng lại một ô đã mở là đổi hiển thị, không hoàn nguyên gì.

**Độc quyền admin** — chính xác hơn: **phiên đang giữ quyền điều khiển** (`QĐ-008`). MC **không có nút nào ở trục hiển thị**; nút duy nhất của MC là duyệt cú giành quyền (`QĐ-093`), và nó không đụng gì tới đáp án hay ô chữ.

**Hai đường mở, phân biệt được trong `AuditLog`**: *do-admin* (`QĐ-048`) và *do-engine* tại mốc **câu khép** theo cờ (`QĐ-080`). Thao tác tay thắng ở **cả hai chiều** mở và đóng (`QĐ-119`). Cũng phải phân biệt ô VCNV chuyển sang *đã hỏi* do **luồng** hay do **admin đánh dấu tay** (`GR-009` C12), vì hai đường đó cùng đổi băng điểm.

*Nguồn*: `[SUY RA]` từ `QĐ-048`, `QĐ-051`, `QĐ-062`

### QĐ-119 — Thao tác tay thắng ở CẢ HAI CHIỀU: cú ĐÓNG của admin chặn cú đẩy tại mốc câu khép

**Quyết định.** Khi một cú **đóng hiển thị bằng tay** của admin còn hiệu lực cho câu đang chạy, engine **không** đẩy đáp án tới thí sinh, màn khán giả và lớp phủ tại mốc **câu khép** — kể cả khi `revealAnswerAfterJudge` đang **BẬT**. Đáp án vẫn kín tới khi admin **tự mở lại**.

**Phạm vi hiệu lực: một CÂU.** Cú đóng chấm dứt bằng đúng **một** cách — admin tự mở lại. Nó **không** dính sang câu sau: sang câu mới, hành vi hiển thị quay về **mặc định do cờ cấp trận quyết định**. Đây là `QĐ-033` *(mỗi vòng bắt đầu sạch)* áp xuống cấp câu, không phải một luật mới.

**Vì sao.** `QĐ-074` đã chốt *"thao tác tay của admin **thắng mọi cờ tự động**"* nhưng chỉ minh hoạ chiều **mở**. Cú đẩy của engine tại mốc câu khép bị gác bởi **chính cờ `revealAnswerAfterJudge`**; nếu nó đè được lên một cú đóng tay thì thao tác tay **thắng cờ nhưng thua cái chạy bằng cờ** — nghĩa của `QĐ-074` rỗng đi ở đúng ca người ta cần nó. Đọc chiều đóng theo hướng ngược lại cũng chỏi `QĐ-001`: máy giữ **sự kiện**, người giữ **phán quyết**.

**Không phá *"công bố là một chiều ở phía engine"*.** Câu đó nói về **engine**: engine không tự thu lại thứ nó đã đẩy. Nó **không** nói *"cú đẩy của engine đè được lên phán quyết của người"*. Hai mệnh đề độc lập, và cả hai cùng đúng: **engine đi một chiều, admin đi được cả hai** — đó chính là hình dạng của mô hình ADVISORY.

**Hệ quả.** `AuditLog` phân biệt **hai** đường công bố: *do-admin* (`QĐ-048`) và *do-engine tại mốc câu khép* (`QĐ-080`). Trạng thái hiển thị của một câu là hàm của **cả hai**, với thao tác tay ở **hạng cao hơn**.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-075 — Mode trả lời: chụp vào trận, không thuộc preset luật

**Quyết định.**

- **Mode được CHỤP vào trận lúc start.** Sửa mode ở contest về sau **không** đụng trận đã chạy — cùng khuôn `QĐ-062`. Nhờ vậy sửa mode khi contest đã có trận `FINISHED` là **hợp lệ**, không cần chặn.
- **Mode KHÔNG nằm trong preset `O26_DEFAULT@1`.** Preset chứa **giá trị luật**; mode là **điều kiện sân khấu** — có micro không, thí sinh có bàn phím không. Nút *"Áp dụng luật 2026"* **không đụng** mode.
- **Mode CÓ đi theo contest bundle** export/import, nhưng **sửa được sau khi nhập**: nơi nhận có thể có sân khấu khác.
- **Một mode chung cho cả trận official lẫn trận practice** của cùng contest — mode là thuộc tính của **phòng**, không của **mục đích trận**. Đây là chỗ nó khác `revealAnswerAfterJudge` (`QĐ-062`), và khác **có lý do**, không phải thiếu nhất quán.
- **Biên bản ở mode sân khấu ghi Đúng/Sai, không ghi nội dung** — không có bài làm dạng chữ để ghi. Mode nhập liệu thì ghi cả nội dung.

*Nguồn*: `[SUY RA]` từ `QĐ-016`, `QĐ-017`, `QĐ-062`

### QĐ-076 — Viewer KHÔNG được báo về can thiệp của admin

**Quyết định.** Bỏ vòng, chạy lại vòng, sửa danh sách đề, gỡ lệnh cấm — viewer **không thấy thông báo nào**. Không khoá cổng phòng, không màn chờ.

**Phạm vi của *"đổi đột ngột"*** (`QĐ-188`). Khi điểm hoặc bàn cờ đổi **do một thao tác can thiệp** — bỏ vòng, chạy lại vòng, kết thúc sớm, hoàn nguyên, điều chỉnh điểm tay, sửa danh sách đề, gỡ lệnh cấm — chúng đổi **đột ngột, không hiệu ứng, không giải thích**. **Diễn biến thi** thì được có hiệu ứng sân khấu. Engine phát tín hiệu nêu **nguồn** của mỗi lần đổi; client không tự suy.

**Khuyến nghị lượt cũng chỉ tới admin và MC.** Đẩy xuống viewer là lộ **thứ tự sắp tới** — hỏng trình diễn, và trao một lợi thế mà luật không định trao.

**Vì sao.** Viewer xem một **buổi thi**, không xem một **bảng điều khiển**. Mọi thông báo kiểu *"admin vừa bỏ vòng 2"* đều biến sự cố hậu trường thành sự kiện trên sân khấu. Người giải thích chuyện đang xảy ra là **MC**, không phải giao diện.

**Cùng tinh thần, mở rộng sang màn thí sinh**: `QĐ-185`.

*Nguồn*: `[SUY RA]` từ `QĐ-035`, `QĐ-051` · vế phạm vi *"đổi đột ngột"*: `QĐ-188`

### QĐ-185 — Thí sinh, khán giả, lớp phủ KHÔNG THẤY HẬU TRƯỜNG; icon đủ nghĩa thì bỏ chữ

**Quyết định.** Hai vế:

1. **Không chữ nào nhắc hậu trường** trên màn thí sinh, màn khán giả và lớp phủ — không nhắc admin, ban tổ chức, việc *"duyệt"* hay người bấm. Trạng thái chờ ghi trung tính: ***"Đang chờ xác nhận"***.
2. **Icon đủ nghĩa thì bỏ chữ.** Tên đầy đủ nằm ở **nhãn trợ năng** và **tooltip**. Ví dụ: Ngôi sao hy vọng chỉ còn **huy hiệu ngôi sao**.

**Vì sao.** Vế 1 đưa lập luận của `QĐ-076` — người ngồi trước màn hình theo dõi một **buổi thi**, không phải một **bảng điều khiển** — sang màn thí sinh. Vế 2 bỏ chữ thừa mà vẫn giữ yêu cầu tiếp cận của `AGENTS.md` §5: nút chỉ có icon vẫn có nhãn cho trình đọc màn hình.

**Hệ quả.** Mở rộng tinh thần `QĐ-076` sang màn thí sinh · khi cần báo một can thiệp tới thí sinh, chủ ngữ là *"Hệ thống"*, không phải người bấm (`QĐ-186`).

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026, phiên mockup UX)* · nền: `QĐ-076` · `AGENTS.md` §5 *Luồng UX — Tiếp cận*

### QĐ-188 — Hiệu ứng sân khấu: DIỄN BIẾN THI có hiệu ứng, CAN THIỆP đổi đột ngột; engine phát NGUỒN thay đổi

**Quyết định.** Bốn vế:

1. **Màn khán giả và lớp phủ CÓ hiệu ứng sân khấu**, nằm trong module animation **độc lập** với engine và luật (`AGENTS.md` §6), **tắt theo cài đặt giảm chuyển động** của hệ điều hành.
2. **Diễn biến thi được có hiệu ứng**: phán quyết, cộng điểm sau phán quyết, mở câu, lộ đáp án, mở ô chữ, công bố kết quả.
3. **Thay đổi do can thiệp đổi ĐỘT NGỘT, không hiệu ứng, không giải thích**: bỏ vòng, chạy lại vòng, kết thúc sớm, hoàn nguyên, điều chỉnh điểm tay, sửa danh sách đề, gỡ lệnh cấm.
4. **Engine phát TÍN HIỆU NGỮ NGHĨA nêu nguồn** của mỗi lần điểm hoặc bàn cờ đổi. Client **MUST NOT** suy hiệu ứng từ chênh lệch trạng thái trước–sau.

**Vì sao vế 4.** Một lần hoàn nguyên làm điểm đổi y hệt một phán quyết; nhìn chênh lệch trạng thái thì client không phân biệt được hai ca. Chỉ engine biết nguồn của thay đổi, nên engine phải nói ra — cùng khuôn *"engine chỉ phát tín hiệu ngữ nghĩa"* của âm thanh (`QĐ-120`).

**Vì sao ranh giới nằm ở đó.** `QĐ-076` cấm báo khán giả về can thiệp; một hiệu ứng chạy trên một lần hoàn nguyên là thông báo bằng chuyển động. Diễn biến thi thì chính là buổi thi khán giả đang xem.

**Hệ quả.** Bổ sung vế phạm vi *"đổi đột ngột"* vào `QĐ-076`.

*Nguồn*: vế 1: `[CHỦ DỰ ÁN]` *(09/12/2026, phiên mockup UX)* · vế 2-4: `[CHỦ DỰ ÁN]` *(chốt theo uỷ quyền, chủ dự án xác nhận 09/12/2026)* — căn cứ: yêu cầu hiệu ứng sân khấu của chủ dự án va với câu chữ không điều kiện *"điểm và bàn cờ đổi đột ngột"*; mọi ca kiểm của câu chữ đó đều là thay đổi do can thiệp · nền: `QĐ-076`, `QĐ-120` · `AGENTS.md` §6

### QĐ-187 — Màn khán giả và lớp phủ KHÔNG có toast, popup hay thông báo — trừ lỗi

**Quyết định.** Hai kênh public **không** hiện toast, popup hay thông báo nào, **trừ thông báo lỗi**. Lớp phủ **mất kết nối** dùng **một chỉ báo tĩnh nhỏ**, **tự tắt** khi nối lại.

**Vì sao.** Hai kênh này là bề mặt **trình diễn** (`QĐ-121`), và lớp phủ **chính là** buổi phát sóng (`QĐ-102`): thứ gì hiện trên nó là lên sóng. Lỗi là ngoại lệ vì giao diện **không được im lặng** khi hỏng (`AGENTS.md` §5 *Luồng UX*).

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026, phiên mockup UX)* · nền: `QĐ-076`, `QĐ-102`, `QĐ-121`

### QĐ-077 — Biên bản trận ghi theo LẦN CHẠY

**Quyết định.** Một vòng chạy nhiều lần thì biên bản in **nhiều khối**, theo thứ tự thời gian. Mỗi khối mang **hai trường độc lập** (`QĐ-125`): *cách rời* — `đã bỏ` · `đã chạy lại` · `kết thúc sớm` · `hoàn thành` — và *lần chạy thứ mấy*, số nguyên từ `1`. Không gộp, không giấu lần hỏng.

**Event hoàn nguyên hiện trong biên bản** như mọi event khác — nó là một dòng có tên người bấm và lý do, không phải một phép trừ thầm lặng.

**Xuất biên bản trước khi dọn dữ liệu.** Job dọn theo retention **cảnh báo trước**, và **không** đụng biên bản đã xuất — hiện vật đã xuất nằm ngoài vòng đời của dữ liệu thô.

*Nguồn*: `[SUY RA]` từ `QĐ-011`, `QĐ-035`

### QĐ-078 — Thao tác phá huỷ có permission RIÊNG, không mặc định theo vai

**Quyết định.** Bỏ vòng · chạy lại vòng · kết thúc sớm · huỷ trận · điều chỉnh điểm · sửa danh sách đề · ép qua hàng rào `everPublic` — mỗi thứ là **một permission riêng** trong catalog, không suy ra từ *"là admin"*.

**Vì sao.** Đây là các thao tác **đổi được kết quả trận**. Zero-trust bắt server kiểm quyền cho **mọi** request; nếu quyền chỉ là *"vai admin"* thì không có cách nào cấp một tài khoản chạy trận mà không đồng thời cho nó xoá vòng. Tách permission cũng là thứ làm cho `QĐ-008` — nhiều tài khoản, một phiên — dùng được thật.

*Nguồn*: `[SUY RA]` từ `QĐ-008`

### QĐ-079 — Danh sách `sound-cue` phủ cả sự kiện điều khiển

**Quyết định.** Ngoài các khe **mốc thi đấu** *(52 khe, liệt kê ở `QĐ-122`)*, danh sách slot có thêm: **hoàn nguyên · bỏ vòng · chạy lại vòng · kết thúc sớm · ép qua cảnh báo · mở màn công bố**. Sáu khe này chia hai nhóm (`QĐ-120`): *mở màn công bố* hướng khán giả; năm khe còn lại **chỉ phát trên máy admin**. Slot trống = **im lặng**; không có bộ âm mặc định.

**Vì sao.** Thiếu slot thì không thêm được về sau mà không sửa engine. Có slot mà để trống thì **không tốn gì**.

*Nguồn*: `[SUY RA]` từ `QĐ-049`

### QĐ-120 — Khe âm thanh chia HAI NHÓM theo *khán giả có được nghe không*; nguồn phát cấu hình được

**Quyết định — ba vế.**

**1. Mỗi khe thuộc đúng một trong hai nhóm.** Tiêu chí phân định là **khán giả có được nghe khe này không**:

| Nhóm | Thành viên | Ai nghe |
|---|---|---|
| **Hướng khán giả** | các **mốc thi đấu** · khe **mở màn công bố** | Khán giả, qua **nguồn phát** ở vế 2 |
| **Chỉ-admin** | *hoàn nguyên · bỏ vòng · chạy lại vòng · kết thúc sớm · ép qua cảnh báo* | **Chỉ máy admin.** Không bao giờ tới màn khán giả hay lớp phủ, ở **mọi** cấu hình |

**2. Nguồn phát** cho nhóm hướng khán giả là một giá trị cấu hình với đúng **hai** lựa chọn — **máy admin** hoặc **lớp phủ dựng stream** — mặc định **lớp phủ dựng stream**. Admin bật, tắt và đổi được. Cấu hình này **chỉ** áp cho nhóm hướng khán giả; nhóm chỉ-admin **không** đi qua nó. **Màn khán giả KHÔNG BAO GIỜ là nguồn phát.**

**3. Không lui tự động.** Nguồn phát đang là lớp phủ mà **không lớp phủ nào kết nối** ⇒ khán giả **không nghe gì**; hệ thống **không** tự đổi nguồn và **không** báo lỗi. Admin **tự đổi cấu hình** khi cần.

**Vì sao chia nhóm — và vì sao ranh giới nằm ở đúng chỗ đó.** `QĐ-076` cấm báo cho khán giả về can thiệp của admin, và một khe phát ra bản trộn phát sóng **là** một thông báo — nó chỉ đổi phương tiện từ **mắt** sang **tai**. Nhưng danh sách cấm của `QĐ-076` gồm đúng **bốn thao tác SỰ CỐ**; *mở màn công bố* **không** nằm trong đó, và nó là một **mốc trình diễn có chủ đích**, không phải sự cố hậu trường. Cả sáu khe bổ sung của `QĐ-079` đều là **cú bấm của admin** — nhưng *mở màn công bố* là cú bấm **trình diễn**, năm cái kia là cú bấm **sửa lỗi**. Nhờ tách đúng chỗ này, `QĐ-076` **giữ nguyên và không cần ngoại lệ nào**.

**Vì sao mặc định là lớp phủ.** Lớp phủ **chính là buổi phát sóng** (`QĐ-102`), nên tiếng của nó vào thẳng bản trộn mà không cần định tuyến âm thanh thủ công.

**Vì sao màn khán giả không bao giờ phát.** Một hội trường có 200 người xem trên 200 máy sẽ thành **200 nguồn tiếng lệch nhau**. Âm thanh cần **đúng một** nguồn.

**Vì sao không lui tự động.** Cùng khuôn `QĐ-001` — máy không tự quyết thay người — và cùng khuôn chính `QĐ-079`: **im lặng là một trạng thái hợp lệ**, không phải một sự cố phải tự cứu.

**Không đổi gì.** Khe trống vẫn là **im lặng** · vẫn **không** có bộ âm mặc định (`RISK-005` giữ nguyên) · engine vẫn chỉ phát **tín hiệu ngữ nghĩa**, ánh xạ sang âm thanh vẫn là cấu hình phía client · câu *"bỏ một vòng phát đúng khe đã gán"* vẫn đúng nguyên văn — chủ ngữ của nó là **máy admin**.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-121 — Chủ đề hiển thị gồm BA TRỤC TĨNH, áp cho ĐÚNG hai kênh public

**Quyết định — hai vế.**

**1. Nội dung.** Chủ đề hiển thị của một contest gồm đúng **ba trục tĩnh**: **bảng màu** · **logo giải** · **ảnh nền**. Nó **không** chứa **tài sản động** *(hình hiệu, clip mở màn, chuỗi animation)* và **không** chứa **phông chữ**.

**2. Phạm vi áp dụng.** Chủ đề áp cho đúng **hai kênh public** — màn khán giả và lớp phủ dựng stream. **Màn thí sinh, màn MC và màn admin nằm ngoài phạm vi chủ đề** và giữ nguyên bảng màu hệ thống.

**Vì sao không có tài sản động.** Hiệu ứng động đã có **module animation** riêng, và âm thanh đã có **khe âm thanh** riêng (`QĐ-079`, `QĐ-120`) — hai trục được tách ra có chủ đích để *"sửa luật không đụng animation và ngược lại"*. Nhét hình hiệu vào chủ đề là dựng một loại media **thứ ba** phải preload, phải có ngưỡng dung lượng riêng, và giao thoa với cả hai trục kia — trả giá bằng ba thứ để đổi lấy một thứ mà hai trục sẵn có đã làm được.

**Vì sao không có phông chữ.** `AGENTS.md` §Quy ước code khoá cứng *"Be Vietnam Pro"* + fallback hỗ trợ tiếng Việt, và bản portable **self-host woff2 trong bundle** vì chạy LAN offline. Một trục phông tuỳ biến đòi hoặc CDN — trái ràng buộc offline — hoặc một luồng tải font riêng, cho một giá trị nhận diện mà logo và bảng màu đã phủ.

**Vì sao ba màn vận hành đứng ngoài.** Màn khán giả và lớp phủ là bề mặt **trình diễn**; ba màn kia là bề mặt **vận hành**. Người ngồi trước màn admin đang chấm điểm, người ngồi trước màn MC đang **đọc câu hỏi trên sân khấu**, người ngồi trước màn thí sinh đang đua tốc độ. Cho chủ đề chạm vào chúng nghĩa là một cấu hình đặt sai màu **làm hỏng khả năng đọc ở đúng ba chỗ mà đọc sai hoặc đọc chậm gây hậu quả trực tiếp lên trận** — trong khi cùng cấu hình đó, nếu chỉ chạm hai kênh public, cùng lắm là xấu trên sóng. Cách này cũng khỏi phải dựng một luật *"tương phản tối thiểu"* để cưỡng chế, vì không có đối tượng để cưỡng chế nữa.

**Không đổi gì.** Chủ đề vẫn là cấu hình **cấp contest**, đặt qua `PERM-023` · vẫn **đóng băng tại cú bấm bắt đầu trận** như mọi cấu hình khác (`PRD-REQ-028`) · vẫn không đụng tới trạng thái trận.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-122 — Danh sách khe *mốc thi đấu* DẪN XUẤT từ wiki Fandom, lọc hai tầng

**Quyết định.** Tập khe của nhóm **mốc thi đấu** (`QĐ-120`) **không** do dự án tự chọn và **không** dẫn xuất máy móc từ catalog sự kiện. Nó lấy từ cột **`Tên`** ở trang [`Âm thanh`](https://duong-len-dinh-olympia.fandom.com/vi/wiki/%C3%82m_thanh) của wiki Fandom — **cùng nguồn** đã được chọn làm source of truth luật O26 — sau **hai tầng lọc** và **một phép gộp**:

| Bước | Nội dung |
|---|---|
| **Lọc 1 — biến thể ngoài O26** | Loại toàn bộ nhóm `Ô mạo hiểm` *(6 khe)* và `Bộ 8/12/16 câu hỏi` *(cấu trúc Khởi động O23; O26 là lượt riêng 6 câu + lượt chung 12 câu)* |
| **Lọc 2 — khe truyền hình** | Loại nhóm `Tổng kết` và `Âm thanh khác`, cùng hai khe mở đầu — chúng là mốc **dựng hình của nhà đài**, không ứng với sự kiện nào engine phát ra |
| **Gộp** | Mọi khe mang **con số giây** gộp theo **LOẠI đồng hồ**: mỗi loại đồng hồ trong một vòng **một** khe *đếm giờ* — Về đích có hai loại, **suy nghĩ** và **thực hành** (`QĐ-175`) |

Kết quả: **52 khe** — Khởi động `11` · Vượt chướng ngại vật `14` · Tăng tốc `8` · Về đích `15` · Câu hỏi phụ `4`. Cộng `6` khe điều khiển của `QĐ-079` ra **58 khe**. Toàn bộ `52` thuộc nhóm **hướng khán giả** theo `QĐ-120`.

Danh sách này là **tập đóng ở v1**: không tự sinh thêm khe từ sự kiện engine nào khác, không bỏ khe nào kể cả khi chưa gán file.

**Vì sao dẫn xuất từ nguồn thay vì tự chọn.** `QĐ-079` liệt kê đích danh sáu khe điều khiển rồi gọi phần còn lại là *"các mốc thi đấu"* mà không liệt kê — một khoảng trống tồn tại từ đó. Ba cách lấp đều tệ hơn: **tuyển chọn tay** đẻ một danh sách phải bảo vệ mãi mà không có tiêu chí nào ngoài khẩu vị; **dẫn xuất từ `EVENT-001` → `EVENT-052`** phủ được nhưng lẫn cả sự kiện thuần kỹ thuật, và phải dựng thêm một tiêu chí *"event nào là nội bộ"*; **để mở** thì mỗi lần thêm khe là một lần sửa engine, đúng cái mà `QĐ-079` viết ra để tránh. Chương trình gốc mà preset `O26_DEFAULT@1` mô phỏng **đã** có sẵn danh sách này, và nó đã qua 20 mùa hiệu chỉnh trên sân khấu thật.

**Vì sao gộp khe theo độ dài.** Wiki tách `5 giây` · `30 giây` · `60 giây` · `90 giây` vì O26 có thời lượng cố định cho từng vòng. Dự án này đặt `timeSeconds` ở **từng câu hỏi** — cùng mức điểm có câu 15 giây và câu 40 giây — và khai *"mọi timer và mức điểm là RuleConfig, không hard-code luật"*. Một khe tên `60 giây` sẽ là hard-code một giá trị luật vào danh sách khe, và sẽ im lặng ở mọi câu không đúng 60 giây.

**Khe mà nguồn không có thì GIỮ NGUYÊN tình trạng thiếu.** Ví dụ đã biết: vòng **Câu hỏi phụ** không có khe cho phán quyết **sai**, dù luật có nhánh đó *(trả lời sai ⇒ sang câu tiếp)*. Bổ sung là một quyết định **mới** của chủ dự án, không được suy diễn từ luật — đúng khuôn Nguyên tắc II của constitution. Hậu quả của việc thiếu là **im lặng**, vốn đã là hành vi hợp lệ (`QĐ-079`).

**Nợ nguồn đã trả.** Trang `Âm thanh` **không** nằm trong bản snapshot luật, nên nó được lưu riêng ở **`docs/source/fandom-olympia-26-am-thanh.md`** *(2026-08-04)*. Bản đó là **trích lược có chủ đích** — giữ cột `Tên`, bỏ cột file và cột khoảng ngày phát sóng — và nói rõ điều đó ở §Phạm vi trích lược. Lý do bỏ: sản phẩm **không có bộ âm mặc định**, admin tự tải file cho từng khe, nên các bản phối theo mùa không là đầu vào của requirement nào.

**Không đổi gì.** Hai nhóm khe và nguồn phát của `QĐ-120` giữ nguyên · khe trống vẫn **im lặng** và vẫn **không** có bộ âm mặc định (`RISK-005`) · engine vẫn chỉ phát **tín hiệu ngữ nghĩa**, ánh xạ sang âm thanh vẫn là cấu hình phía client.

*Nguồn*: `[CHỦ DỰ ÁN]` · *Dẫn xuất từ*: `docs/source/fandom-olympia-26-am-thanh.md` · *Lấp chỗ trống của*: `QĐ-079` · dòng *Gộp*: `QĐ-175`

### QĐ-175 — Khe đếm giờ gộp theo LOẠI đồng hồ; Về đích giữ 15 khe, tổng 58

**Quyết định.** Phép **gộp** của `QĐ-122` đọc là **mỗi LOẠI đồng hồ trong một vòng một khe**, không phải mỗi vòng một khe. Về đích có hai loại — đồng hồ **suy nghĩ** và đồng hồ **thực hành** — nên có hai khe đếm giờ. Số khe **giữ nguyên**: Về đích **15**, nhóm mốc thi đấu **52**, tổng **58**.

**Vì sao.** Nguồn tách hai dãy khe ở Về đích: `10 giây` · `15 giây` · `20 giây` · `30 giây`, và `20 giây (thực hành)` · `30 giây (thực hành)` · `40 giây (thực hành)` · `60 giây (thực hành)` (`source/fandom-olympia-26-am-thanh.md` §Về đích). Gộp **theo độ dài** vẫn giữ đúng lý do của `QĐ-122` — không hard-code `timeSeconds` vào tên khe. Gộp luôn **hai loại** thành một là xoá một phân biệt mà nguồn giữ. Con số 15 vốn đã đếm theo cách đọc này; câu chữ *"mỗi vòng một khe"* là chỗ lệch.

**Hệ quả.** Viết lại dòng *Gộp* của `QĐ-122`.

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026: "giữ 15 khe (tổng 58); mỗi LOẠI đồng hồ trong vòng một khe (suy nghĩ, thực hành)")* · *Dẫn xuất từ*: `docs/source/fandom-olympia-26-am-thanh.md` · nền: `QĐ-122`

### QĐ-123 — Lớp phủ thiếu dữ liệu vẫn dựng BÌNH THƯỜNG; không có nhánh trạng thái rỗng

**Quyết định.** Khi một lớp phủ đang bật mà trạng thái bên dưới **chưa cho nội dung có nghĩa**, hai kênh public **dựng lớp phủ đó bình thường với dữ liệu hiện có**. Hệ thống **không** hiện một trạng thái rỗng riêng, **không** để trống phần dữ liệu, và **không** từ chối cú mở.

Ca dựng được rõ nhất: mở **lớp công bố kết quả** ở `LOBBY` trước vòng đầu tiên, khi mọi ghế mang điểm `0`.

**Vì sao ca đó không phải một ca chưa khai.** Mọi ghế `0` cho ra **cả bảng đồng hạng 1** — đúng thứ mà quy tắc đồng hạng của `GR-025` và `QĐ-049` đã định nghĩa. Câu hỏi *"hiện gì khi chưa có thứ hạng"* đặt sai tiền đề: thứ hạng **có**, nó chỉ bằng nhau. Các quy tắc nội dung đã có — đồng hạng, điểm âm hiển thị nguyên giá trị, dựng đủ số ghế của trận — phủ trọn **mọi** giá trị dữ liệu, gồm cả toàn `0`.

**Vì sao không dựng một trạng thái rỗng.** Nó đẻ thêm một loại nội dung, một chuỗi giao diện, và một ngưỡng *"thế nào là rỗng"* phải định nghĩa **cho từng lớp phủ** rồi duy trì mãi. Trên sóng, một lớp phủ trống chữ cũng không phân biệt được với một lỗi dựng hình.

**Vì sao không từ chối cú mở.** Từ chối là máy tự phán rằng thứ admin muốn đưa lên sóng *"không đáng hiển thị"* — trái thẳng `QĐ-001`. Admin **toàn quyền** mở và đóng lớp hiển thị; đó là công cụ trình diễn của người vận hành, không phải một bước của luồng thi mà máy được phép gác.

**Không đổi gì.** `EVENT-032` vẫn hợp lệ ở **mọi** trạng thái cấp trận · mở rồi đóng lớp công bố vẫn **không sinh event điểm nào** và vẫn trả về trạng thái bên dưới nguyên vẹn (`INV-021`) · cặp loại trừ *banner × lớp công bố* của `QĐ-117` giữ nguyên và không liên quan — đó là hai lớp **cùng bật**, còn mục này là **một** lớp thiếu dữ liệu.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-124 — Gói kết quả rút gọn xuất được từ trận BỎ DỞ; hai trường ĐỂ TRỐNG thay vì từ chối

**Quyết định.** Gói **kết quả rút gọn** (`QĐ-084` X4) xuất được từ trận nhãn **`bỏ dở`**. Gói mang bảng điểm **tại mốc đóng**, để **trống** hai trường *thứ hạng* và *người thắng*, và mang kèm **nhãn `bỏ dở`** cùng **lý do đóng sổ**.

Điều kiện *"chỉ xuất được từ trận đã đóng sổ"* của `PRD-REQ-097` **giữ nguyên nghĩa rộng**: `bỏ dở` là một cách đóng sổ, và nó thoả.

**Vì sao đây là một câu phải trả lời.** `PRD-REQ-097` đòi gói chứa *"bảng điểm cuối, **thứ hạng** và **người thắng**"*, còn `STATE-008` §Khi `bỏ dở` khai *"**không** công bố người thắng, **không** phân định thứ hạng"*. Trận `bỏ dở` **thoả** điều kiện xuất nhưng **thiếu** hai phần ba nội dung bắt buộc. Hai nguồn cùng tầng, nên không suy ra được.

**Vì sao chọn ĐỂ TRỐNG chứ không TỪ CHỐI.** Lý lẽ của `QĐ-084` — *"chưa có thứ hạng thì gọi là kết quả là sai"* — nhắm vào việc **khẳng định một thứ hạng không tồn tại**, không nhắm vào việc **có gói hay không**. Để trống kèm nhãn giải đúng mối lo đó: gói không khẳng định gì sai. Từ chối thì giải quá tay — nó cắt mất hiện vật ở **đúng ca cần hiện vật nhất**, vì buổi thi hỏng là lúc dễ có khiếu nại nhất, và người nhận báo cáo vẫn cần một bản kê điểm gọn mà không phải mở gói nhật ký sự kiện đầy đủ.

**Trường trống KHÔNG BAO GIỜ đứng một mình.** Nó luôn đi cùng **nhãn `bỏ dở`** và **lý do**, nên bên nhận không đọc nhầm thành *"chưa tính xong"*. Đây là cùng khuôn với dấu *"trận chưa đóng sổ"* của X2 (`QĐ-084` §Thời điểm xuất): một gói được phép thiếu dữ liệu **miễn là nó nói ra mình thiếu**.

**Không đổi gì.** Ranh giới *"X4 không chứa đáp án, nội dung câu, và cả `questionId`"* · gói vẫn **chỉ có chiều ra** · trận `bỏ dở` vẫn **không** có thứ hạng và **không** có người thắng ở mọi bề mặt khác — quyết định này không hồi sinh chúng, nó chỉ ấn định gói ghi lại **sự vắng mặt** của chúng.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-084` *(bốn gói)*, `QĐ-038` *(nhãn bỏ dở)*

### QĐ-125 — Khối biên bản mang HAI TRƯỜNG tách bạch: *cách rời* và *lần chạy thứ mấy*

**Quyết định.** Mỗi khối của biên bản trận (`QĐ-077`) mang **hai trường độc lập**:

| Trường | Giá trị | Nghĩa |
|---|---|---|
| **cách rời** | `đã bỏ` · `đã chạy lại` · `kết thúc sớm` · `hoàn thành` | **Cửa ra** đã kết thúc lần chạy đó |
| **lần chạy thứ mấy** | số nguyên từ `1`, không lặp trong phạm vi vòng | **Thứ tự** của lần chạy |

`hoàn thành` áp cho **bất kỳ** lần chạy nào kết thúc bình thường, **kể cả** lần chạy sinh ra bởi một cú chạy lại. Hai trục **không trộn** vào một trường.

**Vì sao — tập nhãn cũ trộn hai trục.** `T-012`, `T-013`, `T-014` gán nhãn tại mốc **rời** lần chạy, nhưng `GR-030` §Ví dụ lại dùng `đã chạy lại` cho lần chạy **thứ hai** — là lần chạy chưa kết thúc lúc được gán nhãn. Một trường không mang nổi cả hai nghĩa, và chỗ hỏng lộ ra ở ca nhiều khối: chuỗi *bỏ → chạy lại → kết thúc sớm → hoàn thành* cần **bốn** khối phân biệt được, mà tập nhãn cũ **không** phân biệt được khối hỏng thứ nhất với khối hỏng thứ ba.

**Vì sao không phải một khái niệm mới.** `QĐ-077` **vốn đã** đòi *"mỗi khối một **số lần chạy** và một **nhãn**"* — tức nó đã khai hai thứ. Mục này chỉ ấn định **nghĩa** của trường nhãn là *cách rời*, và bỏ đi cách đọc thứ hai. Không trường nào được thêm mới.

**Không đổi gì.** Vế *"không gộp, không giấu lần hỏng"* của `QĐ-077` · thứ tự thời gian của các khối · sự kiện hoàn nguyên vẫn hiện thành dòng riêng kèm người bấm và lý do · điểm và thứ hạng của trận.

**Hệ quả.** `GR-030` §Ví dụ *"một **đã bỏ** một **đã chạy lại**"* đọc lại thành: khối 1 mang *cách rời* `đã bỏ` và *lần chạy* `1`; khối 2 mang *cách rời* `hoàn thành` và *lần chạy* `2`. Giá trị `đã chạy lại` chỉ xuất hiện khi một lần chạy bị **cú chạy lại** kết thúc — tức chính nó bị thay bằng một lần chạy mới.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-077` *(biên bản theo lần chạy)*, `QĐ-034`, `QĐ-035`

### QĐ-126 — Xuất gói kết quả: permission là CỬA TỪ CHỐI DUY NHẤT, và chỉ có MỘT thông điệp

**Quyết định.** Khi xuất gói **toàn bộ kết quả + nhật ký sự kiện** (`QĐ-084` X2), ba điều kiện được đánh giá theo thứ tự:

1. **`PERM-020` `results.export`** — **cửa từ chối duy nhất**. Thiếu ⇒ từ chối bằng **một** thông điệp, **0** byte nội dung gói rời server.
2. **Trạng thái trận** — quyết dấu *"trận chưa đóng sổ"*. **Không** từ chối.
3. **Quyền đọc kho đề** — quyết gói nhúng nội dung câu hay chỉ mang định danh. **Không** từ chối.

Thông điệp từ chối ở bước 1 **MUST NOT** khác nhau theo trạng thái trận hay theo việc phiên gọi có quyền đọc kho đề hay không.

**Vì sao thứ tự này quan trọng.** Thứ tự ngược lại biến thông báo lỗi thành **kênh dò quyền**: nếu hình dạng gói được quyết trước cửa từ chối thì một phiên **không** có `PERM-020` vẫn suy ra được *"tôi có quyền đọc kho đề hay không"* qua chênh lệch phản hồi. `QĐ-084` gọi mỗi lần xuất X2 là *"một lần **xem đáp án ở quy mô lớn**"*; một kênh dò quyền đặt ngay trước cửa đó là chỗ không được để hở.

**Vì sao chỉ bước 1 mang ý nghĩa chuẩn tắc.** Bước 2 và 3 **không bao giờ từ chối** — chúng chỉ đổi hình dạng gói. Nên chỉ vị trí của bước 1 là thứ quan sát được từ bên ngoài; thứ tự nội bộ giữa 2 và 3 là chi tiết hiện thực, không phải luật.

**Cùng hình dạng với `GR-037`.** Rule đó đặt permission ở **bước sớm nhất** của chuỗi đánh giá, cấu hình và mốc ở sau. Mục này áp đúng khuôn ấy cho một thao tác **xuất** thay vì một yêu cầu **hiển thị**.

**Không đổi gì.** X2 vẫn xuất được ở **mọi lúc**, kể cả giữa trận · ba biện pháp gác đáp án của `QĐ-084` §Ranh giới đáp án · mỗi lần xuất vẫn vào `AuditLog`, **gồm cả lần bị từ chối**.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-084` *(ranh giới đáp án)*, `QĐ-078` *(permission riêng cho thao tác nặng)*, `GR-037` §Thứ tự đánh giá

### QĐ-127 — Số liệu ghi ngược kho đề: BA nhóm trường · MỌI trận đóng góp · TÁCH hai bộ theo `matchPurpose`

**Quyết định — năm vế.**

**1. Ba nhóm trường.** *"Số liệu sử dụng"* của `PRD-REQ-081` gồm đúng ba nhóm, tất cả **dẫn xuất từ nhật ký sự kiện đã có**:

| # | Nhóm | Nội dung |
|---|---|---|
| 1 | **Số lần đã hiển thị** | Đếm số lượt câu được đưa lên cho thí sinh |
| 2 | **Lần dùng gần nhất** | Thời điểm và trận |
| 3 | **Kết quả trả lời** | Số lượt chấm **Đúng** / **Sai** / **Huỷ kết quả**, trên **tổng số lượt** |

**2. Không có số liệu thời gian.** Số liệu **MUST NOT** chứa thời gian trả lời của thí sinh.

**3. Mọi trận đã đóng sổ đóng góp** — gồm cả nhãn **`bỏ dở`**.

**4. Tách hai bộ theo `matchPurpose`.** Trận `official` và trận `practice` mỗi loại **một bộ số riêng**; hai bộ **không bao giờ** cộng vào nhau, và bề mặt hiển thị ở kho đề phải cho phân biệt được bộ nào là bộ nào.

**5. Số liệu là ĐẠI LƯỢNG DẪN XUẤT, không phải giá trị được cộng dồn.** Số liệu được **tính lại từ nhật ký sự kiện** của mọi trận đã đóng sổ **tại mốc đọc**. Hệ thống **MUST NOT** giữ nó như một con số được ghi và cộng thêm, **MUST NOT** cần dấu chống trùng, và **MUST NOT** có thao tác nào làm nó lệch khỏi nguồn. Tính lại bao nhiêu lần cũng ra **cùng một** kết quả.

**Vì sao vế 5 không dùng khuôn *"phép HỢP có dấu chống trùng"* của `QĐ-084` X3.** Hai thứ khác bản chất. Cờ `usedInContest` là một **trạng thái được ghi**: nó phải một chiều và phải chống trùng vì **không có nguồn nào tính lại nó** — câu đã lên sóng rồi thì sự kiện đó có thể nằm ở một bản cài khác. Số liệu sử dụng thì vế 1 vừa khai *"mọi trường **dẫn xuất từ nhật ký sự kiện đã có**"*, tức **có** nguồn để tính lại. Dựng thêm dấu chống trùng cho một đại lượng dẫn xuất là dựng một luật phải nhớ kiểm ở chỗ không cần luật nào — cùng khuôn lập luận `QĐ-088` đã dùng cho kênh public *(read-only là tính chất **cấu trúc**, không phải một luật server phải cưỡng chế)*.

**Hệ quả — hai câu hỏi mất chủ ngữ.** *"Chạy lại bước ghi ngược thì cộng dồn hay ghi đè"* — **không cái nào**; idempotency là **hệ quả cấu trúc**. *"Bước ghi ngược là thao tác admin bấm hay chạy tự động"* — **không có bước nào để kích hoạt**; số liệu **có mặt** ngay khi trận đóng sổ, vì nguồn của nó đã có mặt. Chữ *"bước ghi ngược"* trong `PRD-REQ-081` từ nay đọc là **thời điểm số liệu trở nên đúng**, không phải một thao tác.

**Vì sao nhóm 3 là bắt buộc, không phải tuỳ chọn.** `PRD-REQ-081` tự khai lý do tồn tại của nó là *"người ra đề **không biết câu nào quá dễ hay quá khó**"*. Đếm số lần dùng không trả lời được câu đó. Bộ trường tối thiểu **thoả** rationale là bộ có kết quả trả lời — nhóm 1 và 2 một mình thì chỉ lặp lại thứ gói X3 đã mang (`QĐ-084`).

**Vì sao loại số liệu thời gian.** Mốc đo là **cú bấm tay của admin** (`GR-033`), nên khoảng *start timer → thí sinh trả lời* mang cả độ trễ tay người. Đưa một con số như vậy vào kho đề là mời người ra đề đọc nó như dữ liệu chính xác và chỉnh `timeSeconds` theo một thứ không đo cái nó tưởng. Loại nó **không** đóng cửa vĩnh viễn: `timeSeconds` vẫn là metadata từng câu và vẫn sửa tay được.

**Vì sao trận `bỏ dở` vẫn đóng góp.** Câu đã lên sóng ở đó **bị đốt vĩnh viễn** — `TERM-048` khai `usedInContest` một chiều, `GR-030` khai câu đã hiển thị **không** trả lại kho, kể cả khi trận hỏng. Loại trận `bỏ dở` khỏi thống kê tạo ra một lớp câu **đã mất mà không có phản hồi nào**, tức đúng thứ `PRD-REQ-081` sinh ra để chống. Các vòng chạy xong trước lúc huỷ đã sinh **phán quyết thật**, và phán quyết thật là dữ liệu thật.

Câu *"thống kê **không đếm** vào trận hoàn thành"* ở `STATE-008` §Khi `bỏ dở` nói về **thống kê TRẬN** — trận đó không được tính là một trận đã hoàn thành — **không** nói về số liệu của **câu**. Hai trục khác nhau.

**Vì sao tách hai bộ thay vì gộp, và thay vì loại practice.** Trận practice chạy trên **câu đã lộ** (`GR-031` C9), thường có trainer và không có áp lực sân khấu; tỉ lệ Đúng ở đó **không so sánh được** với trận thật. **Gộp** thì con số mất nghĩa ở đúng câu hỏi nó sinh ra để trả lời. **Loại hẳn** thì vứt đi dữ liệu thật của một lượt hỏi thật. Tách giữ được cả hai nguồn mà không trộn ngữ nghĩa; cái giá là bề mặt hiển thị ở kho đề gấp đôi, và đó là cái giá ở tầng **thiết kế**, không ở tầng luật.

**Không đổi gì.** Giới hạn *"chỉ áp cho trận chạy trên **cùng bản cài**"* của `PRD-REQ-081` — trận portable, official hay practice, vẫn chỉ đóng góp đúng cờ *đã dùng* qua X3 · cờ `usedInContest` **không** bị bước ghi ngược đụng tới · bước ghi ngược **không** sinh `MatchEvent` nào trong trận đã niêm phong (`INV-001`) · trận practice vẫn **không tiêu thêm câu nào**.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-084` *(hệ quả portable)*, `QĐ-040`, `QĐ-044`, `QĐ-088` *(khuôn lập luận vế 5)* · `TERM-015`, `TERM-048`

### QĐ-128 — Xuất KHÔNG PHẢI một trạng thái; không có *hiện vật dở dang*

**Quyết định — ba vế.**

**1. Xuất không phải một state.** Một lần gọi xuất — biên bản, gói kết quả và nhật ký sự kiện, hay gói kết quả rút gọn — hoặc cho ra **hiện vật hoàn chỉnh**, hoặc **không cho ra gì**. Hệ thống **MUST NOT** theo dõi trạng thái của một lần xuất và **MUST NOT** có bản ghi vòng đời cho nó.

**2. Không có khái niệm *hiện vật dở dang*.** Thất bại giữa chừng thì cách xử lý là **gọi lại**, bao nhiêu lần cũng được, và **không** cần bước dọn dẹp nào trước.

**3. Mỗi lần gọi để lại ĐÚNG MỘT dòng nhật ký thao tác, mang kết quả.** Kết quả là *thành công* hoặc *thất bại*. Áp cho **cả ba** loại hiện vật, và áp cho cả lần **bị từ chối** lẫn lần **thất bại**.

**Vì sao không dựng một thực thể *"lần xuất"* để theo dõi.** Xuất là thao tác **nhanh và không có tác dụng phụ** — nó chỉ **đọc** nhật ký sự kiện rồi dựng một tệp; nó không đổi trạng thái trận, không sinh `MatchEvent`, không tiêu tài nguyên nào phải thu hồi. Một thực thể vòng đời cho nó sẽ đẻ ra một tập trạng thái, một ngưỡng *"thế nào là dở dang"*, và một đường dọn dẹp — cả ba đều là luật phải nhớ kiểm cho một thao tác mà **gọi lại đã giải xong**.

**Vì sao câu hỏi *"tệp cụt có được miễn khỏi hạn lưu trữ không"* mất chủ ngữ.** `NFR-35b` nói về **tệp mà người vận hành đang giữ**, ở **ngoài** hệ thống; nó **không** khai một thực thể mà hệ thống quản lý vòng đời. Không có bản ghi *"lần xuất"* nào để mang trạng thái, nên **không có gì** để phân loại là dở dang. Một lần xuất không cho ra tệp thì đơn giản là **chưa có hiện vật**.

**Vì sao lần thất bại vẫn phải có dòng nhật ký.** `NFR-14` đòi ghi *"mọi thao tác của mọi vai"*, và tiền lệ đã có ngay trong `QĐ-126`: lần xuất **bị từ chối** cũng vào `AuditLog`. Một lần gọi thất bại là một lần **đã chạm vào dữ liệu** — với gói kết quả thì nó đã đọc nhật ký sự kiện và có thể đã đọc cả kho đề — nên bỏ nó khỏi nhật ký là để một lỗ trong đúng thứ `PRD-REQ-082` sinh ra để bịt.

**Không đổi gì.** Nội dung của một lần xuất thành công vẫn **tất định** — xuất hai lần trên cùng một trạng thái cho ra nội dung giống hệt (`GR-028` §Bấm trùng), nhưng **hai** dòng nhật ký · `NFR-35b` giữ nguyên nghĩa *(hiện vật đã xuất nằm ngoài tầm với của hạn lưu trữ)* · `QĐ-126` giữ nguyên: permission vẫn là cửa từ chối, và nhánh từ chối vẫn để lại một dòng.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-084` *(một nguồn, chỉ chiều ra)*, `QĐ-126`, `QĐ-088` *(đừng dựng luật ở chỗ cấu trúc đã đảm bảo)* · `NFR-14`, `NFR-35b`

### QĐ-129 — Biên bản trận có đủ ở CẢ HAI hồ sơ triển khai

**Quyết định.** Việc **xuất biên bản trận** (`PRD-REQ-079`) **MUST** khả dụng ở **cả** hồ sơ máy chủ dựng bằng container **lẫn** hồ sơ portable Windows, và **MUST NOT** phụ thuộc dịch vụ ngoài hay kết nối Internet — **cùng ràng buộc** với bốn loại gói xuất. `PRD-REQ-098` đổi từ *"bốn loại gói"* thành *"bốn gói **cộng biên bản**"*.

**Vì sao.** Rationale của chính `PRD-REQ-098` áp nguyên văn cho biên bản: *"bản portable là **nơi trận thật chạy**; nếu nó xuất được ít hơn thì dữ liệu của chính những trận quan trọng nhất **bị mắc kẹt** trong máy"*. Cộng `PRD-REQ-085` — portable hoạt động **đầy đủ** không cần Internet.

**Hệ quả một chiều nếu chọn ngược lại.** Gói kết quả và nhật ký sự kiện **chỉ có chiều ra** (`QĐ-084`), nên **không có đường** dựng lại biên bản ở máy chủ trung tâm; thứ duy nhất mang về được là bản kê câu đã dùng. Trận chạy trên portable sẽ **không bao giờ** có biên bản ở bất kỳ đâu — mà biên bản là công cụ **phân xử khiếu nại** (`PRD-REQ-079`), và hội trường là nơi khiếu nại xảy ra.

**Vì sao sửa hẳn `PRD-REQ-098` thay vì để `PRD-REQ-085` phủ.** Chỗ liệt kê ràng buộc phải nằm đúng nơi người hiện thực đọc. `PRD-REQ-098` là requirement **duy nhất đếm ra** các hiện vật phải có ở cả hai hồ sơ; để nó đọc như một danh sách đầy đủ trong khi thiếu một mục là mời người đọc kết luận sai. `PRD-REQ-085` vẫn đúng nhưng quá tổng quát để ai đó tra ra được biên bản.

**Không đổi gì.** Định dạng biên bản vẫn là quyết định thiết kế · **đồng bộ kết quả** từ portable về máy chủ trung tâm vẫn **ngoài phạm vi** (`QĐ-084`) — quyết định này nói về **xuất tại chỗ**, không mở một đường đồng bộ nào.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-084`, `QĐ-077` · `PRD-REQ-085`, `PRD-REQ-098`

### QĐ-130 — Màn ĐỌC nhật ký thao tác vào v1, và thuộc EPIC-011

**Quyết định — hai vế.**

**1. Bề mặt đọc nhật ký thao tác thuộc v1.** Không có nó thì `AuditLog` là bảng **chỉ-ghi**, `PERM-015` `audit.read` **không gác gì**, và vế *"chứng minh đáp án không rò"* của `PRD-REQ-082` **không thực hiện được**.

**2. Nó thuộc EPIC-011, không thuộc EPIC-010.** Màn đọc là **cùng chủ** với bảng `AuditLog` và `PRD-REQ-082`. Dòng *"nhật ký thao tác đủ để phân xử"* ở §11 EPIC-010 §Scope **được bỏ**; §11 EPIC-011 §Scope **nhận** vế này.

**Vì sao không để EPIC-010 sở hữu cho khớp dòng Scope cũ.** Chia **một bảng** cho hai epic là chỗ hỏng đắt hơn một dòng Scope sai: đặt đường **ghi** ở EPIC-011 và đường **đọc** ở EPIC-010 thì mọi thay đổi lược đồ phải đi qua **hai** spec, và ranh giới đó kéo dài suốt vòng đời sản phẩm. Dòng Scope sửa được bằng một câu.

**Không đổi gì.** EPIC-010 vẫn **ghi vào** nhật ký ở mọi lần in biên bản và mọi lần xuất gói, gồm cả lần bị từ chối và lần thất bại (`QĐ-128`) · `NFR-17` là yêu cầu về **nội dung** nhật ký và vẫn đúng nguyên — nó **không** đòi EPIC-010 phải có màn đọc · hai ràng buộc mà EPIC-010 đặt lên job dọn dữ liệu (`PRD-REQ-080`) giữ nguyên chủ · **job dọn tự động** vẫn ngoài phạm vi.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-074`, `QĐ-091` · `PRD-REQ-082`, `PERM-015`, `NFR-17`

### QĐ-131 — Nhật ký thao tác có HẠN LƯU TRỮ RIÊNG; *"chỉ thêm"* nói về BỀ MẶT SẢN PHẨM

**Quyết định — hai vế.**

**1. Hạn lưu trữ có HAI TRỤC độc lập, không trộn vào nhau.**

| Trục | Áp cho | Hình dạng |
|---|---|---|
| **Theo mục đích trận** (`QĐ-091`) | **Dữ liệu trận** và **media do người dùng tải lên** | Một giá trị cho mỗi `matchPurpose` — mặc định 12 tháng `official`, 3 tháng `practice` |
| **Riêng của nhật ký thao tác** *(mới)* | **Nhật ký thao tác** | **Một** giá trị, **không** theo `matchPurpose` |

Lớp dữ liệu nào không nằm ở một trong hai trục thì bước dọn **không đụng tới**.

**2. *"Chỉ thêm, không có đường sửa hay xoá"* nói về BỀ MẶT SẢN PHẨM.** `PRD-REQ-082` và `PRD-REQ-116` giữ nguyên **hiệu lực tuyệt đối** ở đó. Bước dọn theo hạn riêng là đường **duy nhất** mà một dòng rời hệ thống, và nó **không đi qua một bề mặt nào**.

**Vì sao phải tách trục.** Nhật ký thao tác chứa cả những dòng **không thuộc trận nào** — đăng nhập, thao tác kho đề, quản lý contest. Những dòng đó **không tra ra được** một giá trị `matchPurpose`. Ép chung trục thì phải bịa một mặc định cho **đa số** dòng, tức dựng một luật ở chỗ không có luật nào.

**Vì sao không miễn hẳn nhật ký khỏi hạn lưu trữ.** Vì nó là **bảng dữ liệu cá nhân dày nhất** của bản cài: tên đăng nhập, mốc thời gian và **địa chỉ nguồn** của mọi người từng chạm vào hệ thống, gồm cả học sinh. Miễn nó là dựng đúng thứ mà `QĐ-091` sinh ra để chống, ở ngay chỗ đậm đặc nhất — và nó chống lại chính mục tiêu của `EPIC-011`: *"đơn vị tổ chức chịu được trách nhiệm pháp lý về dữ liệu"*.

**Vì sao phép phân tầng KHÔNG phá `PRD-REQ-116`.** Hai mệnh đề nói về hai thứ khác nhau và cùng đúng. *"Không có đường sửa hay xoá một dòng nào"* là một ràng buộc lên **những gì người dùng bấm được** — nó chống việc một người xoá dấu vết của chính mình. Một bước dọn theo hạn thì không chọn dòng nào để xoá, không do ai bấm vào một dòng cụ thể, và không phục vụ ai. Đây cùng khuôn lập luận mà `QĐ-088` đã dùng cho kênh public: read-only là **tính chất cấu trúc**, không phải một luật phải cưỡng chế.

**Hệ quả.**

- **`PRD-REQ-083` khai hai trục**; `NFR-33` và `NFR-34` giữ nguyên nhưng thu về đúng trục thứ nhất.
- **Dòng nhật ký thuộc một trận KHÔNG bị dọn theo hạn của trận đó.** Trận bị dọn xong, dòng nhật ký của nó vẫn còn tới khi hạn riêng tới.
- **`NFR-17` nay có một mốc hết hiệu lực**, và mốc đó là hạn riêng — không phải hạn của trận.
- **Giá trị mặc định của hạn riêng** là **24 tháng**; quan hệ giữa hai trục **không** bị cưỡng chế (`QĐ-136`).

**Không đổi gì.** Hai con số 12 và 3 tháng · admin đặt được rất dài, không có biên trên (`QĐ-091` §Rủi ro) · **0** rule và **0** transition đọc bất kỳ giá trị nào của cả hai trục · job dọn tự động vẫn thuộc v1.5, ràng buộc đặt lên nó vẫn thuộc v1 · gói đã xuất vẫn nằm **ngoài** tầm với của cả hai trục (`NFR-35b`).

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-040`, `QĐ-088`, `QĐ-091`, `QĐ-130` · `PRD-REQ-082`, `PRD-REQ-083`, `PRD-REQ-116`, `NFR-17`, `NFR-33`, `NFR-34`

### QĐ-132 — Vế *"mọi sự kiện trong trận"* thoả bằng THAM CHIẾU, không nhân bản

**Quyết định.** Nhật ký thao tác giữ dòng **trỏ tới** nhật ký sự kiện của trận và **MUST NOT** chép nội dung sự kiện sang bảng của mình. Vế *"mọi sự kiện trong trận"* của `PRD-REQ-082` được thoả bằng **một đường tra ra được**, không bằng một bản sao. Nội dung của một sự kiện có **đúng một** nguồn sự thật.

**Vì sao.** Nhân bản đẻ ra **hai bản của cùng một sự thật**, mà `NFR-12` và `INV-001` chỉ bảo vệ **một** bản. Bản sao nằm trong bảng khác **không** thừa hưởng phép bảo vệ đó, nhưng lại **trông giống bằng chứng**. Ở một sản phẩm mà toàn bộ giá trị của nhật ký là *"đủ để phân xử"*, hai bản có thể lệch nhau là chỗ hỏng nặng hơn hẳn một cú tra thêm một bước.

**Vì sao không đọc thành *"nhật ký thao tác không chứa gì về trận"*.** Vì `PRD-REQ-116` đòi màn đọc *"dựng lại chuỗi thao tác quanh **một sự kiện bị khiếu nại**"* — mà sự kiện bị khiếu nại thường **chính là** một sự kiện trong trận. Không có đường nào từ nhật ký thao tác sang nhật ký sự kiện thì màn đọc dừng lại đúng ở chỗ người phân xử cần đi tiếp.

**Hệ quả.**

- **`AGENTS.md` §Nhật ký thao tác** khai quan hệ này: event trong trận vào nhật ký bằng **tham chiếu**, không nhân bản.
- **Màn đọc phải cho đi tiếp** từ một dòng tham chiếu sang nhật ký sự kiện của trận.
- **Tham chiếu trỏ tới nhật ký sự kiện đã bị dọn** vẫn hiện đủ năm trường, kèm nhãn *"nguồn đã hết hạn"* (`QĐ-137`).

**Không đổi gì.** `TERM-021` `MatchEvent` vẫn là nhật ký **của một trận** và là nguồn để tính điểm · `NFR-12`, `INV-001` nguyên vẹn · nhật ký thao tác vẫn **không** tham gia phép tính điểm nào.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-011`, `QĐ-130`, `QĐ-131` · `PRD-REQ-082`, `PRD-REQ-116`, `TERM-021`, `NFR-12`, `NFR-17`, `INV-001`

### QĐ-133 — Ghi audit MỌI yêu cầu xem đáp án, kèm KẾT QUẢ

**Quyết định.** **Mọi** yêu cầu xem đáp án để lại **đúng một** dòng nhật ký mang **kết quả** — *đã trả* hoặc *bị từ chối* — **cùng một loại dòng**, phân biệt nhau bằng trường *kết quả*. Bước **(6)** của `GR-037` §Thứ tự đánh giá là *"ghi audit **mọi lần**, kèm kết quả"*.

**Vì sao.** Một chuỗi yêu cầu **bị từ chối liên tiếp** từ một phiên là dấu hiệu **dò đề**. Chỉ ghi lần *có trả* *(phương án bị loại)* thì hành vi đó **vô hình** — không dòng nào tồn tại để tra. Nghĩa là vế *"chứng minh đáp án không rò"* của `PRD-REQ-082` chỉ chứng minh được **nửa có phép** của bức tranh, đúng nửa vốn không đáng nghi.

**Vì sao khuôn này đã có tiền lệ chuẩn tắc.** `NFR-14` và `QĐ-128` đã chốt đúng hình dạng đó cho gói xuất: *"mỗi lần gọi để lại **đúng một** dòng mang **kết quả**, gồm cả lần **bị từ chối** lẫn lần **thất bại**"*. Quyết định này chỉ **áp cùng khuôn** cho một bề mặt thứ hai — không phát minh gì.

**Vì sao không tách thành một loại dòng riêng hạng an ninh.** Vì nó đẻ một **trục phân loại dòng** mà `PRD-REQ-082` chưa khai, để đạt đúng thứ mà trường *kết quả* sẵn có đã cho — màn đọc vốn đã lọc được theo **hành động**.

**Vì sao đây KHÔNG phải một thay đổi luật chơi.** Bước (6) là bước **sau cùng** của §Thứ tự đánh giá, chạy **sau** khi kết cục đã được quyết. Quyết định này **không** đổi cột *kết quả trả đáp án* của một ca nào trong bảng quyết định, **không** đổi mốc câu khép, **không** đổi thứ tự của năm bước trước, và **không** đổi cửa sổ cướp quyền. Yêu cầu bị từ chối vẫn **im lặng** và vẫn **0** byte đáp án rời server.

**Hệ quả.**

- **`GR-037`** §Bấm trùng có vế *yêu cầu bị từ chối*.
- **Sáu ca có kết cục *không trả*** — C3, C4, C6, C8, C8b, C10 — đều sinh **một** dòng mang kết quả *bị từ chối*.
- **Cú ĐẨY HÀNG LOẠT của engine tại mốc câu khép** *(C5, C7)* không phải yêu cầu của một phiên: nó là **một sự kiện trong trận**, không phải dòng nhật ký thao tác (`QĐ-145`).

**Không đổi gì.** Bảng quyết định `GR-037` C1 → C10 ở cột kết quả · §Cấm · §Biên · mốc câu khép theo vòng · `PERM-045` và `PERM-044` · `NFR-21`, `NFR-21b`.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-074`, `QĐ-080`, `QĐ-094`, `QĐ-128` · `GR-037` §Thứ tự đánh giá, §Bấm trùng · `PRD-REQ-082`, `NFR-14`, `NFR-21`

### QĐ-134 — BỎ vế *"khán giả vào"* khỏi danh sách phải-ghi của nhật ký thao tác

**Quyết định.** Hệ thống **MUST NOT** ghi dòng nhật ký cho việc một **khán giả vào phòng**. Vế *"khán giả vào"* bị **bỏ** khỏi danh sách phải-ghi của `PRD-REQ-082`. Cú **đuổi** vẫn được ghi, với **admin đã bấm** ở trường *người thực hiện* và **mã phiên ẩn danh** của khán giả bị đuổi ở trường *đối tượng* (`QĐ-170`).

**Vì sao.** `PRD-REQ-082` đòi **mỗi** dòng có *người thực hiện*, trong khi `PRD-REQ-001` khai hai kênh public *"MUST NOT có tài khoản và MUST NOT có vai trong hệ phân quyền"*. Kênh public **cố ý không có định danh** — đó là một lựa chọn đã chốt, không phải một chỗ thiếu. Nên **mọi** lối giữ dòng *vào phòng* đều phải **bịa một chủ ngữ**: một giá trị ẩn danh vô nghĩa, một định danh phiên mới phải khai vòng đời, hoặc một chủ ngữ *"hệ thống"* chưa từng tồn tại trong một bảng vốn ghi *"thao tác của **mọi vai**"*.

**Cái mất, đã đo và chấp nhận.** Thứ duy nhất một dòng *vào phòng* mang thêm được là **địa chỉ nguồn** — mà một hội trường ngồi sau một địa chỉ chung thì **mọi** khán giả có **cùng một** giá trị. Nó không phân biệt được người, nên nó không phân xử được gì; nó chỉ là một số đếm. Cú **đuổi** thì khác hẳn: đó là **phán quyết của admin**, có người bấm, có đối tượng, và đúng là thứ phải trả lời được khi bị khiếu nại.

**Hệ quả.**

- **`PRD-REQ-082` §Description** bỏ vế *"khán giả vào"*, giữ vế *"khán giả bị đuổi"*.
- **Định danh DUY NHẤT** của kênh public là **mã phiên ẩn danh** của `QĐ-170`: mã ngẫu nhiên cho mỗi kết nối màn khán giả, không gắn với người, và **chỉ** dùng làm *đối tượng* của dòng đuổi. Nó **không** biến cú *vào phòng* thành một dòng phải ghi.
- **Số đếm khán giả** — nếu sau này cần — phải là một hạng mục riêng, **không** đi qua nhật ký thao tác.

**Không đổi gì.** `PRD-REQ-001` · `QĐ-088`, `QĐ-096` · nút khoá cổng và giới hạn tần suất (`PRD-REQ-086`) · năm trường bắt buộc của một dòng nhật ký · mọi loại thao tác khác trong danh sách phải-ghi.

*Nguồn*: `[CHỦ DỰ ÁN]` · vế định danh của dòng đuổi: `QĐ-170` · nền: `QĐ-088`, `QĐ-096` · `PRD-REQ-082`, `PRD-REQ-001`, `TERM-007`, `NFR-14`

### QĐ-135 — HAI permission TÁCH BẠCH cho hai phạm vi đọc nhật ký thao tác

**Quyết định.** `PERM-015` `audit.read` giữ nguyên ở **phạm vi bản cài** và vẫn là cửa của bề mặt đọc đầy đủ. **Cộng một permission MỚI ở phạm vi `CONTEST`**, cho tra cứu nhật ký **trong phạm vi một contest**. Hai cửa **tách bạch**: chúng **không lồng nhau** và **không suy ra nhau** — giữ permission phạm vi contest **không** cho đọc dòng ngoài contest đó, và giữ `PERM-015` **không** đòi phải có thêm permission kia.

**Vì sao phải có cửa hẹp.** Một cửa cấp bản cài duy nhất buộc phải trao quyền đọc **toàn bảng** để giao một việc trong phạm vi **một** contest. Ba quyết định cùng phiên làm bảng đó nặng hơn hẳn: nó có **hạn lưu trữ riêng** (`QĐ-131`), nó **tham chiếu chéo** sang nhật ký trận (`QĐ-132`), và nó nay chứa cả **dấu vết dò đề** của mọi contest (`QĐ-133`). Trao trọn nó cho một việc hẹp là đúng thứ mà nguyên tắc *phạm vi hẹp nhất đủ dùng* cấm.

**Vì sao hai mã tách bạch, không phải một permission gán được ở hai phạm vi.** Một permission hai phạm vi buộc cửa kiểm hỏi thêm *"gán ở đâu"* **trước khi** trả lời *"có hay không"*. Hai mã tách bạch giữ đúng hình dạng mà `QĐ-094` đòi — cửa hỏi **permission**, câu trả lời là **có hoặc không**, không kèm một trục thứ hai phải tra. Nó cũng giữ đúng nguyên tắc *phạm vi hẹp nhất*: cửa hẹp là **một mã riêng**, không phải một biến thể của cửa rộng.

**Hệ quả.**

- **`permissions.md` §2.2** khai rõ `PERM-015` ở phạm vi **bản cài**; §2.4 nhận **`PERM-062`** ở phạm vi `CONTEST`.
- **`PRD-REQ-116`** khai hai cửa thay vì một.
- **`PERM-062`** mang tên `audit.readContest`; vai seed *Quản trị* giữ **cả hai** cửa đọc (`QĐ-142`). Dòng thuộc contest nào được phân loại theo **đối tượng** của dòng, không theo người thực hiện (`QĐ-138`).

**Không đổi gì.** `PERM-015` vẫn gác bề mặt đọc đầy đủ và vẫn ở phạm vi bản cài · `QĐ-094` điều cấm *hỏi permission, không hỏi tên vai* · bề mặt đọc vẫn **chỉ đọc** ở cả hai cửa · `PRD-REQ-116` vế *"0 đường sửa hay xoá"* và vế **UTC+7**.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-094`, `QĐ-130`, `QĐ-131`, `QĐ-132`, `QĐ-133` · `PRD-REQ-116`, `PERM-015`, `TERM-059`

### QĐ-136 — Hạn nhật ký thao tác mặc định 24 THÁNG; quan hệ giữa hai trục KHÔNG bị cưỡng chế

**Quyết định — hai vế.**

**1. Mặc định của trục 2 (`QĐ-131`) là 24 tháng.**

**2. Hệ thống MUST NOT cưỡng chế hạn nhật ký ≥ hạn dài nhất của trục 1.** Đặt thấp hơn thì hệ thống **cảnh báo** và **nêu cái giá** — chuỗi phân xử sẽ hết hạn trước dữ liệu mà nó mô tả — nhưng **vẫn cho đặt**. Không có biên trên, cũng không có biên dưới.

**Vì sao 24 chứ không phải 12 cho khớp hạn `official`.** Bằng nhau thì **không có biên an toàn nào**: nhật ký và dữ liệu trận `official` hết hạn **cùng lúc**, nên một khiếu nại đến muộn một ngày là mất cả hai. Một nhật ký kiểm toán chỉ có nghĩa khi nó sống **lâu hơn** thứ nó mô tả. Con số vẫn là **mặc định** — admin hạ xuống được.

**Vì sao không cưỡng chế.** `QĐ-091` đã chốt *"đơn vị tự host là bên chịu trách nhiệm pháp lý, nên bên đó phải là bên quyết"*. Một cú chặn cứng ở đây sẽ là **lần đầu** hệ thống phủ quyết một lựa chọn **quyền riêng tư** của admin — ngược hẳn nguyên tắc đó, và ngược cả mô hình ADVISORY của sản phẩm. Hệ thống làm đúng việc nó vẫn làm: **nói ra cái giá**, rồi để người quyết.

**Hệ quả.**

- **Ở cấu hình mặc định, tham chiếu treo là TRẠNG THÁI THƯỜNG TRỰC**: nhật ký 24 tháng cộng hạn `official` 12 tháng ⇒ **mọi** trận quá 12 tháng đều để lại dòng còn sống trỏ tới một nhật ký sự kiện đã bị dọn. Kết cục của trạng thái đó ở `QĐ-137`.
- **Ca ngược lại dựng được** vì không cưỡng chế: admin đặt hạn nhật ký ngắn hơn thì sự kiện trận còn mà không còn dòng nào trỏ tới. Đây là ranh giới **đã chấp nhận**, cùng hạng với việc admin đặt được rất dài.

**Không đổi gì.** Hai con số 12 và 3 tháng của trục 1 · không có biên trên · **0** rule và **0** transition đọc bất kỳ giá trị nào · phép phân tầng của `QĐ-131` *("chỉ thêm" nói về bề mặt sản phẩm)*.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-091`, `QĐ-131` · `PRD-REQ-083`, `NFR-17`, `NFR-33b`, `NFR-34`

### QĐ-137 — Tham chiếu trỏ tới nhật ký sự kiện đã bị dọn: nhãn *"nguồn đã hết hạn"*

**Quyết định.** Khi một dòng nhật ký thao tác trỏ tới một nhật ký sự kiện **đã bị bước dọn xoá**, dòng đó **MUST vẫn hiện đủ năm trường**; **đường đi tiếp MUST bị vô hiệu hoá**; và dòng **MUST mang nhãn *"nguồn đã hết hạn"***, phân biệt được với ca *trận không có sự kiện nào*. Ở trạng thái này `NFR-17` **MUST được coi là KHÔNG còn thoả** cho mốc đó, và bề mặt đọc **MUST nói ra điều đó**.

**Vì sao phải có nhãn riêng.** Không có nhãn thì người tra không phân biệt được *đã hết hạn* với *chưa bao giờ có* — hai kết luận trái ngược nhau về cùng một màn hình. Cùng khuôn với bề mặt thống kê kho đề của `specs/010`: một bề mặt phải **nói ra được một điều đúng**, không để người đọc đoán.

**Vì sao khai thẳng *"`NFR-17` không còn thoả"* thay vì lờ đi.** Vì đó là sự thật, và một hệ thống kiểm toán mà nói dối về giới hạn của chính nó thì tệ hơn một hệ thống có giới hạn. Người phân xử cần biết **ngay** rằng chuỗi họ đang đọc đã cụt, chứ không phải kết luận sai từ một chuỗi thiếu.

**Vì sao không chép một bản tóm tắt lúc dọn để giữ chuỗi sống.** Vì nó **giữ lại đúng thứ bước dọn được gọi để xoá**: một *"tóm tắt tối thiểu"* của sự kiện trận vẫn là dữ liệu của trận đó, và chép nó sang một bảng có hạn dài hơn là dùng nhật ký làm **đường vòng thoát khỏi hạn lưu trữ**. Nó cũng buộc phải khai *tóm tắt gồm gì*, tức đẻ một lược đồ thứ hai cho cùng một sự kiện — đúng thứ `QĐ-132` vừa bác.

**Vì sao không tách nhật ký sự kiện ra khỏi trục 1 để tham chiếu không bao giờ treo.** Lối đó lật `QĐ-131` vừa chốt và kéo một lớp dữ liệu trận nữa sống lâu hơn hạn của nó — tức đổi một vấn đề **trình bày** lấy một vấn đề **quyền riêng tư**.

**Hệ quả.**

- **Ca ngược lại** — nhật ký tới hạn trước, sự kiện trận còn mà không dòng nào trỏ tới — **không** cần nhãn: không có dòng nào để gắn nhãn vào. Nó chỉ xảy ra khi admin bỏ qua cảnh báo của `QĐ-136`.
- **Bề mặt đọc phải phân biệt được ba trạng thái**: có nguồn · nguồn đã hết hạn · trận không có sự kiện nào.

**Không đổi gì.** `QĐ-132` *(tham chiếu, không nhân bản)* · `NFR-12` và `INV-001` với nhật ký sự kiện · năm trường bắt buộc của một dòng · `QĐ-131` phép phân tầng.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-131`, `QĐ-132`, `QĐ-136` · `PRD-REQ-082`, `PRD-REQ-116`, `NFR-17`

### QĐ-138 — `PERM-062` phân loại theo ĐỐI TƯỢNG của dòng, không theo người thực hiện

**Quyết định.** Một dòng nhật ký thuộc contest `C` **khi và chỉ khi ĐỐI TƯỢNG của nó thuộc `C`** — trận của `C`, cấu hình `C`, ghế của `C`, lần xuất hoặc nhập gói của `C`, lần xem đáp án trong một trận của `C`. Dòng **đăng nhập**, dòng **kho đề**, và dòng **quản lý tài khoản** **không thuộc contest nào**. Hệ thống **MUST NOT** phân loại theo **người thực hiện**: một phiên chỉ giữ `PERM-062` **MUST NOT** đọc được dòng đăng nhập của một người đã gán vào contest đó, **kể cả** dòng rơi vào lúc một trận của contest đang chạy.

**Vì sao trục đối tượng chứ không phải trục người.** Một dòng đăng nhập **không ràng buộc vào trận nào**: nó nói người đó đăng nhập lúc nào, từ đâu — kể cả ngày không có trận. `QĐ-131` vừa xác lập nhật ký thao tác là **bảng dữ liệu cá nhân dày nhất** của bản cài; mở nó theo trục *người* là mở đúng **chiều nhạy cảm nhất**, để đổi lấy một khả năng chưa ai đòi. Trục đối tượng cũng là trục **kiểm được từng dòng**, không phụ thuộc mốc thời gian hay phép gán hiện thời.

**Vì sao không thêm ngoại lệ *"đăng nhập trong lúc trận đang chạy"*.** Nó đẻ một quy tắc **hai tầng phụ thuộc mốc thời gian** — dòng đổi phạm vi tuỳ theo lúc nó xảy ra — và một dòng có thể thuộc contest này hôm nay, contest khác hôm sau. Ca mà ngoại lệ đó phục vụ *(thí sinh kêu không đăng nhập được giữa trận)* vẫn giải được qua đường khác: đó là một sự cố vận hành, và người có `PERM-015` tra được.

**Hệ quả.**

- **Chủ contest không thấy dòng đăng nhập, dòng kho đề, dòng quản lý tài khoản** — kể cả của người mình quản.
- **Phản hồi MUST NOT tiết lộ sự tồn tại** của dòng ngoài phạm vi: không đếm, không mã lỗi riêng, không chênh thời gian phản hồi.

**Không đổi gì.** `QĐ-135` *(hai permission tách bạch, không lồng nhau)* · `PERM-015` vẫn đọc được mọi dòng · `QĐ-094` *(cửa hỏi permission, không hỏi tên vai)* · bề mặt đọc vẫn **chỉ đọc** ở cả hai cửa. Tên và vai giữ `PERM-062` ở `QĐ-142`.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-094`, `QĐ-131`, `QĐ-135` · `PRD-REQ-116`, `PERM-062`, `TERM-059`

### QĐ-139 — Truy vấn nhật ký: từ chối kèm lý do, và một BIÊN CỨNG cấu hình được cho độ dài khoảng

**Quyết định — ba vế.**

**1.** Khoảng thời gian **không hợp lệ** *(mốc kết thúc sớm hơn mốc bắt đầu)* ⇒ **từ chối kèm lý do nêu rõ**. Hệ thống **MUST NOT** tự hoán đổi hai mốc và **MUST NOT** chạy truy vấn.

**2.** Có một **biên cứng cho độ dài khoảng thời gian** của một lần tra, **cấu hình được**, **MUST NOT** hard-code. Vượt biên ⇒ **từ chối kèm lý do nêu rõ biên**; **MUST NOT** trả về một tập bị cắt bớt trong im lặng.

**3.** Trong phạm vi biên đó, **MUST NOT** có giới hạn nghiệp vụ nào cho **số dòng**; tập lớn xử lý bằng **phân trang**.

**Vì sao không tự hoán đổi hai mốc.** Hệ thống sẽ đang **đoán ý định** ở đúng bề mặt dùng để **phân xử khiếu nại**. Mô hình nền của sản phẩm là **ADVISORY** — máy độc quyền sự kiện, người độc quyền phán quyết; một màn tra cứu tự sửa đầu vào của người tra là máy phán quyết thay. Và nếu nó đoán sai thì người tra đọc một tập kết quả **không phải thứ mình hỏi** mà không biết.

**Vì sao trả kết quả rỗng cũng bị loại.** Cùng lý lẽ của `QĐ-137`: người tra không phân biệt được *mình gõ sai* với *thật sự không có gì*.

**Vì sao cần biên khi `NFR-37` đã đòi phân trang.** Phân trang là ràng buộc **trình bày**; nó không trả lời *"một lần tra được phép chạm tới bao nhiêu dòng"*. Hai quyết định trước làm bảng dày hơn hẳn lúc `PRD-REQ-116` được viết — hạn **24 tháng** (`QĐ-136`), cộng **mọi yêu cầu xem đáp án bị từ chối** cũng thành dòng (`QĐ-133`). Một cú tra trọn 24 tháng trên bản cài bận là câu hỏi về **tải**, và `NFR-11` đã có tiền lệ đặt mục tiêu định cỡ ở tầng này.

**Vì sao biên đặt trên ĐỘ DÀI KHOẢNG, không trên SỐ DÒNG.** Biên theo số dòng thì người tra không biết trước mình sẽ bị chặn hay không — cùng một khoảng cho kết quả khác nhau tuỳ bản cài bận hay rảnh. Biên theo độ dài khoảng thì **dự đoán được** và giải thích được trong một câu.

**Hệ quả.**

- **Giá trị mặc định của biên** là **24 tháng**, đặt ở cấp **bản cài**, **một** giá trị chung cho cả hai cửa đọc (`QĐ-141`).

**Không đổi gì.** Bốn trục lọc của `PRD-REQ-116` · bề mặt đọc vẫn **chỉ đọc** · `NFR-37` và quy tắc một khung nhìn · trạng thái rỗng đọc được khi không dòng nào khớp.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-067`, `QĐ-133`, `QĐ-136` · `PRD-REQ-116`, `NFR-11`, `NFR-37` · `AGENTS.md` §Mô hình ADVISORY

### QĐ-140 — Hạn lưu trữ đặt ở cấp BẢN CÀI; v1 bày ĐỦ HAI ô mục đích trận

**Quyết định — hai vế.**

**1. Cả hai trục hạn lưu trữ đặt ở phạm vi BẢN CÀI.** Một bộ giá trị cho cả bản cài; contest **MUST NOT** ghi đè.

**2. v1 bày ĐỦ HAI ô của trục mục đích trận** — `official` và `practice` — và ô `practice` **MUST đặt được ngay**, dù `matchPurpose: practice` thuộc v1.5 nên chưa trận nào mang giá trị đó. Hệ thống **MUST NOT** ẩn ô đó ở v1 rồi hiện lại ở v1.5.

**Vì sao cấp bản cài.** `QĐ-091` khai *"đơn vị tự host là bên chịu trách nhiệm pháp lý, nên bên đó phải là bên quyết"*. Trách nhiệm nằm ở cấp **đơn vị**, không ở cấp contest. Cho từng contest ghi đè là **phân mảnh trách nhiệm** xuống một tầng mà không ai ký, và làm câu *"bản cài này giữ dữ liệu bao lâu"* — câu đầu tiên một cơ quan quản lý sẽ hỏi — không trả lời được bằng một câu.

**Vì sao v1 bày cả ô `practice`.** Giấu rồi hiện lại là **một bề mặt phải dựng hai lần và một mốc phải nhớ bật**. Ô đặt được ở v1 **nói ra được một điều đúng** — đơn vị đã chọn giữ dữ liệu luyện tập bao lâu — thay vì để người vận hành đoán giữa *chưa cấu hình* và *tính năng chưa có*. Khớp `AGENTS.md` §Phạm vi phiên bản: v1 dựng đủ hạ tầng và giao diện cho phạm vi rộng hơn, chỉ chưa bật engine-path. Cùng khuôn với bề mặt thống kê kho đề của `specs/010`.

**Không đổi gì.** Ba con số 12 · 3 · 24 tháng · không có biên trên, không có biên dưới · admin đặt được rất dài · **0** rule và **0** transition đọc chúng · phép phân tầng của `QĐ-131`.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-040`, `QĐ-091`, `QĐ-131`, `QĐ-136` · `PRD-REQ-083`, `NFR-33`, `NFR-34`, `TERM-015` · `AGENTS.md` §Phạm vi phiên bản

### QĐ-141 — Biên tra cứu nhật ký: mặc định 24 THÁNG, cấp bản cài, MỘT giá trị chung cho cả hai cửa

**Quyết định — ba vế.**

**1. Giá trị mặc định của biên là 24 THÁNG** — bằng đúng hạn lưu trữ mặc định của nhật ký thao tác (`QĐ-136`).

**2. Biên đặt ở phạm vi BẢN CÀI**, một giá trị, cấu hình được, **MUST NOT** hard-code.

**3. MỘT giá trị dùng chung cho cả hai cửa đọc.** Phiên giữ `PERM-062` chịu **cùng** biên với phiên giữ `PERM-015`; hệ thống **MUST NOT** đặt biên riêng theo cửa vào.

**Vì sao bằng hạn nhật ký chứ không chặt hơn.** `QĐ-139` sinh biên này ra làm **lưới an toàn về tải** — nó trả lời *"một lần tra chạm tới bao nhiêu dòng"*. Nó **không** được sinh ra để nói *"người tra được nhìn xa bao nhiêu"*; đặt nó chặt hơn hạn lưu trữ là dựng một **luật nghiệp vụ về phạm vi tra cứu** mà `PRD-REQ-116` chưa khai, ở đúng bề mặt dùng để phân xử khiếu nại, và buộc chia một cú tra hợp lệ thành nhiều lần mà không có cơ sở nào.

Ở cấu hình mặc định, tập tối đa mà một cú tra chạm tới **đã bị chặn sẵn** bởi chính hạn lưu trữ — nên biên **không chặn cú tra nào**. Nó chỉ bắt đầu có hiệu lực khi admin **nâng hạn nhật ký lên trên 24 tháng**, tức đúng lúc quan hệ đó vỡ. Đó là hình dạng đúng của một lưới an toàn: im lặng khi không cần, có mặt khi cần.

**Vì sao không cho `PERM-062` một biên hẹp hơn.** Hai biên khác nhau buộc cửa kiểm hỏi thêm ***"phiên này vào bằng cửa nào"*** trước khi biết áp biên nào. Đó đúng hình dạng mà `QĐ-094` cấm — cửa hỏi **permission**, trả lời **có hoặc không**, không kèm một trục thứ hai phải tra — và là chính lý do `QĐ-135` đã tách hai permission thay vì cho một permission gán được ở hai phạm vi. Một giá trị, một trục cấu hình.

**Không đổi gì.** Khoảng thời gian không hợp lệ vẫn **từ chối kèm lý do**, không tự hoán đổi · trong phạm vi biên vẫn **không** có giới hạn số dòng, tập lớn xử lý bằng phân trang · hai cửa vẫn **không lồng nhau và không suy ra nhau**.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-094`, `QĐ-135`, `QĐ-136`, `QĐ-139` · `PRD-REQ-116`, `NFR-11b`, `NFR-37`, `PERM-015`, `PERM-062`

### QĐ-142 — `PERM-062` mang tên `audit.readContest`; vai seed *Quản trị* giữ CẢ HAI cửa đọc nhật ký

**Quyết định — hai vế.**

**1. Tên chuẩn tắc của `PERM-062` là `audit.readContest`**, đứng cạnh `PERM-015` `audit.read` theo đúng khuôn đặt tên hai cấp của catalog.

**2. Vai dựng sẵn *Quản trị* giữ CẢ `PERM-015` và `PERM-062`** ngay ở bản cài mới dựng. Ba vai seed còn lại — *Người ra đề*, *MC*, *Thí sinh* — **MUST NOT** giữ permission nào trong hai.

**Vì sao bản cài mới phải có sẵn một đường đọc.** `QĐ-130` đã khai: không có bề mặt đọc thì bảng là **chỉ-ghi**, `PERM-015` **không gác gì**, và vế *"chứng minh đáp án không rò"* của `PRD-REQ-082` **không thực hiện được**. Để cả hai permission nằm ngoài mọi túi vai seed là đặt **một mốc phải nhớ bật** ở đúng chỗ mà EPIC-011 sinh ra để phục vụ: đơn vị phải tự dựng một vai tuỳ biến trước khi dùng được thứ mà một requirement P1 và một requirement P2 cùng đứng trên. Cùng lý lẽ đã dùng ở `QĐ-140` cho ô `practice` — một bề mặt **nói ra được một điều đúng** hơn là một bề mặt để người vận hành đoán.

**Vì sao giữ CẢ HAI chứ không chỉ cửa rộng.** Lối *"`PERM-015` đã đủ đọc mọi dòng nên gán thêm `PERM-062` là thừa"* dựa trên một phép suy mà `QĐ-135` đã **bác**: hai cửa **không suy ra nhau**. Cửa kiểm hỏi đúng permission mà bề mặt đó đòi — bề mặt tra cứu phạm vi contest hỏi `PERM-062` và **không** chấp nhận `PERM-015` thay thế. Vai *Quản trị* thiếu `PERM-062` sẽ **mở được màn rộng nhưng không mở được màn hẹp**: một kết cục ngược đời, và là hệ quả trực tiếp của việc trộn *"đủ quyền"* với *"đúng cửa"*.

**Ranh giới không đổi.** `TERM-059` **chủ contest** vẫn là thuộc tính cố định của contest, **không** phải vai và **không** phải permission (`QĐ-093`); nó **không** tự động kéo theo `PERM-062`. Muốn một người tra nhật ký trong phạm vi một contest thì phải **gán permission đó ở phạm vi `CONTEST`**, như mọi permission `CONTEST` khác.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-093`, `QĐ-094`, `QĐ-130`, `QĐ-135`, `QĐ-140` khuôn lập luận · `PRD-REQ-116`, `PRD-REQ-082`, `PERM-015`, `PERM-062`, `TERM-059`

### QĐ-143 — *"Cảnh báo trước"* của bước dọn là một DIALOG tại mốc kích hoạt; v1 KHÔNG có tầng cảnh báo theo lịch

**Quyết định — hai vế.**

**1. Cảnh báo là một dialog xác nhận Yes/No phát tại mốc kích hoạt**, tới **phiên đang bấm** — không phát tới phiên khác. Dialog **MUST liệt kê phạm vi sắp bị xoá** đủ để người bấm biết mình đang đồng ý xoá cái gì, và bước dọn **MUST NOT** xoá một byte nào trước khi nhận Yes.

**2. v1 MUST NOT đặc tả và MUST NOT dựng một tầng cảnh báo theo LỊCH TRÌNH** — không báo trước N ngày, không banner, không thông báo ngoài luồng. Khi job dọn tự động của v1.5 được dựng, một tầng cảnh báo lịch trình được đặc tả **thêm** và **MUST NOT** thay thế dialog này.

**Vì sao quy về một dialog.** `PRD-REQ-080` và `NFR-35` khai ràng buộc bằng đúng ba chữ *"cảnh báo trước"* — không người nhận, không khoảng thời gian, không kênh. Ở v1 bước dọn **chỉ chạy bằng tay** (`product-discovery.md` §5 E-11 xếp job tự động ngoài phạm vi), nên chữ *"trước"* chỉ có **một** mốc để trỏ tới: **cú bấm**. Đặt một con số ngày ở v1 là khai một lịch trình cho một **bộ hẹn giờ chưa tồn tại** — tức bịa một luật ở chỗ không có luật, đúng thứ Nguyên tắc II của constitution cấm.

`AGENTS.md` §Dialog xác nhận đã có sẵn khuôn cho đúng hình dạng này: *"mọi thao tác không hoàn tác được đều qua dialog Yes/No"*. Xoá dữ liệu quá hạn là thao tác **không hoàn tác được đậm nhất** của epic này, nên nó rơi thẳng vào khuôn đó mà không cần một cơ chế mới.

**Vì sao ràng buộc vẫn thuộc v1 dù job thuộc v1.5.** `PRD.md` §11 EPIC-011 §Out of scope khai rõ: *"ràng buộc là điều kiện đặt lên job, không phải job"*. Hợp đồng phải có **trước** khi bên kia được dựng, không phải sau — và một ràng buộc không có hình dạng thì không có gì để kiểm.

**Không đổi gì.** Ràng buộc *"không đụng hiện vật đã xuất"* (`QĐ-077`, `NFR-35b`) giữ nguyên và vẫn đúng ở **mọi** thời điểm của mọi lần chạy · mỗi lần chạy bước dọn vẫn để lại dòng nhật ký · job dọn tự động vẫn ngoài phạm vi v1.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-077`, `QĐ-091`, `QĐ-131` · `PRD-REQ-080`, `NFR-35`, `NFR-35b` · `AGENTS.md` §Dialog xác nhận

### QĐ-144 — BỎ HẲN disclaimer bản quyền khi tải âm thanh lên

**Quyết định.** Hệ thống **MUST NOT** hiện disclaimer bản quyền ở **bất cứ đâu** — không ở luồng tải âm thanh lên, không ở đường **nhập gói contest**, không ở bề mặt nào khác. Không ô tích, không nút *"Tôi hiểu"*, không trạng thái *"đã đọc"*, không dòng nhật ký nào về việc đọc.

Đây **không** phải một hạng mục hoãn sang v1.5. Nó **không tồn tại** — cùng hạng với *tuỳ chọn hiển thị biệt danh* (NON-GOAL-018, `QĐ-090`).

**Hạng của câu hỏi: PHẠM VI SẢN PHẨM, không phải kỹ thuật hay pháp lý bắt buộc.** Không luật nào ép một nền tảng tự host hiển thị disclaimer bản quyền cho file mà chính người vận hành tải lên máy chủ của chính họ; trách nhiệm về nguồn gốc file nằm ở **bên tải lên**, và ở mô hình tự host thì bên tải lên **chính là** đơn vị chịu trách nhiệm. Một dòng chữ hệ thống tự hiện cho chính người đó không dịch chuyển trách nhiệm đi đâu cả.

**Vì sao bỏ chứ không hoãn.** Ở lối *"chỉ hiển thị"*, disclaimer **không để lại dấu vết nào**, nên nó không chứng minh được ai đã đọc; giá trị pháp lý gần bằng không. Ở lối *"đòi xác nhận"* thì nó thành một bước chắn **mỗi lần tải lên** cho một tính năng P3, cộng một loại dòng nhật ký mới, cộng một câu hỏi kéo theo *(đường nhập gói có áp không, hiện ở mốc nào)*. Cả hai lối đều **trả giá thật để đổi lấy một thứ không dùng được**. Bỏ hẳn là lối duy nhất không mang chi phí nào.

**Hệ quả.** `PRD.md` §17 ghi mục này là **`NON-GOAL-020`**; EPIC-011 không có vế disclaimer · `specs/011` `SC-016` là tiêu chí **nghịch** — không bề mặt nào hiện disclaimer.

**Rủi ro đã cân và chấp nhận.** Hệ thống **không kiểm được** nguồn gốc nhạc nền, và **không giả vờ** đã làm gì đó về việc ấy. Nếu sau này một đơn vị cần dấu vết bản quyền, nó quay lại như một FR mới có yêu cầu thật đằng sau, không phải một dòng chữ trang trí.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-090` khuôn xử lý · `NFR-36`, NON-GOAL-018

### QĐ-145 — Cú ĐẨY đáp án hàng loạt tại mốc câu khép là MỘT sự kiện trong trận, không phải dòng nhật ký thao tác

**Quyết định.** Cú **đẩy đáp án hàng loạt** của engine tại mốc câu khép — tới thí sinh, khán giả và lớp phủ khi cờ `revealAnswerAfterJudge` bật, tức các ca `GR-037` **C5** và **C7** — **MUST** sinh **một** sự kiện trong **nhật ký sự kiện của trận**, mang mốc thời gian và câu bị lộ. Sự kiện đó **MUST** tra ra được từ nhật ký thao tác qua đường **tham chiếu** (`QĐ-132`).

Hệ thống **MUST NOT** sinh một dòng nhật ký thao tác **riêng** cho cú đẩy, **MUST NOT** sinh một dòng cho **từng người nhận**, và **MUST NOT** bịa một chủ ngữ *"hệ thống"* ở trường *người thực hiện*.

**Hai đường tách bạch, đừng trộn.** Đáp án rời server bằng **hai** đường khác hẳn nhau về bản chất:

| | Đường **KÉO** | Đường **ĐẨY** |
|---|---|---|
| Ai khởi phát | một **phiên** yêu cầu | **engine**, tại một mốc của trận |
| Ai nhận | riêng phiên đó | thí sinh + khán giả + lớp phủ, cùng lúc |
| Cửa kiểm | `PERM-045` | không — cờ `revealAnswerAfterJudge` mở |
| Ca `GR-037` | C1, C2 | C5, C7 |
| Dấu vết | **một dòng nhật ký thao tác** mang kết quả (`QĐ-133`) | **một sự kiện trong trận** |

`QĐ-133` khai *"mọi **yêu cầu** xem đáp án"* — cú đẩy **không phải một yêu cầu**, nên nó rơi ra ngoài và cần kết cục riêng này.

**Vì sao là sự kiện trong trận.** Cú đẩy do **engine** phát tại một mốc của trận, không phải thao tác của một vai — đúng định nghĩa `TERM-021`. Đặt nó vào nhật ký thao tác buộc phải **bịa một chủ ngữ** cho trường *người thực hiện*, đúng thứ `QĐ-134` vừa bác ở ca *khán giả vào phòng*: một bảng vốn ghi *"thao tác của mọi vai"* không được có dòng không thuộc vai nào. Quy nó về admin đã bấm cú chấm cũng sai — gán cho họ một hành động họ không chủ động làm, và trùng với dòng đã có của chính cú chấm.

**Một sự kiện, không phải N.** Cú đẩy là **một** hành vi của engine, dù có 4 hay 400 điểm nhận. Ghi mỗi người nhận một dòng là nhân bản cùng một sự thật theo số kết nối — vô nghĩa với phân xử, và đúng thứ `QĐ-132` bác.

**Ranh giới đã cân và chấp nhận.** Dấu vết này đi theo hạn lưu trữ của **trận** *(mặc định 12 tháng)*, không theo hạn nhật ký *(24 tháng)*. Từ tháng thứ 13, **thời điểm chính xác** đáp án rời vòng `PERM-045` không tra lại được — chỉ còn dòng nhật ký thao tác mang nhãn *"nguồn đã hết hạn"* (`QĐ-137`). Đây là hệ quả trực tiếp và nhất quán của `QĐ-132`: nội dung một sự kiện trong trận có **đúng một** nguồn sự thật và đi theo vòng đời của trận đó. Giữ một bản thứ hai sống lâu hơn chính là **đường vòng thoát khỏi hạn lưu trữ** mà `QĐ-137` đã bác.

**Không đổi gì.** Cột *kết quả trả đáp án* của cả mười ca `GR-037` **không đổi** · mốc câu khép **không đổi** · cờ `revealAnswerAfterJudge` **không đổi** · mọi **yêu cầu** của một phiên vẫn để lại đúng một dòng nhật ký thao tác mang kết quả (`QĐ-133`), kể cả yêu cầu xảy ra ngay sau cú đẩy.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-132`, `QĐ-133`, `QĐ-134`, `QĐ-137` · `GR-037` C5, C7 · `PRD-REQ-082`, `TERM-021`, `PERM-045`

### QĐ-088 — Hai kênh public nhận đẩy MỘT CHIỀU trên HTTP; kênh hai chiều chỉ cho vai đã xác thực

**Quyết định.** Hai kênh public — **màn khán giả** và **lớp phủ dựng stream** — nhận cập nhật bằng **luồng sự kiện một chiều server → client trên HTTP**, cộng một lời gọi đọc thông thường để lấy ảnh chụp trạng thái lúc vào phòng. Chúng **không** dùng kênh hai chiều.

Kênh hai chiều **chỉ dành cho vai đã xác thực**: admin, thí sinh, MC.

**Vì sao — lý do mạnh nhất là bảo mật, không phải hiệu năng.** Quy tắc hiện hành là *"server drop mọi sự kiện ghi từ kênh viewer"*. Đó là một **luật phải cưỡng chế**, và mọi luật phải cưỡng chế đều hỏng được: thêm một handler, quên một guard, một namespace mới sao chép nhầm cấu hình. Với kênh một chiều, **không tồn tại đường ghi để mà chặn** — tính chất read-only chuyển từ *thứ phải kiểm* thành *thứ không thể vi phạm*. Đây đúng là dạng hàng rào mà `INV-017` và `GR-037` cần: không dựa vào việc nhớ kiểm.

**Vì sao nó cũng tách được câu hỏi quy mô ra khỏi công bằng trận.** Khán giả không còn nằm chung ngân sách kết nối với lõi thi đấu, nên **số khán giả tăng không đụng tới** thứ tự chuông, đồng hồ hay thứ hạng tốc độ — những thứ `GR-035` và `INV-004` bảo đảm. Trước đây một phòng đông là một rủi ro công bằng; nay nó chỉ còn là một câu hỏi định cỡ.

**Nói cho đúng: việc này KHÔNG làm số khán giả thành miễn phí.** Mỗi người xem vẫn giữ **một kết nối mở** tới server. Nó rẻ hơn đáng kể và đặt sau proxy được, nhưng nó không phải bằng không. Điều đổi được là **hạng** của con số: từ một **cam kết sản phẩm** xuống một **giá trị định cỡ triển khai**. `QĐ-067` vì thế vẫn đứng nguyên — con số vẫn là mặc định cấu hình được, chỉ khác là nay đã biết rõ nó không chạm vào luật chơi.

**Hệ quả.**

- **Phạm vi kênh**: socket hai chiều dành cho **vai đã xác thực**; hai kênh public đi đường HTTP **một chiều**.
- **Lớp phủ vẫn nhận đáp án từ mốc câu khép** (`QĐ-080`) — chiều truyền không đổi cái gì được truyền. Kênh một chiều **đẩy được** đáp án đúng lúc; nó chỉ không nhận vào.
- **Nút *"khoá cổng"*** (`PRD-REQ-086`) áp ở tầng vào của kênh public, không đổi.
- **Không đụng tới việc nạp trước media mã hoá** (`NFR-24`) — đó là đường tải nội dung, không phải đường sự kiện.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-102 — Khoá cổng chỉ chặn MÀN KHÁN GIẢ; lớp phủ luôn vào được

**Quyết định.** Nút *"khoá cổng"* (`PRD-REQ-086`) áp cho **màn khán giả**, MUST NOT áp cho **lớp phủ**. Cổng đang khoá thì một lần lớp phủ **kết nối lại** giữa buổi phát sóng vẫn vào được, không cần thao tác mở cổng nào.

**Vì sao.** Lớp phủ **chính là buổi phát sóng**, không phải khán giả của nó. Chặn nó biến một nút **giảm tải** thành một nút **tắt hình**: máy dựng stream rớt mạng 5 giây giữa trận sẽ không vào lại được, và người vận hành phải mở cổng — tức gỡ bỏ đúng hàng rào vừa dựng — chỉ để cứu hình. Khoá cổng chặn **khán giả mới**, không chặn **nguồn dựng hình**. Lớp phủ dùng chung mã phòng với màn khán giả (`QĐ-179`), nên ai có URL khán giả cũng suy ra được URL lớp phủ — và đó là chủ đích: lớp phủ chỉ đọc **đúng dữ liệu public** của màn khán giả (`QĐ-088`), nên lộ URL lớp phủ **không lộ thêm dữ liệu nào**.

**Không đổi gì.** Cả hai kênh vẫn **một chiều, không có đường ghi** (`QĐ-088`) · giới hạn tần suất vẫn áp ở tầng vào của kênh public · phiên khán giả **đang xem** vẫn không bị ngắt khi khoá cổng.

**Rủi ro đã chấp nhận.** Ai có mã phòng thì mở được lớp phủ kể cả khi cổng khoá — hệ quả trực tiếp của `QĐ-096` *(URL là thứ duy nhất giữ quyền vào)* và `QĐ-179`. Thứ họ thấy không hơn màn khán giả; hàng rào vẫn nguyên trên bề mặt đông người thật là màn khán giả.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-170 — Đuổi khán giả có ở v1, theo PHIÊN ẨN DANH; bị đuổi vẫn vào lại được

**Quyết định.** Admin **đuổi** được một khán giả đang xem ngay ở v1. Bốn vế:

1. **Đối tượng là một PHIÊN, không phải một người.** Mỗi kết nối của màn khán giả mang **một mã phiên ngẫu nhiên**, không gắn với tài khoản, thiết bị hay người nào.
2. **Mã phiên CHỈ dùng làm đối tượng của dòng nhật ký đuổi.** Khán giả **vào phòng vẫn không ghi** (`QĐ-134`).
3. **Đuổi ngắt phiên đó ngay, và khán giả bị đuổi VÀO LẠI ĐƯỢC** — mở lại trang là một phiên mới. Muốn chặn hẳn thì **khoá cổng** (`QĐ-102`): người bị đuổi mở lại trang là một **lượt vào mới**, nên bị cổng chặn.
4. **Thao tác cần một permission riêng** trong catalog: `PERM-064` `viewer.kick`.

**Vì sao vế 1-2.** `QĐ-134` giữ dòng *khán giả bị đuổi* vì đó là phán quyết của admin, có người bấm — nhưng kênh public không có định danh nào để làm *đối tượng* của dòng. Một mã phiên ngẫu nhiên lấp đúng chỗ đó mà không gắn với người, nên hai kênh public vẫn **không tài khoản, không vai** (`QĐ-096`).

**Vì sao vế 3.** Kênh public không có định danh bền, nên chặn theo phiên thì mở lại trang là qua. Không ứng dụng Olympia nào đã khảo sát đuổi từng người; hàng rào thật nằm ở **tầng vào** — khoá cổng. **Không** mở thao tác *"đổi mã phòng"*: khoá cổng đã chặn hẳn được người bị đuổi, nên một tính năng mới không thêm gì.

**Hệ quả.**

- Viết lại vế định danh của `QĐ-134` · read-only của kênh public vẫn là tính chất **cấu trúc** (`QĐ-088`): mã phiên do server cấp, kênh vẫn không có đường ghi.
- **Lớp phủ không bị đuổi.** `PERM-064` chỉ áp cho kết nối **màn khán giả**; lớp phủ là nguồn dựng hình của ban tổ chức (`QĐ-102`).

*Nguồn*: vế 1, 2, 4: `[CHỦ DỰ ÁN]` *(09/12/2026: "giữ ở v1, theo phiên ẩn danh; cần permission mới và sửa `QĐ-134`")* · vế 3: `[CHỦ DỰ ÁN]` *(chốt theo uỷ quyền, chủ dự án xác nhận 09/12/2026; bỏ "đổi mã phòng" theo uỷ quyền 09/12/2026)* — căn cứ: kênh public không có định danh bền; không ứng dụng nào đã khảo sát đuổi từng người; khoá cổng đã chặn được lượt vào mới · lớp phủ không bị đuổi: `[CHỦ DỰ ÁN]` *(chốt theo uỷ quyền 09/12/2026)* — căn cứ: `QĐ-102` · nền: `QĐ-088`, `QĐ-096`, `QĐ-102`, `QĐ-134`

### QĐ-090 — BỎ HẲN tuỳ chọn biệt danh

**Quyết định.** v1 **không có** tuỳ chọn hiển thị biệt danh thay tên thật. Các kênh public hiện đúng **tên hiển thị của ghế** như người dựng contest đã nhập.

**Vì sao.** Nó không mua được thứ nó hứa. Khán giả tại chỗ **nhìn thấy mặt và biết tên** thí sinh; che tên trên màn hình không giấu được ai với người đang ngồi trong hội trường, và cũng không giấu được với người xem stream vì MC đọc tên bằng lời. Đổi lại, giữ nó là thêm một trạng thái hiển thị phải kiểm ở **cả bốn** kênh (khán giả, lớp phủ, MC, thí sinh) và thêm một chỗ để lệch nhau.

**Đường giảm thiểu thật thì vẫn còn, và nó không phải một tính năng.** Tên hiển thị của ghế là **trường tự do**. Người tổ chức muốn để *"Minh A."* thay tên đầy đủ thì gõ đúng như thế lúc dựng contest. Đó là quyết định của người nhập liệu — chỗ duy nhất biết được bối cảnh — chứ không phải một công tắc của hệ thống.

**Hệ quả.**

- **Yêu cầu *"tuỳ chọn dùng biệt danh"* bị xoá khỏi `PRD.md`**, và `EPIC-011` bỏ vế đó khỏi phạm vi. Mã `PRD-REQ-083` được **dùng lại** cho hạn lưu trữ (`QĐ-091`), theo quy ước đánh số lại cho liền của `PRD.md`.
- **`RISK-007` mất một hướng giảm thiểu.** Còn lại: giới hạn tần suất, nút khoá cổng phòng, **và** khuyến nghị đặt tên hiển thị rút gọn trong tài liệu vận hành. Mức tác động của rủi ro **không đổi** — hướng giảm thiểu cũ vốn đã yếu, việc bỏ nó chỉ làm hồ sơ rủi ro **nói thật hơn**.
- **`ASSUMPTION-005` mất một căn cứ**: nó từng dẫn chính tuỳ chọn này làm biện pháp giảm thiểu.

*Nguồn*: `[CHỦ DỰ ÁN]`

---

### QĐ-151 — Bảng tóm tắt phạm vi hiển thị PHẢI nêu ngoại lệ của cú đóng bằng tay

**Quyết định.** Dòng *"Đáp án chuẩn"* trong bảng ba loại thông tin của `game-rules.md` §Phạm vi hiển thị **phải nêu ngoại lệ C10**: từ mốc câu khép, đáp án công bố cho mọi vai theo cờ **trừ khi admin đang giữ một cú ĐÓNG hiển thị bằng tay cho câu đó**.

**Vì sao.** Dòng tóm tắt đọc là *"từ mốc đó công bố cho **mọi vai** theo cờ"*, trong khi `GR-037` **C10** khai cú đóng tay **chặn** cú đẩy kể cả khi cờ bật (`QĐ-074`, `QĐ-119`). Một người hiện thực đọc bảng tóm tắt mà không đọc hết bảng quyết định sẽ để engine ghi đè cú đóng của admin — đúng thứ `QĐ-119` sinh ra để chống.

**Không phải một quyết định mới về hành vi.** C10 giữ nguyên nghĩa; đây là sửa một bản tóm tắt lược mất ngoại lệ. Ghi thành mục riêng vì nó xác lập một nguyên tắc đọc: **bảng quyết định thắng bảng tóm tắt**, và bảng tóm tắt nào lược mất một ca thì bảng tóm tắt đó sai.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-074`, `QĐ-119` · `GR-037` C10


# K. Quyết định theo vòng

### QĐ-052 — Ô chữ VCNV có BA trạng thái; ba nút của admin ĐỘC LẬP

**Quyết định.** Mỗi ô của bàn cờ VCNV — 4 hàng ngang + ô trung tâm — mang đúng một giá trị: **chờ** → **đã hỏi** → **mở**. Ba nút của admin **độc lập**, không nút nào kéo theo nút nào: *mở hàng ngang* · *hiển thị câu hỏi* · *start timer*.

**Vì sao tách trạng thái ô khỏi vòng đời câu hỏi.** Hai trục **song song**, không lồng nhau: một ô sang *đã hỏi* mà **chưa câu nào được hiển thị** là hợp lệ (admin đặt tay), và một câu **đã chấm xong** mà ô vẫn ở *đã hỏi* cũng hợp lệ (không ai đúng). Trộn hai trục thì cả hai tình huống đều thành trạng thái bất hợp lệ — mà chúng đúng là hai tình huống cần phục vụ.

**Băng điểm Chướng ngại vật là HÀM của trạng thái, không phải bộ đếm cộng dồn:**

```
băng = [60, 50, 40, 30, 20][ số hàng ngang KHÔNG ở trạng thái chờ ]
sau khi đã đưa ra gợi ý cuối ⇒ băng = 20 (sàn)
```

Cách viết này bảo đảm hai điều mà bộ đếm `+1` không: **không đếm trùng** (ba lối vào đều chỉ **đặt** trạng thái) và **lùi được** (admin đặt nhầm thì đặt lại, băng tự đúng theo).

**Ô trung tâm KHÔNG vào phép tính băng** — nó dùng chung ba trạng thái để **hiển thị**, nhưng băng chỉ đếm **4 hàng ngang**; thang có đúng 5 bậc cho 0→4 ô, thêm ô thứ năm là **tràn bậc**. Việc gợi ý cuối hạ băng xuống 20 là một **quy tắc riêng** với 20 là **sàn**.

**Đường mở tay của admin** đặt thẳng một ô sang giá trị bất kỳ, **cả hai chiều**. Nó **không sinh điểm cho ai** và **không tiêu câu** — mốc tiêu câu là *hiển thị câu hỏi*, mà nút đó đã tách rời. Đây là **đường duy nhất để dựng lại bàn cờ sau sự cố**, nên nó phải nuôi đúng biến mà băng điểm đọc: nếu không thì trạng thái khôi phục **trông đúng mà tính điểm sai**.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-053 — Chốt câu ⇒ ghế chưa chấm mặc định SAI

**Quyết định.** Áp cho **Tăng tốc** và **câu hàng ngang VCNV**: admin chốt câu khi mới chấm một phần ⇒ mọi ghế chưa chấm **mặc định SAI**.

**Đây KHÔNG phải máy tự chấm.** Cú bấm *"chốt câu"* **chính là phán quyết** — nó phát biểu *"những ai tôi chưa chấm ⇒ SAI"*. **Máy không tự làm gì khi hết giờ**; không có bộ đếm nào tự chốt.

**Ngoại lệ tường minh — KHÔNG áp lên tín hiệu "Mở chướng ngại vật" đang chờ duyệt.** Ở VCNV, "sai" có **hai** hậu quả khác hẳn nhau:

| Loại phán quyết | Hậu quả khi SAI | Mặc định có áp |
|---|---|---|
| Câu hàng ngang | **0** điểm, ghế **vẫn thi tiếp** | **CÓ** |
| Trả lời Chướng ngại vật | Ghế **BỊ LOẠI** khỏi vòng | **KHÔNG** |

Rào này bắt buộc: nếu để mặc định quét cả tín hiệu CNV đang chờ, admin chốt câu vì lý do hoàn toàn khác sẽ **loại nhầm** một thí sinh — hậu quả nặng nhất của cả vòng.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-054 — Câu hỏi phụ: chuông KHÔNG SỐNG trước mốc start timer

**Quyết định.** Máy **khử** tình huống bấm sớm thay vì **phạt** nó. Nút chuông không render trước mốc; server **cũng** từ chối tín hiệu tới sớm.

**Vì sao.** Luật gốc **phải** phạt vì trên trường quay nút chuông là **phần cứng, lúc nào cũng sống**. Hệ thống này **điều khiển được nút** nên khử luôn nguyên nhân — mục đích của luật được bảo đảm **tuyệt đối** thay vì bằng răn đe.

**Hệ quả.** Toàn bộ cơ chế *"lệnh cấm theo câu"* và *"gỡ lệnh cấm"* **không tồn tại trong hệ thống** — không có trạng thái, không có event, không có nút. Đặc tả máy trạng thái **không nhắc tới chúng**: nó mô tả những gì máy có, và máy không có chúng. Dấu truy nguyên về rule gốc sống ở **chính mục này** và ở `traceability.md`, không phải ở một trạng thái chết trong đặc tả.

**Thứ VẪN là yêu cầu sống**: server phải **từ chối** mọi tín hiệu chuông tới trước mốc start ở Câu hỏi phụ. Disable nút chỉ là UX; đây là ràng buộc zero-trust và nó thuộc về **event bấm chuông**, không thuộc về một trạng thái phạt đã biến mất.

**KHÔNG áp cho Khởi động lượt chung**: ở đó luật gốc nói thẳng *"Thí sinh **có thể** bấm chuông **trong khi** người dẫn chương trình đang đọc câu hỏi"*. Chặn ở đó là **phá luật**.

**Hệ quả thứ hai — "hiển thị câu hỏi mở cửa sổ chuông" thôi là quy tắc phổ quát.** Nó sinh ra từ nhu cầu của Khởi động lượt chung rồi bị áp cho mọi vòng. Sau quyết định này, mốc đó mở cửa sổ chuông ở **đúng một vòng**:

| Vòng | Cửa sổ chuông mở từ |
|---|---|
| **Khởi động lượt chung** | **Hiển thị câu hỏi** — sống suốt lúc MC đọc, thêm 3 giây sau start timer |
| **Câu hỏi phụ** | **Start timer** |
| **VCNV** (*"Mở chướng ngại vật"*) | Không gắn mốc nào — bấm được bất cứ lúc nào trong vòng |
| **Về đích** (cướp quyền) | Admin chấm Sai — cửa sổ 5 giây |

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-055 — Câu hỏi phụ KHÔNG cộng điểm trận

**Quyết định.** Ba câu, 15 giây mỗi câu. Người thắng chỉ **đổi thứ hạng**, không cộng điểm. Trả lời **sai** ⇒ **cả nhóm sang câu tiếp**, người sai **không** bị loại khỏi các câu sau. Hết 3 câu chưa phân định ⇒ **bốc thăm**.

**Vì sao không cộng điểm.** Luật gốc mô tả kết quả là *"thí sinh có số điểm cao nhất **bằng với** số điểm của thí sinh còn lại"* — tức phân định thứ hạng, không phải ghi điểm.

**Không ai bấm trong 15 giây**, hoặc **cả nhóm bị cấm ở một câu**: vẫn **TÍNH** vào tổng ba câu.

*Nguồn đề của vòng này*: xem `QĐ-081` — **không có kho Câu hỏi phụ riêng**.

*Nguồn*: `[LUẬT GỐC]`

### QĐ-081 — Câu hỏi phụ KHÔNG có kho riêng; rút từ ba kho nguồn

**Quyết định.** Năm vế:

1. **Không tồn tại kho Câu hỏi phụ.** Đề của vòng này rút từ **ba kho nguồn**: **Về đích · Khởi động · VCNV**, trong danh sách đã gán của trận, loại câu đã dùng như mọi vòng khác.
2. **Kho Tăng tốc KHÔNG phải nguồn.**
3. **Thứ tự ưu tiên rút: Về đích → Khởi động → VCNV.**
4. **Câu mượn bị vô hiệu hoá bốn thứ metadata:** `timeSeconds` **bỏ qua**, luôn dùng **15 giây** · `value` **bỏ qua**, vòng này không sinh điểm · câu `isPractical` **bị loại khỏi phép rút** · phân loại theo vòng của kho gốc **không mang theo ý nghĩa nào**.
5. **Admin chỉ định một số câu làm Câu hỏi phụ được — TẠI `LOBBY`.** Bốn ràng buộc: chỉ nhận câu **còn available** *(chưa hiển thị)* · làm được ở **bất kỳ `LOBBY` nào**, hạn chót là **mốc bấm Chốt trận** · **gỡ chỉ định được**, đối xứng · chỉ định là **ĐẶT CHỖ có hiệu lực TỪ THỜI ĐIỂM CHỈ ĐỊNH**: câu đó bị loại khỏi phép rút của **các vòng mở sau đó**. Chỉ định **ít hơn 3** câu ⇒ phần thiếu **bù theo thứ tự ưu tiên** ở vế 3. Không chỉ định gì ⇒ lui hẳn về vế 1.

**Vì sao bỏ kho riêng.** Một kho khai riêng cho một vòng **có thể không bao giờ chạy** là chi phí đặt sai chỗ: nó bắt admin chuẩn bị đề cho một nhánh điều kiện, và tạo ra một cửa chặn cứng thứ tư trên thực tế. Ba kho nguồn đã có sẵn câu đúng khuôn cần dùng.

**Vì sao ba kho đó, và vì sao KHÔNG Tăng tốc.** Câu hỏi phụ là **một người giành quyền bằng chuông**, cửa sổ **15 giây**, và ở mode sân khấu thì **trả lời bằng miệng**. Ba kho nguồn chứa câu trả lời được bằng một câu nói. Kho Tăng tốc thì không: câu ở đó là *nhìn nhanh · sắp xếp · suy luận · đoạn băng*, **cả sân cùng gõ máy**, tính điểm theo **thứ hạng tốc độ**. Câu *sắp xếp* đặt vào cửa sổ tranh chuông là hỏng — kéo thả không xong kịp, và ở mode sân khấu thì **không có gì để nói**.

**Vì sao thứ tự ưu tiên là Về đích trước.** Kho Về đích **luôn dư đúng 12 câu** sau khi vòng chạy xong: pre-flight đòi 24 *(12 mức 20 **và** 12 mức 30, vì bốn thí sinh có thể cùng chọn một mức)* nhưng vòng chỉ tiêu **12**. Số dư này là **cấu trúc, tất định, không phụ thuộc lựa chọn của ai** — nên nó là nguồn đúng cho một nhánh điều kiện. Kho VCNV thì ngược lại, **khan nhất**: mỗi trận cần **một bộ** gồm Chướng ngại vật, 4 hàng ngang và câu ô trung tâm, và **rút một hàng ngang ra làm câu hỏi phụ sẽ LÀM VỠ cả bộ** — bộ thiếu gợi ý không dùng cho vòng VCNV của trận sau được nữa. Không có thứ tự này thì một trận hoà âm thầm ăn mất bộ VCNV của trận kế.

**Vì sao chỉ định là ĐẶT CHỖ chứ không phải danh sách ưu tiên.** Nếu câu được chỉ định vẫn nằm trong phép rút của vòng gốc, nó có thể bị vòng gốc tiêu mất và hệ thống **âm thầm bỏ qua chỉ định của admin** — đúng thứ `QĐ-074` cấm.

**Vì sao chỉ định đặt ở `LOBBY` chứ không ở cấu hình trận.** Cấu hình trận **đóng băng tại cú bấm bắt đầu trận** (`QĐ-075`). Đặt tính năng ở đó buộc admin chọn câu tie-break **trước khi trận chạy** — trước khi biết có hoà không, và trước khi biết câu nào còn lại. Đặt ở `LOBBY` thì nó **đi nhờ ngoại lệ sẵn có của `QĐ-043`**, không tạo ngoại lệ mới cho quy tắc đóng băng.

**Vì sao chi phí là hàm của THỜI ĐIỂM, không phải của tính năng.** Đặt chỗ chỉ tốn khi còn vòng nào **mở sau đó** muốn rút vào cùng kho:

| Chỉ định ở | Vòng còn lại sau đó | Chi phí |
|---|---|---|
| `LOBBY` trước Về đích | Về đích | **+k** vào kho Về đích |
| **`LOBBY` cuối**, sau khi Về đích đã chạy | **không còn vòng nào** | **0** |

Ở `LOBBY` cuối, kho Về đích đang có **đúng 12 câu dư** mà không vòng nào sẽ đụng tới. Chỉ định 3 trong 12 ⇒ **không lấy mất của ai**. Đây cũng là thời điểm **tự nhiên nhất**: admin nhìn bảng điểm, thấy có hoà, rồi chọn ba câu hợp khuôn tranh chuông. ⇒ Chi phí `+k` **tránh được hoàn toàn**, không phải cái giá bắt buộc.

**Vì sao chỉ nhận câu còn available.** Không có ràng buộc này, admin chỉ định một câu **đã hiển thị** ⇒ vòng Câu hỏi phụ hỏi lại **một câu đã lộ**, phá quy tắc không lặp câu. Ranh giới đúng là **đã hiển thị**, cùng ranh giới `GR-031` C6 dùng để cấm gỡ câu đã tiêu khỏi danh sách gán.

**Vì sao thiếu thì bù chứ không chặn.** Chỉ định 1 câu rồi chặn cứng vì chưa đủ 3 là quá tay — hệ thống chỉ có **ba** chỗ chặn cứng (`QĐ-003`) và đây không thuộc ba chỗ đó. Bù theo thứ tự ưu tiên giữ đúng khuôn advisory.

**Hệ quả.**

- **Sàn kho đề của một trận là 69 câu**, không cộng thêm câu phụ: nhánh Câu hỏi phụ được phục vụ bởi 12 câu Về đích vốn đã bắt buộc phải có. Với N trận: dư Về đích tại mọi thời điểm là `24N − 12j ≥ 12`, nên **mọi trận đều có đủ đề cho tie-break**. Vế 5 **không** làm sàn này tăng, vì chỉ định ở `LOBBY` cuối có chi phí **0**.
- **Chặn cứng ở cửa vào vòng vẫn giữ** — nó vẫn là *"cửa vào vòng thiếu câu"*, nên `QĐ-003` giữ nguyên con số **ba**. Nhưng nó **gần như không còn chạm tới**: chỉ xảy ra khi admin chủ động gỡ hết câu dư ở `LOBBY`, hoặc chỉ định một danh sách rồi để nó cạn.
- **Ngoại lệ duy nhất của quy tắc "per-question override thắng preset"** (`TERM-045`) nằm ở vế 4: 15 giây của Câu hỏi phụ là **cố định, không cấu hình** (`GR-023`), nên nó thắng ngược lại `timeSeconds` của câu. Hai quy tắc này đá nhau ở đúng ca mượn kho, và vế 4 phân xử.
- **Câu mượn vẫn tiêu như mọi câu khác** — cờ đã-dùng bật tại mốc hiển thị, không lặp lại trong contest.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-056 — Khởi động: đọc nguồn cho bốn chỗ từng bị coi là thiếu

**Quyết định.**

| Mục | Quyết định |
|---|---|
| Cửa sổ chuông lượt chung | **Một khoảng liên tục** = (thời gian MC đọc) + 3 giây |
| Không trả lời ở lượt riêng | Xử **như trả lời sai**: 0 điểm, không trừ — cùng một thao tác của admin |
| Biên quỹ thời gian | Hết giờ còn câu, hoặc hết câu còn giờ ⇒ **lượt kết thúc** ở cả hai nhánh |
| Thứ tự lượt riêng | Luật **không quy định** ⇒ khuyến nghị theo contest settings |

*Nguồn*: `[LUẬT GỐC]`

### QĐ-057 — VCNV: sáu chỗ đọc nguồn đã giải quyết

**Quyết định.**

| Mục | Cách đọc nguồn |
|---|---|
| Điều kiện tới ô trung tâm | *"Từ hàng ngang được mở"* ≠ *"miếng ghép được mở"* — nguồn dùng **hai chủ ngữ khác nhau** ⇒ cả 4 hàng **luôn được hỏi hết** ⇒ ô trung tâm **luôn tới được** |
| Thang điểm CNV | *"Trong N từ hàng ngang"* đếm theo số hàng **ĐÃ HỎI**; bấm trước khi hàng 1 bắt đầu vẫn thuộc băng **60** |
| Mốc 20 điểm | Gắn với việc **gợi ý cuối đã được đưa ra**, **không** phụ thuộc ô trung tâm đúng hay sai |
| Luật quay vòng lượt chọn | *"Trong trường hợp này"* là **mệnh đề giới hạn phạm vi** ⇒ *"tối đa 1 lượt"* là luật chung, quay vòng là **ngoại lệ tường minh** khi đã có người bị loại. Không phải mâu thuẫn |
| Nhiều người bấm giải CNV | Thứ tự = thứ tự vào hàng đợi; người bị từ chối **không mất lượt** |
| Công bố Chướng ngại vật | Thao tác **thủ công** của admin, **tuỳ chọn** — vòng vẫn kết thúc được mà không công bố |

*Nguồn*: `[LUẬT GỐC]`

### QĐ-106 — VCNV có HAI giá trị thời gian cấp vòng, không phải một và không phải ba

**Quyết định.** Vòng Vượt chướng ngại vật mang **đúng hai** giá trị thời gian, cả hai là **cấu hình cấp vòng**:

1. **Thời gian suy nghĩ mỗi câu** — dùng chung cho **câu hàng ngang** và **câu ô trung tâm**. Preset `O26_DEFAULT@1` đặt **15 giây**.
2. **Cửa sổ giải Chướng ngại vật sau gợi ý cuối** — một giá trị **riêng**, đổi độc lập. Preset đặt **15 giây**.

Câu VCNV **không** khai thời lượng theo từng câu: người soạn đề không nhập `timeSeconds` cho hàng ngang hay ô trung tâm, và nếu dữ liệu có mang giá trị đó thì engine **bỏ qua**.

**Vì sao hai, không phải một.** Nguồn nói **hai** con số 15 giây ở **hai câu khác nhau** và cho **hai đại lượng khác nhau**: *"Thời gian suy nghĩ cho mỗi từ hàng ngang là 15 giây"* và *"Các thí sinh sẽ có 15 giây suy nghĩ để **đưa ra Chướng ngại vật**"*. Chúng chỉ **trùng giá trị**. Gộp vào một knob thì đổi giờ hàng ngang sẽ kéo cửa sổ giải Chướng ngại vật đổi theo — một hành vi **không nguồn nào cho**.

**Vì sao không phải ba.** Nguồn **không nói** thời lượng suy nghĩ của câu ô trung tâm. Đẻ một knob thứ ba cho nó là bịa một trục cấu hình mà không ai cần; cho nó **dùng chung** knob với hàng ngang là lựa chọn ít giả định nhất, vì cả hai đều là *"một câu hỏi, thí sinh gõ máy, trong vòng VCNV"*.

**Vì sao không khai theo từng câu.** Đây là **ngoại lệ có chủ đích** của `QĐ` về thời lượng là metadata từng câu. Bốn hàng ngang chạy trong **cùng một lượt trình diễn** và thuộc **cùng một bộ** (`QĐ-082`); để mỗi câu một đồng hồ thì bốn hàng ngang của một bộ có thể có bốn thời lượng khác nhau mà không lý do sân khấu nào biện minh. Về đích thì ngược lại — ở đó thời lượng gắn với **mức điểm của câu**, nên metadata từng câu là đúng.

**Hệ quả.** `PRD-REQ-008` phải mang một Note ghi rõ VCNV là ngoại lệ. `PRD-REQ-020` không bị đụng: cả hai giá trị đều **là cấu hình**, chỉ là cấu hình cấp vòng thay vì cấp câu.

*Nguồn*: `[CHỦ DỰ ÁN]` · luật gốc §Vượt chướng ngại vật *(hai mệnh đề 15 giây)* · nền: `QĐ-082`, `GR-008`, `GR-011`

### QĐ-058 — Về đích: bốn chỗ đọc nguồn đã giải quyết

**Quyết định.**

| Mục | Quyết định |
|---|---|
| Ngôi sao hy vọng **sai** + có người cướp **đúng** | **Trừ MỘT lần.** Hình phạt NSHV **thay thế** phần nợ của transfer, không cộng dồn. Câu 30đ ⇒ **A −30 · B +30**, không phải −60 |
| Cửa sổ đặt NSHV | **Đóng tại mốc admin bấm hiển thị câu hỏi** |
| Mốc *"hoàn thành phần thi"* | **Sau khi** cửa sổ cướp của câu cuối đóng **và** đã chấm xong |
| Kết thúc câu sớm | **KHÔNG** — chạy hết giờ |
| Giá trị câu **lẻ** | Không phát sinh dưới luật 2026 (20/30 → 10/15). Nếu admin cấu hình mức lẻ: `phạt = value / 2` bằng **phép chia số nguyên**, làm tròn xuống theo **độ lớn** hình phạt |

**Hai con số hay bị lẫn.** **5 giây** là độ dài **cửa sổ bấm chuông** cướp quyền; **20/40 giây** là **thời gian thực hành của người cướp**, chỉ bắt đầu đếm **sau khi** đã có người giành được quyền.

*Nguồn*: `[LUẬT GỐC]`

### QĐ-059 — Tăng tốc: xếp hạng tính trên TẬP NGƯỜI ĐÚNG

**Quyết định.** Bốn câu, thời gian 20/20/30/30 giây, **luôn gõ máy**. Điểm theo **thứ hạng tốc độ trong số người được admin chấm ĐÚNG**: 40/30/20/10 — người sai **không giữ chỗ** trong thang. Đồng thời gian tới **millisecond** ⇒ **cùng mức điểm**, bậc kế **nhảy qua** số người hoà.

**Nhận mọi lần trả lời tới khi hết giờ, tính bản CUỐI CÙNG.** Không khoá ô nhập, không khoá nút gửi. Xếp hạng theo server-received timestamp của bản cuối. **Bản nội dung y hệt bản trước KHÔNG cập nhật mốc** — cập nhật mốc cho một bản không đổi nội dung cho phép thí sinh **tự làm xấu** thứ hạng của mình bằng thao tác vô nghĩa, mà ở vòng xếp hạng thì mốc **là** kết quả.

*Nguồn*: `[LUẬT GỐC]` + `[CHỦ DỰ ÁN]`

### QĐ-174 — Tăng tốc: chấm Đúng được ghế KHÔNG CÓ BÀI; admin ĐỔI ĐƯỢC thứ tự xếp hạng, kèm lý do bắt buộc

**Quyết định.** Ba vế:

1. **Admin chấm Đúng được một ghế không có bài gửi.** Ghế đó **không có mốc thời gian**, nên đứng **cuối thang** trong tập người được chấm Đúng.
2. **Admin đổi được thứ tự xếp hạng của câu**, kèm **lý do bắt buộc**. **Hạng tay thay cho mốc thời gian**; các ghế admin đặt **cùng hạng** nhận **cùng mức điểm**.
3. **Lý do đi vào event điểm của câu** — chính event một-câu-một-bảng của `QĐ-013`.

**Vì sao.** Máy độc quyền **sự kiện**, người độc quyền **phán quyết** (`QĐ-001`). Mốc thời gian là sự kiện máy đo được; còn một ghế có đúng hay không — kể cả khi máy không có bài của ghế đó — và thứ tự cuối cùng của thang là phán quyết của admin. Lý do bắt buộc vì hạng tay thay một sự kiện đo được bằng một phán quyết, và biên bản phải trả lời được vì sao — cùng khuôn điều chỉnh điểm thủ công (`QĐ-014`).

**Hệ quả** `[SUY RA]`.

- Đổi thứ tự là một phần của phán quyết **trước cú bấm chốt câu**: event điểm của Tăng tốc chỉ sinh tại cú bấm đó (`QĐ-152`). Sau chốt câu, `QĐ-014` vẫn đứng — sửa sai đi qua điều chỉnh điểm thủ công.
- Ở câu admin không đổi thứ tự, `QĐ-059` áp nguyên văn.

**Hai vế bổ sung.**

- **Nhiều ghế Đúng cùng không có mốc ⇒ chung MỘT bậc ở cuối thang**, sau mọi ghế được chấm Đúng có mốc; cùng bậc ⇒ cùng mức điểm, đúng khuôn vế 2. Admin vẫn đổi được thứ tự của họ theo vế 2, kèm lý do. Căn cứ `[SUY RA]`: không có mốc thì máy không có sự kiện nào để phân thứ tự giữa họ (`QĐ-001`), và vế 2 đã cho *"cùng hạng ⇒ cùng mức điểm"*.
- **Vế 1 chỉ áp cho ghế CÒN HOẠT ĐỘNG** không có bài. Ghế **bị vô hiệu hoá giữa câu** vẫn theo `QĐ-047` và `GR-036` C7: xử y như ghế không trả lời, mặc định **Sai**, đường bù duy nhất là điều chỉnh điểm thủ công. Căn cứ `[SUY RA]`: `QĐ-047` cố ý không có luật riêng cho ghế bị vô hiệu hoá.

*Nguồn*: `[CHỦ DỰ ÁN]` *(09/12/2026: "admin chấm Đúng được; ghế không có mốc đứng cuối thang. Admin đổi được thứ tự xếp hạng kèm lý do bắt buộc; hạng tay thay mốc, cùng hạng ⇒ cùng mức điểm; lý do đi vào event điểm của câu")* · vế *trước chốt câu*: `[SUY RA]` từ `QĐ-013`, `QĐ-152` · hai vế bổ sung: `[CHỦ DỰ ÁN]` *(chốt theo uỷ quyền 09/12/2026)* · nền: `QĐ-001`, `QĐ-014`, `QĐ-047`, `QĐ-059` · `GR-036` C7

### QĐ-060 — Nút thao tác một chiều tự tắt sau khi bấm

**Quyết định.** Mọi nút thực hiện một thao tác một chiều **tự tắt** ngay sau lần bấm đầu. Server vẫn phải bỏ qua lệnh trùng — client không được tin.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-061 — Phán quyết nhị phân khi "Sai" trừ 0 điểm; có phạt thì thêm "Huỷ kết quả"

**Quyết định.** Ở vòng mà *Sai* trừ 0 điểm (Khởi động lượt riêng), hai nút Đúng/Sai là đủ. Ở vòng mà *Sai* có **hình phạt** (Khởi động lượt chung, Về đích), cần nút thứ ba — **Huỷ kết quả** — cho tình huống câu không có kết quả mà không ai đáng bị phạt.

**Hệ quả.** *Huỷ kết quả* là một **hạng phán quyết có sẵn**, nên các đường khép câu bất thường (`QĐ-034`) dùng lại nó thay vì phát minh nhánh mới.

*Nguồn*: `[CHỦ DỰ ÁN]`

---

### QĐ-158 — Băng điểm Chướng ngại vật cho 5-8 hàng ngang: PRESET mặc định suy từ luật gốc

**Quyết định.** Băng điểm Chướng ngại vật vẫn là **mảng cấu hình** dài bằng `rowCount` như `GR-009` C11 khai. Cái được chốt ở đây là **giá trị mặc định của preset** khi `rowCount` được mở khoá ở phiên bản sau, suy từ luật gốc:

> **`băng(k) = max(30, 70 − 10k)`** — với `k` là **số hàng ngang không còn ở trạng thái chờ**. Sau khi **gợi ý cuối đã đưa ra**: **20**, là **sàn tuyệt đối**.

| `rowCount` | Băng theo `k` = 1, 2, 3, … | Sau gợi ý cuối |
|---|---|---|
| **4** *(luật gốc)* | 60 · 50 · 40 · 30 | 20 |
| 5 | 60 · 50 · 40 · 30 · 30 | 20 |
| 6 | 60 · 50 · 40 · 30 · 30 · 30 | 20 |
| 7 | 60 · 50 · 40 · 30 · 30 · 30 · 30 | 20 |
| 8 | 60 · 50 · 40 · 30 · 30 · 30 · 30 · 30 | 20 |

**Vì sao công thức này.** Nó **tái tạo đúng** thang gốc ở `rowCount = 4` — 60/50/40/30 — nên nó không phải một thang thứ hai cạnh tranh với luật, mà là **cùng một thang được viết dưới dạng tổng quát**. Ba giá trị của nguồn được giữ nguyên: đỉnh **60** khi trả lời sớm nhất · đáy **30** khi mọi hàng ngang đã qua · **20** sau gợi ý cuối.

**Vì sao có sàn 30 thay vì tiếp tục trừ 10.** Ba lý do, cả ba đứng trên **chính con số của nguồn**, không cần viện tới một quy tắc sàn nào:

- `rowCount = 5` chạm **20** — **va** vào giá trị của *sau gợi ý cuối*. Hai tình huống khác hẳn nhau *(giải được khi còn 5 hàng chưa qua, và giải được sau khi đã có gợi ý cuối)* sẽ cho **cùng** số điểm, xoá mất bậc mà thang sinh ra để tạo.
- `rowCount = 7` chạm **0** — một câu trả lời **đúng** không được điểm nào.
- `rowCount = 8` xuống **âm** — một câu trả lời **đúng** bị trừ điểm, ngược toàn bộ cấu trúc của nguồn.

Nên phép ngoại suy tuyến tính thẳng là **sai**, không chỉ là khó chịu.

> **Quan hệ với sàn 20.** Ba lý do trên đứng độc lập, **không** cần viện tới một quy tắc sàn. `QĐ-163` chốt riêng rằng **20 là sàn** — và đó là quyết định của dự án, **không** phải phát biểu của luật gốc. Hai mục củng cố nhau: công thức ở đây luôn cho giá trị **≥ 30 > 20**, nên nó thoả sàn của `QĐ-163` ở mọi `rowCount`.

**Vẫn KHÔNG hard-code.** Đây là **mặc định của preset**, không phải một hằng số trong engine. `GR-009` C11 giữ nguyên: mảng băng là **cấu hình bắt buộc** dài bằng `rowCount`, và người dựng contest đổi được từng phần tử.

**Hệ quả.** `rowCount` vẫn **khoá cứng ở 4 trong v1** (`QĐ-068`) — quyết định này chỉ có hiệu lực khi khoá được mở.

*Nguồn*: `[SUY RA]` từ `source/fandom-olympia-26-luat-choi.md` §Vượt chướng ngại vật *(thang 60/50/40/30 và giá trị 20 sau gợi ý cuối — nguồn **không** phát biểu một quy tắc sàn)* · nền: `QĐ-068` · `GR-009` C11


### QĐ-163 — **20 là SÀN** của băng điểm Chướng ngại vật — quyết định của dự án, không phải của luật gốc

**Quyết định.** Băng điểm Chướng ngại vật **không bao giờ xuống dưới 20**. Giá trị **20** — trao cho người giải đúng Chướng ngại vật **sau khi gợi ý cuối đã đưa ra** — là **sàn tuyệt đối** của thang, ở mọi cấu hình `rowCount`.

**Xuất xứ — đọc kỹ chỗ này.** Luật gốc **KHÔNG** phát biểu một quy tắc sàn. Nguồn chỉ viết:

> *"Trả lời đúng Chướng ngại vật sau gợi ý cuối cùng ở ô trung tâm **chỉ được 20 điểm**."*

Đó là **một giá trị cho một tình huống**. Chữ *"chỉ"* cho biết 20 là mức thấp nhất của thang **khi có 4 hàng ngang**, nhưng nguồn chưa bao giờ xét cấu hình khác 4 nên nó không có cơ hội phát biểu điều gì về một sàn. Mệnh đề *sàn* là **lựa chọn của dự án**, ghi ở đây để nó thôi mặc áo trích dẫn nguồn.

**Vì sao chọn giữ nó thành luật thật.** Ở `rowCount = 4` mệnh đề này **không phân biệt được** với việc liệt kê thang, nên nó vô hại và cũng vô dụng. Nó chỉ gánh tải khi `rowCount` được mở khoá — và đúng ở đó nó ngăn ba kết cục vô lý mà một phép ngoại suy tuyến tính sinh ra: điểm **va** vào giá trị của *sau gợi ý cuối*, điểm **bằng 0** cho một câu trả lời đúng, và điểm **âm** cho một câu trả lời đúng. Có một sàn tường minh thì ba ca đó bị chặn bằng **một** mệnh đề, thay vì phải liệt kê từng ca hỏng.

**Phạm vi.** Sàn này áp cho **băng điểm Chướng ngại vật** và chỉ nó. Nó **không** phải một sàn điểm chung: điểm của thí sinh vẫn **được phép âm, không có sàn** (`QĐ-012`), và mọi vòng khác không có sàn nào.

**Hệ quả.** `GR-009` giữ mệnh đề *"20 là sàn"* và nay trỏ về mục này thay vì về đoạn luật gốc · `QĐ-158` được củng cố: công thức `băng(k) = max(30, 70 − 10k)` luôn cho giá trị **≥ 30 > 20**, nên nó thoả sàn ở mọi `rowCount`.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `source/fandom-olympia-26-luat-choi.md` §VCNV *(giá trị **20**, không phải quy tắc sàn)* · `GR-009`, `QĐ-158`


# L. Mô hình dữ liệu và quyền

### QĐ-095 — Trong lúc trận chưa đóng sổ, quyền chỉ NỞ RA, không bao giờ CO LẠI

**Quyết định.** Mọi thao tác quản trị làm **giảm** quyền hiệu dụng của một tài khoản đều **không thực hiện được** khi tài khoản đó còn dính tới một trận **chưa đóng sổ**. Bốn vế:

1. **Phát biểu theo HIỆU ỨNG, không theo tên thao tác.** Chặn cả ba đường cùng lúc: gỡ permission khỏi **túi của một vai** · thu hồi **phép gán vai** khỏi tài khoản · **vô hiệu hoá tài khoản**. Chặn một đường mà hở hai đường kia thì luật vô nghĩa.
2. **Cấp THÊM quyền vẫn làm được, và có hiệu lực NGAY.** Luật này **một chiều có chủ đích**: nới quyền không bao giờ khoá chết được gì, và nó có ích thật — admin cần gấp quyền bỏ vòng lúc đang phát sóng.
3. **Mốc là "trận chưa đóng sổ"**, không phải "có câu đang mở". `STATE-001` LOBBY **vẫn tính**. `STATE-008` `FINISHED` mở khoá.
4. **Phạm vi của phép gán quyết định trận nào chặn** (`QĐ-094`): phép gán ở một contest ⇒ chỉ trận của contest đó chặn; phép gán ở **`HỆ THỐNG`** ⇒ **bất kỳ** trận nào đang chạy cũng chặn.

**Hạng phản hồi: INVALID STATE**, không phải chặn cứng. Nút không bật; tín hiệu lọt tới thì server từ chối; **không ép được**. Cùng khuôn `GR-029` C6 *(chỉnh điểm khi trận đã `FINISHED`)*. `INV-014` — *"chỉ ba chỗ chặn cứng"* — **giữ nguyên**, vì đây là *nhánh không tồn tại ở trạng thái hiện tại*, không phải một ngưỡng của luật chơi.

**Vì sao chặn thay vì cho thu hồi rồi xử lý hệ quả.** Thu hồi quyền của phiên **đang giữ quyền điều khiển** giữa một câu đang mở làm **khoá chết trận**: phiên đó mất `PERM-041` nên không chấm được, mà `GR-026` và `INV-010` khai *"phán quyết là điều kiện chuyển câu"* và *"không tồn tại trạng thái vòng đã đóng mà còn câu chưa chấm"*. Mọi lối thoát đều đóng cùng lúc — admin khác **xem-không-bấm** (`QĐ-008`); `EVENT-050` giành quyền đòi holder **mất kết nối** mà holder vẫn online (`QĐ-093`); `EVENT-049` chuyển quyền, `PERM-035` kết thúc khẩn cấp và `PERM-037` huỷ trận đều nằm trong đúng vai vừa bị thu hồi; và đồng hồ **không bao giờ đóng băng** (`QĐ-030`, `INV-016`). Lối thoát duy nhất còn lại là **admin tự rút dây mạng** để mở `EVENT-050` — một hệ thống mà thao tác cứu hộ chính thức là tự phá hoại thì đã sai ở chỗ khác.

**Vì sao không chọn "hiệu lực từ lần đăng nhập kế".** Phương án đó không khoá chết trận, nhưng nó để người vừa bị tước quyền **bấm tiếp tới hết ca** — hở đúng ca cần nhất, là sa thải hoặc phát hiện gian lận giữa buổi.

**Vì sao không chọn "có hiệu lực ngay và tự nhả quyền điều khiển".** Nó không tự đứng được: quyền điều khiển thành **trống**, mà `EVENT-050` chỉ mở khi holder *mất kết nối*, không phải khi *trống* ⇒ phải mở thêm một đường giành quyền thứ ba. Một quyết định đẻ ra một quyết định.

**Ngoài phạm vi trận đang chạy, thu hồi có hiệu lực NGAY** — suy từ `NFR-18` zero-trust *(server kiểm quyền cho mọi yêu cầu)*. Trước `QĐ-095` không suy được vế này vì nó kéo theo rủi ro khoá chết; nay rủi ro đó **không còn tồn tại về mặt cấu trúc**, nên suy luận đứng vững.

**Lối thoát khi thật sự cần gỡ người giữa buổi**: **đóng sổ trận trước** — chốt trận (`EVENT-007`), hoặc huỷ trận với nhãn `bỏ dở` (`EVENT-008`, `QĐ-038`) — rồi thu hồi. Đường này luôn có, và nó để lại biên bản.

**Rủi ro đã chấp nhận** *(chủ dự án chấp nhận tường minh)*:

- **Admin cố tình giữ quyền và vẫn online thì không gỡ được giữa trận.** Không thu hồi được, cũng không giành quyền được. Van thoát sau đó là nhật ký đầy đủ cộng `GR-029` chỉnh điểm tay và `GR-030` bỏ / chạy lại vòng — sửa **hệ quả**, không chặn được **hành vi** tại chỗ.
- **Sửa vai ở phạm vi `HỆ THỐNG` có thể gần như luôn bị chặn** trên một bản cài bận: `NFR-11` định cỡ tới **6 trận song song**, chỉ cần một trận chưa đóng sổ là khoá. Người quản trị phải chờ, hoặc thu hẹp phép gán về phạm vi contest.
- **Tài khoản bị lộ mật khẩu giữa trận không vô hiệu hoá được ngay** — phải đóng sổ trận trước.

**Hệ quả.**

- `PRD-REQ-112`; mục §8 *"Vòng đời của một phép cấp"* ở `permissions.md`.
- Một dòng trong bảng **Invalid transitions** của `game-state-machine.md`.
- Đóng câu hỏi mở *"thu hồi permission giữa trận có hiệu lực ngay hay từ lần đăng nhập kế"* — **cả hai vế đều không còn đối tượng** trong lúc trận chạy.

*Nguồn*: `[CHỦ DỰ ÁN]` · vế *"ngoài trận thì hiệu lực ngay"*: `[SUY RA]` từ `NFR-18`

### QĐ-101 — `QĐ-095` chỉ áp cho tài khoản mà TRẬN CẦN QUYỀN để chạy tiếp

**Quyết định.** Tập tài khoản được `QĐ-095` bảo vệ gồm **đúng** những tài khoản mà thiếu quyền của họ thì trận **không chạy tiếp được**: phiên **đang giữ** quyền điều khiển · phiên admin **có thể nhận** quyền điều khiển · **MC** *(người duyệt cú giành)*. Ngoài tập đó, thu hồi phép gán hoặc vô hiệu hoá tài khoản **vẫn thực hiện được** giữa lúc trận chưa đóng sổ — cụ thể là **tài khoản thí sinh**.

**Vì sao không áp cho thí sinh.** `QĐ-095` tồn tại vì đúng một lý do: thu hồi quyền của người đang bấm làm **khoá chết trận** — không ai chấm được câu đang mở và mọi lối thoát đóng cùng lúc. Với một ghế thí sinh, **không đường nào của luật chơi bị khoá**: ghế không nộp gì thì xử **y như ghế không trả lời** (`QĐ-047`), trận chạy tiếp bình thường. Mở rộng luật ra mọi vai *"cho nhất quán"* là thêm nhánh phải kiểm thử và lấy đi một van vận hành, đổi lấy một mối đe doạ không có thật.

**Van thoát để cắt một ghế giữa trận vẫn là VÔ HIỆU HOÁ GHẾ** (`QĐ-047`) — đảo ngược được, dùng được cả giữa một câu đang mở. Vô hiệu hoá **tài khoản** là thao tác của tầng khác và không phải công cụ cho tình huống này.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-094 — Phân quyền theo VAI, nhưng server chỉ kiểm PERMISSION

**Quyết định.** Mô hình RBAC ba tầng: **permission → vai → phép gán có phạm vi**.

1. **Permission là nguyên tử**, và là **thứ duy nhất server kiểm**. Catalog ở `docs/permissions.md` (`PERM-001`→`PERM-061`).
2. **Vai là một túi có tên chứa permission** — không hơn. Bốn vai seed: *Quản trị · Người ra đề · MC · Thí sinh*. Đơn vị **tự định nghĩa thêm vai** (`QĐ-086` vế 7).
3. **Phép gán mang phạm vi**: `(tài khoản, vai, phạm vi)`, phạm vi ∈ {`HỆ THỐNG`, một contest}. *Vai hệ thống* và *vai vận hành* của `QĐ-065` **không phải hai loại vai** — chúng là **hai phạm vi gán** của cùng một cơ chế.
4. **Permission tới người dùng CHỈ qua vai.** Không có đường cấp thẳng cho một tài khoản.
5. **Mọi phép gán của một tài khoản MUST mang CÙNG MỘT vai** (`QĐ-065`). Ràng buộc đặt lên **cột *vai***, không lên số phép gán: một tài khoản gán được ở **nhiều phạm vi**, nhưng luôn với **đúng một** vai.

**Vì sao đây KHÔNG phủ định `QĐ-078` mà là cách thi hành nó.** `QĐ-078` cấm *"suy ra từ **là admin**"* — tức cấm hỏi **vai** ở cửa kiểm quyền. Nó không cấm một vai **cấp** permission. Ranh giới nằm ở **cái server hỏi**: hỏi *"có permission X trong phạm vi Y không"* thì đúng; hỏi *"có phải admin không"* thì sai, **bất kể** permission được cấp thế nào. Đây là phát biểu **thi hành được** của `QĐ-078`, vốn trước đó chỉ nói *cái gì không được làm* mà chưa nói *cấu trúc nào làm được điều đó*.

**Vì sao phạm vi phải nằm trên PHÉP GÁN, không nằm trên vai.** `QĐ-065` xếp admin là *vai hệ thống*, còn `QĐ-008` lại nói *"một contest được gán **nhiều tài khoản** quyền admin"*. Hai câu chỉ cùng đúng được nếu **cùng một vai gán được ở hai phạm vi**. Đặt phạm vi lên vai thì phải đẻ ra hai vai admin khác nhau — đúng cái *"đếm sai số role"* mà `QĐ-065` cảnh báo. `PRD-REQ-006` *(MC ở contest A không có quyền MC ở contest B)* rơi ra như **hệ quả**, không phải một luật phải viết riêng.

**Bốn cổng ĐỨNG NGOÀI RBAC.** Có permission là điều kiện **cần**, không phải **đủ**. Gộp bất kỳ cổng nào dưới đây vào RBAC là sai mô hình:

| Cổng | Vì sao không phải permission |
|---|---|
| **Phiên giữ quyền điều khiển** (`QĐ-008`) | Gắn với **phiên**, không với tài khoản. Hai phiên admin quyền y hệt nhau, chỉ **một** bấm được |
| **Ràng buộc loại trừ** (`QĐ-065`) | Chặn một **tổ hợp vai**; nó không cấp và không thu permission nào |
| **Chủ contest** (`TERM-059`) | Thuộc tính **cố định** của contest, chỉ dùng để ưu tiên khi giành quyền. `QĐ-093` khai thẳng: không phải vai, không phải permission |
| **Trạng thái game** (`INV-014`) | Chuông khoá · chưa tới lượt · ghế bị vô hiệu hoá · `FINISHED` niêm phong. Đủ quyền vẫn không đi được |

**Vai seed Quản trị giữ ĐỦ bảy thao tác phá huỷ.** `QĐ-087` khai *"tài khoản admin là toàn quyền trên trận"*. Ca dùng của `QĐ-078` — *"chạy trận mà không xoá được vòng"* — dựng bằng một **vai tuỳ biến** bỏ bảy mục đó, **không** bằng cách bóp vai seed. `QĐ-078` đòi việc ấy **làm được**; nó không đòi mặc định phải hẹp.

**MC giữ đúng MỘT permission ghi** — `PERM-054` duyệt cú giành quyền (`QĐ-093`). Permission đó MUST NOT nằm chung túi với bất kỳ permission ghi nào khác của trận; đặc biệt MC **không** giữ `PERM-042` duyệt tín hiệu của thí sinh.

**Khán giả và máy dựng stream không có mục nào trong catalog** — hai kênh không có đường ghi (`QĐ-088`), nên read-only là tính chất **cấu trúc**, không phải một túi rỗng phải kiểm. Không tạo vai *"viewer"*: một vai rỗng gợi ý rằng có thứ để cấp thêm.

**Hệ quả.**

- Tài liệu mới `docs/permissions.md`, mã `PERM-*`.
- **Bốn điều cấm** thi hành được, ghi ở `permissions.md` §5 — dẫn đầu là *cấm kiểm vai thay cho kiểm permission*.
- Vai tuỳ biến **phải xuất kèm định nghĩa** trong gói contest (`QĐ-086` vế 7), nếu không bên nhận dựng lại được tài khoản mà không dựng lại được quyền.

*Nguồn*: `[CHỦ DỰ ÁN]` · vế phạm vi-trên-phép-gán: `[SUY RA]` từ `QĐ-008` + `QĐ-065`

### QĐ-062 — `revealAnswerAfterJudge` là cờ CẤP TRẬN

**Quyết định.** Cờ này thuộc **match**, không thuộc contest. Admin đổi được cho từng trận. **Mặc định BẬT cho cả `official` lẫn `practice`** (`QĐ-080`).

**Vì sao.** Ba chỗ đã chốt đều chỉ cùng một hướng, và một trong ba khiến phương án per-contest **không thể đúng**: `QĐ-040` cho một **contest thật chứa cả trận official lẫn trận practice**. Nếu cờ đặt ở cấp contest thì trận practice trong contest thật **không bật được** — mất đúng công dụng của nó. Thêm nữa `QĐ-051` khai mặc định **theo `matchPurpose`** (vốn per-match), và `QĐ-032` liệt cờ này vào gói **đóng băng vào TRẬN**.

*Nguồn*: `[SUY RA]` từ `QĐ-032`, `QĐ-040`, `QĐ-051` · vế mặc định: `QĐ-080`

### QĐ-063 — `Question.visibility` là giá trị DẪN XUẤT, không phải cột set tay

**Quyết định.** `visibility` = `PUBLIC` **khi và chỉ khi** câu đang thuộc ≥1 bộ đề public. **Read-only**, không ai đặt được trực tiếp. Setter làm một câu thành public bằng cách **đưa nó vào một bộ đề public**, không bằng cách bật một cờ.

**Vì sao.** Nếu `visibility` set tay được thì một người **gỡ được nhãn public khỏi câu đã lộ** — vô hiệu hoá chính hàng rào chống rò đề mà `everPublic` tồn tại để dựng, bằng một thao tác trông hoàn toàn hợp lệ. Zero-trust cấm để con người tắt một dấu vết bảo mật.

**Hai cờ, hai vai, đừng gộp:**

| Cờ | Loại | Dùng để |
|---|---|---|
| `visibility` | **Trạng thái hiện tại**, dẫn xuất | Hiển thị và lọc trong kho đề |
| `everPublic` | **Dấu vết lịch sử**, một chiều | Pre-flight **hard-block** trận official |

Pre-flight chặn theo **`everPublic`**, không theo `visibility` — vì thứ nguy hiểm là *"đã từng lộ"*, không phải *"đang lộ"*.

*Nguồn*: `[SUY RA]` từ `QĐ-040` + zero-trust

### QĐ-064 — Duyệt đề `DRAFT` → `ACTIVE` là việc của ADMIN

**Quyết định.** Vai **admin** duyệt; hàng chờ duyệt nằm trên dashboard admin. **Không có vai reviewer riêng.**

**Vì sao.** `AGENTS.md` §UX đã khai thẳng hàng chờ này thuộc dashboard admin, và danh sách vai của hệ thống không có vai nào khác đảm nhiệm được.

**Phân biệt với `QĐ-008`.** `QĐ-008` nói *"mỗi contest một admin"* — đó là **admin của một trận đang chạy**. Duyệt đề diễn ra ở **kho đề**, vốn nằm **ngoài** phạm vi một contest, nên ràng buộc một-người không áp ở đây.

*Nguồn*: `AGENTS.md` §UX

### QĐ-065 — `User` là TÀI KHOẢN, và mỗi tài khoản mang ĐÚNG MỘT vai

**Quyết định.** `User` = tài khoản xác thực. **Mỗi tài khoản mang đúng một vai** — *Quản trị*, *Người ra đề*, *MC*, hoặc *Thí sinh*. Không tài khoản nào giữ hai vai.

**Một vai, nhiều phạm vi.** Ràng buộc đặt lên **thành phần *vai*** của phép gán (`QĐ-094`), không lên số phép gán: mọi phép gán của một tài khoản MUST mang **cùng một vai**, nhưng tài khoản vẫn được gán ở **nhiều phạm vi**. Một MC dẫn được nhiều contest; một Quản trị điều khiển được nhiều trận.

**Ràng buộc loại trừ nay là CẤU TRÚC, không phải luật phải cưỡng chế.** Tài khoản mang vai *Thí sinh* **không thể** mang vai *Quản trị*, *MC* hay *Người ra đề* — không có phép gán nào dựng được tổ hợp đó. Không còn cửa nào phải kiểm, ở bất kỳ chiều nào.

**Vì sao.** `QĐ-051` cho **admin và MC thấy đáp án**. Một thí sinh giữ thêm một trong hai vai đó là **gian lận có cấu trúc**. Mô hình đa vai phải dựng một hàng rào và nhớ kiểm nó ở mọi cửa gán — mà hàng rào phải cưỡng chế thì hỏng được. Một-tài-khoản-một-vai làm tổ hợp ấy **không dựng nổi**, cùng khuôn `QĐ-088` biến read-only từ *thứ phải kiểm* thành *thứ không thể vi phạm*.

**Cái mất, ghi thẳng.** Hai ca kiêm nhiệm thật ở quy mô một trường **không còn làm được bằng một tài khoản**: *Quản trị kiêm Người ra đề* — người soạn đề tự duyệt đề của mình; và *MC kiêm Quản trị* — một người vừa nói vừa bấm ở buổi thi nhỏ. Người đó nay cần **hai tài khoản** và phải đăng xuất đăng nhập giữa hai việc.

**Hệ thống ràng buộc TÀI KHOẢN, không ràng buộc CON NGƯỜI.** Một người dựng hai tài khoản thì hệ thống không có cách nào biết. Đây là giới hạn **có sẵn** trong mọi phiên bản của quyết định này, không phải hệ quả của thay đổi — và bảo mật thực ra **tốt lên**: ca lười, một tài khoản hai vai, nay không dựng nổi.

**Vai hệ thống ≠ vai vận hành là chuyện PHẠM VI, không phải chuyện số vai.** *MC*, *trainer*, *host* gán theo **contest**; quyền trên kho đề gán ở phạm vi **hệ thống**. Cả hai đều là phép gán của cùng một cơ chế (`QĐ-094`), khác nhau ở cột phạm vi — không phải hai loại vai, và không mở đường cho một tài khoản mang hai vai.

*Nguồn*: `[CHỦ DỰ ÁN]` · vế lý do: `[SUY RA]` từ `QĐ-051` + `AGENTS.md` §Kênh và mô hình truy cập

### QĐ-162 — MỘT kiểu nhập đáp án duy nhất; format yêu cầu nằm trong ĐỀ

**Quyết định.** `Question` **không** có trường kiểu nhập (`answerInputKind`) và **không** có danh sách phương án (`options[]`). Mọi câu hỏi có ô nhập đều dùng **một** ô nhập chữ duy nhất; **câu hỏi lựa chọn** và **câu hỏi sắp xếp** của luật gốc được soạn như câu hỏi thường, và **phần đề tự nêu format** mà thí sinh phải theo — ví dụ *"chọn A, B, C hay D"* hoặc *"viết thứ tự, cách nhau bởi dấu phẩy"*.

**Đáp án và bài làm luôn là CHUỖI** — câu lựa chọn lưu `"B"`, câu sắp xếp lưu `"B, D, A, C"` — và đi qua đúng một đường so khớp của `GR-027`. Cơ chế **tô khác biệt ký tự** chạy nguyên, không đẻ ra nhánh chấm mới: câu sắp xếp `BDCA` so với đáp án `BDAC` cho ra highlight đúng hai vị trí bị hoán.

**Vì sao không có widget riêng cho lựa chọn và sắp xếp.** Một widget riêng **chỉ** đổi cách nhập, nên nó không mua được gì mà luật đòi. Máy **không chấm** (`QĐ-010`), nên một thứ tự kéo thả và một chuỗi gõ tay đi vào cùng một chỗ: mắt admin. Đổi lại, widget riêng bắt hệ thống mang thêm một trường mảng, một trục render riêng trên máy thí sinh, một nhánh xuất/nhập, và một câu hỏi *"`options[]` dài bao nhiêu"* không nguồn nào trả lời được.

**Loại câu của luật gốc là phân loại cho người soạn đề, không phải nhánh của engine.** Luật gốc liệt kê 3 loại ở Khởi động và 4 loại ở Tăng tốc, nhưng *nhìn nhanh · suy luận · đoạn băng · hình ảnh · đoạn nhạc* khác nhau ở **nội dung và media**, không ở **cơ chế trả lời** — tất cả đều gõ một chuỗi. Chúng thuộc về trường mô tả, không cần trường điều khiển.

**Vì sao format nằm trong ĐỀ là chỗ đúng của nó.** Người ra đề là người biết câu hỏi của mình cần thí sinh trả lời ra sao. Đặt yêu cầu format vào phần đề giữ nó **cạnh nội dung nó ràng buộc**, hiện ra cho thí sinh đúng lúc, và không đòi hệ thống hiểu ngữ nghĩa của một loại câu nào.

**Ranh giới đã chấp nhận.** Thí sinh gõ sai format thì bài làm trông khác đáp án, và **admin phán quyết** — đúng như mọi ca sai chính tả khác (`GR-027`). Hệ thống **không** tự sửa format, **không** tự chuẩn hoá thứ tự, và **không** có thông điệp riêng cho *"sai format"*.

**Không đổi gì.** `isPractical` — **kênh trả lời thứ tư** — giữ nguyên và nằm ngoài trục này: không có ô nhập, admin chấm *đạt / không đạt* · `GR-027` không đổi một chữ, nó vốn đã viết *"nhận được một bài làm dạng chữ"* · mode sân khấu vẫn là thí sinh **đọc** đáp án, không gõ.

*Nguồn*: `[CHỦ DỰ ÁN]` · luật gốc §Khởi động (3 loại câu), §Tăng tốc (4 loại câu) · nền: `QĐ-010`, `QĐ-027` · `GR-027`, `TERM-044`

### QĐ-087 — Cài đặt lần đầu: dòng lệnh khi dựng máy, tài khoản admin đi theo gói khi ra hội trường

**Quyết định.** Hai đường, cùng tồn tại, phục vụ hai thời điểm khác nhau:

- **Dòng lệnh — đường nền, luôn có.** Tạo tài khoản admin đầu tiên trên một bản cài trống. Đây là thao tác của người **dựng máy**, làm **trước** ngày thi.
- **Tài khoản admin đi theo gói contest** (`QĐ-086` vế 5) — đường của **ngày thi**. Nhập gói vào bản portable là có sẵn tài khoản điều khiển; không phải mở dòng lệnh ở hội trường.

**v1 KHÔNG làm trình hướng dẫn cài đặt trên trình duyệt.**

**Vì sao hai đường mà không phải một.** Hai đường phục vụ hai người khác nhau ở hai lúc khác nhau. Người dựng máy portable là người có khả năng chạy dòng lệnh và có thời gian làm việc đó ở nhà; người vận hành ngày thi là giáo viên trong hội trường, trước giờ phát sóng. Bắt người thứ hai làm việc của người thứ nhất là chỗ hỏng thật của `PRD-REQ-085` — chứ không phải chuyện dòng lệnh xấu.

**Vì sao chưa làm trình hướng dẫn.** Nó là đường thứ ba cho cùng một việc, và là đường **nhạy cảm nhất**: một bề mặt web mở, không xác thực, tạo được tài khoản toàn quyền. Muốn làm cho đúng thì phải có mã dùng-một-lần sinh lúc cài, tức lại quay về một thao tác dòng lệnh. Hai đường trên đã phủ hết ca dùng đã biết.

**Ràng buộc kèm theo — tài khoản admin trong gói LUÔN theo phương án (a).** `QĐ-086` vế 4 cho người xuất chọn giữ mật khẩu cũ; **ngoại lệ: tài khoản admin không được chọn (b)**. Nó luôn được cấp mật khẩu mới lúc nhập, in ra phiếu. Lý do: tài khoản admin là **toàn quyền trên trận**, nên cái giá của việc dấu vết mật khẩu của nó rời hệ thống khác hẳn cái giá với một ghế thí sinh. Đây là vế `[SUY RA]`, không phải phát biểu trực tiếp của chủ dự án.

**Hệ quả.**

- **Bản cài trống + gói không kèm danh sách người tham gia ⇒ vẫn phải dùng dòng lệnh.** Tài liệu vận hành phải nói thẳng ca này, vì nó là ca duy nhất còn lại có thể xảy ra ở hội trường.
- **`EPIC-012` hết mục *out of scope*** về trải nghiệm cài đặt lần đầu.
- **Phép kiểm nghiệm thu của `PRD-REQ-085` mạnh lên**: chạy trọn một trận trên bản portable **đã ngắt Internet**, bắt đầu từ thao tác nhập gói — không có bước dòng lệnh nào ở giữa.

*Nguồn*: `[CHỦ DỰ ÁN]` · vế ràng buộc tài khoản admin: `[SUY RA]` từ `QĐ-078`

### QĐ-091 — Hạn lưu trữ: admin đặt được; mặc định 12 tháng chính thức, 3 tháng luyện tập

**Quyết định.** Hạn lưu trữ là **giá trị cấu hình do admin đặt**, riêng cho từng mục đích trận. Giá trị **mặc định**:

| Mục đích trận | Mặc định |
|---|---|
| `official` | **12 tháng** |
| `practice` | **3 tháng** |

Hai con số là **mặc định**, không phải luật: không rule, không transition nào đọc chúng.

**Vì sao đặt mặc định thay vì để trống.** `QĐ-040` đã chốt phần chuẩn tắc — hạn **khác nhau theo mục đích trận**. Cái còn thiếu chỉ là con số, và con số không có thì job dọn không dựng được, còn `PRD-REQ-080` không có gì để kiểm. Khác với quy mô viewer (`QĐ-067`), ở đây **không cần đo gì cả** để chọn: đây là lựa chọn về quyền riêng tư, không phải về phần cứng.

**Vì sao 3 tháng cho luyện tập.** Trận luyện tập không có giá trị phân xử — không ai khiếu nại một buổi tập. Giữ lâu chỉ tích thêm dữ liệu cá nhân của học sinh mà không đổi được gì.

**Rủi ro của việc để admin đặt.** Admin đặt được nghĩa là admin đặt được **rất dài**. Đó là chấp nhận có chủ đích: đơn vị tự host là bên chịu trách nhiệm pháp lý, nên bên đó phải là bên quyết. Hệ thống làm đúng một việc — **mặc định về phía giữ ít hơn**.

**Hệ quả.**

- **Hai con số nay thuộc `docs/`.** `AGENTS.md` bỏ chúng khỏi §Lộ trình version; chỗ đó chỉ còn nói *"retention riêng theo mục đích trận"*.
- **`game-state-machine.md` `T-022`** ghi *"retention 3 tháng"* — đọc là **mặc định**, không phải hằng số.
- **Job dọn thuộc v1.5** (`roadmap-post-v1.md` §8.1), nhưng **ràng buộc đặt lên nó** (`PRD-REQ-080`: cảnh báo trước, không đụng biên bản đã xuất) thuộc v1 và không đổi.
- **Gói đã xuất nằm ngoài tầm với của hạn lưu trữ** — gồm cả gói mang danh sách người tham gia (`QĐ-086`). Đây là lý do tài liệu vận hành phải nhắc xoá gói sau ngày thi.

*Nguồn*: `[CHỦ DỰ ÁN]`

---

### QĐ-150 — v1 CÓ bề mặt dọn dữ liệu THỦ CÔNG; thứ ngoài phạm vi là BỘ HẸN GIỜ

**Quyết định.** v1 có một **bề mặt trong sản phẩm** để admin chạy bước dọn dữ liệu theo hạn lưu trữ, gác bằng **`PERM-063` `retention.purge`**. Bề mặt này hiện **bản kê phạm vi sắp bị xoá**, phát **dialog xác nhận Yes/No** tại mốc kích hoạt theo `NFR-35`, và **không xoá một byte nào trước khi nhận Yes**.

**Thứ nằm ngoài phạm vi v1 là JOB TỰ ĐỘNG** — bộ hẹn giờ tự chạy bước dọn theo lịch. Không phải bản thân bước dọn.

**Vì sao phải khai.** `NFR-35` đặt ràng buộc `MUST` lên **cú bấm kích hoạt** và lên **phiên đang bấm** — tức nó giả định có một người đang bấm. Nhưng không permission nào cấp quyền **chạy** bước dọn *(`PERM-021` chỉ cho **đặt** hạn)*, và job tự động thì ngoài phạm vi. Kết quả: ở v1 **không tồn tại bề mặt nào** để cú bấm đó xảy ra, nên `NFR-35` là một ràng buộc không có chủ ngữ và `PRD-REQ-080` không kiểm thử được.

**Vì sao không chọn lối *"v1 không có bước dọn nào"*.** Nó rẻ hơn, nhưng nghĩa là dữ liệu cá nhân **không bao giờ rời hệ thống** ở v1: hạn lưu trữ đặt được mà không ai thi hành. Đó là ngược đúng mục tiêu của EPIC-011 — *"đơn vị tổ chức chịu được trách nhiệm pháp lý về dữ liệu"* — và biến `QĐ-091`, `QĐ-131`, `QĐ-136`, `QĐ-140` thành bốn quyết định về một giá trị không ai đọc.

**Vì sao không chọn lối *"chỉ có dòng lệnh"*.** Bước dọn cần **thấy phạm vi sắp xoá trước khi bấm**; đó là một bề mặt trình bày, không phải một cờ dòng lệnh. Cộng thêm: đường dòng lệnh của `QĐ-087` phục vụ **người dựng máy trước ngày thi**, còn bước dọn chạy **sau ngày thi** bởi người vận hành — hai vai khác nhau ở hai thời điểm khác nhau.

**Permission này KHÔNG thuộc bảy thao tác phá huỷ của `QĐ-078`.** Bảy thao tác đó đều **đổi kết quả của một trận**; bước dọn là vòng đời dữ liệu **cấp bản cài** và không chạm tới điểm hay thứ hạng của trận nào. Hệ quả trực tiếp: **`NFR-15` *(lý do bắt buộc)* không áp** cho bước dọn — hàng rào của nó là dialog liệt kê phạm vi của `NFR-35`, không phải một ô nhập lý do.

**Hệ quả.**

- **`PRD-REQ-117` mới** — màn dọn dữ liệu thủ công, **P2**.
- **`PERM-063` `retention.purge` mới**, tách khỏi `PERM-021`: một cái **đặt** hạn, một cái **thi hành**. Vai dựng sẵn **Quản trị** giữ nó.
- **`PRD.md` §11 EPIC-011 §Out of scope** đổi từ *"job dọn dữ liệu tự động"* thành khai rõ: bộ hẹn giờ ngoài phạm vi, bề mặt thủ công thuộc v1.
- **`NFR-35` không đổi một chữ** — nó nay có chủ ngữ.
- **Khi job tự động của v1.5 ra đời**, nó dùng lại `PERM-063`, và tầng cảnh báo theo lịch được đặc tả **thêm**, không thay dialog của `NFR-35` (`QĐ-143`).

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-091`, `QĐ-131`, `QĐ-143`, `QĐ-078` · `NFR-35`, `PRD-REQ-080`, `PERM-021`

---

# M. Đã hoãn có chủ đích

**Không còn mục treo nào.** Hai mục dưới đây **không phải câu hỏi chưa trả lời** — chúng là câu hỏi chủ dự án đã quyết là **chưa cần trả lời lúc này**.

### QĐ-067 — Quy mô viewer và ngưỡng độ trễ: HOÃN, không phải treo

**Quyết định.** Không chốt con số viewer đồng thời và ngưỡng độ trễ ở giai đoạn này. Mọi chỗ cần một con số dùng **mặc định cấu hình được**; không rule, không transition, không đặc tả nào được viết dựa trên một con số cụ thể.

**Vì sao.** Đây là **mục tiêu phi chức năng**, phụ thuộc sức chứa hội trường và phần cứng máy chủ thật. Không luật chơi nào và không quyết định nào trong sổ này hàm ý được một con số — mọi cách *"suy ra"* ở đây đều là bịa. Bốn tài liệu cũ đưa **bốn con số khác nhau**, và sự khác nhau đó không phản ánh tranh luận nào, chỉ phản ánh việc chưa ai đo.

Chốt bừa một con số **đắt hơn** là để trống: nó biến một giá trị cấu hình thành một cam kết, và cam kết sai thì phải viết lại cả mục tiêu kiểm thử tải.

**Hạng của câu hỏi: giá trị ĐỊNH CỠ, không phải cam kết sản phẩm.** Kênh public đẩy một chiều (`QĐ-088`) nên số viewer **không chạm tới công bằng trận** — không đụng thứ tự chuông, đồng hồ hay thứ hạng tốc độ.

**Hệ quả.** Con số này chỉ đi vào **hai** chỗ, cả hai đều là **cấu hình**: ngưỡng **rate-limit** của cổng viewer, và **mục tiêu load-test**. Cả hai để mặc định, sửa bằng biến môi trường.

Khi nào cần trả lời, chỉ phải chốt hai điều: **(a)** số viewer đồng thời tối đa ở hồ sơ **portable LAN** — suy từ hội trường lớn nhất dự kiến; **(b)** hồ sơ **compose** có cần con số cao hơn không, và cao bao nhiêu.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-092 — Bộ chỉ số: chốt BẢY, hoãn BỐN cho tới khi có người dùng đầu tiên

**Quyết định.** Nhóm chỉ số đề xuất được tách làm hai, và chỉ nhóm đầu là **tiêu chí nghiệm thu v1**:

| | Chỉ số | Vì sao chốt được ngay |
|---|---|---|
| **Chốt** | thời gian dựng một contest khi kho đề đã có · số lần **ép qua cảnh báo** trong một trận · số lần trận gián đoạn vì lỗi hệ thống · tỉ lệ thí sinh nối lại trong ngưỡng chờ · sự kiện bị khiếu nại có đủ dấu vết · số đáp án rò ra kênh không có quyền · thời điểm sớm nhất thí sinh thấy được nội dung đề | Đo được bằng **bộ kiểm tự động và một trận thử**, không cần ai ngoài đội |
| **Hoãn** | tỉ lệ admin dựng được contest lần đầu không cần hỏi ai · tỉ lệ tái sử dụng câu hỏi sau 5 trận · số trận thật trong ba tháng đầu · nhân sự tối thiểu vận hành một trận | Cần **người ngoài đội** hoặc **thời gian sau khi ra mắt** |

Bốn chỉ số hoãn **chỉ được đặt ngưỡng sau khi có người dùng đầu tiên đã cam kết** (`ASSUMPTION-001`).

**Vì sao hoãn thay vì bỏ.** Chúng là bốn chỉ số **duy nhất** đo được thứ mà `product-discovery.md` §9 tự nhận là đang thiếu: *"không tiêu chí nào đo giá trị với người dùng."* Bỏ chúng là chấp nhận vĩnh viễn cái thiếu đó. Nhưng đặt ngưỡng bây giờ là đặt cho **một dân số chưa tồn tại** — `≥ 4/5 người` khi chưa biết năm người đó là ai thì không phải một mục tiêu, nó là một con số trang trí.

**Hai chỉ số chốt nằm TRONG bộ kiểm đã có, không phải bộ kiểm mới.** *Số đáp án rò* và *thời điểm sớm nhất thí sinh thấy đề* là **hai phép đo cụ thể** của chính bộ kiểm *"không rò đáp án"* đã chốt từ đầu. Ghi riêng để chúng có ngưỡng rõ, không phải để dựng thêm bộ kiểm thứ hai.

**Hệ quả.** `PRD.md` §19.2 tách làm hai bảng thay vì một bảng mang `NEEDS CLARIFICATION`; bốn chỉ số hoãn chuyển sang `roadmap-post-v1.md`, cùng chỗ với các hạng mục chưa gắn mốc.

*Nguồn*: `[CHỦ DỰ ÁN]`

---

# N. Quy ước tài liệu và mã hiệu

Hai mục dưới đây không nói về luật chơi hay về sản phẩm. Chúng nói về **cách đọc chính bộ tài liệu này**.

### QĐ-146 — Đánh số lại cho liền CHỈ áp cho mã đã được giải phóng; mã đang có chủ thì không

**Quyết định.** Quy ước *"dãy số liên quan được đánh lại cho liền"* của `PRD.md` §Quy ước bảo trì **chỉ** áp cho một mã mà mục giữ nó **đã bị xoá khỏi tài liệu**. Một mã **đang có chủ** MUST NOT được cấp cho một mục khác, kể cả khi mục mới ra đời sau. Hai mục va cùng một mã ⇒ **mục cũ giữ mã**, mục mới nhận **số kế tiếp còn trống**.

**Vì sao mục cũ giữ, không phải mục mới.** Đây chính là lý lẽ mà sổ này đã ghi ở §Cách đọc cho `QĐ-*`: *"đánh số lại mỗi lần thêm một quyết định sẽ làm mọi trích dẫn cũ trôi nghĩa, kể cả trích dẫn nằm ngoài repo."* Mã đã phát ra thì có người đang trỏ vào; kéo nó sang nghĩa khác làm mọi trích dẫn đó sai **trong im lặng** — không phép kiểm nào bắt được. Mục mới thì chưa ai trỏ tới, nên đổi nó không tốn gì.

**Không mâu thuẫn với §Quy ước bảo trì.** Quy ước đó nói về mã **được giải phóng** khi một mục bị xoá — như `PRD-REQ-083` được `QĐ-090` dùng lại sau khi tuỳ chọn biệt danh bị bỏ hẳn. Ca đó hợp lệ. Mã **chưa** được giải phóng mà bị cấp lần nữa là **va chạm**, không phải đánh số lại.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `PRD.md` §Quy ước bảo trì · §Cách đọc của sổ này

### QĐ-147 — §12 là danh sách phạm vi CHUẨN TẮC; bảng `FS-*` ở §14 là bản tóm tắt

**Quyết định.** Phạm vi requirement của một epic được đọc từ **`PRD.md` §12** — nơi mỗi requirement được phát biểu đầy đủ — cộng mọi requirement **khai epic đó trong trường `Related epic`** dù nằm ở mục epic khác. Bảng `FS-*` ở §14 là **bản tóm tắt cho người đọc lướt**, không phải danh sách chuẩn tắc; `FS-*` lệch với §12 là dấu hiệu **`FS-*` sai**.

**Vì sao §12 thắng.** §12 là nơi requirement được phát biểu đầy đủ, và §11 khai phạm vi epic bằng chính các requirement đó. Một bảng tóm tắt thiếu một requirement là bảng sai, không phải một phạm vi hẹp hơn. Ví dụ EPIC-012: §11 EPIC-012 §Scope khai thẳng *"cài đặt lần đầu: dòng lệnh khi dựng máy, tài khoản admin theo gói khi ra hội trường (`QĐ-087`)"*, nên `PRD-REQ-106` thuộc epic đó dù bảng tóm tắt có liệt kê hay không.

**Vì sao không bỏ bảng `FS-*` cho gọn.** Nó là bề mặt duy nhất trả lời câu *"epic này gồm những nhóm tính năng nào"* trong một dòng. Vấn đề không phải sự tồn tại của nó mà là **hạng** của nó; khai hạng xong thì nó hết là một nguồn cạnh tranh.

**Hệ quả.**

- **Quy tắc kiểm được cho mọi epic**: một requirement khai `Related epic` gồm `E` thì thuộc phạm vi của `E`, bất kể nó nằm ở mục epic nào của §12.
- **`FS-*` không thoả cổng truy nguyên một mình.** Một FR trong `specs/**` MUST trỏ về một `PRD-REQ-*` ở §12, MUST NOT chỉ trỏ về một mã `FS-*`.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-087` · `PRD.md` §11, §12, §14 · `.specify/memory/constitution.md` §I

### QĐ-161 — Ranh giới EPIC-004 ↔ EPIC-005 về danh sách câu gán: TRƯỚC và SAU khi trận bắt đầu

**Quyết định.** Hai epic sở hữu hai thời điểm khác nhau của cùng một danh sách:

| Epic | Thời điểm | Sở hữu |
|---|---|---|
| **EPIC-004** — contest builder | **Trước** khi trận đầu tiên của contest bắt đầu, cấu hình **chưa đóng băng** | Dựng danh sách câu gán: tìm, lọc, chọn, thêm, bớt |
| **EPIC-005** — phòng thi | **Sau** khi một trận đã tồn tại, tại `LOBBY` giữa các vòng | Sửa danh sách của trận đang chạy (`GR-031` C5 → C8) |

**Đây KHÔNG phải trùng lặp.** Hai bề mặt khác nhau, hai vai đang làm hai việc khác nhau, ở hai thời điểm không giao nhau.

**Vì sao phải khai.** `specs/004` `FR-018` từng viết *"chỉ khi trận đang ở `LOBBY`"* — tức nó mô tả **ca của EPIC-005** dưới mã của EPIC-004. Đọc hai spec cạnh nhau thì thấy hai bộ FR nói cùng một điều, và người hiện thực không biết dựng bề mặt nào.

**Hai ràng buộc áp ở CẢ HAI cửa.** *Không gỡ được câu đã hiển thị* (`GR-031` C6) và *gỡ được câu đã rút chưa hiển thị* (`GR-031` C7) là tính chất của **cờ đã dùng**, không phải của một bề mặt. Chúng xuất hiện ở cả hai spec là **lặp có kiểm soát**, không phải trùng lặp cần gộp — vì một contest chạy nhiều trận, nên cửa builder cũng gặp câu đã lộ ở trận trước.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `GR-031` C5 → C8 và §Thứ tự đánh giá bước (1) · `QĐ-042`


# O. Nền tảng kỹ thuật

Các mục dưới đây chốt **lựa chọn kỹ thuật** đã được chủ dự án quyết. Bức tranh đầy đủ — gồm cả phần **chưa chốt** — nằm ở `tech-stack.md`.

### QĐ-165 — Thư viện giao diện chọn theo HỌ MÀN, không một thư viện cho mọi màn

**Quyết định.** Màn hình chia bốn họ, chung **một bộ design tokens**:

| Họ | Màn | Thư viện component |
|---|---|---|
| Quản trị | Kho đề, bộ đề, contest builder, tài khoản, nhật ký, kết quả, dashboard | **Ant Design v6** |
| Vận hành trận | Bàn điều khiển của admin, màn MC | **Ant Design v6** |
| Thi đấu | Màn thí sinh | **Ant Design v6 có điều kiện**: chỉ cho ô nhập, dialog, thông báo, nhãn trạng thái; tắt toàn bộ chuyển động và hiệu ứng gợn sóng; không sinh style lúc chạy. Chuông, đồng hồ và khung câu hỏi tự dựng, chuông không đi qua component của thư viện |
| Trình chiếu | Màn khán giả, overlay | **Không** dùng thư viện component — CSS tự dựng trên tokens; chuyển động bằng **Motion for React** |

**Vì sao Ant Design v6 thay cho Material UI.** Màn quản trị dày dữ liệu: kho đề và nhật ký cần bảng sắp xếp, lọc nhiều cột, ghim cột và chọn khoảng ngày. Ant Design có đủ các thành phần đó **miễn phí**, còn Material UI để chúng ở bản trả phí và vẫn dựa trên Material Design 2. Chủ dự án đã quen Ant Design ở dự án khác. Khi quyết, repo chưa có dòng code giao diện nào, nên đổi không tốn chi phí chuyển đổi.

**Vì sao màn thí sinh dùng có điều kiện.** Dùng chung thư viện giữ một bộ component cho cả app. Cái giá đo được là khoảng **125 KB** JavaScript nén gzip tải thêm một lần qua LAN trước trận. Rủi ro còn lại là **độ trễ từ cú bấm tới lúc màn hình đổi** — chưa đo, nên nó là **tiêu chí nghiệm thu** của màn thí sinh. Đo ra chậm thì gỡ thư viện khỏi màn này, không nới ngưỡng.

**Vì sao màn thí sinh gần như không có chuyển động.** Chênh lệch giữa hai thí sinh khi đua chuông chỉ vài chục mili-giây; một hiệu ứng chuyển tiếp 200 ms còn dài hơn chính khoảng cách quyết định thắng thua. Phản hồi cho thí sinh phải tức thì.

**Vì sao màn khán giả và overlay không dùng thư viện component.** Màn khán giả chạy chủ yếu trên điện thoại cấu hình thấp; overlay chạy trong trình duyệt nhúng của phần mềm phát sóng. Cả hai cần phong cách gameshow mà thư viện quản trị phải ghi đè gần hết mới đạt.

**Phương án bị loại.** *Material UI*: lý do ở trên. *shadcn/ui*: phải tự lắp bảng dữ liệu và bộ chọn ngày. *Một thư viện chuyển động thứ hai (GSAP)*: giấy phép độc quyền, bên sở hữu giữ quyền sửa điều khoản.

**Hệ quả.** Đổi diện mạo qua tokens, không qua sửa từng màn · màn khán giả và overlay đóng gói tách khỏi phần dùng Ant Design.

*Nguồn*: `[CHỦ DỰ ÁN]`

### QĐ-166 — Bản portable phục vụ HTTP trong LAN; máy thí sinh được cấu hình coi địa chỉ máy chủ là an toàn

**Quyết định.** Hồ sơ portable phục vụ ứng dụng bằng **HTTP** trong mạng LAN, **không** cấp chứng chỉ TLS. Trên **máy thí sinh** — do ban tổ chức chuẩn bị — trình duyệt Chrome được cấu hình **coi địa chỉ LAN của máy chủ là nguồn an toàn** (cờ dòng lệnh `--unsafely-treat-insecure-origin-as-secure`, hoặc chính sách doanh nghiệp `OverrideSecurityRestrictionsOnInsecureOrigin`). Thiết bị của khán giả **không** cần cấu hình gì.

Màn thí sinh, ngay trong cú bấm vào trận, lần lượt: **khoá bàn phím** → **vào toàn màn hình** → **giữ màn hình sáng**.

**Vì sao cần nguồn an toàn ở máy thí sinh.** Trình duyệt chỉ cấp Service Worker, mã hoá phía trình duyệt, khoá bàn phím và giữ màn hình sáng cho **nguồn an toàn** — HTTPS hoặc `localhost`. Một địa chỉ `http://192.168.x.x` **không** phải nguồn an toàn, và lỗi này **không lộ ra lúc phát triển** vì `localhost` được coi là an toàn. Thiếu các API đó thì preload media mã hoá luôn rơi về nhánh lui *chỉ hiện lúc reveal*, và không chặn được `Esc` thoát toàn màn hình.

**Vì sao khoá bàn phím.** Trang web **không** chặn được `Esc` thoát toàn màn hình nếu không có khoá bàn phím. Khi có khoá, một lần nhấn `Esc` đi vào trang — nên luật *"`Esc` ở màn thi đấu chỉ xoá ô nhập"* thực hiện được — và chỉ **giữ `Esc` khoảng 2 giây** mới thoát. Thoát toàn màn hình vì bất kỳ lý do gì thì màn thí sinh hiện lời mời **vào lại toàn màn hình**: trình duyệt bắt buộc một cú bấm của người dùng để vào lại.

**Phương án bị loại.** *HTTPS với CA nội bộ*: phải cài chứng chỉ lên **mọi** thiết bị, kể cả điện thoại của khán giả — quá nặng cho người vận hành không chuyên. *HTTP thuần, chấp nhận mất các API*: mất khả năng giữ `Esc` và preload media mã hoá ở đúng chỗ cần nhất là máy thí sinh.

**Hệ quả.** Tài liệu vận hành hồ sơ portable hướng dẫn cấu hình Chrome trên máy thí sinh · điện thoại khán giả chạy HTTP thường nên có thể tự tắt màn hình khi để lâu — chấp nhận · hồ sơ container đặt sau reverse proxy có TLS thì không cần cấu hình này.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `QĐ-072` · `PRD-REQ-071`

### QĐ-167 — Hồ sơ máy chủ chạy bằng Docker Compose

**Quyết định.** *"Hồ sơ máy chủ dựng bằng container"* (`PRD-REQ-085`) được hiện thực bằng **Docker Compose**: một file Compose dựng mọi dịch vụ của một bản cài. Hồ sơ portable Windows **không** đổi — vẫn chạy không cần Docker.

**Vì sao.** Đây là phát biểu trực tiếp của chủ dự án về cách host máy chủ. Compose cho một lệnh dựng lại được toàn bộ bản cài, giữ cấu hình dịch vụ trong repo, và khớp quy mô định cỡ của `NFR-11` *(một máy chủ, tới 6 trận song song)* mà không cần một bộ điều phối container.

**Hệ quả.** Mọi dịch vụ phụ trợ của hồ sơ máy chủ khai báo trong file Compose · dữ liệu bền nằm trên volume có tên, sao lưu theo volume · thêm một dịch vụ vào Compose là quyết định của mảng tương ứng trong `tech-stack.md`, không phải mặc định vì Compose làm việc đó dễ.

*Nguồn*: `[CHỦ DỰ ÁN]` · nền: `PRD-REQ-085`, `NFR-11`, `QĐ-089`
