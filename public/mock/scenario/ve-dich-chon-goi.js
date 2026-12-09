/* Trạng thái: Về đích, ghế 2 xong lượt; bảng xếp lượt tính lại ⇒ ghế 1 (215) đi tiếp
   (GR-016 C3). Mode sân khấu: ghế 1 nói gói, admin bấm 20/30/30 (GR-017 C4). Gói CHƯA khoá —
   còn đổi được tới mốc hiển thị câu đầu tiên (GR-017 C6).
   Điểm lượt ghế 2: bước 1 đúng +20 (230 → 250); bước 2 sai, ghế 3 cướp sai −½ × 20 = −10
   (35 → 25); bước 3 sai, không ai cướp (GR-018, GR-020 C2, C3). Schema: _schema.js */
window.KD_SCENARIO = {
  id: "ve-dich-chon-goi",
  label: "Về đích — chọn gói",
  at: "2026-12-08T10:14:40+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "ve-dich", phase: null, label: "Về đích", turnSeat: 1 },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 215, status: "active", turn: true },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 250, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 25, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: null,
  clock: null,
  buzzer: { state: "closed", holderSeat: null },
  vcnv: null,
  veDich: { seat: 1, package: [20, 30, 30], packageLocked: false, step: null, star: null, steal: null },
  ranking: null,
  events: [{ at: "2026-12-08T10:14:30+07:00", text: "Ghế 1 chọn gói 20 · 30 · 30." }]
};
