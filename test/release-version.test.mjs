import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  isHighestLine,
  parseCompleteVersion,
  parseDocumentationVersion,
  parseTagReferences,
  planEditionPublication,
  planVersionPresentation,
  resolveDocumentationRelease,
} from '../scripts/release-version.mjs';

import { validateReleaseIdentity } from '../scripts/validate-release.mjs';

test('compares published documentation lines numerically', () => {
  const published = (...versions) => versions.map((version) => ({ version, aliases: [] }));
  assert.equal(isHighestLine(published('0.9', '1.0'), '0.9'), false);
  assert.equal(isHighestLine(published('0.9', '1.0'), '1.0'), true);
  assert.equal(isHighestLine(published('0.9', '0.10'), '0.10'), true);
  assert.equal(isHighestLine(published('0.9', '0.10'), '0.9'), false);
});

test('counts the line being published when it is not listed yet', () => {
  assert.equal(isHighestLine([{ version: '0.9' }], '1.0'), true);
  assert.equal(isHighestLine([{ version: '1.0' }], '0.8'), false);
  assert.equal(isHighestLine([], '0.9'), true);
});

test('ignores records that are not release lines and rejects invalid input', () => {
  const entries = [null, {}, { version: 2 }, { version: '2.0.0' }, { version: 'dev' }];
  assert.equal(isHighestLine(entries, '0.9'), true);
  assert.throws(() => isHighestLine({}, '0.9'), /must be an array/u);
  assert.throws(() => isHighestLine([], '0.9.1'), /MAJOR\.x edition or a MAJOR\.MINOR/u);
});

test('ranks an edition above every line of its major', () => {
  const published = [{ version: '0.9' }, { version: '1.0' }, { version: '1.x' }];
  assert.equal(isHighestLine(published, '1.x'), true);
  assert.equal(isHighestLine(published, '1.0'), false);
  assert.equal(isHighestLine([...published, { version: '2.x' }], '1.x'), false);
});

test('selects patch zero for the first documentation release line', () => {
  assert.deepEqual(
    resolveDocumentationRelease({ applicationVersion: '0.3.1', allTags: [], commitTags: [] }),
    {
      applicationVersion: '0.3.1',
      applicationLine: '0.3',
      publicationVersion: '0.3.0',
      publicationTag: 'v0.3.0',
      reused: false,
      publishDocumentationLine: true,
    },
  );
});

test('increments only the patch within the matching release line', () => {
  const result = resolveDocumentationRelease({
    applicationVersion: '0.3.8',
    allTags: ['v0.2.9', 'v0.3.0', 'v0.3.4', 'not-a-release'],
    commitTags: [],
  });
  assert.equal(result.publicationVersion, '0.3.5');
  assert.equal(result.applicationVersion, '0.3.8');
  assert.equal(result.applicationLine, '0.3');
});

test('reuses the release assigned to the same source commit', () => {
  const result = resolveDocumentationRelease({
    applicationVersion: '0.3.9',
    allTags: ['v0.3.0', 'v0.3.1'],
    commitTags: ['v0.3.1'],
  });
  assert.equal(result.publicationVersion, '0.3.1');
  assert.equal(result.applicationVersion, '0.3.9');
  assert.equal(result.reused, true);
  assert.equal(result.publishDocumentationLine, true);
});

test('does not move aliases backwards when recovering an older tagged commit', () => {
  const result = resolveDocumentationRelease({
    applicationVersion: '0.3.9',
    allTags: ['v0.3.0', 'v0.3.1'],
    commitTags: ['v0.3.0'],
  });
  assert.equal(result.publicationVersion, '0.3.0');
  assert.equal(result.publishDocumentationLine, false);
});

test('resolves lightweight and annotated tags to their commits', () => {
  assert.deepEqual(
    parseTagReferences('v0.3.0\t\t1111\nv0.3.1\t2222\taaaa\n'),
    [
      { name: 'v0.3.0', target: '1111' },
      { name: 'v0.3.1', target: '2222' },
    ],
  );
});

test('rejects prerelease, build, and incomplete versions', () => {
  for (const version of ['0.3', '0.3.1-beta.1', '0.3.1+build']) {
    assert.throws(() => parseCompleteVersion(version), /complete stable/u);
  }
});

test('accepts only editions and complete MAJOR.MINOR documentation lines', () => {
  assert.deepEqual(parseDocumentationVersion('0.3'),
    { major: 0, minor: 3, edition: false, version: '0.3' });
  assert.deepEqual(parseDocumentationVersion('1.x'),
    { major: 1, minor: Number.POSITIVE_INFINITY, edition: true, version: '1.x' });
  for (const version of ['0', 'x.1', '0.3.1', '1.x.0', '0.3-beta']) {
    assert.throws(() => parseDocumentationVersion(version), /MAJOR\.x edition/u);
  }
});

test('rejects a commit tagged for a different Octoform release line', () => {
  assert.throws(
    () => resolveDocumentationRelease({
      applicationVersion: '0.4.0',
      allTags: ['v0.3.2'],
      commitTags: ['v0.3.2'],
    }),
    /does not match/u,
  );
});

test('validates source metadata and exact Octoform dependency', () => {
  assert.doesNotThrow(() => validateReleaseIdentity({
    publicationVersion: '0.3.7',
    applicationVersion: '0.3.1',
    packageJson: JSON.stringify({ devDependencies: { '@hector21/octoform': '0.3.1' } }),
    releasePage: 'application_line: "0.3"\nvalidated_application_version: "0.3.1"',
  }));
});

test('expects the release page to declare the edition of a stable major', () => {
  const validate = (applicationVersion, declared) => validateReleaseIdentity({
    publicationVersion: applicationVersion,
    applicationVersion,
    packageJson: JSON.stringify({ devDependencies: { '@hector21/octoform': applicationVersion } }),
    releasePage: `application_line: "${declared}"\nvalidated_application_version: "${applicationVersion}"`,
  });
  assert.doesNotThrow(() => validate('1.0.1', '1.x'));
  assert.doesNotThrow(() => validate('1.3.0', '1.x'));
  assert.throws(() => validate('1.0.1', '1.0'), /documentation edition 1\.x/u);
});

test('keeps one edition per release line below 1.0', () => {
  const plan = planEditionPublication(published(), '0.9.2');
  assert.deepEqual(plan, {
    edition: '0.9',
    title: '0.9 (0.9.2)',
    aliases: ['0.9.0', '0.9.1', '0.9.2'],
    highest: false,
  });
});

test('rejects documentation and application release-line drift', () => {
  assert.throws(() => validateReleaseIdentity({
    publicationVersion: '0.4.0',
    applicationVersion: '0.3.1',
    packageJson: JSON.stringify({ devDependencies: { '@hector21/octoform': '0.3.1' } }),
    releasePage: 'application_line: "0.3"\nvalidated_application_version: "0.3.1"',
  }), /release lines do not match/u);
});

test('keeps the validation patch independent from a later editorial publication patch', () => {
  const result = resolveDocumentationRelease({
    applicationVersion: '0.3.1',
    allTags: Array.from({ length: 25 }, (_, patch) => `v0.3.${patch}`),
    commitTags: [],
  });
  assert.equal(result.publicationVersion, '0.3.25');
  assert.equal(result.publicationTag, 'v0.3.25');
  assert.equal(result.applicationVersion, '0.3.1');
  assert.equal(result.applicationLine, '0.3');
});

test('publishes the release line to Mike and uses the editorial version only for release records', () => {
  const workflow = readFileSync(new URL('../.github/workflows/publish.yml', import.meta.url), 'utf8');
  assert.match(workflow, /mike deploy[\s\S]{0,180}--title "\$EDITION_TITLE" "\$EDITION"/u);
  assert.doesNotMatch(workflow, /mike deploy[\s\S]{0,180}"\$APPLICATION_VERSION"/u);
  assert.doesNotMatch(workflow, /mike deploy[\s\S]{0,180}"\$PUBLICATION_VERSION"/u);
  assert.match(workflow, /gh release create "\$PUBLICATION_TAG"/u);
  assert.match(workflow, /Documentation publication \$PUBLICATION_VERSION for Octoform \$APPLICATION_LINE/u);
  assert.match(workflow, /plan-edition\.mjs publication/u);
  assert.match(workflow, /plan-edition\.mjs presentation[\s\S]*mike retitle[\s\S]*mike props[\s\S]*git push/u);
  assert.match(workflow, /validate-deployment\.mjs site[\s\S]*"\$EDITION" "\$EDITION_TITLE"/u);
  assert.match(workflow, /"\$\{VERSION_ALIASES\[@\]\}" "\$\{LINE_ALIASES\[@\]\}"/u);
});

const published = () => [
  { version: '1.0', title: '1.0', aliases: ['stable', 'latest', '1.0.0'] },
  { version: '0.9', title: '0.9', aliases: ['0.9.1', '0.9.0'] },
  { version: '0.8', title: '0.8', aliases: ['0.8.0', '0.8.1'] },
  { version: '0.3', title: '0.3', aliases: ['0.3.1', '0.3.2'] },
];

function publish(entries, applicationVersion) {
  const plan = planEditionPublication(entries, applicationVersion);
  const aliases = [...plan.aliases, ...(plan.highest ? ['latest', 'stable'] : [])];
  const next = entries.map((entry) => ({
    ...entry,
    aliases: entry.aliases.filter((alias) => !aliases.includes(alias)),
  }));
  let edition = next.find((entry) => entry.version === plan.edition);
  if (!edition) {
    edition = { version: plan.edition, aliases: [] };
    next.unshift(edition);
  }
  edition.title = plan.title;
  edition.aliases = [...new Set([...edition.aliases, ...aliases])];
  for (const { version, property, value } of planVersionPresentation(next)) {
    const entry = next.find((candidate) => candidate.version === version);
    if (property === 'title') entry.title = value;
    else entry.properties = { ...entry.properties, hidden: value };
  }
  return { plan, entries: next };
}

const summary = (entries) => Object.fromEntries(entries.map((entry) => [
  entry.version,
  [entry.title, entry.properties?.hidden === true ? 'hidden' : 'shown'],
]));

test('first publication of an edition replaces the line of its major', () => {
  const { plan, entries } = publish(published(), '1.0.1');
  assert.deepEqual(plan, { edition: '1.x', title: '1.x (1.0.1)', aliases: ['1.0.1'], highest: true });
  assert.deepEqual(summary(entries), {
    '1.x': ['1.x (1.0.1)', 'shown'],
    '1.0': ['1.0', 'hidden'],
    '0.9': ['0.x (0.9.1, no longer supported)', 'shown'],
    '0.8': ['0.8', 'hidden'],
    '0.3': ['0.3', 'hidden'],
  });
  assert.deepEqual(entries.find(({ version }) => version === '1.0').aliases, ['1.0.0']);
});

test('never takes an alias from a frozen directory', () => {
  assert.deepEqual(planEditionPublication(published(), '1.0.0').aliases, []);
});

test('a patch adds its alias and keeps the earlier ones', () => {
  const first = publish(published(), '1.1.0').entries;
  const { plan } = publish(first, '1.1.1');
  assert.deepEqual(plan.aliases, ['1.1', '1.1.0', '1.1.1']);
  assert.equal(plan.title, '1.x (1.1.1)');
});

test('a minor stays in the edition of its major', () => {
  const first = publish(published(), '1.0.1').entries;
  const { plan, entries } = publish(first, '1.1.0');
  assert.deepEqual(plan.aliases, ['1.0.1', '1.1', '1.1.0']);
  assert.equal(plan.highest, true);
  assert.equal(entries.filter(({ version }) => version.startsWith('1.')).length, 2);
});

test('a later major keeps one visible entry for each older major', () => {
  const first = publish(published(), '1.1.0').entries;
  const { plan, entries } = publish(first, '2.0.0');
  assert.deepEqual(plan.aliases, ['2.0', '2.0.0']);
  assert.deepEqual(summary(entries), {
    '2.x': ['2.x (2.0.0)', 'shown'],
    '1.x': ['1.x (1.1.0)', 'shown'],
    '1.0': ['1.0', 'hidden'],
    '0.9': ['0.x (0.9.1, no longer supported)', 'shown'],
    '0.8': ['0.8', 'hidden'],
    '0.3': ['0.3', 'hidden'],
  });
  const maintenance = publish(entries, '1.1.1');
  assert.equal(maintenance.plan.highest, false);
  assert.deepEqual(summary(maintenance.entries)['2.x'], ['2.x (2.0.0)', 'shown']);
});

test('a rerun changes nothing', () => {
  const first = publish(published(), '1.0.1');
  assert.deepEqual(planVersionPresentation(first.entries), []);
  assert.deepEqual(publish(first.entries, '1.0.1').entries, first.entries);
});

test('only the highest tag of a major publishes its edition', () => {
  const allTags = ['v1.0.0', 'v1.0.1', 'v1.1.0', 'v2.0.0'];
  const resolve = (applicationVersion, commitTags) =>
    resolveDocumentationRelease({ applicationVersion, allTags, commitTags }).publishDocumentationLine;
  assert.equal(resolve('1.0.0', ['v1.0.1']), false);
  assert.equal(resolve('1.1.0', ['v1.1.0']), true);
  assert.equal(resolve('1.0.0', []), false);
  assert.equal(resolve('1.1.0', []), true);
});
