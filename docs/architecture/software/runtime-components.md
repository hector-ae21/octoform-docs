---
title: Runtime components
description: Trace responsibilities and dependencies inside the Octoform 0.5 Node.js process.
---

# Runtime components

The component view separates interface adapters, application orchestration,
domain logic, configuration, and GitHub infrastructure. This makes the shared
path between the CLI and an integrating application explicit.

<div class="octoform-diagram" role="region" aria-label="Scrollable UML runtime component diagram" tabindex="0" markdown>

![UML component diagram of Octoform interfaces, application services, domain services, configuration services, GitHub infrastructure, and reports](../../assets/diagrams/runtime-components.svg)

</div>

[Open the PlantUML source](../../assets/diagrams/sources/runtime-components.puml)

The diagram leaves out some dependencies to stay readable. The CLI also loads the
configuration, opens the GitHub client and checks the token before it calls a
command service. The public exports also reach the configuration, the plan
artifact, the observer and the applier directly.

## Interface adapters

- **CLI parser and dispatcher** validates arguments, selects a command, checks
  authentication requirements, and translates completion into an exit code.
- **Public ESM exports** expose supported configuration, observation,
  classification, planning, apply, reporting, and type building blocks.
- **Report formatter** converts findings, changes, blocks, warnings, and apply
  outcomes into human-oriented text.

## Application services

The command-services component exposes configuration, audit, classification,
property synchronization, inspection, membership, plan, and apply operations and
owns their workflow order. `apply` depends on planning and retains the displayed
`Change[]`; it does not independently construct another desired-state diff.

Applying a saved plan is a separate service. It verifies the file, plans the
recorded selection again to compare it, and then hands the recorded `Change[]` to
the same execution step that `apply` uses.

The three membership commands are the exception to that shape, and are kept
apart from it: each reads the organization's people, states one intended change
to one person, and asks. They produce no `Change` and go through no plan. See
[`octoform members`](../../commands/members.md).

## Domain and configuration

- The loader composes imports and validates a normalized `Config`.
- The selector establishes the repository set and filters.
- The resolver produces an effective `PolicySet` for one repository.
- The planner compares policy, observed detail, and capability evidence without
  performing network calls or mutations. It plans the account itself and each
  repository through the same `Change` model.
- The dependency graph orders confirmed changes by what each one waits for, and
  blocks a dependent whose prerequisite failed. See
  [owner reconciliation](../behavior/owner-reconciliation.md).

Domain modules layer in one direction: the GitHub adapters may depend on the
domain, and the planning modules never import the GitHub client. A test holds
that boundary. A comparison, a request body and
the reasons a change is refused are all decidable without a network.

- The plan artifact module builds, reads and verifies a saved plan. It compares
  digests and identities; it does not contact GitHub.

## GitHub infrastructure

The observer reads the settings and the security state of every repository it
examines, and the resources (rulesets, teams, labels and so on) that the policy
names. Capability probes preserve
uncertainty instead of converting opaque responses into availability. The
applier groups confirmed executable changes by endpoint behavior.

Two transports sit here. The Octokit client owns REST. A separate GraphQL
transport carries the repository settings REST cannot read or write, and
normalizes its failures — including a response that carries data and errors
together under HTTP `200` — into the same vocabulary a REST status produces, so
nothing above this layer can tell which one observed a value it could not read.

## Where each component lives

| Component | Source |
| --- | --- |
| CLI parser and dispatcher | [`src/cli.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/cli.ts), [`src/cli-contract.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/cli-contract.ts), [`src/exit-status.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/exit-status.ts) |
| Public ESM exports | [`src/index.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/index.ts) |
| Report formatter | [`src/report/format.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/report/format.ts) |
| Command services | [`src/commands/`](https://github.com/hector-ae21/octoform/tree/v0.5.2/src/commands) |
| Configuration | [`src/config/`](https://github.com/hector-ae21/octoform/tree/v0.5.2/src/config) |
| Plan artifact | [`src/config/plan-artifact.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/config/plan-artifact.ts), [`src/config/digest.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/config/digest.ts) |
| Desired-state planner | [`src/core/plan.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/core/plan.ts), [`src/core/organization.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/core/organization.ts) |
| Dependency graph | [`src/core/dependencies.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/core/dependencies.ts) |
| Observer and capability probes | [`src/github/client.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/github/client.ts), [`src/github/capabilities.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/github/capabilities.ts) |
| Change applier | [`src/github/apply.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/github/apply.ts) |
| GraphQL transport | [`src/github/graphql.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/github/graphql.ts) |

The [use-case realizations](use-case-realizations.md) show these modules at work.
