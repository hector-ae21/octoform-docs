---
title: ADR-008: Derive apply order from prerequisites
description: Why Octoform changes carry what they wait for, and why a dependent of a failed change is blocked.
---

# ADR-008: Derive apply order from prerequisites

| Attribute | Value |
| --- | --- |
| Status | In force in `0.5.2` |
| First public evidence | [`CHANGELOG.md`](https://github.com/hector-ae21/octoform/blob/v0.5.2/CHANGELOG.md), `0.5.0`, 2026-08-16 |
| Decision date | Not recorded |
| Reason | Stated in the changelog and the source comments |

## Context

Some changes only make sense after others: a child team after its parent, a
ruleset after the branch it names was renamed. A fixed sequence of steps gives an
order, but it carries on after a failure, and then protects a branch that does
not exist.

## Decision

Each change records the changes of the same run that it waits for. The applier
orders by those prerequisites and does not attempt a change whose prerequisite
failed; its outcome is `blocked`. Unarchiving a repository comes before
everything else in it, and archiving comes last.

## Consequences

- The order depends on what the run contains, not on how the file is written.
- A failure is reported once, and its consequences as consequences.
- Only the prerequisites that the planner records are guarded. An organization
  ruleset is attempted after a failed property definition, a repository change after
  a failed team, and a seed file after the branch it belongs on could not be
  created. [Where the graph stops](../behavior/owner-reconciliation.md#where-the-graph-stops)
  lists them all.
- A change that cannot even be planned before another one succeeds, such as classic
  protection for a branch that does not exist yet, needs a second run.

## Evidence

- [`dependencies.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/test/dependencies.test.ts): "ordering puts a prerequisite before what needs it, whatever order it was planned in"; "a failed rename stops the ruleset that was going to name the new branch"
- [`teams.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/test/teams.test.ts): "a child waits for a parent the same run is creating, and only then"
- [`src/core/dependencies.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/core/dependencies.ts)
