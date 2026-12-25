---
title: Publication guarantees
description: How an approved change of the documentation safely updates the edition of its major version.
---

# Publication guarantees

Every approved revision reaching the default `v1.x` branch is published
automatically after the pull-request verification gate has passed. Publication
does not require a separate `main` branch or an npm release.

## Verification gate

The workflow rejects publication unless all required checks pass:

- Markdown and spelling validation.
- Publication-identity and deployment tests.
- Deterministic local PlantUML rendering.
- Exact example parsing with the pinned Octoform patch.
- Credential-pattern scanning.
- Strict MkDocs build and HTML validation.
- Internal, anchor, and external link validation.
- Runtime privacy checks for external resources.
- Navigation, direct-download, responsive, and WCAG 2.2 AA checks.

## Resolve three identities

The workflow reads the exact Octoform dependency from `package.json`. That
complete version is the reproducible validation target. Its major version names
the edition, such as `1.x`, which is the Mike version, the selector entry and the
canonical public path.

Independently, the workflow finds documentation tags with the same `MAJOR.MINOR`. It
reuses a tag already assigned to the same commit or increments the latest
editorial patch for a new source revision. Prerelease, build-metadata, and
incomplete package or publication versions are rejected.

An older tagged commit can be verified again, but it cannot replace the
current edition or move aliases backwards.

## Publication sequence

1. Read the exact package version and derive its edition.
2. Validate source identity, examples, diagrams, generated site, links,
   privacy, interaction, and accessibility.
3. Create an annotated publication tag naming the editorial revision,
   edition, and exact validation version.
4. Deploy the edition with Mike, and update the redirects of exact versions,
   `latest`, and `stable`.
5. Hide from the selector every older version except the last one of its major
   version. Their pages are not touched.
6. Validate the pushed Pages tree, deploy it, and verify the edition, the
   redirects and the older versions over HTTPS.
7. Create a GitHub Release for the immutable documentation publication tag.

The source tag remains immutable. The edition changes with each version of its
major version. What is new must be recorded in the [changelog](changelog.md) and
carry an availability notice on its page. A change that breaks what worked starts
a new edition.

The [release pipeline architecture](../architecture/delivery/release-pipelines.md)
shows the relationship between package and documentation publication.
