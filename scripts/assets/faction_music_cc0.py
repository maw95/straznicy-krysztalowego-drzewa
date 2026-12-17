"""Faction music from CC0 tracks of OpenGameArt (17.12.2026): levelled to the rest of the game's music (mean about -21 dB), limiter, fade in and out, mp3 128 kbps.
Sources: .tmp/muzyka-kandydaci/ and .tmp/muzyka-kandydaci2/ (see docs/MUZYKA_LUKI.md, section 6). Usage: python3 scripts/assets/faction_music_cc0.py"""
import re, subprocess
SRC = {
    'undead-casket': '.tmp/muzyka-kandydaci/undead-casket.ogg',
    'undead-gloomeycem': '.tmp/muzyka-kandydaci2/undead-gloomeycem.ogg',
    'frost-northern-winter': '.tmp/muzyka-kandydaci/frost-frost-in-the-northern-winter.ogg',
    'frost-frozen-veil': '.tmp/muzyka-kandydaci2/frost-beyond-the-frozen-veil.flac',
    'sands-desert-caravan': '.tmp/muzyka-kandydaci/sands-desert-theme-caravan.ogg',
    'sands-desert-mystic': '.tmp/muzyka-kandydaci2/sands-desert-mystic.mp3',
    'swarm-dark-forest': '.tmp/muzyka-kandydaci/swarm-dark-forest-theme.mp3',
    'swarm-dreamy-forest': '.tmp/muzyka-kandydaci2/swarm-a-dreamy-forest.wav',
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
