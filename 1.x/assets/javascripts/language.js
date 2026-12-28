/*
 * An English page gives way to its translation when the chosen or the preferred
 * language of the reader asks for it. The choice made in the language menu is
 * shared by every site of this origin. Without storage a choice would be lost,
 * so the page stays as it is.
 */
(() => {
  const key = 'site-lang';

  const remember = (event) => {
    const link = event.target.closest?.('.site-lang a[hreflang]');
    if (!link || (event.type === 'auxclick' && event.button !== 1)) return;
    try {
      localStorage.setItem(key, link.hreflang);
    } catch {}
  };
  document.addEventListener('click', remember);
  document.addEventListener('auxclick', remember);

  const own = document.documentElement.lang;
  if (own !== 'en' || !document.querySelector('link[rel="canonical"]')) return;
  const alternates = new Map([...document.querySelectorAll('link[rel~="alternate"][hreflang]')]
    .map((link) => [link.hreflang, link.href]));
  let chosen;
  try {
    chosen = localStorage.getItem(key);
  } catch {
    return;
  }
  const preferred = navigator.languages.map((language) => language.slice(0, 2).toLowerCase());
  const wanted = [chosen, ...preferred].find((language) => alternates.has(language)) ?? own;
  if (wanted !== own) location.replace(`${alternates.get(wanted)}${location.search}${location.hash}`);
})();
