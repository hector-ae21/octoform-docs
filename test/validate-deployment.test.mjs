import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import test from 'node:test';
import { validateDeployment } from '../scripts/validate-deployment.mjs';

test('accepts an exact immutable tree with redirect aliases', async (context) => {
  const fixture = await createFixture(context);
  await assert.doesNotReject(() => validateDeployment(fixture));
});

test('accepts an older immutable tree without moving current aliases', async (context) => {
  const fixture = await createFixture(context, { aliases: [] });
  await supersede(fixture);
  await assert.doesNotReject(() => validateDeployment(fixture));
});

test('accepts a lower line published with its patch redirects only', async (context) => {
  const fixture = await createFixture(context, { aliases: ['0.3.0'] });
  await supersede(fixture);
  await writeFile(
    resolve(fixture.publishedDirectory, 'versions.json'),
    JSON.stringify([
      { version: '1.0', title: '1.0', aliases: ['latest', 'stable'] },
      {
        version: fixture.version,
        title: '0.x (0.3.0, no longer supported)',
        aliases: fixture.aliases,
      },
    ]),
  );
  await mkdir(resolve(fixture.publishedDirectory, '1.0'), { recursive: true });
  await writeFile(resolve(fixture.publishedDirectory, '1.0', 'index.html'), 'Octoform');
  await assert.doesNotReject(() => validateDeployment(fixture));
});

test('rejects a superseded line whose exit stays inside that line', async (context) => {
  const fixture = await createFixture(context, {
    aliases: [],
    exitHref: 'https://hector-ae21.github.io/octoform-docs/0.3',
  });
  await supersede(fixture);
  await assert.rejects(() => validateDeployment(fixture), /sends readers to/u);
});

test('rejects a superseded line that offers no exit', async (context) => {
  const fixture = await createFixture(context, { aliases: [], exitHref: null });
  await supersede(fixture);
  await assert.rejects(() => validateDeployment(fixture), /offers no exit/u);
});

test('rejects stale canonical content', async (context) => {
  const fixture = await createFixture(context);
  await writeFile(resolve(fixture.publishedDirectory, fixture.version, 'index.html'), 'stale');
  await assert.rejects(() => validateDeployment(fixture), /differs from the generated site/u);
});

test('rejects symbolic-link aliases', async (context) => {
  const fixture = await createFixture(context, { aliases: [] });
  const alias = 'latest';
  try {
    await symlink(fixture.version, resolve(fixture.publishedDirectory, alias), 'dir');
  } catch (error) {
    if (error.code === 'EPERM') {
      context.skip('Creating symbolic links requires elevated Windows privileges');
      return;
    }
    throw error;
  }
  await writeVersions(fixture.publishedDirectory, fixture.version, [alias]);
  await assert.rejects(
    () => validateDeployment({ ...fixture, aliases: [alias] }),
    /real redirect directory/u,
  );
});

test('rejects an unexpected edition title', async (context) => {
  const fixture = await createFixture(context);
  await assert.rejects(
    () => validateDeployment({ ...fixture, title: '1.x (1.0.1)' }),
    /is titled 0\.3 instead of/u,
  );
});

test('rejects a publication that drops an older version', async (context) => {
  const fixture = await createFixture(context);
  await assert.rejects(
    () => validateDeployment({ ...fixture, previousVersions: [{ version: '0.2' }] }),
    /no longer contains 0\.2/u,
  );
});

test('rejects a selector that shows a replaced line', async (context) => {
  const fixture = await createFixture(context);
  await writeFile(
    resolve(fixture.publishedDirectory, 'versions.json'),
    JSON.stringify([
      { version: '0.4', title: '0.4', aliases: ['latest'] },
      { version: fixture.version, title: fixture.version, aliases: fixture.aliases },
    ]),
  );
  await assert.rejects(() => validateDeployment(fixture), /0\.3 hidden=true/u);
});

async function supersede({ publishedDirectory, version }) {
  await mkdir(resolve(publishedDirectory, '1.0'), { recursive: true });
  await writeFile(resolve(publishedDirectory, '1.0', '404.html'), 'error page');
  await mkdir(resolve(publishedDirectory, 'latest'), { recursive: true });
  await writeFile(resolve(publishedDirectory, 'latest', 'index.html'), '../1.0/');
  await writeFile(
    resolve(publishedDirectory, 'versions.json'),
    `${JSON.stringify([
      { version: '1.0', title: '1.0', aliases: ['latest'] },
      { version, title: version, aliases: [] },
    ], undefined, 2)}\n`,
  );
}

function landingPage(exitHref) {
  const exit = exitHref === null
    ? ''
    : `<div class="md-banner__inner"><a href="${exitHref}"><strong>Open</strong></a></div>`;
  return `<h1>Octoform</h1><aside class="md-banner md-banner--warning">${exit}</aside>`;
}

async function createFixture(
  context,
  {
    aliases = ['0.3.0', '0.3.1', '0.3.2', 'latest', 'stable'],
    exitHref = 'https://hector-ae21.github.io/octoform-docs/',
  } = {},
) {
  const root = await mkdtemp(resolve(tmpdir(), 'octoform-docs-release-'));
  context.after(() => rm(root, { recursive: true, force: true }));
  const builtDirectory = resolve(root, 'site');
  const publishedDirectory = resolve(root, 'published');
  const version = '0.3';
  const landing = landingPage(exitHref);
  await mkdir(resolve(builtDirectory, 'configuration'), { recursive: true });
  await writeFile(resolve(builtDirectory, 'index.html'), landing);
  await writeFile(resolve(builtDirectory, 'configuration', 'index.html'), 'Configuration');
  await mkdir(resolve(publishedDirectory, version), { recursive: true });
  await mkdir(resolve(publishedDirectory, version, 'configuration'), { recursive: true });
  await writeFile(resolve(publishedDirectory, version, 'index.html'), landing);
  await writeFile(resolve(publishedDirectory, version, 'configuration', 'index.html'), 'Configuration');
  for (const alias of aliases) {
    await mkdir(resolve(publishedDirectory, alias), { recursive: true });
    await writeFile(resolve(publishedDirectory, alias, 'index.html'), `../${version}/`);
  }
  await writeFile(resolve(publishedDirectory, 'index.html'), 'latest/');
  for (const directory of [builtDirectory, resolve(publishedDirectory, version), publishedDirectory]) {
    await writeFile(resolve(directory, '404.html'), 'error page');
  }
  await writeVersions(publishedDirectory, version, aliases);
  return { builtDirectory, publishedDirectory, version, aliases };
}

async function writeVersions(directory, version, aliases) {
  await writeFile(
    resolve(directory, 'versions.json'),
    `${JSON.stringify([{ version, title: version, aliases }], undefined, 2)}\n`,
  );
}
