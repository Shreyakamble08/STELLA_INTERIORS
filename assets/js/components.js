/* Loads the shared header and footer, then wires up their behaviour.
   Fires "components:loaded" on document when both have been handled. */
(function () {
  const PARTS = [
    { target: 'header-container', url: 'components/header.html' },
    { target: 'footer-container', url: 'components/footer.html' }
  ];

  async function loadPart({ target, url }) {
    const mount = document.getElementById(target);
    if (!mount) return;
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      mount.innerHTML = await response.text();
    } catch (error) {
      console.warn(`Could not load ${url}:`, error.message);
      renderFallback(mount);
    }
  }

  /* Minimal navigation if fetch fails (for example when opened via file://). */
  function renderFallback(mount) {
    const links = ['Home:index', 'About:about', 'Projects:projects', 'Services:services', 'Contact:contact']
      .map((pair) => pair.split(':'))
      .map(([label, file]) => `<a class="underline" href="${file}.html">${label}</a>`)
      .join('');
    mount.innerHTML = `<nav aria-label="Fallback" class="relative z-50 flex flex-wrap justify-center gap-5 bg-beige p-4 text-sm">${links}
      <span class="w-full text-center text-xs text-mocha">Shared header and footer need a local web server (see README).</span></nav>`;
  }

  function markActive() {
    const page = document.body.dataset.page;
    document.querySelectorAll(`[data-nav="${page}"]`).forEach((a) => a.setAttribute('aria-current', 'page'));
  }

  function initHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;
    const toggle = header.querySelector('.menu-toggle');
    const menu = header.querySelector('.mobile-menu');

    const setMenu = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      /* Keep keyboard and screen-reader focus inside the open menu */
      document.querySelectorAll('main, #footer-container').forEach((el) => { el.inert = open; });
    };
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

    /* Solid after scrolling; hides on the way down, returns on the way up */
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 20);
      if (Math.abs(y - last) > 6) {
        header.classList.toggle('is-hidden', y > last && y > 400 && !header.contains(document.activeElement));
        last = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
    onScroll();
  }

  function initFooter() {
    document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
    const dialog = document.getElementById('legal-dialog');
    if (!dialog) return;
    const copy = {
      privacy: ['Privacy Policy', 'Describe what enquiry details the studio collects, why, how long they are kept and how a visitor can ask for them to be deleted.'],
      terms: ['Terms & Conditions', 'Describe the terms for using this website, ownership of images and designs, and how consultations are booked.']
    };
    document.querySelectorAll('[data-legal]').forEach((button) => button.addEventListener('click', () => {
      const [title, body] = copy[button.dataset.legal];
      dialog.querySelector('#legal-title').textContent = title;
      dialog.querySelector('#legal-body').textContent = body;
      dialog.showModal();
    }));
  }

  Promise.all(PARTS.map(loadPart)).then(() => {
    markActive();
    initHeader();
    initFooter();
    document.dispatchEvent(new CustomEvent('components:loaded'));
  });
})();
