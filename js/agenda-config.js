/* Configuração de disponibilidade - Studio Sarah Novaes Beauty
   Fonte: localStorage (editado pelo painel). Usado pelo index (agendamento) e pelo painel. */
(function (root) {
  'use strict';
  var KEY = 'sn_beauty_config_v1';
  var DEFAULT = {
    pin: '1234',
    slotMinutes: 30,
    days: {
      // 0=Dom,1=Seg,2=Ter,3=Qua,4=Qui,5=Sex,6=Sab
      0: { open: false, start: '09:00', end: '18:00' },
      1: { open: true,  start: '09:00', end: '18:00' },
      2: { open: true,  start: '09:00', end: '18:00' },
      3: { open: true,  start: '09:00', end: '18:00' },
      4: { open: true,  start: '09:00', end: '18:00' },
      5: { open: true,  start: '09:00', end: '18:00' },
      6: { open: true,  start: '09:00', end: '14:00' }
    },
    blockedDates: [] // ISO 'YYYY-MM-DD'
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return clone(DEFAULT);
      var parsed = JSON.parse(raw);
      return merge(clone(DEFAULT), parsed);
    } catch (e) {
      return clone(DEFAULT);
    }
  }
  function merge(base, over) {
    if (!over || typeof over !== 'object') return base;
    for (var k in over) {
      if (!Object.prototype.hasOwnProperty.call(over, k)) continue;
      var v = over[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
        base[k] = merge(base[k], v);
      } else {
        base[k] = v;
      }
    }
    return base;
  }
  function save(cfg) { localStorage.setItem(KEY, JSON.stringify(cfg)); return cfg; }
  function reset() { localStorage.removeItem(KEY); return clone(DEFAULT); }

  function isDateBlocked(cfg, isoDate) {
    if (!isoDate) return false;
    return (cfg.blockedDates || []).indexOf(isoDate) !== -1;
  }
  function dayConfig(cfg, isoDate) {
    var d = new Date(isoDate + 'T00:00:00');
    var dow = d.getDay();
    return cfg.days[String(dow)] || cfg.days[dow] || { open: false, start: '09:00', end: '18:00' };
  }
  function isDateOpen(cfg, isoDate) {
    if (!isoDate) return false;
    if (isDateBlocked(cfg, isoDate)) return false;
    var dc = dayConfig(cfg, isoDate);
    return !!dc.open;
  }
  function timeToMin(t) {
    var p = (t || '00:00').split(':');
    return (+p[0] || 0) * 60 + (+p[1] || 0);
  }
  function minToTime(m) {
    var h = Math.floor(m / 60), mm = m % 60;
    return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm;
  }
  function slotsForDate(cfg, isoDate) {
    if (!isDateOpen(cfg, isoDate)) return [];
    var dc = dayConfig(cfg, isoDate);
    var start = timeToMin(dc.start || '09:00');
    var end = timeToMin(dc.end || '18:00');
    var step = Math.max(10, +(cfg.slotMinutes || 30));
    var out = [];
    for (var m = start; m <= end; m += step) out.push(minToTime(m));
    return out;
  }
  function todayISO() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  root.SNAgenda = {
    KEY: KEY, DEFAULT: DEFAULT, load: load, save: save, reset: reset,
    isDateBlocked: isDateBlocked, isDateOpen: isDateOpen, slotsForDate: slotsForDate,
    dayConfig: dayConfig, todayISO: todayISO
  };
})(window);
