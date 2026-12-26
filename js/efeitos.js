(() => {
  'use strict';

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = (s, c = document) => c.querySelector(s);
  const qa = (s, c = document) => Array.from(c.querySelectorAll(s));
  const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);

  function safe(fn) { try { fn(); } catch (e) { console.warn('[Sarah Novaes Beauty efeitos]', e); } }

  /* ==================== ANO NO RODAPÉ ==================== */
  function initYear() {
    const y = String(new Date().getFullYear());
    qa('#year').forEach(el => { if (el) el.textContent = y; });
  }

  /* ==================== HEADER / MENU ==================== */
  function initHeader() {
    const header = q('.header, .site-header');
    const toggle = q('#menuBtn, .menu-toggle, .menu-btn');
    // Prefer aria-controls target (most explicit), then fall back.
    const controlsId = toggle ? (toggle.getAttribute('aria-controls') || '').trim() : '';
    const controlled = controlsId ? document.getElementById(controlsId) : null;
    // home: #mainNav.nav-links  | internas: #mobileMenu (separate dropdown) / #mainNav.nav
    const menu = controlled || q('#mobileMenu, #mainNav, #navMenu, .nav-links.nav, .menu');

    if (header) {
      const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
      onScroll();
      on(window, 'scroll', onScroll, { passive: true });
    }

    if (toggle && menu) {
      const isOpen = () => menu.classList.contains('is-open') || menu.classList.contains('open') || menu.classList.contains('nav-open');
      const closeMenu = () => {
        menu.classList.remove('is-open', 'open', 'nav-open');
        menu.style.removeProperty('display');
        toggle.classList.remove('active', 'is-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
      };
      const openMenu = () => {
        menu.classList.add('is-open', 'open', 'nav-open');
        // Force display only for legacy internal .nav dropdowns (not .nav-links, not #mobileMenu).
        // #mobileMenu and .nav-links are handled by CSS (.is-open/.open).
        if (menu.id !== 'mobileMenu' && menu.classList.contains('nav') && !menu.classList.contains('nav-links')) {
          menu.style.display = 'flex';
        }
        toggle.classList.add('active', 'is-open');
        toggle.setAttribute('aria-expanded', 'true');
        document.body.classList.add('menu-open');
      };

      on(toggle, 'click', (e) => {
        e.preventDefault();
        isOpen() ? closeMenu() : openMenu();
      });

      // Close when clicking a nav link
      qa('a', menu).forEach(a => on(a, 'click', closeMenu));

      // Close on Escape
      on(document, 'keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

      // Close when clicking outside
      on(document, 'click', (e) => {
        if (!isOpen()) return;
        if (menu.contains(e.target) || toggle.contains(e.target)) return;
        closeMenu();
      });

      // Reset on desktop resize
      on(window, 'resize', () => {
        if (window.innerWidth > 980) {
          closeMenu();
        }
      });
    } else if (toggle && !menu) {
      // Fallback: just toggle .active on the button for CSS-only menus
      on(toggle, 'click', () => {
        const open = toggle.classList.toggle('active');
        toggle.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
  }

  /* ==================== REVEAL ON SCROLL ==================== */
  function initReveal() {
    const selectors = [
      '.fx-reveal', '.fx-item', '.fx-left', '.fx-right', '.fx-up',
      '.fx-image-reveal', '.fx-stagger', '.reveal-section', '.hero-fx'
    ];
    const nodes = qa(selectors.join(','));
    if (!nodes.length) return;

    // Apply stagger delays for children
    qa('.fx-stagger').forEach(group => {
      qa(':scope > .fx-item', group).forEach((child, i) => {
        if (!child.style.getPropertyValue('--delay')) {
          child.style.setProperty('--delay', `${Math.min(i * 0.08, 0.48)}s`);
        }
      });
    });

    // Hero elements: reveal immediately (with tiny stagger) so above-the-fold is never empty
    const heroNodes = nodes.filter(n => n.closest('.hero, .page-hero, .page-hero-full'));
    const otherNodes = nodes.filter(n => !n.closest('.hero, .page-hero, .page-hero-full'));

    const reveal = (el) => el.classList.add('is-in');
    const revealAll = () => nodes.forEach(reveal);

    // Reveal hero immediately
    heroNodes.forEach((el, i) => {
      if (reduce) { reveal(el); return; }
      const delay = parseFloat((el.style.getPropertyValue('--delay') || '0').replace('s','')) || (i * 0.08);
      setTimeout(() => reveal(el), 40 + delay * 600);
    });

    if (reduce || !('IntersectionObserver' in window)) {
      revealAll();
      return;
    }

    const revealIfVisible = () => {
      otherNodes.forEach(el => {
        if (el.classList.contains('is-in')) return;
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.04 && r.bottom > -60) reveal(el);
      });
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          reveal(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px 10% 0px' });

    otherNodes.forEach(el => io.observe(el));

    // Run immediately and on a few ticks (layout/fonts/images settling)
    revealIfVisible();
    requestAnimationFrame(revealIfVisible);
    setTimeout(revealIfVisible, 80);
    setTimeout(revealIfVisible, 280);
    setTimeout(revealIfVisible, 800);

    // Hard safety: never leave the page with invisible holes
    setTimeout(() => {
      otherNodes.forEach(el => {
        if (!el.classList.contains('is-in')) {
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight + 260) reveal(el);
        }
      });
    }, 900);
    setTimeout(revealAll, 1800);
    on(window, 'load', () => { revealIfVisible(); setTimeout(revealAll, 700); });
  }

  /* ==================== COUNTERS ==================== */
  function initCounters() {
    const counters = qa('[data-count]');
    if (!counters.length) return;
    const run = (el) => {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      const target = Number(el.getAttribute('data-count') || '0');
      const suffix = el.getAttribute('data-suffix') || '';
      const duration = 1400;
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min((now - t0) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      };
      requestAnimationFrame(step);
    };

    if (reduce || !('IntersectionObserver' in window)) { counters.forEach(run); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => { if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); } });
    }, { threshold: 0.4 });
    counters.forEach(c => io.observe(c));
  }

  /* ==================== MAGNETIC BUTTONS ==================== */
  function initMagnetic() {
    if (reduce || window.matchMedia('(pointer: coarse)').matches) return;
    qa('.fx-magnetic').forEach(btn => {
      on(btn, 'mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18;
        const y = (e.clientY - r.top - r.height / 2) * 0.18;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      on(btn, 'mouseleave', () => { btn.style.transform = ''; });
      on(btn, 'blur', () => { btn.style.transform = ''; });
    });
  }

  /* ==================== TILT / 3D HOVER ==================== */
  function initTilt() {
    if (reduce || window.matchMedia('(pointer: coarse)').matches) return;
    const cards = qa('.service-card, .price-card, .gallery-item, .testimonial, .contact-card, .contact-form-wrap, .glass-note, .why-card');
    cards.forEach(card => {
      card.classList.add('fx-tilt');
      let raf = null;
      const onMove = (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = null;
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          const rx = (0.5 - py) * 6;
          const ry = (px - 0.5) * 6;
          card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
          card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
          card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        });
      };
      const reset = () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
      };
      on(card, 'pointermove', onMove);
      on(card, 'pointerleave', reset);
    });
  }

  /* ==================== WHATSAPP FORM ==================== */
  function initWhatsAppForm() {
    const WA = '5562992448234';

    function bindForm(form, buildMsg) {
      if (!form) return;
      on(form, 'submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const msg = buildMsg(fd);
        const status = form.querySelector('.form-status, #formStatus');
        if (status) {
          status.textContent = 'Abrindo o WhatsApp com sua mensagem…';
          status.classList.remove('is-error');
          status.classList.add('is-success');
        }
        window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      });
    }

    const buildLeadMsg = (fd) => {
      const nome = (fd.get('nome') || '').toString().trim();
      const tel = (fd.get('telefone') || '').toString().trim();
      const serv = (fd.get('servico') || '').toString().trim();
      const msg = (fd.get('mensagem') || '').toString().trim();
      return `Olá, Sarah Novaes Beauty! ✨\n\nMeu nome: ${nome || '—'}${tel ? `\nTelefone: ${tel}` : ''}\nServiço de interesse: ${serv || '—'}\n\n${msg ? `Mensagem: ${msg}\n\n` : ''}Gostaria de agendar um horário.`;
    };

    // Index quick form (current + legacy ids)
    bindForm(q('#leadForm'), buildLeadMsg);
    bindForm(q('#waForm'), buildLeadMsg);

    // Legacy quickForm id
    bindForm(q('#quickForm'), (fd) => {
      const nome = (fd.get('nome') || '').toString().trim();
      const serv = (fd.get('servico') || '').toString().trim();
      const pref = (fd.get('preferencia') || '').toString().trim();
      return `Olá, Sarah Novaes Beauty! ✨\n\nMeu nome: ${nome}\nServiço de interesse: ${serv}\nPreferência de dia/horário: ${pref || 'A combinar'}\n\nGostaria de agendar um horário.`;
    });

    // Generic contact forms (subpages)
    bindForm(q('#contactForm'), (fd) => {
      const nome = (fd.get('nome') || '').toString().trim();
      const tel = (fd.get('telefone') || '').toString().trim();
      const serv = (fd.get('servico') || '').toString().trim();
      const msg = (fd.get('mensagem') || '').toString().trim();
      return `Olá, Sarah Novaes Beauty! ✨\n\nMeu nome: ${nome || '—'}${tel ? `\nTelefone: ${tel}` : ''}${serv ? `\nServiço: ${serv}` : ''}\n\n${msg || 'Gostaria de agendar um horário.'}`;
    });
  }

  /* ==================== BACK TO TOP ==================== */
  function initBackToTop() {
    const btn = q('#backToTop') || q('#back-to-top') || q('.back-to-top');
    if (!btn) return;
    const toggle = () => {
      const show = window.scrollY > 500;
      btn.classList.toggle('show', show);
      btn.classList.toggle('is-visible', show);
    };
    on(window, 'scroll', toggle, { passive: true });
    toggle();
    on(btn, 'click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  }

  /* ==================== SMOOTH ANCHORS (offset for sticky header) ==================== */
  function initSmoothAnchors() {
    const header = q('.site-header, .header');
    const getOffset = () => (header ? header.getBoundingClientRect().height : 80) + 16;
    qa('a[href^="#"]').forEach(a => {
      on(a, 'click', (e) => {
        const id = a.getAttribute('href');
        if (!id || id === '#') return;
        const target = q(id);
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - getOffset();
        window.scrollTo({ top: Math.max(top, 0), behavior: reduce ? 'auto' : 'smooth' });
        history.pushState(null, '', id);
      });
    });
  }

  /* ==================== ACTIVE NAV LINK ==================== */
  function initActiveNav() {
    const links = qa('.nav-links a[href^="#"], .nav a[href^="#"], .main-nav a[href^="#"], .mobile-menu a[href^="#"], .mobile-link[href^="#"]');
    const sections = qa('section[id]');
    if (!links.length || !sections.length) return;
    const setActive = () => {
      let current = '';
      const offset = (q('.site-header, .header')?.offsetHeight || 80) + 140;
      sections.forEach(s => {
        const top = s.offsetTop - offset;
        const bottom = top + s.offsetHeight;
        if (window.scrollY >= top && window.scrollY < bottom) current = s.id;
      });
      links.forEach(a => {
        const href = a.getAttribute('href') || '';
        const match = !!current && href === `#${current}`;
        a.classList.toggle('active', match);
        a.classList.toggle('is-active', match);
        if (match) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    };
    on(window, 'scroll', setActive, { passive: true });
    setActive();
  }

  /* ==================== FAQ (for subpages) ==================== */
  function initFaq() {
    const items = qa('.faq-item');
    if (!items.length) return;
    items.forEach((item) => {
      const btn = q('.faq-q', item) || q('.faq-question', item);
      const ans = q('.faq-a', item) || q('.faq-answer', item);
      if (!btn || !ans) return;
      btn.setAttribute('aria-expanded', 'false');
      ans.style.maxHeight = '0px';
      ans.style.overflow = 'hidden';
      ans.style.paddingTop = '0px';
      ans.style.paddingBottom = '0px';
      ans.style.borderTopWidth = '0px';
      ans.style.opacity = '0';
      on(btn, 'click', () => {
        const isOpen = item.classList.contains('is-open');
        items.forEach(other => {
          const b = q('.faq-q', other) || q('.faq-question', other);
          const a = q('.faq-a', other) || q('.faq-answer', other);
          other.classList.remove('is-open');
          if (b) b.setAttribute('aria-expanded', 'false');
          if (a) {
            a.style.maxHeight = '0px';
            a.style.opacity = '0';
            a.style.paddingTop = '0px';
            a.style.paddingBottom = '0px';
            a.style.borderTopWidth = '0px';
          }
        });
        if (!isOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
          ans.style.paddingTop = '';
          ans.style.paddingBottom = '';
          ans.style.borderTopWidth = '';
          ans.style.opacity = '1';
          ans.style.maxHeight = ans.scrollHeight + 24 + 'px';
        }
      });
    });
  }

  /* ==================== SCROLL PROGRESS ==================== */
  function initScrollProgress() {
    const bar = q('.scroll-progress');
    if (!bar) return;
    const update = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const p = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = p + '%';
    };
    on(window, 'scroll', update, { passive: true });
    update();
  }

  /* ==================== MOBILE STICKY CTA SHOW/HIDE ==================== */
  function initMobileCta() {
    const cta = q('.mobile-sticky-bar') || q('.sticky-cta') || q('.mobile-cta') || q('#mobileCta');
    if (!cta) return;
    const isBar = cta.classList.contains('mobile-sticky-bar');
    const toggle = () => {
      // hide when near top/hero, contact/footer or menu open
      const y = window.scrollY;
      const footer = q('.footer');
      const contact = q('#contato');
      const hero = q('.hero, .page-hero');
      const menuOpen = document.body.classList.contains('menu-open');
      let hideForBottom = false;
      [footer, contact].forEach(el => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        // hide when contact/footer area is actually taking the viewport (more strict)
        if (r.top < window.innerHeight - 80 && r.bottom > 120) hideForBottom = true;
      });
      // On mobile bars, only show after the user scrolls past the hero/top area.
      let pastHero = y > 320;
      if (hero) {
        const hr = hero.getBoundingClientRect();
        pastHero = hr.bottom < (window.innerHeight * 0.55);
      }
      const show = isBar
        ? (pastHero && !hideForBottom && !menuOpen)
        : (y > 260 && !hideForBottom && !menuOpen);
      cta.classList.toggle('is-visible', show);
      cta.style.transform = show ? 'translateY(0)' : 'translateY(120%)';
      cta.style.opacity = show ? '1' : '0';
      cta.style.pointerEvents = show ? 'auto' : 'none';
    };
    on(window, 'scroll', toggle, { passive: true });
    on(window, 'resize', toggle, { passive: true });
    // also react when menu toggles (body class changes)
    const menuBtn = q('#menuBtn') || q('.menu-toggle') || q('.menu-btn');
    if (menuBtn) menuBtn.addEventListener('click', () => setTimeout(toggle, 60));
    toggle();
  }

  /* ==================== INTRO OVERLAY (borboleta) ==================== */
  function initIntroOverlay() {
    if (window.__snIntroControlled) return;
    const overlay = q('#introOverlay');
    if (!overlay) return;
    // O index.html possui um controller inline (fonte da verdade) para evitar "tela branca".
    if (window.__snIntroControlled || overlay.dataset.snIntroControlled === '1') return;
    if (overlay.dataset.introBound === '1' || overlay.__skipBound) return;

    const SEEN_KEY = 'bc_intro_seen_v3';
    let done = false;

    const markSeen = () => {
      document.documentElement.classList.add('intro-seen');
      try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) {}
    };
    const hardHide = () => {
      overlay.classList.remove('is-visible');
      overlay.classList.add('is-done');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('intro-lock');
      overlay.style.display = 'none';
    };
    const hide = () => {
      if (done) return;
      done = true;
      markSeen();
      overlay.classList.remove('is-visible');
      overlay.classList.add('is-done');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('intro-lock');
      setTimeout(() => { if (overlay.classList.contains('is-done')) overlay.style.display = 'none'; }, 700);
    };

    let seen = false;
    try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch (e) {}
    if (seen || overlay.classList.contains('is-done')) { markSeen(); hardHide(); return; }

    // só controla se o overlay já estiver visível (fallback do inline)
    const isVisible = overlay.classList.contains('is-visible');
    if (!isVisible) return;

    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    overlay.dataset.introBound = '1';
    document.body.classList.add('intro-lock');

    const skip = overlay.querySelector('.intro-skip');
    const onSkip = (e) => { e.preventDefault(); e.stopPropagation(); hide(); };
    if (skip) {
      skip.addEventListener('click', onSkip);
      skip.addEventListener('touchend', onSkip, { passive: false });
    }
    overlay.addEventListener('click', (e) => { if (skip && (e.target === skip || skip.contains(e.target))) return; hide(); });
    overlay.addEventListener('touchend', (e) => { if (skip && (e.target === skip || skip.contains(e.target))) return; hide(); }, { passive: true });
    document.addEventListener('keydown', function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { hide(); document.removeEventListener('keydown', onKey); }
    });

    const duration = reduce ? 200 : 3200;
    setTimeout(hide, duration);
    setTimeout(hide, 5000);
  }

  /* ==================== INIT ==================== */
  function init() {
    document.documentElement.classList.add('fx-ready');
    safe(initIntroOverlay);
    // year fallback
    safe(() => { const y = q('#year'); if (y) y.textContent = String(new Date().getFullYear()); });
    safe(initHeader);
    safe(initReveal);
    safe(initCounters);
    safe(initMagnetic);
    safe(initTilt);
    safe(initWhatsAppForm);
    safe(initBackToTop);
    safe(initSmoothAnchors);
    safe(initActiveNav);
    safe(initFaq);
    safe(initScrollProgress);
    safe(initMobileCta);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
