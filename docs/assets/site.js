(() => {
  const root = document.documentElement;
  root.classList.add('has-js');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const themeButton = document.querySelector('[data-theme-toggle]');
  const updateThemeButton = () => {
    if (!themeButton) return;
    const isLight = root.dataset.theme === 'light';
    themeButton.querySelector('[data-theme-label]').textContent = isLight ? 'Dark' : 'Light';
    themeButton.setAttribute('aria-pressed', String(isLight));
    themeButton.setAttribute('aria-label', isLight ? 'Use dark theme' : 'Use light theme');
  };
  updateThemeButton();
  themeButton?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('cordinary-theme', root.dataset.theme); } catch {}
    updateThemeButton();
    document.dispatchEvent(new CustomEvent('cordinary:theme'));
  });

  const motionButtons = document.querySelectorAll('[data-motion-toggle]');
  let motionPaused = root.dataset.motion === 'paused';
  const updateMotion = () => {
    const paused = motionPaused || reducedMotion.matches;
    root.dataset.motion = paused ? 'paused' : 'active';
    for (const motionButton of motionButtons) {
      motionButton.setAttribute('aria-pressed', String(paused));
      motionButton.querySelector('[data-motion-label]').textContent = reducedMotion.matches
        ? 'Reduced motion' : paused ? 'Play motion' : 'Pause motion';
      motionButton.disabled = reducedMotion.matches;
    }
    document.body.classList.toggle('motion-paused', paused);
    document.dispatchEvent(new CustomEvent('cordinary:motion', { detail: { paused } }));
  };
  updateMotion();
  motionButtons.forEach(button => button.addEventListener('click', () => {
    motionPaused = !motionPaused;
    try { localStorage.setItem('cordinary-motion', motionPaused ? 'paused' : 'active'); } catch {}
    updateMotion();
  }));
  reducedMotion.addEventListener('change', updateMotion);

  const menu = document.querySelector('.site-menu');
  menu?.addEventListener('toggle', () => {
    menu.querySelector('summary').setAttribute('aria-label', menu.open ? 'Close navigation' : 'Open navigation');
  });
  menu?.addEventListener('click', (event) => {
    if (event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu?.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  if ('IntersectionObserver' in window) {
    const reveals = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.25 });
    document.querySelectorAll('[data-reveal]').forEach((node) => reveals.observe(node));
  }

  if (document.body.classList.contains('doc')) {
    let scheduled = false;
    const updateProgress = () => {
      const distance = root.scrollHeight - innerHeight;
      root.style.setProperty('--reading-progress', distance > 0 ? String(Math.min(1, Math.max(0, scrollY / distance))) : '1');
      scheduled = false;
    };
    const scheduleProgress = () => {
      if (!scheduled) { scheduled = true; requestAnimationFrame(updateProgress); }
    };
    addEventListener('scroll', scheduleProgress, { passive: true });
    addEventListener('resize', scheduleProgress, { passive: true });
    updateProgress();
  }

  const form = document.querySelector('[data-search]');
  if (!form) return;
  const input = form.querySelector('input');
  const searchToggle = document.querySelector('[data-search-toggle]');
  const compact = matchMedia('(max-width: 600px)');
  function expandSearch() {
    menu.open = false;
    if (compact.matches) {
      form.classList.add('is-open');
      searchToggle.setAttribute('aria-expanded', 'true');
    }
    input.focus();
    input.select();
  }
  const panel = form.querySelector('[data-search-panel]');
  const status = form.querySelector('[data-search-status]');
  const results = form.querySelector('[data-search-results]');
  input.setAttribute('aria-keyshortcuts', '/');
  input.setAttribute('aria-controls', 'search-panel');
  input.setAttribute('aria-expanded', 'false');
  panel.id = 'search-panel';
  let entriesPromise;
  let revision = 0;
  const getEntries = () => {
    entriesPromise ??= fetch('/search-index.json', { credentials: 'same-origin' })
      .then((response) => {
        if (!response.ok) throw new Error('search-index');
        return response.json();
      }).catch((error) => { entriesPromise = undefined; throw error; });
    return entriesPromise;
  };
  const open = () => {
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  };
  const close = () => {
    revision++;
    panel.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    results.replaceChildren();
    form.classList.remove('is-open');
    searchToggle.setAttribute('aria-expanded', 'false');
  };
  searchToggle.addEventListener('click', () => {
    if (form.classList.contains('is-open')) close();
    else expandSearch();
  });
  compact.addEventListener('change', close);
  const render = async () => {
    const current = ++revision;
    const query = input.value.trim().toLocaleLowerCase('en');
    results.replaceChildren();
    if (!query) {
      status.textContent = 'Type a title, heading, or protocol term.';
      open();
      return false;
    }
    status.textContent = 'Searching the documentation…';
    open();
    try {
      const entries = await getEntries();
      if (current !== revision) return false;
      const matches = entries.filter((entry) => entry.search.includes(query)).slice(0, 8);
      const fragment = document.createDocumentFragment();
      for (const entry of matches) {
        const link = document.createElement('a');
        link.href = entry.url;
        const title = document.createElement('strong');
        title.textContent = entry.title;
        const summary = document.createElement('span');
        summary.textContent = entry.summary;
        link.append(title, summary);
        const item = document.createElement('li');
        item.append(link);
        fragment.append(item);
      }
      results.replaceChildren(fragment);
      status.textContent = matches.length ? `${matches.length} result${matches.length === 1 ? '' : 's'}.`
        : 'No matching documentation. Browse all chapters in Documentation.';
      return matches.length > 0;
    } catch {
      if (current !== revision) return false;
      status.textContent = 'Search is unavailable. Browse all chapters in Documentation, or type again to retry.';
      results.replaceChildren();
      return false;
    }
  };
  input.addEventListener('input', render);
  input.addEventListener('focus', render);
  form.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      close();
      if (compact.matches) searchToggle.focus();
      else document.activeElement.blur();
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const links = [...results.querySelectorAll('a')];
    if (!links.length) return;
    event.preventDefault();
    const index = links.indexOf(document.activeElement);
    if (event.key === 'ArrowUp' && index === 0) input.focus();
    else if (index < 0) links[event.key === 'ArrowDown' ? 0 : links.length - 1].focus();
    else links[(index + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const hasResults = await render();
    if (hasResults && !panel.hidden) results.querySelector('a')?.click();
  });
  document.addEventListener('keydown', (event) => {
    const target = event.target;
    const isEditing = target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName));
    if (event.defaultPrevented || event.key !== '/' || event.altKey || event.ctrlKey || event.metaKey || isEditing) return;
    event.preventDefault(); expandSearch();
  });
  document.addEventListener('click', (event) => {
    if (!form.contains(event.target) && !searchToggle.contains(event.target)) close();
  });
  form.addEventListener('focusout', (event) => {
    if (event.relatedTarget !== searchToggle && !form.contains(event.relatedTarget)) close();
  });
})();
