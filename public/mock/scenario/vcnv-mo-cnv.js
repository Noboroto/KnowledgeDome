/* Trạng thái: admin đã duyệt tín hiệu "Mở chướng ngại vật" của ghế 1 (09:49:30, 3 hàng đã
   hỏi ⇒ băng 40) và chấm Sai ⇒ ghế 1 BỊ LOẠI khỏi vòng, không trừ điểm, giữ +10 hàng 2
   (GR-009 C3, GR-010 C1, C3). Ghế 2 bấm tiếp (09:50:05.318), admin xác nhận (09:50:08) ⇒
   băng chốt 40 tại mốc xác nhận, đang chờ phán quyết Đúng / Sai / Huỷ kết quả (GR-009 C7).
   Chưa phán quyết ⇒ điểm như vcnv-hang-khep. Đáp án Chướng ngại vật kín (GR-012).
   Schema: _schema.js */
window.KD_SCENARIO = {
  id: "vcnv-mo-cnv",
  label: "VCNV — trả lời Chướng ngại vật",
  at: "2026-12-08T09:50:10+07:00",
  scoreCause: { kind: "judge", after: "vcnv-hang-khep" },   // phán quyết đưa "vcnv-hang-khep" tới đây ⇒ điểm/bàn cờ được hiệu ứng (FR-066 chỉ cấm khi can thiệp)
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "vcnv", phase: null, label: "Vượt chướng ngại vật", turnSeat: null },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 75, status: "active", eliminated: true },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 80, status: "active", holder: true },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 15, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: null,
  submissions: null,
  clock: null,
  buzzer: null,
  vcnv: {
    rows: [
      { no: 1, letters: 2, state: "cho" },
      { no: 2, letters: 8, state: "mo", text: "HOÀN KIẾM" },
      { no: 3, letters: 6, state: "mo", text: "TIẾN SĨ" },
      { no: 4, letters: 10, state: "mo", text: "QUỐC TỬ GIÁM" }
    ],
    center: { state: "cho" },
    claim: { seat: 2, state: "da-xac-nhan" },
    obstacle: { state: "an" }
  },
  ranking: null,
  events: [
    { at: "2026-12-08T09:49:45+07:00", text: "Ghế 1 trả lời sai Chướng ngại vật — bị loại khỏi vòng." },
    { at: "2026-12-08T09:50:08+07:00", text: "Ghế 2 trả lời Chướng ngại vật." }
  ]
};
