/* Trạng thái: Khởi động lượt chung, câu 7/12 vừa HIỂN THỊ (09:38:18), MC đang đọc,
   admin CHƯA start timer. Cửa sổ chuông đã sống từ mốc hiển thị (GR-003 C2, GR-033).
   Điểm: hết lượt riêng 40 · 40 · 10 · 0; câu 1-6 lượt chung: ghế 1 +10 +10, ghế 2 +10,
   ghế 3 −5 −5, câu 3 bỏ qua (GR-004, GR-005). Trước câu khép: chỉ QuestionPublic. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "kd-chung-mo",
  label: "Khởi động chung — câu đang mở",
  at: "2026-12-08T09:38:19+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "khoi-dong", phase: "chung", label: "Khởi động — lượt chung", turnSeat: null },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 60, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 50, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 0, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "KD-0010", no: 7, total: 12,
    prompt: "Bản Tuyên ngôn Độc lập của Việt Nam được đọc tại quảng trường nào?",
    media: null, points: 10, timeSeconds: 3,
    phase: "shown"
  },
  clock: { durationMs: 3000, remainingMs: 3000, running: false },
  buzzer: { state: "open", holderSeat: null },
  vcnv: null,
  ranking: null,
  events: [{ at: "2026-12-08T09:38:18+07:00", text: "Câu 7 lượt chung — chuông đã mở." }]
};
