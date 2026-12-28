import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { sitePages } from './site.mjs';

/**
 * Checks in a browser how a built site follows the language of its reader: an
 * English address opens the Spanish page for a Spanish browser, also through the
 * redirect of a version alias; other browsers, Spanish addresses and the error
 * page stay; the error page is the English one, says it also in Spanish, and its
 * links lead from any depth to the home page of each language; a choice made in
 * the language menu wins over the browser; and a browser without storage still
 * works.
 *
 * @param {import('playwright').Browser} browser
 * @param {string} site Built site directory.
 * @param {string} base Address of the English home page served under its version, ending in a slash.
 * @returns {Promise<string[]>}
 */
export async function languageFailures(browser, site, base) {
  const failures = [];
  const spanish = `${base}es/`;
  const path = sitePages(site).find((page) => /^\/getting-started\/./u.test(page)).slice(1);
  const link = `${path}?from=link#next`;
  const inner = `${base}${link}`;
  const spanishInner = `${spanish}${link}`;

  const reader = async (locale, check, { storage = true } = {}) => {
    const context = await browser.newContext({ locale });
    if (!storage) {
      await context.addInitScript(() => Object.defineProperty(window, 'localStorage', {
        get: () => {
          throw new DOMException('Storage is disabled', 'SecurityError');
        },
      }));
    }
    const page = await context.newPage();
    page.on('pageerror', (error) => {
      if (error.stack?.includes('language.js')) failures.push(`language: page error ${error.message}`);
    });
    try {
      await check(page);
    } finally {
      await context.close();
    }
  };
  const expect = (page, address, scenario) => {
    if (page.url() !== address) failures.push(`language: ${scenario} ends at ${page.url()} instead of ${address}`);
  };
  const open = async (page, address, expected, scenario) => {
    await page.goto(address, { waitUntil: 'networkidle' });
    expect(page, expected, scenario);
  };
  const choose = async (page, language) => {
    await page.locator('.site-lang > summary').click();
    await page.locator(`.site-lang a[hreflang="${language}"]`).click();
    await page.waitForLoadState('networkidle');
  };
  const chosen = (page) => page.evaluate(() => localStorage.getItem('site-lang'));

  await reader('es-ES', async (page) => {
    await open(page, base, spanish, 'a Spanish browser on the home page');
    await open(page, inner, spanishInner, 'a Spanish browser on an inner page');
    const alias = new URL('../latest/', base).href;
    await page.route(`${alias}**`, (route) => route.fulfill({
      contentType: 'text/html',
      body: `<script>location.replace(${JSON.stringify(`${base}${path}`)} + location.search + location.hash)</script>`,
    }));
    await page.goto(`${alias}${link}`);
    await page.waitForURL(spanishInner, { timeout: 5000 }).catch(() => {});
    expect(page, spanishInner, 'a Spanish browser through the latest alias');
    await page.route('**/assets/javascripts/language.js', async (route) => route.fulfill({
      contentType: 'text/javascript',
      body: await readFile(join(site, 'assets/javascripts/language.js'), 'utf8'),
    }));
    await open(page, `${base}404.html`, `${base}404.html`, 'a Spanish browser on the error page');
  });

  await reader('en-US', async (page) => {
    await page.goto(base);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    const root = new URL(new URL(canonical).pathname, base).href;
    const address = `${root}missing/deep/page/`;
    const body = await readFile(join(site, '404.html'), 'utf8');
    await page.route(address, (route) => route.fulfill({ status: 404, contentType: 'text/html', body }));
    await page.goto(address);
    const shown = await page.evaluate(() => [
      document.documentElement.lang,
      document.querySelector('.site-lang a[aria-current="true"]')?.hreflang,
    ].join());
    if (shown !== 'en,en') failures.push(`language: the error page and its menu are in ${shown} instead of en,en`);
    const spanishHome = `${root}es/`;
    for (const [selector, home] of [
      ['link[rel~="alternate"][hreflang="en"]', root],
      ['link[rel~="alternate"][hreflang="es"]', spanishHome],
      ['.site-lang a[hreflang="en"]', root],
      ['.site-lang a[hreflang="es"]', spanishHome],
      ['article p:not([lang]) a', root],
      ['article [lang="es"] a', spanishHome],
    ]) {
      const targets = await page.locator(selector).evaluateAll((links) => links.map((link) => link.href));
      if (targets.join() !== home) failures.push(`language: ${selector} of the error page leads to ${targets} instead of ${home}`);
    }
  });

  for (const locale of ['en-US', 'fr-FR']) {
    await reader(locale, async (page) => {
      await open(page, base, base, `a ${locale} browser on the home page`);
      await open(page, inner, inner, `a ${locale} browser on an inner page`);
    });
  }

  await reader('es-ES', async (page) => {
    await open(page, spanish, spanish, 'a Spanish browser on the Spanish home page');
    await choose(page, 'en');
    expect(page, base, 'choosing English');
    await open(page, inner, inner, 'a Spanish browser after choosing English');
    await open(page, spanishInner, spanishInner, 'a Spanish address after choosing English');
  });

  await reader('en-US', async (page) => {
    await open(page, spanishInner, spanishInner, 'an English browser on a Spanish address');
    await open(page, base, base, 'an English browser before choosing');
    await page.locator('.site-lang > summary').click();
    await page.locator('.site-lang a[hreflang="es"]').click({ button: 'middle' });
    if (await chosen(page) !== 'es') failures.push('language: a middle click does not store the choice');
    await open(page, inner, spanishInner, 'an English browser after choosing Spanish');
    await page.locator('.site-lang > summary').click();
    await page.locator('.site-lang a[hreflang="en"]').press('Enter');
    await page.waitForURL((url) => !url.pathname.includes('/es/'));
    if (await chosen(page) !== 'en') failures.push('language: the keyboard does not store the choice');
  });

  await reader('es-ES', async (page) => {
    await open(page, inner, inner, 'a Spanish browser without storage');
  }, { storage: false });
  await reader('en-US', async (page) => {
    await open(page, inner, inner, 'an English browser without storage');
    await choose(page, 'es');
    expect(page, `${spanish}${path}`, 'choosing Spanish without storage');
  }, { storage: false });

  return failures;
}
