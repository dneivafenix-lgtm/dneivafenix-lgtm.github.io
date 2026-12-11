#!/usr/bin/env python3
"""Gera nuvem-env.js: o volume de cada gravação da nuvem (audio/nuvem/*.mp3), para a boca e o corpo dela mexerem ao ritmo
da voz sem ligar o som ao WebAudio (que no iPhone pode calar a gravação). Um algarismo (0 a 9) por cada 50 ms.
Correr depois de juntar ou regravar ficheiros: python3 tests/nuvem-env.py   (precisa do ffmpeg e do numpy)"""
import glob, json, os, subprocess
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
STEP, RATE = 0.05, 8000
out = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'audio', 'nuvem', '*.mp3'))):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32)
    n = int(RATE * STEP)
    x = x[:len(x) // n * n].reshape(-1, n)
    rms = np.sqrt((x ** 2).mean(axis=1)) if len(x) else np.zeros(0)
    top = np.percentile(rms, 95) if len(rms) else 0
    lvl = np.clip(np.round(rms / top * 9), 0, 9).astype(int) if top > 0 else np.zeros(len(rms), dtype=int)
    out[os.path.basename(f)[:-4]] = ''.join(map(str, lvl))
with open(os.path.join(ROOT, 'nuvem-env.js'), 'w') as fh:
    fh.write('// Volume das gravações da nuvem, um algarismo (0-9) por cada 50 ms. Gerado por tests/nuvem-env.py: não editar à mão.\n')
    fh.write('window.DiaryNuvemEnv = ' + json.dumps({'step': STEP, 'clips': out}, separators=(',', ':'), ensure_ascii=False) + ';\n')
print(len(out), 'gravações,', sum(map(len, out.values())), 'amostras')
