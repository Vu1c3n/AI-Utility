# Speaks src/lines.js with Kokoro (Apache-2.0). Run: python voices.py MODEL_DIR
import json, subprocess, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
L = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", "import('./src/lines.js').then(m=>console.log(JSON.stringify(m.LINES)))"]))
k = Kokoro(sys.argv[1] + "/kokoro-v1.0.int8.onnx", sys.argv[1] + "/voices-v1.0.bin")
for n, t in L.items():
    a, sr = k.create(t, voice="bf_isabella", speed=0.95, lang="en-gb")
    i = np.flatnonzero(abs(a) > 0.01); a = a[max(0, i[0] - 400): i[-1] + 2400]; a = a / np.sqrt((a**2).mean()) * 0.085
    sf.write("/tmp/v.wav", np.clip(a, -0.98, 0.98), sr)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "/tmp/v.wav", "-af", f"asetrate={int(sr*.94)},aresample=24000,highpass=f=70", "-ac", "1", "-b:a", "40k", f"src/assets/voice/{n}.mp3"], check=True)
