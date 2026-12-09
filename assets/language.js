(() => {
  const menu = document.querySelector('.language-nav');
  const links = [...menu.querySelectorAll('[hreflang]')];
  const languages = links.map(link => link.hreflang);
  const storageKey = 'sooyeon-homepage-language';
  const translations = [];

  // Translate only marked text and attributes so links, bylines and badges stay intact.
  for (const field of ['textContent', 'alt', 'aria-label', 'content']) {
    const attribute = field === 'textContent' ? 'data-ko' : 'data-ko-' + field;
    for (const element of document.querySelectorAll('[' + attribute + ']')) {
      const en = field === 'textContent' ? element.textContent : element.getAttribute(field);
      translations.push({element, field, en, ko: element.getAttribute(attribute)});
    }
  }

  function currentLanguage() {
    const requested = new URL(location.href).searchParams.get('lang');
    if (languages.includes(requested)) return requested;
    try {
      const saved = localStorage.getItem(storageKey);
      if (languages.includes(saved)) return saved;
    } catch {
      // The language links still work when browser storage is unavailable.
    }
    return 'en';
  }

  function render() {
    const language = currentLanguage();
    document.documentElement.lang = language;
    for (const entry of translations) {
      if (entry.field === 'textContent') entry.element.textContent = entry[language];
      else entry.element.setAttribute(entry.field, entry[language]);
    }
    for (const link of links) {
      const url = new URL(location.href);
      url.searchParams.set('lang', link.hreflang);
      link.href = url.href;
      if (language === link.hreflang) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }

  // Use real URLs for bookmarking, sharing, browser history and opening a new tab.
  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const url = new URL(location.href);
      if (!url.searchParams.has('lang')) {
        url.searchParams.set('lang', currentLanguage());
        history.replaceState(null, '', url);
      }
      url.searchParams.set('lang', link.hreflang);
      if (url.href !== location.href) history.pushState(null, '', url);
      try { localStorage.setItem(storageKey, link.hreflang); } catch {}
      render();
    });
  }
  window.addEventListener('popstate', render);
  window.addEventListener('hashchange', render);
  render();
  menu.hidden = false;
})();
