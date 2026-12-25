const COMPLETE_VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const DOCUMENTATION_VERSION = /^(0|[1-9]\d*)\.(x|0|[1-9]\d*)$/;

/**
 * Parses a complete stable semantic version.
 *
 * @param {string} value Version without a `v` prefix.
 * @param {string} [label] Value name used in validation errors.
 * @returns {{major: number, minor: number, patch: number, version: string}}
 */
export function parseCompleteVersion(value, label = 'Version') {
  const match = COMPLETE_VERSION.exec(value ?? '');
  if (!match) {
    throw new Error(`${label} must be a complete stable MAJOR.MINOR.PATCH version`);
  }
  const [, major, minor, patch] = match;
  return {
    major: Number(major),
    minor: Number(minor),
    patch: Number(patch),
    version: `${major}.${minor}.${patch}`,
  };
}

/**
 * Parses a published documentation version: a `MAJOR.x` edition or a
 * `MAJOR.MINOR` release line. An edition ranks above every line of its major,
 * so its `minor` is `Infinity`.
 *
 * @param {string} value Documentation version without a `v` prefix.
 * @param {string} [label] Value name used in validation errors.
 * @returns {{major: number, minor: number, edition: boolean, version: string}}
 */
export function parseDocumentationVersion(value, label = 'Documentation version') {
  const match = DOCUMENTATION_VERSION.exec(value ?? '');
  if (!match) throw new Error(`${label} must be a MAJOR.x edition or a MAJOR.MINOR release line`);
  const [, major, minor] = match;
  const edition = minor === 'x';
  return {
    major: Number(major),
    minor: edition ? Number.POSITIVE_INFINITY : Number(minor),
    edition,
    version: `${major}.${minor}`,
  };
}

/**
 * Tells whether no published documentation version is higher than the given
 * one. Versions compare numerically by MAJOR and then MINOR, with the `MAJOR.x`
 * edition above every line of its major. Other records are ignored.
 *
 * @param {Array<{version?: unknown}>} entries Mike version records.
 * @param {string} documentationVersion Documentation version being published.
 * @returns {boolean}
 */
export function isHighestLine(entries, documentationVersion) {
  if (!Array.isArray(entries)) throw new Error('Mike versions must be an array');
  const line = parseDocumentationVersion(documentationVersion);
  return entries.every((entry) => {
    if (typeof entry?.version !== 'string' || !DOCUMENTATION_VERSION.test(entry.version)) return true;
    const published = parseDocumentationVersion(entry.version);
    return published.major < line.major ||
      (published.major === line.major && published.minor <= line.minor);
  });
}

/**
 * Returns the documentation edition of an application version: `MAJOR.x` from
 * `1.0.0` on and the `MAJOR.MINOR` release line below it.
 *
 * @param {string} version Complete stable application version.
 * @returns {string}
 */
export function documentationEdition(version) {
  const { major, minor } = parseCompleteVersion(version, 'Octoform version');
  return major === 0 ? `${major}.${minor}` : `${major}.x`;
}

/**
 * Plans the publication of the edition that documents an application version.
 * The aliases are the application's `MAJOR.MINOR` and `MAJOR.MINOR.PATCH` plus
 * those the edition already has, without the edition name itself or any name
 * that another published directory owns. `latest` and `stable` are not included: they belong to the
 * publication only when `highest` is true.
 *
 * @param {Array<{version?: unknown, aliases?: unknown}>} entries Mike version records.
 * @param {string} applicationVersion Complete stable application version.
 * @returns {{edition: string, title: string, aliases: string[], highest: boolean}}
 */
export function planEditionPublication(entries, applicationVersion) {
  if (!Array.isArray(entries)) throw new Error('Mike versions must be an array');
  const { major, minor, version } = parseCompleteVersion(applicationVersion, 'Octoform version');
  const edition = documentationEdition(version);
  const versionAlias = new RegExp(`^${major}\\.(?:0|[1-9]\\d*)(?:\\.(?:0|[1-9]\\d*))?$`, 'u');
  const current = entries.find((entry) => entry?.version === edition);
  const owned = new Set(entries
    .filter((entry) => entry && entry.version !== edition)
    .flatMap((entry) => [entry.version, ...(entry.aliases ?? [])]));
  const aliases = [...new Set([...(current?.aliases ?? []), `${major}.${minor}`, version])]
    .filter((alias) => alias !== edition && versionAlias.test(alias) && !owned.has(alias))
    .sort((left, right) => left.localeCompare(right, 'en', { numeric: true }));
  return {
    edition,
    title: `${edition} (${version})`,
    aliases,
    highest: isHighestLine(entries, edition),
  };
}

/**
 * Lists the changes that leave the version selector with one visible entry per
 * major: its highest version. A visible `MAJOR.MINOR` line of an older major is
 * also titled as the unsupported end of that major, named after its highest
 * patch alias. Records that already match produce no change.
 *
 * @param {Array<{version: string, title?: string, aliases?: string[], properties?: {hidden?: boolean}}>} entries
 *   Mike version records.
 * @returns {{version: string, property: 'hidden' | 'title', value: boolean | string}[]}
 */
export function planVersionPresentation(entries) {
  if (!Array.isArray(entries)) throw new Error('Mike versions must be an array');
  const highest = new Map();
  for (const entry of entries) {
    if (!DOCUMENTATION_VERSION.test(entry.version)) continue;
    const parsed = parseDocumentationVersion(entry.version);
    const known = highest.get(parsed.major);
    if (!known || parsed.minor > known.minor) highest.set(parsed.major, { ...parsed, entry });
  }
  const newestMajor = Math.max(...highest.keys());
  const shown = new Map([...highest.values()].map((line) => [line.entry, line]));

  const changes = [];
  for (const entry of entries) {
    const line = shown.get(entry);
    const hidden = !line;
    if (Boolean(entry.properties?.hidden) !== hidden) {
      changes.push({ version: entry.version, property: 'hidden', value: hidden });
    }
    if (!line || line.edition || line.major === newestMajor) continue;
    const prefix = `${entry.version}.`;
    const patches = (entry.aliases ?? [])
      .filter((alias) => alias.startsWith(prefix) && COMPLETE_VERSION.test(alias))
      .map((alias) => Number(alias.slice(prefix.length)));
    if (patches.length === 0) continue;
    const title = `${line.major}.x (${prefix}${Math.max(...patches)}, no longer supported)`;
    if (entry.title !== title) changes.push({ version: entry.version, property: 'title', value: title });
  }
  return changes;
}

/**
 * Returns the compatibility line for a complete semantic version.
 *
 * @param {string} version Complete stable semantic version.
 * @returns {string}
 */
export function releaseLine(version) {
  const parsed = parseCompleteVersion(version);
  return `${parsed.major}.${parsed.minor}`;
}

/**
 * Parses Git tag references, peeling annotated tags to their source commits.
 *
 * @param {string} output Tab-separated `git for-each-ref` output.
 * @returns {{name: string, target: string}[]}
 */
export function parseTagReferences(output) {
  return output.split(/\r?\n/u).filter(Boolean).map((line) => {
    const [name, peeledTarget, directTarget] = line.split('\t');
    if (!name || !(peeledTarget || directTarget)) throw new Error('Invalid Git tag reference');
    return { name, target: peeledTarget || directTarget };
  });
}

/**
 * Resolves the immutable publication assigned to a documentation source commit.
 * `publishDocumentationLine` is true only for the highest publication of the
 * application's major, the one allowed to replace its edition.
 *
 * @param {{applicationVersion: string, allTags: string[], commitTags: string[]}} input
 * @returns {{applicationVersion: string, applicationLine: string, publicationVersion: string, publicationTag: string, reused: boolean, publishDocumentationLine: boolean}}
 */
export function resolveDocumentationRelease({ applicationVersion, allTags, commitTags }) {
  const application = parseCompleteVersion(applicationVersion, 'Octoform version');
  const applicationLine = `${application.major}.${application.minor}`;
  const parseTag = (tag) => {
    if (!tag.startsWith('v')) return undefined;
    try {
      return { tag, ...parseCompleteVersion(tag.slice(1), 'Documentation tag') };
    } catch {
      return undefined;
    }
  };
  const existing = [...new Set(allTags)].map(parseTag).filter(Boolean);
  const onCommit = [...new Set(commitTags)].map(parseTag).filter(Boolean);
  const linePatches = existing
    .filter(({ major, minor }) => major === application.major && minor === application.minor)
    .map(({ patch }) => patch);
  const isHighestOfMajor = ({ minor, patch }) => existing
    .filter(({ major }) => major === application.major)
    .every((other) => other.minor < minor || (other.minor === minor && other.patch <= patch));
  if (onCommit.length > 1) {
    throw new Error('A documentation source commit cannot have multiple release tags');
  }
  if (onCommit.length === 1) {
    const current = onCommit[0];
    if (!existing.some(({ tag }) => tag === current.tag)) {
      throw new Error(`Commit tag ${current.tag} is missing from the repository tag set`);
    }
    if (`${current.major}.${current.minor}` !== applicationLine) {
      throw new Error(
        `Existing documentation tag ${current.tag} does not match Octoform release line ${applicationLine}`,
      );
    }
    return {
      applicationVersion: application.version,
      applicationLine,
      publicationVersion: current.version,
      publicationTag: current.tag,
      reused: true,
      publishDocumentationLine: isHighestOfMajor(current),
    };
  }
  const patch = linePatches.length === 0 ? 0 : Math.max(...linePatches) + 1;
  if (!Number.isSafeInteger(patch)) {
    throw new Error(`Documentation publication patch overflow for ${applicationLine}`);
  }
  const publicationVersion = `${applicationLine}.${patch}`;
  return {
    applicationVersion: application.version,
    applicationLine,
    publicationVersion,
    publicationTag: `v${publicationVersion}`,
    reused: false,
    publishDocumentationLine: isHighestOfMajor({ minor: application.minor, patch }),
  };
}
