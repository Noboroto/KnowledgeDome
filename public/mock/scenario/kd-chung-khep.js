/* Trạng thái: admin chấm Sai người giành quyền ⇒ CÂU KHÉP, không mở lại chuông
   (GR-004 C2, C6). Ghế 3: 0 → −5, điểm âm hợp lệ (GR-004 C5, QĐ-012). Cờ công bố sau
   câu khép bật ⇒ server đẩy đáp án (GR-037 C5). Schema: _schema.js */
window.KD_SCENARIO = {
  id: "kd-chung-khep",
  label: "Khởi động chung — câu khép",
  at: "2026-12-08T09:38:26+07:00",
  scoreCause: { kind: "judge", after: "kd-chung-gianh-quyen" },   // phán quyết đưa "kd-chung-gianh-quyen" tới đây ⇒ điểm/bàn cờ được hiệu ứng (FR-066 chỉ cấm khi can thiệp)
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "khoi-dong", phase: "chung", label: "Khởi động — lượt chung", turnSeat: null },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 60, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 50, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: -5, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "KD-0010", no: 7, total: 12,
    prompt: "Bản Tuyên ngôn Độc lập của Việt Nam được đọc tại quảng trường nào?",
    media: null, points: 10, timeSeconds: 3,
    phase: "closed",
    answer: "Quảng trường Ba Đình",
    verdict: "sai"
  },
  clock: { durationMs: 3000, remainingMs: 0, running: false },
  buzzer: { state: "closed", holderSeat: null },
  vcnv: null,
  ranking: null,
  events: [{ at: "2026-12-08T09:38:25+07:00", text: "Ghế 3 trả lời sai: −5." }]
};
