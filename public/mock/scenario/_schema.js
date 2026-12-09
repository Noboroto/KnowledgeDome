/* ============================================================================
   mock/scenario/_schema.js — README cho bộ trạng thái kịch bản (CHỈ là tài liệu)
   ----------------------------------------------------------------------------
   Không trang nào nạp file này. Đọc trước khi thêm trạng thái mới.

   1. CƠ CHẾ
   ---------
   Mỗi trạng thái kịch bản là một ẢNH CHỤP dữ liệu mà màn public/thí sinh nhận
   được ở đúng mốc đó, đặt trong MỘT file riêng: mock/scenario/<id>.js, gán
       window.KD_SCENARIO = { id: "<id>", ... };
   Trang nạp bằng KD.loadScenario(id) (chèn <script>, chạy được file://); khi
   nạp xong, app.js phát sự kiện document "kd:scenario" với detail = ảnh chụp:
       document.addEventListener("kd:scenario", function (e) { render(e.detail); });
       KD.renderDemoBar({ states: [{ id: "lobby", label: "Phòng chờ" }, ...] });
   Thanh demo mặc định gọi KD.loadScenario; deep-link bằng ?state=<id>.

   Dữ liệu CHỈ phía admin/MC của cùng mốc (hàng đợi tín hiệu, bài gửi, khuyến
   nghị, phiên điều khiển, ghế mất kết nối, nhật ký event điểm) nằm ở
   mock/ops-data.js: window.KD_OPS["<id>"]. Trang thí sinh/khán giả/overlay
   KHÔNG nạp file đó.

   2. CHỐNG RÒ ĐÁP ÁN (AGENTS §4) — BẮT BUỘC
   ------------------------------------------
   - File của trạng thái TRƯỚC mốc CÂU KHÉP chỉ chứa QuestionPublic, KHÔNG có
     trường đáp án, kể cả trong comment hay tên trường. Kiểm bằng:
         grep -i answer public/mock/scenario/<id>.js   → phải rỗng
     Cũng không lách bằng trường khác: chuỗi đáp án của câu đang mở không được
     xuất hiện ở bất kỳ đâu trong file (me, submissions, events, comment…).
   - Chỉ trạng thái SAU mốc câu khép mới có question.answer, và chỉ khi cờ cấp
     trận revealAnswerAfterJudge bật (mặc định bật, QĐ-062). Cờ này là cấu hình
     của server — ảnh chụp public KHÔNG mang nó; server tắt cờ thì ảnh chụp
     "câu khép" đơn giản là không có question.answer.
   - Câu khép ≠ đã chấm: ở Về đích, chấm Sai mở cửa sổ cướp 5 giây; câu chỉ
     khép sau khi cửa sổ đóng VÀ người cướp đã được chấm (GR-020, GR-037 C6).
   - Ca biên: câu bị bỏ qua vẫn công bố · Huỷ kết quả không tự công bố ·
     đáp án Chướng ngại vật theo GR-012 (không theo cơ chế này).
   - Hàng ngang VCNV: text của hàng CHỈ có khi hàng ở trạng thái "mo" — tức câu
     hàng đó ĐÃ khép và có ≥1 người đúng (GR-008). Text của hàng đang hỏi không
     bao giờ có mặt.
   - Chữ Chướng ngại vật (vcnv.obstacle.text) CHỈ có khi có người giải đúng
     hoặc admin bấm công bố (GR-012, GR-037 C9).
   - Bài làm của ghế khác (submissions) CHỈ có khi admin đã bấm hiển thị bài
     làm (GR-008, spec 008 FR-068, spec 009 FR-031). Điểm thì luôn công khai.
   - Màn vận hành/MC lấy đáp án từ mock/admin-data.js (KD_ADMIN.questionById),
     KHÔNG từ file kịch bản. Trang thí sinh/khán giả/overlay không nạp admin-data.

   3. SCHEMA (mọi trường ngoài id là tuỳ trạng thái; thiếu = không áp dụng)
   ------------------------------------------------------------------------
   {
     id:    "kd-rieng-mo",                 // trùng tên file
     label: "Khởi động riêng — câu đang mở", // nhãn trên thanh demo
     at:    "2026-12-08T09:24:08.900+07:00", // mốc server của ảnh chụp (UTC+7, có thể kèm ms)

     match: {
       id: "m-02", contestName: "…", roomCode: "482913",   // mã phòng 6 số
       purpose: "official" | "practice",
       mode: "stage" | "input",            // mode sân khấu / nhập liệu (cấp contest)
       status: "LOBBY" | "RUNNING" | "TIE_BREAK" | "FINISHED",
       closedReason: null | "hoan-thanh" | "bo-do",
       paused: false,                      // banner tạm dừng (STATE-040) — chỉ bật khi KHÔNG đồng hồ nào chạy
       gateLocked: false                   // cổng khán giả bị khoá
     },

     round: null | {
       type: "khoi-dong" | "vcnv" | "tang-toc" | "ve-dich" | "cau-phu",
       phase: "rieng" | "chung" | null,    // pha trong vòng (Khởi động)
       label: "Khởi động — lượt riêng",
       turnSeat: 2 | null                  // ghế đang tới lượt
     },

     seats: [                              // 1-12 phần tử; v1 chạy tối đa 4
       { no: 1, name: "…", school: "…", score: 40,       // điểm có thể ÂM, luôn công khai
         status: "active" | "forfeit" | "disabled",   // KHÔNG có "disconnected": kênh public
                                           // không biết ghế mất kết nối (spec 009 AC-060, STATE-034);
                                           // chỉ me.connection của chính ghế đó và KD_OPS phía admin biết
         turn: false, holder: false, eliminated: false, rank: null,
         starUsed: false }                 // Ngôi sao hy vọng đã dùng trong lần chạy Về đích này (GR-021)
     ],                                     // ghế bỏ thi: status "forfeit", score 0

     question: null | {                    // QuestionPublic
       id: "KD-0009",                      // trùng KD_ADMIN.questions[].id; null với câu VCNV
       obstacle: null | { setId: "vc-02", row: 3 | "center" },
                                           // câu VCNV: tra KD_ADMIN.obstacleSets[setId] (hàng chưa có id riêng)
       no: 3, total: 6,                    // thứ tự trong lượt/vòng (VCNV: số hàng; Về đích: bước trong gói)
       prompt: "…", media: null | { type: "image"|"video"|"audio", name },
       letters: 6,                         // chỉ câu hàng ngang VCNV: số ô chữ
       points: 10 | null, timeSeconds: 3,  // thời lượng theo TỪNG câu; Câu hỏi phụ: points null, luôn 15 giây
       phase: "hidden" | "shown" | "open" | "closed",
                                           // shown = đã hiển thị, chưa start timer (quãng MC đọc)
       // CHỈ khi phase === "closed":
       answer: "…",
       verdict: null | "dung" | "sai" | "huy" | "bo-qua"   // kết quả đã công bố của người được chấm chính
     },

     submissions: null | [                 // bài làm public — CHỈ khi admin đã bấm hiển thị bài làm
       { seat: 1, text: "…", verdict: "dung" | "sai" | null,
         tMs: 7340, rank: 1, points: 40 }  // tMs/rank/points chỉ ở Tăng tốc (mốc bản cuối hợp lệ, GR-013/015)
     ],

     clock: null | {                       // TƯƠNG ĐỐI — trang tính hạn chót lúc nạp
       durationMs: 3000, remainingMs: 2100, running: true
     },                                     // dùng: KD.clock(el, scenario.clock). Đồng hồ KHÔNG đóng băng
                                           // khi chấm (QĐ-030) — chỉ Câu hỏi phụ dừng khi có người giành quyền (GR-023)

     buzzer: null | {                      // chuông chung (Khởi động lượt chung, cướp Về đích, Câu hỏi phụ)
       state: "closed" | "open" | "locked",
       holderSeat: null | 1
     },

     vcnv: null | {                        // dùng: KD.renderVcnv(el, scenario.vcnv)
       rows: [{ no: 1, letters: 8, state: "cho" | "da-hoi" | "mo", text: "CHỈ khi mo" }],
       center: { state: "cho" | "da-hoi" | "mo" },
       claim: null | { seat: 2, state: "da-xac-nhan" },   // tín hiệu "Mở chướng ngại vật" ĐÃ được admin
                                           // xác nhận, đang chờ phán quyết. Tín hiệu còn chờ duyệt KHÔNG lên đây.
       obstacle: { state: "an" | "mo", text: "CHỈ khi mo" } // GR-012
     },

     veDich: null | {                      // Về đích
       seat: 1,                            // người thi chính của lượt
       package: [20, 30, 30] | null,       // gói đã chọn (GR-017); mode sân khấu do admin bấm theo lời thí sinh
       packageLocked: false,               // khoá tại mốc hiển thị câu ĐẦU TIÊN của gói
       step: null | 1 | 2 | 3,             // câu đang ở bước nào của gói
       star: null | { step: 2 },           // NSHV đặt cho bước nào (GR-021)
       steal: null | {                     // cửa sổ cướp 5 giây (GR-020)
         open: true, holderSeat: null | 3,
         verdict: null | "dung" | "sai" | "huy"   // chỉ khi câu đã khép
       }
     },

     tieBreak: null | {                    // Câu hỏi phụ (GR-022 → GR-025)
       seats: [1, 2],                      // nhóm hoà đang phân định (chỉ ghế hoạt động)
       resolved: null | { winnerSeat: 1, method: "answer" | "random-draw" }
     },

     // KHÔNG có trường me ở đây. Phần riêng của máy một ghế nằm ở mock/contestant-me.js
     // (chỉ trang thí sinh nạp) — khán giả và lớp phủ nạp nguyên file kịch bản. Dạng mỗi mục:
     me: null | {
       seat: 1,                            // trang thí sinh demo dưới vai ghế này
       buzzer: "san-sang" | "da-gianh-quyen" | "tro" | "cho-duyet" |
               "khoa-da-sai" | "khoa-het-quyen" | "khoa-chua-toi-luot",   // nhãn trên nút (QĐ-112, QĐ-114)
       cnv: "san-sang" | "cho-duyet" | "da-xac-nhan" | "an",             // nút "Mở chướng ngại vật"
       connection: "dang-ket-noi-lai" | "da-ket-noi-lai"                // banner STATE-034
     },                                     // KHÔNG chứa bài gửi trước câu khép (có thể trùng đáp án)

     ranking: null | [{ no, score, rank, tieBreakResolved: true }],
                                           // chỉ khi FINISHED hoàn thành; bỏ dở ⇒ null.
                                           // tieBreakResolved: hạng trong nhóm bằng điểm do Câu hỏi phụ phân định
     scoreCause: { kind: "judge", after } | null,
                                           // nguồn của lần đổi điểm/bàn cờ: phán quyết đưa trạng thái `after`
                                           // tới trạng thái này ⇒ hiệu ứng chỉ chạy khi client đang giữ đúng
                                           // `after` (không gộp phần can thiệp khi lỡ khung/nhảy cóc); null =
                                           // can thiệp (hoàn nguyên, chỉnh tay, bỏ/chạy lại vòng) hoặc không đổi ⇒
                                           // đổi đột ngột (spec 009 FR-066). Engine nói ra, client không tự suy.
     events: [{ at, text }]                // dòng sự kiện công khai gần nhất — KHÔNG ghi can thiệp của admin
   }                                        // (duyệt/từ chối, giành quyền điều khiển, sửa đề — spec 009 SC-013).
                                           // Không màn nào hiện dòng này nữa: khán giả và lớp phủ không có
                                           // toast/dòng diễn biến. Điều chỉnh điểm (chỉnh tay, hoàn nguyên) chỉ
                                           // tới máy thí sinh (mock/contestant-me.js KD_CONTESTANT_NOTICES) và
                                           // màn MC (đọc nhật ký event điểm ở ops-data.js), ghi dưới tên "Hệ thống".

   4. QUY ƯỚC ĐẶT id (để hub và thanh demo trỏ trước)
   ---------------------------------------------------
   <vòng>-<pha>-<mốc>, chữ thường, gạch nối:
     lobby · kd-rieng-mo · kd-rieng-khep · kd-chung-mo · kd-chung-gianh-quyen ·
     kd-chung-khep · vcnv-chon-hang · vcnv-hang-mo · vcnv-hang-khep ·
     vcnv-mo-cnv · tang-toc-mo · tang-toc-khep · ve-dich-chon-goi · ve-dich-mo ·
     ve-dich-cuop · ve-dich-khep · cau-phu-mo · cau-phu-khep · tam-dung ·
     gianh-quyen ·
     mat-ket-noi · ket-qua · ket-qua-bo-do
   Đủ cả 23 file.

   5. MẠCH TRẬN m-02 (contest ct-01, mode sân khấu, ghế 4 bỏ thi)
   ---------------------------------------------------------------
   Thứ tự thời gian, điểm ghế 1 · 2 · 3 · 4 tại ảnh chụp:
     lobby                 09:14:30    0 ·   0 ·   0 · 0
     kd-rieng-mo           09:24:08   40 ·  20 ·   0 · 0   ghế 2 câu 3/6
     kd-rieng-khep         09:24:13   40 ·  30 ·   0 · 0   +10 (GR-001)
     kd-chung-mo           09:38:19   60 ·  50 ·   0 · 0   câu 7/12, MC đang đọc
     kd-chung-gianh-quyen  09:38:21   60 ·  50 ·   0 · 0   ghế 3 giành quyền
     kd-chung-khep         09:38:26   60 ·  50 ·  −5 · 0   Sai −5 (GR-004)
     vcnv-chon-hang        09:48:31   75 ·  80 ·   5 · 0   lượt ghế 3, chờ duyệt
     vcnv-hang-mo          09:48:51   75 ·  80 ·   5 · 0   hàng 3 đang mở
     vcnv-hang-khep        09:49:14   75 ·  80 ·  15 · 0   ghế 3 đúng +10 (GR-008)
     vcnv-mo-cnv           09:50:10   75 ·  80 ·  15 · 0   ghế 1 đã bị loại; ghế 2 đã xác nhận, băng 40
     tam-dung              09:57:10   75 · 120 ·  15 · 0   LOBBY, banner tạm dừng
     tang-toc-mo           10:01:11  105 · 160 ·  15 · 0   câu 2/4
     tang-toc-khep         10:01:45  145 · 190 ·  35 · 0   40/30/20 (GR-013) đã cộng
     ket-qua-bo-do         10:03:40  145 · 190 ·  35 · 0   NHÁNH RẼ từ tang-toc-khep: huỷ trận
     gianh-quyen           10:04:50  145 · 190 ·  35 · 0   câu 3/4, phiên điều khiển rớt mạng
     mat-ket-noi           10:11:24  215 · 230 ·  35 · 0   Về đích lượt ghế 2, ghế 3 mất kết nối 124 s
     ve-dich-chon-goi      10:14:40  215 · 250 ·  25 · 0   lượt ghế 1, gói 20/30/30
     ve-dich-mo            10:16:18  235 · 250 ·  25 · 0   bước 2 (30đ) có NSHV
     ve-dich-cuop          10:16:37  205 · 250 ·  25 · 0   NSHV Sai −30, ghế 3 giành quyền cướp
     ve-dich-khep          10:16:52  205 · 250 ·  10 · 0   ghế 3 cướp Sai −15 (GR-020)
     cau-phu-mo            10:33:09  235 · 235 · −20 · 0   hoà nhất 1·2, câu 2/3
     cau-phu-khep          10:33:18  235 · 235 · −20 · 0   ghế 1 đúng ⇒ thắng phân định, điểm không đổi
     ket-qua               10:41:00  235 · 235 · −20 · 0   FINISHED, hạng 1·2·4·3
   Nhật ký event điểm đầy đủ (reduce ra đúng các con số trên) ở ops-data.js.

   6. KIỂM TRƯỚC KHI XONG
   ----------------------
   - grep -i answer trên mọi file trạng thái trước câu khép → rỗng.
   - KD_SCENARIO.id === tên file (app.js từ chối nếu lệch).
   - Điểm hiện tại = điểm của trạng thái trước + thay đổi đúng luật; khớp
     KD_OPS[id].scores (reduce nhật ký event).
   ========================================================================== */
