/* Trạng thái: admin duyệt Yes lượt chọn của ghế 3 ⇒ hàng 3 sang "đã hỏi"; câu hàng ngang
   ĐANG MỞ, đồng hồ cấp vòng 15 giây đang chạy (GR-008, QĐ-106). Ghế 1 vừa bấm "Mở chướng
   ngại vật" (09:48:49.870) ⇒ tín hiệu chờ duyệt, đồng hồ vẫn chạy, KHÔNG lộ thêm gì — không
   đáp án chuẩn, không bài làm của ghế khác (GR-008 C9, spec 008 FR-068).
   Chưa phán quyết ⇒ điểm như vcnv-chon-hang. Trước câu khép: chỉ QuestionPublic. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "vcnv-hang-mo",
  label: "VCNV — hàng ngang đang mở",
  at: "2026-12-08T09:48:51.400+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "vcnv", phase: null, label: "Vượt chướng ngại vật", turnSeat: 3 },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 75, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 80, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 5, status: "active", turn: true },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: null, obstacle: { setId: "vc-02", row: 3 },
    no: 3, total: 4,
    prompt: "Bia đá khắc tên người đỗ đạt gọi là bia gì?",
    media: null, letters: 6, points: 10, timeSeconds: 15,
    phase: "open"
  },
  submissions: null,
  clock: { durationMs: 15000, remainingMs: 8600, running: true },
  buzzer: null,
  vcnv: {
    rows: [
      { no: 1, letters: 2, state: "cho" },
      { no: 2, letters: 8, state: "mo", text: "HOÀN KIẾM" },
      { no: 3, letters: 6, state: "da-hoi" },
      { no: 4, letters: 10, state: "mo", text: "QUỐC TỬ GIÁM" }
    ],
    center: { state: "cho" },
    claim: null,
    obstacle: { state: "an" }
  },
  ranking: null,
  events: [{ at: "2026-12-08T09:48:45+07:00", text: "Hàng ngang 3 — bắt đầu tính giờ 15 giây." }]
};
