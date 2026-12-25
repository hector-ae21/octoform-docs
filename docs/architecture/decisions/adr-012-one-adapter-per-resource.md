---
title: "ADR-012: One adapter for each resource family"
description: Why everything about a resource that Octoform manages lives in one adapter, behind a registry that checks them together.
---

# ADR-012: One adapter for each resource family

| Attribute | Value |
| --- | --- |
| Status | In force in `0.9.0` |
| First public evidence | [`src/resources/registry.ts`](https://github.com/hector-ae21/octoform/blob/v0.9.0/src/resources/registry.ts), `0.6.0`, 2026-12-24 |
| Decision date | 2026-12 |
| Reason | Stated in the source comments |

## Context

What Octoform knew about one resource, such as a team or a ruleset, was spread over the
reader, the planner, the applier and the table of dependencies. Adding a resource meant
changing all of them, and nothing checked that they agreed. A resource could be read and
planned, and then missed by the code that sends it.

## Decision

Each family of resources has one adapter that declares its keys, reads, compares, writes and
states its order. A registry checks all of them when the program starts: every key has one
owner, and the order is possible. One engine takes them through every run and guarantees one
outcome for each change.

## Consequences

- A new resource is a folder and a line in the registry.
- The same tests run against every adapter: silence reads nothing, a failed read blocks and
  never guesses, a second plan after an apply is empty.
- Comparing stays free of network access, because only the reading and the writing parts
  receive a client.
- What several families need, such as resolving a name, lives in shared modules. An adapter
  that skips them repeats their mistakes, so a review has to look for it.

## Evidence

- [`resource-conformance.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.9.0/test/resource-conformance.test.ts) runs the common tests against every adapter
- [`resource-ownership.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.9.0/test/resource-ownership.test.ts) checks that every key has one owner
- [`resource-engine.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.9.0/test/resource-engine.test.ts) checks the order and the outcomes
