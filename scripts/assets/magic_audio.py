"""Sounds of spells and treasures in battle (28.12.2026): thunder, fire, ice, wind, stone, healing, potion, horn; levelled like the
other effects (leading silence cut, limiter, quiet tail cut, short fade-out, mono 128 kbps). The level is set by the loudest 0.3 s, so
a crack followed by a long quiet tail does not end up too loud. Raw downloads: .tmp/zrodla/magia_audio. Run from the repo root."""
import pathlib, re, subprocess
RAW = pathlib.Path('.tmp/zrodla/magia_audio')
OUT = pathlib.Path('public/assets/dzwieki')
TARGET = -16.0
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'

for f in sorted([*RAW.glob('magic_*.mp3'), *RAW.glob('item_*.mp3')]):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f), '-af', TRIM + ',aformat=channel_layouts=mono,aresample=44100,asetnsamples=13230,'
                        'astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-', '-f', 'null', '-'], capture_output=True, text=True).stdout
    loud = max(float(x) for x in re.findall(r'RMS_level=(-?[\d.]+)', r))
    dur = float(re.findall(r'pts_time:([\d.]+)', r)[-1]) + 0.3
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(f), '-af',
                    f'{TRIM},volume={TARGET - loud:.1f}dB,alimiter=limit=0.95:level=0,areverse,afade=t=in:d=0.15,areverse',
                    '-ac', '1', '-b:a', '128k', str(OUT / f.name)], check=True)
    print(f.name, f'{TARGET - loud:+.1f} dB', f'~{dur:.1f} s')
