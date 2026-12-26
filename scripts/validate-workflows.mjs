import { readFile, readdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isAlias, parseDocument } from 'yaml';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Check the example workflows that readers copy against the security baseline
 * they are expected to follow.
 *
 * @param {{files: Map<string, string>}} input Workflow sources keyed by file name.
 * @returns {{checked: number}}
 */
export function validateWorkflows({ files }) {
  const failures = [];
  const pins = new Map();

  for (const [name, source] of files) {
    checkWorkflow(source, pins, (place, message) => failures.push(`${name}: ${place}: ${message}`));
  }

  if (failures.length > 0) {
    throw new Error(`Invalid example workflows:\n${failures.join('\n')}`);
  }
  return { checked: files.size };
}

function checkWorkflow(source, pins, fail) {
  const document = parseDocument(source);
  if (document.errors.length > 0) {
    for (const error of document.errors) fail('YAML', error.message.split('\n')[0]);
    return;
  }

  const workflow = document.toJS() ?? {};
  const jobs = Object.entries(workflow.jobs ?? {});
  if (!workflow.on) fail('on', 'is missing');
  if (jobs.length === 0) fail('jobs', 'is missing');

  checkPermissions(workflow.permissions, fail);
  checkTriggers(workflow, fail);

  for (const [id, job] of jobs) {
    const path = ['jobs', id];
    if (job?.uses === undefined && job?.['timeout-minutes'] === undefined) {
      fail(`jobs.${id}`, 'has no timeout-minutes');
    }
    if (job?.uses !== undefined) {
      checkUses(job.uses, trailingText(document, source, [...path, 'uses']), pins, (message) =>
        fail(`jobs.${id}.uses`, message));
    }

    for (const [index, step] of (job?.steps ?? []).entries()) {
      const place = `jobs.${id}.steps[${index}]`;
      if (String(step?.run ?? '').includes('${{')) {
        fail(`${place}.run`, 'contains ${{ }}; pass the value through env');
      }
      if (step?.uses === undefined) continue;

      const trailing = trailingText(document, source, [...path, 'steps', index, 'uses']);
      checkUses(step.uses, trailing, pins, (message) => fail(`${place}.uses`, message));
      if (
        String(step.uses).startsWith('actions/checkout@') &&
        String(step.with?.['persist-credentials']) !== 'false'
      ) {
        fail(place, 'checkout does not set persist-credentials: false');
      }
    }
  }
}

function checkPermissions(permissions, fail) {
  if (permissions === undefined) {
    fail('permissions', 'is missing at the top level');
    return;
  }
  const readOnly =
    typeof permissions === 'object' &&
    permissions !== null &&
    !Array.isArray(permissions) &&
    Object.entries(permissions).every(([scope, level]) => scope === 'contents' && level === 'read');
  if (!readOnly) fail('permissions', 'may only be contents: read or {} at the top level');
}

function checkTriggers(workflow, fail) {
  const { on } = workflow;
  const triggers =
    typeof on === 'string' ? [on] : Array.isArray(on) ? on : Object.keys(on ?? {});
  if (triggers.includes('pull_request_target')) {
    fail('on', 'pull_request_target is not allowed');
  }
  if (triggers.includes('pull_request') || triggers.includes('pull_request_target')) {
    checkSecrets(workflow, '', fail);
  }
}

function checkSecrets(value, place, fail) {
  if (typeof value === 'string') {
    if (/\bsecrets\s*[.[]/iu.test(value)) {
      fail(place, 'a pull request workflow must not read secrets');
    }
    return;
  }
  if (typeof value !== 'object' || value === null) return;

  for (const [key, child] of Object.entries(value)) {
    const childPlace = Array.isArray(value) ? `${place}[${key}]` : place ? `${place}.${key}` : key;
    if (key === 'secrets' && child === 'inherit') {
      fail(childPlace, 'a pull request workflow must not inherit secrets');
    }
    checkSecrets(child, childPlace, fail);
  }
}

function checkUses(uses, trailing, pins, fail) {
  const reference = String(uses);
  if (reference.startsWith('./')) return;

  const [action, sha = ''] = reference.split('@');
  if (!/^[0-9a-f]{40}$/u.test(sha)) {
    fail(`${reference} is not pinned to a 40-character lower-case commit SHA`);
    return;
  }
  if (!/^\s+# v\d+\.\d+\.\d+\s*$/u.test(trailing)) {
    fail(`${reference} is not followed by a # vX.Y.Z comment`);
  }

  const known = pins.get(action);
  if (known === undefined) pins.set(action, sha);
  else if (known !== sha) fail(`${action} is pinned to ${sha}, but elsewhere to ${known}`);
}

function trailingText(document, source, path) {
  let node = document.contents;
  for (const key of path) {
    node = node.get(key, true);
    if (isAlias(node)) node = node.resolve(document);
  }
  return source.slice(node.range[1]).split('\n')[0];
}

async function main() {
  const directory = resolve(root, 'docs/en/examples/files/workflows');
  const files = new Map();
  for (const entry of await readdir(directory)) {
    if (!entry.endsWith('.yml')) continue;
    files.set(entry, await readFile(resolve(directory, entry), 'utf8'));
  }

  const { checked } = validateWorkflows({ files });
  console.log(`Validated ${checked} example workflows.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
