/* Painel da profissional — Studio Sarah Novaes Beauty */
(function () {
  'use strict';
  var A = window.SNAgenda;
  var SESSION_KEY = 'sn_panel_auth_v1';

  var $ = function (id) { return document.getElementById(id); };
  var loginScreen = $('screenLogin');
  var panelScreen = $('screenPanel');
  var pinInput = $('pinInput');
  var loginFeedback = $('loginFeedback');
  var btnLogin = $('btnLogin');
  var btnLogout = $('btnLogout');
  var togglePin = $('togglePin');
  var daysList = $('daysList');
  var slotOptions = $('slotOptions');
  var blockDateInput = $('blockDateInput');
  var btnBlockDate = $('btnBlockDate');
  var blockedList = $('blockedList');
  var emptyBlocked = $('emptyBlocked');
  var newPinInput = $('newPinInput');
  var btnSavePin = $('btnSavePin');
  var pinFeedback = $('pinFeedback');
  var btnSave = $('btnSave');
  var btnExport = $('btnExport');
  var btnReset = $('btnReset');
  var saveFeedback = $('saveFeedback');
  var sumDays = $('sumDays');
  var sumSlot = $('sumSlot');
  var sumBlocked = $('sumBlocked');
  var sumPromos = $('sumPromos');
  var promoList = $('promoList');
  var promoLabelInput = $('promoLabelInput');

  var DAY_NAMES = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  var SLOT_CHOICES = [20, 30, 40, 45, 60, 90];
  var state = null;

  function isAuthed() { return sessionStorage.getItem(SESSION_KEY) === '1'; }
  function setAuthed(v) { if (v) sessionStorage.setItem(SESSION_KEY, '1'); else sessionStorage.removeItem(SESSION_KEY); }
  function showLogin(msg, type) {
    loginScreen.hidden = false; panelScreen.hidden = true;
    if (msg) { loginFeedback.textContent = msg; loginFeedback.className = 'feedback show ' + (type || 'err'); }
    else { loginFeedback.textContent = ''; loginFeedback.className = 'feedback'; }
    if (pinInput) { pinInput.value = ''; pinInput.focus(); }
  }
  function showPanel() { loginScreen.hidden = true; panelScreen.hidden = false; render(); }

  function render() {
    if (!state) state = A.load();
    renderDays();
    renderSlots();
    renderBlocked();
    renderPromos();
    renderSummary();
  }

  function renderSummary() {
    var active = 0;
    for (var k in state.days) { if (state.days[k] && state.days[k].open) active++; }
    if (sumDays) sumDays.textContent = active + ' / 7';
    if (sumSlot) sumSlot.textContent = state.slotMinutes + ' min';
    if (sumBlocked) sumBlocked.textContent = (state.blockedDates || []).length;
    if (sumPromos) sumPromos.textContent = A.activePromos(state).length;
  }

  function renderDays() {
    if (!daysList) return;
    daysList.innerHTML = '';
    [1,2,3,4,5,6,0].forEach(function (dow) {
      var dc = state.days[String(dow)] || { open: false, start: '09:00', end: '18:00' };
      var row = document.createElement('div');
      row.className = 'day-row' + (dc.open ? '' : ' is-off');
      row.innerHTML =
        '<div class="day-left">' +
          '<label class="switch" aria-label="Ativar ' + DAY_NAMES[dow] + '">' +
            '<input type="checkbox" data-day-toggle="' + dow + '"' + (dc.open ? ' checked' : '') + '>' +
            '<span class="switch-ui"></span>' +
          '</label>' +
          '<span class="day-name">' + DAY_NAMES[dow] + '</span>' +
          '<span class="day-status">' + (dc.open ? 'Aberto' : 'Fechado') + '</span>' +
        '</div>' +
        '<div class="day-times">' +
          '<input type="time" class="input time-input" data-day-start="' + dow + '" value="' + dc.start + '"' + (dc.open ? '' : ' disabled') + ' aria-label="Início ' + DAY_NAMES[dow] + '">' +
          '<span class="time-sep">às</span>' +
          '<input type="time" class="input time-input" data-day-end="' + dow + '" value="' + dc.end + '"' + (dc.open ? '' : ' disabled') + ' aria-label="Fim ' + DAY_NAMES[dow] + '">' +
        '</div>';
      daysList.appendChild(row);
    });

    daysList.querySelectorAll('[data-day-toggle]').forEach(function (el) {
      el.addEventListener('change', function () {
        var dow = el.getAttribute('data-day-toggle');
        state.days[dow] = state.days[dow] || { open: false, start: '09:00', end: '18:00' };
        state.days[dow].open = el.checked;
        renderDays(); renderSummary(); autoSaveNotice();
      });
    });
    daysList.querySelectorAll('[data-day-start]').forEach(function (el) {
      el.addEventListener('change', function () {
        var dow = el.getAttribute('data-day-start');
        state.days[dow].start = el.value; autoSaveNotice();
      });
    });
    daysList.querySelectorAll('[data-day-end]').forEach(function (el) {
      el.addEventListener('change', function () {
        var dow = el.getAttribute('data-day-end');
        state.days[dow].end = el.value; autoSaveNotice();
      });
    });
  }

  function renderSlots() {
    if (!slotOptions) return;
    slotOptions.innerHTML = '';
    SLOT_CHOICES.forEach(function (m) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-opt' + (Number(state.slotMinutes) === m ? ' active' : '');
      btn.textContent = m + ' min';
      btn.setAttribute('aria-pressed', String(Number(state.slotMinutes) === m));
      btn.addEventListener('click', function () {
        state.slotMinutes = m; renderSlots(); renderSummary(); autoSaveNotice();
      });
      slotOptions.appendChild(btn);
    });
  }

  function renderBlocked() {
    if (!blockedList) return;
    var list = (state.blockedDates || []).slice().sort();
    blockedList.innerHTML = '';
    if (emptyBlocked) emptyBlocked.style.display = list.length ? 'none' : 'block';
    list.forEach(function (iso) {
      var li = document.createElement('li');
      li.className = 'blocked-item';
      var label = formatDateBR(iso);
      li.innerHTML = '<span class="blocked-date">' + label + '<small>' + iso + '</small></span>' +
        '<button type="button" class="btn-remove" data-remove-date="' + iso + '" aria-label="Remover bloqueio ' + label + '">Remover</button>';
      blockedList.appendChild(li);
    });
    blockedList.querySelectorAll('[data-remove-date]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var iso = btn.getAttribute('data-remove-date');
        state.blockedDates = (state.blockedDates || []).filter(function (d) { return d !== iso; });
        renderBlocked(); renderSummary(); autoSaveNotice();
      });
    });
  }

  function formatDateBR(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    if (p.length !== 3) return iso;
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  function renderPromos() {
    if (promoLabelInput) promoLabelInput.value = state.promoLabel || 'Promoção';
    if (!promoList) return;
    promoList.innerHTML = '';
    var groups = [];
    A.SERVICES.forEach(function (svc) {
      if (groups.indexOf(svc.group) === -1) groups.push(svc.group);
    });
    groups.forEach(function (group) {
      var g = document.createElement('div');
      g.className = 'promo-group';
      var title = document.createElement('p');
      title.className = 'promo-group-title';
      title.textContent = group;
      g.appendChild(title);
      A.SERVICES.filter(function (s) { return s.group === group; }).forEach(function (svc) {
        var promo = (state.promos && state.promos[svc.id]) || { on: false, price: '' };
        var on = !!promo.on;
        var row = document.createElement('div');
        row.className = 'promo-row' + (on ? ' is-on' : '');
        row.innerHTML =
          '<div class="promo-left">' +
            '<label class="switch" aria-label="Ativar promoção para ' + escapeHtml(svc.name) + '">' +
              '<input type="checkbox" data-promo-toggle="' + svc.id + '"' + (on ? ' checked' : '') + '>' +
              '<span class="switch-ui"></span>' +
            '</label>' +
            '<div class="promo-meta">' +
              '<span class="promo-name">' + escapeHtml(svc.name) + '</span>' +
              '<span class="promo-original">de ' + A.formatBRL(svc.price) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="promo-right">' +
            '<span class="promo-currency">R$</span>' +
            '<input type="number" min="1" max="' + (svc.price - 1) + '" step="1" class="input promo-price" data-promo-price="' + svc.id + '" value="' + (promo.price !== undefined && promo.price !== '' && promo.price !== null ? promo.price : '') + '" placeholder="' + Math.max(1, svc.price - 10) + '"' + (on ? '' : ' disabled') + ' aria-label="Preço promocional de ' + escapeHtml(svc.name) + '">' +
          '</div>';
        g.appendChild(row);
      });
      promoList.appendChild(g);
    });

    promoList.querySelectorAll('[data-promo-toggle]').forEach(function (el) {
      el.addEventListener('change', function () {
        var id = el.getAttribute('data-promo-toggle');
        state.promos = state.promos || {};
        var cur = state.promos[id] || { on: false, price: '' };
        cur.on = el.checked;
        if (cur.on && (cur.price === '' || cur.price === null || cur.price === undefined)) {
          var svc = A.getService(id);
          if (svc) cur.price = Math.max(1, svc.price - 10);
        }
        state.promos[id] = cur;
        renderPromos(); renderSummary(); autoSaveNotice();
      });
    });
    promoList.querySelectorAll('[data-promo-price]').forEach(function (el) {
      el.addEventListener('input', function () {
        var id = el.getAttribute('data-promo-price');
        state.promos = state.promos || {};
        var cur = state.promos[id] || { on: false, price: '' };
        var v = el.value === '' ? '' : Number(el.value);
        cur.price = v;
        state.promos[id] = cur;
        renderSummary(); autoSaveNotice();
      });
    });

    if (promoLabelInput && !promoLabelInput._bound) {
      promoLabelInput._bound = true;
      promoLabelInput.addEventListener('input', function () {
        state.promoLabel = promoLabelInput.value.trim() || 'Promoção';
        autoSaveNotice();
      });
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  var saveTimer = null;
  function autoSaveNotice() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { doSave(true); }, 400);
  }

  function doSave(silent) {
    var problems = validate();
    if (problems.length) {
      showSaveFeedback(problems[0], 'err');
      return false;
    }
    // normalize promo prices
    var promos = state.promos || {};
    for (var id in promos) {
      if (!Object.prototype.hasOwnProperty.call(promos, id)) continue;
      var p = promos[id];
      if (p && p.price !== '' && p.price !== null && p.price !== undefined) p.price = Number(p.price);
      if (p && !p.on) { /* keep price but inactive */ }
    }
    state.promos = promos;
    A.save(state);
    showSaveFeedback(silent ? 'Salvo automaticamente neste aparelho.' : 'Configuração salva! O agendamento do site já vai usar esses horários e promoções.', 'ok');
    renderSummary();
    return true;
  }

  function validate() {
    var errs = [];
    for (var k in state.days) {
      var dc = state.days[k];
      if (dc && dc.open) {
        if (!dc.start || !dc.end) errs.push('Defina início e fim para todos os dias abertos.');
        else if (dc.start >= dc.end) errs.push('O horário de início deve ser menor que o de fim (' + DAY_NAMES[Number(k)] + ').');
      }
    }
    var promos = state.promos || {};
    for (var id in promos) {
      if (!Object.prototype.hasOwnProperty.call(promos, id)) continue;
      var p = promos[id];
      if (p && p.on) {
        var svc = A.getService(id);
        var price = Number(p.price);
        if (!svc) continue;
        if (!isFinite(price) || price <= 0) errs.push('Defina um preço promocional válido para ' + svc.name + '.');
        else if (price >= svc.price) errs.push('O preço promocional de ' + svc.name + ' deve ser menor que R$ ' + svc.price + '.');
      }
    }
    return errs.length ? [errs[0]] : [];
  }

  function showSaveFeedback(msg, type) {
    if (!saveFeedback) return;
    saveFeedback.textContent = msg;
    saveFeedback.className = 'feedback show ' + (type || 'ok');
  }

  // Login
  if (btnLogin) btnLogin.addEventListener('click', function () {
    var cfg = A.load();
    var pin = (pinInput && pinInput.value || '').trim();
    if (!pin) { showLogin('Digite o PIN.', 'err'); return; }
    if (pin === String(cfg.pin)) { setAuthed(true); state = cfg; showPanel(); }
    else { showLogin('PIN incorreto. Tente novamente.', 'err'); }
  });
  if (pinInput) pinInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); btnLogin && btnLogin.click(); } });
  if (togglePin) togglePin.addEventListener('click', function () {
    if (!pinInput) return;
    var show = pinInput.type === 'password';
    pinInput.type = show ? 'text' : 'password';
    togglePin.setAttribute('aria-pressed', String(show));
    togglePin.textContent = show ? 'Ocultar' : 'Mostrar';
  });
  if (btnLogout) btnLogout.addEventListener('click', function () { setAuthed(false); state = null; showLogin('Você saiu do painel.', 'ok'); });

  // Block date
  if (btnBlockDate) btnBlockDate.addEventListener('click', function () {
    var iso = blockDateInput && blockDateInput.value;
    if (!iso) { showSaveFeedback('Escolha uma data para bloquear.', 'err'); return; }
    state.blockedDates = state.blockedDates || [];
    if (state.blockedDates.indexOf(iso) === -1) state.blockedDates.push(iso);
    if (blockDateInput) blockDateInput.value = '';
    renderBlocked(); renderSummary(); autoSaveNotice();
  });

  // Save
  if (btnSave) btnSave.addEventListener('click', function () { doSave(false); });

  // Reset
  if (btnReset) btnReset.addEventListener('click', function () {
    if (!confirm('Restaurar os horários, bloqueios e promoções padrão?')) return;
    state = A.reset();
    render();
    showSaveFeedback('Configuração padrão restaurada.', 'ok');
  });

  // Export
  if (btnExport) btnExport.addEventListener('click', function () {
    var data = JSON.stringify(state, null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(data).then(function () { showSaveFeedback('Backup copiado para a área de transferência.', 'ok'); });
    } else {
      window.prompt('Copie o backup:', data);
    }
  });

  // PIN change
  if (btnSavePin) btnSavePin.addEventListener('click', function () {
    var v = (newPinInput && newPinInput.value || '').trim();
    if (v.length < 4) { pinFeedback.textContent = 'O PIN deve ter pelo menos 4 dígitos.'; pinFeedback.className = 'feedback show err'; return; }
    state.pin = v;
    A.save(state);
    if (newPinInput) newPinInput.value = '';
    pinFeedback.textContent = 'PIN atualizado neste aparelho.'; pinFeedback.className = 'feedback show ok';
  });

  // Set min for blockDate = today
  (function setMinDate() {
    if (!blockDateInput) return;
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var today = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    blockDateInput.min = today;
  })();

  // SW
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  // Boot
  if (isAuthed()) {
    state = A.load();
    showPanel();
  } else {
    showLogin();
  }
})();
