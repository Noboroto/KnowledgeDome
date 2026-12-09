/* Trạng thái: LOBBY sau vòng VCNV, admin bật banner tạm dừng (09:56:30). Banner chỉ bật
   được khi KHÔNG đồng hồ nào chạy (QĐ-050, T-089): máy thí sinh bị che TOÀN BỘ (QĐ-115),
   viewer/overlay báo tạm dừng không chữ; dữ liệu bên dưới vẫn chảy.
   Điểm: ghế 2 giải đúng Chướng ngại vật ở băng 40 (GR-009 C3): 80 → 120. Hàng 1 chưa hỏi bị
   bỏ, câu trả lại kho. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "tam-dung",
  label: "Tạm dừng",
  at: "2026-12-08T09:57:10+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "LOBBY", closedReason: null, paused: true, gateLocked: false },
  round: null,
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 75, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 120, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 15, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: null,
  clock: null,
  buzzer: null,
  vcnv: null,
  ranking: null,
  events: [{ at: "2026-12-08T09:50:20+07:00", text: "Ghế 2 giải đúng Chướng ngại vật: +40." }]
};
