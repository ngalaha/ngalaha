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
  // fraction empilée : numérateur, barre horizontale, dénominateur (styles : span.frac)
  const fr = (n, d) => `<span class="frac"><span class="fn">${n}</span><span class="fs">/</span><span class="fd">${d}</span></span>`;
  const sb = (a, b) => `${a}<sub>${b}</sub>`;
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
      out.innerHTML =
        `ΣM/A = 0 :  ${sb("R", "B")} × 6 = P × a   →   ${sb("R", "B")} = ${fr(`${P} × ${fmt(a, 2)}`, 6)} = ${fmt(RB, 2)} kN\n` +
        `ΣFy = 0 :  ${sb("R", "A")} = P − ${sb("R", "B")} = ${P} − ${fmt(RB, 2)} = ${fmt(RA, 2)} kN`;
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
      out.innerHTML =
        `I = ${fr("b × h³", 12)} = ${fr(`${b} × ${h}³`, 12)} = ${fmt(I, 0)} cm⁴\n` +
        `W = ${fr("b × h²", 6)} = ${fmt(W, 0)} cm³\n` +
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

  /* ---------- 4. Outil : ferraillage d'une poutre en flexion simple (ELU, Eurocode 2) ---------- */
  function ferraillage(root) {
    const svg = $(".w-svg", root), out = $('[data-out="txt"]', root), big = $('[data-out="as"]', root), st = $('[data-out="status"]', root);
    const ins = {}; $$("[data-in]", root).forEach(i => { ins[i.dataset.in] = i; });
    const defaults = {}; for (const k in ins) defaults[k] = ins[k].value;
    const DIAM = [10, 12, 14, 16, 20, 25, 32];
    const area = d => Math.PI * d * d / 4;
    // barres qui tiennent sur un lit : enrobage 30 mm + cadre 8 mm de chaque côté, espace libre max(Ø, 20 mm)
    const fits = (n, d, b) => n * d + (n - 1) * Math.max(d, 20) + 2 * 38 <= b;
    const pick = (As, b) => {
      let best = null;
      // d'abord un lit en Ø ≤ 25, puis deux lits, puis seulement les Ø 32
      for (const [layers, dmax] of [[1, 25], [2, 25], [1, 32], [2, 32]]) {
        for (const d of DIAM) for (let n = 2; n <= 8; n++) {
          if (d > dmax || !fits(n, d, b)) break;
          const A = layers * n * area(d);
          if (A >= As && (!best || A < best.A - 1e-6)) best = { n, d, layers, A };
        }
        if (best) return best;
      }
      return null;
    };
    const num = k => { const v = parseFloat(String(ins[k].value).replace(",", ".")); return isFinite(v) ? v : NaN; };
    const draw = () => {
      const b = num("b") * 10, h = num("h") * 10, d = num("d") * 10, fck = num("fck"), fyk = num("fyk"), g = num("g"), q = num("q"), L = num("L");
      const bad = [b, h, d, g, q, L].some(v => !isFinite(v)) || b < 100 || h < 150 || d < 100 || L <= 0 || g < 0 || q < 0 || g + q <= 0;
      const setStatus = (cls, t) => { st.className = "calc-status " + cls; st.textContent = t; };
      if (bad) { big.textContent = ""; out.textContent = "Entre des valeurs positives pour la section, la portée et les charges."; setStatus("warn", "Valeurs incomplètes."); svg.innerHTML = ""; return; }
      if (d >= h - 20) { big.textContent = ""; out.textContent = "La hauteur utile d doit être plus petite que la hauteur h (en général d ≈ 0,9 h)."; setStatus("warn", "Hauteur utile d trop grande par rapport à h."); svg.innerHTML = ""; return; }
      const fcd = fck / 1.5, fyd = fyk / 1.15;
      const p = 1.35 * g + 1.5 * q, M = p * L * L / 8, V = p * L / 2;
      const mu = M * 1e6 / (b * d * d * fcd);
      const eyd = fyd / 200000, aLim = 0.0035 / (0.0035 + eyd), muLim = 0.8 * aLim * (1 - 0.4 * aLim);
      const MEd = sb("M", "Ed"), pEd = sb("p", "Ed"), fcdS = sb("f", "cd"), fydS = sb("f", "yd"), AsS = sb("A", "s");
      let lines = `${pEd} = 1,35 × ${fmt(g, 1)} + 1,5 × ${fmt(q, 1)} = ${fmt(p, 2)} kN/m\n` +
        `${MEd} = ${fr(`${pEd} × L²`, 8)} = ${fr(`${fmt(p, 2)} × ${fmt(L, 2)}²`, 8)} = ${fmt(M, 1)} kN·m\n` +
        `${fcdS} = ${fr(fck, "1,5")} = ${fmt(fcd, 2)} MPa   ·   ${fydS} = ${fr(fyk, "1,15")} = ${fmt(fyd, 0)} MPa\n` +
        `μ = ${fr(MEd, `b × d² × ${fcdS}`)} = ${fmt(mu, 3)}   (limite ${fmt(muLim, 3)})\n`;
      let res = null, As = 0;
      if (mu > muLim) {
        out.innerHTML = lines + "μ dépasse la limite : le béton comprimé ne suffit pas.";
        big.textContent = "";
        setStatus("warn", "Section insuffisante sans aciers comprimés : augmente la hauteur h (le plus efficace), la largeur b ou la classe du béton.");
      } else {
        const al = 1.25 * (1 - Math.sqrt(1 - 2 * mu)), z = d * (1 - 0.4 * al);
        const Ascalc = M * 1e6 / (z * fyd);
        const fctm = 0.3 * Math.pow(fck, 2 / 3);
        const Asmin = Math.max(0.26 * fctm / fyk * b * d, 0.0013 * b * d), Asmax = 0.04 * b * h;
        As = Math.max(Ascalc, Asmin);
        res = pick(As, b);
        lines += `α = 1,25 × (1 − √(1 − 2μ)) = ${fmt(al, 3)}   ·   z = d × (1 − 0,4α) = ${fmt(z / 10, 1)} cm\n` +
          `${AsS} = ${fr(MEd, `z × ${fydS}`)} = ${fmt(Ascalc / 100, 2)} cm²\n` +
          `${sb("A", "s,min")} = ${fmt(Asmin / 100, 2)} cm²   ·   ${sb("A", "s,max")} = ${fmt(Asmax / 100, 1)} cm²\n` +
          `Effort tranchant à l'appui (pour les cadres) : ${sb("V", "Ed")} = ${fmt(V, 1)} kN`;
        out.innerHTML = lines;
        big.innerHTML = `A<sub>s</sub> à placer : <b>${fmt(As / 100, 2)} cm²</b>`;
        if (As > Asmax) setStatus("warn", "La section d'acier dépasse le maximum (4 % de la section de béton) : agrandis la poutre.");
        else if (!res) setStatus("warn", "Aucune combinaison courante ne tient dans cette largeur sur deux lits : élargis la poutre ou augmente sa hauteur.");
        else setStatus("ok", `Proposition : ${res.layers * res.n} HA${res.d} = ${fmt(res.A / 100, 2)} cm²` + (res.layers === 2 ? ` sur 2 lits de ${res.n} barres (la hauteur utile d diminue : refais le calcul avec le d réel).` : " sur un lit.") + (Ascalc < Asmin ? " C'est le minimum d'acier qui gouverne." : ""));
      }
      // dessin de la section
      const k = Math.min(200 / b, 190 / h), w = b * k, ht = h * k, x0 = 150 - w / 2, y0 = 22, c = 30 * k;
      let s = `<rect class="sec" x="${x0}" y="${y0}" width="${w}" height="${ht}" rx="2"/>`;
      s += `<rect class="stir" x="${x0 + c}" y="${y0 + c}" width="${w - 2 * c}" height="${ht - 2 * c}" rx="${Math.max(3, 8 * k)}" style="stroke-width:${Math.max(1.5, 8 * k)}"/>`;
      const rr = dd => Math.max(4, dd * k / 2);
      [x0 + c + 8 * k + 6 * k, x0 + w - c - 8 * k - 6 * k].forEach(x => { s += `<circle class="sp" cx="${x}" cy="${y0 + c + 8 * k + 6 * k}" r="${rr(10)}"/>`; });
      if (res) {
        const xa = x0 + c + 8 * k + res.d * k / 2, xb = x0 + w - c - 8 * k - res.d * k / 2;
        for (let l = 0; l < res.layers; l++) for (let i = 0; i < res.n; i++) {
          const x = res.n === 1 ? (xa + xb) / 2 : xa + (xb - xa) * i / (res.n - 1);
          s += `<circle class="bar" cx="${x}" cy="${y0 + ht - c - 8 * k - res.d * k / 2 - l * (res.d + Math.max(res.d, 20)) * k}" r="${rr(res.d)}"/>`;
        }
      }
      s += `<path class="dl" d="M${x0} ${y0 + ht + 12}H${x0 + w}M${x0} ${y0 + ht + 7}V${y0 + ht + 17}M${x0 + w} ${y0 + ht + 7}V${y0 + ht + 17}"/>` + txt(150, y0 + ht + 28, `b = ${fmt(b / 10, 0)} cm`, "t dim");
      s += `<path class="dl" d="M${x0 + w + 12} ${y0}V${y0 + ht}M${x0 + w + 7} ${y0}H${x0 + w + 17}M${x0 + w + 7} ${y0 + ht}H${x0 + w + 17}"/>` + txt(x0 + w + 18, y0 + ht / 2 + 4, `h = ${fmt(h / 10, 0)}`, "t dim", "start");
      if (res) s += txt(150, y0 - 8, `${res.layers * res.n} HA${res.d}`, "t acc");
      svg.innerHTML = s;
    };
    root.addEventListener("input", draw);
    root.addEventListener("change", draw);
    $('[data-act="reset"]', root).addEventListener("click", () => { for (const k in ins) ins[k].value = defaults[k]; draw(); });
    draw();
  }

  $$('[data-widget="reactions"]').forEach(reactions);
  $$('[data-widget="inertia"]').forEach(inertia);
  $$('[data-widget="ferraillage"]').forEach(ferraillage);
  $$('[data-act="print"]').forEach(b => b.addEventListener("click", () => window.print()));
})();
