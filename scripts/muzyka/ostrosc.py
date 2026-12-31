"""How clean a track sounds, in numbers, next to tracks known to be good: smeared or distorted partials, soft attacks, watery high notes.
  python scripts/muzyka/ostrosc.py <file...>   (loudest 60 s of each)
gestosc: how much of the energy between 200 Hz and 6 kHz stands in clear peaks of the spectrum (dB, more = cleaner tones); atak: how sharply the notes begin; drzenie: how unsteady the strongest partials are from frame to frame (less = less watery);
gora: energy over 8 kHz against the middle (dB)."""
import sys
from concurrent.futures import ProcessPoolExecutor

import librosa
import numpy as np


def look(f):
    y, sr = librosa.load(f, sr=44100, mono=True)
    n = 60 * sr
    if len(y) > n:
        c = np.concatenate([[0], np.cumsum(y.astype(float) ** 2)])
        i = max(range(0, len(y) - n, sr), key=lambda i: c[i + n] - c[i])
        y = y[i:i + n]
    y = y / np.sqrt((y ** 2).mean()) * .1
    s = np.abs(librosa.stft(y, n_fft=4096, hop_length=1024)) + 1e-7
    db = 20 * np.log10(s)
    hz = librosa.fft_frequencies(sr=sr, n_fft=4096)
    m = (hz > 200) & (hz < 6000)
    d = db[m]
    from scipy.ndimage import median_filter
    peak = np.maximum(d - median_filter(d, (31, 1)), 0)
    loud = d > np.percentile(d, 75)
    dens = peak[loud].mean()
    top = d > np.percentile(d, 95)
    both = top[:, 1:-1] & top[:, 2:] & top[:, :-2]
    wob = np.abs(d[:, 2:] - 2 * d[:, 1:-1] + d[:, :-2])[both].mean()
    on = librosa.onset.onset_strength(y=y, sr=sr, hop_length=256)
    att = np.sort(on)[-len(on) // 50:].mean() / (np.median(on) + .3)
    high = 10 * np.log10((s[hz > 8000] ** 2).sum() / (s[m] ** 2).sum())
    return f.split('/')[-1], dens, att, wob, high


if __name__ == '__main__':
    with ProcessPoolExecutor(6) as e:
        for n, a, b, c, h in e.map(look, sys.argv[1:]):
            print(f'{n:40} gestosc {a:5.2f}  atak {b:5.2f}  drzenie {c:5.2f}  gora {h:6.1f}')
