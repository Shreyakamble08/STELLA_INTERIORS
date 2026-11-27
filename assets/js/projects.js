/* Portfolio data, gallery rendering, category filtering and the detail dialog.
   SAMPLE CONTENT: replace with real projects. "image" is a key in images.js. */
(function () {
  const PROJECTS = [
    { id: 'modern-residence', name: 'Modern Residence', location: 'Pune', categories: ['residential'], image: 'projectResidence', summary: 'A calm family living room built around a low sofa, warm timber and layered lighting.' },
    { id: 'serene-retreat', name: 'Serene Retreat', location: 'Mumbai', categories: ['residential', 'luxury'], image: 'projectRetreat', summary: 'A bedroom suite in soft neutrals, designed to feel quiet from morning to night.' },
    { id: 'luxury-apartment', name: 'Luxury Apartment', location: 'Dubai', categories: ['luxury'], image: 'projectApartment', summary: 'Statement lighting and a generous dining setting for a home that entertains often.' },
    { id: 'contemporary-home', name: 'Contemporary Home', location: 'Navi Mumbai', categories: ['residential'], image: 'projectHome', summary: 'Light, open seating in white and beige with room for a growing family.' },
    { id: 'studio-workspace', name: 'Studio Workspace', location: 'Mumbai', categories: ['commercial'], image: 'projectWorkspace', summary: 'A reception and work area where timber panelling does the welcoming.' },
    { id: 'corner-cafe', name: 'The Corner Café', location: 'Pune', categories: ['commercial'], image: 'projectCafe', summary: 'Warm lamps, honest wood and a layout that keeps service moving.' },
    { id: 'chandelier-suite', name: 'Chandelier Suite', location: 'Thane', categories: ['luxury', 'residential'], image: 'projectSuite', summary: 'A principal bedroom with a sculptural light and tailored upholstery.' },
    { id: 'evening-lounge', name: 'Evening Lounge', location: 'Bengaluru', categories: ['luxury', 'commercial'], image: 'projectLounge', summary: 'A lounge planned for conversation, with lighting that changes the mood after dusk.' }
  ];

  /* Editorial rhythm on desktop: [columns of 12, rows of ~40px] */
  const LAYOUT = [[7, 13], [5, 13], [4, 11], [4, 11], [4, 11], [5, 12], [7, 12], [12, 12]];

  const gallery = document.getElementById('project-gallery');
  if (!gallery) return;
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const status = document.getElementById('filter-status');
  const dialog = document.getElementById('project-dialog');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const label = (cats) => cats.map((c) => (c === 'luxury' ? 'Luxury Interiors' : c[0].toUpperCase() + c.slice(1))).join(' · ');
  let timer;

  gallery.innerHTML = PROJECTS.map((p) => `
    <li data-id="${p.id}">
      <button type="button" class="project-card" aria-haspopup="dialog">
        <span class="media" data-anim="curtain"><img data-img="${p.image}" alt="${p.name}, ${p.location}: sample interior photograph" loading="lazy"></span>
        <span class="overlay"></span>
        <span class="meta">
          <span>
            <span class="block text-[.68rem] uppercase tracking-[.18em] opacity-80">${label(p.categories)}</span>
            <span class="mt-1 block font-serif text-2xl">${p.name}</span>
            <span class="block text-xs uppercase tracking-widest">${p.location}</span>
          </span>
          <span class="go"><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
        </span>
      </button>
    </li>`).join('');
  window.applyImages(gallery);

  const items = [...gallery.children];

  /* Re-flow spans over the visible cards so every filter looks composed */
  function arrange(visible) {
    visible.forEach((li, i) => {
      let [col, row] = LAYOUT[i % LAYOUT.length];
      if (visible.length < LAYOUT.length) {
        [col, row] = [[7, 13], [5, 13]][i % 2];
        if (Math.floor(i / 2) % 2) col = 12 - col; /* alternate wide side */
        if (i === visible.length - 1 && i % 2 === 0) col = 12;
      }
      li.style.setProperty('--col', col);
      li.style.setProperty('--row', row);
    });
  }

  function applyFilter(filter) {
    clearTimeout(timer);
    const matches = items.filter((li) => filter === 'all' || PROJECTS.find((p) => p.id === li.dataset.id).categories.includes(filter));
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    status.textContent = `Showing ${matches.length} project${matches.length === 1 ? '' : 's'}`;
    items.forEach((li) => li.classList.add('is-leaving'));

    timer = setTimeout(() => {
      items.forEach((li) => {
        li.hidden = !matches.includes(li);
        li.classList.remove('is-leaving');
        li.classList.add('is-entering');
        li.querySelector('.media').classList.add('in');
      });
      arrange(matches);
      void gallery.offsetWidth;
      matches.forEach((li, i) => {
        li.style.transitionDelay = `${i * 70}ms`;
        li.classList.remove('is-entering');
      });
      timer = setTimeout(() => items.forEach((li) => { li.style.transitionDelay = ''; }), 1000);
    }, reduced ? 0 : 320);
  }

  function openProject(id) {
    const p = PROJECTS.find((x) => x.id === id);
    if (!p) return;
    const img = dialog.querySelector('img');
    img.src = window.STELLA_IMAGES[p.image];
    img.alt = `${p.name}, ${p.location}`;
    dialog.querySelector('[data-p-name]').textContent = p.name;
    dialog.querySelector('[data-p-meta]').textContent = `${p.location} · ${label(p.categories)}`;
    dialog.querySelector('[data-p-summary]').textContent = p.summary;
    dialog.querySelector('[data-p-link]').href = `contact.html?type=${p.categories[0]}#inquiry`;
    dialog.showModal();
  }

  arrange(items);
  status.textContent = `Showing ${items.length} projects`;
  buttons.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
  gallery.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (li) openProject(li.dataset.id);
  });
  document.querySelectorAll('[data-open-project]').forEach((b) => b.addEventListener('click', () => openProject(b.dataset.openProject)));

  /* Deep link from the home page: projects.html?view=serene-retreat */
  const view = new URLSearchParams(location.search).get('view');
  if (view) openProject(view);
})();
