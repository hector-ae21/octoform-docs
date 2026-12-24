---
title: Report drift
description: Compare GitHub with the policy on a schedule and keep one issue up to date with the differences.
---

# Report drift

This workflow makes a plan every week and never applies it. While GitHub and the
policy differ, one issue holds the current plan. When they match again, the workflow
closes it.

<div class="octoform-example" markdown>

```yaml title=".github/workflows/drift-report.yml"
--8<-- "docs/examples/files/workflows/drift-report.yml"
```

[:material-download: Download YAML](../examples/files/workflows/drift-report.yml){ .octoform-example-download download="drift-report.yml" aria-label="Download YAML — the drift report workflow" }

</div>

## Before you use it

- [Set up the GitHub App](github-app.md) and store `OCTOFORM_CLIENT_ID` as a variable
  and `OCTOFORM_PRIVATE_KEY` as a secret.
- Give the token step the read permissions your policy needs. The example covers
  repository settings, branches and rulesets.
- Keep the policy repository private. The issue and the log name repositories and
  settings, private ones included.

## How to read the result

| Status of `plan` | What the workflow does |
| --- | --- |
| `0` | Closes the issue, if one is open |
| `1` | Opens or updates the issue: there are changes to apply |
| `4` | Opens or updates the issue: something is blocked or could not be read |
| Any other | Fails the job, because there is no plan to report |

The workflow finds the issue by its title. A long plan is cut in the issue, and the
log of the run has all of it.

To check metadata rules instead of settings, use `audit` in the same way. The
[scheduled audit example](../examples/scheduled-audit.md) has a policy for it.
