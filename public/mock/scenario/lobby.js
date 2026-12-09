/* Trạng thái: LOBBY trước vòng đầu tiên. Không câu nào đang mở. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "lobby",
  label: "Phòng chờ",
  at: "2026-12-08T09:14:30+07:00",
  match: { id: "m-02", contestName: "Olympia tuần 3 — tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "LOBBY", closedReason: null, paused: false, gateLocked: false },
  round: null,
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 0, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 0, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 0, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: null,
  clock: null,
  buzzer: { state: "closed", holderSeat: null },
  vcnv: null,
  ranking: null,
  events: [{ at: "2026-12-08T09:14:02+07:00", text: "Ghế 4 là ghế bỏ thi — trận áp nguyên luật 4 ghế." }]
};
