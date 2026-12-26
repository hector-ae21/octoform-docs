import assert from 'node:assert/strict';
import test from 'node:test';
import { inParallel, serveSite, sitePages } from '../scripts/site.mjs';
import { fixture } from './support/fixture.mjs';

test('lists the pages of a site and serves them', async (context) => {
  const site = fixture(context, { 'index.html': 'home', 'a/b/index.html': 'page', '404.html': '' });
  assert.deepEqual(sitePages(site), ['/', '/a/b/']);
  const server = await serveSite(site);
  context.after(() => server.close());
  assert.equal(await (await fetch(`${server.origin}/a/b/`)).text(), 'page');
  assert.equal((await fetch(`${server.origin}/missing`)).status, 404);
});

test('works through a list in parallel and keeps its order', async () => {
  let open = 0;
  let closed = 0;
  const results = await inParallel([30, 1, 10], async () => {
    open += 1;
    return {
      visit: (wait) => new Promise((done) => setTimeout(() => done(wait), wait)),
      close: async () => { closed += 1; },
    };
  });
  assert.deepEqual(results, [30, 1, 10]);
  assert.equal(closed, open);
  assert.deepEqual(await inParallel([], async () => assert.fail('no worker is needed')), []);
});
