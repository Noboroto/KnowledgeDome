/* Trạng thái: Tăng tốc câu 2/4 ĐANG MỞ, đồng hồ 20 giây theo câu đang chạy (start timer
   10:01:00.000). Mọi ghế gõ máy, gửi lại thoải mái; ô nhập và nút gửi KHÔNG khoá sau lần gửi
   đầu (GR-015). Bài làm của ghế khác ẩn tới khi admin bấm hiển thị (GR-008).
   Điểm: sau VCNV 75 · 120 · 15 · 0; câu 1 ghế 2 nhanh nhất, ghế 1 về nhì, ghế 3 sai
   (GR-013) ⇒ 105 · 160 · 15 · 0.
   Trước câu khép: chỉ QuestionPublic. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "tang-toc-mo",
  label: "Tăng tốc — câu đang mở",
  at: "2026-12-08T10:01:11.600+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "tang-toc", phase: null, label: "Tăng tốc", turnSeat: null },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 105, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 160, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 15, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "TT-0002", no: 2, total: 4,
    prompt: "Hình ảnh: chuỗi số 2, 6, 12, 20, … Số tiếp theo là bao nhiêu?",
    media: { type: "image", name: "chuoi-so.png" }, points: null, timeSeconds: 20,
    phase: "open"
  },
  submissions: null,
  clock: { durationMs: 20000, remainingMs: 8400, running: true },
  buzzer: null,
  vcnv: null,
  ranking: null,
  events: [{ at: "2026-12-08T10:01:00+07:00", text: "Tăng tốc câu 2 — bắt đầu tính giờ 20 giây." }]
};
