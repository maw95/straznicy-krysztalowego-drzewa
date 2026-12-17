"""The review page of the faction banners: crest, guide colour and the reverse of the map tiles of every faction -> .tmp/proporce/index.html
(open from the file system). The guide colours are GUIDE in crests_barwy.py (and docs/frakcje/BARWY.md).
Usage: python3 scripts/assets/proporce_frakcji.py"""
import os

from crests_barwy import GUIDE

NAMES = {
    'dawn': 'Przymierze Świtu', 'horde': 'Mroczna Horda', 'herds': 'Dzikie Stado', 'undead': 'Królestwo Umarłych', 'clans': 'Żelazny Klan',
    'free': 'Wolna Kompania', 'frost': 'Dwór Wiecznego Szronu', 'sands': 'Pustynne Cesarstwo', 'swarm': 'Rój Puszczy', 'tides': 'Bractwo Przypływu',
}
A = '../../public/assets'


def card(k):
    c = GUIDE[k]
    return f'''<div class="card" style="--c:{c}"><div class="bar"></div><img class="crest" src="{A}/cards/crests/{k}.png">
<h2>{NAMES[k]}</h2><code>{k}</code><div class="sw"><span></span>{c}</div>
<img class="back" src="{A}/tiles/back_{k}.jpg"><small>rewers kafelka</small></div>'''


def main():
    os.makedirs('.tmp/proporce', exist_ok=True)
    html = '''<!doctype html><meta charset=utf-8><title>Proporce frakcji</title><style>
body{background:#1c1814;color:#eee;font:16px Georgia,serif;margin:0;padding:24px}h1{text-align:center}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px;max-width:1300px;margin:auto}
.card{background:#2a241d;border-radius:10px;padding:0 0 16px;text-align:center;overflow:hidden;box-shadow:0 4px 12px #0008}
.bar{height:14px;background:var(--c)}.crest{width:140px;height:138px;object-fit:contain;margin:14px 0 4px;filter:drop-shadow(0 3px 3px #000a)}
h2{font-size:17px;margin:4px 10px}code{color:#aaa}.sw{margin:10px auto;display:flex;gap:8px;justify-content:center;align-items:center;font-family:monospace}
.sw span{width:34px;height:34px;border-radius:6px;border:2px solid #fff6;background:var(--c)}
.back{width:170px;height:196px;object-fit:contain;display:block;margin:8px auto 2px}small{color:#aaa}
</style><h1>Proporce frakcji</h1><div class=g>''' + ''.join(card(k) for k in GUIDE) + '</div>'
    open('.tmp/proporce/index.html', 'w').write(html)


if __name__ == '__main__':
    main()
