/* Trạng thái: hết 15 giây, admin bấm hiển thị bài làm rồi chấm cả ba ghế ⇒ CÂU KHÉP.
   Ghế 3 đúng +10 (5 → 15), ghế 1 và 2 sai 0; ≥1 người đúng ⇒ miếng ghép 3 mở (GR-008 C1, C4).
   Bài làm hiện là bản ghi nhận (bản cuối hợp lệ); bản quá hạn và bản bị từ chối chỉ ở
   ops-data.js. Tín hiệu "Mở chướng ngại vật" của ghế 1 VẪN chờ duyệt — chốt câu không đụng tới
   nó (GR-026 C5). Đáp án Chướng ngại vật vẫn kín (GR-012). Schema: _schema.js */
window.KD_SCENARIO = {
  id: "vcnv-hang-khep",
  label: "VCNV — hàng ngang khép",
  at: "2026-12-08T09:49:14+07:00",
  scoreCause: { kind: "judge", after: "vcnv-hang-mo" },   // phán quyết đưa "vcnv-hang-mo" tới đây ⇒ điểm/bàn cờ được hiệu ứng (FR-066 chỉ cấm khi can thiệp)
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "vcnv", phase: null, label: "Vượt chướng ngại vật", turnSeat: 3 },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 75, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 80, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 15, status: "active", turn: true },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: null, obstacle: { setId: "vc-02", row: 3 },
    no: 3, total: 4,
    prompt: "Bia đá khắc tên người đỗ đạt gọi là bia gì?",
    media: null, letters: 6, points: 10, timeSeconds: 15,
    phase: "closed",
    answer: "TIẾN SĨ",
    verdict: null
  },
  submissions: [
    { seat: 1, text: "TIẾN SỸ", verdict: "sai" },
    { seat: 2, text: "TRẠNG NGUYÊN", verdict: "sai" },
    { seat: 3, text: "TIẾN SĨ", verdict: "dung" }
  ],
  clock: { durationMs: 15000, remainingMs: 0, running: false },
  buzzer: null,
  vcnv: {
    rows: [
      { no: 1, letters: 2, state: "cho" },
      { no: 2, letters: 8, state: "mo", text: "HOÀN KIẾM" },
      { no: 3, letters: 6, state: "mo", text: "TIẾN SĨ" },
      { no: 4, letters: 10, state: "mo", text: "QUỐC TỬ GIÁM" }
    ],
    center: { state: "cho" },
    claim: null,
    obstacle: { state: "an" }
  },
  ranking: null,
  events: [{ at: "2026-12-08T09:49:12+07:00", text: "Hàng ngang 3: ghế 3 đúng, miếng ghép 3 mở." }]
};
