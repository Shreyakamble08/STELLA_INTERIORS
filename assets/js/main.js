/* Shared page interactions: hero slider, testimonials, studio tour. */
(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const pad = (n) => String(n).padStart(2, '0');

  /* Generic rotating set with previous/next controls */
  function createSlider(slides, onChange) {
    let index = 0;
    const show = (next) => {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === index);
        slide.setAttribute('aria-hidden', String(i !== index));
      });
      if (onChange) onChange(index);
    };
    show(0);
    return { next: () => show(index + 1), prev: () => show(index - 1), reset: () => show(0) };
  }

  function initHero() {
    const hero = $('[data-hero]');
    if (!hero) return;
    const bar = $('.progress-track i', hero);
    const pause = $('[data-hero-pause]', hero);
    let paused = reduced;

    const restartBar = () => {
      bar.classList.remove('run');
      void bar.offsetWidth; /* restart the CSS animation */
      if (!paused) bar.classList.add('run');
    };
    const slider = createSlider($$('.hero-slide', hero), (i) => {
      $('[data-hero-current]', hero).textContent = pad(i + 1);
      restartBar();
    });
    const paint = () => {
      pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
      pause.innerHTML = `<i class="fa-solid fa-${paused ? 'play' : 'pause'}" aria-hidden="true"></i>`;
    };
    bar.addEventListener('animationend', slider.next);
    pause.addEventListener('click', () => { paused = !paused; paint(); restartBar(); });
    $('[data-hero-next]', hero).addEventListener('click', slider.next);
    paint();
  }

  function initTestimonials() {
    const box = $('[data-testimonials]');
    if (!box) return;
    const slider = createSlider($$('.quote', box), (i) => { $('[data-quote-current]', box).textContent = pad(i + 1); });
    $('[data-quote-next]', box).addEventListener('click', slider.next);
    $('[data-quote-prev]', box).addEventListener('click', slider.prev);
  }

  /* "Studio tour": a photo walkthrough until a real video is available */
  function initTour() {
    const dialog = $('#tour-dialog');
    if (!dialog) return;
    const slides = $$('.tour-slide', dialog);
    const slider = createSlider(slides, (i) => {
      slides.forEach((s, n) => { s.hidden = n !== i; });
      $('[data-tour-count]', dialog).textContent = `${i + 1} / ${slides.length}`;
    });
    $$('[data-tour-open]').forEach((b) => b.addEventListener('click', () => { slider.reset(); dialog.showModal(); }));
    $('[data-tour-next]', dialog).addEventListener('click', slider.next);
    $('[data-tour-prev]', dialog).addEventListener('click', slider.prev);
  }

  /* Clicking the backdrop closes any open dialog */
  document.addEventListener('click', (e) => { if (e.target.matches('dialog.modal')) e.target.close(); });

  initHero();
  initTestimonials();
  initTour();
})();
