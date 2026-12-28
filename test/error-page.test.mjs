import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import test from 'node:test';
import { publishErrorPage, validateErrorPage, verifyErrorPage } from '../scripts/error-page.mjs';

const versions = JSON.stringify([
  { version: '2.x', aliases: [] },
  { version: '1.x', aliases: ['latest'] },
]);

test('publishes at the root the error page of the edition latest points to', async (context) => {
  const directory = await mkdtemp(resolve(tmpdir(), 'error-page-'));
  context.after(() => rm(directory, { recursive: true, force: true }));
  for (const edition of ['1.x', '2.x']) {
    await mkdir(resolve(directory, edition));
    await writeFile(resolve(directory, edition, '404.html'), `page of ${edition}`);
  }
  await writeFile(resolve(directory, 'versions.json'), versions);
  assert.equal(await publishErrorPage(directory), '1.x');
  assert.equal(await readFile(resolve(directory, '404.html'), 'utf8'), 'page of 1.x');
  await validateErrorPage(directory);
  await writeFile(resolve(directory, '404.html'), 'page of 2.x');
  await assert.rejects(() => validateErrorPage(directory), /is not the one of 1\.x/u);
});

test('requires missing addresses to answer 404 with that page', async () => {
  const published = { '/docs/versions.json': versions, '/docs/1.x/404.html': 'ours' };
  const site = (missing, status = 404) => async (url) => ({
    status: url.pathname in published ? 200 : status,
    text: async () => published[url.pathname] ?? missing,
  });
  const verify = (request) => verifyErrorPage({ baseUrl: 'https://docs.invalid/docs', request, attempts: 1 });
  await verify(site('ours'));
  await assert.rejects(() => verify(site('the page of the host')), /does not serve the error page/u);
  await assert.rejects(() => verify(site('ours', 200)), /HTTP 200/u);
});
