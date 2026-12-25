---
title: Apply an approved plan
description: Plan with a read-only token, wait for a person to approve, and apply exactly the approved plan.
---

# Apply an approved plan

This workflow separates the plan from the change. The first job reads GitHub and
saves the plan. The second job waits until somebody approves it, and applies that
plan and nothing else.

<div class="octoform-example" markdown>

```yaml title=".github/workflows/reviewed-apply.yml"
--8<-- "docs/examples/files/workflows/reviewed-apply.yml"
```

[:material-download: Download YAML](../examples/files/workflows/reviewed-apply.yml){ .octoform-example-download download="reviewed-apply.yml" aria-label="Download YAML — the approved apply workflow" }

</div>

## Before you use it

1. [Set up the GitHub App](github-app.md).
2. Create the environment `governance` in the policy repository. Add the people who
   may approve as required reviewers, prevent self-review, and allow only the default
   branch to deploy.
3. Give each token step the permissions your policy needs: read in the first job,
   write in the second.

!!! note "Required reviewers and private repositories"

    GitHub offers required reviewers on private repositories only with some plans.
    Check that the environment asks for approval before you rely on it. Without that
    step, the second job starts at once.

## What the approver sees

The summary of the first job contains the plan. After reading it, the approver opens
**Review deployments** and approves or rejects the job `apply`.

Destructive changes need one more decision. They are applied only when the person who
starts the workflow selects `allow_destructive`. Otherwise a plan that contains one is
refused as a whole, with status `4`.

## Why the plan can be trusted

`apply --plan` checks the file before the first write. It refuses the plan when:

- it was made with another configuration than `octoform.yml`, which `--config` pins;
- the policy, or a file it imports, is no longer the same;
- another account, another App or another Octoform version made it;
- it has expired. Here the approver has 120 minutes;
- GitHub changed since the plan was made.

A refused plan writes nothing. Start the workflow again to get a new one.

The file is not signed. Anybody who can change the workflow or its artifacts can
change what is applied, so protect the default branch of the policy repository.

## After the run

The job ends with `0` when everything was applied. Any other status means that
something is left. Start the workflow again: the new plan shows what.
