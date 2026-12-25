import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const docsDirectory = fileURLToPath(new URL('../docs/', import.meta.url));

test('every documentation page has a valid header with a title and a description', () => {
  const pages = readdirSync(docsDirectory, { recursive: true })
    .filter((path) => path.endsWith('.md'))
    .map((path) => resolve(docsDirectory, path));
  assert.notEqual(pages.length, 0);

  const failures = pages.flatMap((page) => {
    const problem = findHeaderProblem(readFileSync(page, 'utf8'));
    return problem ? [`${relative(docsDirectory, page)}: ${problem}`] : [];
  });
  assert.deepEqual(failures, [], `Invalid page headers:\n${failures.join('\n')}`);
});

test('rejects an unquoted colon in a title', () => {
  const page = '---\ntitle: ADR-001: Omission means unmanaged\n---\n';
  assert.match(findHeaderProblem(page), /^header is not valid YAML/u);
});

function findHeaderProblem(source) {
  const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(source);
  if (!header) return 'header is missing';

  let fields;
  try {
    fields = parse(header[1]);
  } catch (error) {
    return `header is not valid YAML (${error.message.split('\n')[0]})`;
  }

  const missing = ['title', 'description'].filter((name) => (
    typeof fields?.[name] !== 'string' || fields[name].trim() === ''
  ));
  return missing.length > 0 ? `missing non-empty string ${missing.join(' and ')}` : null;
}
