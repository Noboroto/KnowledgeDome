/* Trạng thái: lượt ghế 1, bước 2/3 (câu 30 điểm) ĐANG MỞ, 20 giây theo câu. Ghế 1 nói đặt
   Ngôi sao hy vọng TRƯỚC mốc hiển thị, admin bấm qua dialog (GR-021, mode sân khấu) ⇒ cửa
   sổ NSHV đã đóng tại mốc hiển thị. Bước 1 (20 điểm) đúng: 215 → 235 (GR-018 C1).
   Trước câu khép: chỉ QuestionPublic. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "ve-dich-mo",
  label: "Về đích — câu đang mở",
  at: "2026-12-08T10:16:18+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "ve-dich", phase: null, label: "Về đích", turnSeat: 1 },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 235, status: "active", turn: true, starUsed: true },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 250, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 25, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "VD-0004", no: 2, total: 3,
    prompt: "Nêu tên enzyme xúc tác phân giải tinh bột $\\ce{(C6H10O5)_n}$ trong **nước bọt**.",
    media: null, points: 30, timeSeconds: 20,
    phase: "open"
  },
  clock: { durationMs: 20000, remainingMs: 12000, running: true },
  buzzer: { state: "closed", holderSeat: null },
  vcnv: null,
  veDich: { seat: 1, package: [20, 30, 30], packageLocked: true, step: 2, star: { step: 2 }, steal: null },
  ranking: null,
  events: [
    { at: "2026-12-08T10:16:00+07:00", text: "Ghế 1 đặt Ngôi sao hy vọng." },
    { at: "2026-12-08T10:16:10+07:00", text: "Câu 30 điểm — bắt đầu tính giờ." }
  ]
};
