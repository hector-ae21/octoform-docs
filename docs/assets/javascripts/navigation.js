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
  updateScrollable();
  document.fonts.ready.then(updateScrollable);
};

window.addEventListener('resize', updateScrollable);

if (typeof document$ !== 'undefined') {
  document$.subscribe(updatePage);
} else {
  document.addEventListener('DOMContentLoaded', updatePage);
}
