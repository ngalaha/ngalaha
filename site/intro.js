/* Génie Civil Pro — ouverture immersive.
   À l'arrivée sur une page, des points de lumière viennent du fond de l'écran en ordre,
   assemblent l'ossature d'un bâtiment qui tourne dans l'espace, se réorganisent pour
   écrire le nom du site (ou de la page), puis foncent vers le visiteur : on « traverse »
   la lumière et la page apparaît derrière.
   - Première page de la visite : séquence complète (environ 3,6 s).
   - Pages suivantes : version courte (environ 1,6 s) avec le nom de la page.
   - Un clic, une touche, un défilement ou un toucher passe la séquence.
   - Rien ne se joue si le visiteur a demandé moins d'animations (voir le script en tête de page).
   La classe « intro » sur <html> est posée par un petit script dans le <head> ;
   styles.css prévoit une sortie de secours si ce fichier ne se charge pas. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("intro")) return;

  let ended = false;
  const reveal = () => {                       // la page devient visible sous le voile
    if (ended) return; ended = true;
    root.classList.remove("intro");
    window.dispatchEvent(new Event("gcp:intro-end"));
  };
  const cv = document.createElement("canvas");
  const ctx = cv.getContext && cv.getContext("2d");
  if (!ctx || document.hidden) { reveal(); return; }

  let seen = false;
  try { seen = sessionStorage.getItem("gcpIntro") === "1"; sessionStorage.setItem("gcpIntro", "1"); } catch (e) { /* stockage bloqué : séquence complète */ }

  /* ---------- nom affiché selon la page ---------- */
  const LABELS = {
    "": "Génie Civil Pro", "index": "Génie Civil Pro", "404": "Génie Civil Pro",
    "livre-beton-arme-eurocode-2": "Béton armé", "cours-beton-arme": "Béton armé", "cours-rdm": "Cours RDM",
    "outils": "Outils", "videos": "Vidéos", "a-propos": "À propos", "contact": "Contact", "faq": "Questions",
    "programme": "Programme", "methode": "Méthode", "confidentialite": "Confidentialité",
    "calculateur-ferraillage-poutre": "Calculateur", "formulaire-rdm": "Formulaire", "lexique-genie-civil": "Lexique",
    "descente-de-charges": "Descente de charges", "ferraillage-poutre-beton-arme": "Ferraillage",
    "effort-tranchant-cadres-poutre": "Effort tranchant", "poteau-beton-arme-calcul": "Poteau",
    "dalle-pleine-beton-arme": "Dalle pleine", "escalier-beton-arme-calcul": "Escalier", "enrobage-beton-arme": "Enrobage",
    "dimensionnement-semelle-isolee": "Semelle isolée", "reactions-appui-poutre": "Réactions d'appui",
    "diagrammes-effort-tranchant-moment-flechissant": "Diagrammes", "moment-inertie-centre-gravite": "Inertie",
    "flexion-simple-contrainte": "Flexion simple", "fleche-poutre-formules": "Flèche",
    "loi-de-hooke-traction-compression": "Loi de Hooke"
  };
  const slug = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
  const full = !seen;                                   // séquence complète ou courte
  const label = full ? "Génie Civil Pro" : (LABELS[slug] || "Génie Civil Pro");
  const isBrand = label === "Génie Civil Pro";

  /* ---------- toile ---------- */
  cv.className = "intro-cv"; cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth, H = window.innerHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const small = W < 720;
  const N = small ? 1100 : 2100;
  const CX = W / 2, CY = H * 0.47, D = 900;              // centre de l'écran, distance de la caméra

  const ease = x => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);
  const easeIO = x => x < 0 ? 0 : x > 1 ? 1 : x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const rnd = i => { const k = Math.sin(i * 127.1 + 311.7) * 43758.5453; return k - Math.floor(k); };

  /* ---------- cible 1 : ossature d'un bâtiment R+2 (points alignés sur poteaux et poutres) ---------- */
  const buildFrame = () => {
    const a = Math.min(W * (small ? 0.19 : 0.105), H * 0.17);       // trame entre poteaux
    const hgt = a * 0.82, xs = [-1.5, -0.5, 0.5, 1.5], zs = [-0.75, 0.75], lv = 3;
    const seg = [];                                                  // [x1,y1,z1,x2,y2,z2,type]
    const y0 = hgt * lv / 2;
    xs.forEach(x => zs.forEach(z => { for (let l = 0; l < lv; l++) seg.push([x * a, y0 - l * hgt, z * a, x * a, y0 - (l + 1) * hgt, z * a, 0]); }));
    for (let l = 1; l <= lv; l++) {
      const y = y0 - l * hgt;
      zs.forEach(z => { for (let i = 0; i < xs.length - 1; i++) seg.push([xs[i] * a, y, z * a, xs[i + 1] * a, y, z * a, 1]); });
      xs.forEach(x => seg.push([x * a, y, zs[0] * a, x * a, y, zs[1] * a, 1]));
    }
    xs.forEach(x => zs.forEach(z => seg.push([x * a - a * .16, y0, z * a, x * a + a * .16, y0, z * a, 2])));   // semelles
    const len = s => Math.hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]);
    const total = seg.reduce((t, s) => t + len(s), 0);
    const out = [];
    let acc = 0;
    seg.forEach(s => {
      const from = Math.round(acc / total * N); acc += len(s); const to = Math.round(acc / total * N), n = to - from;
      for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : .5; out.push({ x: s[0] + (s[3] - s[0]) * k, y: s[1] + (s[4] - s[1]) * k, z: s[2] + (s[5] - s[2]) * k, hot: s[6] === 1 ? 1 : s[6] === 2 ? .6 : 0 }); }
    });
    while (out.length < N) out.push(Object.assign({}, out[out.length - 1]));
    return out.slice(0, N);
  };

  /* ---------- cible 2 : le nom, échantillonné dans une toile cachée ---------- */
  const buildWord = () => {
    const oc = document.createElement("canvas"); oc.width = W; oc.height = H;
    const o = oc.getContext("2d", { willReadFrequently: true });
    const fam = '"Archivo", system-ui, -apple-system, "Segoe UI", sans-serif';
    let fs = small ? 52 : Math.min(120, W * 0.085);
    o.textBaseline = "middle"; o.lineJoin = "miter";
    const setFont = () => { o.font = `900 ${fs}px ${fam}`; };
    setFont();
    const maxW = W * (small ? 0.84 : 0.7);
    const parts = isBrand ? ["Génie Civil ", "Pro"] : [label, ""];
    // sur petit écran, un nom en plusieurs mots passe sur deux lignes
    let lines = [parts];
    const width = ps => o.measureText(ps[0] + ps[1]).width;
    if (small && label.indexOf(" ") > 0 && width(parts) > maxW * 0.8) {
      if (isBrand) lines = [["Génie Civil", ""], ["", "Pro"]];
      else { const w = label.split(" "), cut = Math.ceil(w.length / 2); lines = [[w.slice(0, cut).join(" "), ""], [w.slice(cut).join(" "), ""]]; }
    }
    let widest = Math.max.apply(null, lines.map(width));
    if (widest > maxW) { fs = fs * maxW / widest; setFont(); widest = maxW; }
    const mark = fs * (isBrand ? 0.92 : 0);                           // logo en I, seulement avec le nom du site
    const lh = fs * 1.04, blockH = lines.length * lh;
    const stacked = small && isBrand;                                 // logo au-dessus du nom sur téléphone
    const top = CY - blockH / 2 + (stacked ? mark * 0.62 : 0);
    const totalW = stacked ? widest : widest + (mark ? mark + fs * 0.34 : 0);
    const left = CX - totalW / 2;
    if (mark) {
      const mx = stacked ? CX - mark / 2 : left, my = stacked ? top - mark * 1.22 : CY - mark / 2;
      o.strokeStyle = "#ff6a1a"; o.lineWidth = mark * 0.15; o.lineCap = "butt"; o.beginPath();
      o.moveTo(mx, my + mark * .16); o.lineTo(mx + mark, my + mark * .16);
      o.moveTo(mx, my + mark * .84); o.lineTo(mx + mark, my + mark * .84);
      o.moveTo(mx + mark / 2, my + mark * .16); o.lineTo(mx + mark / 2, my + mark * .84); o.stroke();
    }
    lines.forEach((ps, i) => {
      const lw = width(ps);
      let x = stacked || !mark ? CX - lw / 2 : left + mark + fs * 0.34;
      const y = top + lh * (i + .5);
      o.fillStyle = "#e9ecf2"; o.fillText(ps[0], x, y); x += o.measureText(ps[0]).width;
      o.fillStyle = "#ff6a1a"; o.fillText(ps[1], x, y);
    });
    const data = o.getImageData(0, 0, W, H).data;
    let pts = [];
    for (let g = 2; g < 12; g++) {                                    // pas le plus fin qui tient dans N points
      pts = [];
      for (let y = 0; y < H; y += g) for (let x = (Math.floor(y / g) % 2) * g / 2 | 0; x < W; x += g) {
        const i = (y * W + x) * 4;
        if (data[i + 3] > 130) pts.push({ x: x - CX, y: y - CY, z: 0, hot: data[i + 2] < 120 ? 1 : 0 });
      }
      if (pts.length <= N) break;
    }
    if (!pts.length) return null;
    const out = [];
    for (let i = 0; i < N; i++) out.push(pts[Math.floor(i * pts.length / N)]);   // les points en trop doublent les voisins
    return { pts: out, bottom: top + blockH - CY, fs, dim: Math.pow(Math.min(1, pts.length / N), 0.75) };   // moins de points réels = lumière atténuée pour ne pas saturer
  };

  /* ---------- déroulé (secondes) ---------- */
  const T = full
    ? { in: 1.15, morph: 1.55, morphLen: 0.85, out: 2.95, outLen: 0.75 }
    : { in: 0.75, morph: 0, morphLen: 0, out: 1.05, outLen: 0.6 };
  const END = T.out + T.outLen;

  let P = null, word = null, t0 = 0, raf = 0, skipAt = -1, started = false;

  const prepare = () => {
    word = buildWord();
    if (!word) return false;
    const frame = full ? buildFrame() : null;
    // même ordre (de gauche à droite) pour les deux formes : les points glissent sans se croiser
    const byX = (p, q) => p.x - q.x || p.y - q.y;
    const B = word.pts.slice().sort(byX), A = frame ? frame.slice().sort(byX) : B;
    P = [];
    for (let i = 0; i < N; i++) {
      const a = A[i], b = B[i], r = rnd(i), r2 = rnd(i + 977);
      P.push({
        a, b,
        sx: a.x * 2.6, sy: a.y * 2.6 - 40, sz: 2400 + r * 900,          // départ : loin au fond, même dessin en plus grand
        dIn: (i / N) * 0.42 + r * 0.1,                                   // arrivée en vague de gauche à droite
        dMo: (i / N) * 0.3 + r2 * 0.12,
        dOut: Math.min(0.3, Math.hypot(b.x, b.y) / Math.max(W, H) * 0.55) + r * 0.06,   // le centre part en premier
        tw: r2 * 6.283
      });
    }
    return true;
  };

  const finish = () => {
    cancelAnimationFrame(raf);
    reveal();
    if (cv.parentNode) cv.parentNode.removeChild(cv);
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach(e => window.removeEventListener(e, skip));
    window.removeEventListener("resize", finish);
  };
  function skip() { if (skipAt < 0 && started) skipAt = (performance.now() - t0) / 1000; }

  const draw = now => {
    let t = (now - t0) / 1000;
    if (skipAt >= 0 && skipAt < T.out) t = T.out + (t - skipAt);        // on saute directement à la sortie
    if (t >= END) { finish(); return; }
    const out = (t - T.out) / T.outLen;                                 // 0 → 1 pendant la traversée
    if (out > 0) { reveal(); cv.style.pointerEvents = "none"; }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);
    const veil = out > 0 ? 1 - easeIO(Math.min(1, out * 1.15)) : 1;
    ctx.fillStyle = `rgba(13,15,18,${veil.toFixed(3)})`; ctx.fillRect(0, 0, W, H);
    // lueur chaude derrière la forme
    const glowA = Math.min(1, t / 0.9) * veil * 0.16;
    const gr = ctx.createRadialGradient(CX, CY, 0, CX, CY, Math.max(W, H) * 0.55);
    gr.addColorStop(0, `rgba(255,106,26,${glowA.toFixed(3)})`); gr.addColorStop(1, "rgba(255,106,26,0)");
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);

    const M = full ? easeIO((t - T.morph) / (T.morphLen + 0.3)) : 1;    // 0 = ossature, 1 = nom
    const ang = (1 - M) * (0.95 - 0.5 * Math.min(1, t / T.morph || 0)); // rotation de l'ossature autour de la verticale
    const tilt = (1 - M) * 0.3;
    const ca = Math.cos(ang), sa = Math.sin(ang), ct = Math.cos(tilt), st = Math.sin(tilt);
    const sweep = full ? (t - T.morph - T.morphLen + 0.1) / 0.5 : (t - T.in + 0.15) / 0.45;   // bande de lumière sur le nom
    const sweepX = -W * 0.6 + sweep * W * 1.2;

    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < N; i++) {
      const p = P[i];
      const qi = ease((t - p.dIn) / T.in);
      if (qi <= 0) continue;
      const m = full ? easeIO((t - T.morph - p.dMo) / T.morphLen) : 1;
      let x = p.a.x + (p.b.x - p.a.x) * m, y = p.a.y + (p.b.y - p.a.y) * m, z = p.a.z + (p.b.z - p.a.z) * m;
      if (m > 0 && m < 1) z -= Math.sin(m * 3.1416) * 140 * (0.4 + rnd(i + 31));          // le point s'avance pendant le changement de forme
      // rotation (vue légèrement plongeante)
      const x1 = x * ca - z * sa, z1 = x * sa + z * ca;
      const y1 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      x = x1; y = y1; z = z2;
      if (qi < 1) { x = p.sx + (x - p.sx) * qi; y = p.sy + (y - p.sy) * qi; z = p.sz + (z - p.sz) * qi; }
      let a = qi;
      if (out > 0) {                                                                        // traversée : le point fonce vers le visiteur
        const o = Math.max(0, (out - p.dOut) / (1 - p.dOut - 0.02)), oo = o * o * o;
        z -= oo * (D * 0.985 + z);
        a *= o < 0.75 ? 1 : Math.max(0, 1 - (o - 0.75) / 0.25);
      }
      const k = D / (D + z);
      if (k <= 0 || k > 40) continue;
      const X = CX + x * k, Y = CY + y * k;
      if (X < -40 || X > W + 40 || Y < -40 || Y > H + 40) continue;
      const hot = p.a.hot + (p.b.hot - p.a.hot) * m;
      const band = M > 0.9 ? Math.max(0, 1 - Math.abs(X - CX - sweepX - (Y - CY) * 0.4) / (W * 0.07)) : 0;
      const tw = 0.82 + 0.18 * Math.sin(t * 5 + p.tw);
      a *= Math.min(1, (0.5 + 0.5 * Math.min(1, k)) * tw + band * 0.6) * (1 - m * (1 - word.dim));
      if (a <= 0.01) continue;
      const R = Math.round(196 + (255 - 196) * hot + band * 40), G = Math.round(214 + (122 - 214) * hot + band * 50), B = Math.round(240 + (40 - 240) * hot + band * 60);
      const s = Math.min(26, (small ? 1.05 : 1.25) * k * (1 + band * 0.5));
      ctx.fillStyle = `rgba(${Math.min(255, R)},${Math.min(255, G)},${Math.min(255, B)},${a.toFixed(3)})`;
      if (s < 1.5) ctx.fillRect(X - s, Y - s, s * 2, s * 2);
      else { ctx.beginPath(); ctx.arc(X, Y, s, 0, 6.283); ctx.fill(); }
      if ((i & 7) === 0 && s > 0.9) {                                                       // halo d'un point sur huit
        ctx.fillStyle = `rgba(${Math.min(255, R)},${Math.min(255, G)},${Math.min(255, B)},${(a * 0.13).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(X, Y, s * 4.2, 0, 6.283); ctx.fill();
      }
    }

    // petite ligne de texte sous le nom
    ctx.globalCompositeOperation = "source-over";
    const capIn = full ? (t - T.morph - T.morphLen) / 0.4 : (t - T.in * 0.8) / 0.3;
    const capA = Math.max(0, Math.min(1, capIn)) * (out > 0 ? Math.max(0, 1 - out * 3) : 1);
    if (capA > 0) {
      const cap = isBrand ? "RDM  ·  BÉTON ARMÉ  ·  EUROCODE 2" : "GÉNIE CIVIL PRO";
      const cy = CY + word.bottom + (small ? 30 : 40);
      ctx.font = `500 ${small ? 11 : 13}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      try { ctx.letterSpacing = "2px"; } catch (e) { /* navigateur ancien */ }
      ctx.fillStyle = `rgba(154,163,175,${capA.toFixed(3)})`; ctx.fillText(cap, CX, cy);
      const lw = Math.min(W * 0.5, 220) * ease(capIn);
      ctx.fillStyle = `rgba(255,106,26,${(capA * 0.9).toFixed(3)})`; ctx.fillRect(CX - lw / 2, cy - (small ? 17 : 21), lw, 1.5);
    }
    raf = requestAnimationFrame(draw);
  };

  const start = () => {
    if (started || ended) return;
    if (document.hidden || !prepare()) { finish(); return; }
    started = true; t0 = performance.now();
    raf = requestAnimationFrame(draw);
  };

  ["pointerdown", "keydown", "wheel", "touchstart"].forEach(e => window.addEventListener(e, skip, { passive: true }));
  window.addEventListener("resize", finish);
  document.addEventListener("visibilitychange", () => { if (document.hidden && !ended) finish(); });
  setTimeout(() => { if (!ended) finish(); }, 7000);                    // garde-fou

  // on attend la police du titre (au plus 0,7 s) pour que le nom soit dessiné avec la bonne lettre
  let go = false; const launch = () => { if (!go) { go = true; start(); } };
  try { document.fonts.load('900 60px "Archivo"').then(launch, launch); } catch (e) { launch(); }
  setTimeout(launch, 700);
})();
