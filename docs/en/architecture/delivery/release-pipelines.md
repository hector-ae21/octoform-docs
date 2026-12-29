---
title: Release pipelines
description: Understand immutable Octoform package releases, documentation publications, and the deployment of each edition.
---

# Release pipelines

Application and documentation publication are automated but remain distinct.
The exact package version identifies an immutable executable. The documentation
publication tag identifies an editorial source revision, while Mike exposes
the edition of the major version that the revision describes.

## Application release

<div class="site-diagram" role="region" aria-label="Scrollable UML application release sequence diagram" tabindex="0" markdown>

![UML sequence diagram of an application release: reviewed merge, checked and tagged version, executables built for each platform, trusted publishing to npm, a GitHub Release and the container image](../../../assets/diagrams/release-pipelines.svg){ width="924" height="654" }

</div>

[Open the PlantUML source](../../../assets/diagrams/sources/release-pipelines.puml)

The full verification runs on every pull request, on Node.js 22, 24 and 26. A
reviewed merge to the version branch then checks the release metadata and creates
an annotated tag. The release workflow starts on that tag: it checks that the tag
matches the package version, that the version was not published from another
commit, and that the generated reference files are current. It then builds and
tries the executable of each system and processor on a runner of its own; all of
them have to succeed before anything is published. It publishes to npm through
OIDC trusted publishing with provenance, creates the GitHub Release, and attaches
the executables and the reference files with their checksums. After npm, it
builds the image for `linux/amd64` and `linux/arm64` and pushes it to GitHub
Container Registry and then to Docker Hub.

## Documentation release

<div class="site-diagram" role="region" aria-label="Scrollable UML documentation release sequence diagram" tabindex="0" markdown>

![UML sequence diagram of a documentation release: reviewed merge, verification, publication tag, versioned deployment to Pages and address check](../../../assets/diagrams/documentation-release-pipeline.svg){ width="841" height="582" }

</div>

[Open the PlantUML source](../../../assets/diagrams/sources/documentation-release-pipeline.puml)

Every reviewed revision reaching the default `v1.x` branch is verified and
receives a complete immutable publication tag. That editorial patch advances
independently within the documented Octoform `MAJOR.MINOR`. Mike deploys
the edition, such as `1.x`, and not the exact package version or editorial tag. It updates
`latest` and `stable` only after successful verification and deployment.

For example, publication tag `v1.0.6` can update the public `1.x` edition with
text checked against Octoform `1.0.1`.

See [Releases](../../releases/index.md) for the reader-facing version contract.
