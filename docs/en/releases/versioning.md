---
title: Versioning and URLs
description: How one edition of the documentation covers every Octoform 1.x version, and which addresses stay the same.
---

# Versioning and URLs

There is one edition of this documentation for each major version of Octoform. The `1.x` edition describes the newest `1.x`
and grows with it.

## One edition for each major version

A minor version adds something and [breaks nothing](compatibility.md), so it does not need a copy of every page. The page of what is
new says from which version it works:

> **Available since 1.2.0**

With an older `1.x` installed, skip what is marked as newer, or update.

A change that breaks what worked waits for `2.0`, which will have an edition of its own.

## Find what a version contains

- [What each version brings](index.md#what-each-version-brings): one line for each version.
- [Changelog of `1.x`](changelog.md): every change, by exact version.
- [Changelog of `0.x`](changelog-0.x.md): the versions before `1.0`.

## Addresses

| Address | What it opens | Does it change? |
| --- | --- | --- |
| `/octoform-docs/1.x/` | The documentation of the newest `1.x` | It is updated with each version |
| `/octoform-docs/latest/` and `/octoform-docs/stable/` | The newest edition | They move to a new major version |
| An exact version, such as `/octoform-docs/1.0.1/` | A redirect to its edition | No |
| `/octoform-docs/1.0/` | The documentation published with `1.0.0` | Frozen |
| `/octoform-docs/0.9/`, and down to `/octoform-docs/0.3/` | The documentation of that version | Frozen |

Link to `/1.x/` from your own documents. Frozen editions show a notice that leads to the current one.

## The text as it was on a date

Each approved change of this documentation gets a tag and a GitHub Release in
[its repository](https://github.com/hector-ae21/octoform-docs/releases). The tag starts with the `MAJOR.MINOR` of the version it describes, and its
last number counts the publications. It is not the version of the package: publication `v1.0.6` can describe Octoform
`1.0.1`. The title of the Release says which one.

For an audit, record that tag and the exact version of the package.
