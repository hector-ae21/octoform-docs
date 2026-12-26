import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const pages = (language) =>
  readdirSync(resolve('docs', language), { recursive: true })
    .filter((path) => path.endsWith('.md'))
    .map((path) => path.replaceAll('\\', '/'))
    .sort();

const read = (language, page) => readFileSync(resolve('docs', language, page), 'utf8').replaceAll('\r\n', '\n');

const codeBlocks = (source) =>
  [...source.matchAll(/^([ \t]*)```[^\n]*\n[\s\S]*?^\1```$/gmu)].map(([block, indent]) =>
    block.split('\n').map((line) => line.slice(indent.length)).join('\n'),
  );

test('every English page has a Spanish one and no other exists', () => {
  assert.deepEqual(pages('es'), pages('en'));
});

test('a translation keeps the code blocks of its English page', () => {
  const different = pages('en').filter(
    (page) => JSON.stringify(codeBlocks(read('en', page))) !== JSON.stringify(codeBlocks(read('es', page))),
  );
  assert.deepEqual(different, []);
});
