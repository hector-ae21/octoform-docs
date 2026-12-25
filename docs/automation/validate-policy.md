---
title: Validate a policy
description: Check an Octoform policy in a pull request without any credential, and show what the change means.
---

# Validate a policy

This workflow checks a policy change before it is merged. It never contacts GitHub
with a token of yours, so it is safe for pull requests from forks.

<div class="octoform-example" markdown>

```yaml title=".github/workflows/validate-policy.yml"
--8<-- "docs/examples/files/workflows/validate-policy.yml"
```

[:material-download: Download YAML](../examples/files/workflows/validate-policy.yml){ .octoform-example-download download="validate-policy.yml" aria-label="Download YAML — the validation workflow" }

</div>

## What it does

1. Checks out the proposed policy and the one it would replace.
2. Runs `config validate`. An unknown key, a wrong value, a duplicated name or a
   pasted token fails the job.
3. Resolves both policies and writes the difference to the job summary.

The third step shows the effect of the change, not only the edited lines. One line
in `defaults` or in a shared preset can change many repositories, and the summary
shows the policy each account ends up with.

## What it does not do

It does not compare the policy with GitHub, because that needs a token. The
[drift report](drift-report.md) and the [approved apply](reviewed-apply.md) do that
after the merge.

!!! warning "Do not use `pull_request_target`"

    That event gives the workflow access to secrets while it works with files from
    the pull request. This workflow needs no secret, so it does not need the event.
