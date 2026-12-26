/* Configuração do Studio Sarah Novaes Beauty
   Fonte: localStorage (editado pelo painel). Usado pelo site (agendamento + promoções) e pelo painel. */
(function (root) {
  'use strict';
  var KEY = 'sn_beauty_config_v1';

  var SERVICES = [
    { id: 'vol-brasileiro',    name: 'Volume brasileiro',              price: 110, group: 'Cílios' },
    { id: 'mega-brasileiro',   name: 'Mega brasileiro',                price: 130, group: 'Cílios' },
    { id: 'vol-egipcio',       name: 'Volume egípcio',                 price: 120, group: 'Cílios' },
    { id: 'efeito-fox',        name: 'Efeito fox',                     price: 130, group: 'Cílios' },
    { id: 'vol-glamour',       name: 'Volume glamour',                 price: 130, group: 'Cílios' },
    { id: 'vol-luxo',          name: 'Volume luxo',                    price: 140, group: 'Cílios' },
    { id: 'efeito-sereia',     name: 'Efeito sereia',                  price: 120, group: 'Cílios' },
    { id: 'lash-lifting',      name: 'Lash lifting',                   price: 100, group: 'Cílios' },
    { id: 'design-henna',      name: 'Design de sobrancelha c/ henna', price: 50,  group: 'Sobrancelhas' },
    { id: 'design-sem-henna',  name: 'Design de sobrancelha simples',  price: 20,  group: 'Sobrancelhas' },
    { id: 'brow-lamination',   name: 'Brow Lamination',                price: 100, group: 'Sobrancelhas' },
    { id: 'spa-labios-buco',   name: 'Spa dos lábios + buço',          price: 50,  group: 'Sobrancelhas' },
      { id: 'manicure',          name: 'Manicure (m?o)',                 price: 140, group: 'Unhas' },
    { id: 'pedicure',          name: 'Pedicure (p?)',                  price: 140, group: 'Unhas' },
  { id: 'sobrancelha-masc',  name: 'Sobrancelha masculina (simples)',price: 20,  group: 'Masculino' },
    { id: 'unha-mao-masc',     name: 'Unha da mão (masculino)',        price: 20,  group: 'Masculino' },
    { id: 'unha-pe-masc',      name: 'Unha do p? (masculino)',         price: 35,  group: 'Masculino' }
  ];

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
    blockedDates: [], // ISO 'YYYY-MM-DD'
    promoLabel: 'Promoção',
    promos: {} // { [serviceId]: { on: bool, price: number } }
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

  function getService(id) {
    for (var i = 0; i < SERVICES.length; i++) { if (SERVICES[i].id === id) return SERVICES[i]; }
    return null;
  }
  function formatBRL(v) { return 'R$ ' + Number(v).toFixed(0).replace('.', ','); }
  function getPromo(cfg, id) {
    var p = (cfg && cfg.promos && cfg.promos[id]) || null;
    var svc = getService(id);
    if (!p || !p.on || !svc) return null;
    var price = Number(p.price);
    if (!isFinite(price) || price < 0 || price >= svc.price) return null;
    return { id: id, price: price, original: svc.price, label: (cfg.promoLabel || 'Promoção'), name: svc.name };
  }
  function activePromos(cfg) {
    var out = [];
    for (var i = 0; i < SERVICES.length; i++) {
      var pr = getPromo(cfg, SERVICES[i].id);
      if (pr) out.push(pr);
    }
    return out;
  }

  root.SNAgenda = {
    KEY: KEY, DEFAULT: DEFAULT, SERVICES: SERVICES, load: load, save: save, reset: reset,
    isDateBlocked: isDateBlocked, isDateOpen: isDateOpen, slotsForDate: slotsForDate,
    dayConfig: dayConfig, todayISO: todayISO,
    getService: getService, getPromo: getPromo, activePromos: activePromos, formatBRL: formatBRL
  };
})(window);
