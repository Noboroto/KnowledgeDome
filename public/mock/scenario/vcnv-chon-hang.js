/* Trạng thái: VCNV (bộ vc-02), tới lượt chọn của ghế 3 — ghế 1 đã chọn hàng 2, ghế 2 đã
   chọn hàng 4 (GR-007). Mode sân khấu: ghế 3 nói, admin click hàng 3; tín hiệu đang CHỜ
   admin duyệt trong hàng đợi chặn ⇒ chưa có tác dụng phụ nào, ô hàng 3 vẫn "chờ" (GR-007 C2,
   GR-032). Hàng đợi chỉ ở ops-data.js, không lên kênh public.
   Điểm: hết Khởi động 65 · 60 · 5 · 0; hàng 2 ghế 1, 2 đúng +10; hàng 4 ghế 2 đúng +10 (GR-008).
   Schema: _schema.js */
window.KD_SCENARIO = {
  id: "vcnv-chon-hang",
  label: "VCNV — chọn hàng ngang",
  at: "2026-12-08T09:48:31+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "vcnv", phase: null, label: "Vượt chướng ngại vật", turnSeat: 3 },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 75, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 80, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 5, status: "active", turn: true },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: null,
  clock: null,
  buzzer: null,
  vcnv: {
    rows: [
      { no: 1, letters: 2, state: "cho" },
      { no: 2, letters: 8, state: "mo", text: "HOÀN KIẾM" },
      { no: 3, letters: 6, state: "cho" },
      { no: 4, letters: 10, state: "mo", text: "QUỐC TỬ GIÁM" }
    ],
    center: { state: "cho" },
    claim: null,
    obstacle: { state: "an" }
  },
  ranking: null,
  events: [{ at: "2026-12-08T09:47:40+07:00", text: "Hàng ngang 4: ghế 2 đúng, miếng ghép 4 mở." }]
};
