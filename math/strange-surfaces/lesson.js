/* The opening, the part menus and the comparison; each part runs its own lesson.js. */
Lab.ready(() => {
  const own = '.sx-hero, .sx-partbar, .sx-compare';
  const fixed = [...document.querySelectorAll(own)].flatMap(root => [...root.querySelectorAll('[data-zh]')]).map(el => ({ en: el.dataset.en || el.textContent, zh: el.dataset.zh }));
  Lab.registerPool(fixed);
  const label = () => document.querySelectorAll('.sx-toc, .ol-part [role=group], .by-part [role=group]').forEach(nav => nav.setAttribute('aria-label', Lab.lang === 'zh' ? nav.dataset.labelZh : nav.dataset.labelEn));
  label(); Lab.onLang(label);
  // The page is long and grows while its models load: keep a linked section in place until the reader moves.
  const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (target){
    let free = false;
    for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(type, () => { free = true; }, { once: true, passive: true });
    const hold = new ResizeObserver(() => { if (!free) target.scrollIntoView({ block: 'start', behavior: 'instant' }); });
    hold.observe(document.body); setTimeout(() => hold.disconnect(), 6000);
  }
});
