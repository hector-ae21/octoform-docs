---
title: Deployment view
description: Where Octoform 1.x runs, which machines and services it talks to, and which files, credentials and protocols each connection uses.
---

# Deployment view

Octoform is a Node.js package. It is installed where it runs, on a workstation
or a CI runner, and it runs only while a command does. Nothing is deployed on a
server.

<div class="site-diagram" role="region" aria-label="Scrollable UML deployment diagram" tabindex="0" markdown>

![UML deployment diagram with an operator workstation and a CI runner, each running the Octoform command with local files and a token, the npm registry they install from, and the GitHub REST and GraphQL APIs they call over HTTPS](../../../assets/diagrams/deployment-view.svg)

</div>

[Open the PlantUML source](../../../assets/diagrams/sources/deployment-view.puml)

## Nodes

| Node | What runs or is stored there | Provided by |
| --- | --- | --- |
| Operator workstation | One Octoform process per command, on Node.js 22 or later | The operator |
| CI runner | The same process, started by a workflow. A GitHub Actions runner is the usual case; nothing in Octoform depends on it. | The CI service |
| npm registry | The published `@hector21/octoform` package, with provenance | npm |
| GitHub.com | The state being governed, behind its REST and GraphQL APIs | GitHub |

## Connections

| From | To | Protocol | Carries |
| --- | --- | --- | --- |
| Workstation or runner | npm registry | HTTPS, during installation only | The package and its dependencies |
| Octoform | `api.github.com` | HTTPS, REST, API version `2026-03-10` | The token, reads, and the approved writes |
| Octoform | `api.github.com/graphql` | HTTPS, GraphQL | The token, and the repository settings REST cannot read or write |
| Octoform | Local files | File system | Configuration, imports, seed files, saved plans |

Octoform opens no port and accepts no connection. It contacts no other service,
and sends no usage data. When `config migrate --write` runs, it also starts the
local `git` command to look for uncommitted changes.

## Files and credentials

| Item | Read or written | Where it should live |
| --- | --- | --- |
| Configuration and imports | Read; written only by `config migrate --write` | A reviewed repository |
| Seed files | Read | Beside the file that declares them |
| Saved plan | Written by `plan --out`, read by `apply --plan` | Private storage. It names private repositories and their settings. |
| Token | Read from `GITHUB_TOKEN`, then `GH_TOKEN` | The process environment, filled from a secret store |

## Moving a saved plan between machines

A saved plan records the absolute path of its configuration and of every source
file. The machine that applies it needs the same files at the same paths, the same
Octoform version, and a token of the same GitHub account. In a pipeline, that
means checking out the same revision in the same directory in both jobs.

## Evidence

[`src/github/client.ts`](https://github.com/hector-ae21/octoform/blob/v1.0.0/src/github/client.ts), [`src/config/plan-artifact.ts`](https://github.com/hector-ae21/octoform/blob/v1.0.0/src/config/plan-artifact.ts),
[`src/commands/config.ts`](https://github.com/hector-ae21/octoform/blob/v1.0.0/src/commands/config.ts), [`package.json`](https://github.com/hector-ae21/octoform/blob/v1.0.0/package.json) and
[`.github/workflows/release.yml`](https://github.com/hector-ae21/octoform/blob/v1.0.0/.github/workflows/release.yml).
