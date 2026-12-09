"""Hình học logo KnowledgeDome — hướng A (Vòm tín hiệu) và hai concept B, C."""
import math
import re


def n(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def pt(cx, cy, r, a):
    t = math.radians(a)
    return cx + r * math.cos(t), cy - r * math.sin(t)


def groove(cx, cy, rc, w, a1, a2):
    """Cung rỗng đầu tròn, góc tính ngược chiều kim đồng hồ từ trục +x (y hướng lên)."""
    ro, ri, h = rc + w / 2, rc - w / 2, w / 2
    o1, o2 = pt(cx, cy, ro, a1), pt(cx, cy, ro, a2)
    i1, i2 = pt(cx, cy, ri, a1), pt(cx, cy, ri, a2)
    large = 1 if (a2 - a1) > 180 else 0
    return (
        f"M{n(o1[0])} {n(o1[1])}A{n(ro)} {n(ro)} 0 {large} 0 {n(o2[0])} {n(o2[1])}"
        f"A{n(h)} {n(h)} 0 0 0 {n(i2[0])} {n(i2[1])}"
        f"A{n(ri)} {n(ri)} 0 {large} 1 {n(i1[0])} {n(i1[1])}"
        f"A{n(h)} {n(h)} 0 0 0 {n(o1[0])} {n(o1[1])}Z"
    )


def rrect(x, y, w, h, r):
    return (
        f"M{n(x + r)} {n(y)}H{n(x + w - r)}A{n(r)} {n(r)} 0 0 1 {n(x + w)} {n(y + r)}"
        f"V{n(y + h - r)}A{n(r)} {n(r)} 0 0 1 {n(x + w - r)} {n(y + h)}"
        f"H{n(x + r)}A{n(r)} {n(r)} 0 0 1 {n(x)} {n(y + h - r)}"
        f"V{n(y + r)}A{n(r)} {n(r)} 0 0 1 {n(x + r)} {n(y)}Z"
    )


# ---- Hướng A, lưới 48 ----
A48 = dict(cx=24, cy=31, R=22, notch=8.5, dot=5.5,
           grooves=[(12.5, 2, 26, 154), (17.5, 2, 32, 148)],
           stage=(2, 34, 44, 4.5))
# ---- Hướng A, favicon lưới 16 (bỏ khe sóng để mọi nét ≥ 2px) ----
A16 = dict(cx=8, cy=10, R=7, notch=4, dot=2.5, grooves=[], stage=(1, 11, 14, 2))


def mark_a(p):
    cx, cy, R, rn, rd = p["cx"], p["cy"], p["R"], p["notch"], p["dot"]
    dome = (f"M{n(cx - R)} {n(cy)}A{n(R)} {n(R)} 0 0 1 {n(cx + R)} {n(cy)}"
            f"H{n(cx + rn)}A{n(rn)} {n(rn)} 0 0 0 {n(cx - rn)} {n(cy)}Z")
    for rc, w, a1, a2 in p["grooves"]:
        dome += groove(cx, cy, rc, w, a1, a2)
    dot = f"M{n(cx - rd)} {n(cy)}A{n(rd)} {n(rd)} 0 0 1 {n(cx + rd)} {n(cy)}Z"
    sx, sy, sw, sh = p["stage"]
    stage = rrect(sx, sy, sw, sh, sh / 2)
    return {"dome": dome, "stage": stage, "dot": dot}


def mark_a_svg(colors, p=A48, transform=None):
    """colors: dict dome, stage, dot. Trả về <g> chèn được."""
    d = mark_a(p)
    tr = f' transform="{transform}"' if transform else ""
    return (f'<g{tr}><path fill="{colors["dome"]}" fill-rule="evenodd" d="{d["dome"]}"/>'
            f'<path fill="{colors["stage"]}" d="{d["stage"]}"/>'
            f'<path fill="{colors["dot"]}" d="{d["dot"]}"/></g>')


# ---- Concept B: Đỉnh trong vòm (lưới 48) ----
def concept_b(blue, gold):
    cx, cy, R, sw = 24, 35, 20, 4
    out = f'<path fill="{blue}" d="{groove(cx, cy, R, sw, 6, 174)}"/>'
    inner_top = cy - (R - sw / 2)
    for i in range(4):
        x = 7 + i * 5
        top = cy - (inner_top and (cy - inner_top)) * (i + 1) / 4
        col = gold if i == 3 else blue
        out += f'<path fill="{col}" d="{rrect(x, top, 4, cy - top, 1)}"/>'
    return out


# ---- Concept C: Ô chữ lật (lưới 48) ----
def concept_c(blue, gold, tint="#d3def8"):
    """Lưới 3×3: sáu ô đặc vẽ chữ K, ba ô trống tô nhạt để giữ trọn hình vòm của lưới."""
    cell, gap, x0, y0 = 12, 3, 3, 4.5
    big_cy, big_r = 45, 40.5  # cung vòm cắt mép trên hàng đầu
    k_cells = {(0, 0), (0, 1), (0, 2), (1, 1), (2, 0), (2, 2)}
    out = ""
    for c, r in [(c, r) for r in range(3) for c in range(3)]:
        x, y = x0 + c * (cell + gap), y0 + r * (cell + gap)
        col = gold if (c, r) == (1, 1) else (blue if (c, r) in k_cells else tint)
        if r == 0:
            def ytop(xx):
                return big_cy - math.sqrt(big_r ** 2 - (xx - 24) ** 2)
            yl, yr = ytop(x), ytop(x + cell)
            rr = 2
            d = (f"M{n(x)} {n(yl)}A{big_r} {big_r} 0 0 1 {n(x + cell)} {n(yr)}"
                 f"V{n(y + cell - rr)}A{rr} {rr} 0 0 1 {n(x + cell - rr)} {n(y + cell)}"
                 f"H{n(x + rr)}A{rr} {rr} 0 0 1 {n(x)} {n(y + cell - rr)}Z")
            out += f'<path fill="{col}" d="{d}"/>'
        else:
            out += f'<path fill="{col}" d="{rrect(x, y, cell, cell, 2)}"/>'
    return out


_TOK = re.compile(r"[MLHVAZQCST]|-?\d*\.?\d+(?:e-?\d+)?", re.I)


def xform_d(d, s, ox, oy):
    """Co giãn đều + tịnh tiến một path toạ độ tuyệt đối (M L H V A Q C S T Z)."""
    toks, out, i, cmd = _TOK.findall(d), [], 0, None
    while i < len(toks):
        t = toks[i]
        if t.isalpha():
            cmd = t.upper()
            out.append(cmd)
            i += 1
            continue
        if cmd in ("M", "L", "Q", "C", "S", "T"):
            out.append(f"{n(float(t) * s + ox)} {n(float(toks[i + 1]) * s + oy)}"); i += 2
        elif cmd == "H":
            out.append(n(float(t) * s + ox)); i += 1
        elif cmd == "V":
            out.append(n(float(t) * s + oy)); i += 1
        elif cmd == "A":
            rx, ry, rot, la, sw, x, y = toks[i:i + 7]
            out.append(f"{n(float(rx) * s)} {n(float(ry) * s)} {rot} {la} {sw} "
                       f"{n(float(x) * s + ox)} {n(float(y) * s + oy)}"); i += 7
        else:
            raise ValueError(cmd)
    return " ".join(out)


def xform_fragment(frag, s, ox, oy):
    return re.sub(r'd="([^"]+)"', lambda m: f'd="{xform_d(m.group(1), s, ox, oy)}"', frag)
