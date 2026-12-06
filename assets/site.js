(function () {
  'use strict';

  // GA4 so em producao: preview local nao pode sujar a serie do site no ar.
  var EM_PRODUCAO = /(^|\.)mobspot\.com\.br$/.test(location.hostname);

  // ...e nunca em navegador automatizado. Em 09/09 uma auditoria de Lighthouse
  // (16 medicoes) e a conferencia por Playwright entraram como 22 sessoes diretas
  // de Sao Paulo no mesmo dia — mais que qualquer dia real do mes. Medir o site
  // nao pode inflar a serie do site. Lighthouse assina o UA; Playwright, Puppeteer
  // e Selenium levantam navigator.webdriver.
  var AUTOMATIZADO = navigator.webdriver === true ||
    /Chrome-Lighthouse|HeadlessChrome|PhantomJS|Googlebot|bingbot|Playwright|puppeteer/i.test(navigator.userAgent);
  if (AUTOMATIZADO) EM_PRODUCAO = false;
  // O gtag.js e o maior bloqueio da thread principal no celular (Lighthouse 09/09:
  // 1,8 s na home). A fila (dataLayer) existe desde ja, entao nenhum evento se
  // perde; o script em si so entra depois do load, num momento ocioso, ou no
  // primeiro toque, o que vier primeiro.
  if (EM_PRODUCAO && document.body.getAttribute('data-ga4')) {
    var id = document.body.getAttribute('data-ga4');
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id);
    var gaCarregado = false;
    var carregarGA = function () {
      if (gaCarregado) return;
      gaCarregado = true;
      var s = document.createElement('script');
      s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.appendChild(s);
    };
    ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(function (ev) {
      window.addEventListener(ev, carregarGA, { once: true, passive: true });
    });
    var depoisDoLoad = function () {
      if ('requestIdleCallback' in window) window.requestIdleCallback(carregarGA, { timeout: 3000 });
      else setTimeout(carregarGA, 1500);
    };
    if (document.readyState === 'complete') depoisDoLoad();
    else window.addEventListener('load', depoisDoLoad, { once: true });
  }

  // Pixel do TikTok (17/09/2026, campanha "Responder"): mesma receita do GA4 — a fila `ttq`
  // existe desde ja, o script so entra depois do load ou no primeiro toque. O codigo-base do
  // e-mail do TikTok foi reduzido ao que importa: fila + load + page. Eventos abaixo, nos cliques.
  if (EM_PRODUCAO && document.body.getAttribute('data-tiktok')) {
    var ttId = document.body.getAttribute('data-tiktok');
    var ttq = window.ttq = window.ttq || [];
    window.TiktokAnalyticsObject = 'ttq';
    ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group',
      'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent'];
    ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; };
    for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
    ttq.instance = function (t) {
      var e = ttq._i[t] || [];
      for (var n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]);
      return e;
    };
    ttq.load = function (e, n) {
      var r = 'https://analytics.tiktok.com/i18n/pixel/events.js', o = n && n.partner;
      ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r;
      ttq._t = ttq._t || {}; ttq._t[e] = +new Date();
      ttq._o = ttq._o || {}; ttq._o[e] = n || {};
      var s = document.createElement('script');
      s.type = 'text/javascript'; s.async = true; s.src = r + '?sdkid=' + e + '&lib=ttq';
      document.head.appendChild(s);
    };
    var ttCarregado = false;
    var carregarTT = function () {
      if (ttCarregado) return;
      ttCarregado = true;
      ttq.load(ttId);
      ttq.page();
      // Pagina de produto (tem botao de compra da Hotmart): ViewContent, o primeiro degrau do
      // funil que o Events Manager cobra (ViewContent -> InitiateCheckout -> CompletePayment).
      var compraBtn = document.querySelector('a[data-cta^="comprar-"]');
      if (compraBtn) {
        var slug = (compraBtn.getAttribute('data-cta') || '').replace(/^comprar-/, '');
        var preco = document.querySelector('.ph-preco b');
        var valor = preco ? parseFloat((preco.textContent.match(/R\$\s*([\d.]+)/) || [0, '0'])[1].replace(/\./g, '')) : 0;
        ttq.track('ViewContent', { content_type: 'product', content_id: slug, content_name: document.title, currency: 'BRL', value: valor || 0 });
      }
    };
    ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(function (ev) {
      window.addEventListener(ev, carregarTT, { once: true, passive: true });
    });
    var ttDepoisDoLoad = function () {
      if ('requestIdleCallback' in window) window.requestIdleCallback(carregarTT, { timeout: 3000 });
      else setTimeout(carregarTT, 1500);
    };
    if (document.readyState === 'complete') ttDepoisDoLoad();
    else window.addEventListener('load', ttDepoisDoLoad, { once: true });
  }

  // Evento de clique em qualquer link de WhatsApp, sem bloquear a navegacao.
  // No TikTok: WhatsApp = Contact; botao de compra da Hotmart = InitiateCheckout.
  document.addEventListener('click', function (e) {
    var compra = e.target.closest && e.target.closest('a[data-cta^="comprar-"], a[data-cta^="preco-"], a[data-cta^="cta-"]');
    var link = e.target.closest && e.target.closest('.js-whatsapp');
    try {
      if (link && window.gtag) window.gtag('event', 'click_whatsapp', { cta_location: link.getAttribute('data-cta') });
      if (link && window.ttq) window.ttq.track('Contact', { content_name: link.getAttribute('data-cta') || '' });
      if (compra && !link && window.ttq) window.ttq.track('InitiateCheckout', { content_name: compra.getAttribute('data-cta') || '' });
      if (compra && !link && window.gtag) window.gtag('event', 'click_comprar', { cta_location: compra.getAttribute('data-cta') });
    } catch (err) {}
  });

  // Menu mobile
  var burger = document.querySelector('.burger');
  var menu = document.querySelector('.menu-m');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      burger.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') menu.classList.remove('aberto'); });
  }

  // Botao flutuante depois de 400px
  // Uma leitura de scrollY por frame: ler a cada evento forcava relayout
  // (863 ms de reflow na home, Lighthouse 09/09).
  var flut = document.querySelector('.flut');
  var rolagemAgendada = false;
  function aoRolar() {
    if (!flut || rolagemAgendada) return;
    rolagemAgendada = true;
    window.requestAnimationFrame(function () {
      rolagemAgendada = false;
      flut.classList.toggle('on', window.scrollY > 400);
    });
  }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal por secao
  if (!reduzido && 'IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (ens) {
      ens.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('on');
        obs.unobserve(en.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.rev').forEach(function (el) { obs.observe(el); });
  } else {
    document.querySelectorAll('.rev').forEach(function (el) { el.classList.add('on'); });
  }

  // Gargalos: abas
  var abas = document.querySelectorAll('.garg-aba');
  var paineis = document.querySelectorAll('.garg-painel');
  function abrir(id) {
    abas.forEach(function (a) { a.setAttribute('aria-selected', a.getAttribute('data-alvo') === id ? 'true' : 'false'); });
    paineis.forEach(function (p) { p.classList.toggle('ativo', p.id === id); });
  }
  abas.forEach(function (a) {
    a.addEventListener('click', function () {
      var id = a.getAttribute('data-alvo');
      abrir(id);
      // Qual dor as pessoas exploram: e o dado que diz sobre o que anunciar.
      try { if (window.gtag) window.gtag('event', 'gargalo_aberto', { gargalo: id.replace(/^g-/, '') }); } catch (err) {}
    });
  });
  if (abas.length) abrir(abas[0].getAttribute('data-alvo'));

  // Conversa da Jade: as bolhas entram uma a uma quando o celular aparece.
  var fone = document.querySelector('.fone');
  if (fone) {
    var bolhas = fone.querySelectorAll('.bolha');
    function animar() {
      if (reduzido) { fone.classList.add('viva'); return; }
      bolhas.forEach(function (b, i) {
        setTimeout(function () { b.style.opacity = '1'; b.style.transform = 'none'; }, 350 + i * 650);
      });
    }
    if ('IntersectionObserver' in window && !reduzido) {
      var o2 = new IntersectionObserver(function (ens) {
        ens.forEach(function (en) { if (en.isIntersecting) { animar(); o2.disconnect(); } });
      }, { threshold: 0.35 });
      o2.observe(fone);
    } else { animar(); }
  }
})();
