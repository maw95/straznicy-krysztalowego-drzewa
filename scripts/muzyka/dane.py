"""Training set for the orchestra LoRA: public-domain Musopen recordings (archive.org/details/MusopenCollectionAsFlac), the loudest steady excerpts of each movement.
Run with -I. Usage: dane.py get | cut"""
import json, subprocess, sys, urllib.parse, os
import numpy as np
from concurrent.futures import ThreadPoolExecutor
R=os.path.expanduser('~/lokalna-muzyka/'); L=95
# fragment of the file name, excerpts, caption, key, metre
T=[('CoriolanOverture',2,'dramatic heroic symphonic overture, fierce string attacks, timpani strokes, stormy and tense','C minor','4'),
('EgmontOverture',2,'heroic dramatic symphonic overture, heavy string chords, noble brass, triumphant','F minor','3'),
('EroicaOp.55-01',3,'heroic symphony allegro, driving strings, French horns, proud and powerful','E-flat major','3'),
('EroicaOp.55-04',1,'energetic symphonic finale, running strings, heroic brass','E-flat major','2'),
('SteppesOfCentral',2,'calm orchestral landscape, English horn and clarinet folk melody over long string notes, wandering journey','A major','2'),
('SymphonyNo.1InCMinorOp.68-01',2,'dark weighty symphonic allegro, pounding timpani, dense strings and horns, struggle','C minor','6'),
('SymphonyNo.1InCMinorOp.68-04',2,'triumphant symphonic finale, broad string theme, horns and trombones','C major','4'),
('SymphonyNo.3InFMajorOp.90-04',2,'restless dark symphonic finale, surging strings, brass outbursts','F minor','4'),
('SymphonyNo.4InEMinorOp.98-03',1,'boisterous festive symphonic scherzo, full orchestra, triangle','C major','2'),
('SymphonyNo.4InEMinorOp.98-04',2,'grim passionate symphonic finale, massive brass chords, relentless strings','E minor','3'),
('TragicOverture',2,'tragic stormy symphonic overture, strong string strokes, horns and timpani','D minor','4'),
('Op.46-01-Morning',1,'peaceful warm orchestral morning, flute and oboe melody, gentle strings','E major','6'),
('Op.46-04-InThe',1,'sneaking then furious orchestral march, pizzicato basses, accelerating brass and cymbals','B minor','4'),
('HebridesOverture',2,'orchestral sea picture, rolling low strings, mysterious then stormy','B minor','4'),
('italian-01',1,'bright lively symphonic allegro, dancing violins, joyful','A major','6'),
('scottishOp.56-01',2,'stormy romantic symphonic allegro, dark strings and woodwinds','A minor','6'),
('scottishOp.56-02',1,'lively folk-like orchestral dance, clarinet tune, light strings','F major','2'),
('scottishOp.56-04',2,'warlike energetic symphonic finale, marching strings, brass','A minor','4'),
('MarriageOfFigaro',1,'quick sparkling comic overture, running strings','D major','4'),
('K.550-01',1,'agitated elegant symphonic allegro, violins','G minor','4'),
('K.550-04',1,'fierce fast symphonic finale, strings','G minor','4'),
('RussianEasterFestival',3,'colourful festive orchestral overture, bells, trombones, solo violin, glittering percussion','D major','4'),
('Vltava',2,'flowing orchestral river picture, broad singing string melody, rippling flutes','E minor','6'),
('74pathtique-01',2,'violent dramatic symphonic allegro, brass fanfares, frantic strings, timpani','B minor','4'),
('74pathtique-03',3,'brilliant military symphonic march, full brass, bass drum and cymbals, unstoppable drive','G major','4')]
files=[f for f in json.load(open(R+'musopen.json'))['files'] if f['name'].endswith('.mp3')]
pick=[]
for k,n,c,key,m in T:
    f=[x for x in files if k in x['name'].split('/')[-1]]
    assert len(f)==1,(k,[x['name'] for x in f]); pick.append((f[0],n,c,key,m))
def get(p):
    f=p[0]; o=R+'zrodla/'+f['name'].split('/')[-1]
    if not(os.path.exists(o) and os.path.getsize(o)==int(f['size'])):
        subprocess.run(['curl','-sfL','--retry','3','-C','-','-o',o,'https://archive.org/download/MusopenCollectionAsFlac/'+urllib.parse.quote(f['name'])])
    return os.path.exists(o) and os.path.getsize(o)==int(f['size'])
def cut(p):
    f,n,c,key,m=p; o=R+'zrodla/'+f['name'].split('/')[-1]
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',o,'-ac','1','-ar','4000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    s=np.array([np.sqrt((a[i:i+4000]**2).mean())+1e-5 for i in range(0,len(a)-4000,4000)]); db=20*np.log10(s); out=[]; free=np.ones(len(db),bool)
    ln=min(L,len(db)-2)
    for k in range(n):
        best=max((db[i:i+ln].mean()-.4*db[i:i+ln].std() ,i) for i in range(1,len(db)-ln) if free[i:i+ln].all()) if any(free[i:i+ln].all() for i in range(1,len(db)-ln)) else None
        if not best: break
        i=best[1]; free[i:i+ln]=False; name=f"{o.split('/')[-1][:-4].split('-',1)[1][:46]}_{k}".replace(' ','')
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(i),'-t',str(ln),'-i',o,'-af',f'afade=t=in:d=0.3,afade=t=out:st={ln-1.5}:d=1.5,loudnorm=I=-15:TP=-1.5:LRA=14','-ar','48000','-ac','2',R+f'dane/{name}.wav'],check=True)
        out.append(dict(audio_path=f'./{name}.wav',filename=f'{name}.wav',caption=c+', live symphony orchestra recorded in a concert hall, instrumental',genre='Orchestral',lyrics='[Instrumental]',keyscale=key,timesignature=m,duration=ln,language='unknown',is_instrumental=True,labeled=True))
    return out
if sys.argv[1]=='get':
    with ThreadPoolExecutor(8) as e: r=list(e.map(get,pick)); print('koniec',sum(r),'z',len(r))
else:
    os.makedirs(R+'dane',exist_ok=True)
    with ThreadPoolExecutor(6) as e: s=sum(e.map(cut,pick),[])
    json.dump(dict(metadata=dict(name='gleamroot_orkiestra',custom_tag='gleamroot orchestra',tag_position='prepend',all_instrumental=True,genre_ratio=0),samples=s),open(R+'dane/dane.json','w'),indent=1); print(len(s),'fragmentow')
