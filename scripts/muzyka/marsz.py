"""Makes a longer piece out of a short seamless loop (Battle March, PlayOnLoop, 11.3 s): a muffled opening, the full march, a third up, a quiet middle, the full march with a low layer.
  ~/lokalne-wideo/venv/bin/python scripts/muzyka/marsz.py <loop.wav> <out.mp3>      from the repo root; the piece itself loops too"""
import subprocess
import sys

import numpy as np

SR = 44100


def run(audio, chain):
    """The filter chain on three turns of the loop; the middle one comes back, so its ends still meet."""
    n = len(audio)
    raw = np.tile(audio, (3, 1)).astype(np.float32).tobytes()
    fmt = ['-f', 'f32le', '-ar', str(SR), '-ac', '2']
    out = subprocess.run(['ffmpeg', '-v', 'error', *fmt, '-i', '-', '-af', chain, *fmt, '-'], input=raw, capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32).reshape(-1, 2)[n:2 * n]


def join(parts, fade=int(.03 * SR)):
    """Parts one after another; the first `fade` samples of each blend from the way the one before would have gone on (its own start: it is a loop)."""
    r = np.linspace(0, 1, fade)[:, None]
    out = []
    for i, p in enumerate(parts):
        p, last = p.copy(), parts[i - 1]
        p[:fade] = last[:fade] * (1 - r) + p[:fade] * r
        out.append(p)
    return np.concatenate(out)


raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.float32).reshape(-1, 2)
up = run(a, 'rubberband=pitch=1.189207')
low = run(a, 'rubberband=pitch=0.5,lowpass=f=400')
muffled = run(a, 'lowpass=f=500,lowpass=f=900,volume=1.5')
quiet = run(a, 'rubberband=pitch=0.749154,lowpass=f=1600,aecho=0.8:0.6:90|170:0.35|0.2,volume=0.7')
ramp = np.linspace(0, 1, len(a))[:, None] ** 2
opening = muffled * (1 - ramp) + a * ramp
full = a + low * .5
back = quiet * (1 - ramp) + muffled * ramp
piece = join([opening, a, full, up, a, back, full, full])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-15:TP=-3:LRA=11', '-ar', '44100', '-b:a', '128k', sys.argv[2]],
               input=piece.astype(np.float32).tobytes(), check=True)
print(round(len(piece) / SR, 1), 's')
