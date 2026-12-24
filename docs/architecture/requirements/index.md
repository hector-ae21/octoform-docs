---
title: Requirements
description: How Octoform 0.5 requirements are recorded as actors, use cases, an operator context, and one specification per use case.
---

# Requirements

These pages record what Octoform is asked to do, separately from how it is
built. They follow the requirements discipline of the Rational Unified
Process: identify the actors, name one use case per goal, place those use
cases on a context model, and specify each one as a conversation.

The value of the method is not the drawings. It is that the artifacts are
required to agree with each other. Every transition on the
[operator context](operator-context.md) is a use case that has a
[specification](use-cases/index.md), and every specification ends on states
that appear in that context. A use case that cannot be placed on the context,
or a context state no use case reaches, is a defect in the requirements rather
than a stylistic choice.

## The artifact map

| Artifact | Question it answers | Where |
| --- | --- | --- |
| Vision | Which problem Octoform solves, for whom, and what it leaves out | [Vision](vision.md) |
| Stakeholders | Whose concerns the requirements answer | [Stakeholders](stakeholders.md) |
| Glossary | What each term means, in one definition | [Glossary](glossary.md) |
| Actor catalog | Who or what interacts with Octoform, and with what authority | [Actors and use cases](actors-and-use-cases.md) |
| Actor and use-case diagrams | Which goals each actor can reach, and how goals include or extend one another | [Actors and use cases](actors-and-use-cases.md) |
| Operator context | What the operator holds at each point, and which use case moves them | [Operator context](operator-context.md) |
| Use-case specifications | The conversation inside one use case, turn by turn | [Specification catalog](use-cases/index.md) |
| Supplementary specification | The business rules and quality requirements that no single use case owns | [Supplementary specification](supplementary-specification.md) |
| System context | The structural boundary and the external systems around it | [System context](system-context.md) |
| Entity state models | The lifecycle of a change and of a configuration | [State models](../behavior/state-models.md) |

## How a use case is named

A use case is named as the operation the actor requests, with parentheses:
`planChanges()`, not "Preview desired-state changes". Each one also has an
identifier, from `UC-01` to `UC-15`, that never changes. The naming is not
decoration. A goal that cannot be written as one operation is usually two use
cases, and a name that reads as a feature area rather than a request is
usually a package.

## What is deliberately not a use case

Three things that look like use cases here are not.

**Returning an exit class** is a postcondition every use case shares, not a
goal an actor pursues. It is specified once, in the
[execution contract](../../commands/execution-contract.md), and each
specification states which classes it can end on.

**Running in a pipeline** is a context of use, not a goal. A scheduled job
does not pursue a different goal from an operator; it pursues the same one
without the ability to answer a prompt. That difference belongs in the
alternate flow of the affected use case, which is why
[automation patterns](../delivery/automation-patterns.md) describe controls
rather than a separate set of cases.

**Embedding the library** is a route, not a goal. An integrating application
validates, audits, plans and applies like everybody else, through exported
functions instead of commands.

## Reading order

1. [Vision](vision.md) for the problem and the boundaries.
2. [Actors and use cases](actors-and-use-cases.md) to see who wants what.
3. [Operator context](operator-context.md) to see how the goals connect.
4. A [specification](use-cases/index.md) for the conversation you care about.
5. [Supplementary specification](supplementary-specification.md) for the rules that
   hold in all of them.

Keep the [glossary](glossary.md) at hand: the other pages use its terms without
defining them again.

## Where the requirements come from

These requirements were recovered from the released `0.5.1` package: its source,
its tests, its public documents and its changelog. They describe what the product
does. Where a reason or a date is not public, the page says that it is not
recorded. The
[traceability matrix](../verification/traceability-matrix.md) links each one to
its evidence and shows the ones that have none.
