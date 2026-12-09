/* Trạng thái: cùng câu 7/12. Ghế 3 bấm chuông lúc MC còn đang đọc (09:38:20.412) ⇒ giành
   quyền; 3 giây suy nghĩ đếm TỪ mốc giành quyền (GR-003 C1, C2). Ghế 1 bấm sau 243 ms ⇒
   tín hiệu TRƠ, máy ghế 1 hiện nhãn "đã có người giành quyền trước" (GR-003 C3, QĐ-114).
   Chưa phán quyết ⇒ điểm không đổi. Trước câu khép: chỉ QuestionPublic. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "kd-chung-gianh-quyen",
  label: "Khởi động chung — ghế 3 giành quyền",
  at: "2026-12-08T09:38:21.612+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "khoi-dong", phase: "chung", label: "Khởi động — lượt chung", turnSeat: null },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 60, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 50, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 0, status: "active", holder: true },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "KD-0010", no: 7, total: 12,
    prompt: "Bản Tuyên ngôn Độc lập của Việt Nam được đọc tại quảng trường nào?",
    media: null, points: 10, timeSeconds: 3,
    phase: "open"
  },
  clock: { durationMs: 3000, remainingMs: 1800, running: true },
  buzzer: { state: "locked", holderSeat: 3 },
  vcnv: null,
  ranking: null,
  events: [{ at: "2026-12-08T09:38:20+07:00", text: "Ghế 3 giành quyền trả lời." }]
};
