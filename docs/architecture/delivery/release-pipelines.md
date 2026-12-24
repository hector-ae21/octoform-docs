---
title: Release pipelines
description: Understand immutable Octoform package releases, documentation publications, and release-line Pages deployment.
---

# Release pipelines

Application and documentation publication are automated but remain distinct.
The exact package version identifies an immutable executable. The documentation
publication tag identifies an editorial source revision, while Mike exposes
the compatible `MAJOR.MINOR` line described by that revision.

## Application release

<div class="octoform-diagram" role="region" aria-label="Scrollable UML application release sequence diagram" tabindex="0" markdown>

![UML sequence diagram of an application release: a reviewed merge to the version branch, a checked and tagged version, trusted publishing to npm, and a GitHub Release with the reference files](../../assets/diagrams/release-pipelines.svg)

</div>

[Open the PlantUML source](../../assets/diagrams/sources/release-pipelines.puml)

The full verification runs on every pull request, on Node.js 20, 22 and 24. A
reviewed merge to the version branch then checks the release metadata and creates
an annotated tag. The release workflow starts on that tag: it checks that the tag
matches the package version, that the version was not published from another
commit, and that the generated reference files are current. It publishes to npm
through OIDC trusted publishing with provenance, creates the GitHub Release, and
attaches the reference files with their checksums.

## Documentation release

<div class="octoform-diagram" role="region" aria-label="Scrollable UML documentation release sequence diagram" tabindex="0" markdown>

![UML sequence diagram of a documentation release: a reviewed merge to the default branch, verification, a publication tag, a versioned deployment to GitHub Pages, and a check of the published addresses](../../assets/diagrams/documentation-release-pipeline.svg)

</div>

[Open the PlantUML source](../../assets/diagrams/sources/documentation-release-pipeline.puml)

Every reviewed revision reaching the default `v0.x` branch is verified and
receives a complete immutable publication tag. That editorial patch advances
independently within the documented Octoform `MAJOR.MINOR` line. Mike deploys
the release line—not the exact package patch or editorial tag—and updates
`latest` and `stable` only after successful verification and deployment.

For example, publication tag `v0.5.25` can update the public `0.5`
documentation while the build remains pinned to Octoform `0.5.2`.

See [Releases](../../releases/index.md) for the reader-facing version contract.
