/* Génie Civil Pro — schémas animés et outils interactifs des pages de cours */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (v, d = 2) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const f1 = v => (Math.round(v * 10) / 10).toString();

  /* ---------- 1. Dessin progressif des schémas quand ils entrent à l'écran ---------- */
  const figs = $$(".fig");
  figs.forEach(f => $$(".draw", f).forEach(p => {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (_) { /* masqué */ }
  }));
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.22 });
    figs.forEach(f => { f.classList.add("anim"); io.observe(f); });
  }

  /* ---------- briques de dessin ---------- */
  const pin = (x, y) => `<path class="sp" d="M${x} ${y}l-11 16h22z"/><path class="sp" d="M${x - 18} ${y + 16}h36"/><path class="hat" d="${[1, 2, 3, 4, 5].map(i => `M${x - 18 + 6 * i} ${y + 16}l-4 6`).join("")}"/>`;
  const roller = (x, y) => `<path class="sp" d="M${x} ${y}l-10 12h20z"/><circle class="sp" cx="${x - 5}" cy="${y + 15.5}" r="3.4"/><circle class="sp" cx="${x + 5}" cy="${y + 15.5}" r="3.4"/><path class="sp" d="M${x - 18} ${y + 19}h36"/><path class="hat" d="${[1, 2, 3, 4, 5].map(i => `M${x - 18 + 6 * i} ${y + 19}l-4 6`).join("")}"/>`;
  const adown = (x, y0, y1, c = "pl", h = "plh") => `<path class="${c}" d="M${x} ${y0}V${y1 - 7}"/><path class="${h}" d="M${x - 3.6} ${y1 - 8}L${x} ${y1}L${x + 3.6} ${y1 - 8}z"/>`;
  const aup = (x, y0, y1) => `<path class="rc" d="M${x} ${y0}V${y1 + 7}"/><path class="rch" d="M${x - 3.6} ${y1 + 8}L${x} ${y1}L${x + 3.6} ${y1 + 8}z"/>`;
  const txt = (x, y, s, c = "t", a = "middle") => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
  const sub = (a, b) => `${a}<tspan class="sub" dy="3">${b}</tspan><tspan dy="-3">`;

  /* ---------- 2. Outil : réactions d'appui ---------- */
  function reactions(root) {
    const svg = $(".w-svg", root), out = $('[data-out="txt"]', root);
    const inP = $('[data-in="P"]', root), inA = $('[data-in="a"]', root);
    const L = 6, x0 = 60, x1 = 660, sc = 100;
    const draw = () => {
      const P = +inP.value, a = +inA.value;
      const RB = P * a / L, RA = P - RB;
      $('[data-out="P"]', root).textContent = P;
      $('[data-out="a"]', root).textContent = fmt(a, 2);
      const xp = x0 + a * sc;
      const lenA = Math.max(0, RA * 0.9), lenB = Math.max(0, RB * 0.9);
      let s = `<path class="bm" d="M${x0} 100H${x1}"/>` + pin(x0, 106) + roller(x1, 106);
      s += adown(xp, 38, 92) + txt(xp + (a > 4.8 ? -9 : 9), 52, `P = ${P} kN`, "t acc", a > 4.8 ? "end" : "start");
      if (a > 0.3) s += `<path class="dl" d="M${x0} 22H${xp}M${x0} 17V27M${xp} 17V27"/>` + txt((x0 + xp) / 2, 15, `a = ${fmt(a, 2)} m`, "t dim");
      if (a < L - 0.3) s += `<path class="dl" d="M${xp} 22H${x1}M${x1} 17V27"/>` + txt((xp + x1) / 2, 15, `${fmt(L - a, 2)} m`, "t dim");
      if (RA > 0.01) s += aup(x0, 205, 205 - lenA);
      if (RB > 0.01) s += aup(x1, 205, 205 - lenB);
      s += txt(x0, 224, `R<tspan class="sub" dy="3">A</tspan><tspan dy="-3"> = ${fmt(RA, 2)} kN`, "t grn") + txt(x1, 224, `R<tspan class="sub" dy="3">B</tspan><tspan dy="-3"> = ${fmt(RB, 2)} kN`, "t grn");
      svg.innerHTML = s;
      out.textContent =
        `ΣM/A = 0 :  RB × 6 = P × a   →   RB = ${P} × ${fmt(a, 2)} / 6 = ${fmt(RB, 2)} kN\n` +
        `ΣFy = 0 :  RA = P − RB = ${P} − ${fmt(RB, 2)} = ${fmt(RA, 2)} kN`;
    };
    root.addEventListener("input", draw);
    draw();
  }

  /* ---------- 3. Outil : moment d'inertie d'un rectangle ---------- */
  function inertia(root) {
    const svg = $(".w-svg", root), out = $('[data-out="txt"]', root);
    const inB = $('[data-in="b"]', root), inH = $('[data-in="h"]', root);
    const REF = 25 * 50 ** 3 / 12;
    const draw = () => {
      const b = +inB.value, h = +inH.value;
      $('[data-out="b"]', root).textContent = b; $('[data-out="h"]', root).textContent = h;
      const s = 2.6, w = b * s, ht = h * s, cx = 170, cy = 125;
      let g = `<rect class="sec" x="${cx - w / 2}" y="${cy - ht / 2}" width="${w}" height="${ht}" rx="2"/>`;
      g += `<path class="na" d="M${cx - w / 2 - 26} ${cy}H${cx + w / 2 + 26}"/><circle class="m-dot" cx="${cx}" cy="${cy}" r="4"/>` + txt(cx + w / 2 + 30, cy + 4, "G", "t acc", "start");
      g += `<path class="dl" d="M${cx - w / 2} ${cy + ht / 2 + 14}H${cx + w / 2}M${cx - w / 2} ${cy + ht / 2 + 9}V${cy + ht / 2 + 19}M${cx + w / 2} ${cy + ht / 2 + 9}V${cy + ht / 2 + 19}"/>` + txt(cx, cy + ht / 2 + 30, `b = ${b} cm`, "t dim");
      g += `<path class="dl" d="M${cx + w / 2 + 14} ${cy - ht / 2}V${cy + ht / 2}M${cx + w / 2 + 9} ${cy - ht / 2}H${cx + w / 2 + 19}M${cx + w / 2 + 9} ${cy + ht / 2}H${cx + w / 2 + 19}"/>` + txt(cx + w / 2 + 24, cy - ht / 2 + 12, `h = ${h}`, "t dim", "start");
      svg.innerHTML = g;
      const I = b * h ** 3 / 12, W = b * h ** 2 / 6;
      out.textContent =
        `I = b × h³ / 12 = ${b} × ${h}³ / 12 = ${fmt(I, 0)} cm⁴\n` +
        `W = b × h² / 6 = ${fmt(W, 0)} cm³\n` +
        (I >= REF ? `Par rapport à une section 25 × 50 cm : ${fmt(I / REF, 2)} fois l'inertie` : `Par rapport à une section 25 × 50 cm : ${fmt(I / REF * 100, 1)} % de l'inertie`);
    };
    root.addEventListener("input", draw);
    $('[data-act="turn"]', root).addEventListener("click", () => {
      const b = +inB.value, h = +inH.value;
      inB.value = Math.min(h, +inB.max); inH.value = Math.min(b, +inH.max);
      draw();
    });
    draw();
  }

  $$('[data-widget="reactions"]').forEach(reactions);
  $$('[data-widget="inertia"]').forEach(inertia);
})();
