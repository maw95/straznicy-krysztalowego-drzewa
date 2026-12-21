"""Unit attack/death sounds from raw Scenario downloads: leading silence cut, mean about -21 dB, limiter, short fade-out, mono 128 kbps
(the same treatment as free_audio.py). Usage: [OUT=<dir>] python3 scripts/assets/unit_sounds.py <raw dir> [<id>_atak ...]. Run from the repo root."""
import os, pathlib, re, subprocess, sys
FF = open('.tmp/ffpath').read().strip() if pathlib.Path('.tmp/ffpath').exists() else 'ffmpeg'
RAW = pathlib.Path(sys.argv[1])
ONLY = set(sys.argv[2:])
OUT = os.environ.get('OUT', 'public/assets/dzwieki/jednostki')  # OUT=<dir> writes review copies elsewhere
TARGET = -21.0
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB'


def stats(path, af):
    r = subprocess.run([FF, '-i', str(path), '-af', af + ',volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    d = re.search(r'Duration: 00:0(\d):(\d+\.\d+)', r)
    return float(re.search(r'mean_volume: (-?[\d.]+) dB', r).group(1)), float(d.group(1)) * 60 + float(d.group(2))


for f in sorted(RAW.glob('*_*.mp3')):
    if ONLY and f.stem not in ONLY:
        continue
    mean, dur = stats(f, TRIM)
    subprocess.run([FF, '-y', '-loglevel', 'error', '-i', str(f), '-af',
                    f'{TRIM},volume={TARGET - mean:.1f}dB,alimiter=limit=0.95,afade=t=out:st={max(0.0, dur - 0.15):.2f}:d=0.15',
                    '-ac', '1', '-b:a', '128k', f'{OUT}/{f.name}'], check=True)
    print(f.name)
