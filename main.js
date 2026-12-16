/* O Líder que Você Já É — comportamento da página */
(function () {
  "use strict";
  var S = window.SITE || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- links e dados vindos do config.js ---------- */
  $$("[data-link]").forEach(function (a) {
    var url = S[a.getAttribute("data-link")];
    if (url) a.href = url;
    if (!url || /seu-link/.test(url)) console.warn("[config.js] Troque o link do botão:", a.getAttribute("data-link"));
  });
  $$("[data-price]").forEach(function (e) { e.textContent = S.PRICE || ""; });
  $$("[data-price-from]").forEach(function (e) { e.textContent = S.PRICE_FROM || ""; });
  var img = $("#authorImg"); if (img && S.AUTHOR_PHOTO) img.src = S.AUTHOR_PHOTO;
  [["INSTAGRAM","#instagram"],["TIKTOK","#tiktok"],["FACEBOOK","#facebook"],["LINKEDIN","#linkedin"]].forEach(function(pair){ if (S[pair[0]]) { var el = $(pair[1]); if (el) { el.href = S[pair[0]]; el.hidden = false; } } });
  if (S.WHATSAPP) { var wa = $("#wa"); wa.href = "https://wa.me/" + S.WHATSAPP + "?text=" + encodeURIComponent(S.WHATSAPP_MSG || ""); wa.hidden = false; }
  $("#year").textContent = new Date().getFullYear();

  /* ---------- cronômetro (reinicia por sessão) ---------- */
  var timerEl = $("#timer"), KEY = "lp_deadline", LEN = (S.TIMER_MINUTES || 15) * 60 * 1000;
  var end = 0; try { end = Number(sessionStorage.getItem(KEY)) || 0; } catch (e) {}
  function arm() { end = Date.now() + LEN; try { sessionStorage.setItem(KEY, String(end)); } catch (e) {} }
  if (!end || end < Date.now()) arm();
  function tick() {
    var s = Math.round((end - Date.now()) / 1000);
    if (s <= 0) { arm(); s = Math.round(LEN / 1000); }
    timerEl.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }
  tick(); setInterval(tick, 1000);

  /* ---------- navegação ao rolar ---------- */
  var nav = $("#nav");
  function onScroll() { nav.classList.toggle("is-stuck", window.scrollY > 40); }
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- troca PT | EN ---------- */
  $("#goEN").addEventListener("click", function () {
    var card = $("#edicao-en"); card.scrollIntoView({ behavior: "smooth", block: "center" });
    card.classList.remove("is-flash"); void card.offsetWidth; card.classList.add("is-flash");
  });

  /* ---------- revelar ao rolar ---------- */
  var items = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add("is-in"); }); }

  /* ---------- livro 3D acompanha o mouse ---------- */
  var tilt = $("[data-tilt]"), obj = $(".book__obj");
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var calm = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (tilt && fine && !calm) {
    tilt.addEventListener("mousemove", function (e) {
      var r = tilt.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      obj.style.transform = "rotateY(" + (-24 + x * 22) + "deg) rotateX(" + (4 - y * 14) + "deg)";
    });
    tilt.addEventListener("mouseleave", function () { obj.style.transform = ""; });
  }

  /* ---------- brilho nos cards de pilares ---------- */
  $$(".pillar").forEach(function (p) {
    p.addEventListener("mousemove", function (e) {
      var r = p.getBoundingClientRect(); p.style.setProperty("--mx", (e.clientX - r.left) + "px"); p.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- método C.R.E.S.C.E.R. ---------- */
  var DIM = [
    ["C", "Consciência", "Saber quem você é como líder antes de tentar liderar os outros: crenças, gatilhos e o impacto que você causa sem perceber."],
    ["R", "Relação", "Construir vínculos reais com cada pessoa: rapport, escuta e a coragem de se aproximar em vez de apenas cobrar."],
    ["E", "Engajamento", "Despertar energia e propósito no time, para que as pessoas entreguem porque querem, e não só porque precisam."],
    ["S", "Sincronicidade", "Alinhar ritmo, comunicação e expectativas, para que o time se mova junto e no mesmo sentido."],
    ["C", "Confiança", "O alicerce de tudo: competência, caráter e cuidado, praticados de forma consistente (o Triângulo da Confiança)."],
    ["E", "Evolução", "Desenvolver pessoas e a si mesmo continuamente, com feedback, mentoria e delegação que fazem crescer."],
    ["R", "Resultado", "Entregar metas de forma sustentável, com pessoas fortalecidas e não esgotadas."]
  ];
  var orbit = $("#orbit"), mT = $("#mTitle"), mX = $("#mText"), nodes = [];
  DIM.forEach(function (d, i) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "node"; b.setAttribute("role", "listitem");
    b.style.setProperty("--a", (i * 360 / 7) + "deg");
    b.innerHTML = d[0] + "<small>" + d[1] + "</small>";
    b.setAttribute("aria-label", d[1]);
    function show() { nodes.forEach(function (n) { n.classList.remove("is-on"); }); b.classList.add("is-on"); mT.textContent = d[1]; mX.textContent = d[2]; }
    b.addEventListener("mouseenter", show); b.addEventListener("focus", show); b.addEventListener("click", show);
    orbit.appendChild(b); nodes.push(b);
  });
  nodes[0].classList.add("is-on");
  function sizeOrbit() { orbit.style.setProperty("--rad", (orbit.clientWidth * .39) + "px"); }
  sizeOrbit(); window.addEventListener("resize", sizeOrbit);

  /* ---------- modal da isca (captura de leads) ---------- */
  var dlg = $("#leadDlg"), form = $("#leadForm form"), errEl = $("#leadErr"), btn = $("#leadBtn");
  var lang = "pt", lastFocus = null;
  function openDlg() { lastFocus = document.activeElement; $("#leadForm").hidden = false; $("#leadDone").hidden = true; errEl.hidden = true; if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); }
  function closeDlg() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); if (lastFocus) lastFocus.focus(); }
  $$("[data-open-lead]").forEach(function (b) { b.addEventListener("click", openDlg); });
  $$("[data-close]", dlg).forEach(function (b) { b.addEventListener("click", closeDlg); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeDlg(); });
  $$(".seg button", dlg).forEach(function (b) {
    b.addEventListener("click", function () {
      lang = b.getAttribute("data-lang");
      $$(".seg button", dlg).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    });
  });

  function showErr(m) { errEl.textContent = m; errEl.hidden = false; }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); errEl.hidden = true;
    var f = new FormData(form);
    if (f.get("website")) return;                       /* honeypot: robôs preenchem */
    var nome = String(f.get("nome") || "").trim(), email = String(f.get("email") || "").trim(), whats = String(f.get("whats") || "").trim();
    $$("input", form).forEach(function (i) { i.removeAttribute("aria-invalid"); });
    var bad = null;
    if (!nome) bad = "nome";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad = "email";
    else if (whats.replace(/\D/g, "").length < 10) bad = "whats";
    if (bad) { form.elements[bad].setAttribute("aria-invalid", "true"); form.elements[bad].focus(); showErr(bad === "nome" ? "Informe seu nome." : bad === "email" ? "Confira o e-mail digitado." : "Informe o WhatsApp com DDD."); return; }
    if (!form.elements.ok.checked) { showErr("Marque a caixa de concordância para continuar."); form.elements.ok.focus(); return; }

    btn.disabled = true; btn.textContent = "Enviando…";
    fetch(S.SUPABASE_URL + "/rest/v1/sample_leads", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: S.SUPABASE_KEY, Authorization: "Bearer " + S.SUPABASE_KEY, Prefer: "return=minimal" },
      body: JSON.stringify({ name: nome, email: email, whatsapp: whats, language: lang })
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      var pdf = $("#dlPdf"); pdf.href = lang === "pt" ? S.SAMPLE_PT : S.SAMPLE_EN;
      pdf.textContent = lang === "pt" ? "Baixar o Capítulo 1 (PDF)" : "Download Chapter 1 (PDF)";
      $("#leadForm").hidden = true; $("#leadDone").hidden = false; form.reset();
    }).catch(function () {
      showErr("Não conseguimos enviar agora. Tente de novo em instantes.");
    }).then(function () { btn.disabled = false; btn.textContent = "Liberar o capítulo"; });
  });
  /* ---------- parallax suave do cabeçalho (árvore) ---------- */
  var heroImg = $(".hero__img");
  if (heroImg && !calm) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 900);
        heroImg.style.transform = "translateY(" + (y * .18) + "px) scale(1.04)";
        ticking = false;
      });
    }, { passive: true });
  }
})();
