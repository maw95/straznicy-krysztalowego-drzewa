"""Music tried on the author's own computer: the sound model MOSS-SoundEffect (see dzwieki_lokalne.py) asked for music. It makes at most 30 seconds, so a piece
is a loop: its last seconds are laid under its first ones.
  ~/lokalne-wideo/dzwieki/venv/bin/python scripts/assets/muzyka_lokalna.py <out dir> <seeds> [name ...]    (the card must be free: about 8 GB). From the repo root."""
import glob
import subprocess
import sys

import dzwieki_lokalne as s

s.DRY = 'Instrumental game soundtrack, rich studio recording, steady tempo, no vocals, no speech, no sound effects.'
s.SOUNDS = {
    'bitwa': (30, 'Epic medieval fantasy battle music for full orchestra: driving war drums, fast staccato strings, bold French horns and trumpets playing a heroic theme.'),
    'oblezenie': (30, 'Dark slow siege march for orchestra: huge pounding war drums, low brass, tense ostinato of cellos, distant war horns.'),
    'boss': (30, 'Menacing orchestral boss battle music: thunderous timpani, low choir-like strings, aggressive brass, fast rising violins, minor key.'),
    'osada': (30, 'Calm warm medieval town music: lute and harp play a gentle melody, soft wooden flute, light hand drum, major key.'),
    'wyprawa': (30, 'Hopeful fantasy travel music: flowing strings, a solo oboe melody, soft horns, light plucked harp, moderate walking tempo.'),
    'porazka': (20, 'Sad slow orchestral lament: a solo cello melody over quiet strings, soft low piano notes, fading away.'),
}

out, seeds = sys.argv[1], int(sys.argv[2])
s.make(out, seeds, sys.argv[3:])
LAP = 3
for f in sorted(glob.glob(f'{out}/*.wav')):
    seconds = s.SOUNDS[f.split('/')[-1].rsplit('_', 1)[0]][0]
    end = seconds - LAP
    loop = (f'[0]atrim={end}:{seconds},asetpts=PTS-STARTPTS,afade=out:d={LAP}[tail];[0]atrim=0:{end},asetpts=PTS-STARTPTS,afade=in:d={LAP}[body];'
            '[body][tail]amix=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-filter_complex', loop, '-ar', '44100', '-b:a', '128k', f[:-3] + 'mp3'], check=True)
