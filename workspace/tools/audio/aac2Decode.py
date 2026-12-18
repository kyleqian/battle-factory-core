# macOS (CoreAudio via afconvert) + ffmpeg + numpy. aac2, docs/aac2-apple-aac.md.
# Decode a .m4a with ffmpeg and with CoreAudio (afconvert, the decoder family Safari / iOS use) and measure each one's lag
# against the ffmpeg-decoded .ogg exactly like measureLead in extract-audio-aac.ts. Also SNR vs a reference after the lag.
import subprocess, sys, os, tempfile, json
import numpy as np
def ff(path, rate, ch=1):
    raw = subprocess.run(["ffmpeg","-v","error","-i",path,"-ar",str(rate),"-ac",str(ch),"-f","s16le","-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw[:len(raw)&~1],dtype=np.int16).astype(np.float64)
def ca(path, rate, ch=1):
    # CoreAudio decode at the file's own channel count (afconvert's own stereo->mono downmix is +3 dB louder than ffmpeg's),
    # then the same ffmpeg downmix as the reference.
    fd, tmp = tempfile.mkstemp(suffix=".wav"); os.close(fd)
    subprocess.run(["afconvert","-f","WAVE","-d",f"LEI16@{rate}",path,tmp],check=True,capture_output=True)
    d = ff(tmp, rate, ch); os.remove(tmp); return d
def lead(a, b):
    end = min(len(a), 12000)
    if (a[:end]**2).sum() < 1e6: return 0
    best, score = 0, -1e300
    bp = np.concatenate([np.zeros(1200), b, np.zeros(14000)])
    for lag in range(-1200, 1201):
        i0 = max(0, -lag)
        y = bp[1200+i0+lag:1200+end+lag]
        s = (a[i0:end]*y).sum()/np.sqrt((y*y).sum()+1)
        if s > score: score, best = s, lag
    return best
def snr(ref, test, lag):
    t = test[lag:lag+len(ref)] if lag >= 0 else np.concatenate([np.zeros(-lag), test])[:len(ref)]
    t = np.concatenate([t, np.zeros(len(ref)-len(t))])
    return 10*np.log10((ref**2).sum()/max(((ref-t)**2).sum(),1e-9))
if __name__ == "__main__":
    ogg, m4a, rate = sys.argv[1], sys.argv[2], int(sys.argv[3])
    a = ff(ogg, rate); f = ff(m4a, rate); c = ca(m4a, rate)
    lf, lc = lead(a, f), lead(a, c)
    print(json.dumps({"ffmpegLead": lf, "coreAudioLead": lc, "snrFF": round(snr(a, f, lf),1), "snrCA": round(snr(a, c, lc),1), "lenFF": len(f), "lenCA": len(c), "lenOgg": len(a)}))
