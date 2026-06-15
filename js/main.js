/* =========================================================
   こもれび整骨院 KOMOREBI — interactions (vanilla JS)
   ========================================================= */
(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);

  /* ---- header + floating reserve ---- */
  const head = document.getElementById('head');
  const reserve = document.getElementById('reserve');
  const hero = document.getElementById('hero');
  const onScroll = () => {
    const y = window.scrollY;
    head.classList.toggle('is-scrolled', y > 40);
    const heroBottom = hero ? hero.offsetHeight - 240 : 600;
    reserve.classList.toggle('is-shown', y > heroBottom);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- mobile menu ---- */
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  const toggle = (open) => {
    burger.classList.toggle('is-active', open);
    menu.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => toggle(!menu.classList.contains('is-open')));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggle(false)));

  /* ---- scroll reveal ---- */
  const reveals = document.querySelectorAll('[data-reveal]');
  if (reduceMotion) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => el.classList.add('is-in'), delay);
        io.unobserve(el);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -7% 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---- ring (ranking) animation ---- */
  const ring = document.querySelector('.ring');
  if (ring) {
    const rio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); rio.unobserve(e.target); } });
    }, { threshold: 0.5 });
    rio.observe(ring);
  }

  /* ---- count-up ---- */
  const counters = document.querySelectorAll('[data-count]');
  const fmt = (n, d) => (d ? n.toFixed(d) : Math.round(n).toLocaleString('en-US'));
  const run = (el) => {
    const base = parseFloat(el.dataset.count);
    const decStr = el.dataset.decimal;
    const target = decStr ? parseFloat(`${base}.${decStr}`) : base;
    const dp = decStr ? decStr.length : 0;
    if (reduceMotion) { el.textContent = fmt(target, dp); return; }
    const dur = 1700, start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased, dp);
      if (p < 1) requestAnimationFrame(tick); else el.textContent = fmt(target, dp);
    };
    requestAnimationFrame(tick);
  };
  if (counters.length) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { run(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  }

  /* ---- gentle parallax for scattered photos / dapples (desktop) ---- */
  const pEls = document.querySelectorAll('[data-parallax]');
  const isDesktop = window.matchMedia('(min-width: 701px)').matches;
  if (pEls.length && isDesktop && !reduceMotion) {
    let ticking = false;
    const update = () => {
      const vh = window.innerHeight;
      pEls.forEach((el) => {
        const sp = parseFloat(el.dataset.parallax);
        const r = el.getBoundingClientRect();
        const offset = ((r.top + r.height / 2) - vh / 2) * sp;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    update();
  }
})();
