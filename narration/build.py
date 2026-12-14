# Assemble site/narration.js : gabarit + repères issus de l'alignement.
import json, os, sys
S = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, S)
from textes import N
al = json.load(open(f"{S}/align.json"))
OVERRIDE = {("livre-beton-arme-eurocode-2", 5): ".buy-box", ("livre-beton-arme-eurocode-2", 0): "h1"}
data = {}
for slug, segs in N.items():
    a = al[slug]; assert len(a["cues"]) == len(segs), slug
    data[slug] = {"d": a["dur"], "c": [[t, OVERRIDE.get((slug, i), sel)] for i, ((sel, _), t) in enumerate(zip(segs, a["cues"]))]}
js = open(f"{S}/narration.tpl.js").read().replace("/*DATA*/{}", json.dumps(data, ensure_ascii=False, separators=(",", ":")))
open(os.path.join(S, "..", "site", "narration.js"), "w").write(js)
print(len(data), "pistes,", len(js), "octets")
