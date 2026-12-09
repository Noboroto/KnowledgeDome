/* Trạng thái: Khởi động lượt riêng, câu 3/6 của ghế 2 ĐANG MỞ, đồng hồ 3 giây đang chạy
   (start timer 09:24:08.000). Ghế 1 đã xong lượt: 4/6 câu đúng = 40 (GR-001).
   Ảnh chụp trước mốc câu khép: chỉ QuestionPublic. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "kd-rieng-mo",
  label: "Khởi động riêng — câu đang mở",
  at: "2026-12-08T09:24:08.900+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "khoi-dong", phase: "rieng", label: "Khởi động — lượt riêng", turnSeat: 2 },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 40, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 20, status: "active", turn: true },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 0, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "KD-0009", no: 3, total: 6,
    prompt: "Loài động vật nào được mệnh danh là \"chúa sơn lâm\"?",
    media: null, points: 10, timeSeconds: 3,
    phase: "open"
  },
  clock: { durationMs: 3000, remainingMs: 2100, running: true },
  buzzer: null,
  vcnv: null,
  ranking: null,
  events: [{ at: "2026-12-08T09:24:08+07:00", text: "Câu 3 của ghế 2 — bắt đầu tính giờ." }]
};
