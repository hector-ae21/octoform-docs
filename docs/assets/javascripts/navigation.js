const updateSidebars = () => {
  for (const sidebar of document.querySelectorAll('.md-sidebar--secondary')) {
    const links = [...sidebar.querySelectorAll('a.md-nav__link[href]')]
      .filter((link) => !link.closest('[hidden]'))
      .map((link) => link.href);
    sidebar.classList.toggle('site-sidebar--sparse', new Set(links).size <= 1);
  }
};

/* The chevrons of the navigation tree are labels of a checkbox. They are
   announced as buttons that say whether their branch is open. */
const describeToggle = (label) => {
  const toggle = document.getElementById(label.htmlFor);
  if (toggle) label.setAttribute('aria-expanded', String(toggle.checked));
};

const nameToggles = () => {
  for (const label of document.querySelectorAll('.md-sidebar--primary label.md-nav__link[tabindex]')) {
    const branch = document.querySelector(`[aria-labelledby="${label.id}"]`);
    const title = branch?.querySelector(':scope > .md-nav__title')?.textContent.trim();
    if (!title) continue;
    label.setAttribute('role', 'button');
    label.setAttribute('aria-label', title);
    describeToggle(label);
  }
};

document.addEventListener('change', (event) => {
  if (!event.target.matches?.('.md-nav__toggle')) return;
  for (const label of document.querySelectorAll(`label[role="button"][for="${event.target.id}"]`)) {
    describeToggle(label);
  }
});

/* Enter is bound by the theme; Space completes the button behaviour. */
document.addEventListener('keydown', (event) => {
  if (event.key !== ' ' || !event.target.matches?.('label[role="button"]')) return;
  event.preventDefault();
  event.target.click();
});

/* What scrolls sideways has to be reachable with the keyboard. The theme only
   does it for code blocks once they have been on screen. */
const updateScrollable = () => {
  for (const region of document.querySelectorAll('.md-typeset__table, .md-typeset pre > code')) {
    if (region.scrollWidth > region.clientWidth) region.tabIndex = 0;
    else region.removeAttribute('tabindex');
  }
};

/* The version selector arrives once the version list has been read. Its release
   is set apart so that phones can drop it, the button keeps the full label as its
   name and says whether the list is open, and the list marks the current one. */
const labelVersion = () => {
  const button = document.querySelector('.site-version .md-version__current');
  if (!button) return false;
  if (button.querySelector('.site-version__detail')) return true;
  const text = button.firstChild?.textContent.trim() ?? '';
  button.setAttribute('aria-expanded', 'false');
  for (const link of document.querySelectorAll('.site-version .md-version__link')) {
    if (link.firstChild?.textContent.trim() === text) link.setAttribute('aria-current', 'true');
  }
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

/* The version list opens from its button, which Enter and Space click. */
document.addEventListener('click', (event) => {
  const button = event.target.closest?.('.site-version .md-version__current');
  if (button) button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'));
});

/* The header menus close on Escape, on a click outside them and on following
   one of their links. A click on another menu is a click outside, so only one
   is open at a time. */
const closeMenus = (event) => {
  for (const menu of document.querySelectorAll('.site-lang, .site-menu, .site-version')) {
    const trigger = menu.querySelector('summary, .md-version__current');
    const open = menu.open || trigger?.getAttribute('aria-expanded') === 'true';
    if (!open) continue;
    if (event.type === 'keydown') {
      if (event.key !== 'Escape') continue;
      trigger.focus();
    } else if (menu.contains(event.target) && !event.target.closest('a')) {
      continue;
    }
    if (menu.matches('details')) menu.open = false;
    else trigger.setAttribute('aria-expanded', 'false');
  }
};
document.addEventListener('keydown', closeMenus);
document.addEventListener('click', closeMenus);

const updatePage = () => {
  updateSidebars();
  nameToggles();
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
