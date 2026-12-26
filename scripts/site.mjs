import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { availableParallelism } from 'node:os';
import { extname, join, normalize, relative, sep } from 'node:path';

const TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

/** How many items are worked on at once: one per processor, within what a browser and a remote host accept. */
export const CONCURRENCY = Math.min(Math.max(availableParallelism(), 2), 8);

/**
 * Works through a list with a fixed number of workers and returns the results in the order of the list.
 *
 * @template Item, Result
 * @param {Item[]} items
 * @param {() => Promise<{visit: (item: Item) => Promise<Result>, close?: () => Promise<void>}>} open
 *   Creates one worker.
 * @returns {Promise<Result[]>}
 */
export async function inParallel(items, open) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
    const worker = await open();
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await worker.visit(items[index]);
    }
    await worker.close?.();
  }));
  return results;
}

/**
 * Lists the pages of a built site as URL paths, without the error page.
 *
 * @param {string} directory
 * @returns {string[]}
 */
export function sitePages(directory) {
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name === 'index.html')
    .map((entry) => relative(directory, entry.parentPath).split(sep).join('/'))
    .map((path) => (path ? `/${path}/` : '/'))
    .sort();
}

/**
 * Serves a directory on a free local port.
 *
 * @param {string} directory
 * @returns {Promise<{origin: string, close: () => Promise<void>}>}
 */
export async function serveSite(directory) {
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
    let file = join(directory, normalize(path).replace(/^(\.\.[/\\])+/u, ''));
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!file.startsWith(join(directory)) || !existsSync(file) || !statSync(file).isFile()) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(response);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return {
    origin: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((done, fail) => server.close((error) => (error ? fail(error) : done()))),
  };
}
