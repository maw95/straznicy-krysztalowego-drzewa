"""Fantasy part of the training set of the local music model: CC0 pieces from OpenGameArt (list chosen by hand from the most liked ones; the licence of each page checked by szukaj).
Run with -I in ~/lokalna-muzyka. Needs oga/lista.json: [{u, files, tags, lic}]."""
import json,subprocess,os
from concurrent.futures import ThreadPoolExecutor
W='''battle-theme-a boss-battle-music medieval-the-old-tower-inn medieval-the-bards-tale medieval-minstrel-dance fantasy-lament-for-a-warriors-soul medieval-kings-feast fantasy-orchestral-theme laments-of-the-war new-sunrise unexplored-short-ver-orchestra-music medieval-exploration grasslands-theme medieval-battle medieval-market-day qazijamjam-orchestral-battle-theme medieval-rejoicing production-theme-intro-epic-orchestra fantasy-0 swordfight a-legend-will-rise-orchestral heros-reprise medieval-harvest-season fall-of-nightmares-epic-orchestral medieval-defeat-theme war-theme orcs-victorious arcanum fantasy-battlegrounds final-stand doom-in-the-morning bloody-tribute'''.split()
R={r['u'][9:]:r for r in json.load(open('oga/lista.json'))}
os.makedirs('zrodla_fantasy',exist_ok=True)
def d(n):
    fs=[f for f in R[n]['files'] if not f.endswith('zip')]
    fs.sort(key=lambda f:{'mp3':0,'ogg':1,'flac':2,'wav':3}[f.rsplit('.',1)[1].lower()])
    o=f"zrodla_fantasy/{n}.{fs[0].rsplit('.',1)[1]}"
    size=lambda: os.path.getsize(o) if os.path.exists(o) else 0
    h=subprocess.run(['curl','-sIL','-m','60',fs[0]],capture_output=True,text=True).stdout.lower()
    full=int(([l.split(':')[1] for l in h.splitlines() if l.startswith('content-length')] or ['0'])[-1])
    for _ in range(4):
        if full and size()==full: break
        subprocess.run(['curl','-sfL','-m','400','-C','-','-o',o,fs[0]])
    if not full or size()!=full: return n,'NIEPELNY',size(),full
    p=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o],capture_output=True,text=True).stdout.strip()
    return n,p,R[n]['tags'][:9]
with ThreadPoolExecutor(4) as e:
    for r in e.map(d,[n for n in W if n in R]): print(*r,flush=True)
