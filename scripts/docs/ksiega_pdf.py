#!/usr/bin/env python3
"""The book of the world: the world map, docs/swiat/POWIESC.md (the novel) and docs/swiat/UNIWERSUM.md (world description),
as one PDF with a clickable table of contents (with page numbers) and PDF bookmarks.

  python3 scripts/docs/ksiega_pdf.py            -> docs/swiat/Gleamroot_swiat_i_opowiesc.pdf (the author's book: large map, novel, world description)
  python3 scripts/docs/ksiega_pdf.py --powiesc  -> the players' edition, the novel alone: public/assets/powiesc/Gleamroot_Opowiesc_o_peknietej_Iskrze.pdf
                                                   and src/content/powiesc.pl.md (the reader in the game, NovelDialog.tsx)
  … --powiesc --en                              -> the same in English, from src/content/powiesc.en.md: public/assets/powiesc/Gleamroot_The_Tale_of_the_Cracked_Spark.pdf

Left out on purpose (working notes, not for readers): the canon's status preamble, sections 12 (except
„Uzupełnienia z kampanii”), 13 and 14, the novel's note for the author, its own contents list and „Uwagi dla autora”.
Rendering: Chromium through Playwright (scripts/docs/pdf.mjs); pass 1 finds the page of every heading
(invisible markers + pdftotext), pass 2 prints the contents with those page numbers.
"""
import html
import re
import subprocess
import sys
from pathlib import Path

import markdown
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'assets'))
import mapa_swiata  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
TMP = ROOT / '.tmp/ksiega'
OUT = ROOT / 'docs/swiat/Gleamroot_swiat_i_opowiesc.pdf'
NOVEL_OUT = ROOT / 'public/assets/powiesc/Gleamroot_Opowiesc_o_peknietej_Iskrze.pdf'
NOVEL_MD = ROOT / 'src/content/powiesc.pl.md'
NOVEL_EN_OUT = ROOT / 'public/assets/powiesc/Gleamroot_The_Tale_of_the_Cracked_Spark.pdf'
NOVEL_EN_MD = ROOT / 'src/content/powiesc.en.md'
EN = '--en' in sys.argv
WORDS = {
    'title': 'Gleamroot: The Tale of the Cracked Spark', 'sub': 'The Tale of the Cracked Spark', 'map': 'Map of the world', 'contents': 'Contents',
    'motto': 'Ten peoples, one mountain, and a Spark that was a seed.<br>Written down from the tales of Bajdurka the Wildcat of the Free Company.',
} if EN else {
    'title': 'Gleamroot: opowieść o pękniętej Iskrze', 'sub': 'Opowieść o pękniętej Iskrze', 'map': 'Mapa świata', 'contents': 'Spis treści',
    'motto': 'Dziesięć ludów, jedna góra i Iskra, która była nasionem.<br>Spisane z opowieści Żbiczki Bajdurki z Wolnej Kompanii.',
}
FONTS = ROOT / 'scripts/assets/fonts'
NODE = Path.home() / '.local/node/bin/node'
CRESTS = ['dawn', 'clans', 'horde', 'tides', 'herds', 'frost', 'sands', 'undead', 'swarm', 'free']


def section(text, start, end=None):
    """Lines from the heading `start` up to (not including) the heading `end`."""
    i = text.index(start)
    j = text.index(end, i) if end else len(text)
    return text[i:j]


def universe_md():
    t = (ROOT / 'docs/swiat/UNIWERSUM.md').read_text(encoding='utf-8')
    body = section(t, '## 1. Świat w pięciu zdaniach', '## 12. Jak pogodzić kampanie')
    extra = section(t, '### Uzupełnienia z kampanii', '## 13. Zasady pisania')
    extra = extra.replace('### Uzupełnienia z kampanii (22.12)', '## 12. Uzupełnienia z kampanii')
    extra = re.sub(r'\nSzczegóły dopisane przy przepisywaniu kampanii; obowiązują jak reszta kanonu\.\n', '\n', extra)
    body += '\n' + extra
    # section 10: file references and the ASCII sketch give way to the painted map at the front of the book
    body = re.sub(r' Schemat: `docs/grafika/mapa_swiata\.svg`.*?Pod Sową\.', '', body, flags=re.S)
    body = re.sub(r'Wolna Kompania nie ma Reliktu, ale ma własną małą krainę.*?\(decyzja autora 22\.12\)\.', '', body, flags=re.S)
    body = re.sub(r'```.*?```', '*Mapa świata z herbami i granicami ludów: [na początku księgi](#mapa).*', body, flags=re.S)
    return body


def novel_md():
    if EN:
        return NOVEL_EN_MD.read_text(encoding='utf-8')
    t = (ROOT / 'docs/swiat/POWIESC.md').read_text(encoding='utf-8')
    head = t[:t.index('\n> **Dla autora')]
    head = head.replace('# Gleamroot. Opowieść o pękniętej Iskrze', '')
    body = section(t, '## Prolog. Karczma Pod Sową', '## Uwagi dla autora')
    body = re.sub(r'\n---\s*$', '\n', body.rstrip()) + '\n'
    return head.strip() + '\n\n' + body


def md_html(text):
    return markdown.markdown(text, extensions=['tables', 'sane_lists'])


HEAD_RE = re.compile(r'<(h[123])>(.*?)</\1>', re.S)


def number_headings(h, prefix, toc, part_title, levels):
    """Give headings ids, collect contents entries; marker spans let pass 1 find each heading's page."""
    def repl(mt):
        tag, inner = mt.group(1), mt.group(2)
        n = len(toc)
        hid = f'{prefix}{n}'
        plain = re.sub('<[^>]+>', '', inner)
        if tag in levels:
            toc.append((part_title, tag, plain, hid))
        cls = ''
        if prefix == 'p' and tag == 'h2':
            cls = ' class="chapter"'
        if prefix == 'p' and tag == 'h1':
            cls = ' class="part"'
        return f'<{tag} id="{hid}"{cls}><span class="mk">@@{hid}@@</span>{inner}</{tag}>'
    return HEAD_RE.sub(repl, h)


def crest_files(novel):
    TMP.mkdir(parents=True, exist_ok=True)
    out = []
    for c in CRESTS:
        p = TMP / f'herb_{c}.png'
        im = Image.open(ROOT / 'public/assets/cards/crests' / f'{c}.png')
        im.thumbnail((150, 150), Image.LANCZOS)
        im.save(p, optimize=True)
        out.append(p)
    mp = TMP / 'mapa.jpg'
    if novel:
        Image.open(ROOT / f"docs/grafika/mapa_swiata_herby{'_en' if EN else ''}.webp").convert('RGB').save(mp, quality=88)
    else:  # the author's book: the enlarged painting (4608 px), lettered at full sharpness
        mapa_swiata.make_napisy(ROOT / 'docs/grafika/mapa_swiata_duza.webp', mp, s=3)
    return out, mp


CSS = """
@font-face { font-family: Garamond; src: url('file://{F}/EBGaramond.ttf'); font-weight: 400 800; }
@font-face { font-family: Garamond; src: url('file://{F}/EBGaramond-Italic.ttf'); font-style: italic; font-weight: 400 800; }
@font-face { font-family: Eagle; src: url('file://{F}/EagleLake-Regular.ttf'); }
@page { size: A4; margin: 22mm 22mm 24mm 22mm; }
@page mapa { size: A4 landscape; margin: 0; }
@page tytul { margin: 0; }
@page wielka { size: 420mm 315mm; margin: 0; }  /* the map's own 4:3, prints on A3 */
html { font-family: Garamond, serif; font-size: 11.6pt; line-height: 1.5; color: #2b2118; }
body { margin: 0; }
p { margin: 0 0 .55em; text-align: justify; hyphens: auto; }
a { color: #6b3a1a; text-decoration: none; }
h1, h2, h3 { font-family: Eagle, serif; font-weight: normal; color: #4a2a14; break-after: avoid; }
h1 { font-size: 26pt; margin: 0 0 .6em; }
h2 { font-size: 17pt; margin: 1.4em 0 .5em; }
h3 { font-size: 13pt; margin: 1.1em 0 .4em; }
h1.part { break-before: page; text-align: center; padding-top: 70mm; font-size: 28pt; }
h2.chapter { break-before: page; text-align: center; font-size: 19pt; margin: 18mm 0 1.2em; }
h2.chapter + p::first-letter { font-family: Eagle, serif; float: left; font-size: 3.1em; line-height: .9; padding: .05em .08em 0 0; color: #7a2f17; }
.mk { position: absolute; font-size: 10px; font-family: sans-serif; white-space: nowrap; color: #000; }  /* pass 1/2 only, removed from the final PDF */
blockquote { margin: .8em 1.5em; font-style: italic; color: #4a3a2a; border-left: 2px solid #c9a96a; padding-left: 1em; }
table { border-collapse: collapse; width: 100%; font-size: 9.6pt; line-height: 1.35; margin: .6em 0 1em; break-inside: auto; }
th, td { border-bottom: 1px solid #d8c7a0; padding: 4px 6px; vertical-align: top; text-align: left; }
th { font-family: Eagle, serif; font-weight: normal; color: #4a2a14; border-bottom: 1.5px solid #a8865a; }
tr { break-inside: avoid; }
ul, ol { margin: .3em 0 .7em; padding-left: 1.4em; }
li { margin-bottom: .25em; }
hr { border: 0; text-align: center; margin: 1.2em 0; }
hr::after { content: '❦'; color: #a8865a; font-size: 14pt; }
.tytul { page: tytul; height: 297mm; display: flex; flex-direction: column; align-items: center; justify-content: center;
         background: #f3e8cc; text-align: center; break-after: page; }
.tytul .nazwa { font-family: Eagle, serif; font-size: 54pt; color: #4a2a14; margin-bottom: 4mm; }
.tytul .pod { font-family: Eagle, serif; font-size: 19pt; color: #6b3a1a; margin-bottom: 14mm; }
.tytul .herby { display: grid; grid-template-columns: repeat(5, 28mm); gap: 6mm 8mm; justify-content: center; margin-bottom: 16mm; }
.tytul .herby img { width: 28mm; }
.tytul .motto { font-style: italic; font-size: 12.5pt; max-width: 130mm; color: #4a3a2a; }
.mapa { page: mapa; height: 210mm; break-after: page; display: flex; align-items: center; justify-content: center; background: #1d2b33; }
.mapa img { max-width: 297mm; max-height: 210mm; }
.mapa.duza { page: wielka; height: 315mm; }
.mapa.duza img { width: 420mm; max-width: none; max-height: none; }
.spis h1 { text-align: center; }
.spis .czesc { font-family: Eagle, serif; font-size: 13pt; color: #4a2a14; margin: .8em 0 .25em; }
.spis { font-size: 10.4pt; line-height: 1.25; }
.spis h1 { margin-bottom: .3em; }
.spis .poz { display: flex; align-items: baseline; margin: .05em 0; }
.spis .poz a { flex: none; }
.spis .poz .kropki { flex: 1; border-bottom: 1px dotted #a8865a; margin: 0 .4em; transform: translateY(-.3em); }
.spis .poz .nr { flex: none; min-width: 1.6em; text-align: right; }
.spis .h1 { font-family: Eagle, serif; margin-top: .4em; }
.spis .h2.u, .spis .h2.p { padding-left: 1.1em; }
.ksiega { break-before: page; }
.ksiega > h1.tyt { text-align: center; padding-top: 60mm; font-size: 30pt; break-after: page; }
.wstep { font-style: italic; text-align: center; margin: 0 10mm 1.5em; }
"""


def build_html(pages, markers=True, novel=False):
    crests, mapa = crest_files(novel)
    toc = []
    nov = number_headings(md_html(novel_md()), 'p', toc, 'Opowieść o pękniętej Iskrze', ('h1', 'h2'))
    uni = '' if novel else number_headings(md_html(universe_md()), 'u', toc, 'Świat Gleamroot', ('h2',))
    # the novel's subtitle line (italic) becomes an epigraph
    if novel:  # the players' edition has it on the cover
        nov = re.sub(r'<p><em>(?:Spisane|Written down).*?</p>', '', nov, count=1, flags=re.S)
    nov = nov.replace('<p><em>Spisane', '<p class="wstep"><em>Spisane', 1)

    def entry(cls, text, href, num):
        n = '' if num is None else str(num)
        return (f'<div class="poz {cls}"><a href="#{href}">{html.escape(text)}</a><span class="kropki"></span>'
                f'<a class="nr" href="#{href}">{n}</a></div>')
    rows, part = [], None
    rows.append(entry('h1', WORDS['map'], 'mapa', pages.get('mapa')))
    for ptitle, tag, text, hid in toc:
        if ptitle != part and not novel:
            part = ptitle
            pid = 'swiat' if hid.startswith('u') else 'opowiesc'
            rows.append(f'<div class="czesc"><a href="#{pid}">{ptitle}</a></div>')
        rows.append(entry(f'{tag} {hid[0]}', text, hid, pages.get(hid)))

    herby = ''.join(f'<img src="file://{p}">' for p in crests)
    world = '' if novel else f'<section class="ksiega"><h1 class="tyt" id="swiat">Świat Gleamroot</h1>{uni}</section>'
    title, sub = (WORDS['title'], WORDS['sub']) if novel else ('Gleamroot: opowieść i świat', 'Opowieść o pękniętej Iskrze i jej świat')
    tale = nov if novel else f'<h1 class="tyt" id="opowiesc">Opowieść o pękniętej Iskrze</h1>{nov}'
    out = f"""<!DOCTYPE html><html lang="{'en' if EN else 'pl'}"><head><meta charset="utf-8"><title>{title}</title>
<style>{CSS.replace('{F}', str(FONTS))}</style></head><body>
<section class="tytul"><div class="nazwa">Gleamroot</div><div class="pod">{sub}</div>
<div class="herby">{herby}</div>
<div class="motto">{WORDS['motto']}</div></section>
<section class="mapa{'' if novel else ' duza'}" id="mapa"><span class="mk">@@mapa@@</span><img src="file://{mapa}" alt="{WORDS['map']}"></section>
<section class="spis"><h1>{WORDS['contents']}</h1>{''.join(rows)}</section>
<section class="ksiega">{tale}</section>
{world}
</body></html>"""
    if not markers:  # absolutely positioned, so dropping them does not move anything
        out = re.sub(r'<span class="mk">@@\w+@@</span>', '', out)
    return out


def render(html_text, pdf):
    src = TMP / 'ksiega.html'
    src.write_text(html_text, encoding='utf-8')
    subprocess.run([str(NODE), str(ROOT / 'scripts/docs/pdf.mjs'), str(src), str(pdf)], check=True, cwd=ROOT)


def heading_pages(pdf):
    txt = subprocess.run(['pdftotext', '-layout', str(pdf), '-'], capture_output=True, text=True, check=True).stdout
    pages = {}
    for n, page in enumerate(txt.split('\f'), start=1):
        for hid in re.findall(r'@@(\w+)@@', page):
            pages.setdefault(hid, n)
    return pages


def main():
    novel = '--powiesc' in sys.argv
    if EN and not novel:
        sys.exit('--en works only with --powiesc: the description of the world is in Polish only')
    out = (NOVEL_EN_OUT if EN else NOVEL_OUT) if novel else OUT
    TMP.mkdir(parents=True, exist_ok=True)
    if novel:
        out.parent.mkdir(parents=True, exist_ok=True)
        if not EN:
            NOVEL_MD.write_text('<!-- Generated from docs/swiat/POWIESC.md by scripts/docs/ksiega_pdf.py --powiesc: change the text there. -->\n\n' + novel_md(), encoding='utf-8')
    first = TMP / 'pass1.pdf'
    render(build_html({}, novel=novel), first)
    pages = heading_pages(first)
    # pass 2: same layout (the contents lines only gain their numbers), markers stay invisible
    second = TMP / 'pass2.pdf'
    render(build_html(pages, novel=novel), second)
    check = heading_pages(second)
    moved = {k: (pages[k], check.get(k)) for k in pages if check.get(k) != pages[k]}
    if moved:
        sys.exit(f'page numbers moved in pass 2: {moved}')
    render(build_html(pages, markers=False, novel=novel), out)
    print(out, f'{out.stat().st_size / 1e6:.1f} MB,', max(check.values()), 'pages')


if __name__ == '__main__':
    main()
