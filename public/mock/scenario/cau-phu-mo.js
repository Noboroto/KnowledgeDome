/* Trạng thái: Câu hỏi phụ. Hết Về đích: lượt ghế 3 đặt NSHV câu 30 điểm, sai ⇒ −30 (10 → −20);
   ghế 2 cướp sai ⇒ −15 (250 → 235); hai câu sau sai, không ai cướp; ghế 4 bỏ thi, admin bỏ
   qua lượt (GR-036 C5b). Admin bấm Chốt trận ở LOBBY ⇒ ghế 1 và 2 hoà nhất 235 ⇒ TIE_BREAK
   (GR-022 C1; ghế bỏ thi không là ứng viên). Câu 1 ghế 2 bấm, sai ⇒ sang câu 2 (GR-023 C2).
   Câu 2/3 ĐANG MỞ: 15 giây cố định, chuông chỉ sống từ mốc start timer (GR-024). Vòng này
   KHÔNG cộng trừ điểm. Trước câu khép: chỉ QuestionPublic. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "cau-phu-mo",
  label: "Câu hỏi phụ — câu đang mở",
  at: "2026-12-08T10:33:09+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "TIE_BREAK", closedReason: null, paused: false, gateLocked: false },
  round: { type: "cau-phu", phase: null, label: "Câu hỏi phụ", turnSeat: null },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 235, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 235, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: -20, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "VD-0008", no: 2, total: 3,
    prompt: "Tác phẩm \"Số đỏ\" là của nhà văn nào?",
    media: null, points: null, timeSeconds: 15,
    phase: "open"
  },
  clock: { durationMs: 15000, remainingMs: 11000, running: true },
  buzzer: { state: "open", holderSeat: null },
  vcnv: null,
  tieBreak: { seats: [1, 2], resolved: null },
  ranking: null,
  events: [
    { at: "2026-12-08T10:32:15+07:00", text: "Câu hỏi phụ 1: ghế 2 trả lời sai." },
    { at: "2026-12-08T10:33:05+07:00", text: "Câu hỏi phụ 2 — bắt đầu tính giờ 15 giây." }
  ]
};
