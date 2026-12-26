# Contributing

Thank you for improving Octoform's documentation. Contributions should make a
reader more successful at evaluating, configuring, operating, automating,
securing, troubleshooting, or contributing to the product.

## Content contract

- Describe released, version-specific behavior unless a page is explicitly a roadmap.
- Lead with the reader's goal and use product language.
- Change both languages together. A Spanish page keeps the code blocks and the
  anchors of its English page, addresses the reader as `tú` and leaves code,
  options, keys and command output as they are.
- State prerequisites, permissions, scope, expected plan, result, and recovery for procedures.
- Never include real tokens, private repository data, or identifiable production examples.
- Do not expose private planning or development context in public content.
- Keep architectural rationale in public architecture or decision records when it benefits users and contributors.

## Development setup

Use Python 3.13, Node.js 24, and Docker. Dependencies and the PlantUML container
digest are exact so local and CI builds render the same content.

=== "macOS and Linux"

    ```bash
    python3.13 -m venv .venv
    .venv/bin/python -m pip install --require-hashes -r requirements.lock
    npm ci
    npm run render:diagrams
    .venv/bin/mkdocs serve
    ```

=== "PowerShell"

    ```powershell
    py -3.13 -m venv .venv
    .venv\Scripts\python -m pip install --require-hashes -r requirements.lock
    npm ci
    npm run render:diagrams
    .venv\Scripts\mkdocs serve
    ```

## Verification

```console
npm run verify
```

The command checks Markdown, spelling, every example against the exact published
Octoform package, PlantUML sources and generated SVG, a strict MkDocs build,
generated HTML, internal and external links, external runtime resources,
representative WCAG 2.2 AA accessibility, and common secret patterns. It must
finish without rewriting tracked sources.

## Versioning

The published site has one edition per Octoform major version, such as `/1.x/`.
Every merge to the default `v1.x` branch creates an immutable publication tag and
GitHub Release, and updates that edition in place. The tag shares the
`MAJOR.MINOR` of the documented version; its patch advances independently of the
npm package. A page about something that arrived after `1.0.0` carries an
`Available since` notice, and the version gets a row in
[what each version brings](docs/en/releases/index.md). For an earlier
snapshot of the text, use its publication tag. See
[versioning and URLs](docs/en/releases/versioning.md).

## Pull requests

Use a focused branch from `v1.x`. The pull-request workflow builds and uploads
an isolated preview artifact; it cannot deploy the public site. Include the
application issue or release that establishes any behavior you document.
