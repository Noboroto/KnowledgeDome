/* Trạng thái: cùng câu, admin đã chấm Đúng ⇒ CÂU KHÉP. Server đẩy đáp án vì cờ cấp
   trận công bố sau câu khép đang bật (mặc định, QĐ-062). Ghế 2: 20 → 30 (GR-001 C1).
   Đồng hồ không đóng băng khi chấm (QĐ-030): ở mốc này 3 giây đã chạy hết. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "kd-rieng-khep",
  label: "Khởi động riêng — câu khép",
  at: "2026-12-08T09:24:13+07:00",
  scoreCause: { kind: "judge", after: "kd-rieng-mo" },   // phán quyết đưa "kd-rieng-mo" tới đây ⇒ điểm/bàn cờ được hiệu ứng (FR-066 chỉ cấm khi can thiệp)
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "khoi-dong", phase: "rieng", label: "Khởi động — lượt riêng", turnSeat: 2 },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 40, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 30, status: "active", turn: true },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 0, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "KD-0009", no: 3, total: 6,
    prompt: "Loài động vật nào được mệnh danh là \"chúa sơn lâm\"?",
    media: null, points: 10, timeSeconds: 3,
    phase: "closed",
    answer: "Hổ",
    verdict: "dung"
  },
  clock: { durationMs: 3000, remainingMs: 0, running: false },
  buzzer: null,
  vcnv: null,
  ranking: null,
  events: [{ at: "2026-12-08T09:24:12+07:00", text: "Ghế 2 trả lời đúng: +10." }]
};
