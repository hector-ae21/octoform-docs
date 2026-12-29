import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { inParallel, sitePages } from './site.mjs';
import { languageFailures } from './validate-language.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const site = resolve(root, 'site');
const SISTER = 'https://hector-ae21.github.io/kitsuform-docs/';
const MINIMUM_TARGET = 40;
const VERSION = '1.x';
const HEADER_CONTROLS = [
  '.md-header__inner > :is(a[href], label)',
  '.md-header__inner .site-head__search > label',
  '.md-header__inner .site-tools :is(a[href], label, summary)',
].join(',');
const PHONE_WIDTHS = [320, 360, 412, 390];
const DOCS_MENU_WIDTH = 1220;
const HEADER_PARTS = [
  '.md-header__inner > label',
  '.md-header__inner .site-tile',
  '.md-header__inner .site-wordmark',
  '.md-header__inner .md-version__current',
  '.md-header__inner .site-head__search > label',
  '.md-header__inner .site-tools :is(a[href], label, summary)',
].join(',');
const EDITIONS = [
  { language: 'en', prefix: '', labels: {} },
  {
    language: 'es',
    prefix: '/es',
    labels: {
      Home: 'Inicio',
      'Get started': 'Primeros pasos',
      'Guides & examples': 'Guías y ejemplos',
      Reference: 'Referencia',
      Architecture: 'Arquitectura',
      Security: 'Seguridad',
      Releases: 'Versiones',
      'Install Octoform': 'Instalar Octoform',
      'Authenticate safely': 'Autenticarse de forma segura',
      'Write the first policy': 'Escribir la primera política',
      'Produce the first plan': 'Generar el primer plan',
      'Apply and verify': 'Aplicar y verificar',
      'Core concepts': 'Conceptos básicos',
      'Document composition': 'Composición de documentos',
      'Selection and precedence': 'Selección y precedencia',
      'Trust and data boundaries': 'Fronteras de confianza y datos',
      'Credentials and permissions': 'Credenciales y permisos',
      'Secure automation': 'Automatización segura',
      'Incidents and recovery': 'Incidentes y recuperación',
      Examples: 'Ejemplos',
      'Minimal policy': 'Política mínima',
      'Download YAML': 'Descargar YAML',
    },
  },
];
const server = createServer(serveStaticFile);
await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
const address = server.address();
if (!address || typeof address === 'string') throw new Error('Unable to start UX validation server');
const origin = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch({ headless: true });

try {
  const context = await browser.newContext({
    acceptDownloads: true,
    colorScheme: 'dark',
    locale: 'en-US',
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  for (const edition of EDITIONS) {
    const url = (path) => `${origin}${edition.prefix}${path}`;
    const t = (label) => edition.labels[label] ?? label;

    await page.goto(url('/'), { waitUntil: 'networkidle' });
    const sections = await page
      .locator('.md-nav--primary > .md-nav__list > li')
      .evaluateAll((items) => items.map((item) => (
        item.querySelector(':scope > .md-nav__link .md-ellipsis')?.textContent.trim()
      )));
    const expectedSections = [
      'Home',
      'Get started',
      'Guides & examples',
      'Reference',
      'Architecture',
      'Security',
      'Releases',
    ];
    if (JSON.stringify(sections) !== JSON.stringify(expectedSections.map(t))) {
      throw new Error(`Unexpected primary navigation: ${sections.join(', ')}`);
    }
    const menuSections = (await page.locator('.site-menu__title').allTextContents()).map((title) => title.trim());
    if (JSON.stringify(menuSections) !== JSON.stringify(expectedSections.slice(1).map(t))) {
      throw new Error(`Unexpected docs menu sections: ${menuSections.join(', ')}`);
    }
    if (await page.locator('.md-sidebar:visible').count()) {
      throw new Error('Home must not render an empty sidebar');
    }
    if (await page.locator('.site-menu__card--current').count()) {
      throw new Error('No section may be marked as current on Home');
    }
    await page.locator('.site-menu > summary').click();
    const cardOverlaps = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll('.site-menu__card')].map((card) => card.getBoundingClientRect());
      return boxes.flatMap((box, index) => boxes.slice(index + 1).filter((other) => (
        Math.min(box.right, other.right) - Math.max(box.left, other.left) > 0.5
        && Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top) > 0.5
      ))).length;
    });
    if (cardOverlaps) throw new Error(`Docs menu cards overlap ${cardOverlaps} times`);
    await page.keyboard.press('Escape');
    const homeSpacing = await page.evaluate(() => {
      const header = document.querySelector('.md-header');
      const parts = [...document.querySelectorAll('.site-hero > *')];
      if (!header || !parts.length) return undefined;
      return Math.min(...parts.map((part) => part.getBoundingClientRect().top))
        - header.getBoundingClientRect().bottom;
    });
    if (homeSpacing === undefined || homeSpacing < 8 || homeSpacing > 80) {
      throw new Error(`Unexpected Home spacing below the header: ${homeSpacing}`);
    }

    await page.goto(url('/getting-started/'), { waitUntil: 'networkidle' });
    const journeyLinks = await page.locator('.site-grid--journey .site-card > p a').count();
    if (journeyLinks !== 6) throw new Error(`Get started exposes ${journeyLinks} journey links; expected 6`);
    const getStartedEntries = await page.locator('.md-sidebar--primary a.md-nav__link:visible').allTextContents();
    for (const expected of [
      'Install Octoform',
      'Authenticate safely',
      'Write the first policy',
      'Produce the first plan',
      'Apply and verify',
      'Core concepts',
    ]) {
      if (!getStartedEntries.some((entry) => entry.trim() === t(expected))) {
        throw new Error(`Get started sidebar does not expose ${expected}`);
      }
    }
    const activeSidebarShadow = await page
      .locator('.md-sidebar--primary .md-nav__link--active:visible')
      .first()
      .evaluate((element) => getComputedStyle(element.closest('.md-nav__container') ?? element).boxShadow);
    if (!activeSidebarShadow.includes('inset')) {
      throw new Error(`Primary sidebar active state retains an elevated title shadow: ${activeSidebarShadow}`);
    }
    const currentRow = await page
      .locator('.md-sidebar--primary .site-nav__section.md-nav__item--active > .md-nav__link')
      .evaluate((element) => {
        const style = getComputedStyle(element);
        return { position: style.position, shadow: style.boxShadow };
      });
    if (currentRow.position !== 'static' || currentRow.shadow !== activeSidebarShadow) {
      throw new Error(`The current section row is pinned or elevated: ${JSON.stringify(currentRow)}`);
    }
    await page.goto(url('/getting-started/first-policy/'), { waitUntil: 'networkidle' });
    const sidebarAlignment = await page.evaluate(([sectionLabel, childLabel]) => {
      const visibleLink = (label) => [...document.querySelectorAll(
        '.md-sidebar--primary a.md-nav__link',
      )].find((link) => (
        link.textContent.trim() === label && link.getClientRects().length > 0
      ));
      const section = visibleLink(sectionLabel);
      const child = visibleLink(childLabel);
      if (!section || !child) return undefined;
      return {
        childLeft: child.getBoundingClientRect().left,
        sectionLeft: section.getBoundingClientRect().left,
      };
    }, [t('Get started'), t('Install Octoform')]);
    if (!sidebarAlignment || sidebarAlignment.sectionLeft > sidebarAlignment.childLeft + 1) {
      throw new Error(`Primary sidebar hierarchy is reversed: ${JSON.stringify(sidebarAlignment)}`);
    }
    if ((await page.locator('.md-footer__inner.site-pager .site-pager__card').count()) !== 2) {
      throw new Error('Previous and next page navigation must be rendered as two cards');
    }

    await page.goto(url('/reference/'), { waitUntil: 'networkidle' });
    const tableGeometry = await page.evaluate(() => {
      const heading = document.querySelector('#programmatic-api');
      const tableWrapper = heading
        ? [...document.querySelectorAll('.md-typeset__table')]
          .find((wrapper) => heading.compareDocumentPosition(wrapper) & Node.DOCUMENT_POSITION_FOLLOWING)
        : undefined;
      const table = tableWrapper?.querySelector('table');
      const article = document.querySelector('.md-content__inner');
      if (!tableWrapper || !table || !article) return undefined;
      return {
        articleWidth: article.getBoundingClientRect().width,
        tableWidth: table.getBoundingClientRect().width,
        wrapperWidth: tableWrapper.getBoundingClientRect().width,
      };
    });
    if (
      !tableGeometry
      || Math.abs(tableGeometry.wrapperWidth - tableGeometry.tableWidth) > 2
      || tableGeometry.tableWidth >= tableGeometry.articleWidth - 20
    ) {
      throw new Error(`Desktop table does not fit its content: ${JSON.stringify(tableGeometry)}`);
    }

    const compared = ['Document composition', 'Selection and precedence'].map(t);
    const navigationMetrics = new Map();
    for (const path of [
      '/configuration/document-composition/',
      '/configuration/selection-and-precedence/',
    ]) {
      await page.goto(url(path), { waitUntil: 'networkidle' });
      navigationMetrics.set(path, await page.evaluate((labels) => Object.fromEntries(
        [...document.querySelectorAll('.md-sidebar--primary a.md-nav__link')]
          .filter((link) => link.getClientRects().length > 0)
          .filter((link) => labels.includes(link.textContent.trim()))
          .map((link) => {
            const style = getComputedStyle(link);
            return [link.textContent.trim(), {
              fontWeight: style.fontWeight,
              height: link.getBoundingClientRect().height,
            }];
          }),
      ), compared));
    }
    const firstNavigation = navigationMetrics.get('/configuration/document-composition/');
    const secondNavigation = navigationMetrics.get('/configuration/selection-and-precedence/');
    for (const label of compared) {
      if (!firstNavigation?.[label] || !secondNavigation?.[label]) {
        throw new Error(`Unable to compare navigation metrics for ${label}`);
      }
      if (
        firstNavigation[label].fontWeight !== secondNavigation[label].fontWeight ||
        Math.abs(firstNavigation[label].height - secondNavigation[label].height) > 1
      ) {
        throw new Error(
          `${label} changes typography when selected: ` +
            `${JSON.stringify(firstNavigation[label])} -> ${JSON.stringify(secondNavigation[label])}`,
        );
      }
    }

    const securityPages = [
      ['Security', '/security/'],
      ['Trust and data boundaries', '/security/trust-and-data/'],
      ['Credentials and permissions', '/security/credentials-and-permissions/'],
      ['Secure automation', '/security/secure-automation/'],
      ['Incidents and recovery', '/security/incidents-and-recovery/'],
    ];
    for (const [label, path] of securityPages) {
      await page.goto(url(path), { waitUntil: 'networkidle' });
      if (await currentSection(page) !== t('Security')) {
        throw new Error(`${path} is not represented inside Security navigation`);
      }
      if (!(await page.locator('.md-sidebar--primary:visible').count())) {
        throw new Error(`${path} does not expose the Security primary sidebar`);
      }
      const sidebarEntries = (await page
        .locator('.md-sidebar--primary a.md-nav__link:visible')
        .allTextContents())
        .map((entry) => entry.trim());
      for (const [expectedLabel] of securityPages) {
        if (!sidebarEntries.includes(t(expectedLabel))) {
          throw new Error(`${path} does not expose the ${expectedLabel} Security entry`);
        }
      }
      const activeEntry = (await page
        .locator('.md-sidebar--primary a.md-nav__link--active:visible')
        .first()
        .textContent())?.trim();
      if (activeEntry !== t(label)) {
        throw new Error(`${path} selects ${activeEntry} instead of ${label}`);
      }
    }

    await page.goto(url('/examples/minimal/'), { waitUntil: 'networkidle' });
    const examplesSection = await currentSection(page);
    if (examplesSection !== t('Guides & examples')) {
      throw new Error(`Expected Guides & examples to be active, received ${examplesSection}`);
    }
    if (!(await page.locator('.md-sidebar--primary .md-nav__link--active:visible').count())) {
      throw new Error('Example page has no visible active entry in the primary sidebar');
    }

    const readExamplesSectionMetrics = () => page.evaluate(([sectionLabel, childLabel]) => {
      const link = [...document.querySelectorAll('.md-sidebar--primary a.md-nav__link')]
        .find((candidate) => (
          candidate.textContent.trim() === sectionLabel && candidate.getClientRects().length > 0
        ));
      const child = [...document.querySelectorAll('.md-sidebar--primary a.md-nav__link')]
        .find((candidate) => (
          candidate.textContent.trim() === childLabel && candidate.getClientRects().length > 0
        ));
      const textLeft = (element) => {
        const node = [...element.querySelectorAll('*')]
          .flatMap((descendant) => [...descendant.childNodes])
          .find((childNode) => childNode.nodeType === Node.TEXT_NODE && childNode.textContent.trim());
        if (!node) return undefined;
        const range = document.createRange();
        const firstCharacter = node.textContent.search(/\S/);
        range.setStart(node, firstCharacter);
        range.setEnd(node, firstCharacter + 1);
        return range.getBoundingClientRect().left;
      };
      if (!link || !child) return undefined;
      const style = getComputedStyle(link);
      return {
        active: link.classList.contains('md-nav__link--active'),
        childTextLeft: textLeft(child),
        fontWeight: style.fontWeight,
        height: link.getBoundingClientRect().height,
        markerGap: textLeft(link) - link.getBoundingClientRect().left,
        paddingLeft: Number.parseFloat(style.paddingLeft),
        sectionTextLeft: textLeft(link),
      };
    }, [t('Examples'), t('Minimal policy')]);
    const inactiveExamplesSection = await readExamplesSectionMetrics();
    await page.goto(url('/examples/'), { waitUntil: 'networkidle' });
    const activeExamplesSection = await readExamplesSectionMetrics();
    if (
      !activeExamplesSection?.active
      || inactiveExamplesSection?.active
      || activeExamplesSection.markerGap < 6
      || activeExamplesSection.sectionTextLeft > activeExamplesSection.childTextLeft + 1
      || activeExamplesSection.paddingLeft !== inactiveExamplesSection.paddingLeft
      || activeExamplesSection.fontWeight !== inactiveExamplesSection.fontWeight
      || Math.abs(activeExamplesSection.height - inactiveExamplesSection.height) > 1
    ) {
      throw new Error(
        'Selected section marker overlaps or changes its label geometry: ' +
          `${JSON.stringify(activeExamplesSection)} -> ${JSON.stringify(inactiveExamplesSection)}`,
      );
    }
    await page.goto(url('/examples/minimal/'), { waitUntil: 'networkidle' });

    const downloadLink = page.locator('.site-example-download');
    if ((await downloadLink.getAttribute('download')) !== 'octoform.yml') {
      throw new Error('Minimal policy download does not declare the expected filename');
    }
    if ((await downloadLink.textContent())?.trim() !== t('Download YAML')) {
      throw new Error('Minimal policy download must expose a readable action label');
    }
    const exampleGeometry = await page.evaluate(() => {
      const code = document.querySelector('.site-example .highlight');
      const download = document.querySelector('.site-example-download');
      const filename = code?.querySelector(':scope > .filename');
      const codeSurface = code?.querySelector(':scope > pre');
      if (!code || !download || !filename || !codeSurface) return undefined;
      const codeRect = code.getBoundingClientRect();
      const filenameRect = filename.getBoundingClientRect();
      const surfaceRect = codeSurface.getBoundingClientRect();
      const downloadRect = download.getBoundingClientRect();
      return {
        downloadBelowCode: downloadRect.top >= codeRect.bottom,
        filenameAboveCode: filenameRect.bottom <= surfaceRect.top,
        filenameBackground: getComputedStyle(filename).backgroundColor,
        surfaceBackground: getComputedStyle(codeSurface).backgroundColor,
        wrapperShadow: getComputedStyle(code).boxShadow,
      };
    });
    if (
      !exampleGeometry?.downloadBelowCode
      || !exampleGeometry.filenameAboveCode
      || exampleGeometry.filenameBackground === exampleGeometry.surfaceBackground
      || exampleGeometry.wrapperShadow !== 'none'
    ) {
      throw new Error(
        `Code filename and source do not use distinct surfaces: ${JSON.stringify(exampleGeometry)}`,
      );
    }
    const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.click()]);
    if (download.suggestedFilename() !== 'octoform.yml') {
      throw new Error(`Unexpected downloaded filename: ${download.suggestedFilename()}`);
    }

    const examplePages = [
      ['/examples/audit-only/', 1],
      ['/examples/branch-patterns/', 1],
      ['/examples/organization/', 1],
      ['/examples/personal-account/', 1],
      ['/examples/scheduled-audit/', 1],
      ['/examples/shared-presets/', 4],
      ['/examples/teams-and-access/', 1],
    ];
    for (const [path, expectedDownloads] of examplePages) {
      await page.goto(url(path), { waitUntil: 'networkidle' });
      const links = page.locator('.site-example-download[download][aria-label]');
      const count = await links.count();
      if (count !== expectedDownloads) {
        throw new Error(`${path} exposes ${count} downloads; expected ${expectedDownloads}`);
      }
      for (let index = 0; index < count; index += 1) {
        const href = await links.nth(index).getAttribute('href');
        if (!href) throw new Error(`${path} has a download without an href`);
        const response = await page.request.get(new URL(href, page.url()).href);
        if (!response.ok()) throw new Error(`${path} download returned HTTP ${response.status()}`);
      }
    }

    const linkedCardPages = [
      ['/getting-started/', 6],
      ['/guides/', 6],
      ['/examples/', 10],
      ['/reference/', 3],
      ['/security/', 4],
      ['/releases/', 5],
    ];
    for (const [path, expectedCards] of linkedCardPages) {
      await page.goto(url(path), { waitUntil: 'networkidle' });
      const cardGeometry = await page.evaluate(() => [...document.querySelectorAll(
        '.site-card--linked',
      )].map((card) => {
        const heading = card.querySelector(':scope > h2, :scope > h3');
        const body = heading
          ? [...card.children].find((element) => (
            element.tagName === 'P'
            && (heading.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
          ))
          : undefined;
        const action = card.querySelector(':scope > p:last-child > a');
        const headingStyle = heading ? getComputedStyle(heading) : undefined;
        return {
          actionBottom: action?.getBoundingClientRect().bottom,
          cardTop: card.getBoundingClientRect().top,
          dividerWidth: headingStyle?.borderBottomWidth,
          headingBeforeBody: Boolean(
            heading && body && (heading.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING),
          ),
          headingBorderTop: headingStyle?.borderTopWidth,
        };
      }));
      if (cardGeometry.length !== expectedCards) {
        throw new Error(`${path} exposes ${cardGeometry.length} linked cards; expected ${expectedCards}`);
      }
      if (cardGeometry.some((card) => (
        !card.headingBeforeBody
        || card.headingBorderTop !== '0px'
        || card.dividerWidth === '0px'
        || card.actionBottom === undefined
      ))) {
        throw new Error(
          `${path} does not render title, divider, content, and action in order: ` +
            JSON.stringify(cardGeometry),
        );
      }
      const rows = Map.groupBy(cardGeometry, (card) => Math.round(card.cardTop ?? 0));
      for (const row of rows.values()) {
        const actionBottoms = row.map((card) => card.actionBottom);
        if (Math.max(...actionBottoms) - Math.min(...actionBottoms) > 2) {
          throw new Error(`${path} does not bottom-align actions within a card row`);
        }
      }
    }

    const cardGridPages = [
      '/',
      '/getting-started/',
      '/guides/',
      '/examples/',
      '/reference/',
      '/security/',
      '/releases/',
    ];
    for (const path of cardGridPages) {
      await page.goto(url(path), { waitUntil: 'networkidle' });
      const gridVariants = await page.evaluate(() => [...document.querySelectorAll(
        '.site-grid',
      )].map((grid) => {
        const cards = [...grid.querySelectorAll(':scope > .site-card')];
        return {
          cards: cards.length,
          linked: new Set(cards.map((card) => card.classList.contains('site-card--linked'))).size,
          stepLabels: cards.filter((card) => card.querySelector(
            ':scope > .site-step-number, :scope > p > .site-step-number',
          )).length,
          steps: new Set(cards.map((card) => card.classList.contains('site-step'))).size,
          stepCards: cards.filter((card) => card.classList.contains('site-step')).length,
        };
      }));
      if (gridVariants.some((grid) => (
        grid.cards === 0
        || grid.linked !== 1
        || grid.steps !== 1
        || (grid.stepCards > 0 && grid.stepLabels !== grid.cards)
      ))) {
        throw new Error(`${path} mixes incompatible card variants in one grid: ${JSON.stringify(gridVariants)}`);
      }
    }

    const referencePages = [
      '/configuration/branches-and-rulesets/',
      '/commands/apply/',
    ];
    for (const path of referencePages) {
      await page.goto(url(path), { waitUntil: 'networkidle' });
      if (await currentSection(page) !== t('Reference')) throw new Error(`${path} is not represented inside Reference navigation`);
      const activeLinks = await page.locator('.md-sidebar--primary .md-nav__link--active:visible').count();
      if (!activeLinks) throw new Error(`${path} has no visible active reference entry`);
    }

    const architecturePages = [
      '/architecture/requirements/actors-and-use-cases/',
      '/architecture/requirements/system-context/',
      '/architecture/software/container-view/',
      '/architecture/software/runtime-components/',
      '/architecture/software/domain-model/',
      '/architecture/behavior/configuration-loading/',
      '/architecture/behavior/policy-resolution/',
      '/architecture/behavior/repository-selection/',
      '/architecture/behavior/plan-and-apply/',
      '/architecture/behavior/state-models/',
      '/architecture/trust/trust-and-data-flow/',
      '/architecture/delivery/automation-patterns/',
      '/architecture/delivery/release-pipelines/',
    ];
    for (const path of architecturePages) {
      await page.goto(url(path), { waitUntil: 'networkidle' });
      if (await currentSection(page) !== t('Architecture')) throw new Error(`${path} is not represented inside Architecture navigation`);
      if (!(await page.locator('.site-diagram img').count())) {
        throw new Error(`${path} does not expose its architecture diagram`);
      }
      if (!(await page.locator('a[href*="/assets/diagrams/sources/"]').count())) {
        throw new Error(`${path} does not link to reviewed PlantUML source`);
      }
      const sourceBelowDiagram = await page.evaluate(() => {
        const diagram = document.querySelector('.site-diagram');
        const source = diagram?.nextElementSibling?.querySelector('a[href*="/assets/diagrams/sources/"]');
        return Boolean(source);
      });
      if (!sourceBelowDiagram) throw new Error(`${path} does not group its diagram with the source action`);
    }
  }

  const responsivePages = [
    '/',
    '/security/',
    '/security/credentials-and-permissions/',
    '/getting-started/authentication/',
    '/examples/shared-presets/',
    '/configuration/branches-and-rulesets/',
    '/architecture/behavior/state-models/',
    '/reference/github-api-surface/',
    '/releases/',
  ];
  const viewports = [
    ['wide desktop', 1920, 1080],
    ['desktop', 1440, 1000],
    ['compact desktop', 1024, 900],
    ['tablet', 820, 1180],
    ['compact tablet', 768, 1024],
    ['mobile', 390, 844],
    ['compact mobile', 320, 720],
  ];
  const combinations = EDITIONS.flatMap(({ prefix }) => viewports.flatMap(
    (viewport) => responsivePages.map((path) => [viewport, `${prefix}${path}`]),
  ));
  await inParallel(combinations, async () => {
    const page = await context.newPage();
    return {
      close: () => page.close(),
      visit: async ([[name, width, height], path]) => {
        await page.setViewportSize({ width, height });
        await page.goto(`${origin}${path}`, { waitUntil: 'networkidle' });
        await page.evaluate(() => new Promise((resolveFrame) => {
          requestAnimationFrame(() => requestAnimationFrame(resolveFrame));
        }));
        const geometry = await page.evaluate(() => {
          const clientWidth = document.documentElement.clientWidth;
          const visibleOverflow = [...document.querySelectorAll('header, main, main *, footer, footer *')]
            .map((element) => {
              const rect = element.getBoundingClientRect();
              const scrollSurface = element.closest(
                '.highlight, .md-sidebar__scrollwrap, .md-typeset__table, .site-diagram',
              );
              return {
                element: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}${[
                  ...element.classList,
                ].map((name) => `.${name}`).join('')}`,
                insideScrollSurface: Boolean(scrollSurface && scrollSurface !== element),
                left: Math.round(rect.left * 10) / 10,
                right: Math.round(rect.right * 10) / 10,
              };
            })
            .filter(({ insideScrollSurface, left, right }) => !insideScrollSurface && (
              (left < -1 && right > 1) || (right > clientWidth + 1 && left < clientWidth - 1)
            ))
            .slice(0, 12);
          return {
            clientWidth,
            documentScrollWidth: document.documentElement.scrollWidth,
            rootOverflowX: getComputedStyle(document.documentElement).overflowX,
            visibleOverflow,
          };
        });
        if (geometry.visibleOverflow.length > 0) {
          throw new Error(
            `${path} exposes content outside the ${name} viewport: ${JSON.stringify(geometry)}`,
          );
        }
        const containedSurfaces = await page.evaluate(() => [
          ...document.querySelectorAll('.highlight, .md-typeset__table, .site-diagram'),
        ].map((element) => {
          const rect = element.getBoundingClientRect();
          return { left: rect.left, right: rect.right };
        }));
        if (containedSurfaces.some(({ left, right }) => left < -1 || right > width + 1)) {
          throw new Error(`${path} exposes code, table, or diagram content outside its viewport at ${name}`);
        }
        if ((await page.locator('main').count()) !== 1 || !(await page.locator('main h1').isVisible())) {
          throw new Error(`${path} does not expose one visible main heading at the ${name} viewport`);
        }
        if ((await page.locator('header').count()) !== 1 || (await page.locator('footer').count()) !== 1) {
          throw new Error(`${path} is missing a header or footer landmark at the ${name} viewport`);
        }
        const wide = width >= DOCS_MENU_WIDTH;
        if (await page.locator('.site-menu > summary').isVisible() !== wide) {
          throw new Error(`${path} ${wide ? 'hides' : 'exposes'} the docs menu at the ${name} viewport`);
        }
        const drawerControl = page.locator('.md-header label[for="__drawer"]');
        if (await drawerControl.isVisible() === wide) {
          throw new Error(`${path} ${wide ? 'exposes' : 'hides'} the drawer control at the ${name} viewport`);
        }
        if (!wide) {
          await drawerControl.click();
          if (!(await page.locator('.md-sidebar--primary').isVisible())) {
            throw new Error(`${path} navigation drawer does not open at the ${name} viewport`);
          }
          await page.keyboard.press('Escape');
        }
      },
    };
  });

  await auditLayout(context);

  await context.close();
  const languages = await languageFailures(browser, site, `${origin}/${VERSION}/`);
  if (languages.length) throw new Error(`Language failures:\n${languages.join('\n')}`);
} finally {
  await browser.close();
  await new Promise((resolveClose, reject) => server.close((error) => (error ? reject(error) : resolveClose())));
}

console.log(
  'Validated the navigation tree and docs menu, uniform card grids, Security navigation, sidebar hierarchy, code actions, diagrams, header controls, both editions, language detection, and responsive layouts.',
);

/**
 * Checks on a phone, for every page, that nothing scrolls sideways, the header
 * fits every phone width without its parts overlapping, header controls are
 * large enough to touch, the footer points to the sister product, images load,
 * both editions are named and no navigation tabs are rendered; then that no home
 * page has a sidebar, that each edition searches only its own language and that
 * the navigation tree and the docs menu work on its deepest page. The version
 * menu is checked on the home page. The highlight of an active section covers
 * its link and its toggle.
 *
 * @param {import('playwright').BrowserContext} context
 * @returns {Promise<void>}
 */
async function auditLayout(context) {
  const found = await inParallel(sitePages(site), async () => {
    const phone = await context.newPage();
    await phone.setViewportSize({ width: 390, height: 844 });
    return { visit: (path) => phonePageFailures(phone, path), close: () => phone.close() };
  });
  const failures = found.flat();
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const { language, prefix } of EDITIONS) {
    await page.goto(`${origin}${prefix}/`, { waitUntil: 'networkidle' });
    if (await page.locator('.md-sidebar:visible').count()) {
      failures.push(`${prefix}/: the home page renders a sidebar`);
    }
    await page.locator('.md-search__input').click();
    await page.locator('.md-search__input').pressSequentially('token');
    await page.locator('.md-search-result__link').first().waitFor();
    const results = await page.locator('.md-search-result__link')
      .evaluateAll((links) => links.map((link) => new URL(link.href).pathname));
    failures.push(...results
      .filter((result) => result.startsWith('/es/') !== (language === 'es'))
      .map((result) => `${prefix}/: search offers ${result}, of another language`));
  }
  failures.push(...await versionMenuFailures(page, `${origin}/${VERSION}/`));
  await page.close();
  const pages = sitePages(site);
  const homes = EDITIONS.map(({ prefix }) => `${prefix}/`);
  for (const home of homes) {
    const [deepest] = pages
      .filter((path) => path !== home && path.startsWith('/es/') === (home === '/es/'))
      .sort((one, other) => other.split('/').length - one.split('/').length);
    if (!deepest) continue;
    const reader = await context.newPage();
    await reader.setViewportSize({ width: 1280, height: 800 });
    failures.push(...await navigationFailures(reader, deepest));
    await reader.setViewportSize({ width: 390, height: 844 });
    await reader.goto(`${origin}${deepest}`, { waitUntil: 'networkidle' });
    failures.push(...(await unevenSiblings(reader)).map((list) => `${deepest}: uneven drawer entries: ${list}`));
    const [section] = pages
      .filter((path) => path !== home && path.startsWith('/es/') === (home === '/es/'))
      .filter((path) => pages.some((other) => other !== path && other.startsWith(path)))
      .sort((one, other) => other.split('/').length - one.split('/').length);
    for (const viewport of section ? [{ width: 1280, height: 800 }, { width: 390, height: 844 }] : []) {
      await reader.setViewportSize(viewport);
      await reader.goto(`${origin}${section}`, { waitUntil: 'networkidle' });
      failures.push(...(await splitHighlights(reader)).map((problem) => `${section}: ${problem}`));
    }
    await reader.close();
  }
  if (failures.length) throw new Error(`Layout failures:\n${failures.join('\n')}`);
}

/**
 * Reads the name of the only section that the navigation tree has open as the
 * current one.
 *
 * @param {import('playwright').Page} page
 * @returns {Promise<string | undefined>}
 */
async function currentSection(page) {
  const open = await page
    .locator('.md-sidebar--primary .site-nav__section:has(> .md-nav__toggle:checked)')
    .evaluateAll((sections) => sections.map((section) => (
      section.classList.contains('md-nav__item--active')
        ? section.querySelector(':scope > .md-nav__link .md-ellipsis')?.textContent.trim()
        : undefined
    )));
  return open.length === 1 ? open[0] : undefined;
}

/**
 * Finds the lists of the navigation tree whose entries do not start their text at
 * the same left edge.
 *
 * @param {import('playwright').Page} page
 * @returns {Promise<string[]>} The entries of each uneven list with their edges.
 */
function unevenSiblings(page) {
  return page.evaluate(() => [...document.querySelectorAll('.md-nav--primary .md-nav__list')]
    .map((list) => [...list.querySelectorAll(':scope > li')].flatMap((item) => {
      const text = [...item.querySelectorAll(':scope > .md-nav__link .md-ellipsis, :scope > .md-nav__link.md-ellipsis')]
        .find((label) => label.getBoundingClientRect().width > 0);
      return text ? [{ name: text.textContent.trim(), left: text.getBoundingClientRect().left }] : [];
    }))
    .filter((entries) => entries.some(({ left }) => Math.abs(left - entries[0].left) > 0.5))
    .map((entries) => entries.map(({ name, left }) => `${name} ${Math.round(left)}px`).join(', ')));
}

/**
 * Finds the active rows of the navigation tree that hold a link and a toggle and
 * whose highlight does not cover both as one.
 *
 * @param {import('playwright').Page} page
 * @returns {Promise<string[]>}
 */
function splitHighlights(page) {
  return page.evaluate(() => {
    const rows = [...document.querySelectorAll('.md-nav--primary .md-nav__container')]
      .filter((row) => row.querySelector(':scope > a.md-nav__link--active') && row.checkVisibility());
    if (!rows.length) return ['no section row is active'];
    return rows.flatMap((row) => {
      const painted = (element) => getComputedStyle(element).backgroundColor !== 'rgba(0, 0, 0, 0)';
      const outer = row.getBoundingClientRect();
      const arrow = row.querySelector(':scope > label .md-nav__icon')?.getBoundingClientRect();
      const problems = [];
      if (!painted(row)) problems.push('has no highlight');
      if (arrow && (arrow.left < outer.left || arrow.right > outer.right
        || arrow.top < outer.top || arrow.bottom > outer.bottom)) problems.push('leaves its arrow outside');
      if ([...row.querySelectorAll(':scope > .md-nav__link')].some(painted)) problems.push('highlights a part on its own');
      const name = row.querySelector('.md-ellipsis')?.textContent.trim() ?? '';
      return problems.map((problem) => `the active row ${name} ${problem}`);
    });
  });
}

/**
 * Checks the two ways through the documentation on a desktop page that has a
 * navigation tree: the tree shows every top-level section with only the current
 * one open, the current page in view and sibling entries aligned, and the docs menu opens inside the
 * screen, lists those sections and closes with Escape.
 *
 * @param {import('playwright').Page} desktop
 * @param {string} path Path of an inner page within the site.
 * @returns {Promise<string[]>}
 */
async function navigationFailures(desktop, path) {
  await desktop.goto(`${origin}${path}`, { waitUntil: 'networkidle' });
  const tree = await desktop.evaluate(() => {
    const items = [...document.querySelectorAll('.md-nav--primary > .md-nav__list > li:not(.site-nav__home)')];
    const current = [...document.querySelectorAll('.md-sidebar--primary a.md-nav__link--active')]
      .find((link) => link.clientHeight);
    const frame = document.querySelector('.md-sidebar--primary .md-sidebar__scrollwrap')?.getBoundingClientRect();
    const box = current?.getBoundingClientRect();
    return {
      sections: items.map((item) => {
        const row = item.querySelector(':scope > .md-nav__link');
        return {
          name: row?.querySelector('.md-ellipsis')?.textContent.trim() ?? '',
          shown: Boolean(row?.checkVisibility({ visibilityProperty: true })),
          open: Boolean(item.querySelector(':scope > .md-nav__toggle:not(#__toc):checked')),
          current: item.classList.contains('md-nav__item--active') && item.classList.contains('md-nav__item--nested'),
        };
      }),
      inView: Boolean(box && frame && box.top >= frame.top - 0.5 && box.bottom <= frame.bottom + 0.5),
    };
  });
  if (!tree.sections.length) return [];
  const failures = [];
  for (const { name, shown, open, current } of tree.sections) {
    if (!shown) failures.push(`${path}: the tree hides the section ${name}`);
    if (open !== current) failures.push(`${path}: the section ${name} is ${open ? 'open' : 'closed'}`);
  }
  if (!tree.inView) failures.push(`${path}: the current page is not visible in the sidebar`);
  failures.push(...(await unevenSiblings(desktop)).map((list) => `${path}: uneven entries: ${list}`));
  const summary = desktop.locator('.site-menu > summary');
  if (!(await summary.isVisible())) return [...failures, `${path}: no docs menu`];
  await summary.click();
  const listed = await desktop.locator('.site-menu__title').allInnerTexts();
  for (const { name } of tree.sections) {
    if (!listed.some((title) => title.trim() === name)) failures.push(`${path}: the docs menu does not list ${name}`);
  }
  const inside = await desktop.locator('.site-menu__panel').evaluate((panel) => {
    const box = panel.getBoundingClientRect();
    return box.width > 0 && box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
  });
  if (!inside) failures.push(`${path}: the docs menu leaves the screen`);
  await desktop.keyboard.press('Escape');
  const closed = await summary.evaluate((element) => !element.parentElement.open && document.activeElement === element);
  if (!closed) failures.push(`${path}: Escape does not close the docs menu and return to it`);
  return failures;
}

/**
 * Records the page errors, the failed requests and the requests to other origins
 * of a page until the returned function is called.
 *
 * @param {import('playwright').Page} page
 * @param {string} path Path of the page within the site.
 * @param {string[]} failures Receives one line for each problem.
 * @returns {() => void}
 */
function watchPage(page, path, failures) {
  const listeners = {
    pageerror: (error) => failures.push(`${path}: page error ${error.message}`),
    requestfailed: (request) => failures.push(`${path}: request failed ${request.url()}`),
    response: (response) => {
      if (response.status() >= 400) failures.push(`${path}: ${response.status()} from ${response.url()}`);
    },
    request: (request) => {
      const url = new URL(request.url());
      if (url.protocol.startsWith('http') && url.origin !== origin) {
        failures.push(`${path}: third-party request to ${url.href}`);
      }
    },
  };
  for (const [event, listener] of Object.entries(listeners)) page.on(event, listener);
  return () => {
    for (const [event, listener] of Object.entries(listeners)) page.off(event, listener);
  };
}

/**
 * Checks, at each phone width, that nothing scrolls sideways and that every part
 * of the header is inside the screen without covering another. The viewport is
 * left at the last width.
 *
 * @param {import('playwright').Page} phone
 * @param {string} path Path of the page within the site.
 * @returns {Promise<string[]>}
 */
async function phoneWidthFailures(phone, path) {
  const failures = [];
  for (const width of PHONE_WIDTHS) {
    await phone.setViewportSize({ width, height: 844 });
    const found = await phone.evaluate((selector) => {
      const { clientWidth, scrollWidth } = document.documentElement;
      const problems = scrollWidth > clientWidth ? [`scrolls ${scrollWidth - clientWidth}px sideways`] : [];
      const parts = [...document.querySelectorAll(selector)]
        .filter((part) => part.checkVisibility({ visibilityProperty: true }))
        .map((part) => ({
          name: part.classList[part.classList.length - 1] ?? part.tagName.toLowerCase(),
          box: part.getBoundingClientRect(),
        }));
      for (const [index, { name, box }] of parts.entries()) {
        if (box.left < -0.5 || box.right > clientWidth + 0.5) problems.push(`header ${name} is outside the screen`);
        for (const other of parts.slice(index + 1)) {
          if (
            Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left) > 0.5
            && Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top) > 0.5
          ) {
            problems.push(`header ${name} overlaps ${other.name}`);
          }
        }
      }
      return problems;
    }, HEADER_PARTS);
    failures.push(...found.map((problem) => `${path}: at ${width}px ${problem}`));
  }
  return failures;
}

/**
 * Checks the version menu at a desktop and a phone width: closed, its links are
 * out of reach, hovering does not open it and on the desktop its button matches
 * the docs menu; a click opens it below the button and inside the screen; Escape
 * closes it and returns to the button.
 *
 * @param {import('playwright').Page} page
 * @param {string} url Address of a page served under its version.
 * @returns {Promise<string[]>}
 */
async function versionMenuFailures(page, url) {
  const failures = [];
  for (const width of [1280, 360]) {
    const fail = (problem) => failures.push(`version menu at ${width}px: ${problem}`);
    await page.setViewportSize({ width, height: 800 });
    await page.goto(url, { waitUntil: 'networkidle' });
    if (!(await page.locator('.site-version').count())) break;
    const button = page.locator('.site-version .md-version__current');
    await button.waitFor();
    const list = page.locator('.site-version .md-version__list');
    const shown = async () => {
      await page.waitForTimeout(600);
      return list.evaluate((element) => element.checkVisibility({ visibilityProperty: true, opacityProperty: true })
        && element.getBoundingClientRect().height > 0);
    };
    if (width === 1280) {
      const style = (element) => {
        const { borderRadius, fontFamily, fontSize, fontWeight } = getComputedStyle(element);
        return { height: element.getBoundingClientRect().height, borderRadius, fontFamily, fontSize, fontWeight };
      };
      const expected = await page.locator('.site-menu > summary').evaluate(style);
      const found = await button.evaluate(style);
      for (const [name, value] of Object.entries(expected)) {
        if (found[name] !== value) fail(`the button has ${name} ${found[name]}, the docs menu ${value}`);
      }
    }
    const reachable = await list.locator('a').first().evaluate((link) => {
      link.focus();
      const focused = document.activeElement === link;
      link.blur();
      return focused;
    });
    if (reachable) fail('a link of the closed list takes the focus');
    const area = await button.boundingBox();
    await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
    if (await shown()) fail('hovering opens it');
    const clicked = await button.click({ timeout: 3000 }).then(() => true, () => false);
    if (!clicked) {
      fail('the list covers its button');
      continue;
    }
    if (!(await shown())) fail('a click does not open it');
    const edge = await button.evaluate((element) => element.getBoundingClientRect().bottom);
    const box = await list.evaluate((element) => {
      const { top, right, bottom, left } = element.getBoundingClientRect();
      return { top, right, bottom, left, width: innerWidth, height: innerHeight };
    });
    if (box.top < edge) fail('the list is not below its button');
    if (box.left < 0 || box.right > box.width || box.bottom > box.height) fail('the list leaves the screen');
    await page.keyboard.press('Escape');
    if (await shown()) fail('Escape does not close it');
    if (!(await button.evaluate((element) => document.activeElement === element))) {
      fail('Escape does not return to the button');
    }
  }
  return failures;
}

/**
 * Checks one page on a phone, served under a version as published.
 *
 * @param {import('playwright').Page} phone
 * @param {string} path Path of the page within the site.
 * @returns {Promise<string[]>}
 */
async function phonePageFailures(phone, path) {
  const failures = [];
  const unwatch = watchPage(phone, path, failures);
  await phone.goto(`${origin}/${VERSION}${path}`, { waitUntil: 'networkidle' });
  failures.push(...await phoneWidthFailures(phone, path));
  if (await phone.locator('.md-tabs').count()) failures.push(`${path}: renders navigation tabs`);
  if (!(await phone.locator(`.md-footer a[href^="${SISTER}"]`).count())) {
    failures.push(`${path}: the footer does not point to Kitsuform`);
  }
  const small = await phone.evaluate(({ selector, minimum }) => [...document.querySelectorAll(selector)]
    .filter((control) => control.checkVisibility({ visibilityProperty: true }))
    .map((control) => ({ control, box: control.getBoundingClientRect() }))
    .filter(({ box }) => Math.round(box.width) < minimum || Math.round(box.height) < minimum)
    .map(({ control, box }) =>
      `${control.className || control.tagName.toLowerCase()} is ${Math.round(box.width)}x${Math.round(box.height)}px`),
  { selector: HEADER_CONTROLS, minimum: MINIMUM_TARGET });
  failures.push(...small.map((target) => `${path}: header control ${target}`));
  for (const { language } of EDITIONS) {
    const alternate = phone.locator(`link[rel~="alternate"][hreflang="${language}"]`);
    if (!(await alternate.count())) {
      failures.push(`${path}: no ${language} alternate`);
    } else if ((await alternate.first().getAttribute('href'))?.startsWith('/')) {
      failures.push(`${path}: the ${language} alternate leaves the edition`);
    }
  }
  const broken = await phone.evaluate(() => [...document.images]
    .filter((image) => image.complete && image.naturalWidth === 0)
    .map((image) => image.getAttribute('src')));
  failures.push(...broken.map((source) => `${path}: image ${source} does not load`));
  unwatch();
  return failures;
}

/**
 * Reads the alpha channel out of a computed background colour.
 *
 * Computed values reach here in several notations. A colour mix resolves to
 * `color(srgb r g b)`, with `/ a` only when the result is translucent, while a
 * plain declaration resolves to `rgb()` or `rgba()`. A notation carrying no
 * alpha is opaque.
 *
 * @param {string} color
 * @returns {number}
 */
function opacityOf(color) {
  const slashed = /\/\s*([\d.]+)\s*\)\s*$/.exec(color);
  if (slashed) return Number(slashed[1]);
  const rgba = /^rgba\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*([\d.]+)\s*\)$/.exec(color);
  return rgba ? Number(rgba[1]) : 1;
}

function serveStaticFile(request, response) {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  if (pathname === '/versions.json') {
    response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify([{ version: VERSION, title: `${VERSION} (0.0.0)`, aliases: ['latest'] }, { version: '0.x', title: '0.x (0.0.0, no longer supported)', aliases: [] }]));
    return;
  }
  const requestPath = decodeURIComponent(pathname).replace(`/${VERSION}/`, '/');
  const safePath = normalize(requestPath).replace(/^(\.\.[/\\])+/, '');
  let file = join(site, safePath);
  if (requestPath.endsWith('/')) file = join(file, 'index.html');
  else if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!file.startsWith(site) || !existsSync(file) || !statSync(file).isFile()) {
    response.writeHead(404);
    response.end('Not found');
    return;
  }
  const types = {
    '.css': 'text/css; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.woff2': 'font/woff2',
    '.svg': 'image/svg+xml',
    '.yml': 'application/yaml; charset=utf-8',
  };
  response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
}
