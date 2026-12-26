(() => {
  "use strict";
  // Complemento leve: a lógica principal (reveal, menu, FAQ, ripple, parallax etc.)
  // fica em js/efeitos.js. Aqui cuidamos do sticky mobile e do scroll suave dos CTAs de agendar.
  const q = (s) => document.querySelector(s);

  function initMobileSticky() {
    const bar = q("#mobileSticky");
    if (!bar) return;
    const toggle = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const nearBottom = y > max - 220;
      const menuOpen = document.body.classList.contains("menu-open");
      const show = y > 260 && !nearBottom && !menuOpen;
      bar.classList.toggle("is-visible", show);
      bar.setAttribute("aria-hidden", show ? "false" : "true");
    };

    // Complemento: ao ir para #agendar (scroll já tratado pelo efeitos.js), foca o select.
    document.querySelectorAll('a[href="#agendar"]').forEach((a) => {
      if (a.dataset.agendarFocusBound === '1') return;
      a.dataset.agendarFocusBound = '1';
      a.addEventListener('click', () => {
        setTimeout(() => {
          const sel = document.getElementById('svcSelect');
          if (sel) { try { sel.focus({ preventScroll: true }); } catch(err) { sel.focus(); } }
        }, 380);
      });
    });
    window.addEventListener("scroll", toggle, { passive: true });
    window.addEventListener("resize", toggle, { passive: true });
    const menuBtn = q("#menuBtn");
    if (menuBtn) menuBtn.addEventListener("click", () => setTimeout(toggle, 80));

    toggle();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initMobileSticky);
  else initMobileSticky();
})();
