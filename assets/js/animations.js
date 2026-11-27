/* Scroll reveals, stagger, parallax and counters. No libraries.
   Styles for each data-anim type are in style.css. */
(function () {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* data-stagger="120" on a parent delays each animated child in turn */
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    const step = Number(group.dataset.stagger) || 100;
    group.querySelectorAll('[data-anim]').forEach((el, i) => el.style.setProperty('--delay', `${i * step}ms`));
  });
  document.querySelectorAll('[data-delay]').forEach((el) => el.style.setProperty('--delay', `${el.dataset.delay}ms`));
  document.querySelectorAll('[data-anim="lines"]').forEach((el) => {
    el.querySelectorAll('.line').forEach((line, i) => line.style.setProperty('--i', i));
  });

  const observer = 'IntersectionObserver' in window && !reduced
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          /* Clear the stagger delay afterwards so hover effects respond at once */
          setTimeout(() => entry.target.style.setProperty('--delay', '0ms'), 2800);
          if (entry.target.dataset.count) countUp(entry.target);
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    : null;

  function observe(scope) {
    scope.querySelectorAll('[data-anim], [data-count]').forEach((el) => {
      if (observer) observer.observe(el);
      else el.classList.add('in');
    });
  }

  /* Counts a statistic up from zero once it is visible */
  function countUp(el) {
    const end = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / 1600, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3))) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* Parallax: data-parallax="0.08" moves an element relative to the viewport centre.
     Uses the CSS "translate" property so it never fights hover transforms. */
  function initParallax() {
    const items = [...document.querySelectorAll('[data-parallax]')];
    if (!items.length || reduced) return;
    const small = window.matchMedia('(max-width: 767px)');
    let queued = false;
    const update = () => {
      queued = false;
      items.forEach((el) => {
        const box = el.parentElement.getBoundingClientRect();
        if (box.bottom < -100 || box.top > innerHeight + 100) return;
        const speed = Number(el.dataset.parallax) * (small.matches ? 0.4 : 1);
        const offset = (box.top + box.height / 2 - innerHeight / 2) * -speed;
        el.style.translate = `0 ${Math.max(-60, Math.min(60, offset)).toFixed(1)}px`;
      });
    };
    const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', request);
    update();
  }

  /* Two frames so the hidden state is painted before page-load reveals begin */
  requestAnimationFrame(() => requestAnimationFrame(() => observe(document.querySelector('main') || document)));
  document.addEventListener('components:loaded', () => {
    const footer = document.getElementById('footer-container');
    if (footer) observe(footer);
  });
  initParallax();
  window.StellaAnimations = { observe };
  root.dataset.animReady = 'true';
})();
