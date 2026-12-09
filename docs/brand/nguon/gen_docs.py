"""Sinh 3 bảng trình bày logo (SVG nguồn, chữ đã outline) vào docs/brand/, rồi xuất PNG bằng ImageMagick."""
import os
import subprocess
import tempfile
from PIL import Image
from kd_geom import mark_a_svg, mark_a, A48, A16, concept_b, concept_c, rrect, n, xform_fragment
from kd_text import text_d
from gen_brand import (BLUE, BLUE_ON_DARK, GOLD, INK, INK_ON_DARK, BG_DARK, TILE_FIT,
                       COLOR, ON_DARK, tile_dark, wordmark)

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
os.makedirs(OUT, exist_ok=True)
TEXT2, TEXT3, LINE, SURF2 = "#4e5562", "#6b7280", "#d9dde5", "#f4f5f8"
MONO_L = dict(dome=INK, stage=INK, dot=INK)
MONO_D = dict(dome="#ffffff", stage="#ffffff", dot="#ffffff")


def seg(x1, y1, x2, y2, w, c):
    """Đoạn thẳng dựng bằng đa giác tô (không dùng stroke để renderer nào cũng vẽ giống nhau)."""
    import math
    dx, dy = x2 - x1, y2 - y1
    L = math.hypot(dx, dy) or 1
    ox, oy = -dy / L * w / 2, dx / L * w / 2
    return (f'<path fill="{c}" d="M{n(x1 + ox)} {n(y1 + oy)}L{n(x2 + ox)} {n(y2 + oy)}'
            f'L{n(x2 - ox)} {n(y2 - oy)}L{n(x1 - ox)} {n(y1 - oy)}Z"/>')


def polyline(pts, w, c):
    out = "".join(seg(*pts[i], *pts[i + 1], w, c) for i in range(len(pts) - 1))
    return out + "".join(f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(w / 2)}" fill="{c}"/>' for x, y in pts[1:-1])


def ring(cx, cy, r, w, c, fill):
    return (f'<circle cx="{n(cx)}" cy="{n(cy)}" r="{n(r + w / 2)}" fill="{c}"/>'
            f'<circle cx="{n(cx)}" cy="{n(cy)}" r="{n(r - w / 2)}" fill="{fill}"/>')


def framed(x, y, w, h, r, fill, border, t=1.5):
    return (f'<path fill="{border}" d="{rrect(x, y, w, h, r)}"/>'
            f'<path fill="{fill}" d="{rrect(x + t, y + t, w - 2 * t, h - 2 * t, max(r - t, 0))}"/>')


def outline(x, y, w, h, t, c):
    return (f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(t)}" fill="{c}"/>'
            f'<rect x="{n(x)}" y="{n(y + h - t)}" width="{n(w)}" height="{n(t)}" fill="{c}"/>'
            f'<rect x="{n(x)}" y="{n(y)}" width="{n(t)}" height="{n(h)}" fill="{c}"/>'
            f'<rect x="{n(x + w - t)}" y="{n(y)}" width="{n(t)}" height="{n(h)}" fill="{c}"/>')


def dashed(x, y, w, h, t, c, dash=6, gap=4):
    out = []
    for i in range(int(w // (dash + gap)) + 1):
        a = x + i * (dash + gap)
        L = min(dash, x + w - a)
        if L > 0:
            out.append(f'<rect x="{n(a)}" y="{n(y)}" width="{n(L)}" height="{n(t)}" fill="{c}"/>'
                       f'<rect x="{n(a)}" y="{n(y + h - t)}" width="{n(L)}" height="{n(t)}" fill="{c}"/>')
    for i in range(int(h // (dash + gap)) + 1):
        a = y + i * (dash + gap)
        L = min(dash, y + h - a)
        if L > 0:
            out.append(f'<rect x="{n(x)}" y="{n(a)}" width="{n(t)}" height="{n(L)}" fill="{c}"/>'
                       f'<rect x="{n(x + w - t)}" y="{n(a)}" width="{n(t)}" height="{n(L)}" fill="{c}"/>')
    return "".join(out)


def T(s, x, y, size=20, weight=400, fill=INK, anchor="start"):
    d, _ = text_d(s, weight, size, x, y, anchor=anchor)
    return f'<path fill="{fill}" d="{d}"/>'


def lines(items, x, y, size=20, weight=400, fill=TEXT2, lh=1.5, anchor="start"):
    return "".join(T(s, x, y + i * size * lh, size, weight, fill, anchor) for i, s in enumerate(items))


def doc(w, h, body, bg="#ffffff"):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f'<rect width="{w}" height="{h}" fill="{bg}"/>{body}</svg>\n')


def place(inner, x, y, s):
    """Đặt hình bằng cách tính lại toạ độ, không dùng transform: MSVG chia cung theo bán kính gốc nên
    cung nhỏ bị phóng qua transform sẽ ra đa giác gãy khúc."""
    return xform_fragment(inner, s, x, y)


def mark(colors, x, y, size, p=A48, grid=48):
    return place(mark_a_svg(colors, p), x, y, size / grid)


def tile(x, y, size):
    s = size / 48
    return place(tile_dark() + place(mark_a_svg(ON_DARK), 24 - 0.74 * 24, 24 - 0.74 * 23.75, 0.74), x, y, s)


def horizontal(x, y, h, dark=False):
    cols = ON_DARK if dark else COLOR
    body, right = wordmark(60, (INK_ON_DARK, BLUE_ON_DARK) if dark else (INK, BLUE))
    return place(mark_a_svg(cols) + body, x, y, h / 48), right * h / 48


def favicon_body(dark=False):
    d = mark_a(A16)
    c = BLUE_ON_DARK if dark else BLUE
    return (f'<path fill="{c}" fill-rule="evenodd" d="{d["dome"]}"/><path fill="{c}" d="{d["stage"]}"/>'
            f'<path fill="{GOLD}" d="{d["dot"]}"/>')


def rasterize(svg_body, grid, px, bg):
    """Raster hoá đúng cỡ px (siêu lấy mẫu 8× rồi gộp hộp) và trả về lưới màu."""
    with tempfile.TemporaryDirectory() as td:
        src, dst = os.path.join(td, "a.svg"), os.path.join(td, "a.png")
        with open(src, "w") as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {grid} {grid}" '
                    f'width="{grid}" height="{grid}"><rect width="{grid}" height="{grid}" fill="{bg}"/>'
                    f'{svg_body}</svg>')
        dens = 96 * 8 * px // grid
        subprocess.run(["magick", "-density", str(dens), f"MSVG:{src}", "-flatten", "-filter", "Box",
                        "-resize", f"{px}x{px}!", dst], check=True)
        im = Image.open(dst).convert("RGB")
        return [[im.getpixel((xx, yy)) for xx in range(px)] for yy in range(px)]


def pixels(svg_body, grid, px, x, y, cell, bg):
    """Vẽ bản phóng to từng điểm ảnh của kết quả raster thật ở cỡ px."""
    g = rasterize(svg_body, grid, px, bg)
    out = [f'<rect x="{x}" y="{y}" width="{px * cell}" height="{px * cell}" fill="{bg}"/>']
    for yy, row in enumerate(g):
        for xx, (r, gg, b) in enumerate(row):
            hexc = f"#{r:02x}{gg:02x}{b:02x}"
            if hexc != bg.lower():
                out.append(f'<rect x="{x + xx * cell}" y="{y + yy * cell}" width="{cell}" height="{cell}" fill="{hexc}"/>')
    return "".join(out)


def badge(num, x, y):
    return (f'<circle cx="{x}" cy="{y}" r="17" fill="{INK}"/>' + T(str(num), x, y + 7, 20, 700, "#ffffff", "middle"))


# ---------------------------------------------------------------- 1. Giải thích
def sheet_explain():
    W, H = 1600, 1080
    b = T("Logo KnowledgeDome — hướng A “Vòm tín hiệu”", 80, 92, 40, 800)
    b += T("Bốn phần hình, hai màu, khối đặc không gradient. Dựng trên lưới 48 × 48, có bản riêng cho cỡ 16 px.",
           80, 134, 21, 400, TEXT2)
    ox, oy, s = 80, 180, 11
    grid = "".join(f'<rect x="{ox + i * 4 * s - 0.5}" y="{oy}" width="1" height="{48 * s}" fill="#dfe3ea"/>'
                   f'<rect x="{ox}" y="{oy + i * 4 * s - 0.5}" width="{48 * s}" height="1" fill="#dfe3ea"/>'
                   for i in range(13))
    b += f'<rect x="{ox}" y="{oy}" width="{48 * s}" height="{48 * s}" fill="{SURF2}"/>' + grid
    b += mark(COLOR, ox, oy, 48 * s)
    b += T("Lưới 48 × 48, ô lưới 4 đơn vị", ox, oy + 48 * s + 32, 18, 400, TEXT3)

    def P(u, v):
        return ox + u * s, oy + v * s

    callouts = [
        (P(24, 11), "Mái vòm", ["Đấu trường, nơi mọi người tụ hội.",
                                 "Khối đặc, khép kín nên đọc được từ xa", "và không lẫn với biểu tượng Wi-Fi."]),
        (P(37.4, 19.8), "Hai vòng sóng", ["Hai khe cung rỗng: tín hiệu từ cú bấm",
                                          "lan tới hệ thống. Máy chủ ghi thứ tự tới",
                                          "từng mili-giây rồi phát tới khán giả."]),
        (P(26.5, 29), "Chấm vàng", ["Cú bấm chuông của thí sinh.",
                                     "Chi tiết duy nhất mang màu vàng sân khấu;",
                                     "khe hở quanh chấm giữ nghĩa khi in một màu."]),
        (P(42, 36.25), "Vạch nền", ["Sân khấu phẳng và cân bằng: mọi thí sinh",
                                     "đứng trên cùng một mặt sàn — công tâm."]),
    ]
    lx, ys = 760, [228, 400, 572, 744]
    for i, ((px_, py_), head, desc) in enumerate(callouts):
        ty = ys[i]
        b += polyline([(px_, py_), (lx - 70, py_), (lx - 40, ty)], 2, INK)
        b += ring(px_, py_, 6, 3, INK, "#ffffff")
        b += badge(i + 1, lx - 17, ty)
        b += T(head, lx + 16, ty + 9, 28, 700)
        b += lines(desc, lx + 16, ty + 44, 20)

    # Hàng dưới: vùng an toàn · kích thước tối thiểu · màu
    top = 870
    b += f'<rect x="80" y="{top - 41}" width="{W - 160}" height="1.5" fill="{LINE}"/>'
    # vùng an toàn
    b += T("Vùng an toàn", 80, top, 24, 700)
    ms, cs = 64, 32
    bx, by = 80 + cs, top + 26 + cs
    b += dashed(80, top + 26, ms + 2 * cs, ms + 2 * cs, 1.5, BLUE)
    b += outline(bx, by, ms, ms, 1, "#c3c9d4")
    b += mark(COLOR, bx, by, ms)
    b += f'<rect x="{bx + ms}" y="{by + ms / 2 - 0.75}" width="{cs}" height="1.5" fill="{BLUE}"/>'
    b += T("x", bx + ms + cs / 2, by + ms / 2 - 6, 15, 700, BLUE, "middle")
    b += lines(["Chừa trống quanh mọi phía", "tối thiểu x = ½ chiều cao", "khung biểu tượng (khung 48)."],
               80 + ms + 2 * cs + 20, top + 52, 18)
    # kích thước tối thiểu
    kx = 560
    b += T("Kích thước tối thiểu", kx, top, 24, 700)
    b += place(favicon_body(), kx, top + 34, 1)
    b += T("16 px — favicon.svg", kx + 30, top + 47, 18, 400, TEXT2)
    b += mark(COLOR, kx, top + 64, 24)
    b += T("24 px — biểu tượng đầy đủ", kx + 30, top + 83, 18, 400, TEXT2)
    hz, hw = horizontal(kx, top + 104, 24)
    b += hz
    b += T("logo ngang cao 24 px", kx + hw + 14, top + 124, 18, 400, TEXT2)
    b += T("In ấn: biểu tượng ≥ 8 mm, logo ngang cao ≥ 8 mm.", kx, top + 166, 18, 400, TEXT3)
    # màu
    cx0 = 1090
    b += T("Màu", cx0, top, 24, 700)
    sw = [(BLUE, "#2457d6", "Xanh chủ đạo"), (BLUE_ON_DARK, "#7aa2ff", "Xanh trên nền tối"),
          (GOLD, "#ffc93c", "Vàng sân khấu — chỉ cho chấm"), (INK, "#1d2129", "Chữ “Knowledge”"),
          (BG_DARK, "#0b0d12", "Nền khối tối")]
    for i, (c, code, name) in enumerate(sw):
        yy = top + 22 + i * 30
        b += framed(cx0, yy, 40, 22, 4, c, LINE, 1)
        b += T(code, cx0 + 54, yy + 17, 17, 600)
        b += T(name, cx0 + 140, yy + 17, 17, 400, TEXT2)
    return doc(W, H, b)


# ---------------------------------------------------------------- 2. Biến thể
def sheet_variants():
    W, H = 1600, 1100
    b = T("Biến thể logo KnowledgeDome", 80, 92, 40, 800)
    b += T("Mỗi biến thể đặt trên nền sáng và nền tối; hàng dưới là kết quả raster thật ở 16, 32, 48 px.",
           80, 134, 21, 400, TEXT2)
    panels = [(80, "#ffffff", False, "Nền sáng"), (820, BG_DARK, True, "Nền tối")]
    for x0, bg, dark, name in panels:
        pw, ph, y0 = 700, 560, 170
        b += framed(x0, y0, pw, ph, 16, bg, LINE)
        fg, fg2 = (INK_ON_DARK, "#a9afbb") if dark else (INK, TEXT2)
        b += T(name, x0 + 32, y0 + 48, 24, 700, fg)
        items = [(mark(ON_DARK if dark else COLOR, x0 + 32, y0 + 80, 128),
                  "logo-mark-on-dark.svg" if False else ("Biểu tượng màu" if not dark else "Biểu tượng màu tối")),
                 (mark(MONO_D if dark else MONO_L, x0 + 272, y0 + 80, 128), "Một màu (currentColor)"),
                 (tile(x0 + 512, y0 + 80, 128), "Khối nền tự chứa")]
        for i, (svgp, lab) in enumerate(items):
            b += svgp
            b += T(lab, x0 + 32 + i * 240 + 64, y0 + 240, 17, 400, fg2, "middle")
        hz, hw = horizontal(x0 + 32, y0 + 300, 88, dark)
        b += hz
        b += T("Logo ngang" + (" — bản nền tối" if dark else ""), x0 + 32, y0 + 420, 17, 400, fg2)
        file_names = (["logo-mark.svg", "logo-mark-mono.svg", "logo-mark-on-dark.svg", "logo-horizontal.svg"]
                      if not dark else ["logo-horizontal-on-dark.svg", "logo-mark-on-dark.svg (dùng cho overlay)"])
        b += lines(file_names, x0 + 32, y0 + 470, 16, 400, fg2, 1.45)
    # hàng thu nhỏ thật
    y1 = 790
    b += T("Thu nhỏ thực tế", 80, y1, 24, 700)
    b += T("Bên trái: cỡ thật. Bên phải: phóng 8 lần bản 16 px để soi từng điểm ảnh.", 80, y1 + 34, 18, 400, TEXT2)
    for x0, bg, dark in [(80, "#ffffff", False), (820, BG_DARK, True)]:
        yb = y1 + 56
        b += framed(x0, yb, 700, 190, 16, bg, LINE)
        fg2 = "#a9afbb" if dark else TEXT2
        col = ON_DARK if dark else COLOR
        b += place(favicon_body(dark), x0 + 32, yb + 64, 1)
        b += mark(col, x0 + 72, yb + 48, 32)
        b += mark(col, x0 + 128, yb + 40, 48)
        if dark:
            b += tile(x0 + 200, yb + 40, 48)
        b += T("16", x0 + 40, yb + 124, 15, 400, fg2, "middle")
        b += T("32", x0 + 88, yb + 124, 15, 400, fg2, "middle")
        b += T("48", x0 + 152, yb + 124, 15, 400, fg2, "middle")
        if dark:
            b += T("48", x0 + 224, yb + 124, 15, 400, fg2, "middle")
        b += pixels(favicon_body(dark), 16, 16, x0 + 300, yb + 23, 9, bg)
        b += T("favicon 16 px × 8", x0 + 300 + 72, yb + 178, 15, 400, fg2, "middle")
        b += pixels(mark_a_svg(col), 48, 16, x0 + 500, yb + 23, 9, bg)
        b += T("biểu tượng 48 ép về 16 px", x0 + 500 + 72, yb + 178, 15, 400, fg2, "middle")
    b += T("Ép biểu tượng đầy đủ về 16 px làm hai khe sóng nhoè — vì vậy dưới 24 px luôn dùng favicon.svg.",
           80, 1072, 18, 400, TEXT3)
    return doc(W, H, b)


# ---------------------------------------------------------------- 3. Concept
def sheet_concepts():
    W, H = 1600, 960
    b = T("Ba hướng concept logo KnowledgeDome", 80, 92, 40, 800)
    b += T("Cùng lưới 48 × 48, cùng hai màu. Hướng A được khuyến nghị và đã hoàn thiện thành bộ biến thể.",
           80, 134, 21, 400, TEXT2)
    cards = [
        ("A. Vòm tín hiệu", "Khuyến nghị", mark_a_svg(COLOR),
         ["Nửa vòm đặc trên vạch sân khấu; chấm vàng ở", "tâm đáy, hai khe sóng toả ra trong vòm."],
         ["Mái vòm = đấu trường, chấm = cú bấm chuông,", "sóng = tín hiệu tới hệ thống."],
         ["Gần icon Wi-Fi. Giảm nhờ vòm khép kín,", "vạch nền phẳng và chấm vàng."]),
        ("B. Đỉnh trong vòm", "Rủi ro cao", concept_b(BLUE, GOLD),
         ["Viền vòm mở, bên trong bốn bậc đi lên;", "bậc cao nhất chạm đỉnh vòm."],
         ["Bốn bậc = bốn vòng thi, vươn lên", "dưới một mái chung."],
         ["Motif “lên đỉnh” gợi chương trình của", "đài; bậc thang cũng giống cột sóng điện thoại."]),
        ("C. Ô chữ lật", "Phương án phụ", concept_c(BLUE, GOLD),
         ["Chữ K dựng từ lưới ô 3 × 3 (ô trống tô nhạt),", "hàng trên cong thành vòm; ô giữa lật vàng."],
         ["Ô kín = đề giữ kín, ô lật = khoảnh khắc", "công bố đáp án đúng mốc."],
         ["Lưới ô phổ biến ở game chữ; ở 16 px", "ô dễ dính nhau, chữ K khó nhận."]),
    ]
    cw, gap, y0 = 460, 30, 170
    for i, (title, tag, body, shape, mean, risk) in enumerate(cards):
        x0 = 80 + i * (cw + gap)
        hi = i == 0
        b += framed(x0, y0, cw, 740, 16, "#ffffff", BLUE if hi else LINE, 3 if hi else 1.5)
        b += f'<rect x="{x0 + 30}" y="{y0 + 30}" width="{cw - 60}" height="300" rx="12" fill="{SURF2}"/>'
        b += place(body, x0 + (cw - 264) / 2, y0 + 48, 264 / 48)
        b += T(title, x0 + 30, y0 + 376, 28, 800)
        tag_fill, tag_text = (BLUE, "#ffffff") if hi else ("#eef0f4", TEXT2)
        tw = 22 + len(tag) * 9.5
        b += f'<rect x="{x0 + cw - 30 - tw}" y="{y0 + 352}" width="{n(tw)}" height="32" rx="16" fill="{tag_fill}"/>'
        b += T(tag, x0 + cw - 30 - tw / 2, y0 + 374, 16, 600, tag_text, "middle")
        b += T("Hình", x0 + 30, y0 + 420, 17, 700, TEXT3)
        b += lines(shape, x0 + 30, y0 + 446, 18)
        b += T("Ý nghĩa", x0 + 30, y0 + 510, 17, 700, TEXT3)
        b += lines(mean, x0 + 30, y0 + 536, 18)
        b += T("Rủi ro", x0 + 30, y0 + 600, 17, 700, TEXT3)
        b += lines(risk, x0 + 30, y0 + 626, 18)
        sy = y0 + 668
        b += place(body, x0 + 30, sy + 16, 16 / 48)
        b += place(body, x0 + 58, sy + 8, 32 / 48)
        b += place(body, x0 + 102, sy, 1)
        b += T("16 · 32 · 48 px", x0 + 166, sy + 30, 16, 400, TEXT3)
    return doc(W, H, b)


def render(name, content):
    svg_path = os.path.join(OUT, f"{name}.svg")
    with open(svg_path, "w", encoding="utf-8") as f:
        f.write(content)
    subprocess.run(["magick", "-density", "384", f"MSVG:{svg_path}", "-flatten", "-filter", "Box",
                    "-resize", "25%", "-strip",
                    "-depth", "8", os.path.join(OUT, f"{name}.png")], check=True)


if __name__ == "__main__":
    render("logo-giai-thich", sheet_explain())
    render("logo-bien-the", sheet_variants())
    render("logo-concept", sheet_concepts())
