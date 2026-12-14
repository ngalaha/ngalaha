# Aligne chaque piste : trouve les silences longs entre segments, sort les repères temporels.
import json, subprocess, re, sys, os
S = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, S)
from textes import N
SEP = "\n\n[long pause]\n\n"

def silences(path):
    out = subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",path,"-af","silencedetect=noise=-38dB:d=0.28","-f","null","-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", out)]
    return list(zip(st, en))

def duration(path):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",path],capture_output=True,text=True).stdout)

def _num(m):
    t = m.group(0); ent, _, dec = t.partition(",")
    w = {1: 5, 2: 11, 3: 19, 4: 26, 5: 33, 6: 42}.get(len(ent), 7 * len(ent))
    if dec: w += 8 + {1: 5, 2: 11, 3: 19}.get(len(dec), 7 * len(dec))
    return "x" * w
def spoken(t):
    """Longueur parlée approximative : les nombres comptent pour leurs mots, la ponctuation pour ses pauses."""
    u = re.sub(r"\d+(?:,\d+)?", _num, t)
    return len(u) + 6 * len(re.findall(r"[.:;!?]", u)) + 2 * u.count(",")

def align(slug, path):
    segs = [t for _, t in N[slug]]
    dur = duration(path)
    sil = [(a, b) for a, b in silences(path) if a > 0.5 and b < dur - 0.3]
    n = len(segs); L = [spoken(x) for x in segs]
    rate = (dur - 2.0 * (n - 1)) / sum(L)
    best = None
    for _ in range(3):
        INF = 1e18
        # dp[i][j] : frontière i (fin du segment i) placée sur le silence j
        dp = [[INF] * len(sil) for _ in range(n - 1)]; bk = [[-1] * len(sil) for _ in range(n - 1)]
        for i in range(n - 1):
            exp = L[i] * rate
            for j, (a, b) in enumerate(sil):
                bonus = -3.0 * min(b - a, 2.5)
                if i == 0:
                    dp[i][j] = (a - exp) ** 2 / exp + bonus
                else:
                    for k in range(j):
                        if dp[i-1][k] >= INF: continue
                        c = dp[i-1][k] + ((a - sil[k][1]) - exp) ** 2 / exp + bonus
                        if c < dp[i][j]: dp[i][j] = c; bk[i][j] = k
        expl = L[-1] * rate
        j = min(range(len(sil)), key=lambda j: dp[n-2][j] + ((dur - sil[j][1]) - expl) ** 2 / expl)
        pick = []
        for i in range(n - 2, -1, -1): pick.append(j); j = bk[i][j]
        pick = pick[::-1]; top = [sil[j] for j in pick]
        speech = dur - sum(b - a for a, b in top); rate = speech / sum(L)
    cues = [0.0]; notes = []; t = 0.0; ok = True
    for i, (a, b) in enumerate(top):
        got = a - t; exp = L[i] * rate
        if abs(got - exp) > max(2.5, 0.2 * exp): ok = False; notes.append(f"seg{i} {got:.1f}s/{exp:.1f}s")
        if b - a < 0.8: notes.append(f"seg{i} silence {b-a:.2f}s")
        cues.append(round(b - 0.12, 2)); t = b
    got = dur - t; exp = L[-1] * rate
    if abs(got - exp) > max(2.5, 0.2 * exp): ok = False; notes.append(f"fin {got:.1f}s/{exp:.1f}s")
    return dict(dur=round(dur, 2), cues=cues, ok=ok, notes=notes, sil=[round(b-a, 2) for a, b in top], rate=round(1/rate,1))

if __name__ == "__main__":
    res = {}
    for slug in N:
        p = f"{S}/raw/{slug}.mp3"
        if os.path.exists(p):
            res[slug] = align(slug, p); r = res[slug]
            print(slug, r["dur"], "OK" if r["ok"] else "!!", len(N[slug]), r["notes"], r["sil"], r["cues"])
    json.dump(res, open(f"{S}/align.json", "w"), indent=1)
