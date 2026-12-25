"""Draw assets/svg/stack.svg, the layered platform illustration of the home page and share image.

Usage (from the repository root):  python tools/stack/build.py
Each layer is an isometric plate; its right corner lines up with a label (params.homeStack).
"""
import pathlib

OUT = pathlib.Path(__file__).resolve().parents[2] / "assets" / "svg" / "stack.svg"
S = 19.0            # pixels per unit
N = 10              # plate size in units
GAP = 82 / S        # distance between plates
T = 0.62            # plate thickness
W, H = 372, 600
CX, CY = 170, 388   # screen position of the back corner of the lowest plate


def pt(x, y, z):
    return f"{CX + (x - y) * 0.866 * S:.1f},{CY + (x + y) * 0.5 * S - z * S:.1f}"


def poly(points, fill, extra=""):
    return f'<polygon points="{" ".join(pt(*p) for p in points)}" fill="{fill}"{extra}/>'


def box(x, y, z, w, d, h, c):
    """Box with its base at z. c = (top, left face, right face)."""
    X, Y, Z = x + w, y + d, z + h
    return (poly([(x, Y, z), (X, Y, z), (X, Y, Z), (x, Y, Z)], c[1])
            + poly([(X, y, z), (X, Y, z), (X, Y, Z), (X, y, Z)], c[2])
            + poly([(x, y, Z), (X, y, Z), (X, Y, Z), (x, Y, Z)], c[0]))


def line(points, color, width):
    return (f'<polyline points="{" ".join(pt(*p) for p in points)}" fill="none" stroke="{color}" '
            f'stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>')


def edge(step, start=0.7, end=9.0):
    """Positions along the two visible edges, back to front."""
    out, v = [], start
    while v < end - 0.5:
        out += [(v, end - 0.6), (end - 0.6, v)]
        v += step
    return out + [(end - 0.6, end - 0.6)]


def servers(z):
    c = ("#4a85b5", "#2c608a", "#214f73")
    s = ""
    for x, y in edge(1.95):
        s += box(x, y, z, 1.25, 1.25, 1.9, c)
        for k in (0.55, 1.0, 1.45):
            s += line([(x + 0.25, y + 1.25, z + k), (x + 0.75, y + 1.25, z + k)], "#8fd3ff", 1.6)
            s += line([(x + 1.25, y + 0.3, z + k), (x + 1.25, y + 0.42, z + k)], "#62e0ad", 2.2)
    return s


def pods(z):
    s = ""
    for i, (x, y) in enumerate(edge(1.55)):
        c = ("#ffffff", "#c6e9fd", "#a5daf8") if i % 5 in (1, 4) else ("#a9e4ff", "#82d4fb", "#6ac6f2")
        s += box(x, y, z, 1.0, 1.0, 1.0, c)
    return s


def delivery(z):
    s = line([(0.6, 8.9, z), (8.9, 8.9, z), (8.9, 0.6, z)], "#ffffff", 3)
    for x, y in [(1.4, 8.4), (8.4, 1.4), (4.0, 8.4), (8.4, 4.0), (6.4, 8.4), (8.4, 6.4), (8.4, 8.4)]:
        s += box(x, y, z, 1.0, 1.0, 0.45, ("#ffffff", "#d3eeff", "#b7e2fb"))
    return s


def wall(z):
    c = ("#d9fbec", "#a5efcf", "#86e0ba")
    s = ""
    for v in (0.5, 2.6, 4.7, 6.8):
        s += box(v, 9.0, z, 1.7, 0.45, 1.25, c) + box(9.0, v, z, 0.45, 1.7, 1.25, c)
    return s + box(8.75, 8.75, z, 0.85, 0.85, 1.75, ("#ffffff", "#c4f5e0", "#a2e9cc"))


def charts(z):
    s = ""
    for k in range(1, 5):
        s += line([(k * 2, 0.6, z), (k * 2, 9.4, z)], "#e3f3fb", 1.2) + line([(0.6, k * 2, z), (9.4, k * 2, z)], "#e3f3fb", 1.2)
    for i, h in enumerate((1.0, 1.7, 1.3, 2.4, 3.3)):
        s += box(0.9 + i * 1.75, 2.2, z, 1.05, 1.05, h, ("#cfedff", "#aadfff", "#8fd2fb"))
    for i, h in enumerate((0.7, 1.2, 2.0, 1.5, 2.6)):
        c = ("#7ff0c2", "#48cf9b", "#35b584") if i == 4 else ("#6ed0ff", "#0099e5", "#0079b5")
        s += box(0.9 + i * 1.75, 6.2, z, 1.05, 1.05, h, c)
    return s


LAYERS = [
    (("#1c4b70", "#113450", "#0b263c"), servers),
    (("#0099e5", "#0079b5", "#006497"), pods),
    (("#86d9fe", "#63c4f0", "#50afdc"), delivery),
    (("#5fdcaa", "#3fc190", "#30a77a"), wall),
    (("#ffffff", "#d3edfb", "#b9dff3"), charts),
]

svg = [f'<svg class="stack__art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" aria-hidden="true" focusable="false">']
# Floor: outline of the area the platform stands on.
for m in (0.55, 1.1):
    svg.append(f'<polygon class="stack__floor" points="{" ".join(pt(*p) for p in [(-m, -m, -0.5), (N + m, -m, -0.5), (N + m, N + m, -0.5), (-m, N + m, -0.5)])}"/>')
rows = []
for i, (color, draw) in enumerate(LAYERS):
    z = i * GAP
    y = CY + N * 0.5 * S - (z + T / 2) * S
    x = CX + N * 0.866 * S
    rows.append(round(100 * y / H, 2))
    svg.append(f'<path class="stack__lead" d="M{x + 7:.1f} {y:.1f}H{W}"/>')
    svg.append(f'<g class="stack__layer">{box(0, 0, z, N, N, T, color)}{draw(z + T)}</g>')
svg.append("</svg>")
OUT.write_text("".join(svg) + "\n", encoding="utf8", newline="\n")
print(f"Wrote {OUT.name}: {OUT.stat().st_size // 1024} KB; label positions from bottom: {rows}")
