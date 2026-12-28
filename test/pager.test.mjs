import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';

const mkdocs = process.env.MKDOCS
  ?? ['.venv/Scripts/mkdocs.exe', '.venv/bin/mkdocs'].map((path) => resolve(path)).find((path) => existsSync(path))
  ?? 'mkdocs';

/**
 * Builds a three page site with the templates of this one.
 *
 * @param {import('node:test').TestContext} context
 * @returns {string} The second page.
 */
function middlePage(context) {
  const directory = mkdtempSync(join(tmpdir(), 'pager-'));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  mkdirSync(join(directory, 'docs'));
  for (const name of ['index', 'middle', 'last']) writeFileSync(join(directory, `docs/${name}.md`), `# ${name}\n`);
  writeFileSync(join(directory, 'mkdocs.yml'), `site_name: Fixture
theme:
  name: material
  custom_dir: '${resolve('overrides').replaceAll('\\', '/')}'
  language: en
  font: false
  logo: logo.png
  features: [navigation.footer]
extra:
  author: { name: Author }
  product:
    sister: {}
nav:
  - index.md
  - middle.md
  - last.md
`);
  const build = spawnSync(mkdocs, ['build'], {
    cwd: directory,
    encoding: 'utf8',
    env: { ...process.env, NO_MKDOCS_2_WARNING: 'true' },
  });
  assert.equal(build.status, 0, build.error?.message ?? build.stderr);
  return readFileSync(join(directory, 'site/middle/index.html'), 'utf8');
}

test('the previous and next links end the article and are not part of the footer', (context) => {
  const html = middlePage(context);
  const article = html.slice(html.indexOf('<article'), html.indexOf('</article>'));
  const footer = html.slice(html.indexOf('<footer'));
  assert.match(article, /<nav class="[^"]*site-pager"[\s\S]*site-pager__card[\s\S]*site-pager__card--next/u);
  assert.doesNotMatch(footer, /site-pager/u);
});
