"""Listen to every song and write down its notes, so the page can perform them.

Run after a recording changes: python3 score.py   (needs numpy and ffmpeg)
Each note is [seconds, pitch 0..1 within the song, place -1 left..1 right, strength 0..1].
"""
import json, pathlib, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np

here = pathlib.Path(__file__).parent
songs = here.parent / 'Wave/assets/studies'
RATE, HOP, SIZE = 16000, 160, 2048
LOW, HIGH = 32, 96  # MIDI range searched for the note itself


def listen(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(RATE), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, '<f4').reshape(-1, 2).T
    length = x.shape[1] / RATE
    x = np.pad(x, ((0, 0), (SIZE // 2, SIZE)))
    n = (x.shape[1] - SIZE) // HOP
    at = np.arange(SIZE)[None] + HOP * np.arange(n)[:, None]
    spec = np.abs(np.fft.rfft(x[:, at] * np.hanning(SIZE), axis=2))  # ear, frame, bin
    hz = np.fft.rfftfreq(SIZE, 1 / RATE)
    midi = np.arange(LOW, HIGH)
    centre = 440 * 2 ** ((midi - 69) / 12)
    bank = np.maximum(0, 1 - np.abs(12 * np.log2(np.maximum(hz, 1)[None] / centre[:, None])) / .9)
    bank /= bank.sum(1, keepdims=True) + 1e-9
    ears = spec @ bank.T  # ear, frame, note
    both = np.log1p(40 * ears.sum(0) / ears.sum(0).max())
    # A new note is louder than its own pitch has been for the last second. An echo is not.
    lag, back = 5, 95
    past = np.stack([np.pad(both, ((k, 0), (0, 0)))[:len(both)] for k in range(lag, back, 6)]).max(0)
    rise = np.maximum(0, both - past)
    flux = rise.sum(1)
    flux = np.convolve(flux, np.ones(3) / 3, 'same')
    floor = np.array([np.median(flux[max(0, i - 100):i + 100]) for i in range(len(flux))])
    gate = floor + .16 * np.percentile(flux, 99.5)
    notes = []
    for i in range(1, len(flux) - 1):
        a, b = max(0, i - 22), i + 23
        if flux[i] > gate[i] and flux[i] == flux[a:b].max() and i * HOP / RATE < length - 1.2:
            p = int(rise[i:i + 6].sum(0).argmax())
            left, right = ears[:, min(i + 8, len(both) - 1), p] - ears[:, max(0, i - 8), p]
            left, right = max(left, 0) ** 2, max(right, 0) ** 2
            notes.append([i * HOP / RATE, p, (right - left) / (right + left + 1e-12), flux[i]])
    if not notes: return {'length': round(length, 2), 'notes': []}
    v = np.array(notes); lo, hi = v[:, 1].min(), v[:, 1].max()
    v[:, 1] = (v[:, 1] - lo) / max(1, hi - lo); v[:, 3] = (v[:, 3] / v[:, 3].max()) ** .7
    return {'length': round(length, 2), 'notes': [[round(float(q), 3) for q in r] for r in v]}


if __name__ == '__main__':
    ids = [t['id'] for a in json.loads((here.parent / 'Wave/catalog.json').read_text())['albums'] for t in a['tracks']]
    with ThreadPoolExecutor(4) as pool: out = dict(zip(ids, pool.map(lambda i: listen(songs / f'{i}.mp3'), ids)))
    (here / 'scores.json').write_text('{\n' + ',\n'.join(f'{json.dumps(k)}:{json.dumps(v, separators=(",", ":"))}' for k, v in out.items()) + '\n}\n')
    print(len(out), 'songs,', sum(len(v['notes']) for v in out.values()), 'notes')
