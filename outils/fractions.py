#!/usr/bin/env python3
"""Fractions empilées du site (numérateur, barre horizontale, dénominateur).

Usage :  python3 outils/fractions.py site/*.html        (réécrit les fichiers)
         python3 outils/fractions.py --liste site/*.html (affiche sans écrire)

Le script repère dans le texte visible les fractions écrites avec une barre
oblique (« M / W », « q × L² / 8 », « MEd / (b × d² × fcd) ») et les remplace par
    <span class="frac"><span class="fn">num</span><span class="fs">/</span>
    <span class="fd">dén</span></span>
La barre oblique et les parenthèses devenues inutiles restent dans le code,
masquées à l'écran : le texte copié ou lu par un lecteur d'écran garde son sens.
Il peut être relancé sans risque : une fraction déjà convertie n'est plus touchée.

Ne sont pas des fractions, et gardent leur barre oblique : les unités (kN/m,
kN/m², cm²/m, N/mm²), les classes de béton (C25/30), « ΣM/A » (moments en A).
Les étiquettes des schémas SVG sont traitées à part (table SVG_LABELS).
"""
import re, sys

SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺'
LET = 'A-Za-zÀ-ÖØ-öø-ÿΑ-Ωα-ω'
UNIT_L = re.compile(r'(?:kN·m|kN|daN|MN|N|cm²|mm²|m²|kg|t|m|km|l|L)$')
UNIT_R = re.compile(r'(?:m[²³]?|mm[²³]?|cm[²³]?|h|s|kg|ml|j)(?![%s\d])' % LET)
STOPW = {'a', 'y', 'de', 'du', 'la', 'le', 'et', 'en', 'un', 'au', 'ou', 'si', 'on', 'se', 'ce', 'il', 'ne', 'sa', 'où', 'à', 'd', 'l'}
WORD_OK = {'portée'}
FUNC = {'cot', 'tan', 'sin', 'cos', 'max', 'min'}
SKIP_TAGS = {'script', 'style', 'title', 'option', 'select', 'svg', 'textarea', 'code', 'pre'}
INLINE_DECO = {'sub', 'sup'}


class Ctx:
    def __init__(self):
        self.map = {}       # caractère privé -> html
        self.kind = {}      # caractère privé -> 'deco' | 'frac' | 'stop'
        self.n = 0xE000
        self.log = []

    def ph(self, html, kind):
        c = chr(self.n); self.n += 1
        self.map[c] = html; self.kind[c] = kind
        return c

    def expand(self, s):
        out = []
        for ch in s:
            out.append(self.expand(self.map[ch]) if ch in self.map else ch)
        return ''.join(out)

    def plain(self, s):
        return re.sub(r'<[^>]+>', '', self.expand(s))

    def plain_nodeco(self, s):
        return re.sub(r'<[^>]+>', '', self.expand(''.join(c for c in s if self.kind.get(c) != 'deco')))


def is_prose(inner, ctx):
    t = ctx.plain_nodeco(inner)
    for w in re.findall(r'[a-zà-öø-ÿ]{4,}', t):
        if w not in FUNC:
            return True
    return False


def paren_left(s, i):
    """s[i-1] == ')'. Renvoie l'indice de la parenthèse ouvrante correspondante."""
    d = 0
    for j in range(i - 1, -1, -1):
        if s[j] == ')': d += 1
        elif s[j] == '(':
            d -= 1
            if d == 0: return j
    return None


def paren_right(s, i):
    d = 0
    for j in range(i, len(s)):
        if s[j] == '(': d += 1
        elif s[j] == ')':
            d -= 1
            if d == 0: return j + 1
    return None


NUM_END = re.compile(r'(?<![%s\d,])(?:\d{1,3}(?: \d{3})+|\d+)(?:,\d+)?$' % LET)
ID_END = re.compile(r'[%s]+(?:_[A-Za-z0-9]+(?:,[a-z]+)?)?$' % LET)
NUM_START = re.compile(r'(?:\d{1,3}(?: \d{3})+(?!\d)|\d+)(?:,\d+)?(?: × 10[%s]+)?' % SUP)
ID_START = re.compile(r'[%s]+(?:_[A-Za-z0-9]+(?:,[a-z]+)?)?' % LET)


def id_kind(tok, decorated):
    core = tok.split('_')[0]
    if '_' in tok or decorated: return 'id'
    if len(core) >= 3 and core[1:].islower(): return 'word'
    if core in STOPW and core not in ('d', 'l'): return 'stopw1' if len(core) == 1 and core in 'ay' else 'stopw'
    if re.search(r'[à-öø-ÿ]', core): return 'word'
    return 'id'


def atom_left(s, i, ctx):
    """Facteur se terminant en i (exclu). Renvoie (début, genre) ou None."""
    j = i
    while j > 0 and (s[j - 1] in SUP or ctx.kind.get(s[j - 1]) == 'deco'): j -= 1
    decorated = j < i
    k = j; kind = None
    if k > 0 and s[k - 1] == ')':
        o = paren_left(s, k)
        if o is None or is_prose(s[o + 1:k - 1], ctx): return None
        k = o; kind = 'paren'
    elif k > 0 and ctx.kind.get(s[k - 1]) == 'frac':
        k -= 1; kind = 'frac'
    else:
        m = NUM_END.search(s[:k])
        if m: k = m.start(); kind = 'num'
        else:
            m = ID_END.search(s[:k])
            if m: k = m.start(); kind = id_kind(m.group(0), decorated)
    if kind is None: return None
    if k > 0 and s[k - 1] == '√': k -= 1; kind = 'id' if kind in ('num', 'word', 'stopw', 'stopw1') else kind
    else:
        m = re.search(r'Σ ?$', s[:k])
        if m: k = m.start()
    return k, kind


def atom_right(s, i, ctx):
    """Facteur commençant en i. Renvoie (fin, genre) ou None."""
    k = i; kind = None
    if s.startswith('√', k): k += 1
    elif s.startswith('Σ', k):
        k += 1
        if s.startswith(' ', k): k += 1
    if k < len(s) and s[k] == '(':
        e = paren_right(s, k)
        if e is None or is_prose(s[k + 1:e - 1], ctx): return None
        k = e; kind = 'paren'
    elif k < len(s) and ctx.kind.get(s[k]) == 'frac':
        k += 1; kind = 'frac'
    else:
        m = NUM_START.match(s, k)
        if m: k = m.end(); kind = 'num'
        else:
            m = ID_START.match(s, k)
            if m:
                k = m.end()
                dec = k < len(s) and (s[k] in SUP or ctx.kind.get(s[k]) == 'deco')
                kind = id_kind(m.group(0), dec)
    if kind is None: return None
    while k < len(s) and (s[k] in SUP or ctx.kind.get(s[k]) == 'deco'): k += 1
    return k, kind


def numerator(s, i, ctx):
    """Début du numérateur dont la fin est en i (exclu)."""
    a = atom_left(s, i, ctx)
    if not a: return None
    k, first = a
    if first == 'stopw': return None
    if first == 'stopw1': first = 'id'
    if first == 'word':
        tok = ctx.plain(s[k:i]).strip()
        return k if tok in WORD_OK else None
    cur = first
    while True:
        q = k
        while q > 0 and s[q - 1] == ' ': q -= 1
        if q > 0 and s[q - 1] in '×·':
            r = q - 1
            while r > 0 and s[r - 1] == ' ': r -= 1
            a = atom_left(s, r, ctx)
            if a and a[1] in ('num', 'id', 'paren', 'frac', 'stopw1'):
                k, cur = a[0], ('id' if a[1] == 'stopw1' else a[1]); continue
            break
        a = atom_left(s, q, ctx)
        if not a: break
        st, kd = a
        spaced = q < k
        if not spaced:
            if kd in ('num', 'id') and cur in ('id', 'paren'): k, cur = st, kd; continue
            break
        if kd == 'num' and cur in ('id', 'paren'): k, cur = st, kd; continue
        if kd == 'id' and cur in ('id', 'paren'):
            k, cur = st, kd; continue
        break
    return k


def strip_paren(part, ctx):
    p = part.strip()
    if p.startswith('(') and paren_right(p, 0) == len(p):
        return ctx.ph('<span class="fp">(</span>', 'stop') + p[1:-1].strip() + ctx.ph('<span class="fp">)</span>', 'stop')
    return p


def make_frac(num, den, ctx):
    num = fracify_run(strip_paren(num, ctx), ctx)
    den = fracify_run(strip_paren(den, ctx), ctx)
    html = '<span class="frac"><span class="fn">%s</span><span class="fs">/</span><span class="fd">%s</span></span>' % (num, den)
    return ctx.ph(html, 'frac')


def fracify_run(s, ctx):
    """s : texte d'un passage en ligne (indices et exposants déjà remplacés)."""
    # cas particulier : rapport de deux expressions en toutes lettres
    s = re.sub(r'petite portée / grande portée', lambda m: make_frac('petite portée', 'grande portée', ctx), s)
    pos = 0
    while True:
        i = s.find('/', pos)
        if i < 0: break
        left, right = s[:i], s[i + 1:]
        ls, rs = left.rstrip(' '), right.lstrip(' ')
        why = None
        if UNIT_L.search(ls) and UNIT_R.match(rs) and i > 0 and s[i - 1] != ' ': why = 'unité'
        elif re.search(r'C\d\d$', ls) and re.match(r'\d\d', rs): why = 'classe de béton'
        elif ls.endswith('ΣM'): why = 'moments en A'
        if why:
            s = left + ctx.ph('/', 'stop') + right
            pos = i + 1; continue
        k = numerator(s, len(ls), ctx)
        e = atom_right(s, i + 1 + (len(right) - len(rs)), ctx)
        if e and e[1] == 'stopw1': e = (e[0], 'id')
        if e and e[1] in ('word', 'stopw'):
            tok = ctx.plain(s[i + 1:e[0]]).strip()
            if tok not in WORD_OK: e = None
        if k is None or e is None:
            ctx.log.append(('NON CONVERTI', ctx.plain(s[max(0, i - 40):i + 40])))
            s = left + ctx.ph('/', 'stop') + right
            pos = i + 1; continue
        num, den = s[k:len(ls)], s[i + 1:e[0]]
        ctx.log.append(('ok', '%s  ⟪%s⟫ / ⟪%s⟫' % (ctx.plain(s[max(0, k - 14):k]), ctx.plain(num), ctx.plain(den))))
        s = s[:k] + make_frac(num, den, ctx) + s[e[0]:]
        pos = k + 1
    return s


TOKEN = re.compile(r'<!--.*?-->|<[^>]+>|[^<]+', re.S)
TAGNAME = re.compile(r'</?\s*([a-zA-Z0-9]+)')
ENT = re.compile(r'&[#\w]+;')
USUB = re.compile(r'(?<![%s\d_])([A-Za-zα-ωΑ-Ω])_([A-Za-z0-9]+(?:,[a-z]+)?)' % LET)


def fracify_html(html, ctx=None):
    ctx = ctx or Ctx()
    toks = TOKEN.findall(html)
    out = []; buf = []
    def flush():
        if buf:
            s = ''.join(buf); buf.clear()
            out.append(ctx.expand(fracify_run(s, ctx)) if '/' in ctx.expand(s) else ctx.expand(s))
    i = 0; n = len(toks)
    while i < n:
        t = toks[i]
        if not t.startswith('<'):
            t = ENT.sub(lambda m: ctx.ph(m.group(0), 'stop'), t)
            t = USUB.sub(lambda m: m.group(1) + ctx.ph('<sub>%s</sub>' % m.group(2), 'deco'), t)
            buf.append(t); i += 1; continue
        m = TAGNAME.match(t)
        name = m.group(1).lower() if m else ''
        closing = t.startswith('</')
        if not closing and name in SKIP_TAGS or (not closing and name == 'span' and re.search(r'class="frac"', t)):
            flush()
            depth = 0; j = i
            while j < n:
                tt = toks[j]; mm = TAGNAME.match(tt) if tt.startswith('<') else None
                if mm and mm.group(1).lower() == name:
                    if tt.startswith('</'): depth -= 1
                    elif not tt.endswith('/>'): depth += 1
                    if depth == 0: break
                j += 1
            out.append(''.join(toks[i:j + 1])); i = j + 1; continue
        if not closing and name in INLINE_DECO:
            depth = 0; j = i
            while j < n:
                tt = toks[j]; mm = TAGNAME.match(tt) if tt.startswith('<') else None
                if mm and mm.group(1).lower() == name:
                    depth += -1 if tt.startswith('</') else 1
                    if depth == 0: break
                j += 1
            inner = ''.join(toks[i + 1:j])
            sub = Ctx(); sub.n = ctx.n + 0x400
            inner2 = fracify_html(inner, sub) if '/' in inner else inner
            ctx.log.extend(sub.log)
            buf.append(ctx.ph(t + inner2 + toks[j], 'deco')); i = j + 1; continue
        flush(); out.append(t); i += 1
    flush()
    return ''.join(out)


# ---------------------------------------------------------------------------
# Étiquettes des schémas SVG
# ---------------------------------------------------------------------------
# Mini-notation : {numérateur|dénominateur} pour une fraction, X_ab pour un indice.
# La police des schémas est à chasse fixe (0,6 em par caractère) : les positions
# sont calculées ici, sans navigateur.

def _runs(txt):
    """Découpe 'M_Ed = 3' en [('M', False), ('Ed', True), (' = 3', False)]."""
    out = []; pos = 0
    for m in re.finditer(r'_([A-Za-z0-9]+)', txt):
        if m.start() > pos: out.append((txt[pos:m.start()], False))
        out.append((m.group(1), True)); pos = m.end()
    if pos < len(txt): out.append((txt[pos:], False))
    return out


def _w(txt, cw):
    return sum(len(t) * cw * (0.72 if sub else 1) for t, sub in _runs(txt))


def _tspans(txt):
    runs = _runs(txt); out = ''; low = False
    for t, sub in runs:
        t = t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        if sub: out += '<tspan class="sub" dy="3">%s</tspan>' % t; low = True
        elif low: out += '<tspan dy="-3">%s</tspan>' % t; low = False
        else: out += t
    return out


def svg_label(cls, x, y, anchor, spec):
    fs = 17 if 'big' in cls.split() else 11 if 's' in cls.split() else 12.5
    cw = 0.6 * fs
    parts = []; pos = 0
    for m in re.finditer(r'\{([^|{}]*)\|([^|{}]*)\}', spec):
        if m.start() > pos: parts.append(spec[pos:m.start()])
        parts.append((m.group(1), m.group(2))); pos = m.end()
    if pos < len(spec): parts.append(spec[pos:])
    widths = []
    for p in parts:
        widths.append(_w(p, cw) if isinstance(p, str) else max(_w(p[0], cw), _w(p[1], cw)) + 0.9 * cw)
    total = sum(widths)
    x0 = x if anchor == 'start' else x - total / 2 if anchor == 'middle' else x - total
    fracs = [i for i, p in enumerate(parts) if not isinstance(p, str)]
    bar = ' '.join(c for c in cls.split() if c not in ('t', 's'))
    out = []; cx = x0
    yb = y - 0.32 * fs
    r = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')
    for i, p in enumerate(parts):
        w = widths[i]
        if isinstance(p, str):
            lead = len(p) - len(p.lstrip(' ')); trail = len(p) - len(p.rstrip(' '))
            core = p.strip(' ')
            if core:
                if i < fracs[0]: a, px = 'end', cx + w - trail * cw
                elif i > fracs[-1]: a, px = 'start', cx + lead * cw
                else: a, px = 'middle', cx + lead * cw + _w(core, cw) / 2
                out.append('<text class="%s" x="%s" y="%s" text-anchor="%s">%s</text>' % (cls, r(px), r(y), a, _tspans(core)))
        else:
            num, den = p; mid = cx + w / 2
            yn = yb - (0.46 if '_' in num else 0.3) * fs
            yd = yb + 0.95 * fs
            out.append('<text class="%s" x="%s" y="%s" text-anchor="middle">%s</text>' % (cls, r(mid), r(yn), _tspans(num)))
            out.append('<path class="fb%s" d="M%s %sH%s"/>' % ((' ' + bar) if bar else '', r(cx + 0.15 * cw), r(yb), r(cx + w - 0.15 * cw)))
            out.append('<text class="%s" x="%s" y="%s" text-anchor="middle">%s</text>' % (cls, r(mid), r(yd), _tspans(den)))
        cx += w
    return '<g class="lf">' + ''.join(out) + '</g>'


# (fichier, étiquette d'origine, nouvelle étiquette)
SVG_LABELS = [
    ('dalle-pleine-beton-arme.html',
     '<text class="t acc" x="360" y="236" text-anchor="middle">α = l<tspan class="sub" dy="3">x</tspan><tspan dy="-3"> / l</tspan><tspan class="sub" dy="3">y</tspan><tspan dy="-3">   (petite portée / grande portée)</tspan></text>',
     svg_label('t acc', 360, 236, 'middle', 'α = {l_x|l_y} = {petite portée|grande portée}')),
    ('effort-tranchant-cadres-poutre.html',
     '<text class="t dim" x="417" y="64" text-anchor="middle">A sw / s</text>',
     svg_label('t dim', 417, 65, 'middle', '{A_sw|s}')),
    ('effort-tranchant-cadres-poutre.html',
     '<text class="t big" x="653" y="92" text-anchor="middle">HA8 / 35</text><text class="t dim s" x="653" y="114" text-anchor="middle">2 branches</text>',
     '<text class="t big" x="653" y="92" text-anchor="middle">HA8</text><text class="t dim s" x="653" y="114" text-anchor="middle">tous les 35 cm</text>'),
    ('escalier-beton-arme-calcul.html',
     '<text class="t stl" x="540" y="174" text-anchor="start">e = 16 cm ≈ L / 26</text>',
     svg_label('t stl', 540, 169, 'start', 'e = 16 cm ≈ {L|26}')),
    ('ferraillage-poutre-beton-arme.html',
     '<text class="t dim s" x="535" y="134" text-anchor="middle">M_Ed / (z·f_yd)</text>',
     svg_label('t dim s', 535, 137, 'middle', '{M_Ed|z·f_yd}')),
    # cases de la chaîne de calcul un peu plus hautes, pour loger la fraction
    ('ferraillage-poutre-beton-arme.html', 'y="60" width="102" height="86"', 'y="56" width="102" height="96"'),
    ('ferraillage-poutre-beton-arme.html',
     '<text class="t dim" x="360" y="186" text-anchor="middle">p<tspan class="sub" dy="3">u</tspan><tspan dy="-3"> = 1,35 × 12 + 1,5 × 6 = 25,2 kN/m  →  M</tspan><tspan class="sub" dy="3">Ed</tspan><tspan dy="-3"> = 25,2 × 5² / 8 = 78,75 kN·m</tspan></text>',
     svg_label('t dim', 360, 186, 'middle', 'p_u = 1,35 × 12 + 1,5 × 6 = 25,2 kN/m  →  M_Ed = {25,2 × 5²|8} = 78,75 kN·m')),
    ('fleche-poutre-formules.html',
     '<text class="t acc" x="422" y="158" text-anchor="start">f = 5 q L⁴ / (384 E I) = 4,1 mm</text>',
     svg_label('t acc', 422, 160, 'start', 'f = {5 q L⁴|384 E I} = 4,1 mm')),
    ('fleche-poutre-formules.html',
     '<text class="t dim" x="70" y="228" text-anchor="start">Déformation exagérée pour être visible : la vraie flèche vaut 4 mm sur 4 m (L/980).</text>',
     svg_label('t dim', 70, 226, 'start', 'Déformation exagérée pour être visible : la vraie flèche vaut 4 mm sur 4 m, soit {L|980}')),
    ('flexion-simple-contrainte.html',
     '<text class="t big" x="408" y="240" text-anchor="middle">σ = M·v / I</text>',
     svg_label('t big', 408, 252, 'middle', 'σ = {M·v|I}')),
    ('flexion-simple-contrainte.html',
     '<text class="t dim" x="400" y="262" text-anchor="middle">plus on s’éloigne de G, plus la contrainte est forte</text>',
     '<text class="t dim" x="400" y="286" text-anchor="middle">plus on s’éloigne de G, plus la contrainte est forte</text>'),
    ('flexion-simple-contrainte.html', 'viewBox="0 0 720 270"', 'viewBox="0 0 720 294"'),
    ('moment-inertie-centre-gravite.html',
     '<text class="t" x="450" y="170" text-anchor="start">3 333 / 208 = 16 fois plus rigide</text>',
     svg_label('t', 450, 162, 'start', '{3 333|208} = 16 fois plus rigide')),
    ('poteau-beton-arme-calcul.html',
     '<text class="t dim" x="370" y="298" text-anchor="middle">l<tspan class="sub" dy="3">0</tspan><tspan dy="-3"> = β × l   ·   λ = l</tspan><tspan class="sub" dy="3">0</tspan><tspan dy="-3"> / i   ·   i = h / √12 (section rectangulaire)</tspan></text>',
     svg_label('t dim', 370, 298, 'middle', 'l_0 = β × l  ·  λ = {l_0|i}  ·  i = {h|√12} (section rectangulaire)')),
]

# petites réécritures de texte (barres obliques qui ne sont pas des fractions, indices)
TEXT_FIXES = [
    ('diagrammes-effort-tranchant-moment-flechissant.html', '<td>+20 / −20</td>', '<td>+20 → −20</td>'),
    ('dalle-pleine-beton-arme.html', 'Le rapport α = lx / ly décide', 'Le rapport α = l<sub>x</sub> / l<sub>y</sub> décide'),
]


def fix_file(name, html, ctx=None):
    base = name.rsplit('/', 1)[-1]
    for f, old, new in SVG_LABELS + TEXT_FIXES:
        if f == base and old in html: html = html.replace(old, new)
    return fracify_html(html, ctx)


if __name__ == '__main__':
    args = sys.argv[1:]
    dry = '--liste' in args
    files = [a for a in args if not a.startswith('--')]
    for f in files:
        src = open(f, encoding='utf-8').read()
        ctx = Ctx()
        res = fix_file(f, src, ctx)
        ok = [l for l in ctx.log if l[0] == 'ok']
        ko = [l for l in ctx.log if l[0] != 'ok']
        if ctx.log: print('=====', f, len(ok), 'fractions', ('· %d non converties' % len(ko)) if ko else '')
        for kind, msg in ctx.log:
            if dry or kind != 'ok': print('   ', '' if kind == 'ok' else '!!', msg)
        if not dry and res != src:
            open(f, 'w', encoding='utf-8').write(res)
