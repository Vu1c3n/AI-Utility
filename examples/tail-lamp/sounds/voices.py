# Speaks every line in src/lines.js with Kokoro (Apache-2.0), on this computer. Walter is George, slowed and a little lower; Edith is Emma.
# Run: python sounds/voices.py MODEL_DIR    needs: pip install kokoro-onnx soundfile, and the two files from
# https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 in MODEL_DIR
import json, os, subprocess, sys
import soundfile as sf
import numpy as np
from kokoro_onnx import Kokoro

here = os.path.dirname(os.path.abspath(__file__))
out = here + "/../src/assets/voice/"
os.makedirs(out, exist_ok=True)
lines = json.loads(subprocess.check_output(["node", "-e", "import('" + here + "/../src/lines.js').then(m=>console.log(JSON.stringify(m.LINES)))"]))
k = Kokoro(sys.argv[1] + "/kokoro-v1.0.int8.onnx", sys.argv[1] + "/voices-v1.0.bin")
for f in os.listdir(out):
    if f[:-4] not in lines:
        os.remove(out + f)
for n, v in lines.items():
    if len(sys.argv) > 2 and n not in sys.argv[2:]:
        continue
    who, text = v[0], (v[2] if len(v) > 2 else v[1]).replace("’", "'")
    a, sr = k.create(text, voice="bm_george" if who == "W" else "bf_emma", speed=0.96 if who == "W" else 0.97, lang="en-gb")
    i = np.flatnonzero(abs(a) > 0.01)
    a = a[max(0, i[0] - 400) : i[-1] + 2400]
    a = a / np.sqrt((a**2).mean()) * 0.085
    sf.write("/tmp/v.wav", np.clip(a, -0.98, 0.98), sr)
    fx = "asetrate=%d,aresample=24000," % (sr * 0.93) if who == "W" else ""
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "/tmp/v.wav", "-af", fx + "highpass=f=70", "-ac", "1", "-ar", "24000", "-b:a", "40k", out + n + ".mp3"], check=True)
    print(n, round(len(a) / sr, 1))
