import { copyFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

/**
 * Copies the error page of the edition that `latest` points to to the root of the
 * Pages tree, which is the only `404.html` GitHub Pages serves.
 *
 * @param {string} directory Pages tree prepared for publication.
 * @returns {Promise<string>} The edition the page comes from.
 */
export async function publishErrorPage(directory) {
  const edition = await publishedEdition(directory);
  await copyFile(resolve(directory, edition, '404.html'), resolve(directory, '404.html'));
  return edition;
}

/**
 * Requires the root error page to be the one of the edition that `latest` points to.
 *
 * @param {string} directory Pages tree prepared for publication.
 */
export async function validateErrorPage(directory) {
  const edition = await publishedEdition(directory);
  const [root, current] = await Promise.all(
    [resolve(directory, '404.html'), resolve(directory, edition, '404.html')].map((path) => readFile(path, 'utf8')),
  );
  if (root !== current) throw new Error(`The root error page is not the one of ${edition}`);
}

/**
 * Verifies that missing addresses of the public site answer 404 with the error
 * page of the edition that `latest` points to, waiting for it to appear.
 *
 * @param {{baseUrl: string, request?: typeof fetch, attempts?: number}} input
 */
export async function verifyErrorPage({ baseUrl, request = fetch, attempts = 12 }) {
  const base = new URL(baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);

  async function read(path, status, expected) {
    const url = new URL(path, base);
    let failure;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        const response = await request(url, { redirect: 'manual' });
        const content = await response.text();
        if (response.status !== status) failure = new Error(`${url} returned HTTP ${response.status}`);
        else if (expected !== undefined && content !== expected) failure = new Error(`${url} does not serve the error page`);
        else return content;
      } catch (error) {
        failure = error;
      }
      if (attempt < attempts) await delay(Math.min(attempt * 5_000, 30_000));
    }
    throw failure;
  }

  const edition = latestEdition(JSON.parse(await read('versions.json', 200)));
  const page = await read(`${edition}/404.html`, 200);
  await read('missing/deep/page/', 404, page);
  await read(`${edition}/missing/`, 404, page);
}

async function publishedEdition(directory) {
  return latestEdition(JSON.parse(await readFile(resolve(directory, 'versions.json'), 'utf8')));
}

function latestEdition(versions) {
  const current = versions.find((entry) => entry.aliases.includes('latest'));
  if (!current) throw new Error('versions.json does not define the latest alias');
  return current.version;
}

async function main() {
  const [directory] = process.argv.slice(2);
  if (!directory) throw new Error('Usage: error-page PAGES_DIRECTORY');
  console.log(`Published the error page of ${await publishErrorPage(directory)} at the root.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
