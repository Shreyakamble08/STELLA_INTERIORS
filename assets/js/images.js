/*
 * IMAGE REGISTRY - the only file you need to edit to swap photography.
 * HTML uses <img data-img="key">. Replace a value with a local path, e.g.
 *   heroLiving: 'assets/images/hero/living-room.jpg'
 * Current values are free-to-use Pexels photos (sample imagery, not Stella projects).
 */
(function () {
  const px = (id, w = 1400, ext = 'jpeg') =>
    `https://images.pexels.com/photos/${id}/pexels-photo-${id}.${ext}?auto=compress&cs=tinysrgb&w=${w}`;

  window.STELLA_IMAGES = {
    /* Hero (assets/images/hero/) */
    heroLiving: px(39134595, 1920),
    heroDetail: px(39134573, 1920),
    heroPendant: px(39134609, 1920),

    /* About (assets/images/about/) */
    aboutDining: px(3356416, 1000),
    aboutStudio: px(39134615, 1200),
    aboutCorner: px(28319160, 900),
    aboutShelf: px(39134571, 900),
    whyDetail: px(39134611, 900),
    clientRoom: px(39134570, 1200),

    /* Services (assets/images/services/) */
    serviceResidential: px(39134614, 1200),
    serviceCommercial: px(34823913, 1200),
    servicePlanning: px(39134603, 1200),
    serviceTurnkey: px(3316918, 1200),
    serviceStyling: px(39134594, 1200),

    /* Projects (assets/images/projects/) */
    projectResidence: px(39134568, 1200),
    projectRetreat: px(3773577, 1200),
    projectApartment: px(26624678, 1200),
    projectHome: px(6207817, 1200),
    projectWorkspace: px(31771715, 1200),
    projectCafe: px(3887985, 1200),
    projectSuite: px(7546283, 1200),
    projectLounge: px(39134596, 1200),
    projectDining: px(6436755, 1200)
  };

  /* Applies registry URLs to every [data-img] inside root. */
  window.applyImages = function (root = document) {
    root.querySelectorAll('img[data-img]').forEach((img) => {
      const src = window.STELLA_IMAGES[img.dataset.img];
      if (!src || img.getAttribute('src')) return;
      /* If a photo fails to load, the warm gradient behind it stays visible. */
      img.addEventListener('error', () => img.classList.add('img-failed'), { once: true });
      img.src = src;
    });
  };
  window.applyImages();
})();
