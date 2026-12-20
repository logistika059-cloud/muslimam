/* =====================================================
   MUSLIMA — yuragimdan  |  Sozlamalar shu yerda
   ===================================================== */
var MUSIC_START_SECONDS = 0;   // musiqa fayli allaqachon 00:30 dan kesilgan. To'liq qo'shiq qo'ysangiz: 30
var MUSIC_VOLUME = 0.75;       // 0 dan 1 gacha
var VIDEO_SRC = "media/muslima-video.mp4";
var LETTER_TEXT =
  "Ba'zan inson ichidagi gaplarini aytishga so'z topolmaydi. Men ham sizga aytmoqchi bo'lganlarimni shu sahifalarga joyladim.\n\n" +
  "Bu yerda katta va'dalar yo'q. Faqat siz haqingizda o'ylaganimda yuragimda paydo bo'ladigan iliq his bor.\n\n" +
  "Umid qilamanki, o'qiyotganingizda ozgina bo'lsa ham tabassum qilasiz.";
var QUESTIONS = [
  { q: "Ba'zan meni eslaysizmi?", o: ["Ha ❤️", "Ba'zan", "Yo'q"],
    r: ["Buni bilish menga quvonch bag'ishladi.", "Rahmat, bu ham men uchun qadrli.", "Ochiq aytganingiz uchun rahmat. Buni hurmat qilaman."] },
  { q: "Ushbu sahifalar sizga yoqdimi?", o: ["Juda ham", "Ha", "Biroz"],
    r: ["Juda xursandman, rahmat!", "Yoqqaniga xursandman.", "Fikringiz uchun rahmat, baribir qadrli."] }
];
var STORE_KEY = "muslima-answers-v1";
/* ===================================================== */

(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var pages = Array.prototype.slice.call(document.querySelectorAll(".page"));
  var bgs = Array.prototype.slice.call(document.querySelectorAll(".bgl"));
  var TOTAL = pages.length, VIDEO_PAGE = 4, DARK = [4, 8];
  var cur = -1, timers = [];
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  /* ---------- Fon effektlari ---------- */
  (function fx() {
    var box = $("#fx"), cols = ["#fbd6de,#eea0b3", "#fff0ee,#f4bfc9", "#f9dfc9,#e3b6a6", "#f7c4d0,#d9788f"], i, e;
    function r(a, b) { return a + Math.random() * (b - a); }
    for (i = 0; i < 32; i++) { e = document.createElement("i"); e.className = "star"; var s = r(2, 5);
      e.style.cssText = "left:" + r(0, 100) + "%;top:" + r(0, 100) + "%;width:" + s + "px;height:" + s + "px;animation-duration:" + r(2.5, 6) + "s;animation-delay:-" + r(0, 6) + "s"; box.appendChild(e); }
    for (i = 0; i < 14; i++) { e = document.createElement("i"); e.className = "petal"; var z = r(10, 22);
      e.style.cssText = "left:" + r(0, 100) + "%;width:" + z + "px;height:" + z * 1.25 + "px;background:linear-gradient(135deg," + cols[i % 4] + ");--dr:" + r(-120, 120) + "px;--sp:" + (r(240, 640) * (i % 2 ? 1 : -1)) + "deg;animation-duration:" + r(11, 23) + "s;animation-delay:-" + r(0, 20) + "s;opacity:0"; box.appendChild(e); }
    for (i = 0; i < 2; i++) { e = document.createElement("div"); e.className = "bfly";
      e.style.cssText = "top:" + r(18, 60) + "%;animation-duration:" + r(28, 40) + "s;animation-delay:-" + i * 14 + "s";
      e.innerHTML = '<svg viewBox="0 0 60 60"><path d="M30 30C12 8 2 14 6 30C8 40 20 42 30 32Z" fill="#e9a3b4" opacity=".9"/><path d="M30 30C48 8 58 14 54 30C52 40 40 42 30 32Z" fill="#e9a3b4" opacity=".9"/><path d="M30 32C18 38 12 50 22 52C28 52 30 42 30 32Z" fill="#c9a961" opacity=".8"/><path d="M30 32C42 38 48 50 38 52C32 52 30 42 30 32Z" fill="#c9a961" opacity=".8"/><rect x="28.8" y="22" width="2.4" height="22" rx="1.2" fill="#6b3a48"/></svg>';
      box.appendChild(e); }
  })();

  /* ---------- MUSIQA (bitta doimiy audio) ---------- */
  var bgm = $("#bgm"), mbtn = $("#mbtn");
  var started = false, wants = false, suspended = false, savedPos = 0, fade = null;
  function fadeTo(target, ms, done) {
    if (fade) clearInterval(fade);
    var from = bgm.volume, steps = Math.max(1, Math.round(ms / 40)), n = 0;
    fade = setInterval(function () {
      n++; try { bgm.volume = Math.min(1, Math.max(0, from + (target - from) * n / steps)); } catch (e) {}
      if (n >= steps) { clearInterval(fade); fade = null; if (done) done(); }
    }, 40);
  }
  function mPlay() {
    try {
      if (savedPos > 0 && Math.abs(bgm.currentTime - savedPos) > 0.5) bgm.currentTime = savedPos;
      try { bgm.volume = 0; } catch (e) {}
      var p = bgm.play();
      fadeTo(MUSIC_VOLUME, 1600);
      if (p && p.catch) p.catch(function () { /* brauzer to'sdi — keyingi bosishda urinamiz */ });
    } catch (e) {}
  }
  function mPause() {
    if (bgm.paused) return;
    fadeTo(0, 350, function () { savedPos = bgm.currentTime; bgm.pause(); });
  }
  function musicBegin() {
    if (!started) {
      started = true; wants = true;
      if (MUSIC_START_SECONDS > 0) { try { bgm.currentTime = MUSIC_START_SECONDS; } catch (e) {} savedPos = MUSIC_START_SECONDS; }
      mPlay();
    } else if (wants && !suspended && bgm.paused) mPlay();
    syncBtn();
  }
  function musicToggle() {
    if (!started) return musicBegin();
    wants = !wants;
    if (wants) { if (!suspended) mPlay(); } else mPause();
    syncBtn();
  }
  function musicSuspend() { suspended = true; mPause(); }
  function musicResume() {
    var was = suspended; suspended = false;
    if (started && wants && was && bgm.paused) mPlay();
  }
  function syncBtn() { mbtn.classList.toggle("off", !wants); mbtn.classList.toggle("play", !bgm.paused); }
  bgm.addEventListener("play", syncBtn); bgm.addEventListener("pause", syncBtn);
  bgm.addEventListener("loadedmetadata", function () { if (!started && MUSIC_START_SECONDS > 0) bgm.currentTime = MUSIC_START_SECONDS; });
  mbtn.addEventListener("click", musicToggle);
  mbtn.classList.add("off");

  /* ---------- VIDEO ---------- */
  var vid = $("#vid"), vf = $("#vframe");
  function vState(s) { vf.className = "vframe" + (s ? " " + s : ""); }
  function videoPlay() {
    vid.muted = false;
    var p = vid.play();
    if (p && p.catch) p.catch(function (e) { if (e && e.name === "NotAllowedError") vState("blocked"); });
  }
  function videoEnter() {
    vState("loading");
    vid.src = VIDEO_SRC; vid.muted = false; vid.volume = 1; vid.load(); videoPlay();
  }
  function videoLeave() { vid.pause(); vid.removeAttribute("src"); vid.load(); }
  vid.addEventListener("loadedmetadata", function () {
    if (vid.videoWidth && vid.videoHeight) vf.style.setProperty("--ar", vid.videoWidth / vid.videoHeight);
  });
  vid.addEventListener("canplay", function () { if (vf.classList.contains("loading")) vState(""); });
  vid.addEventListener("playing", function () { vState(""); });
  vid.addEventListener("ended", function () { vState("ended"); });
  vid.addEventListener("error", function () { if (vid.getAttribute("src")) vState("missing"); });
  $("#vplay").addEventListener("click", function () { vState(""); videoPlay(); });
  $("#vagain").addEventListener("click", function () { vid.currentTime = 0; vState(""); videoPlay(); });
  $("#vnext").addEventListener("click", function () { go(cur + 1); });
  $("#vnext2").addEventListener("click", function () { go(cur + 1); });

  /* ---------- Konvert va xat ---------- */
  var env = $("#env"), paper = $("#paper"), ptext = $("#ptext"), psign = $("#psign"), hint = $("#envhint"), typer = null;
  function letterReset() {
    if (typer) clearInterval(typer); typer = null;
    env.classList.remove("open"); env.style.display = ""; hint.style.display = "";
    paper.classList.remove("show"); ptext.textContent = ""; ptext.classList.remove("typing"); psign.classList.remove("show");
  }
  function finishLetter() {
    if (typer) clearInterval(typer); typer = null;
    ptext.textContent = LETTER_TEXT; ptext.classList.remove("typing"); psign.classList.add("show");
  }
  env.addEventListener("click", function () {
    if (env.classList.contains("open")) return;
    env.classList.add("open"); hint.style.display = "none";
    later(function () {
      env.style.display = "none"; paper.classList.add("show"); ptext.classList.add("typing");
      var i = 0;
      typer = setInterval(function () {
        i++; ptext.textContent = LETTER_TEXT.slice(0, i);
        if (i >= LETTER_TEXT.length) finishLetter();
      }, 32);
    }, 1500);
  });
  paper.addEventListener("click", finishLetter);

  /* ---------- Savollar ---------- */
  var qbox = $("#qbox"), ans = [null, null];
  try { var sv = JSON.parse(localStorage.getItem(STORE_KEY) || "null"); if (sv && sv.length === 2) ans = sv; } catch (e) {}
  function saveAns() { try { localStorage.setItem(STORE_KEY, JSON.stringify(ans)); } catch (e) {} }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function renderQ() {
    qbox.innerHTML = "";
    var step = ans[0] === null ? 0 : ans[1] === null ? 1 : 2;
    if (step === 2) {
      var sum = el("div", "sum glass");
      QUESTIONS.forEach(function (q, i) { var d = el("div"); d.appendChild(el("small", "", q.q)); d.appendChild(el("em", "", q.o[ans[i]])); sum.appendChild(d); });
      qbox.appendChild(sum);
      qbox.appendChild(el("p", "reply", "Javoblaringiz saqlandi. Rahmat sizga."));
      var chg = el("button", "chg", "Javoblarni o'zgartirish"); chg.type = "button";
      chg.onclick = function () { ans = [null, null]; saveAns(); renderQ(); };
      qbox.appendChild(chg); return;
    }
    var Q = QUESTIONS[step], opts = el("div", "opts"), reply = el("p", "reply");
    qbox.appendChild(el("p", "qtext", Q.q));
    Q.o.forEach(function (label, i) {
      var b = el("button", "opt", label); b.type = "button";
      b.onclick = function () {
        if (opts.classList.contains("lock")) return;
        opts.classList.add("lock"); b.classList.add("sel");
        ans[step] = i; saveAns(); reply.textContent = Q.r[i];
        later(renderQ, 1500);
      };
      opts.appendChild(b);
    });
    qbox.appendChild(opts); qbox.appendChild(reply);
  }

  /* ---------- So'zlarni birin-ketin chiqarish (6-sahifa) ---------- */
  var wp = document.querySelector(".words"), parts = wp.textContent.split(" ");
  wp.textContent = "";
  parts.forEach(function (w, i) { var s = el("span", "w", w + (i < parts.length - 1 ? " " : "")); s.style.setProperty("--d", (1.8 + i * 0.16).toFixed(2)); wp.appendChild(s); });

  /* ---------- Sahifalar orasida yurish ---------- */
  var dots = $("#dots"), back = $("#back"), next = $("#next"), nav = $("#nav");
  for (var k = 0; k < TOTAL; k++) dots.appendChild(document.createElement("i"));

  function go(n) {
    n = Math.max(0, Math.min(TOTAL - 1, n));
    if (n === cur) return;
    clearTimers();
    if (cur === 3) letterReset();
    if (cur === VIDEO_PAGE) videoLeave();           // video darhol to'xtaydi
    var old = cur; cur = n;
    pages.forEach(function (p, i) { p.classList.toggle("active", i === n); });
    bgs.forEach(function (b, i) { b.classList.toggle("on", i === n); });
    var dark = DARK.indexOf(n) > -1;
    document.body.classList.toggle("dark", dark);
    document.body.classList.toggle("cinema", n === VIDEO_PAGE);
    $("#count").textContent = (n + 1) + " / " + TOTAL;
    Array.prototype.forEach.call(dots.children, function (d, i) { d.className = i === n ? "cur" : i < n ? "done" : ""; });
    nav.classList.toggle("hide", n === 0);
    next.disabled = n === TOTAL - 1;
    back.disabled = n === 0;
    if (n === 7) renderQ();
    // Musiqa: 5-sahifada pauza, boshqa sahifalarda aynan o'sha joyidan davom
    if (n === VIDEO_PAGE) { musicSuspend(); later(videoEnter, 700); } else if (old !== -1) musicResume();
    if (n === 0) pages[0].scrollTop = 0;
  }
  back.addEventListener("click", function () { go(cur - 1); });
  next.addEventListener("click", function () { go(cur + 1); });
  document.addEventListener("keydown", function (e) {
    if (cur < 1) return;
    if (e.key === "ArrowRight") go(cur + 1); else if (e.key === "ArrowLeft") go(cur - 1);
  });

  /* 1-sahifa: musiqa shu bosishda boshlanadi + ochilish animatsiyasi */
  var starting = false;
  $("#start").addEventListener("click", function () {
    if (starting) return; starting = true;
    musicBegin();
    var b = el("div", "burst"); b.appendChild(el("i"));
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * Math.PI * 2, d = 120 + (i % 3) * 60, p = el("b");
      p.style.setProperty("--x", Math.cos(a) * d + "px"); p.style.setProperty("--y", Math.sin(a) * d + "px"); b.appendChild(p);
    }
    document.body.appendChild(b);
    later(function () { go(1); }, 1100);
    setTimeout(function () { b.remove(); starting = false; }, 1700);
  });

  /* Oxirgi sahifa: sekin so'nish va boshiga qaytish */
  $("#again").addEventListener("click", function () {
    var f = $("#fade"); f.classList.add("on");
    setTimeout(function () { go(0); f.classList.remove("on"); }, 1000);
  });

  go(0);
})();
