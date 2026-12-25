---
title: Releases
description: Choose the correct Octoform documentation, understand compatibility, and trace immutable releases.
application_line: "1.0"
validated_application_version: "1.0.0"
---

# Releases

This site documents the Octoform `1.0` release line. The version selector uses
`MAJOR.MINOR`; exact package patches appear in the changelog and in
availability notices where behavior begins after the first patch in a line.
Separate immutable tags and GitHub Releases identify each approved editorial
publication of these pages.

<div class="octoform-grid" markdown>

<div class="octoform-card octoform-card--linked" markdown>

## Match a version

Understand product versions, publication revisions, aliases, stable URLs, and
the version selector.

[Read versioning and URLs](versioning.md)

</div>

<div class="octoform-card octoform-card--linked" markdown>

## Know what will not change

See which parts of Octoform keep working in every `1.x`, and how long older
versions are supported.

[Read the compatibility promise](compatibility.md)

</div>

<div class="octoform-card octoform-card--linked" markdown>

## Review patch changes

Identify the exact patch that introduced a fix, compatibility boundary, or
documentation clarification.

[Read the changelog](changelog.md)

</div>

<div class="octoform-card octoform-card--linked" markdown>

## Update safely

Review the changelog, select matching documentation, validate configuration,
produce a narrow plan, and retain a recovery path.

[Follow the update procedure](updating.md)

</div>

<div class="octoform-card octoform-card--linked" markdown>

## Verify publication

See the checks, immutable artifacts, tags, releases, aliases, and GitHub Pages
deployment produced from the default branch.

[Review publication guarantees](publication.md)

</div>

</div>

## Current compatibility

| Documentation | Compatible packages | Latest verified patch | Runtime |
| --- | --- | --- | --- |
| [`1.0`](versioning.md) | `1.0.x` subject to availability notices | [`1.0.0`](https://github.com/hector-ae21/octoform/releases/tag/v1.0.0) | Node.js 22 or newer |
| `0.9` (version selector) | `0.9.x`, [no longer supported](compatibility.md#older-versions) | [`0.9.1`](https://github.com/hector-ae21/octoform/releases/tag/v0.9.1) | Node.js 22 or newer |
| `0.8` (version selector) | `0.8.x`, no longer receiving documentation updates | [`0.8.1`](https://github.com/hector-ae21/octoform/releases/tag/v0.8.1) | Node.js 22 or newer |
| `0.7` (version selector) | `0.7.x`, no longer receiving documentation updates | [`0.7.0`](https://github.com/hector-ae21/octoform/releases/tag/v0.7.0) | Node.js 22 or newer |
| `0.6` (version selector) | `0.6.x`, no longer receiving documentation updates | [`0.6.0`](https://github.com/hector-ae21/octoform/releases/tag/v0.6.0) | Node.js 22 or newer |
| `0.5` (version selector) | `0.5.x`, no longer receiving documentation updates | [`0.5.2`](https://github.com/hector-ae21/octoform/releases/tag/v0.5.2) | Node.js 20 or newer |
| `0.4` (version selector) | `0.4.x`, no longer receiving documentation updates | [`0.4.1`](https://github.com/hector-ae21/octoform/releases/tag/v0.4.1) | Node.js 20 or newer |
| `0.3` (version selector) | `0.3.x`, no longer receiving documentation updates | [`0.3.2`](https://github.com/hector-ae21/octoform/releases/tag/v0.3.2) | Node.js 20 or newer |

The documentation of earlier lines stays published at its own path and in the
version selector; it is not removed when a newer line appears. Use the selector
when operating those lines. Within a line, a notice such as
**Available since 1.0.1** means that the surrounding behavior does not apply to
`1.0.0`. A new minor version gets documentation of its own.

## Moving from `0.9` to `1.0`

Configuration files, commands and scripts keep working. A program that uses the library may import a
function that is gone. The [update procedure](updating.md#updating-to-100) lists what to check.

## Moving from `0.8` to `0.9`

A configuration with a value of the wrong type, such as `'true'` or `yes` for a boolean, no longer
loads. Run `octoform config validate` before you update a job. The
[update procedure](updating.md#updating-to-090) lists what to check.

## Moving from `0.7` to `0.8`

Configuration files keep working. A script that uses the `members` commands may need one more
option. Make saved plans again. The [update procedure](updating.md#updating-to-080) lists what to
check.

## Moving from `0.6` to `0.7`

Configuration files keep working, and nothing new is managed until you declare it. Make saved
plans again. The [update procedure](updating.md#updating-to-070) lists what to check.

## Moving from `0.5` to `0.6`

Configuration files keep working. Node.js 22 is required, unattended runs need a flag to
remove anything, and the JSON output has a new shape. The
[update procedure](updating.md#updating-to-060) lists what to check.

## Moving from `0.5.1` to `0.5.2`

Upgrade if a configuration gives an
[organization role](../configuration/roles.md#authoritative-and-its-two-guards)
to teams with `authoritative: true` and lists no users. `0.5.1` can revoke that
role from the account the run uses.

An unchanged configuration can plan something different: an authoritative list
that names nobody is now blocked and the run exits `4`, and some changes that
came back on every run are gone. The
[update procedure](updating.md#updating-to-052) says what to check.

Coming from `0.5.0`, read the next section too.

## Moving from `0.5.0` to `0.5.1`

An unchanged configuration can plan new changes. Before the first apply:

1. **Expect organization changes.** `0.5.0` validated an
   [`organization` block](../configuration/organization.md) and never applied
   it. `0.5.1` plans it, so settings declared months ago can appear now.
2. **Expect inherited grants and values.** `access` and `properties` now
   [combine across layers](../configuration/document-composition.md#how-layers-combine),
   and an empty block no longer cancels what it inherits. If a repository was
   relying on that to drop a grant, cancel the entry with `null` or revoke it
   with `none`.
3. **Discard saved plans.** A file saved by `0.5.0` is refused.
4. **Check scripts that branch on exit codes or parse JSON.** An unreadable
   repository exits `4`, an unexpected error exits `5`, and a run over several
   owners prints one JSON document. See
   [exit codes](../commands/execution-contract.md#exit-codes) and
   [JSON output](../commands/execution-contract.md#json-output).
5. **Check the rulesets `0.5.0` updated.** Rule parameters Octoform does not
   model, and the application a required check was bound to, could be lost. They
   are not restored automatically.

Then run `octoform plan` and read every change. The
[changelog](changelog.md) lists every fix.

## Moving from `0.4` to `0.5`

Existing configuration files keep working. Read
[what changed in `0.5.0`](../reference/index.md#what-changed-in-050) as well as
the section above before the first apply: two exported shapes moved, and
several fixes change what a run does to a file you have not edited.

If you have ever run `properties sync`, check each definition's description,
default value and editor setting. Earlier releases reset all three on every
run.

## Release records

- [Documentation publications](https://github.com/hector-ae21/octoform-docs/releases)
  record each approved source revision and the Octoform version it documents.
- [Application changelog](https://github.com/hector-ae21/octoform/blob/v1.x/CHANGELOG.md)
  records Octoform behavior changes and upgrade notes.
- [npm package versions](https://www.npmjs.com/package/@hector21/octoform?activeTab=versions)
  identify immutable published application artifacts.
- The [1.0.0 SHA-256 manifest][checksums] verifies the generated references
  attached to the latest application Release.

[checksums]: https://github.com/hector-ae21/octoform/releases/download/v1.0.0/SHA256SUMS
