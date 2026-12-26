(() => {
  "use strict";
  // Complemento leve: a lógica principal (reveal, menu, FAQ, sticky, etc.) fica em js/efeitos.js.
  // Aqui só garantimos foco no select ao ir para #agendar.
  function bindAgendarFocus() {
    document.querySelectorAll('a[href="#agendar"]').forEach((a) => {
      if (a.dataset.agendarFocusBound === '1') return;
      a.dataset.agendarFocusBound = '1';
      a.addEventListener('click', () => {
        setTimeout(() => {
          const sel = document.getElementById('svcSelect');
          if (sel) { try { sel.focus({ preventScroll: true }); } catch (err) { sel.focus(); } }
        }, 380);
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindAgendarFocus);
  else bindAgendarFocus();
})();

/* Promoções (lidas do painel / localStorage) — destaque nos preços para as clientes */
(function () {
  "use strict";
  function formatBRL(v) { return "R$ " + Number(v).toFixed(0).replace(".", ","); }
  function escapeHtml(s) { return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }

  function applyPromos() {
    var A = window.SNAgenda;
    if (!A || typeof A.load !== "function") return;
    var cfg;
    try { cfg = A.load(); } catch (e) { return; }
    var promos = A.activePromos(cfg);
    var byId = {};
    promos.forEach(function (p) { byId[p.id] = p; });
    var label = (cfg && cfg.promoLabel) ? String(cfg.promoLabel) : "Promoção";

    function renderPrice(container, svc, promo, badgeTarget) {
      var strong = container.querySelector("[data-price]") || container.querySelector("strong");
      if (!strong) return;
      var old = container.querySelector(".price-old");
      if (old) old.remove();
      var badge = (badgeTarget || container).querySelector(".promo-badge");
      if (badge) badge.remove();
      container.classList.toggle("is-promo", !!promo);
      if (promo) {
        var s = document.createElement("s");
        s.className = "price-old";
        s.textContent = formatBRL(svc.price);
        strong.parentNode.insertBefore(s, strong);
        strong.textContent = formatBRL(promo.price);
        var b = document.createElement("span");
        b.className = "promo-badge";
        b.textContent = label;
        (badgeTarget || container).appendChild(b);
      } else {
        strong.textContent = formatBRL(svc.price);
      }
    }

    // Price list rows
    document.querySelectorAll(".price-row[data-service-id]").forEach(function (row) {
      var id = row.getAttribute("data-service-id");
      var svc = A.getService(id);
      if (svc) renderPrice(row, svc, byId[id], row);
    });

    // Service card preview chips
    document.querySelectorAll(".svc-price-chip[data-service-id]").forEach(function (chip) {
      var id = chip.getAttribute("data-service-id");
      var svc = A.getService(id);
      if (!svc) return;
      var strong = chip.querySelector("[data-price]") || chip.querySelector("strong");
      if (!strong) return;
      chip.querySelectorAll(".price-old,.promo-badge").forEach(function(n){ n.remove(); });
      chip.classList.toggle("is-promo", !!byId[id]);
      if (byId[id]) {
        var s = document.createElement("s"); s.className = "price-old"; s.textContent = formatBRL(svc.price);
        strong.parentNode.insertBefore(s, strong); strong.textContent = formatBRL(byId[id].price);
        var b = document.createElement("span"); b.className = "promo-badge"; b.textContent = (cfg.promoLabel || "Promo"); strong.parentNode.appendChild(b);
      } else { strong.textContent = formatBRL(svc.price); }
    });

    // Catalog cards (photo + name + price)
    document.querySelectorAll(".catalog-card[data-service-id], .catalog-masc-card[data-service-id], .catalog-simple-card[data-service-id]").forEach(function (card) {
      var id = card.getAttribute("data-service-id");
      var svc = A.getService(id);
      if (svc) renderPrice(card, svc, byId[id], card.querySelector(".catalog-card-body") || card.querySelector(".catalog-masc-body") || card.querySelector(".catalog-simple-body") || card);
    });

    // Booking select options (preserve original label/value; keep value in sync for WhatsApp message)
    var changedSelects = [];
    document.querySelectorAll("select option[data-service-id]").forEach(function (opt) {
      var id = opt.getAttribute("data-service-id");
      var svc = A.getService(id);
      if (!svc) return;
      if (!opt.dataset.baseText) opt.dataset.baseText = opt.textContent.trim();
      if (!opt.dataset.baseValue) opt.dataset.baseValue = opt.value;
      var promo = byId[id];
      var nextText, nextValue;
      if (promo) {
        nextText = "🔥 " + svc.name + " — " + formatBRL(promo.price) + " (promo, era " + formatBRL(svc.price) + ")";
        nextValue = svc.name + " - " + formatBRL(promo.price) + " (promoção, era " + formatBRL(svc.price) + ")";
      } else {
        nextText = opt.dataset.baseText;
        nextValue = opt.dataset.baseValue;
      }
      if (opt.textContent !== nextText || opt.value !== nextValue) {
        opt.textContent = nextText;
        opt.value = nextValue;
        if (opt.parentElement && changedSelects.indexOf(opt.parentElement) === -1) changedSelects.push(opt.parentElement);
      }
    });
    changedSelects.forEach(function (sel) { try { sel.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {} });

    // Promo banner
    var banner = document.getElementById("promoBanner");
    if (banner) {
      if (!promos.length) { banner.hidden = true; banner.innerHTML = ""; }
      else {
        banner.hidden = false;
        var items = promos.slice(0, 4).map(function (p) {
          return '<span class="promo-banner-item"><span class="promo-banner-dot" aria-hidden="true"></span><strong>' + escapeHtml(p.name) + '</strong> <s>' + formatBRL(p.original) + '</s> <em>' + formatBRL(p.price) + '</em></span>';
        }).join("");
        var more = promos.length > 4 ? '<span class="promo-banner-more">+' + (promos.length - 4) + ' oferta(s)</span>' : '';
        banner.innerHTML = '<div class="promo-banner-inner">'
          + '<span class="promo-banner-pill"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z" stroke="currentColor" stroke-width="1.6"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor"/></svg>' + escapeHtml(label) + '</span>'
          + '<div class="promo-banner-items">' + items + more + '</div>'
          + '<a class="promo-banner-cta" href="' + (document.getElementById('agendar') ? '#agendar' : 'index.html#agendar') + '">Aproveitar</a>'
          + '</div>';
      }
    }
  }

  function initCatalogTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.catalog-tab[data-tab]'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('.catalog-panel[id]'));
    if (!tabs.length || !panels.length) return;

    function activate(tab, focusTab) {
      var target = tab.getAttribute('data-tab');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (on && focusTab) t.focus();
      });
      panels.forEach(function (p) {
        var on = p.id === target;
        p.classList.toggle('is-active', on);
        p.hidden = !on;
      });
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { activate(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var idx = i;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') idx = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') idx = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') idx = 0;
        else if (e.key === 'End') idx = tabs.length - 1;
        else return;
        e.preventDefault();
        activate(tabs[idx], true);
      });
    });

    function fromHash() {
      var h = (location.hash || '').replace('#', '');
      var map = { 'unhas-maos': 'cat-maos', 'unhas-pes': 'cat-pes', 'masculino': 'cat-masc', 'cilios': 'cat-cilios', 'sobrancelhas': 'cat-sobrancelha', 'design': 'cat-sobrancelha' };
      var panelId = map[h];
      if (!panelId) return;
      var tab = tabs.find(function (t) { return t.getAttribute('data-tab') === panelId; });
      if (tab) {
        activate(tab, false);
        var sec = document.getElementById('servicos') || document.getElementById('catalogo');
        if (sec) {
          var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          setTimeout(function () { try { sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } catch(err) { sec.scrollIntoView(); } }, 60);
        }
      }
    }
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  function init() { applyPromos(); initCatalogTabs(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.addEventListener("storage", function (e) { if (e.key === "sn_beauty_config_v1") applyPromos(); });
})();
