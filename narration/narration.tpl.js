/* Lecture audio des pages.
   Un bouton « Écouter » (jamais de lecture automatique), un lecteur fixe en bas d'écran,
   et la section en cours de lecture est repérée et amenée à l'écran.
   Les repères viennent du découpage des fichiers audio : { page: { d: durée, c: [[seconde, cible], …] } }.
   Cibles : "h1", "#id", "fig:N" (N-ième figure de la page), "cta" (encart livre) ou un sélecteur CSS. */
(function () {
  "use strict";
  var TRACKS = /*DATA*/{};

  var slug = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") || "index";
  var tr = TRACKS[slug];
  if (!tr || !window.Audio || !document.querySelector) return;

  var script = document.currentScript, base = "", ver = "";
  if (script && script.src) {
    base = script.src.replace(/narration\.js.*$/, "");
    ver = (script.src.match(/\?.*$/) || [""])[0];
  }
  var SRC = base + "audio/lecture/" + slug + ".mp3" + ver;
  var main = document.querySelector("main") || document.body;
  var reduce = false;
  try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2.4v14H6zM20 6.2v11.6a.8.8 0 0 1-1.2.7L9.4 12.7a.8.8 0 0 1 0-1.4l9.4-5.8a.8.8 0 0 1 1.2.7z"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.6 5H18v14h-2.4zM4 6.2v11.6a.8.8 0 0 0 1.2.7l9.4-5.8a.8.8 0 0 0 0-1.4L5.2 5.5a.8.8 0 0 0-1.2.7z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 5L12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z"/></svg>'
  };

  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function longFmt(s) {
    var m = Math.floor(s / 60), r = Math.round(s % 60);
    return m ? m + " min" + (r ? " " + ("0" + r).slice(-2) : "") : r + " s";
  }

  /* Cibles sur la page */
  function resolve(sel) {
    var el = null;
    try {
      if (sel === "h1") el = main.querySelector("h1");
      else if (sel === "cta") el = main.querySelector(".cta-box");
      else if (sel.indexOf("fig:") === 0) el = main.querySelectorAll("figure")[+sel.slice(4) - 1];
      else el = document.querySelector(sel);
    } catch (e) {}
    return el || null;
  }
  function labelOf(sel, el, i) {
    if (i === 0) return "Introduction";
    if (sel === "cta") return "Pour aller plus loin";
    if (sel === ".buy-box") return "Télécharger le livre";
    if (sel.indexOf("fig:") === 0) return "Figure " + sel.slice(4);
    if (!el) return "Suite";
    var h = /^H[1-6]$/.test(el.tagName) ? el : el.querySelector("h1, h2, h3");
    var t = (h ? h.textContent : "").replace(/\s+/g, " ").trim();
    return t || "Suite";
  }
  var cues = tr.c.map(function (c, i) {
    var el = resolve(c[1]);
    // Grande section de page : on repère son titre. Encart, figure, titre : l'élément lui-même.
    var mark = el && el.tagName === "SECTION" && el.classList.contains("section") ? (el.querySelector("h1, h2") || el) : el;
    return { t: c[0], el: el, mark: mark, label: labelOf(c[1], el, i) };
  });

  /* Bouton de départ */
  var LABEL = slug === "index" ? "Écouter la présentation du site"
    : slug === "livre-beton-arme-eurocode-2" ? "Écouter la présentation du livre"
    : "Écouter cette page";
  var holder = document.createElement("div");
  holder.className = "nar-cta";
  holder.innerHTML = '<button type="button" class="nar-start" aria-pressed="false">' +
    '<span class="nar-ico">' + ICON.play + '</span>' +
    '<span class="nar-txt"><b>' + LABEL + '</b><small>' + longFmt(tr.d) + ' · voix de synthèse</small></span></button>';
  var startBtn = holder.firstChild;
  var anchor, where = "afterend";
  if (slug === "index") anchor = document.querySelector(".hero-copy .cta-row");
  else if (slug === "livre-beton-arme-eurocode-2") { anchor = document.querySelector(".ba-info .buy-box"); where = "beforebegin"; }
  else anchor = main.querySelector(".audience") || main.querySelector(".lead") || main.querySelector("h1");
  if (!anchor) return;
  anchor.insertAdjacentElement(where, holder);

  /* Lecteur fixe */
  var bar = document.createElement("div");
  bar.className = "nar-bar";
  bar.hidden = true;
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "Lecture audio de la page");
  bar.innerHTML =
    '<button type="button" class="nar-pp" aria-label="Pause">' + ICON.pause + '</button>' +
    '<div class="nar-mid"><p class="nar-now"><span class="nar-step"></span><span class="nar-title" aria-live="polite"></span></p>' +
    '<input type="range" class="nar-seek" min="0" max="' + tr.d + '" step="0.1" value="0" aria-label="Position dans l\'audio"></div>' +
    '<span class="nar-time">0:00</span>' +
    '<button type="button" class="nar-sm nar-prev" aria-label="Partie précédente">' + ICON.prev + '</button>' +
    '<button type="button" class="nar-sm nar-next" aria-label="Partie suivante">' + ICON.next + '</button>' +
    '<button type="button" class="nar-sm nar-rate" aria-label="Vitesse de lecture">1×</button>' +
    '<button type="button" class="nar-sm nar-close" aria-label="Fermer le lecteur">' + ICON.close + '</button>';
  document.body.appendChild(bar);
  var q = function (s) { return bar.querySelector(s); };
  var pp = q(".nar-pp"), seek = q(".nar-seek"), timeEl = q(".nar-time"), stepEl = q(".nar-step"),
      titleEl = q(".nar-title"), rateBtn = q(".nar-rate");

  var audio = null, cur = -1, dragging = false, lastUser = 0, failed = false;
  var RATES = [1, 1.25, 1.5, 0.85], rateI = 0;
  try { var saved = +localStorage.getItem("gcpNarRate"); if (RATES.indexOf(saved) > 0) rateI = RATES.indexOf(saved); } catch (e) {}
  function showRate() { rateBtn.textContent = String(RATES[rateI]).replace(".", ",") + "×"; }
  showRate();

  /* L'utilisateur fait défiler lui-même : on ne lui reprend pas la main tout de suite */
  ["wheel", "touchmove"].forEach(function (ev) {
    window.addEventListener(ev, function () { lastUser = Date.now(); }, { passive: true });
  });
  window.addEventListener("keydown", function (e) {
    if (/^(Arrow|Page|Home|End| $)/.test(e.key)) lastUser = Date.now();
  });

  function place() {
    var c = document.getElementById("consent"), off = 14;
    if (c && !c.hidden) off = Math.round(c.getBoundingClientRect().height) + 26;
    bar.style.bottom = off + "px";
  }
  function bring(el) {
    if (!el || Date.now() - lastUser < 4500) return;
    var r = el.getBoundingClientRect(), vh = window.innerHeight, head = 88;
    var floor = bar.hidden ? vh : bar.getBoundingClientRect().top - 12;      // bas de la zone lisible
    var title = /^H[1-6]$/.test(el.tagName) || el.tagName === "SECTION";
    var top;
    if (title) {                                   // un titre : en haut, pour laisser voir ce qui suit
      if (r.top >= head && r.top <= vh * 0.4) return;
      top = head + 24;
    } else {                                       // une figure, un encart : au milieu de la zone lisible
      if (r.top >= head && r.bottom <= floor) return;
      top = r.height < floor - head ? head + (floor - head - r.height) / 2 : head;
    }
    window.scrollTo({ top: Math.max(0, r.top + window.pageYOffset - top), behavior: reduce ? "auto" : "smooth" });
  }
  function unmark() { cues.forEach(function (c) { if (c.mark) c.mark.classList.remove("nar-on"); }); }
  function setCue(i, scroll) {
    if (i === cur) return;
    cur = i; unmark();
    var c = cues[i];
    if (!c) return;
    stepEl.textContent = (i + 1) + "/" + cues.length;
    titleEl.textContent = c.label;
    if (c.mark) c.mark.classList.add("nar-on");
    if (scroll !== false) bring(c.el);
  }
  function cueAt(t) {
    var i = 0;
    for (var k = 0; k < cues.length; k++) if (t >= cues[k].t - 0.05) i = k;
    return i;
  }
  function setPlaying(on) {
    pp.innerHTML = on ? ICON.pause : ICON.play;
    pp.setAttribute("aria-label", on ? "Pause" : "Lecture");
    startBtn.setAttribute("aria-pressed", on ? "true" : "false");
    startBtn.querySelector(".nar-ico").innerHTML = on ? ICON.pause : ICON.play;
    document.body.classList.toggle("nar-playing", on);
  }
  function fail() {
    failed = true; setPlaying(false); unmark();
    stepEl.textContent = ""; titleEl.textContent = "Audio indisponible pour le moment.";
  }
  function build() {
    audio = new Audio();
    audio.preload = "auto";
    audio.src = SRC;
    audio.playbackRate = RATES[rateI];
    audio.addEventListener("timeupdate", function () {
      var t = audio.currentTime;
      if (!dragging) seek.value = t;
      timeEl.textContent = fmt(t) + " / " + fmt(audio.duration || tr.d);
      if (!audio.paused || cur < 0) setCue(cueAt(t));
    });
    audio.addEventListener("play", function () { setPlaying(true); });
    audio.addEventListener("pause", function () { setPlaying(false); });
    audio.addEventListener("ended", function () { setPlaying(false); });
    audio.addEventListener("error", fail);
    audio.addEventListener("loadedmetadata", function () { if (isFinite(audio.duration)) seek.max = audio.duration; });
    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: document.title.split(/\s[|·–—]\s/)[0], artist: "Génie Civil Pro", album: "Lecture audio" });
        navigator.mediaSession.setActionHandler("play", function () { audio.play(); });
        navigator.mediaSession.setActionHandler("pause", function () { audio.pause(); });
        navigator.mediaSession.setActionHandler("previoustrack", function () { jump(-1); });
        navigator.mediaSession.setActionHandler("nexttrack", function () { jump(1); });
      } catch (e) {}
    }
  }
  function play() {
    if (failed) return;
    // Une seule voix à la fois : on coupe la voix-off du simulateur si elle tourne.
    var other = document.querySelector('#ddc-play[aria-pressed="true"]');
    if (other) other.click();
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    var p = audio.play();
    if (p && p.catch) p.catch(function (err) { if (!err || err.name !== "AbortError") { if (audio.error) fail(); else setPlaying(false); } });
  }
  function open() {
    if (!audio) build();
    bar.hidden = false; place();
    document.body.classList.add("nar-open");
    lastUser = 0;
    if (audio.ended) audio.currentTime = 0;
    play();
  }
  function close() {
    if (audio) audio.pause();
    bar.hidden = true; unmark(); cur = -1;
    document.body.classList.remove("nar-open");
    startBtn.focus({ preventScroll: true });
  }
  function jump(d) {
    if (!audio) return;
    var i = cueAt(audio.currentTime);
    // « Précédent » : d'abord le début de la partie en cours, puis celle d'avant.
    if (d < 0 && audio.currentTime - cues[i].t > 3) d = 0;
    i = Math.max(0, Math.min(cues.length - 1, i + d));
    lastUser = 0;
    audio.currentTime = cues[i].t;
    cur = -1; setCue(i);
    if (audio.paused) play();
  }

  startBtn.addEventListener("click", function () {
    if (bar.hidden) open();
    else if (audio.paused) { lastUser = 0; if (audio.ended) audio.currentTime = 0; play(); }
    else audio.pause();
  });
  pp.addEventListener("click", function () {
    if (!audio) return;
    if (audio.paused) { if (audio.ended) audio.currentTime = 0; play(); } else audio.pause();
  });
  q(".nar-prev").addEventListener("click", function () { jump(-1); });
  q(".nar-next").addEventListener("click", function () { jump(1); });
  q(".nar-close").addEventListener("click", close);
  rateBtn.addEventListener("click", function () {
    rateI = (rateI + 1) % RATES.length; showRate();
    if (audio) audio.playbackRate = RATES[rateI];
    try { localStorage.setItem("gcpNarRate", RATES[rateI]); } catch (e) {}
  });
  seek.addEventListener("input", function () {
    dragging = true;
    timeEl.textContent = fmt(+seek.value) + " / " + fmt((audio && audio.duration) || tr.d);
  });
  seek.addEventListener("change", function () {
    dragging = false;
    if (!audio) return;
    lastUser = 0; audio.currentTime = +seek.value; cur = -1; setCue(cueAt(+seek.value));
  });
  // La voix-off du simulateur démarre : on met la lecture de la page en pause.
  var ddc = document.getElementById("ddc-play");
  if (ddc) ddc.addEventListener("click", function () {
    if (audio && !audio.paused && ddc.getAttribute("aria-pressed") === "true") audio.pause();
  });
  window.addEventListener("resize", function () { if (!bar.hidden) place(); });
  var consent = document.getElementById("consent");
  if (consent && window.MutationObserver) new MutationObserver(function () { if (!bar.hidden) place(); })
    .observe(consent, { attributes: true, attributeFilter: ["hidden"] });
})();
