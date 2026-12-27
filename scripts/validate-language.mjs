import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { sitePages } from './site.mjs';

/**
 * Checks in a browser how a built site follows the language of its reader: an
 * English address opens the Spanish page for a Spanish browser, also through the
 * redirect of a version alias; other browsers, Spanish addresses and the error
 * page stay; a choice made in the language menu wins over the browser; and a
 * browser without storage still works.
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
