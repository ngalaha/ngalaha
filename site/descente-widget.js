/* Génie Civil Pro — simulateur de descente de charges (pré-dimensionnement pédagogique) */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = $("#ddc");
  if (!root) return;

  const AUDIO_URL = "audio/descente-de-charges-voix.mp3";
  const SCRIPT = "Où va le poids de ta maison ? La dalle reçoit les charges et les transmet aux poutres. Les poutres les passent aux poteaux. Les semelles les répartissent enfin dans le sol. Abonne-toi pour apprendre à la calculer.";
  const DEFAULTS = { G: 7.0, Q: 1.5, S: 20, L: 5.0, stories: 3, H0: 3.0, fck: 25, soil: 0.2 };
  const state = { ...DEFAULTS, stage: "overview", playing: false };

  const fmt = (v, d = 1) => Number(v).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* ---------- phrases de la voix-off, avec l'élément du schéma qu'elles illustrent ---------- */
  function buildCues(text) {
    const parts = text.split(/(?<=[.?!])\s+/).map(s => s.trim()).filter(Boolean);
    const w = parts.map(s => Math.max(8, s.length + 4)), total = w.reduce((a, b) => a + b, 0);
    let acc = 0;
    return parts.map((s, i) => {
      const start = acc / total; acc += w[i];
      const low = s.toLowerCase();
      let stage = "overview", label = i === 0 ? "Introduction" : "Conclusion";
      if (low.includes("dalle")) { stage = "dalle"; label = "01 · La dalle"; }
      else if (low.includes("poteau")) { stage = "poteaux"; label = "02–03 · Des poutres aux poteaux"; }
      else if (low.includes("poutre")) { stage = "poutres"; label = "02 · Les poutres"; }
      else if (low.includes("semelle") || low.includes("sol")) { stage = "semelles"; label = "04 · Semelles et sol"; }
      return { text: s, stage, label, start, end: acc / total };
    });
  }
  const cues = buildCues(SCRIPT);

  function rebar(areaCm2, minBars, counts) {
    const bars = [[10, .785], [12, 1.131], [14, 1.539], [16, 2.011], [20, 3.142], [25, 4.909]];
    let best = null;
    for (const c of counts) {
      if (c < minBars) continue;
      for (const [d, a] of bars) {
        if (c * a >= areaCm2) { if (!best || c * a < best.t) best = { c, d, t: c * a }; break; }
      }
    }
    return best ? `${best.c} HA${best.d} (${fmt(best.t, 2)} cm²)` : `${counts[counts.length - 1]} HA25 (à justifier)`;
  }

  /* ---------- le calcul ---------- */
  function compute() {
    const { G, Q, S, L, stories, H0, fck, soil } = state;
    const fcd = 0.85 * fck / 1.5, fyd = 500 / 1.15;
    const qELS = G + Q, qELU = 1.35 * G + 1.5 * Q;
    const slabELS = qELS * S, slabELU = qELU * S;
    const shortSpan = Math.max(2.5, Math.min(L, S / L));
    const slabH = Math.max(16, Math.ceil(shortSpan * 100 / 24 / 2) * 2);

    let beamH = Math.max(30, Math.ceil(L * 100 / 11 / 5) * 5);
    let beamW = Math.max(20, Math.ceil(beamH * .45 / 5) * 5);
    const lineSelf = () => beamW / 100 * beamH / 100 * 25;
    const beamLineELU = () => slabELU / L + 1.35 * lineSelf();
    const mom = () => beamLineELU() * L * L / 8;
    const muOf = () => { const d = beamH * .9 / 100; return mom() / 1000 / (beamW / 100 * d * d * fcd); };
    while (muOf() > .32 && beamH < 120) { beamH += 5; beamW = Math.max(20, Math.ceil(beamH * .45 / 5) * 5); }
    const self = lineSelf(), beamLELS = slabELS / L + self, beamLELU = beamLineELU();
    const beamM = mom(), beamV = beamLELU * L / 2, dB = beamH * .9 / 100;
    const beamAs = Math.max(1.5, .0013 * beamW * beamH * .9, beamM / 1000 / (.9 * dB * fyd) * 10000);

    const colELS = stories * (slabELS + self * L + 4.5);
    const colELU = stories * (slabELU + 1.35 * (self * L + 4.5));
    const l0 = .7 * H0;
    let colA = 20, lambda = 0, colRd = 0;
    for (let a = 20; a <= 100; a += 5) {
      const aM = a / 100;
      lambda = Math.sqrt(12) * l0 / aM;
      const alpha = lambda <= 50 ? .85 / (1 + .2 * (lambda / 35) ** 2) : .6 * (50 / lambda) ** 2;
      colRd = alpha * (((a - 2) / 100) ** 2 * fcd + .008 * aM * aM * fyd) * 1000;
      colA = a;
      if (colRd >= colELU * 1.05 && lambda <= 70) break;
    }
    const colOk = colRd >= colELU;
    const colAs = Math.max(4.52, .002 * colA * colA, .1 * colELU / (fyd * 1000) * 10000);

    const soilKPa = soil * 1000;
    const reqArea = colELS * 1.08 / soilKPa;
    const footB = Math.max(colA / 100 + .4, .7, Math.ceil(Math.sqrt(reqArea) * 20) / 20);
    const dF = Math.max(.2, (footB - colA / 100) / 4);
    const footH = Math.max(25, Math.ceil((dF * 100 + 5) / 5) * 5);
    const stress = (colELS + footB * footB * footH / 100 * 25) / (footB * footB);
    const footAs = Math.max(3.5, colELU / 1000 * Math.max(.2, footB - colA / 100) / (8 * (footH - 5) / 100 * fyd) * 10000);

    return {
      qELS, qELU, slabELS, slabELU, slabH, beamW, beamH, beamLELS, beamLELU, beamM, beamV,
      beamRebar: rebar(beamAs, 2, [2, 3, 4, 6]), colELS, colELU, colA, lambda, colOk,
      colRebar: rebar(colAs, 4, [4, 8]), soilKPa, footB, footH, stress, util: stress / soilKPa * 100,
      footRebar: rebar(footAs, 4, [4, 5, 6, 7, 8, 10]) + " par sens",
    };
  }

  /* ---------- affichage ---------- */
  const el = id => document.getElementById(id);
  const MQ = window.matchMedia("(max-width: 640px)");
  function fitView() { el("ddc-svg").setAttribute("viewBox", MQ.matches ? "96 24 504 436" : "0 0 780 465"); }
  MQ.addEventListener ? MQ.addEventListener("change", fitView) : MQ.addListener(fitView);
  fitView();

  const SHAPES = { dalle: ["ddc-sh-dalle"], poutres: ["ddc-sh-poutres"], poteaux: ["ddc-sh-pol", "ddc-sh-por"], semelles: ["ddc-sh-sel", "ddc-sh-ser"] };

  function render() {
    const c = compute(), st = state.stage;
    el("ddc-lbl-q").textContent = `q ELU = ${fmt(c.qELU, 1)} kN/m²`;
    el("ddc-lbl-stories").textContent = `Cumul : ${state.stories} ${state.stories > 1 ? "niveaux" : "niveau"}`;
    el("ddc-lbl-soil").textContent = `Sol : ${fmt(c.stress, 0)} sur ${fmt(c.soilKPa, 0)} kPa`;
    el("ddc-tag-dalle").textContent = `h = ${c.slabH} cm`;
    el("ddc-tag-poutres").textContent = `${c.beamW}×${c.beamH} cm`;
    el("ddc-tag-poteaux").textContent = `${c.colA}×${c.colA} cm`;
    el("ddc-tag-semelles").textContent = `${fmt(c.footB, 2)}×${fmt(c.footB, 2)} m`;

    $$(".ddc-hit[data-stage]", root).forEach(g => g.classList.toggle("dim", st !== "overview" && g.dataset.stage !== st));
    Object.entries(SHAPES).forEach(([k, ids]) => ids.forEach(id => el(id).classList.toggle("on", st === k)));
    $$(".ddc-tab", root).forEach(b => { const on = b.dataset.stage === st; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });

    const info = {
      dalle: { k: [["Épaisseur de dalle", `${c.slabH} cm`], ["Charge ELU par niveau", `${fmt(c.slabELU, 1)} kN`], ["Charge surfacique ELU", `${fmt(c.qELU, 2)} kN/m²`]],
        d: "La dalle reçoit les charges permanentes G et d'exploitation Q, et les transmet aux poutres qui la portent." },
      poutres: { k: [["Section b × h", `${c.beamW} × ${c.beamH} cm`], ["M ELU et V ELU", `${fmt(c.beamM, 1)} kN·m · ${fmt(c.beamV, 1)} kN`], ["Aciers tendus estimés", c.beamRebar]],
        d: `La poutre travaille en flexion et en effort tranchant sur sa portée de ${fmt(state.L, 1)} m, puis renvoie sa réaction aux poteaux.` },
      poteaux: { k: [["Section a × a", `${c.colA} × ${c.colA} cm`], ["N ELU et élancement", `${fmt(c.colELU, 1)} kN · λ = ${fmt(c.lambda, 0)}`], ["Armatures longitudinales", c.colRebar]],
        d: `Le poteau reprend en compression le cumul de ${state.stories} ${state.stories > 1 ? "niveaux" : "niveau"}, en limitant le risque de flambement.` },
      semelles: { k: [["Semelle B × B × h", `${fmt(c.footB, 2)} × ${fmt(c.footB, 2)} m, h = ${c.footH} cm`], ["Contrainte sur le sol", `${fmt(c.stress, 0)} sur ${fmt(c.soilKPa, 0)} kPa (${fmt(c.util, 0)} %)`], ["Armatures inférieures", c.footRebar]],
        d: "La semelle élargit la surface d'appui pour que la contrainte transmise reste inférieure à ce que le sol admet." },
    };
    el("ddc-inspect").innerHTML = st === "overview"
      ? '<p class="ddc-desc">Clique sur <strong>la dalle</strong>, <strong>une poutre</strong>, <strong>un poteau</strong> ou <strong>une semelle</strong> (ou sur un onglet) pour voir sa section calculée et son ferraillage indicatif. Modifie les données plus bas : tout se recalcule.</p>'
      : '<dl class="ddc-kpis">' + info[st].k.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("") + `</dl><p class="ddc-desc">${info[st].d}</p>`;

    const rows = [
      ["dalle", "01. Dalle", `ELU ${fmt(c.slabELU, 1)} kN · ELS ${fmt(c.slabELS, 1)} kN`, `h = ${c.slabH} cm`, `q ELU = ${fmt(c.qELU, 2)} kN/m²`],
      ["poutres", "02. Poutre", `p = ${fmt(c.beamLELU, 1)} kN/m · M = ${fmt(c.beamM, 1)} kN·m`, `${c.beamW} × ${c.beamH} cm`, c.beamRebar],
      ["poteaux", `03. Poteau (${state.stories} niv.)`, `N ELU = ${fmt(c.colELU, 1)} kN · λ = ${fmt(c.lambda, 0)}`, `${c.colA} × ${c.colA} cm`, c.colRebar],
      ["semelles", "04. Semelle", `σ = ${fmt(c.stress, 0)} sur ${fmt(c.soilKPa, 0)} kPa`, `${fmt(c.footB, 2)} × ${fmt(c.footB, 2)} m · h ${c.footH} cm`, c.footRebar],
    ];
    const tb = el("ddc-rows");
    tb.innerHTML = rows.map(r => `<tr data-stage="${r[0]}" class="${st === r[0] ? "on" : ""}" tabindex="0"><th scope="row">${r[1]}</th><td>${r[2]}</td><td class="r acc">${r[3]}</td><td class="r">${r[4]}</td></tr>`).join("");
    $$("tr", tb).forEach(tr => {
      const go = () => { state.stage = tr.dataset.stage; render(); };
      tr.addEventListener("click", go);
      tr.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });

    const s = el("ddc-status");
    if (!c.colOk || c.footB > 2.4 || c.util > 100) {
      s.className = "ddc-status bad";
      s.textContent = "▲ Charges très élevées : poteau ou semelle hors limites de ce simulateur. Il faudrait un radier, des pieux ou une étude spécifique.";
    } else if (c.footB > 1.8 || c.colA >= 40) {
      s.className = "ddc-status warn";
      s.textContent = "▲ Vigilance : fortes charges. Vérifier que les semelles voisines ne se chevauchent pas.";
    } else {
      s.className = "ddc-status ok";
      s.textContent = `✓ Résultat plausible : poutre ${c.beamW}×${c.beamH} cm, poteau ${c.colA}×${c.colA} cm, semelle ${fmt(c.footB, 2)}×${fmt(c.footB, 2)} m.`;
    }
  }

  /* ---------- commandes ---------- */
  const keys = { G: "G", Q: "Q", S: "S", L: "L", H0: "H0", soil: "soil" };
  Object.keys(keys).forEach(k => {
    const num = el("n-" + k), rg = el("r-" + k);
    const lo = parseFloat(num.min), hi = parseFloat(num.max);
    const sync = (fromNum, final) => {
      const v = parseFloat((fromNum ? num : rg).value);
      if (!Number.isFinite(v)) return;
      state[k] = clamp(v, lo, hi);
      rg.value = state[k];
      if (!fromNum || final) num.value = state[k];
      render();
    };
    rg.addEventListener("input", () => sync(false, true));
    num.addEventListener("input", () => sync(true, false));
    num.addEventListener("change", () => sync(true, true));
  });
  el("ddc-stories").addEventListener("change", e => { state.stories = +e.target.value; render(); });
  el("ddc-fck").addEventListener("change", e => { state.fck = +e.target.value; render(); });

  $$(".ddc-hit[data-stage]", root).forEach(g => {
    g.addEventListener("click", () => { state.stage = g.dataset.stage; render(); });
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); state.stage = g.dataset.stage; render(); } });
  });
  $$(".ddc-tab", root).forEach(b => b.addEventListener("click", () => { state.stage = b.dataset.stage; render(); }));

  function setInputs() {
    Object.keys(keys).forEach(k => { el("n-" + k).value = state[k]; el("r-" + k).value = state[k]; });
    el("ddc-stories").value = state.stories; el("ddc-fck").value = state.fck;
  }

  /* ---------- voix-off : mp3 du site, sinon synthèse vocale du navigateur ---------- */
  const playBtn = el("ddc-play"), playTxt = el("ddc-play-txt");
  let audio = null, raf = 0;
  const cueList = el("ddc-cues");
  function renderCues(active) {
    cueList.innerHTML = cues.map((c, i) => `<li><button type="button" class="ddc-cue${i === active ? " on" : ""}" data-i="${i}"><span class="ctag">${c.label}</span>${c.text}</button></li>`).join("");
    $$("button", cueList).forEach(b => b.addEventListener("click", () => { const i = +b.dataset.i; state.stage = cues[i].stage; renderCues(i); render(); }));
  }
  function setPlaying(on) {
    state.playing = on;
    playBtn.setAttribute("aria-pressed", on);
    playBtn.firstElementChild.textContent = on ? "■" : "▶";
    playTxt.textContent = on ? "Arrêter la voix-off" : "Écouter la voix-off";
  }
  function stopVoice(reset = true) {
    setPlaying(false);
    cancelAnimationFrame(raf);
    if (audio) { audio.pause(); audio.currentTime = 0; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (reset) { state.stage = "overview"; renderCues(-1); render(); }
  }
  function speakFallback() {
    if (!("speechSynthesis" in window)) { stopVoice(); return; }
    window.speechSynthesis.cancel();
    let i = 0;
    const next = () => {
      if (!state.playing || i >= cues.length) { stopVoice(); return; }
      state.stage = cues[i].stage; renderCues(i); render();
      const u = new SpeechSynthesisUtterance(cues[i].text);
      u.lang = "fr-FR"; u.rate = .96;
      u.onend = () => { i++; next(); };
      u.onerror = () => stopVoice();
      window.speechSynthesis.speak(u);
    };
    next();
  }
  playBtn.addEventListener("click", () => {
    if (state.playing) { stopVoice(); return; }
    setPlaying(true);
    if (!audio) audio = new Audio(AUDIO_URL);
    audio.currentTime = 0;
    audio.onended = () => stopVoice();
    const sync = () => {
      if (!state.playing || !audio.duration) { raf = requestAnimationFrame(sync); return; }
      const r = audio.currentTime / audio.duration;
      const i = cues.findIndex((c, k) => r >= c.start && (r < c.end || k === cues.length - 1));
      if (i >= 0 && cues[i].stage !== state.stage) { state.stage = cues[i].stage; renderCues(i); render(); }
      raf = requestAnimationFrame(sync);
    };
    audio.play().then(() => { raf = requestAnimationFrame(sync); }).catch(speakFallback);
  });

  el("ddc-reset").addEventListener("click", () => {
    stopVoice(false);
    Object.assign(state, DEFAULTS, { stage: "overview" });
    setInputs(); renderCues(-1); render();
  });

  setInputs(); renderCues(-1); render();
})();
