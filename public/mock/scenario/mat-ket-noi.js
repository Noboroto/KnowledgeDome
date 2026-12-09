/* Trạng thái: Về đích, lượt ghế 2 (điểm cao nhất sau Tăng tốc, GR-016), bước 1/3 của gói
   20/20/30 đang mở. Ghế 3 mất kết nối từ 10:09:20 — đã quá ngưỡng 120 giây (124 s): máy CHỈ
   tô nổi bật trên màn admin, không tự loại, không dừng đồng hồ, vòng chạy tiếp (GR-036 C2, C4).
   Banner "đang kết nối lại" nằm trên máy ghế 3 (me). Thời lượng và ngưỡng ở ops-data.js.
   Điểm: Tăng tốc câu 3 ghế 1 +40; câu 4 ghế 2 +40, ghế 1 +30 ⇒ 215 · 230 · 35 · 0.
   Trước câu khép: chỉ QuestionPublic. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "mat-ket-noi",
  label: "Ghế mất kết nối quá ngưỡng",
  at: "2026-12-08T10:11:24+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "ve-dich", phase: null, label: "Về đích", turnSeat: 2 },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 215, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 230, status: "active", turn: true },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 35, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "VD-0001", no: 1, total: 3,
    prompt: "Vận tốc ánh sáng trong chân không xấp xỉ bao nhiêu km/s?",
    media: null, points: 20, timeSeconds: 15,
    phase: "open"
  },
  clock: { durationMs: 15000, remainingMs: 6000, running: true },
  buzzer: { state: "closed", holderSeat: null },
  vcnv: null,
  veDich: { seat: 2, package: [20, 20, 30], packageLocked: true, step: 1, star: null, steal: null },
  ranking: null,
  events: [{ at: "2026-12-08T10:11:15+07:00", text: "Về đích — ghế 2, câu 20 điểm, bắt đầu tính giờ." }]
};
