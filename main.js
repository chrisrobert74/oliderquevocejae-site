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

  /* ---------- modal da isca (captura de leads) ---------- */
  var dlg = $("#leadDlg"), form = $("#leadForm form"), errEl = $("#leadErr"), btn = $("#leadBtn");
  var confirmBox = $("#leadConfirm"), confirmBtn = $("#confirmLeadBtn"), confirmErr = $("#confirmErr");
  var lang = "pt", lastFocus = null, pendingLead = null;

  /* lead-validation:start */
  function validateEmail(raw) {
    var value = String(raw || "").trim().toLowerCase();
    if (!value) return { ok: false, message: "Informe seu e-mail." };
    if (/\s/.test(value)) return { ok: false, message: "O e-mail não pode ter espaços. Confira e corrija." };
    var parts = value.split("@");
    if (parts.length !== 2 || !parts[0] || !parts[1]) return { ok: false, message: "Confira o e-mail digitado. Exemplo: voce@email.com." };
    var local = parts[0], domain = parts[1];
    if (value.length > 254 || local.length > 64 || domain.length > 253) return { ok: false, message: "Esse e-mail parece longo demais. Confira e corrija." };
    if (!/^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+$/.test(local) || local.charAt(0) === "." || local.charAt(local.length - 1) === "." || local.indexOf("..") >= 0) {
      return { ok: false, message: "Confira a parte do e-mail antes do @." };
    }
    var labels = domain.split(".");
    if (labels.length < 2 || labels.some(function (label) { return !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label); })) {
      return { ok: false, message: "Confira a parte do e-mail depois do @." };
    }
    var tld = labels[labels.length - 1];
    if (!/^[a-z]{2,63}$/.test(tld)) return { ok: false, message: "Confira o final do e-mail. Exemplo: .com ou .com.br." };
    var typoDomains = {
      "gmial.com": "gmail.com", "gamil.com": "gmail.com", "gmai.com": "gmail.com", "gmail.co": "gmail.com",
      "hotmial.com": "hotmail.com", "hotmal.com": "hotmail.com", "hotmail.co": "hotmail.com",
      "outlok.com": "outlook.com", "outllok.com": "outlook.com", "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com",
      "icloud.co": "icloud.com", "live.co": "live.com", "bol.co": "bol.com.br", "uol.co": "uol.com.br"
    };
    var typoTlds = { "con": "com", "cmo": "com", "comm": "com", "om": "com", "ner": "net", "ogr": "org" };
    var suggestedDomain = typoDomains[domain];
    if (!suggestedDomain && typoTlds[tld]) {
      labels[labels.length - 1] = typoTlds[tld];
      suggestedDomain = labels.join(".");
    }
    if (suggestedDomain) {
      var suggestion = local + "@" + suggestedDomain;
      return { ok: false, suggestion: suggestion, message: "Confira o e-mail. Você quis dizer " + suggestion + "?" };
    }
    if (["example.com", "example.org", "example.net", "teste.com", "test.com", "seuemail.com"].indexOf(domain) >= 0 || value === "voce@email.com") {
      return { ok: false, message: "Informe um e-mail real para receber a amostra." };
    }
    return { ok: true, value: value };
  }

  function validateWhats(raw) {
    var text = String(raw || "").trim();
    if (!text) return { ok: false, message: "Informe seu WhatsApp com DDD." };
    if (/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(text)) return { ok: false, message: "O WhatsApp deve ter somente números, DDD e, se for de outro país, o sinal de +." };
    var hasPlus = text.charAt(0) === "+";
    var digits = text.replace(/\D/g, "");
    if (digits.indexOf("00") === 0) { digits = digits.slice(2); hasPlus = true; }
    if (hasPlus && digits.indexOf("55") !== 0) {
      if (digits.length < 8 || digits.length > 15 || digits.charAt(0) === "0") {
        return { ok: false, message: "Confira o WhatsApp internacional, com o código do país depois do +." };
      }
      if (/^(\d)\1+$/.test(digits)) return { ok: false, message: "Informe um WhatsApp real para continuar." };
      return { ok: true, value: digits, display: "+" + digits };
    }
    var national = digits;
    if ((digits.length === 12 || digits.length === 13) && digits.indexOf("55") === 0) national = digits.slice(2);
    else if (digits.length === 12 && digits.charAt(0) === "0") national = digits.slice(1);
    if (national.length === 10) {
      return { ok: false, message: "Falta um número no celular. Informe o DDD e o 9 na frente. Exemplo: (11) 99999-9999." };
    }
    if (national.length < 11) return { ok: false, message: "WhatsApp incompleto. Informe o DDD e os 9 números do celular." };
    if (national.length > 11) return { ok: false, message: "Há números a mais no WhatsApp. Confira e corrija." };
    var validDdds = "11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" ");
    var ddd = national.slice(0, 2), number = national.slice(2);
    if (validDdds.indexOf(ddd) < 0) return { ok: false, message: "Confira o DDD do WhatsApp." };
    if (number.charAt(0) !== "9") return { ok: false, message: "Informe um celular válido, com o 9 depois do DDD." };
    if (/^(\d)\1+$/.test(number)) return { ok: false, message: "Informe um WhatsApp real para continuar." };
    return { ok: true, value: national, display: "(" + ddd + ") " + number.slice(0, 5) + "-" + number.slice(5) };
  }
  /* lead-validation:end */

  function openDlg() {
    lastFocus = document.activeElement;
    $("#leadForm").hidden = !!pendingLead;
    confirmBox.hidden = !pendingLead;
    $("#leadDone").hidden = true;
    errEl.hidden = true;
    confirmErr.hidden = true;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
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
  function setFieldError(name, message) {
    var input = form.elements[name], box = $("#" + name + "Err");
    if (message) {
      input.setAttribute("aria-invalid", "true");
      if (box) { box.textContent = message; box.hidden = false; }
    } else {
      input.removeAttribute("aria-invalid");
      if (box) { box.textContent = ""; box.hidden = true; }
    }
  }
  function validateContactField(name, normalize) {
    var input = form.elements[name];
    var result = name === "email" ? validateEmail(input.value) : validateWhats(input.value);
    setFieldError(name, result.ok ? "" : result.message);
    if (result.ok && normalize) input.value = name === "email" ? result.value : result.display;
    return result;
  }
  form.addEventListener("input", function () { errEl.hidden = true; });
  form.addEventListener("change", function () { errEl.hidden = true; });
  ["email", "whats"].forEach(function (name) {
    var input = form.elements[name];
    input.addEventListener("blur", function () { if (input.value.trim()) validateContactField(name, true); });
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") validateContactField(name, false);
    });
  });
  form.elements.whats.addEventListener("input", function () {
    var input = form.elements.whats;
    if (input.value.trim().charAt(0) === "+") return;
    var digits = input.value.replace(/\D/g, "");
    if (digits.length > 11) return;
    if (digits.length > 7) input.value = "(" + digits.slice(0, 2) + ") " + digits.slice(2, 7) + "-" + digits.slice(7);
    else if (digits.length > 2) input.value = "(" + digits.slice(0, 2) + ") " + digits.slice(2);
    else if (digits.length) input.value = "(" + digits;
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault(); errEl.hidden = true;
    var f = new FormData(form);
    if (f.get("website")) return;                       /* honeypot: robôs preenchem */
    var nome = String(f.get("nome") || "").trim();
    var emailResult = validateContactField("email", true);
    var whatsResult = validateContactField("whats", true);
    var firstBad = null, firstMessage = "";
    if (nome.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, "").length < 2) {
      firstBad = "nome"; firstMessage = "Informe seu nome.";
      form.elements.nome.setAttribute("aria-invalid", "true");
    } else {
      form.elements.nome.removeAttribute("aria-invalid");
    }
    if (!firstBad && !emailResult.ok) { firstBad = "email"; firstMessage = emailResult.message; }
    if (!firstBad && !whatsResult.ok) { firstBad = "whats"; firstMessage = whatsResult.message; }
    if (firstBad) { form.elements[firstBad].focus(); showErr(firstMessage); return; }
    if (!form.elements.ok.checked) {
      form.elements.ok.setAttribute("aria-invalid", "true");
      showErr("Marque a caixa de concordância para continuar.");
      form.elements.ok.focus();
      return;
    }
    form.elements.ok.removeAttribute("aria-invalid");
    pendingLead = {
      nome: nome,
      email: emailResult.value,
      whats: whatsResult.value,
      whatsDisplay: whatsResult.display,
      language: lang
    };
    $("#confirmNome").textContent = pendingLead.nome;
    $("#confirmEmail").textContent = pendingLead.email;
    $("#confirmWhats").textContent = pendingLead.whatsDisplay;
    $("#confirmLang").textContent = pendingLead.language === "pt" ? "Português" : "English";
    confirmErr.hidden = true;
    $("#leadForm").hidden = true;
    confirmBox.hidden = false;
    confirmBtn.focus();
  });

  $("[data-edit-lead]", dlg).addEventListener("click", function () {
    confirmBox.hidden = true;
    $("#leadForm").hidden = false;
    form.elements.email.focus();
    form.elements.email.select();
  });

  confirmBtn.addEventListener("click", function () {
    if (!pendingLead) return;
    var lead = pendingLead;
    confirmErr.hidden = true;
    confirmBtn.disabled = true;
    $("[data-edit-lead]", dlg).disabled = true;
    confirmBtn.textContent = "Enviando…";
    fetch(S.SUPABASE_URL + "/rest/v1/sample_leads", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: S.SUPABASE_KEY, Authorization: "Bearer " + S.SUPABASE_KEY, Prefer: "return=minimal" },
      body: JSON.stringify({ name: lead.nome, email: lead.email, whatsapp: lead.whats, language: lead.language })
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      var pdf = $("#dlPdf"); pdf.href = lead.language === "pt" ? S.SAMPLE_PT : S.SAMPLE_EN;
      pdf.textContent = lead.language === "pt" ? "Baixar o Capítulo 1 (PDF)" : "Download Chapter 1 (PDF)";
      pendingLead = null;
      confirmBox.hidden = true;
      $("#leadDone").hidden = false;
      form.reset();
      setFieldError("email", "");
      setFieldError("whats", "");
    }).catch(function () {
      confirmErr.textContent = "Não conseguimos enviar agora. Confira sua conexão e tente de novo.";
      confirmErr.hidden = false;
    }).then(function () {
      confirmBtn.disabled = false;
      $("[data-edit-lead]", dlg).disabled = false;
      confirmBtn.textContent = "Está certo, liberar";
    });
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
