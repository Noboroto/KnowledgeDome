"""Chuyển chuỗi thành outline SVG path bằng fontTools (Be Vietnam Pro), có kerning GPOS PairPos."""
import os
from functools import lru_cache
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONT_DIR = os.path.join(os.path.dirname(__file__), "fonts")
WEIGHTS = {400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold"}


def _ntos(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


class Face:
    def __init__(self, weight):
        self.f = TTFont(os.path.join(FONT_DIR, f"BeVietnamPro-{WEIGHTS[weight]}.ttf"))
        self.upm = self.f["head"].unitsPerEm
        self.cmap = self.f.getBestCmap()
        self.gs = self.f.getGlyphSet()
        self.hmtx = self.f["hmtx"]
        self.cap = self.f["OS/2"].sCapHeight
        self._pairs = self.f["GPOS"].table.LookupList.Lookup
        self.kern = lru_cache(maxsize=None)(self._kern)

    def _kern(self, left, right):
        for lk in self._pairs:
            if lk.LookupType != 2:
                continue
            for st in lk.SubTable:
                if left not in st.Coverage.glyphs:
                    continue
                if st.Format == 1:
                    ps = st.PairSet[st.Coverage.glyphs.index(left)]
                    for rec in ps.PairValueRecord:
                        if rec.SecondGlyph == right:
                            return getattr(rec.Value1, "XAdvance", 0) or 0
                elif st.Format == 2:
                    c1 = st.ClassDef1.classDefs.get(left, 0)
                    c2 = st.ClassDef2.classDefs.get(right, 0)
                    v = st.Class1Record[c1].Class2Record[c2].Value1
                    adv = getattr(v, "XAdvance", 0) if v is not None else 0
                    if adv:
                        return adv
        return 0

    def glyph(self, ch):
        return self.cmap[ord(ch)]


_faces = {}


def face(weight):
    if weight not in _faces:
        _faces[weight] = Face(weight)
    return _faces[weight]


def measure(text, weight, size, tracking=0.0):
    fc = face(weight)
    s = size / fc.upm
    w, prev = 0.0, None
    for ch in text:
        g = fc.glyph(ch)
        if prev:
            w += fc.kern(prev, g) * s
        w += fc.hmtx[g][0] * s + tracking * size
        prev = g
    return w - (tracking * size if text else 0)


def text_d(text, weight, size, x, y, anchor="start", tracking=0.0):
    """Trả về (path d, bề rộng). y là baseline."""
    fc = face(weight)
    s = size / fc.upm
    width = measure(text, weight, size, tracking)
    if anchor == "middle":
        x -= width / 2
    elif anchor == "end":
        x -= width
    pen = SVGPathPen(fc.gs, ntos=_ntos)
    cur, prev = x, None
    for ch in text:
        g = fc.glyph(ch)
        if prev:
            cur += fc.kern(prev, g) * s
        if ch != " ":
            fc.gs[g].draw(TransformPen(pen, (s, 0, 0, -s, cur, y)))
        cur += fc.hmtx[g][0] * s + tracking * size
        prev = g
    return pen.getCommands(), width
