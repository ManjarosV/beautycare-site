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

  var DAY_NAMES = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  var DAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  // Ordem de exibição: Seg..Dom
  var DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

  var state = A.load();

  function isAuthed() {
    try { return sessionStorage.getItem(SESSION_KEY) === '1'; } catch (e) { return false; }
  }
  function setAuthed(v) {
    try {
      if (v) sessionStorage.setItem(SESSION_KEY, '1');
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  function showLogin() {
    loginScreen.hidden = false;
    panelScreen.hidden = true;
    btnLogout.hidden = true;
    pinInput.value = '';
    loginFeedback.textContent = '';
    loginFeedback.className = 'feedback';
  }
  function showPanel() {
    loginScreen.hidden = true;
    panelScreen.hidden = false;
    btnLogout.hidden = false;
    render();
  }

  function setFeedback(el, msg, ok) {
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'feedback' + (ok === true ? ' is-success' : ok === false ? ' is-error' : '');
  }

  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function fmtDateBR(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    if (p.length !== 3) return iso;
    return p[2] + '/' + p[1] + '/' + p[0];
  }
  function dayLabel(iso) {
    var d = new Date(iso + 'T00:00:00');
    return DAY_SHORT[d.getDay()] || '';
  }

  function renderSummary() {
    var openCount = 0;
    DAY_ORDER.forEach(function (i) { if (state.days[i] && state.days[i].open) openCount++; });
    sumDays.textContent = openCount + ' / 7';
    sumSlot.textContent = (state.slotMinutes || 30) + ' min';
    sumBlocked.textContent = String((state.blockedDates || []).length);
  }

  function renderDays() {
    daysList.innerHTML = '';
    DAY_ORDER.forEach(function (i) {
      var d = state.days[i] || { open: false, start: '09:00', end: '18:00' };
      var row = document.createElement('div');
      row.className = 'day-row';
      row.innerHTML =
        '<div class="day-main">' +
          '<div>' +
            '<p class="day-name">' + DAY_NAMES[i] + '</p>' +
            '<p class="day-meta" id="meta-' + i + '">' + (d.open ? (d.start + ' às ' + d.end) : 'Fechado') + '</p>' +
          '</div>' +
        '</div>' +
        '<label class="switch" aria-label="Atender na ' + DAY_NAMES[i] + '">' +
          '<input type="checkbox" data-day-toggle="' + i + '"' + (d.open ? ' checked' : '') + '>' +
          '<span class="switch-ui" aria-hidden="true"></span>' +
        '</label>' +
        '<div class="day-times" data-day-times="' + i + '"' + (d.open ? '' : ' aria-hidden="true"') + '>' +
          '<div class="time-field"><span class="time-label">Das</span><input class="time-input" type="time" data-day-start="' + i + '" value="' + esc(d.start) + '" step="1800"></div>' +
          '<span class="time-sep">até</span>' +
          '<div class="time-field"><span class="time-label">Até</span><input class="time-input" type="time" data-day-end="' + i + '" value="' + esc(d.end) + '" step="1800"></div>' +
        '</div>';
      daysList.appendChild(row);
    });

    daysList.querySelectorAll('[data-day-toggle]').forEach(function (el) {
      el.addEventListener('change', function () {
        var idx = +el.getAttribute('data-day-toggle');
        state.days[idx].open = !!el.checked;
        var times = daysList.querySelector('[data-day-times="' + idx + '"]');
        var meta = $('meta-' + idx);
        if (times) {
          if (el.checked) times.removeAttribute('aria-hidden');
          else times.setAttribute('aria-hidden', 'true');
        }
        if (meta) meta.textContent = el.checked ? (state.days[idx].start + ' às ' + state.days[idx].end) : 'Fechado';
        renderSummary();
      });
    });
    daysList.querySelectorAll('[data-day-start]').forEach(function (el) {
      el.addEventListener('change', function () {
        var idx = +el.getAttribute('data-day-start');
        state.days[idx].start = el.value || '09:00';
        var meta = $('meta-' + idx);
        if (meta && state.days[idx].open) meta.textContent = state.days[idx].start + ' às ' + state.days[idx].end;
      });
    });
    daysList.querySelectorAll('[data-day-end]').forEach(function (el) {
      el.addEventListener('change', function () {
        var idx = +el.getAttribute('data-day-end');
        state.days[idx].end = el.value || '18:00';
        var meta = $('meta-' + idx);
        if (meta && state.days[idx].open) meta.textContent = state.days[idx].start + ' às ' + state.days[idx].end;
      });
    });
  }

  function renderSlots() {
    slotOptions.querySelectorAll('[data-slot]').forEach(function (btn) {
      var val = +btn.getAttribute('data-slot');
      btn.classList.toggle('is-active', val === +state.slotMinutes);
    });
  }

  function renderBlocked() {
    blockedList.querySelectorAll('.blocked-item').forEach(function (n) { n.remove(); });
    var list = (state.blockedDates || []).slice().sort();
    emptyBlocked.style.display = list.length ? 'none' : 'block';
    list.forEach(function (iso) {
      var item = document.createElement('div');
      item.className = 'blocked-item';
      item.innerHTML =
        '<div class="blocked-date">' + fmtDateBR(iso) + ' <small>' + dayLabel(iso) + '</small></div>' +
        '<button type="button" class="remove-btn" data-unblock="' + esc(iso) + '" aria-label="Remover bloqueio de ' + fmtDateBR(iso) + '">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
        '</button>';
      blockedList.appendChild(item);
    });
    blockedList.querySelectorAll('[data-unblock]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var iso = btn.getAttribute('data-unblock');
        state.blockedDates = (state.blockedDates || []).filter(function (d) { return d !== iso; });
        renderBlocked();
        renderSummary();
        setFeedback(saveFeedback, 'Bloqueio removido (salve para confirmar).');
      });
    });
  }

  function render() {
    renderSummary();
    renderDays();
    renderSlots();
    renderBlocked();
  }

  // Login
  function doLogin() {
    var pin = (pinInput.value || '').trim();
    var cfg = A.load();
    if (!pin) { setFeedback(loginFeedback, 'Digite o PIN.', false); pinInput.focus(); return; }
    if (pin !== String(cfg.pin)) { setFeedback(loginFeedback, 'PIN incorreto.', false); pinInput.focus(); return; }
    state = cfg;
    setAuthed(true);
    showPanel();
  }
  btnLogin.addEventListener('click', doLogin);
  pinInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doLogin(); } });
  togglePin.addEventListener('click', function () {
    var show = pinInput.type === 'password';
    pinInput.type = show ? 'text' : 'password';
    togglePin.setAttribute('aria-label', show ? 'Ocultar PIN' : 'Mostrar PIN');
  });
  btnLogout.addEventListener('click', function () {
    setAuthed(false);
    showLogin();
  });

  // Slots
  slotOptions.querySelectorAll('[data-slot]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.slotMinutes = +btn.getAttribute('data-slot');
      renderSlots();
      renderSummary();
    });
  });

  // Block date
  function addBlocked() {
    var iso = blockDateInput.value;
    if (!iso) { setFeedback(saveFeedback, 'Escolha uma data para bloquear.', false); blockDateInput.focus(); return; }
    state.blockedDates = state.blockedDates || [];
    if (state.blockedDates.indexOf(iso) !== -1) {
      setFeedback(saveFeedback, 'Essa data já está bloqueada.', false);
      return;
    }
    state.blockedDates.push(iso);
    blockDateInput.value = '';
    renderBlocked();
    renderSummary();
    setFeedback(saveFeedback, 'Data bloqueada (salve para confirmar).', true);
  }
  btnBlockDate.addEventListener('click', addBlocked);

  // Save
  btnSave.addEventListener('click', function () {
    // sanity: start < end
    for (var i = 0; i < 7; i++) {
      var d = state.days[i];
      if (d && d.open && d.start >= d.end) {
        setFeedback(saveFeedback, 'No dia ' + DAY_NAMES[i] + ', o horário inicial deve ser menor que o final.', false);
        return;
      }
    }
    A.save(state);
    setFeedback(saveFeedback, 'Alterações salvas com sucesso.', true);
  });

  // PIN change
  btnSavePin.addEventListener('click', function () {
    var np = (newPinInput.value || '').trim();
    if (!/^\d{4,8}$/.test(np)) { setFeedback(pinFeedback, 'Use um PIN de 4 a 8 números.', false); return; }
    state.pin = np;
    A.save(state);
    newPinInput.value = '';
    setFeedback(pinFeedback, 'PIN atualizado.', true);
  });

  // Export
  btnExport.addEventListener('click', async function () {
    var text = JSON.stringify(state, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      setFeedback(saveFeedback, 'Backup copiado.', true);
    } catch (e) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); setFeedback(saveFeedback, 'Backup copiado.', true); }
      catch (err) { setFeedback(saveFeedback, 'Não foi possível copiar.', false); }
      document.body.removeChild(ta);
    }
  });

  // Reset
  btnReset.addEventListener('click', function () {
    if (!confirm('Restaurar configurações padrão? Isso remove bloqueios e horários personalizados.')) return;
    state = A.reset();
    render();
    setFeedback(saveFeedback, 'Configuração padrão restaurada.', true);
  });

  // Min date for blocking = today
  (function () {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var today = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    if (blockDateInput) blockDateInput.min = today;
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
