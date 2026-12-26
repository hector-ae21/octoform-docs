import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { validateWorkflows } from '../scripts/validate-workflows.mjs';

const sha = 'a'.repeat(40);
const valid = `on:
  pull_request:

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      issues: write
    steps:
      - uses: actions/checkout@${sha} # v1.2.3
        with:
          persist-credentials: false
      - uses: ./local-action
      - env:
          REF: \${{ github.ref }}
        run: echo "$REF"
`;

function check(source) {
  return validateWorkflows({ files: new Map([['x.yml', source]]) });
}

function rejects(search, replacement, expected) {
  assert.ok(valid.includes(search), `fixture does not contain ${search}`);
  assert.throws(() => check(valid.replace(search, replacement)), expected);
}

test('accepts a workflow that follows every rule', () => {
  assert.deepEqual(check(valid), { checked: 1 });
});

test('accepts an empty top-level permissions mapping', () => {
  const source = valid.replace('permissions:\n  contents: read', 'permissions: {}');
  assert.deepEqual(check(source), { checked: 1 });
});

test('rejects YAML that does not parse', () => {
  assert.throws(() => check('on: [push\njobs: {}\n'), /x\.yml: YAML: /u);
});

test('rejects a workflow without on', () => {
  rejects('on:\n  pull_request:\n', '', /x\.yml: on: is missing/u);
});

test('rejects a workflow without jobs', () => {
  assert.throws(() => check('on: push\npermissions: {}\n'), /x\.yml: jobs: is missing/u);
});

test('rejects an action that is not pinned to a commit SHA', () => {
  rejects(`@${sha}`, '@v1', /jobs\.check\.steps\[0\]\.uses: actions\/checkout@v1 is not pinned/u);
});

test('rejects a pinned action without a version comment', () => {
  rejects(' # v1.2.3', '', /steps\[0\]\.uses: .* is not followed by a # vX\.Y\.Z comment/u);
});

test('rejects one action pinned to two SHAs across files', () => {
  const other = valid.replace(sha, 'b'.repeat(40));
  assert.throws(
    () => validateWorkflows({ files: new Map([['x.yml', valid], ['y.yml', other]]) }),
    /y\.yml: jobs\.check\.steps\[0\]\.uses: actions\/checkout is pinned to b+, but elsewhere/u,
  );
});

test('rejects a workflow without top-level permissions', () => {
  rejects('permissions:\n  contents: read\n', '', /x\.yml: permissions: is missing/u);
});

test('rejects top-level permissions beyond contents: read', () => {
  rejects('  contents: read', '  contents: write', /x\.yml: permissions: may only be/u);
});

test('rejects an expression inside a run script', () => {
  rejects('echo "$REF"', 'echo "${{ github.ref }}"', /jobs\.check\.steps\[2\]\.run: contains/u);
});

test('rejects a job without a timeout', () => {
  rejects('    timeout-minutes: 5\n', '', /jobs\.check: has no timeout-minutes/u);
});

test('rejects a checkout that keeps its credentials', () => {
  rejects(
    'persist-credentials: false',
    'fetch-depth: 0',
    /jobs\.check\.steps\[0\]: checkout does not set persist-credentials: false/u,
  );
});

test('accepts a reusable workflow job without a timeout', () => {
  const source = `${valid}  call:
    uses: octo/repo/.github/workflows/x.yml@${sha} # v1.2.3
`;
  assert.deepEqual(check(source), { checked: 1 });
});

test('requires a reusable workflow to be pinned', () => {
  const source = `${valid}  call:
    uses: octo/repo/.github/workflows/x.yml@main
`;
  assert.throws(() => check(source), /jobs\.call\.uses: .*@main is not pinned/u);
});

test('rejects a secret in a pull request workflow', () => {
  rejects(
    'github.ref',
    'secrets.TOKEN',
    /x\.yml: jobs\.check\.steps\[2\]\.env\.REF: a pull request workflow must not read secrets/u,
  );
});

test('rejects a secret read by index', () => {
  rejects('github.ref', "secrets['TOKEN']", /env\.REF: a pull request workflow must not read/u);
});

test('rejects inherited secrets in a pull request workflow', () => {
  const source = `${valid}  call:
    uses: ./.github/workflows/x.yml
    secrets: inherit
`;
  assert.throws(() => check(source), /jobs\.call\.secrets: .* must not inherit secrets/u);
});

test('ignores secrets named only in a comment', () => {
  const source = `# This workflow never reads secrets.TOKEN\n${valid}`;
  assert.deepEqual(check(source), { checked: 1 });
});

test('allows secrets outside pull_request and pull_request_target', () => {
  const source = valid
    .replace('  pull_request:', '  pull_request_review:')
    .replace('github.ref', 'secrets.TOKEN');
  assert.deepEqual(check(source), { checked: 1 });
});

test('rejects pull_request_target in every form of on', () => {
  for (const on of [
    'on: pull_request_target',
    'on: [push, pull_request_target]',
    'on:\n  pull_request_target:',
  ]) {
    assert.throws(
      () => check(valid.replace('on:\n  pull_request:', on)),
      /x\.yml: on: pull_request_target is not allowed/u,
    );
  }
});

test('accepts the example workflows', () => {
  const directory = 'docs/en/examples/files/workflows';
  const files = new Map(
    readdirSync(directory)
      .filter((name) => name.endsWith('.yml'))
      .map((name) => [name, readFileSync(`${directory}/${name}`, 'utf8')]),
  );
  assert.ok(files.size > 0);
  assert.deepEqual(validateWorkflows({ files }), { checked: files.size });
});
