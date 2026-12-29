---
title: Releases
description: What each Octoform version brings, which versions are supported, and where the documentation of older versions is.
application_line: "1.x"
validated_application_version: "1.6.0"
---

# Releases

This documentation covers every Octoform `1.x`. A setting or a command that arrived after `1.0.0` says so with
**Available since**, followed by the version. What has no such notice works in all of `1.x`.

## What each version brings

| Version | In one sentence | What is new |
| --- | --- | --- |
| [`1.6.0`](changelog.md#160-2026-12-29) | Help by default | Without arguments, `octoform` [prints its help](../commands/execution-contract.md#exit-codes) and exits `0` |
| [`1.5.2`](changelog.md#152-2026-12-29) | Safer migration | Fix. [`config migrate --write`](../commands/config.md#config-migrate) writes nothing when it cannot check the files with `git` |
| [`1.5.1`](changelog.md#151-2026-12-29) | Linux executables | Fix. Those of `1.5.0` needed `libatomic`, which many systems do not have, and [did not start there](../getting-started/installation.md#linux-executables) |
| [`1.5.0`](changelog.md#150-2026-12-29) | Without Node.js | [Executables and a container image](../getting-started/installation.md). The Linux executables needed `libatomic` |
| [`1.4.0`](changelog.md#140-2026-12-29) | AI scans and Dependabot runners | [AI scans](../configuration/security-settings.md#ai-scans) of repositories and organizations, and the [Dependabot runner](../configuration/security-settings.md#dependabot-runner) |
| [`1.3.2`](changelog.md#132-2026-12-28) | Safer library calls | Fix. The library refuses a [`concurrency`](../reference/index.md#what-changed-in-132) that is not a positive integer, and exports `StoppedError` and `RateLimitError` |
| [`1.3.1`](changelog.md#131-2026-12-28) | Safer requests | Security fix. A request that would reach [another address](../configuration/index.md#names-and-paths) is refused |
| [`1.3.0`](changelog.md#130-2026-12-25) | Automate | The [Octoform Action](../automation/octoform-action.md), and [saved plans](../reference/index.md#what-changed-in-130) from the library |
| [`1.2.0`](changelog.md#120-2026-12-25) | Who may run workflows | [Actions policies](../configuration/actions-policies.md) for repositories and organizations |
| [`1.1.0`](changelog.md#110-2026-12-25) | Start and understand | [`init`](../commands/init.md) writes a configuration from an account. [`inspect config --repo`](../commands/inspect.md#where-each-value-comes-from) says where each value comes from |
| [`1.0.1`](changelog.md#101-2026-12-25) | Correct plans | Fixes only. Update to it from `1.0.0` |
| [`1.0.0`](changelog.md#100-2026-12-25) | A stable contract | [What works keeps working](compatibility.md) in every `1.x` |
| [`0.x`](changelog-0.x.md) | How Octoform was built | [No longer supported](compatibility.md#older-versions) |

Run `octoform --version` to see which one you have.

## Find what you need

<div class="site-grid" markdown>

<div class="site-card site-card--linked" markdown>

## Match a version

Understand product versions, publication revisions, aliases, stable URLs, and
the version selector.

[Read versioning and URLs](versioning.md)

</div>

<div class="site-card site-card--linked" markdown>

## Know what will not change

See which parts of Octoform keep working in every `1.x`, and how long older
versions are supported.

[Read the compatibility promise](compatibility.md)

</div>

<div class="site-card site-card--linked" markdown>

## Review patch changes

Identify the exact patch that introduced a fix, compatibility boundary, or
documentation clarification.

[Read the changelog](changelog.md)

</div>

<div class="site-card site-card--linked" markdown>

## Update safely

Review the changelog, select matching documentation, validate configuration,
produce a narrow plan, and retain a recovery path.

[Follow the update procedure](updating.md)

</div>

<div class="site-card site-card--linked" markdown>

## Verify publication

See the checks, immutable artifacts, tags, releases, aliases, and GitHub Pages
deployment produced from the default branch.

[Review publication guarantees](publication.md)

</div>

</div>

## Documentation of older versions

The version selector shows one entry for `1.x` and one for `0.x`, which opens the last `0.x` version. The pages of each earlier version stay
at their address, for whoever still runs it:

| Version | Last patch | Brought | Node.js |
| --- | --- | --- | --- |
| [`1.0`](https://hector-ae21.github.io/octoform-docs/1.0/) | `1.0.0` | The first stable version. This documentation replaces it | 22 or newer |
| [`0.9`](https://hector-ae21.github.io/octoform-docs/0.9/) | `0.9.1` | Commands that edit the configuration | 22 or newer |
| [`0.8`](https://hector-ae21.github.io/octoform-docs/0.8/) | `0.8.1` | Operations, Codespaces and Copilot | 22 or newer |
| [`0.7`](https://hector-ae21.github.io/octoform-docs/0.7/) | `0.7.0` | Secrets, security settings, webhooks and Pages | 22 or newer |
| [`0.6`](https://hector-ae21.github.io/octoform-docs/0.6/) | `0.6.0` | GitHub Actions and environments | 22 or newer |
| [`0.5`](https://hector-ae21.github.io/octoform-docs/0.5/) | `0.5.2` | Organizations, teams and roles | 20 or newer |
| [`0.4`](https://hector-ae21.github.io/octoform-docs/0.4/) | `0.4.1` | Several accounts in one configuration | 20 or newer |
| [`0.3`](https://hector-ae21.github.io/octoform-docs/0.3/) | `0.3.2` | Repositories of one account | 20 or newer |

## Release records

- [Documentation publications](https://github.com/hector-ae21/octoform-docs/releases)
  record each approved source revision and the Octoform version it documents.
- [Application changelog](https://github.com/hector-ae21/octoform/blob/v1.x/CHANGELOG.md)
  records Octoform behavior changes and upgrade notes.
- [npm package versions](https://www.npmjs.com/package/@hector21/octoform?activeTab=versions)
  identify immutable published application artifacts.
- The [1.6.0 SHA-256 manifest][checksums] verifies the generated references
  attached to the latest application Release.

[checksums]: https://github.com/hector-ae21/octoform/releases/download/v1.6.0/SHA256SUMS
