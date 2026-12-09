"""Sinh bộ logo KnowledgeDome vào public/assets/brand/."""
import os
from kd_geom import mark_a_svg, A48, A16, concept_b, concept_c, rrect, n
from kd_text import text_d

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "public", "assets", "brand")
os.makedirs(os.path.join(ROOT, "concepts"), exist_ok=True)

BLUE, BLUE_DARK_BG, BLUE_ON_DARK = "#2457d6", "#224db9", "#7aa2ff"
GOLD = "#ffc93c"
INK, INK_ON_DARK, BG_DARK, TILE_EDGE = "#1d2129", "#e7e9ee", "#0b0d12", "#3d507d"

TILE_FIT = "translate(24 24) scale(0.74) translate(-24 -23.75)"


def svg(vb_w, vb_h, title, body, extra=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n(vb_w)} {n(vb_h)}" '
            f'width="{n(vb_w)}" height="{n(vb_h)}" role="img" aria-label="{title}"{extra}>'
            f'<title>{title}</title>{body}</svg>\n')


def write(rel, content):
    with open(os.path.join(ROOT, rel), "w", encoding="utf-8") as f:
        f.write(content)


def tile_dark():
    # Viền đặc thay cho stroke: #3d507d = #7aa2ff phủ 45% lên #0b0d12.
    return (f'<path fill="{TILE_EDGE}" d="{rrect(0, 0, 48, 48, 11)}"/>'
            f'<path fill="{BG_DARK}" d="{rrect(1.5, 1.5, 45, 45, 9.5)}"/>')


COLOR = dict(dome=BLUE, stage=BLUE, dot=GOLD)
ON_DARK = dict(dome=BLUE_ON_DARK, stage=BLUE_ON_DARK, dot=GOLD)
MONO = dict(dome="currentColor", stage="currentColor", dot="currentColor")


def wordmark(x, colors, size=24, baseline=31):
    d1, w1 = text_d("Knowledge", 600, size, x, baseline)
    d2, w2 = text_d("Dome", 800, size, x + w1, baseline)
    body = f'<path fill="{colors[0]}" d="{d1}"/><path fill="{colors[1]}" d="{d2}"/>'
    return body, x + w1 + w2


def main():
    write("logo-mark.svg", svg(48, 48, "KnowledgeDome", mark_a_svg(COLOR)))
    write("logo-mark-mono.svg", svg(48, 48, "KnowledgeDome", mark_a_svg(MONO)))
    write("logo-mark-on-dark.svg",
          svg(48, 48, "KnowledgeDome", tile_dark() + mark_a_svg(ON_DARK, transform=TILE_FIT)))

    body, right = wordmark(60, (INK, BLUE))
    write("logo-horizontal.svg", svg(right + 1, 48, "KnowledgeDome", mark_a_svg(COLOR) + body))
    body, right = wordmark(60, (INK_ON_DARK, BLUE_ON_DARK))
    write("logo-horizontal-on-dark.svg",
          svg(right + 1, 48, "KnowledgeDome", mark_a_svg(ON_DARK) + body))

    fav = (f'<style>.d{{fill:{BLUE}}}.a{{fill:{GOLD}}}'
           f'@media (prefers-color-scheme:dark){{.d{{fill:{BLUE_ON_DARK}}}}}</style>')
    from kd_geom import mark_a
    p = mark_a(A16)
    fav += (f'<path class="d" fill-rule="evenodd" d="{p["dome"]}"/>'
            f'<path class="d" d="{p["stage"]}"/><path class="a" d="{p["dot"]}"/>')
    write("favicon.svg", svg(16, 16, "KnowledgeDome", fav))

    write("concepts/concept-a.svg", svg(48, 48, "Concept A — Vòm tín hiệu", mark_a_svg(COLOR)))
    write("concepts/concept-b.svg", svg(48, 48, "Concept B — Đỉnh trong vòm", concept_b(BLUE, GOLD)))
    write("concepts/concept-c.svg", svg(48, 48, "Concept C — Ô chữ lật", concept_c(BLUE, GOLD)))


if __name__ == "__main__":
    main()
