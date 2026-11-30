(function () {
  "use strict";

  var L = window.CalendarLogic;
  var REASONS = window.REASONS || [];
  var FINAL = window.FINAL_MESSAGE || "";

  // ---------- Testmodus (?preview=1, ?date=2026-12-07) ----------
  var params = new URLSearchParams(location.search);
  var PREVIEW = params.get("preview") === "1";
  var SIM_DAY = L.parseDateParam(params.get("date"));
  var TEST = PREVIEW || !!SIM_DAY;
  var STORAGE_KEY = "mummel-advent-2026-opened" + (TEST ? "-test" : "");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function now() {
    if (SIM_DAY) return new Date(L.berlinMidnight(SIM_DAY.y, SIM_DAY.m, SIM_DAY.d) + 12 * 3600 * 1000);
    return new Date();
  }
  function today() { return SIM_DAY || L.berlinToday(new Date()); }
  function unlocked(n) { return PREVIEW || L.isUnlocked(n, today()); }

  // ---------- Speicher (geöffnete Türchen) ----------
  function loadOpened() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(function (n) { return n >= 1 && n <= 24; }) : [];
    } catch (e) { return []; }
  }
  var opened = new Set(loadOpened());
  function saveOpened() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(opened))); } catch (e) {}
  }

  // ---------- Kalender-Layout: 4 Spalten × 9 Reihen, wie ein echter Kalender gemischt ----------
  // c = Spalte, r = Reihe, w/h = Breite/Höhe in Zellen
  var LAYOUT = [
    { n: 7,  c: 1, r: 1, w: 1, h: 1, shape: "circle",    tone: "green", pat: "" },
    { n: 15, c: 2, r: 1, w: 2, h: 1, shape: "pill",      tone: "cream", pat: "dots" },
    { n: 3,  c: 4, r: 1, w: 1, h: 1, shape: "arch",      tone: "red",   pat: "" },
    { n: 12, c: 1, r: 2, w: 1, h: 2, shape: "tall-arch", tone: "red",   pat: "stripes" },
    { n: 1,  c: 2, r: 2, w: 1, h: 1, shape: "round",     tone: "sand",  pat: "frame" },
    { n: 20, c: 3, r: 2, w: 1, h: 1, shape: "leaf",      tone: "green", pat: "dots" },
    { n: 9,  c: 4, r: 2, w: 1, h: 1, shape: "soft",      tone: "cream", pat: "frame" },
    { n: 18, c: 2, r: 3, w: 2, h: 1, shape: "round",     tone: "green", pat: "stripes" },
    { n: 17, c: 4, r: 3, w: 1, h: 1, shape: "circle",    tone: "red",   pat: "dots" },
    { n: 5,  c: 1, r: 4, w: 1, h: 1, shape: "round",     tone: "cream", pat: "" },
    { n: 24, c: 2, r: 4, w: 2, h: 2, shape: "",          tone: "red",   pat: "", special: true },
    { n: 22, c: 4, r: 4, w: 1, h: 2, shape: "tall-arch", tone: "green", pat: "frame" },
    { n: 16, c: 1, r: 5, w: 1, h: 1, shape: "leaf",      tone: "red",   pat: "" },
    { n: 2,  c: 1, r: 6, w: 2, h: 1, shape: "soft",      tone: "red",   pat: "dots" },
    { n: 11, c: 3, r: 6, w: 1, h: 1, shape: "circle",    tone: "sand",  pat: "" },
    { n: 14, c: 4, r: 6, w: 1, h: 2, shape: "round",     tone: "cream", pat: "stripes" },
    { n: 19, c: 1, r: 7, w: 1, h: 1, shape: "arch",      tone: "green", pat: "" },
    { n: 6,  c: 2, r: 7, w: 1, h: 2, shape: "tall-arch", tone: "cream", pat: "dots" },
    { n: 23, c: 3, r: 7, w: 1, h: 1, shape: "soft",      tone: "red",   pat: "frame" },
    { n: 10, c: 1, r: 8, w: 1, h: 2, shape: "round",     tone: "green", pat: "dots" },
    { n: 4,  c: 3, r: 8, w: 2, h: 1, shape: "pill",      tone: "red",   pat: "stripes" },
    { n: 8,  c: 2, r: 9, w: 1, h: 1, shape: "leaf",      tone: "sand",  pat: "" },
    { n: 13, c: 3, r: 9, w: 1, h: 1, shape: "circle",    tone: "green", pat: "frame" },
    { n: 21, c: 4, r: 9, w: 1, h: 1, shape: "arch",      tone: "cream", pat: "" }
  ];

  var LOCK_SVG = '<svg class="door-lock" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 1a4 4 0 0 0-4 4v2H3.5A1.5 1.5 0 0 0 2 8.5v5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 12.5 7H12V5a4 4 0 0 0-4-4Zm-2.5 6V5a2.5 2.5 0 0 1 5 0v2h-5Z"/></svg>';

  var grid = document.getElementById("grid");
  var doors = {};

  function buildGrid() {
    var frag = document.createDocumentFragment();
    LAYOUT.forEach(function (d) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "door tone-" + d.tone +
        (d.shape ? " shape-" + d.shape : "") +
        (d.pat ? " pat-" + d.pat : "") +
        (d.special ? " door-24" : "");
      b.style.gridColumn = d.c + " / span " + d.w;
      b.style.gridRow = d.r + " / span " + d.h;
      b.dataset.n = d.n;

      var extra = d.special
        ? '<span class="door-star">✦ ✦ ✦</span><span class="door-ribbon">für immer</span>'
        : "";
      b.innerHTML =
        '<span class="door-back"><span class="back-heart">♥</span><span class="back-num">' + d.n + '</span></span>' +
        '<span class="door-leaf">' +
          '<span class="face face-front">' + extra + '<span class="door-num">' + d.n + '</span>' + LOCK_SVG + '</span>' +
          '<span class="face face-back"></span>' +
        '</span>';
      b.addEventListener("click", function () { onDoor(d.n, b); });
      doors[d.n] = b;
      frag.appendChild(b);
    });
    grid.appendChild(frag);
  }

  // ---------- Status aktualisieren (auch um Mitternacht, falls die App offen bleibt) ----------
  var lastKey = "";
  function refresh(force) {
    var t = today();
    var key = t.y + "-" + t.m + "-" + t.d;
    if (!force && key === lastKey) return;
    lastKey = key;
    var state = L.getState(t);

    Object.keys(doors).forEach(function (k) {
      var n = +k, b = doors[n];
      var isUn = unlocked(n);
      var isOpen = opened.has(n) && isUn;
      b.classList.toggle("is-locked", !isUn);
      b.classList.toggle("is-open", isOpen);
      b.classList.toggle("is-today", state.todayDoor === n);
      b.setAttribute("aria-label", "Türchen " + n + (isUn ? (isOpen ? ", geöffnet" : "") : ", noch verschlossen"));
    });

    var status = document.getElementById("status");
    if (state.phase === "during") status.textContent = "Heute: Türchen " + state.todayDoor + " ✨";
    else if (state.phase === "after") status.textContent = "Alle 24 Gründe zum Nachlesen 🤍";
    else status.textContent = "Ab 1. Dezember";

    updateIntro(state);
  }

  // ---------- Startscreen mit Countdown ----------
  var intro = document.getElementById("intro");
  var introDismissed = false;
  var cdTimer = null;

  function updateIntro(state) {
    var show = state.phase === "before" && !PREVIEW && !introDismissed;
    intro.hidden = !show;
    if (show && !cdTimer) { tickCountdown(); cdTimer = setInterval(tickCountdown, 1000); }
    if (!show && cdTimer) { clearInterval(cdTimer); cdTimer = null; }
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tickCountdown() {
    var diff = Math.max(0, L.startInstant() - now().getTime());
    var s = Math.floor(diff / 1000);
    document.getElementById("cd-days").textContent = Math.floor(s / 86400);
    document.getElementById("cd-hours").textContent = pad(Math.floor(s / 3600) % 24);
    document.getElementById("cd-mins").textContent = pad(Math.floor(s / 60) % 60);
    document.getElementById("cd-secs").textContent = pad(s % 60);
    if (diff === 0 && !SIM_DAY) refresh(true);
  }

  document.getElementById("peek").addEventListener("click", function () {
    introDismissed = true;
    intro.classList.add("is-leaving");
    setTimeout(function () { intro.classList.remove("is-leaving"); refresh(true); }, 380);
  });

  // ---------- Türchen antippen ----------
  var busy = false;
  function onDoor(n, b) {
    if (busy) return;
    if (!unlocked(n)) {
      b.classList.remove("is-shake");
      void b.offsetWidth;
      b.classList.add("is-shake");
      setTimeout(function () { b.classList.remove("is-shake"); }, 500);
      toast(L.lockedMessage(n, today()));
      vibrate(12);
      return;
    }
    if (opened.has(n)) { showCard(n); return; }

    busy = true;
    opened.add(n);
    saveOpened();
    b.classList.add("is-open");
    b.classList.remove("is-today");
    vibrate(18);
    var fast = reduceMotion.matches;
    setTimeout(function () { burst(b, n === 24); }, fast ? 0 : 280);
    setTimeout(function () {
      showCard(n);
      if (n === 24) heartRain();
      busy = false;
    }, fast ? 150 : 850);
  }

  // ---------- Karte ----------
  var modal = document.getElementById("modal");
  var card = modal.querySelector(".card");
  function showCard(n) {
    document.getElementById("card-num").textContent = n;
    document.getElementById("card-text").textContent = REASONS[n - 1] || "";
    var extra = document.getElementById("card-extra");
    extra.hidden = n !== 24;
    extra.textContent = n === 24 ? FINAL : "";
    card.classList.toggle("is-final", n === 24);
    modal.classList.remove("is-closing");
    modal.hidden = false;
    setTimeout(function () { modal.querySelector(".card-close").focus({ preventScroll: true }); }, 50);
  }
  function closeCard() {
    if (modal.hidden || modal.classList.contains("is-closing")) return;
    modal.classList.add("is-closing");
    setTimeout(function () { modal.hidden = true; modal.classList.remove("is-closing"); }, 240);
  }
  modal.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) closeCard();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeCard(); });

  // ---------- Toast ----------
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 2400);
  }

  function vibrate(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

  // ---------- Partikel ----------
  var fx = document.getElementById("fx");
  var COLORS = ["#B3261E", "#D94A3D", "#E88A8A", "#2F5D46", "#D9A441"];

  function particle(char, color, size) {
    var el = document.createElement("span");
    el.className = "particle";
    el.textContent = char;
    el.style.color = color;
    el.style.fontSize = size + "px";
    fx.appendChild(el);
    return el;
  }

  function burst(target, big) {
    if (reduceMotion.matches || !fx.animate) return;
    var r = target.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var count = big ? 26 : 14;
    for (var i = 0; i < count; i++) {
      var isHeart = Math.random() < 0.65;
      var el = particle(isHeart ? "♥" : "❄", isHeart ? COLORS[i % 4] : "#9DB4C4", 10 + Math.random() * (big ? 16 : 10));
      var a = Math.random() * Math.PI * 2;
      var dist = (big ? 70 : 40) + Math.random() * (big ? 110 : 70);
      var dx = Math.cos(a) * dist, dy = Math.sin(a) * dist - 30;
      var rot = (Math.random() - 0.5) * 120;
      var anim = el.animate([
        { transform: "translate(" + cx + "px," + cy + "px) translate(-50%,-50%) scale(.3)", opacity: 0 },
        { transform: "translate(" + (cx + dx * 0.6) + "px," + (cy + dy * 0.6) + "px) translate(-50%,-50%) scale(1.1) rotate(" + rot / 2 + "deg)", opacity: 1, offset: 0.35 },
        { transform: "translate(" + (cx + dx) + "px," + (cy + dy + 40) + "px) translate(-50%,-50%) scale(.8) rotate(" + rot + "deg)", opacity: 0 }
      ], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" });
      anim.onfinish = remover(el);
    }
  }

  function heartRain() {
    if (reduceMotion.matches || !fx.animate) return;
    var w = window.innerWidth, h = window.innerHeight;
    for (var i = 0; i < 70; i++) {
      (function (i) {
        var el = particle(Math.random() < 0.85 ? "♥" : "✦", i % 7 === 0 ? "#D9A441" : COLORS[i % 3], 14 + Math.random() * 22);
        var x = Math.random() * w;
        var drift = (Math.random() - 0.5) * 120;
        var anim = el.animate([
          { transform: "translate(" + x + "px,-40px) rotate(0deg)", opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { transform: "translate(" + (x + drift) + "px," + (h + 40) + "px) rotate(" + (Math.random() * 360 - 180) + "deg)", opacity: 0.9 }
        ], { duration: 2800 + Math.random() * 2200, delay: Math.random() * 2600, easing: "cubic-bezier(.35,.1,.6,1)", fill: "both" });
        anim.onfinish = remover(el);
      })(i);
    }
  }

  function remover(el) { return function () { el.remove(); }; }

  // ---------- Schneefall ----------
  function snow() {
    var canvas = document.getElementById("snow");
    var ctx = canvas.getContext("2d");
    var flakes = [], W = 0, H = 0, dpr = 1, raf = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(initial) {
      return {
        x: Math.random() * W,
        y: initial ? Math.random() * H : -10,
        r: 1 + Math.random() * 2.4,
        vy: 0.25 + Math.random() * 0.55,
        sway: Math.random() * Math.PI * 2,
        a: 0.25 + Math.random() * 0.4
      };
    }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy;
        f.sway += 0.01;
        var x = f.x + Math.sin(f.sway) * 12;
        if (f.y > H + 10) flakes[i] = make(false);
        ctx.beginPath();
        ctx.fillStyle = "rgba(150,172,190," + f.a + ")";
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (raf || reduceMotion.matches || document.hidden) return;
      raf = requestAnimationFrame(frame);
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = null; ctx.clearRect(0, 0, W, H); }

    resize();
    for (var i = 0; i < 38; i++) flakes.push(make(true));
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
    if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", function () { reduceMotion.matches ? stop() : start(); });
    start();
  }

  // ---------- Testleiste ----------
  function testbar() {
    if (!TEST) return;
    var bar = document.getElementById("testbar");
    var label = "Test" + (PREVIEW ? " · alles offen" : "") +
      (SIM_DAY ? " · " + pad(SIM_DAY.d) + "." + pad(SIM_DAY.m) + "." + SIM_DAY.y : "");
    bar.innerHTML = "<span></span><button type='button'>Reset</button>";
    bar.firstChild.textContent = label;
    bar.querySelector("button").addEventListener("click", function () {
      opened.clear(); saveOpened(); refresh(true); toast("Test-Türchen zurückgesetzt");
    });
    bar.hidden = false;
  }

  // ---------- Start ----------
  buildGrid();
  refresh(true);
  snow();
  testbar();
  setInterval(function () { refresh(false); }, 20000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(false); });

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
