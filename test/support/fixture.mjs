import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

/**
 * Creates a temporary directory holding the given files, removed after the test.
 *
 * @param {{after: (hook: () => void) => void}} context Test context.
 * @param {Record<string, string>} files Content keyed by relative path.
 * @returns {string}
 */
export function fixture(context, files) {
  const directory = mkdtempSync(join(tmpdir(), 'octoform-docs-'));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(directory, path)), { recursive: true });
    writeFileSync(join(directory, path), content);
  }
  return directory;
}
