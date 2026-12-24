---
title: Risks and limits
description: Known risks and limits of Octoform 0.5, what reduces each one, and the evidence for it.
---

# Risks and limits

These are the situations in which Octoform 0.5 can surprise a careful operator,
or in which it does less than expected. Each one names what the product does
about it and what is left to the operator.

## Risks when writing

| ID | Risk | What reduces it | What remains for the operator | Evidence |
| --- | --- | --- | --- | --- |
| RSK-01 | A run ends halfway. GitHub has no transaction across requests. | Every change has its own outcome; what depended on a failure is not attempted | Read the outcomes and plan again. Nothing is rolled back. | [`execute.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/test/execute.test.ts), [`README.md`](https://github.com/hector-ae21/octoform/blob/v0.5.2/README.md) |
| RSK-02 | Somebody changes GitHub between the reading and the write | `apply` plans in the same run; `apply --plan` reads again before the first write | A short interval remains, and it grows with the time spent at the prompt of `apply` | [`src/commands/apply-plan.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/commands/apply-plan.ts) |
| RSK-03 | A saved plan is altered. It is not signed. | Its checks detect a changed configuration, actor, account, version or GitHub state | Protect the file. Somebody who can rewrite it can also rewrite its digests and the configuration path it names. | [`src/config/plan-artifact.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/config/plan-artifact.ts) |
| RSK-04 | The content of a seed file changes after the plan was reviewed. A plan shows the path, and the digests cover the YAML files only. | The path must stay beside the configuration | Review seed files in the same change as the configuration, and apply from the reviewed revision | [`src/config/resolve.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/config/resolve.ts), [`src/github/apply.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/github/apply.ts) |
| RSK-05 | `classify --apply` and `properties sync` write without a prompt | They write one custom property and nothing else; `classify` shows its proposals without `--apply` | Run `classify` without `--apply` first. `properties sync` has no preview. | [`src/commands/classify.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/commands/classify.ts), [`src/commands/properties.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/commands/properties.ts) |
| RSK-06 | An account change fails and a repository change that needs it is still sent | GitHub refuses the second one and it is reported as failed | Correct the first failure and plan again | [`src/commands/execute.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/commands/execute.ts) |
| RSK-07 | Repositories that share a property value share one request and one outcome | Up to 30 repositories a request; the failure is reported for each | Plan again to see what remains | [`apply.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/test/apply.test.ts) |
| RSK-08 | A team membership or a repository grant makes GitHub invite a person | A pending invitation counts as asked, so it is not repeated | Check `inspect members` for people the configuration names who are not in the organization | [`team-members.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/test/team-members.test.ts), [`members.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/test/members.test.ts) |

## Risks around data and credentials

| ID | Risk | What reduces it | What remains for the operator | Evidence |
| --- | --- | --- | --- | --- |
| RSK-09 | Output and saved plans name private repositories, people and settings | No credential is ever part of them | Restrict who can read logs and files, and for how long | [`credential-safety.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/test/credential-safety.test.ts) |
| RSK-10 | A token can do more than the policy needs | Missing classic scopes are named before the run | Choose the narrowest token. The scopes of other token types cannot be checked in advance. | [`src/github/client.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/github/client.ts) |

## Limits

| ID | Limit | Effect | Evidence |
| --- | --- | --- | --- |
| LIM-01 | A token without a user, such as the one GitHub Actions provides, cannot save or apply a plan, or run a command that writes | Commands that write exit `3`. `plan --out` and `apply --plan` exit `2`, because there is no login to record or to compare. | [`truthful-reads.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/test/truthful-reads.test.ts) |
| LIM-02 | Environment reviewers are people only | An environment that a team reviews is blocked, not changed | [`plan.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/test/plan.test.ts) |
| LIM-03 | A secret team that the token cannot see looks absent | A plan can propose to create a team that already exists | [`src/github/client.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/github/client.ts) |
| LIM-04 | Personal accounts have no teams, roles, organization rulesets or custom properties | The declarations are reported as not applicable or blocked | [`applicability.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/test/applicability.test.ts), [`end-to-end.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/test/end-to-end.test.ts) |
| LIM-05 | `inspect config` does not say which layer a value came from | Follow the [precedence](../behavior/policy-resolution.md) by hand | [`src/commands/inspect.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/commands/inspect.ts) |
| LIM-06 | The `apply --plan` command is not exported to library callers | An application has to read GitHub again itself before it writes a saved plan | [`src/index.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/index.ts) |
| LIM-07 | `apply --plan` does not check classic scopes or the rate limit before it starts | A missing permission appears as a failed change | [`src/commands/apply-plan.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/commands/apply-plan.ts) |
| LIM-08 | Failed REST requests are not repeated by Octoform | A temporary failure ends as an unreadable value or a failed change. Plan again. | [`src/github/client.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/github/client.ts) |
| LIM-09 | Organization rulesets and authoritative teams and roles were tested against a simulated GitHub only | Try them on a test organization first | [Traceability matrix](traceability-matrix.md#behavior-seen-on-the-real-github) |
| LIM-10 | One person maintains the project | The time to answer is not guaranteed | [`.github/SECURITY.md`](https://github.com/hector-ae21/octoform/blob/v0.5.2/.github/SECURITY.md) |
| LIM-11 | Some error messages are not escaped: the one that ends a run or an account, and those of `properties sync` | A control sequence inside such a message would reach the terminal | [`src/cli.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/cli.ts), [`src/commands/properties.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/commands/properties.ts) |
| LIM-12 | `plan --out` sets owner-only permissions only when it creates the file | Writing over an existing file keeps the permissions it had. Use a new path, or restrict the directory. | [`src/cli.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/cli.ts) |
| LIM-13 | Deleting a team deletes its child teams on GitHub, and the plan names none that the configuration does not declare under it | A team can disappear without a line in the plan. Look at the team on GitHub first. | [`src/core/teams.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/core/teams.ts) |
| LIM-14 | The guards on the account of the run do not cover every way it can lose access | See [the account the run uses](../behavior/owner-reconciliation.md#the-account-the-run-uses) | [`src/core/organization.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/core/organization.ts), [`src/core/plan.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/src/core/plan.ts) |

## A contract that moves

GitHub can change its API at any time. A weekly workflow compares the reviewed
REST and GraphQL contracts with the published ones and opens an issue when they
differ. It reports; a person decides what to change. See
[`.github/workflows/api-contract-drift.yml`](https://github.com/hector-ae21/octoform/blob/v0.5.2/.github/workflows/api-contract-drift.yml) and
[`github-api-drift.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.5.2/test/github-api-drift.test.ts).

Report a vulnerability in private, as the
[security overview](../../security/index.md) explains.
