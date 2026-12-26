const updateSidebars = () => {
  for (const sidebar of document.querySelectorAll('.md-sidebar')) {
    const primaryNavigation = sidebar.querySelector('.md-nav--primary.md-nav--lifted');
    const activeTopLevelItem = primaryNavigation?.querySelector(
      ':scope > .md-nav__list > .md-nav__item--active',
    );
    const links = [...sidebar.querySelectorAll('a.md-nav__link[href]')]
      .filter((link) => !link.closest('[hidden]'))
      .map((link) => link.href);
    const sparse = activeTopLevelItem
      ? !activeTopLevelItem.classList.contains('md-nav__item--nested')
      : new Set(links).size <= 1;
    sidebar.classList.toggle('site-sidebar--sparse', sparse);
  }
};

/* What scrolls sideways has to be reachable with the keyboard. The theme only
   does it for code blocks once they have been on screen. */
const updateScrollable = () => {
  for (const region of document.querySelectorAll('.md-typeset__table, .md-typeset pre > code')) {
    if (region.scrollWidth > region.clientWidth) region.tabIndex = 0;
    else region.removeAttribute('tabindex');
  }
};

/* The version selector arrives once the version list has been read. Its release
   is set apart so that phones can drop it, and the button keeps the full label
   as its name. */
const labelVersion = () => {
  const button = document.querySelector('.site-version .md-version__current');
  if (!button || button.querySelector('.site-version__detail')) return false;
  const text = button.firstChild?.textContent.trim() ?? '';
  const [, line = text, release = ''] = /^(\S+)(\s+\(.*\))$/.exec(text) ?? [];
  const detail = document.createElement('span');
  detail.className = 'site-version__detail';
  detail.textContent = release;
  button.setAttribute('aria-label', `${button.getAttribute('aria-label')}: ${text}`);
  button.firstChild.replaceWith(line, detail);
  return true;
};

const watchVersion = () => {
  const slot = document.querySelector('.site-version');
  if (!slot || labelVersion()) return;
  const observer = new MutationObserver(() => {
    if (labelVersion()) observer.disconnect();
  });
  observer.observe(slot, { childList: true, subtree: true });
};

/* On phones a diagram is fitted to the page, so it opens full size on a tap. */
const linkDiagrams = () => {
  const { enlargeHint, enlargeName } = document.querySelector('.md-header')?.dataset ?? {};
  if (!enlargeHint) return;
  for (const diagram of document.querySelectorAll('.site-diagram')) {
    const image = diagram.querySelector('img');
    if (!image || diagram.querySelector('.site-diagram__open')) continue;
    const link = document.createElement('a');
    const hint = document.createElement('span');
    link.className = 'site-diagram__open';
    link.href = image.src;
    link.setAttribute('aria-label', enlargeName);
    hint.textContent = enlargeHint;
    link.append(hint);
    diagram.append(link);
  }
};

/* Ctrl K or Cmd K opens the search; "/" and "s" are bound by the theme. */
document.addEventListener('keydown', (event) => {
  if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
  const toggle = document.querySelector('#__search');
  const input = document.querySelector('.md-search__input');
  if (!toggle || !input) return;
  event.preventDefault();
  toggle.checked = true;
  toggle.dispatchEvent(new Event('change'));
  input.focus();
});

/* The language menu closes on Escape and on a click outside it. */
const closeLanguageMenu = (event) => {
  const menu = document.querySelector('.site-lang[open]');
  if (menu && (event.key === 'Escape' || (event.type === 'click' && !menu.contains(event.target)))) {
    menu.open = false;
  }
};
document.addEventListener('keydown', closeLanguageMenu);
document.addEventListener('click', closeLanguageMenu);

const updatePage = () => {
  updateSidebars();
  watchVersion();
  linkDiagrams();
  updateScrollable();
  document.fonts.ready.then(updateScrollable);
};

window.addEventListener('resize', updateScrollable);

if (typeof document$ !== 'undefined') {
  document$.subscribe(updatePage);
} else {
  document.addEventListener('DOMContentLoaded', updatePage);
}
