/* Génie Civil Pro — champ de lumière de l'en-tête.
   Des points lumineux arrivent en ordre, colonne par colonne, et forment une trame
   qui ondule comme une dalle qui fléchit. Aucun effet si l'utilisateur a demandé
   moins d'animations : une image fixe est dessinée à la place. */
(() => {
  "use strict";
  const cv = document.querySelector("canvas.lightfield");
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const INTRO = 1.5;                       // durée d'arrivée d'un point (s)
  let W = 0, H = 0, cols = 0, rows = 0, pts = [], raf = 0, visible = true, t0 = 0;
  let mx = -9999, my = -9999;

  const build = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    if (!W || !H) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const small = W < 720;
    cols = small ? 30 : 58; rows = small ? 15 : 20;
    pts = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      // position de départ : dispersée, déterministe (pas de hasard d'un chargement à l'autre)
      const k = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453, rnd = k - Math.floor(k);
      const k2 = Math.sin(c * 39.346 + r * 11.135) * 24634.6345, rnd2 = k2 - Math.floor(k2);
      pts.push({ u: c / (cols - 1) - 0.5, v: r / (rows - 1), sx: rnd * W, sy: rnd2 * H * 0.9, delay: (c / cols) * 1.1 + (r / rows) * 0.35 });
    }
  };

  const frame = now => {
    raf = 0;
    if (!W) return;
    const t = reduce ? 40 : (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const sweep = ((t * 0.11) % 1.6) - 0.3;           // bande de lumière qui traverse la trame
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const persp = 1 / (0.46 + (1 - p.v) * 1.4);     // 0,54 au fond → 2,2 au premier plan
      const wave = Math.sin(p.u * 7.5 + t * 0.85) * Math.cos(p.v * 4.6 - t * 0.55);
      let x = W / 2 + p.u * W * 0.92 * persp;
      let y = H * 0.2 + persp * H * 0.35 - wave * 15 * persp;
      const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
      const near = d2 < 26000 ? 1 - d2 / 26000 : 0;   // le pointeur soulève la trame
      y -= near * 16;
      let e = 1;
      if (!reduce) {
        const q = (t - p.delay) / INTRO;
        if (q <= 0) continue;
        if (q < 1) { e = 1 - Math.pow(1 - q, 3); x = p.sx + (x - p.sx) * e; y = p.sy + (y - p.sy) * e; }
      }
      if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
      const band = Math.max(0, 1 - Math.abs(p.u + 0.5 + p.v * 0.25 - sweep) * 7);
      const hot = Math.min(1, Math.max(0, wave * 0.6 + 0.15) + band * 0.8 + near);   // 0 = bleu acier, 1 = orange
      const a = e * Math.min(1, (0.44 + 0.4 * (wave + 1) / 2 + band * 0.5 + near * 0.5)) * (0.6 + 0.4 * p.v);
      const R = Math.round(165 + (255 - 165) * hot), G = Math.round(200 + (122 - 200) * hot), B = Math.round(240 + (40 - 240) * hot);
      const s = 0.85 + persp * 0.75 + band * 0.7 + near * 0.8;
      ctx.fillStyle = `rgba(${R},${G},${B},${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, s, 0, 6.283); ctx.fill();
      if (hot > 0.55 && s > 1.1) {                    // halo des points les plus lumineux
        ctx.fillStyle = `rgba(${R},${G},${B},${(a * 0.16).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(x, y, s * 3.4, 0, 6.283); ctx.fill();
      }
    }
    ctx.globalCompositeOperation = "source-over";
    if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && !reduce && visible && !document.hidden) raf = requestAnimationFrame(frame); };

  build();
  t0 = performance.now();
  window.addEventListener("gcp:intro-end", () => { t0 = performance.now(); });   // la trame arrive quand l'ouverture se termine
  if (reduce) { frame(0); }
  else {
    kick();
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; kick(); }).observe(cv);
    document.addEventListener("visibilitychange", kick);
    window.addEventListener("pointermove", ev => {
      if (ev.pointerType === "touch") return;
      const b = cv.getBoundingClientRect(); mx = ev.clientX - b.left; my = ev.clientY - b.top;
    }, { passive: true });
  }
  let rz = 0;
  window.addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(() => { if (cv.clientWidth !== W) { build(); if (reduce) frame(0); } }, 160);
  });
})();
