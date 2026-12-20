/* ============================================================
   Investir Claro — CONFIGURAÇÃO (o único arquivo que você precisa editar)
   ============================================================ */
window.APROVA_CONFIG = {
  // Links de checkout da Hotmart (Produtos > seu produto > Links)
  checkout: {
    "cpa": "https://pay.hotmart.com/L108503808F",
    "cpro-r": "https://pay.hotmart.com/S108601356Q",
    "planilha": "https://pay.hotmart.com/D108477807B",
    "dividas": "https://pay.hotmart.com/I108551417Y"
  },

  // Data em que o acesso pago é liberado (pré-venda). Deixe "" quando o produto já estiver pronto.
  liberacao: "",

  // Captura de leads no Supabase (tabela "leads"; SQL no README.md).
  // Use a chave "anon" pública. Deixe vazio para não salvar leads.
  supabaseUrl: "https://potnmbimyemwjwmsfdet.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBvdG5tYmlteWVtd2p3bXNmZGV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1ODE3MTMsImV4cCI6MjExMDE1NzcxM30.jCOZeBYpqcMVx62umWtidTzxYF1jkgbSJOn2YJqLU0M",

  // Google Ads: ID da tag (AW-XXXXXXXXX) e rótulos das conversões
  googleAdsId: "AW-18484684141",
  conversoes: {
    lead: "AW-18484684141/G9xlCN6H4LwdEO3Kl-5E",          // ex.: "AW-123456789/AbCdEfGh" — disparada ao enviar o e-mail no simulado
    cliqueCheckout: "AW-18484684141/7ktbCJvw2LgdEO3Kl-5E" // disparada ao clicar em comprar
  },

  // Pixel da Meta (Gerenciador de Eventos > Conjuntos de dados). Deixe "" para desligar.
  metaPixelId: "2582991908881606",

  // Microsoft Clarity (gravações de sessão e mapa de calor). ID do projeto em clarity.microsoft.com > Configurações. Deixe "" para desligar.
  clarityId: "zl7rxp6w01",

  emailContato: "demetriovianasilva@gmail.com"
};

/* Carrega a tag do Google Ads apenas se configurada */
(function () {
  var id = window.APROVA_CONFIG.googleAdsId;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  if (!id) return;
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.appendChild(s);
  gtag("js", new Date());
  gtag("config", id);
})();

/* Pixel da Meta: PageView em todas as páginas e ViewContent nas páginas de produto */
(function () {
  var id = window.APROVA_CONFIG.metaPixelId;
  if (!id || window.fbq) return;
  var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
  if (!window._fbq) window._fbq = n;
  n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
  fbq("init", id);
  fbq("track", "PageView");
  var m = location.pathname.match(/certificacoes\/(cpa|cpro-r)\/?$|ferramentas\/planilha|ebooks\/guia/);
  if (m) fbq("track", "ViewContent", { content_name: m[1] || m[0], content_type: "product" });
})();

/* Microsoft Clarity: grava sessões e mapa de calor (campos de formulário mascarados pelo próprio Clarity) */
(function () {
  var id = window.APROVA_CONFIG.clarityId;
  if (!id || window.clarity) return;
  window.clarity = function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.clarity.ms/tag/" + id;
  document.head.appendChild(s);
})();

/* Valores usados nos eventos de compra iniciada */
var IC_PRECOS = { "cpa": 97, "cpro-r": 147, "planilha": 26.99, "dividas": 19.9 };

window.aprovaConverter = function (tipo, produto) {
  var c = window.APROVA_CONFIG.conversoes[tipo];
  if (c && window.gtag) window.gtag("event", "conversion", { send_to: c });
  if (window.fbq) {
    if (tipo === "lead") window.fbq("track", "Lead", { content_name: produto || "" });
    if (tipo === "cliqueCheckout") window.fbq("track", "InitiateCheckout", { content_name: produto || "", value: IC_PRECOS[produto] || 0, currency: "BRL" });
  }
};

/* Liga botões de compra (data-checkout="cpa" | "cpro-r") e textos de liberação */
/* Origem da visita: guarda UTMs e gclid da página de entrada (30 dias), para o lead e a venda não perderem a origem ao trocar de página */
(function () {
  var CH = "ic_origem", campos = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"];
  var p = new URLSearchParams(location.search), novo = {};
  campos.forEach(function (k) { if (p.get(k)) novo[k] = p.get(k).slice(0, 200); });
  try {
    if (Object.keys(novo).length) { novo.t = Date.now(); localStorage.setItem(CH, JSON.stringify(novo)); }
  } catch (e) {}
  window.icOrigem = function () {
    try {
      var o = JSON.parse(localStorage.getItem(CH) || "null");
      if (o && Date.now() - o.t < 30 * 864e5) { var r = {}; campos.forEach(function (k) { if (o[k]) r[k] = o[k]; }); return r; }
    } catch (e) {}
    return {};
  };
})();

document.addEventListener("DOMContentLoaded", function () {
  var cfg = window.APROVA_CONFIG;
  document.querySelectorAll("[data-checkout]").forEach(function (a) {
    var url = cfg.checkout[a.getAttribute("data-checkout")];
    /* Enquanto o link da Hotmart não for configurado, o botão leva ao simulado grátis em vez de um link quebrado */
    if (!url || url.indexOf("SEU_CODIGO") >= 0) {
      var fb = a.getAttribute("data-fallback");
      a.textContent = fb ? "Vendas abrem em breve" : "Vendas abrem em breve: faça o simulado grátis";
      a.href = fb || "simulado.html";
      a.removeAttribute("data-checkout");
      return;
    }
    /* src na Hotmart mostra a origem da venda no relatório (gads = veio de anúncio do Google) */
    var o = window.icOrigem(), src = o.gclid ? "gads" : (o.utm_source || "site");
    if (src) url += (url.indexOf("?") >= 0 ? "&" : "?") + "src=" + encodeURIComponent(src.replace(/[^\w-]/g, "").slice(0, 30));
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    var prod = a.getAttribute("data-checkout");
    a.addEventListener("click", function () { window.aprovaConverter("cliqueCheckout", prod); });
  });
  document.querySelectorAll("[data-liberacao]").forEach(function (el) {
    if (cfg.liberacao) el.textContent = cfg.liberacao;
    else { var box = el.closest("[data-prevenda]"); if (box) box.hidden = true; }
  });
  window.icPreencherEmail = function () { document.querySelectorAll("[data-email]").forEach(function (el) { el.textContent = cfg.emailContato; }); };
  window.icPreencherEmail();

  /* Barra de compra fixa no celular: aparece depois do topo e some quando a oferta está na tela */
  (function () {
    var bar = document.querySelector("[data-barra-compra]"), of = document.getElementById("oferta");
    if (!bar || !of) return;
    function f() { var r = of.getBoundingClientRect(); bar.hidden = !(window.scrollY > 500 && (r.top > window.innerHeight || r.bottom < 0)); }
    addEventListener("scroll", f, { passive: true }); f();
  })();

  /* Newsletter (data-news): salva na mesma tabela de leads com prova = "newsletter" */
  document.querySelectorAll("form[data-news]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = f.querySelector("input[type=email]").value.trim();
      var ok = f.querySelector("[data-ok]"), erro = f.querySelector("[data-erro]");
      erro.hidden = true;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { erro.textContent = "Confira o e-mail: ele precisa estar no formato nome@dominio.com."; erro.hidden = false; return; }
      if (!f.querySelector("input[type=checkbox]").checked) { erro.textContent = "Marque a caixa de consentimento para continuar."; erro.hidden = false; return; }
      if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
        try {
          fetch(cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1/leads", {
            method: "POST",
            headers: { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey, Authorization: "Bearer " + cfg.supabaseAnonKey, Prefer: "return=minimal" },
            body: JSON.stringify({ nome: "-", email: email, prova: "newsletter", consentimento: true }),
            keepalive: true
          }).catch(function () {});
        } catch (x) {}
      }
      window.aprovaConverter("lead");
      f.reset();
      ok.hidden = false;
    });
  });
});
