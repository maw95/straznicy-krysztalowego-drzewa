"""Faction music from CC0 and CC BY tracks of OpenGameArt (17.12.2026, the author's picks of 21.12.2026): levelled to the rest of the game's music (mean about -21 dB), limiter, fade in and out, mp3 128 kbps.
Sources: .tmp/muzyka-kandydaci3/ (originals from the track pages, see assets.json 'muzyka/frakcje-oga-2112') and .tmp/muzyka-kandydaci/. Usage: python3 scripts/assets/faction_music_cc0.py"""
import re, subprocess
SRC = {
    'undead-graveyard': '.tmp/muzyka-kandydaci3/undead-graveyard.mp3',
    'undead-kokopelli': '.tmp/muzyka-kandydaci3/undead-kokopelli.mp3',
    'frost-snow-ashes': '.tmp/muzyka-kandydaci3/frost-snow-ashes.ogg',
    'frost-rising-moon': '.tmp/muzyka-kandydaci3/frost-rising-moon.mp3',
    'sands-eternal-sands': '.tmp/muzyka-kandydaci3/sands-eternal-sands.ogg',
    'sands-ma-kali': '.tmp/muzyka-kandydaci3/sands-ma-kali.mp3',
    'swarm-mystery-forest': '.tmp/muzyka-kandydaci3/swarm-mystery-forest.mp3',
    'swarm-dark-forest': '.tmp/muzyka-kandydaci/swarm-dark-forest-theme.mp3',
    'free-enchanted-festival': '.tmp/muzyka-kandydaci3/free-enchanted-festival.mp3',
}
TARGET = -21.0
def probe(f, af=None):
    r = subprocess.run(['ffmpeg', '-i', f, '-af', (af + ',' if af else '') + 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    d = re.search(r'Duration: (\d+):(\d+):(\d+\.\d+)', r)
    return float(re.search(r'mean_volume: (-?[\d.]+) dB', r).group(1)), int(d.group(1)) * 3600 + int(d.group(2)) * 60 + float(d.group(3))
for name, f in SRC.items():
    mean, dur = probe(f)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-ac', '2', '-af',
                    f'volume={TARGET - mean:.1f}dB,alimiter=limit=0.95,afade=t=in:d=0.3,afade=t=out:st={dur - 2.5:.2f}:d=2.5', '-b:a', '128k', f'public/assets/music/{name}.mp3'], check=True)
    print(name, f'{TARGET - mean:+.1f} dB', f'{dur:.0f}s')
