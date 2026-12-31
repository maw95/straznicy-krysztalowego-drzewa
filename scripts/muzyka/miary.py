"""Numbers and pictures of music for somebody who cannot listen: loudness over time, tempo, key, brightness, how many quiet or empty seconds.
  ~/lokalna-muzyka/ACE-Step/.venv/bin/python scripts/muzyka/miary.py <out.png> <file...>"""
import sys

import librosa
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np

KEYS = 'C C# D D# E F F# G G# A A# B'.split()
MAJ, MIN = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]), np.array([6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
files = sys.argv[2:]
fig, ax = plt.subplots(len(files), 1, figsize=(15, 2.1 * len(files)), squeeze=False)
for a, f in zip(ax[:, 0], files):
    y, sr = librosa.load(f, sr=32000, mono=True)
    s = np.abs(librosa.stft(y, n_fft=2048, hop_length=1024))
    ch = librosa.feature.chroma_cqt(y=y, sr=sr).mean(1)
    k = max(((np.corrcoef(np.roll(p, i), ch)[0, 1], KEYS[i] + m) for i in range(12) for p, m in ((MAJ, ' dur'), (MIN, ' moll'))))
    db = 20 * np.log10(np.sqrt([(b ** 2).mean() for b in np.array_split(y, max(1, len(y) // sr))]) + 1e-6)
    on = librosa.onset.onset_strength(y=y, sr=sr)
    tempo = float(np.atleast_1d(librosa.feature.tempo(onset_envelope=on, sr=sr))[0])
    st, _ = librosa.load(f, sr=32000, mono=False)
    width = 1 - abs(np.corrcoef(st[0], st[1])[0, 1]) if st.ndim == 2 else 0
    roll = librosa.feature.spectral_rolloff(S=s, sr=sr, roll_percent=.95).mean()
    print(f"{f.split('/')[-1]:34} {len(y)/sr:5.0f}s  {k[1]:8} ({k[0]:.2f})  {tempo:4.0f} BPM  dB śr {np.mean(db):5.1f} min {db[2:-3].min():5.1f} rozrzut {db.std():3.1f}  95% widma {roll:5.0f} Hz  szum {librosa.feature.spectral_flatness(S=s).mean():.4f}  stereo {width:.2f}")
    a.imshow(librosa.amplitude_to_db(librosa.feature.melspectrogram(S=s ** 2, sr=sr, n_mels=96) ** .5, ref=np.max), origin='lower', aspect='auto', cmap='magma', vmin=-70)
    a.set_title(f.split('/')[-1], fontsize=8, loc='left', pad=2); a.axis('off')
plt.tight_layout(pad=.3)
plt.savefig(sys.argv[1], dpi=75)
