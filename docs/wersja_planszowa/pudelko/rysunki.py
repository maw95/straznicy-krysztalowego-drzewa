#!/usr/bin/env python3
"""Builds the illustrated box assembly guide (A4, Polish) as HTML with inline SVG.

Usage: python3 rysunki.py out.html   (dimensions follow step 8 of PLAN_KROK_PO_KROKU.md)
"""
import math
import sys

WOOD, BIRCH, STICK, FOAM = "#ecd3a4", "#d9b77e", "#b98a4e", "#5a5a62"
NEW, INK, DIM, PAPER = "#e8894a", "#3a2a18", "#1f5f99", "#fffdf8"


def svg(w, h, body, width="100%"):
    return f'<svg viewBox="0 0 {w} {h}" width="{width}" xmlns="http://www.w3.org/2000/svg">{body}</svg>'


def rect(x, y, w, h, fill, extra=""):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}" stroke="{INK}" stroke-width="0.8" {extra}/>'


def text(x, y, s, size=11, anchor="middle", color=INK, weight="normal", extra=""):
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" text-anchor="{anchor}" fill="{color}" '
            f'font-weight="{weight}" {extra}>{s}</text>')


def line(x1, y1, x2, y2, color=INK, width=0.8, extra=""):
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{color}" stroke-width="{width}" {extra}/>'


def hdim(x1, x2, y, label):
    ticks = "".join(line(x, y - 4, x, y + 4, DIM) for x in (x1, x2))
    return line(x1, y, x2, y, DIM) + ticks + text((x1 + x2) / 2, y - 3, label, 10, color=DIM, weight="bold")


def vdim(y1, y2, x, label):
    ticks = "".join(line(x - 4, y, x + 4, y, DIM) for y in (y1, y2))
    mid = (y1 + y2) / 2
    return (line(x, y1, x, y2, DIM) + ticks +
            text(x - 3, mid, label, 10, color=DIM, weight="bold", extra=f'transform="rotate(-90 {x - 3:.1f} {mid:.1f})"'))


def badge(x, y, label):
    return f'<circle cx="{x}" cy="{y}" r="10" fill="{PAPER}" stroke="{INK}"/>' + text(x, y + 4, label, 11, weight="bold")


# ---------- isometric ----------
C, S = math.cos(math.radians(30)), math.sin(math.radians(30))


def iso(x, y, z, ox, oy, k):
    return ox + (x - y) * C * k, oy + (x + y) * S * k - z * k


def shade(color, f):
    r, g, b = (int(color[i:i + 2], 16) for i in (1, 3, 5))
    return "#%02x%02x%02x" % (int(r * f), int(g * f), int(b * f))


def box(x, y, z, dx, dy, dz, color, o):
    def face(pts, f):
        d = " ".join("%.1f,%.1f" % iso(*p, *o) for p in pts)
        return f'<polygon points="{d}" fill="{shade(color, f)}" stroke="{INK}" stroke-width="0.6"/>'

    top = face([(x, y, z + dz), (x + dx, y, z + dz), (x + dx, y + dy, z + dz), (x, y + dy, z + dz)], 1.0)
    front = face([(x, y + dy, z), (x + dx, y + dy, z), (x + dx, y + dy, z + dz), (x, y + dy, z + dz)], 0.88)
    side = face([(x + dx, y, z), (x + dx, y + dy, z), (x + dx, y + dy, z + dz), (x + dx, y, z + dz)], 0.74)
    return front + side + top


def exploded():
    o = (300, 395, 0.9)
    s = ""
    # A: bottom
    s += box(0, 0, -70, 336, 256, 4, BIRCH, o)
    # walls, back first: B long, C short
    s += box(0, 0, 0, 336, 3, 155, WOOD, o)
    s += box(3, 3, 38, 0.1, 250, 0.1, WOOD, o)
    s += box(0, 3, 0, 3, 250, 155, WOOD, o)
    s += box(13, 3, 38, 310, 10, 10, STICK, o)
    s += box(3, 3, 0, 10, 10, 155, STICK, o) + box(323, 3, 0, 10, 10, 155, STICK, o)
    s += box(3, 243, 0, 10, 10, 155, STICK, o) + box(323, 243, 0, 10, 10, 155, STICK, o)
    s += box(13, 243, 38, 310, 10, 10, STICK, o)
    s += box(333, 3, 0, 3, 250, 155, WOOD, o)
    s += box(0, 253, 0, 336, 3, 155, WOOD, o)
    # F shelf, lifted out
    s += box(4.5, 4.5, 215, 327, 247, 3, WOOD, o)
    # lid: frame, rims, plate
    z = 290
    s += box(-0.5, -0.5, z, 343, 3, 30, WOOD, o) + box(-0.5, 2.5, z, 3, 257, 30, WOOD, o)
    s += box(2.5, 2.5, z + 20, 337, 10, 10, STICK, o) + box(2.5, 12.5, z + 20, 10, 237, 10, STICK, o)
    s += box(329.5, 12.5, z + 20, 10, 237, 10, STICK, o) + box(2.5, 249.5, z + 20, 337, 10, 10, STICK, o)
    s += box(339.5, 2.5, z, 3, 257, 30, WOOD, o) + box(-0.5, 259.5, z, 343, 3, 30, WOOD, o)
    s += box(-0.5, -0.5, z + 62, 343, 263, 3, WOOD, o)
    for letter, pt in (("A", (336, 256, -70)), ("B", (60, 256, 30)), ("C", (336, 70, 40)), ("D", (336, 250, 150)),
                       ("H", (250, 13, 48)), ("F", (336, 20, 218)), ("I", (339, 40, 320)), ("J", (343, 140, 300)),
                       ("K", (170, 263, 300)), ("G", (343, 0, 355))):
        px, py = iso(*pt, *o)
        s += line(px, py, px + 30, py - 6) + badge(px + 40, py - 8, letter)
    return svg(680, 760, s, "88%")


# ---------- flat drawings ----------
def sticks():
    plans = [("1", [337, 337, 310, 155]), ("2", [337, 337, 310, 155]), ("3", [337, 337, 310, 155]),
             ("4", [310, 310, 310, 155]), ("5", [237, 237, 237, 237, 155]), ("6", [237, 237, 155, 155, 155, 155]),
             ("7", [155, 155, 155])]
    s, k = "", 0.5
    for i, (name, parts) in enumerate(plans):
        y, x = 8 + i * 27, 28
        s += text(14, y + 13, name, 11, weight="bold")
        s += rect(x, y, 1200 * k, 18, "#f1ece2", 'stroke-dasharray="3 3"')
        for p in parts:
            s += rect(x, y, p * k, 18, STICK) + text(x + p * k / 2, y + 13, str(p), 11, color="#fff", weight="bold")
            x += p * k + 2
    return svg(640, 200, s)


def bottom_and_rims():
    k = 0.42
    s = rect(10, 20, 500 * k, 500 * k, BIRCH)
    s += rect(10, 20, 336 * k, 256 * k, "#f3dcae", 'stroke-dasharray="6 3"')
    s += text(10 + 168 * k, 20 + 128 * k, "dno 336 × 256", 12, weight="bold")
    s += text(10 + 250 * k, 14, "formatka brzozowa 4 mm, 500 × 500", 11)
    s += hdim(10, 10 + 336 * k, 20 + 256 * k + 16, "336") + vdim(20, 20 + 256 * k, 10 + 336 * k + 16, "256")
    for x0, w in ((265, 343), (440, 257)):
        s += rect(x0, 20, w * k, 200 * k, WOOD)
        for i in range(1, 7):
            s += line(x0, 20 + i * 30 * k, x0 + w * k, 20 + i * 30 * k, "#c0392b", 1, 'stroke-dasharray="5 3"')
        for i in range(6):
            s += text(x0 + w * k / 2, 20 + i * 30 * k + 10, "rant 30", 9)
        s += hdim(x0, x0 + w * k, 20 + 200 * k + 16, str(w))
    s += text(340, 14, "pas 343 × 200", 11) + text(494, 14, "pas 257 × 200", 11)
    return svg(580, 250, s)


def long_wall():
    k, x0, y0 = 1.5, 50, 30
    X, Y = lambda mm: x0 + mm * k, lambda up: y0 + (155 - up) * k
    s = rect(X(0), Y(155), 336 * k, 155 * k, WOOD)
    for px in (3, 323):
        s += rect(X(px), Y(155), 10 * k, 155 * k, NEW)
    s += rect(X(13), Y(48), 310 * k, 10 * k, NEW)
    s += text(X(168), Y(41), "szyna 310 (H) — GÓRA szyny na wys. 48", 11, weight="bold")
    s += text(X(168), Y(100), "ścianka długa (B), widok od środka", 13)
    s += text(X(168), Y(8), "dolna krawędź ↓", 10)
    s += hdim(X(0), X(336), Y(0) + 34, "336") + vdim(Y(155), Y(0), 26, "155")
    s += hdim(X(0), X(3), Y(155) - 8, "") + text(X(3) + 4, Y(155) - 12, "3 mm od końca", 10, "start", DIM, "bold")
    s += vdim(Y(38), Y(0), X(60), "38") + vdim(Y(48), Y(0), X(260), "48")
    return svg(580, 310, s)


def body_top():
    k, x0, y0 = 1.25, 70, 30
    X, Y = lambda mm: x0 + mm * k, lambda mm: y0 + mm * k
    s = rect(X(0), Y(0), 336 * k, 256 * k, "#f6ecd6")
    for y in (0, 253):
        s += rect(X(0), Y(y), 336 * k, 3 * k, WOOD)
    for x in (0, 333):
        s += rect(X(x), Y(3), 3 * k, 250 * k, NEW)
    for x in (3, 323):
        for y in (3, 243):
            s += rect(X(x), Y(y), 10 * k, 10 * k, STICK)
    for y in (3, 243):
        s += rect(X(13), Y(y), 310 * k, 10 * k, STICK, 'opacity="0.75"')
    s += rect(X(13), Y(13), 310 * k, 230 * k, "none", f'stroke-dasharray="7 4" style="stroke:{DIM}"')
    s += text(X(168), Y(120), "segregator 310 × 230", 13, color=DIM, weight="bold")
    s += text(X(168), Y(135), "mieści się na styk między słupkami", 11, color=DIM)
    s += text(X(168), Y(30), "B (długa)", 12) + text(X(168), Y(232), "B (długa)", 12)
    s += text(X(28), Y(128), "C", 14, weight="bold") + text(X(308), Y(128), "C", 14, weight="bold")
    s += hdim(X(0), X(336), Y(256) + 24, "336 na zewnątrz (330 w środku)")
    s += vdim(Y(0), Y(256), X(0) - 16, "256 na zewnątrz") + vdim(Y(3), Y(253), X(336) + 24, "250")
    return svg(580, 390, s)


def lid_underside():
    k, x0, y0 = 1.15, 60, 26
    X, Y = lambda mm: x0 + mm * k, lambda mm: y0 + mm * k
    s = rect(X(0), Y(0), 343 * k, 263 * k, WOOD)
    for y in (0, 260):
        s += rect(X(0), Y(y), 343 * k, 3 * k, NEW)
    for x in (0, 340):
        s += rect(X(x), Y(3), 3 * k, 257 * k, NEW)
    for y in (3, 250):
        s += rect(X(3), Y(y), 337 * k, 10 * k, STICK)
    for x in (3, 330):
        s += rect(X(x), Y(13), 10 * k, 237 * k, STICK)
    s += text(X(171), Y(30), "listwa 337", 12) + text(X(171), Y(242), "listwa 337", 12)
    s += text(X(35), Y(135), "237", 12) + text(X(308), Y(135), "237", 12)
    s += text(X(171), Y(125), "wieko (G) od spodu", 14, weight="bold")
    s += text(X(171), Y(142), "ramka z listew cofnięta o 3 mm, na to miejsce idą ranty", 11)
    s += hdim(X(0), X(343), Y(263) + 24, "343") + vdim(Y(0), Y(263), X(0) - 14, "263")
    return svg(520, 370, s)


def lid_section():
    k = 5
    s = rect(30, 20, 60 * k, 3 * k, WOOD) + text(30 + 40 * k, 14, "wieko 3 mm", 11)
    s += rect(30, 20 + 3 * k, 3 * k, 30 * k, NEW) + text(24, 20 + 18 * k, "rant 30", 11, "end")
    s += rect(30 + 3 * k, 20 + 3 * k, 10 * k, 10 * k, STICK) + text(30 + 8 * k, 20 + 8.8 * k, "listwa", 10, color="#fff")
    s += rect(30 + 3.5 * k, 20 + 13 * k, 3 * k, 33 * k, "#f6ecd6")
    s += text(30 + 8 * k, 20 + 42 * k, "← ścianka pudełka (luz ok. 0,5 mm na stronę)", 11, "start")
    s += text(30 + 15 * k, 20 + 9 * k, "← ramka opiera się na górnej krawędzi ścianki", 11, "start")
    s += text(30 + 8 * k, 20 + 26 * k, "rant zachodzi na ściankę na 20 mm", 11, "start")
    return svg(440, 260, f'<g transform="translate(24 0)">{s}</g>', "75%")


def notched(k, x0, y0, w, h, fill):
    n = 10 * k
    w, h = w * k, h * k
    pts = [(n, 0), (w - n, 0), (w - n, n), (w, n), (w, h - n), (w - n, h - n), (w - n, h), (n, h), (n, h - n),
           (0, h - n), (0, n), (n, n)]
    d = " ".join(f"{x0 + x:.1f},{y0 + y:.1f}" for x, y in pts)
    return f'<polygon points="{d}" fill="{fill}" stroke="{INK}"/>'


def shelf_and_foam():
    k = 0.75
    s = notched(k, 20, 26, 327, 247, WOOD) + notched(k, 310, 26, 330, 250, FOAM)
    s += text(20 + 163 * k, 16, "półka (F) 327 × 247", 12, weight="bold")
    s += text(310 + 165 * k, 16, "pianka 330 × 250, 15 gniazd Ø 30", 12, weight="bold")
    s += text(20 + 163 * k, 26 + 120 * k, "4 wycięcia 10 × 10", 12)
    for x in (55, 272):
        s += f'<circle cx="{20 + x * k}" cy="{26 + 123 * k}" r="{15 * k}" fill="{PAPER}" stroke="{INK}" stroke-dasharray="3 2"/>'
    s += text(20 + 163 * k, 26 + 150 * k, "(2 dziury na palce — opcja)", 10)
    for i in range(5):
        for j in range(3):
            s += f'<circle cx="{310 + (45 + i * 60) * k}" cy="{26 + (65 + j * 60) * k}" r="{15 * k}" fill="{PAPER}" stroke="{INK}"/>'
    s += hdim(310 + 45 * k, 310 + 105 * k, 26 + 215 * k, "") + text(310 + 75 * k, 26 + 232 * k, "60 mm", 11, color="#fff", weight="bold")
    return svg(580, 230, s)


def section():
    k, x0, base = 1.6, 60, 290
    Y = lambda up: base - up * k
    W = 250
    s = rect(x0, base, 256 * k, 4 * k, BIRCH)
    for x in (x0, x0 + 253 * k):
        s += rect(x, Y(155), 3 * k, 155 * k, WOOD)
    ix = x0 + 3 * k
    for x in (ix, ix + (W - 10) * k):
        s += rect(x, Y(48), 10 * k, 10 * k, STICK)
    s += rect(ix, Y(11), W * k, 11 * k, FOAM)
    for i in range(3):
        cx = ix + (60 + i * 65) * k
        s += rect(cx - 15 * k, Y(3), 30 * k, 3 * k, "#777") + rect(cx - 8 * k, Y(43), 16 * k, 40 * k, "#8e6fb0")
    s += rect(ix + 1.5 * k, Y(51), (W - 3) * k, 3 * k, WOOD)
    s += rect(ix + 20 * k, Y(101), 210 * k, 50 * k, "#8fae6b") + text(ix + 125 * k, Y(73), "kafelki, karty, tor rund", 12)
    s += rect(ix + 20 * k, Y(107), 210 * k, 6 * k, "#6b4a2f")
    s += rect(ix + 10 * k, Y(137), 230 * k, 30 * k, "#a5433a") + text(ix + 125 * k, Y(119), "segregator z instrukcją", 12, color="#fff")
    rx = x0 + 256 * k + 8
    for up, label in ((11, "pianka 10–12"), (40, "góra szyn 48"), (60, "półka"), (107, "plansza areny"), (155, "góra ścianek 155")):
        s += line(x0 + 256 * k, Y(up), rx + 12, Y(up), DIM, 0.6, 'stroke-dasharray="3 2"')
        s += text(rx + 16, Y(up) + 4, label, 11, "start", DIM)
    return svg(580, 310, s)


def page(title, body):
    return f'<section><h1>{title}</h1>{body}</section>'


PAGES = [
    page("Pudełko — co z czym", exploded() + """
<table><tr><th></th><th>Część</th><th>Na 1 pudełko</th><th>mm</th></tr>
<tr><td>A</td><td>dno (brzoza 4 mm, docinasz)</td><td>1</td><td>336 × 256</td></tr>
<tr><td>B</td><td>ścianka długa</td><td>2</td><td>336 × 155</td></tr>
<tr><td>C</td><td>ścianka krótka</td><td>2</td><td>250 × 155</td></tr>
<tr><td>D</td><td>słupek narożny (listwa)</td><td>4</td><td>155</td></tr>
<tr><td>H</td><td>szyna pod półkę (listwa)</td><td>2</td><td>310</td></tr>
<tr><td>F</td><td>półka</td><td>1</td><td>327 × 247</td></tr>
<tr><td>G</td><td>wieko</td><td>1</td><td>343 × 263</td></tr>
<tr><td>I</td><td>ramka wieka (listwy)</td><td>2 + 2</td><td>337 i 237</td></tr>
<tr><td>J</td><td>rant wieka krótki (tniesz z pasa)</td><td>2</td><td>257 × 30</td></tr>
<tr><td>K</td><td>rant wieka długi (tniesz z pasa)</td><td>2</td><td>343 × 30</td></tr></table>
<p><b>Potrzebne:</b> Wikol, 2 ściski, taśma malarska, nożyk, stalowa linijka, mata, drobna piłka do drewna (najlepiej ze
skrzynką uciosową), papier 120/180/240, ołówek, ekierka, coś ciężkiego (książki), wilgotna szmatka.</p>"""),
    page("Krok 1. Pomiar i cięcie", """
<p><b>Najpierw zmierz</b> wszystkie formatki ze sklepu (tolerancja ±1%) i podpisz je ołówkiem po wewnętrznej stronie: B1, B2, C1, C2…
Pary B i pary C muszą mieć tę samą długość i wysokość — różnice zeszlifuj.</p>
<h2>Listwy: 7 sztuk po 1200 mm (na wszystkie 3 pudełka, bez zapasu)</h2>""" + sticks() + """
<p>Tnij po jednym kawałku, od najdłuższych. Każdy odmierzaj od świeżo uciętego końca; piła idzie <b>obok</b> kreski,
po stronie reszty. Podpisuj kawałki długością.</p>
<h2>Dno i ranty (nożykiem przy linijce)</h2>""" + bottom_and_rims() + """
<p>Wiele lekkich pociągnięć, nie jedno mocne. Brzoza 4 mm pójdzie wolniej (można piłką). Dno utnij dopiero po kroku 3,
obrysowując sklejoną ramę — wtedy błędy cięcia w sklepie nie mają znaczenia.</p>"""),
    page("Krok 2. Dwie długie ścianki — na płasko", long_wall() + """
<ol><li>Na obu ściankach B narysuj po wewnętrznej stronie kreskę <b>38 mm</b> od dolnej krawędzi i kreski <b>3 mm</b> od obu końców.</li>
<li>Przyklej słupki (D) do kresek 3 mm — to miejsce na ściankę krótką. Odstęp sprawdź ścinkiem 3 mm.</li>
<li>Przyklej szynę (H) <b>nad</b> kreską 38 mm, między słupkami. Jej górna krawędź wypada na 48 mm.</li>
<li>Dociśnij książkami, zetrzyj wyciśnięty klej, zostaw na 1 godzinę.</li></ol>
<p class="warn"><b>Zanim przykleisz szyny:</b> zmierz najwyższą wydrukowaną figurkę. 48 mm zakłada figurkę do 43 mm. Jeśli jest
wyższa, góra szyny = figurka + 5 mm.</p>
<p class="warn"><b>Zanim przykleisz słupki:</b> ustaw na sucho ścianki ze słupkami i włóż segregator. Ma tylko 310 × 230 mm
miejsca między słupkami, czyli zero luzu. Jeśli nie wejdzie, utnij słupki na <b>100 mm</b> (równo z dołem) — segregator będzie
leżał nad nimi.</p>"""),
    page("Krok 3. Rama i dno", body_top() + """
<ol><li><b>Na sucho:</b> złóż B + C w prostokąt, owiń taśmą, sprawdź, czy wchodzi półka i segregator.</li>
<li>Posmaruj klejem końce ścianek C (krawędź i bok słupka), wstaw między ścianki B.</li>
<li>Ściśnij ściskami przez ścinki (żeby nie wgnieść sklejki) albo mocno owiń taśmą.</li>
<li><b>Sprawdź przekątne: obie muszą być równe</b> (do 2 mm). Popraw, póki klej jest mokry. Zostaw na 1–2 godziny.</li>
<li>Obrysuj ramę na brzozie, utnij dno, posmaruj dolne krawędzie ścianek i słupków, postaw ramę na dnie, obciąż książkami.</li>
<li>Od środka w narożu między ścianką a dnem przeciągnij palcem cienki wałek kleju. Zostaw na noc.</li></ol>"""),
    page("Krok 4. Wieko", lid_underside() + lid_section() + """
<p class="warn"><b>Najpierw zmierz gotowy korpus na zewnątrz.</b> Wnętrze rantów = korpus + 1–2 mm (planowo 337 × 257 przy
korpusie 336 × 256). Jeśli korpus wyszedł większy, rozsuń ramkę tak, by ranty lekko wystawały poza wieko.</p>
<ol><li>Na spodzie wieka narysuj linię 3 mm od każdej krawędzi. Przyklej do niej ramkę: 2 × 337, między nie 2 × 237. Obciąż, 1 godzina.</li>
<li>Przyklej ranty do boków ramki i spodu wieka: najpierw długie, potem krótkie między nie. Trzymaj taśmą.</li>
<li>Póki klej jest mokry, przymierz na korpus (przez folię spożywczą, żeby się nie skleiło) i popraw.</li></ol>"""),
    page("Krok 5. Wykończenie i wnętrze", shelf_and_foam() + """
<ol><li>Szlif: 120 → 180 → 240, odkurz. Narożniki lekko zaokrąglij.</li>
<li>Na wieku zaklej taśmą miejsce pod logo. 1–2 cienkie warstwy lakieru Colorit na korpus, wieko i półkę, schnięcie wg puszki.</li>
<li>Logo (190 mm) wytnij po obrysie i przyklej Wikolem do <b>surowego</b> drewna, obciąż przez papier do pieczenia.</li>
<li>Na logo <b>tylko lakier akrylowy w sprayu</b>, 3–4 cienkie warstwy — pędzel rozmaże tusz. Najpierw próba na odpadzie.</li>
<li>W półce wytnij 4 narożniki nożykiem. Dziury na palce zrobisz otwornicą 30 mm.</li>
<li>Pianka: utnij na 330 × 250, wytnij narożniki pod słupki. Gniazda otwornicą na niskich obrotach (najpierw próba na
ścinku), rozstaw 60 mm, większe figurki rozstaw obrysując je na kartonie. Przyklej klejem kontaktowym (nie Wikolem).</li>
<li>Nóżki filcowe pod dno.</li></ol>"""),
    page("Przekrój gotowego pudełka", section() + """
<p><b>Próba końcowa:</b> włóż wszystko, zamknij, przenieś trzymając <b>za dno</b>, nie za wieko.</p>
<h2>Kolejność i czas schnięcia</h2>
<table><tr><th>Sesja</th><th>Co</th><th>Potem</th></tr>
<tr><td>1</td><td>pomiar, cięcie listew</td><td>—</td></tr>
<tr><td>2</td><td>słupki i szyny na długich ściankach, ramka w wieku</td><td>1 h</td></tr>
<tr><td>3</td><td>rama (B + C), ranty wieka</td><td>1–2 h</td></tr>
<tr><td>4</td><td>dno</td><td>noc</td></tr>
<tr><td>5</td><td>szlif, lakier, logo</td><td>wg lakieru</td></tr>
<tr><td>6</td><td>pianka, półka, nóżki, próba</td><td>—</td></tr></table>
<p>Zrób najpierw <b>jedno pudełko do końca</b>, dopiero potem dwa następne.</p>"""),
]

HTML = f"""<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>Pudełko — instrukcja składania</title>
<style>@page{{size:A4;margin:12mm}}body{{font-family:Georgia,serif;color:{INK};font-size:12.5px;line-height:1.4;margin:0}}
section{{break-after:page}}section:last-child{{break-after:auto}}h1{{font-size:21px;border-bottom:2px solid {NEW};margin:0 0 8px}}
h2{{font-size:14px;margin:12px 0 4px}}svg{{display:block;margin:4px auto}}table{{border-collapse:collapse;width:100%}}
td,th{{border:1px solid #bba;padding:2px 7px;text-align:left}}.warn{{background:#fdebd8;border-left:4px solid {NEW};padding:5px 9px}}
li{{margin:2px 0}}</style></head><body>{''.join(PAGES)}</body></html>"""

with open(sys.argv[1], "w", encoding="utf-8") as out:
    out.write(HTML)
