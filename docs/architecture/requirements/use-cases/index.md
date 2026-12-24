---
title: Use-case specifications
description: The fifteen Octoform 0.5 use cases, each specified as a conversation with a primary actor, preconditions, and the states it can end on.
---

# Use-case specifications

Each page below specifies one use case as a conversation: the actor asks,
Octoform answers, and the exchange ends on a state that appears in the
[operator context](../operator-context.md).

The specifications deliberately avoid implementation. They do not name modules
or output formatting; the
[use-case realizations](../../software/use-case-realizations.md) and the
[traceability matrix](../../verification/traceability-matrix.md) connect them to
the code and its tests. What they fix is the exchange itself:
what the actor must supply, what Octoform must say back, what it must not do,
and where the conversation can end.

## Catalog

The identifier of a use case is stable: it is never reused or renumbered, also
when a use case is withdrawn.

| ID | Use case | Primary actor | Contacts GitHub | Can write |
| --- | --- | --- | --- | --- |
| UC-01 | [`validateConfiguration()`](validate-configuration.md) | Policy author | No | No |
| UC-02 | [`migrateConfiguration()`](migrate-configuration.md) | Policy author | No | The configuration files, with `--write` |
| UC-03 | [`inspectConfiguration()`](inspect-configuration.md) | Repository operator | No | No |
| UC-04 | [`inspectCapabilities()`](inspect-capabilities.md) | Repository operator | Yes | No |
| UC-05 | [`auditRepositories()`](audit-repositories.md) | Repository operator | Yes | No |
| UC-06 | [`planChanges()`](plan-changes.md) | Repository operator | Yes | No |
| UC-07 | [`savePlan()`](save-plan.md) | Change reviewer | Yes | A plan file |
| UC-08 | [`applyPlan()`](apply-plan.md) | Repository operator | Yes | Yes |
| UC-09 | [`applySavedPlan()`](apply-saved-plan.md) | Change reviewer | Yes | Yes |
| UC-10 | [`classifyRepositories()`](classify-repositories.md) | Repository operator | Yes | Only with `--apply` |
| UC-11 | [`syncProperties()`](sync-properties.md) | Repository operator | Yes | Yes |
| UC-12 | [`inspectMembers()`](inspect-members.md) | Repository operator | Yes | No |
| UC-13 | [`inviteMember()`](invite-member.md) | Repository operator | Yes | Yes, one person |
| UC-14 | [`removeMember()`](remove-member.md) | Repository operator | Yes | Yes, one person |
| UC-15 | [`convertMember()`](convert-member.md) | Repository operator | Yes | Yes, one person |

`plan` and `apply` cover every declared setting. Five use cases write without
going through that plan. UC-10 and UC-11 record repository types in one custom
property, and do not ask for a confirmation. UC-13, UC-14 and UC-15 change who is
in the organization, one person at a time, and do ask. That is deliberate and is
argued in each specification: an invitation is an act addressed to a person, not
a state a schedule reconciles.

Everything the organization itself *holds* — its profile, member policies,
properties, rulesets, teams and roles — is planned like any other change, by
[`planChanges()`](plan-changes.md) and [`applyPlan()`](apply-plan.md).

## How to read a specification

Every page carries the same sections, so they can be compared:

- **Use-case information** fixes the actor, the goal, the level, and the pre-
  and postconditions.
- **Specification diagram** shows the conversation as a state machine. The
  interior states are deliberately unnamed: the notes on the transitions carry
  the exchange, and the state names live in the table below the diagram.
- **Detailed conversation** repeats the exchange as a table, so it can be read
  without the drawing.
- **Connection with the context** names the transition the use case implements.
- **References** lead to the command and configuration reference.
- **Vocabulary** lists the verbs used for the actor and for the system, because
  a specification that mixes vocabulary hides who is responsible for what.

## The one rule that governs all of them

In every conversation, the actor requests and decides; Octoform observes,
reports, and asks. Octoform never decides on the operator's behalf, and never
converts an omission into an instruction. That constraint is why the
specifications are worth having: the moment a conversation shows Octoform
choosing something the actor did not ask for, the requirement is wrong.
