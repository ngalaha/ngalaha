/* Génie Civil Pro — ouverture immersive.
   Première page de la visite (environ 4,6 s) :
     1. un plan de chantier lumineux apparaît au sol, vu en perspective ;
     2. le bâtiment R+2 s'y construit étage par étage : poteaux qui montent, poutres qui se
        tracent, planchers qui se posent, pendant que la caméra tourne autour ;
     3. la descente de charges : une onde de lumière descend les poteaux jusqu'aux semelles,
        qui renvoient des cercles dans le sol ;
     4. l'ossature éclate en tourbillon et ses points écrivent le nom du site, avec un éclat
        de lumière et une onde de choc ;
     5. les points foncent vers le visiteur en laissant des traînées : la page apparaît.
   Pages suivantes : version courte (environ 1,8 s) avec le nom de la page.
   Un clic, une touche, un défilement ou un toucher accélère la séquence jusqu'à la sortie.
   Rien ne se joue si le visiteur a demandé moins d'animations (script en tête de page).
   La classe « intro » sur <html> est posée par ce petit script ; styles.css prévoit une
   sortie de secours si ce fichier ne se charge pas. */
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
    "livre-beton-arme-eurocode-2": "Béton armé", "livre-bonnes-pratiques-construction": "Bonnes pratiques", "livre-exploiter-son-terrain": "Ton terrain", "cours-beton-arme": "Béton armé", "cours-rdm": "Cours RDM",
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

  /* ---------- toiles : affichage, couche de lumière (avec traînées), deux réductions pour le halo ---------- */
  cv.className = "intro-cv"; cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth, H = window.innerHeight;
  const small = W < 720;
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const Lc = mk(W * dpr, H * dpr), L = Lc.getContext("2d");
  const S1 = mk(W / 4, H / 4), s1 = S1.getContext("2d"), S2 = mk(W / 14, H / 14), s2 = S2.getContext("2d");
  L.setTransform(dpr, 0, 0, dpr, 0, 0);
  const N = full ? (small ? 1500 : 3000) : (small ? 1000 : 1700);
  const CX = W / 2, CY = H * 0.47, D = 900;              // centre de l'écran, distance de la caméra

  const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const ease = x => 1 - Math.pow(1 - clamp(x), 3);
  const easeIO = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const rnd = i => { const k = Math.sin(i * 127.1 + 311.7) * 43758.5453; return k - Math.floor(k); };

  /* ---------- déroulé (secondes) ---------- */
  const T = full
    ? { build: 0.3, lvl: 0.36, pulse: 1.75, pulseLen: 0.55, morph: 2.4, morphLen: 0.8, out: 3.85, outLen: 0.75 }
    : { in: 0.8, morph: 0, morphLen: 0, out: 1.2, outLen: 0.6 };
  const END = T.out + T.outLen;
  const FLARE = full ? T.morph + T.morphLen + 0.22 : T.in - 0.05;       // instant de l'éclat sur le nom

  /* ---------- le bâtiment : poteaux, poutres, semelles, planchers ---------- */
  const a = small ? Math.min(W * 0.2, H * 0.15) : Math.min(W * 0.115, H * 0.185);   // trame entre poteaux
  const hgt = a * 0.8, XS = [-1.5, -0.5, 0.5, 1.5], ZS = [-0.75, 0.75], LV = 3, Y0 = hgt * LV / 2;   // Y0 = niveau du sol
  const members = [];                                    // {p:[x1,y1,z1,x2,y2,z2], kind, t0, dur}  kind : 0 poteau, 1 poutre, 2 semelle
  const buildFrame = () => {
    XS.forEach(x => ZS.forEach(z => members.push({ p: [x * a - a * .17, Y0, z * a, x * a + a * .17, Y0, z * a], kind: 2, t0: T.build, dur: 0.2 })));
    for (let l = 0; l < LV; l++) {
      const tc = T.build + 0.12 + l * T.lvl, y = Y0 - (l + 1) * hgt;
      XS.forEach(x => ZS.forEach(z => members.push({ p: [x * a, Y0 - l * hgt, z * a, x * a, y, z * a], kind: 0, t0: tc + rnd(x * 7 + z * 3 + l) * 0.05, dur: 0.3 })));
      ZS.forEach(z => { for (let i = 0; i < XS.length - 1; i++) members.push({ p: [XS[i] * a, y, z * a, XS[i + 1] * a, y, z * a], kind: 1, t0: tc + 0.24 + i * 0.03, dur: 0.24, top: l === LV - 1 }); });
      XS.forEach(x => members.push({ p: [x * a, y, ZS[0] * a, x * a, y, ZS[1] * a], kind: 1, t0: tc + 0.26, dur: 0.24, top: l === LV - 1 }));
    }
    const len = m => Math.hypot(m.p[3] - m.p[0], m.p[4] - m.p[1], m.p[5] - m.p[2]);
    const total = members.reduce((t, m) => t + len(m), 0);
    const nSlab = Math.round(N * 0.3), nMem = N - nSlab, out = [];
    let acc = 0;
    members.forEach(m => {
      const from = Math.round(acc / total * nMem); acc += len(m); const n = Math.round(acc / total * nMem) - from, q = m.p;
      for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : .5; out.push({ x: q[0] + (q[3] - q[0]) * k, y: q[1] + (q[4] - q[1]) * k, z: q[2] + (q[5] - q[2]) * k, hot: m.kind === 1 ? 1 : m.kind === 2 ? .7 : 0, kind: m.kind, top: !!m.top, arr: m.t0 + k * m.dur, w: 1 }); }
    });
    // planchers : une trame de points par niveau, posée en onde à partir du centre
    const per = Math.floor(nSlab / LV), nx = Math.max(6, Math.round(Math.sqrt(per * 2))), nz = Math.max(3, Math.floor(per / nx));
    for (let l = 0; l < LV; l++) {
      const ts = T.build + 0.12 + l * T.lvl + 0.4, y = Y0 - (l + 1) * hgt;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const x = (i / (nx - 1) - .5) * 3 * a, z = (j / (nz - 1) - .5) * 1.5 * a;
        out.push({ x, y, z, hot: 0.12, kind: 3, top: false, arr: ts + Math.hypot(x, z * 1.6) / (a * 2) * 0.22, w: 0.5 });
      }
    }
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


  /* ---------- poussière de lumière en profondeur ---------- */
  const dust = [];
  for (let i = 0, n = small ? 60 : 130; i < n; i++) dust.push({ x: (rnd(i * 3 + 1) - .5) * W * 1.9, y: (rnd(i * 3 + 2) - .5) * H * 1.7, z: rnd(i * 3 + 3) * 1500 - 350, tw: rnd(i + 50) * 6.283 });

  /* ---------- couleurs préparées une fois : chaleur (bleu acier → orange) × blanc × transparence ---------- */
  const styles = {};
  const col = (hot, white, alpha) => {
    const hi = Math.round(clamp(hot) * 8), wi = Math.round(clamp(white) * 4), ai = Math.round(clamp(alpha) * 20);
    if (!ai) return null;
    const key = (hi * 5 + wi) * 21 + ai;
    if (!styles[key]) {
      const h = hi / 8, w = wi / 4;
      let r = 190 + (255 - 190) * h, g = 210 + (120 - 210) * h, b = 240 + (38 - 240) * h;
      r += (255 - r) * w; g += (246 - g) * w; b += (232 - b) * w;
      styles[key] = `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${(ai / 20).toFixed(2)})`;
    }
    return styles[key];
  };

  let P = null, word = null, raf = 0, started = false, skipping = false, last = 0, tt = 0;
  let ca = 1, sa = 0, ct = 1, st = 0, zoom = 1;                         // caméra de l'image en cours
  const pr = [0, 0, 0];                                                  // projection : X, Y, échelle
  const project = (x, y, z) => {
    const x1 = x * ca - z * sa, z1 = x * sa + z * ca, y1 = y * ct - z1 * st, z2 = y * st + z1 * ct, d = D + z2;
    if (d < 130) { pr[2] = 0; return false; }
    const k = D / d * zoom; pr[0] = CX + x1 * k; pr[1] = CY + y1 * k; pr[2] = k; return true;
  };
  const line3 = (x1, y1, z1, x2, y2, z2) => {                            // segment 3D ajouté au tracé en cours
    if (!project(x1, y1, z1)) return; const X = pr[0], Y = pr[1];
    if (!project(x2, y2, z2)) return; L.moveTo(X, Y); L.lineTo(pr[0], pr[1]);
  };
  const ring = (cx, cz, r, n) => {                                       // cercle posé sur le sol
    let first = true;
    for (let i = 0; i <= n; i++) { const an = i / n * 6.2832; if (!project(cx + Math.cos(an) * r, Y0, cz + Math.sin(an) * r)) { first = true; continue; } if (first) { L.moveTo(pr[0], pr[1]); first = false; } else L.lineTo(pr[0], pr[1]); }
  };

  const prepare = () => {
    word = buildWord();
    if (!word) return false;
    const frame = full ? buildFrame() : null;
    // même ordre (de gauche à droite) pour les deux formes : les points glissent sans se croiser
    const byX = (p, q) => p.x - q.x || p.y - q.y;
    const B = word.pts.slice().sort(byX), A = frame ? frame.slice().sort(byX) : B;
    P = [];
    for (let i = 0; i < N; i++) {
      const pa = A[i], b = B[i], r = rnd(i), r2 = rnd(i + 977);
      const sp = 2.2 + r2 * 1.6, an = r * 6.2832;
      P.push({
        a: pa, b, r, r2,
        // version courte : départ loin au fond, sur une spirale
        sx: b.x * sp + Math.cos(an) * 260, sy: b.y * sp + Math.sin(an) * 260, sz: 1900 + r * 1500,
        dIn: (i / N) * 0.3 + r * 0.12,
        dMo: (i / N) * 0.26 + r2 * 0.16,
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
  function skip() { if (started) skipping = true; }

  const dot = (X, Y, s, style) => {
    if (!style) return;
    L.fillStyle = style;
    if (s < 1.6) L.fillRect(X - s, Y - s, s * 2, s * 2);
    else { L.beginPath(); L.arc(X, Y, s, 0, 6.2832); L.fill(); }
  };

  const draw = now => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    tt += dt * (skipping && tt < T.out ? 9 : skipping ? 1.5 : 1);        // passer = avance rapide jusqu'à la sortie
    const t = tt;
    if (t >= END) { finish(); return; }
    const out = (t - T.out) / T.outLen;                                 // 0 → 1 pendant la traversée
    if (out > 0) { reveal(); cv.style.pointerEvents = "none"; }

    /* caméra : elle tourne autour du bâtiment en s'approchant, puis se met de face pour le nom */
    const M = full ? easeIO((t - T.morph) / (T.morphLen + 0.3)) : 1;    // 0 = bâtiment, 1 = nom
    const orbit = full ? clamp(t / T.morph) : 1;
    const spin = full ? (1 - M) * (1.2 - 0.78 * (1 - Math.pow(1 - orbit, 2))) : (1 - ease(t / T.in)) * -0.85;
    const tilt = full ? (1 - M) * (0.4 - 0.08 * orbit) : (1 - ease(t / T.in)) * 0.25;
    ca = Math.cos(spin); sa = Math.sin(spin); ct = Math.cos(tilt); st = Math.sin(tilt);
    zoom = full ? 1 - (1 - M) * 0.2 * (1 - ease(orbit)) : 1;

    /* couche de lumière : l'image précédente s'estompe au lieu d'être effacée → traînées */
    L.globalCompositeOperation = "destination-out";
    L.fillStyle = `rgba(0,0,0,${out > 0 ? 0.2 : (full && M > 0 && M < 1) ? 0.3 : 0.5})`;
    L.fillRect(0, 0, W, H);
    L.globalCompositeOperation = "lighter";

    // poussière
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      let z = d.z;
      const x1 = d.x * ca - z * sa; let z1 = d.x * sa + z * ca;
      if (out > 0) z1 -= Math.pow(clamp(out * 1.1), 3) * (D * 0.97 + z1);
      const dd = D + z1; if (dd < 60) continue;
      const k = D / dd, X = CX + x1 * k, Y = CY + (d.y - t * 9) * k;
      if (X < 0 || X > W || Y < 0 || Y > H) continue;
      dot(X, Y, Math.min(6, 0.8 * k), col(0.15, 0, clamp(t / 0.6) * (0.16 + 0.1 * Math.sin(t * 2 + d.tw)) * Math.min(1.6, k)));
    }

    if (full && M < 1) {
      const fadeS = 1 - clamp((t - T.morph) / 0.4);                     // plan et traits s'effacent quand l'ossature éclate
      /* plan au sol */
      const gA = clamp(t / 0.5) * fadeS;
      if (gA > 0.01 && project(0, Y0, 0)) {
        const G = a * 3.5, step = a / 2, n = Math.round(G / step);
        const gx = pr[0], gy = pr[1], gr = L.createRadialGradient(gx, gy, 0, gx, gy, G * 1.25);
        gr.addColorStop(0, `rgba(120,165,225,${(0.5 * gA).toFixed(3)})`); gr.addColorStop(0.55, `rgba(120,165,225,${(0.16 * gA).toFixed(3)})`); gr.addColorStop(1, "rgba(120,165,225,0)");
        L.strokeStyle = gr; L.lineWidth = 1; L.beginPath();
        for (let i = -n; i <= n; i++) for (let j = -4; j < 4; j++) {
          const c = i * step, u = j * G / 4, v = (j + 1) * G / 4;
          line3(c, Y0, u, c, Y0, v); line3(u, Y0, c, v, Y0, c);
        }
        L.stroke();
      }
      /* traits de l'ossature : chaque élément se trace de son origine vers son extrémité */
      for (let kind = 0; kind < 3; kind++) {
        L.strokeStyle = kind === 1 ? `rgba(255,120,40,${(0.42 * fadeS).toFixed(3)})` : kind === 2 ? `rgba(255,150,80,${(0.42 * fadeS).toFixed(3)})` : `rgba(190,212,244,${(0.3 * fadeS).toFixed(3)})`;
        L.lineWidth = kind === 2 ? 2 : 1.1; L.beginPath();
        for (let i = 0; i < members.length; i++) {
          const m = members[i]; if (m.kind !== kind) continue;
          const q = clamp((t - m.t0) / m.dur); if (q <= 0) continue;
          const p = m.p; line3(p[0], p[1], p[2], p[0] + (p[3] - p[0]) * q, p[1] + (p[4] - p[1]) * q, p[2] + (p[5] - p[2]) * q);
        }
        L.stroke();
      }
      /* descente de charges : une onde descend les poteaux, les semelles renvoient des cercles */
      const pq = (t - T.pulse) / T.pulseLen;
      if (pq > 0 && pq < 1) {
        const top = Y0 - LV * hgt, y = top + (Y0 - top) * pq, y2 = Math.max(top, y - hgt * 0.55);
        L.strokeStyle = `rgba(255,190,140,${(0.5 * fadeS).toFixed(3)})`; L.lineWidth = 2.2; L.beginPath();
        XS.forEach(x => ZS.forEach(z => line3(x * a, y2, z * a, x * a, y, z * a)));
        L.stroke();
      }
      const rq = (t - T.pulse - T.pulseLen * 0.92) / 0.75;
      if (rq > 0 && rq < 1) {
        L.strokeStyle = `rgba(255,140,60,${(0.75 * Math.pow(1 - rq, 1.5) * fadeS).toFixed(3)})`; L.lineWidth = 1.5; L.beginPath();
        XS.forEach(x => ZS.forEach(z => ring(x * a, z * a, a * (0.12 + 0.75 * ease(rq)), 26)));
        ring(0, 0, a * (0.6 + 3.4 * ease(rq)), 64);
        L.stroke();
      }
    }

    /* les points */
    const sweep = (t - FLARE + 0.05) / 0.55;                             // bande de lumière qui traverse le nom
    const sweepX = -W * 0.6 + sweep * W * 1.2;
    const pulseY = full ? Y0 - LV * hgt + LV * hgt * ((t - T.pulse) / T.pulseLen) : 0;
    const base = small ? 1.0 : 1.2;
    for (let i = 0; i < N; i++) {
      const p = P[i], pa = p.a, b = p.b;
      let m = 1, x, y, z, vis = 1, flash = 0, wgt = 1, hot = b.hot;
      if (full) {
        m = easeIO((t - T.morph - p.dMo) / T.morphLen);
        const since = t - pa.arr;
        if (since <= 0) continue;
        vis = clamp(since / 0.08); flash = Math.max(0, 1 - since / 0.4) * (1 - m);
        x = pa.x; y = pa.y; z = pa.z;
        if (pa.kind === 3) y += (1 - ease(since / 0.35)) * hgt * 0.3;                       // le plancher se pose
        if (m < 1) {                                                                         // lumière de la descente de charges
          if (pa.kind === 0) flash = Math.max(flash, 1 - Math.abs(pa.y - pulseY) / (hgt * 0.4));
          else if (pa.top) flash = Math.max(flash, 1 - Math.abs(t - T.pulse) / 0.3);
          else if (pa.kind === 2) flash = Math.max(flash, 1 - Math.abs(t - T.pulse - T.pulseLen) / 0.3);
        }
        if (m > 0) {
          const sw = Math.sin(m * 3.1416);                                                  // tourbillon pendant le changement de forme
          x += (b.x - x) * m + (-pa.y * 0.5 + (p.r - .5) * 160) * sw;
          y += (b.y - y) * m + (pa.x * 0.32 + (p.r2 - .5) * 160) * sw;
          z += (0 - z) * m - sw * 260 * (0.3 + p.r);
        }
        wgt = pa.w + (1 - pa.w) * m; hot = pa.hot + (b.hot - pa.hot) * m;
      } else {
        const qi = ease((t - p.dIn) / T.in);
        if (qi <= 0) continue;
        vis = qi; x = p.sx + (b.x - p.sx) * qi; y = p.sy + (b.y - p.sy) * qi; z = p.sz * (1 - qi);
      }
      const x1 = x * ca - z * sa, z1 = x * sa + z * ca, y1 = y * ct - z1 * st; let z2 = y * st + z1 * ct;
      let al = vis;
      if (out > 0) {                                                                        // traversée : le point fonce vers le visiteur
        const o = clamp((out - p.dOut) / (1 - p.dOut - 0.02)), oo = o * o * o;
        z2 -= oo * (D * 0.985 + z2);
        al *= o < 0.78 ? 1 : Math.max(0, 1 - (o - 0.78) / 0.22);
      }
      const dd = D + z2; if (dd < 20) continue;
      const k = D / dd * zoom; if (k > 40) continue;
      const X = CX + x1 * k, Y = CY + y1 * k;
      if (X < -40 || X > W + 40 || Y < -40 || Y > H + 40) continue;
      const band = M > 0.9 ? Math.max(0, 1 - Math.abs(X - CX - sweepX - (Y - CY) * 0.4) / (W * 0.07)) : 0;
      const tw = 0.84 + 0.16 * Math.sin(t * 5 + p.tw);
      al *= Math.min(1, (0.55 + 0.45 * Math.min(1, k)) * tw * wgt * 0.58 + flash * 0.28 + band * 0.25) * (1 - m * (1 - word.dim));
      if (out > 0 && k > 1.2) al /= 1 + (k - 1.2) * 0.9;                                    // un point très proche est grand : on l'adoucit
      dot(X, Y, Math.min(11, base * k * (0.75 + 0.25 * wgt) * (1 + flash * 0.8 + band * 0.35)), col(hot, Math.max(flash * 0.6, band * 0.45), al));
    }

    /* éclat et onde de choc quand le nom se forme */
    const fq = (t - FLARE) / 0.7;
    if (fq > 0 && fq < 1 && out <= 0) {
      const fa = Math.min(1, fq / 0.3) * Math.pow(1 - fq, 2), fw   // montée douce puis extinction : pas de flash brusque
      = W * (0.25 + 0.75 * ease(fq * 2.2));
      const lg = L.createLinearGradient(CX - fw / 2, 0, CX + fw / 2, 0);
      lg.addColorStop(0, "rgba(255,150,70,0)"); lg.addColorStop(0.5, `rgba(255,214,180,${(0.55 * fa).toFixed(3)})`); lg.addColorStop(1, "rgba(255,150,70,0)");
      L.fillStyle = lg; L.fillRect(CX - fw / 2, CY - 1.2, fw, 2.4);
      L.fillStyle = lg; L.globalAlpha = 0.14; L.fillRect(CX - fw / 2, CY - 7, fw, 14); L.globalAlpha = 1;
      L.strokeStyle = `rgba(255,150,70,${(0.38 * fa).toFixed(3)})`; L.lineWidth = 1.4;
      L.beginPath(); L.ellipse(CX, CY, Math.max(W, H) * 0.62 * ease(fq), Math.max(W, H) * 0.62 * ease(fq) * 0.62, 0, 0, 6.2832); L.stroke();
    }

    /* assemblage : voile, lueur, couche de lumière, halo */
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    const veil = out > 0 ? 1 - easeIO(Math.min(1, out * 1.15)) : 1;
    ctx.fillStyle = `rgba(13,15,18,${veil.toFixed(3)})`; ctx.fillRect(0, 0, W, H);
    const boom = Math.max(0, 1 - Math.abs(t - FLARE) / 0.5) * 0.035;      // très léger : la lumière ne « claque » jamais
    const glowA = (Math.min(1, t / 0.9) * 0.13 + boom) * veil;
    const gr = ctx.createRadialGradient(CX, CY, 0, CX, CY, Math.max(W, H) * 0.58);
    gr.addColorStop(0, `rgba(255,106,26,${glowA.toFixed(3)})`); gr.addColorStop(1, "rgba(255,106,26,0)");
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(Lc, 0, 0, W, H);
    s1.clearRect(0, 0, S1.width, S1.height); s1.drawImage(Lc, 0, 0, S1.width, S1.height);
    s2.clearRect(0, 0, S2.width, S2.height); s2.drawImage(S1, 0, 0, S2.width, S2.height);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.3; ctx.drawImage(S1, 0, 0, W, H);
    ctx.globalAlpha = 0.4; ctx.drawImage(S2, 0, 0, W, H);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";

    // petite ligne de texte sous le nom
    const capIn = (t - FLARE) / 0.35;
    const capA = clamp(capIn) * (out > 0 ? Math.max(0, 1 - out * 3) : 1);
    if (capA > 0) {
      const cap = isBrand ? "COMPRENDRE  ·  BIEN CONSTRUIRE" : "GÉNIE CIVIL PRO";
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
    started = true; last = performance.now();
    raf = requestAnimationFrame(draw);
  };

  ["pointerdown", "keydown", "wheel", "touchstart"].forEach(e => window.addEventListener(e, skip, { passive: true }));
  window.addEventListener("resize", finish);
  document.addEventListener("visibilitychange", () => { if (document.hidden && !ended) finish(); });
  setTimeout(() => { if (!ended) finish(); }, 9000);                    // garde-fou

  // on attend la police du titre (au plus 0,7 s) pour que le nom soit dessiné avec la bonne lettre
  let go = false; const launch = () => { if (!go) { go = true; start(); } };
  try { document.fonts.load('900 60px "Archivo"').then(launch, launch); } catch (e) { launch(); }
  setTimeout(launch, 700);
})();
