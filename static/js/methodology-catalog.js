(() => {
  const catalog = document.querySelector('.method-catalog');
  if (!catalog) return;

  const search = catalog.querySelector('.method-search');
  const input = search.querySelector('input');
  const nav = catalog.querySelector('.method-phases');
  const empty = catalog.querySelector('.method-empty');
  const phases = [...catalog.querySelectorAll('.method-group')].map(section => ({
    section,
    link: nav.querySelector(`a[href="#${section.id}"]`),
    count: section.querySelector('[data-phase-count]'),
    rows: [...section.querySelectorAll('.method-row')].map(link => ({
      link,
      text: `${link.textContent} ${link.dataset.search}`.toLowerCase(),
    })),
  }));
  let selectedJump;
  const updateActive = () => {
    const visible = phases.filter(({ section }) => !section.hidden);
    const threshold = nav.getBoundingClientRect().bottom + 24;
    if (selectedJump && (selectedJump.phase.section.hidden || Math.abs(window.scrollY - selectedJump.top) > 1)) {
      selectedJump = undefined;
    }
    const active = selectedJump?.phase ?? visible.findLast(({ section }) => section.getBoundingClientRect().top <= threshold) ?? visible[0];
    for (const phase of phases) {
      if (phase === active) phase.link.setAttribute('aria-current', 'location');
      else phase.link.removeAttribute('aria-current');
    }
  };
  const filter = () => {
    selectedJump = undefined;
    const words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    for (const { section, link, count, rows } of phases) {
      let matches = 0;
      for (const row of rows) {
        row.link.hidden = !words.every(word => row.text.includes(word));
        if (!row.link.hidden) matches++;
      }
      section.hidden = link.hidden = matches === 0;
      count.textContent = `${matches} ${matches === 1 ? 'module' : 'modules'}`;
    }
    empty.hidden = phases.some(({ section }) => !section.hidden);
    nav.hidden = !empty.hidden;
    updateActive();
  };
  for (const phase of phases) {
    const { link, section } = phase;
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      section.scrollIntoView({ block: 'start', behavior: 'instant' });
      section.querySelector('h2').focus({ preventScroll: true });
      selectedJump = { phase, top: window.scrollY };
      updateActive();
    });
  }
  const syncHash = () => {
    const phase = phases.find(({ link, section }) => link.hash === location.hash && !section.hidden);
    selectedJump = phase ? { phase, top: window.scrollY } : undefined;
    updateActive();
  };
  window.addEventListener('hashchange', syncHash);
  input.addEventListener('input', filter);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '/' && !event.target.closest('input, textarea, select, [contenteditable]')) {
      event.preventDefault();
      input.focus();
    }
    if (event.key === 'Escape' && (document.activeElement === input || input.value)) {
      event.preventDefault();
      input.value = '';
      filter();
    }
  });
  window.addEventListener('scroll', updateActive, { passive: true });
  window.addEventListener('resize', updateActive);
  search.hidden = false;
  filter();
  if (location.hash) window.addEventListener('load', syncHash, { once: true });
})();
