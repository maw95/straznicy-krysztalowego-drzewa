"""Adds the CC0 fantasy pieces (zrodla_fantasy/) to the training set: quiet edges trimmed, 60 s excerpts, captions; writes dane/dane.json with both parts.
~/lokalna-muzyka/ACE-Step/.venv/bin/python -I scripts/muzyka/fantasy_dane.py"""
import json
import os
import subprocess

import librosa
import numpy as np

R = os.path.expanduser('~/lokalna-muzyka/')
MED = 'medieval fantasy tavern and town tune, lute, flute and strings, folk dance feeling'
C = {'battle-theme-a': 'epic fantasy battle theme, fast strings, brass and war drums, cinematic', 'boss-battle-music': 'epic orchestral boss battle, heavy brass, driving strings and drums',
     'medieval-the-old-tower-inn': MED + ', merry', 'medieval-the-bards-tale': MED + ', calm and nostalgic', 'medieval-minstrel-dance': MED + ', lively minstrel dance', 'medieval-kings-feast': MED + ', royal feast',
     'medieval-exploration': MED + ', walking pace, curious', 'medieval-market-day': MED + ', busy and joyful', 'medieval-rejoicing': MED + ', joyful celebration', 'medieval-harvest-season': MED + ', warm autumn mood',
     'medieval-battle': 'medieval fantasy battle music, war drums, horns and strings, energetic', 'medieval-defeat-theme': 'medieval fantasy lament, slow, sorrowful, minor key',
     'fantasy-lament-for-a-warriors-soul': 'fantasy lament for a fallen warrior, slow, sorrowful, medieval instruments', 'fantasy-orchestral-theme': 'fantasy orchestral opening theme, strings building up to a crescendo',
     'laments-of-the-war': 'epic orchestral war music, choirs, drums, tragic', 'new-sunrise': 'epic massive fantasy adventure, timpani, brass, spiccato strings, choir, cymbals',
     'unexplored-short-ver-orchestra-music': 'epic fantasy orchestra with wordless choir, vast unknown lands', 'grasslands-theme': 'fantasy overworld theme, medieval strings, French horn, bells, open grasslands',
     'qazijamjam-orchestral-battle-theme': 'orchestral battle theme, tense strings and brass', 'production-theme-intro-epic-orchestra': 'epic orchestral intro, brass, spiccato violins, choir',
     'fantasy-0': 'emotional heroic fantasy orchestral theme', 'swordfight': 'orchestral sword fight, quick symphonic action', 'a-legend-will-rise-orchestral': 'epic orchestral legend theme, rising and uplifting',
     'heros-reprise': "hero's theme, epic brass, strings, violin, choir and percussion", 'fall-of-nightmares-epic-orchestral': 'epic film score, choir, brass, strings, bells and timpani, dark',
     'war-theme': 'warlike orchestral march, military drums, choir stabs, brass, bells', 'orcs-victorious': 'sinister medieval battle theme of an orc horde, heavy drums, low brass', 'arcanum': 'epic fantasy orchestral soundtrack, mysterious magic',
     'fantasy-battlegrounds': 'epic fantasy battle orchestra, strings, percussion and woodwinds', 'final-stand': 'epic orchestral last stand, desperate and heroic', 'doom-in-the-morning': 'cinematic orchestral battle at dawn',
     'bloody-tribute': 'epic fast cinematic chase, drums and choir'}
KEYS = 'C C# D E-flat E F F# G A-flat A B-flat B'.split()
P = {'major': [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], 'minor': [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]}
new = []
for f in sorted(os.listdir(R + 'zrodla_fantasy')):
    n = f.rsplit('.', 1)[0]
    if n not in C:
        continue
    y, sr = librosa.load(R + 'zrodla_fantasy/' + f, sr=16000)
    y, (a, b) = librosa.effects.trim(y, top_db=35)
    start, total = a / sr, (b - a) / sr
    if total < 20:
        print('za krotki', n, round(total)); continue
    k = min(2, max(1, int(total // 60)))
    for i in range(k):
        ln = min(60, int(total)); s0 = start + i * (total - ln) / max(1, k - 1)
        seg = y[int((s0 - start) * sr):int((s0 - start + ln) * sr)]
        ch = librosa.feature.chroma_cqt(y=seg, sr=sr).mean(1)
        r, key = max((np.corrcoef(np.roll(p, j), ch)[0, 1], f'{KEYS[j]} {m}') for j in range(12) for m, p in P.items())
        o = f'fantasy_{n[:34]}_{i}.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{s0:.2f}', '-t', str(ln), '-i', R + 'zrodla_fantasy/' + f, '-af', f'afade=t=in:d=0.2,afade=t=out:st={ln - 1}:d=1,loudnorm=I=-15:TP=-1.5:LRA=14', '-ar', '48000', '-ac', '2', R + 'dane/' + o], check=True)
        new.append(dict(audio_path=f'./{o}', filename=o, caption=C[n] + ', instrumental', genre='Fantasy', lyrics='[Instrumental]', keyscale=key if r > .7 else '', timesignature='', duration=ln, language='unknown', is_instrumental=True, labeled=True))
d = json.load(open(R + 'dane/dane.json'))
d['samples'] = [s for s in d['samples'] if s['genre'] != 'Fantasy'] + new
json.dump(d, open(R + 'dane/dane.json', 'w'), indent=1)
print(len(new), 'fantasy,', len(d['samples']), 'razem')
