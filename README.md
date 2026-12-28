# Octoform documentation

[![Documentation CI](https://img.shields.io/github/actions/workflow/status/hector-ae21/octoform-docs/pull-request.yml?branch=v1.x&logo=github&label=docs)](https://github.com/hector-ae21/octoform-docs/actions/workflows/pull-request.yml)
[![Material for MkDocs](https://img.shields.io/badge/Material_for_MkDocs-9.8.3-526cfe?logo=materialformkdocs)](https://squidfunk.github.io/mkdocs-material/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Source for the professional, versioned documentation of
[Octoform](https://github.com/hector-ae21/octoform), a declarative plan/apply
governance tool for GitHub repositories.

The published site is available at
<https://hector-ae21.github.io/octoform-docs/>. The site has one edition per
Octoform major version, such as `1.x`. Publication tags share the
`MAJOR.MINOR` of the version they describe, while their patch number advances independently of the package.
Every publication identifies the exact application patch it was validated
against.

## Local development

Prerequisites:

- Python 3.13
- Node.js 24
- Docker, for the digest-pinned PlantUML renderer

```console
python -m venv .venv
.venv/bin/python -m pip install --require-hashes -r requirements.lock
npm ci
npm run render:diagrams
.venv/bin/mkdocs serve
```

On Windows PowerShell, replace `.venv/bin/` with `.venv/Scripts/`.

The Node toolchain installs the exact documented Octoform release and validates
every published configuration example against its real parser. Run every
deterministic check with:

```console
npm run verify
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for content requirements, versioning,
security boundaries, and the pull-request workflow.

Every revision merged into the default `v1.x` branch passes the complete verification suite,
receives the next immutable editorial publication tag and GitHub Release, and
updates the edition of its major version in place. Exact versions redirect to their
edition; `latest` and `stable` move only with the highest one.

## Languages

The English pages are under `docs/en/` and publish at the root of the edition.
The Spanish pages are under `docs/es/`, with the same file names, and publish
under `es/`. A page without a translation is shown in English with a notice.

An English address opens the Spanish page for a browser that prefers Spanish; a
choice made in the language menu wins and holds for every site under
`hector-ae21.github.io`.

## Privacy

The site has no analytics, advertising, cookie banner, remote font request, or
third-party diagram renderer. The fonts are served by the site itself, as listed
in the [third-party notices](THIRD_PARTY_NOTICES.md), and PlantUML diagrams are
rendered locally to static SVG during verification.

## License

Documentation source and supporting code are available under the
[MIT License](LICENSE).
