/* Логика сайта. Контент — в js/content.js (этот файл можно не трогать) */
(function () {
  "use strict";
  var S = window.SITE || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); };
  var get = function (path) { return path.split(".").reduce(function (o, k) { return o ? o[k] : undefined; }, S); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';
  var tagsHTML = function (t) { return '<div class="tags">' + (t || []).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div>"; };

  /* ---------- текстовые поля ---------- */
  $$("[data-bind]").forEach(function (el) { var v = get(el.getAttribute("data-bind")); if (v != null) el.textContent = v; });
  if (S.name) document.title = S.name + " — " + (S.role || "разработчик").toLowerCase();
  if (S.available === false && $("#status")) $("#status").remove();
  $("#year").textContent = new Date().getFullYear();

  /* ---------- цифры ---------- */
  $("#stats").innerHTML = (S.stats || []).map(function (s) {
    return '<div><dt><span class="count" data-to="' + esc(s.value) + '">' + esc(s.value) + '</span><em>' + esc(s.suffix) + '</em></dt><dd>' + esc(s.label) + "</dd></div>";
  }).join("");

  /* ---------- бегущая строка ---------- */
  var st = (S.stack || []).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("");
  $("#stack").innerHTML = st + st.replace(/<span>/g, '<span aria-hidden="true">');

  /* ---------- услуги ---------- */
  $("#services-list").innerHTML = (S.services || []).map(function (s, i) {
    return '<li class="service reveal" style="--d:' + (i * 0.06) + 's"><span class="service__n">' + pad(i + 1) + "</span>" +
      "<div><h3>" + esc(s.title) + "</h3><p>" + esc(s.text) + "</p></div>" +
      "<ul>" + (s.items || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
      '<div class="service__price"><b>' + esc(s.price) + "</b><span>" + esc(s.term) + "</span></div></li>";
  }).join("");

  /* ---------- проекты ---------- */
  var catName = { web: "Веб", auto: "Автоматизация", ai: "AI-решения", video: "Видео" };
  var projects = S.projects || [];
  $("#projects").innerHTML = projects.map(function (p, i) {
    return '<article class="card reveal" style="--d:' + (i > 0 ? ((i - 1) % 3) * 0.08 : 0) + 's" tabindex="0" role="button" data-cat="' + esc(p.category) + '" data-i="' + i + '" aria-label="Подробнее: ' + esc(p.title) + '">' +
      '<div class="card__media"><img src="' + esc(p.image) + '" alt="" ' + (i ? 'loading="lazy" ' : "") + 'width="1200" height="800"><span class="card__open">' + arrow + "</span></div>" +
      '<div class="card__body"><div class="card__meta"><span>' + esc(catName[p.category] || p.category) + "</span><span>" + esc(p.year) + "</span></div>" +
      "<h3>" + esc(p.title) + "</h3><p>" + esc(p.summary) + "</p>" + tagsHTML(p.tags) +
      (i === 0 ? '<span class="card__more">Подробнее</span>' : "") + "</div></article>";
  }).join("");

  $$(".chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.getAttribute("data-filter"), grid = $("#projects"), n = 0;
      $$(".chip").forEach(function (c) { var on = c === chip; c.classList.toggle("is-active", on); c.setAttribute("aria-selected", on); });
      grid.classList.toggle("filtered", f !== "all");
      $$(".card", grid).forEach(function (card) {
        var show = f === "all" || card.getAttribute("data-cat") === f;
        card.classList.toggle("is-hidden", !show);
        if (show) { card.classList.add("in"); if (!reduce && card.animate) card.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: (n++) * 60, easing: "cubic-bezier(.2,.7,.1,1)", fill: "backwards" }); }
      });
    });
  });

  var modal = $("#modal");
  function openProject(i) {
    var p = projects[i]; if (!p) return;
    var links = "";
    if (p.demo) links += '<a class="btn" href="' + esc(p.demo) + '" target="_blank" rel="noopener">Открыть демо' + arrow + "</a>";
    if (p.code) links += '<a class="btn btn--ghost" href="' + esc(p.code) + '" target="_blank" rel="noopener">Исходный код</a>';
    $("#modal-body").innerHTML = '<img src="' + esc(p.image) + '" alt="">' +
      '<div class="modal__body"><div class="card__meta"><span>' + esc(catName[p.category] || p.category) + "</span><span>" + esc(p.year) + "</span></div>" +
      '<h3 id="modal-title">' + esc(p.title) + '</h3><p class="modal__lead">' + esc(p.summary) + "</p>" + tagsHTML(p.tags) +
      '<div class="modal__cols"><div><h4>Когда нужно</h4><p>' + esc(p.task) + "</p></div><div><h4>Что делаю</h4><p>" + esc(p.solution) + "</p></div><div><h4>Что получаете</h4><p>" + esc(p.result) + "</p></div></div>" +
      '<div class="modal__links">' + links + "</div></div>";
    if (modal.showModal) modal.showModal(); else modal.setAttribute("open", "");
    document.documentElement.style.overflow = "hidden";
  }
  function closeModal() { if (modal.close) modal.close(); else { modal.removeAttribute("open"); document.documentElement.style.overflow = ""; } }
  modal.addEventListener("close", function () { document.documentElement.style.overflow = ""; });
  $(".modal__close").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  $$(".card").forEach(function (card) {
    var open = function () { openProject(+card.getAttribute("data-i")); };
    card.addEventListener("click", open);
    card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    if (fine && !reduce) {
      var media = $(".card__media", card);
      card.addEventListener("pointermove", function (e) {
        var r = media.getBoundingClientRect();
        media.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
        media.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
      });
    }
  });

  /* ---------- процесс ---------- */
  $("#process-list").innerHTML = (S.process || []).map(function (s, i) {
    return '<li class="step reveal" style="--d:' + (i * 0.08) + 's"><span class="step__n">' + pad(i + 1) + "</span><h3>" + esc(s.title) + "</h3><p>" + esc(s.text) + "</p></li>";
  }).join("");

  /* ---------- обо мне ---------- */
  var A = S.about || {};
  $("#about-text").innerHTML = (A.text || []).map(function (t) { return '<p class="reveal">' + esc(t) + "</p>"; }).join("");
  $("#skills").innerHTML = (A.skills || []).map(function (g, i) {
    return '<div class="skill reveal" style="--d:' + (i * 0.06) + 's"><h3>' + esc(g.group) + "</h3><ul>" + (g.items || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
  }).join("");

  /* ---------- FAQ с плавным раскрытием ---------- */
  $("#faq-list").innerHTML = (S.faq || []).map(function (f, i) {
    return '<details class="reveal" style="--d:' + (i * 0.06) + 's"><summary>' + esc(f.q) + '<i aria-hidden="true"></i></summary><div class="faq__a"><p>' + esc(f.a) + "</p></div></details>";
  }).join("");
  $$("#faq-list details").forEach(function (d) {
    var body = $(".faq__a", d), busy = false;
    $("summary", d).addEventListener("click", function (e) {
      if (reduce) return;
      e.preventDefault(); if (busy) return; busy = true;
      if (d.open) {
        body.style.height = body.scrollHeight + "px";
        requestAnimationFrame(function () { requestAnimationFrame(function () { body.style.height = "0px"; }); });
        setTimeout(function () { d.open = false; body.style.height = ""; busy = false; }, 460);
      } else {
        d.open = true; var h = body.scrollHeight; body.style.height = "0px";
        requestAnimationFrame(function () { requestAnimationFrame(function () { body.style.height = h + "px"; }); });
        setTimeout(function () { body.style.height = ""; busy = false; }, 460);
      }
    });
  });

  /* ---------- контакты ---------- */
  var C = S.contact || {};
  var tgUrl = "https://t.me/" + (C.telegram || "");
  $("#tg-link").href = tgUrl;
  $("#gh-link").href = "https://github.com/" + (C.github || "");
  var tgHandle = $("#tg-handle");
  if (tgHandle && C.telegram) tgHandle.textContent = "@" + C.telegram;
  var toast = $("#toast"), tt;
  function say(msg) { toast.textContent = msg; toast.classList.add("show"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("show"); }, 2600); }
  $("#contact-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, ok = true;
    ["name", "reply", "message"].forEach(function (n) {
      var el = f.elements[n], bad = !el.value.trim();
      el.closest(".field").classList.toggle("err", bad);
      if (bad && ok) { el.focus(); ok = false; }
    });
    if (!ok) { say("Заполните, пожалуйста, все поля"); return; }
    var body = "Привет! Пишу с сайта Karkas.\n\n" +
      "Имя: " + f.elements.name.value.trim() + "\n" +
      "Контакт: " + f.elements.reply.value.trim() + "\n" +
      "Бюджет: " + f.elements.budget.value + "\n\n" +
      "Задача: " + f.elements.message.value.trim();
    var url = tgUrl + "?text=" + encodeURIComponent(body);
    var win = window.open(url, "_blank");
    if (win) { try { win.opener = null; } catch (err) {} say("Открываю Telegram…"); }
    else location.href = url;
  });

  /* ---------- сменяющееся слово в заголовке ---------- */
  var words = (S.hero && S.hero.rotate) || [], wEl = $(".rotator__word");
  if (words.length) wEl.textContent = words[0];
  // подгоняем размер, чтобы самое длинное слово помещалось в строку
  var rot = $(".rotator");
  function fitRotator() {
    rot.style.fontSize = "";
    var probe = document.createElement("span"); probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
    rot.appendChild(probe); var max = 0;
    words.forEach(function (w) { probe.textContent = w; max = Math.max(max, probe.offsetWidth); });
    rot.removeChild(probe);
    var avail = rot.closest(".hero__title").clientWidth;
    if (max > avail) rot.style.fontSize = (avail / max * 0.98) + "em";
  }
  fitRotator(); addEventListener("resize", fitRotator);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitRotator);
  if (words.length > 1 && !reduce) {
    var wi = 0;
    setInterval(function () {
      wEl.classList.add("out");
      setTimeout(function () {
        wi = (wi + 1) % words.length; wEl.textContent = words[wi];
        wEl.classList.remove("out"); wEl.classList.add("in");
        void wEl.offsetWidth; wEl.classList.remove("in");
      }, 450);
    }, 2600);
  }

  /* ---------- терминал ---------- */
  var lines = [
    ['<span class="p">$</span> ', "karkas init new-project"],
    ['<span class="p">$</span> ', "npm run build"],
    ['<span class="ok">✓</span> ', "Сборка готова · дизайн + код", "dim"],
    ['<span class="p">$</span> ', "deploy --prod"],
    ['<span class="ok">✓</span> ', "Запущено в продакшн · 1.2s", "ok"]
  ];
  var term = $("#term");
  if (reduce) term.innerHTML = lines.map(function (l) { return l[0] + '<span class="' + (l[2] || "") + '">' + esc(l[1]) + "</span>"; }).join("\n");
  else {
    var li = 0, ci = 0, html = "";
    (function type() {
      if (li >= lines.length) { setTimeout(function () { li = 0; ci = 0; html = ""; term.innerHTML = ""; type(); }, 4200); return; }
      var l = lines[li];
      if (ci === 0) html += (li ? "\n" : "") + l[0] + '<span class="' + (l[2] || "") + '">';
      if (l[2]) { html += esc(l[1]) + "</span>"; term.innerHTML = html; li++; ci = 0; setTimeout(type, 500); return; }
      ci++;
      term.innerHTML = html + esc(l[1].slice(0, ci)) + "</span>";
      if (ci >= l[1].length) { html += esc(l[1]) + "</span>"; li++; ci = 0; setTimeout(type, 650); }
      else setTimeout(type, 28 + Math.random() * 50);
    })();
  }

  /* ---------- появление при прокрутке ---------- */
  function countUp(el) {
    var to = +el.getAttribute("data-to"), t0 = null;
    if (reduce || !to) return;
    el.textContent = "0";
    requestAnimationFrame(function step(t) {
      if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1400); k = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * k); if (k < 1) requestAnimationFrame(step);
    });
  }
  var els = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in"); io.unobserve(en.target);
        if (en.target.id === "stats") $$(".count", en.target).forEach(countUp);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add("in"); });
  $$(".hero__title .reveal-up").forEach(function (el, i) { el.style.setProperty("--d", (0.1 + i * 0.12) + "s"); });
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("loaded"); }); });

  /* ---------- прокрутка: меню, прогресс, линия процесса, активный пункт ---------- */
  var nav = $("#nav"), bar = $(".progress span"), burger = $(".burger"), menu = $("#mobile-menu"), lastY = 0, ticking = false;
  var procWrap = $(".process-wrap"), procLine = $(".process__line"), steps = $$(".step");
  var links = $$(".nav__links a"), secs = links.map(function (a) { return $(a.getAttribute("href")); });
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
    var menuOpen = burger.getAttribute("aria-expanded") === "true";
    nav.classList.toggle("scrolled", y > 20 || menuOpen);
    nav.classList.toggle("hide", y > lastY && y > 400 && !menuOpen);
    lastY = y;
    var r = procWrap.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (r.height * 0.6 + innerHeight * 0.3)));
    procLine.style.setProperty("--p", p);
    steps.forEach(function (s, i) { s.classList.toggle("lit", p >= (i + 0.5) / steps.length || p >= 0.98); });
    var cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle("active", i === cur); });
    ticking = false;
  }
  addEventListener("scroll", function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ---------- мобильное меню ---------- */
  function setMenu(open) {
    burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    menu.hidden = !open; nav.classList.toggle("scrolled", open || scrollY > 20); nav.classList.remove("hide");
  }
  burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ---------- свечение за курсором и «магнитные» кнопки ---------- */
  if (fine && !reduce) {
    var glow = $(".glow");
    addEventListener("pointermove", function (e) { glow.style.transform = "translate(" + (e.clientX - 320) + "px," + (e.clientY - 320) + "px)"; glow.classList.add("on"); }, { passive: true });
    document.documentElement.addEventListener("pointerleave", function () { glow.classList.remove("on"); });
    $$(".magnetic").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }
})();
