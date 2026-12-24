---
title: ADR-007: Keep organization membership outside the plan
description: Why inviting, removing and converting organization members are Octoform commands and not configuration.
---

# ADR-007: Keep organization membership outside the plan

| Attribute | Value |
| --- | --- |
| Status | In force in `0.5.1` |
| First public evidence | [`CHANGELOG.md`](https://github.com/hector-ae21/octoform/blob/v0.5.1/CHANGELOG.md), `0.5.0`, 2026-08-16 |
| Decision date | Not recorded |
| Reason | Stated in the README, the changelog and the source comments |

## Context

Teams, roles and settings are states that a file can describe. Belonging to an
organization is different: an invitation is addressed to a person, who receives
an email about it. A file that listed members as the complete truth would remove
somebody the first time a name was mistyped.

## Decision

`members invite`, `members remove` and `members convert` take one login, say what
they are about to do, ask, and do it once. They produce no change and belong to no
plan. Removing or converting the only owner, or the account that runs the
command, is refused. `inspect members` reports who is in the organization and whom
the configuration names without them being there.

## Consequences

- No schedule can invite or remove somebody from the organization.
- Bringing many people in is one command each.
- A plan can still have an effect on people. Adding somebody to a team or giving
  them access to a repository can make GitHub send an invitation, and an
  authoritative team removes whoever it does not name from that team.
- These writes have fewer automated tests than the ones in the plan; the
  [traceability matrix](../verification/traceability-matrix.md) shows which.

## Evidence

- [`members.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.1/test/members.test.ts): "the only owner cannot be removed, since nobody could administer what is left"; "the account the run is authenticated as cannot remove itself"
- [`name-identity.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.1/test/name-identity.test.ts): "members remove refuses an owner when the actor is unknown"
- [`src/commands/members.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.1/src/commands/members.ts)
