---
title: Authenticate safely
description: Choose the narrowest suitable GitHub credential and keep it out of configuration, output, and repository history.
---

# Authenticate safely

Octoform reads GitHub state before it plans anything. The credential determines
which repositories are visible, which settings can be observed, and which
operations GitHub reports as available.

## Choose the credential

| Context | Preferred credential | Why |
| --- | --- | --- |
| First interactive plan | Fine-grained personal access token | Repository selection and permissions can be kept narrow |
| Automation that only reads | GitHub App installation token, or the token GitHub Actions provides | Short-lived, and no user credential is stored |
| Automation that writes | Fine-grained personal access token of a dedicated account | Octoform has to know which account it is running as |
| Local use with GitHub CLI | `gh` credential exported as `GH_TOKEN`, when its access is appropriate | Octoform does not read the credential `gh` stores |

Start with repository read access. Add write permissions only after a plan
shows an operation you intend to apply and the relevant reference page names
the required permission.

## Expose the token to the process

Octoform reads `GITHUB_TOKEN`, then `GH_TOKEN`.

=== "macOS and Linux"

    ```bash
    export GITHUB_TOKEN="your-token"
    ```

=== "PowerShell"

    ```powershell
    $env:GITHUB_TOKEN = "your-token"
    ```

To use the credential of the GitHub CLI, pass it for one shell session with
`export GH_TOKEN="$(gh auth token)"`.

Do not place a token in `octoform.yml`, a committed workflow, an example,
command history, an issue, or copied plan output.

## Tokens without a user

The token GitHub Actions provides and a GitHub App installation token do not
belong to a user account. Octoform needs to know which account it runs as before
it writes, because several of its guards protect that account from locking
itself out.

| Command | With a token that has no user |
| --- | --- |
| `audit`, `plan`, `classify`, `inspect` | Runs. For a personal account, only its public repositories are visible |
| `plan --out` | Refused with exit code `2`: there is no account to record |
| `apply`, `classify --apply`, `properties sync`, `members` | Refused by GitHub with a `403`; exit code `3` |

A plan made this way also blocks every change that could take away somebody's
`admin` access or empty an authoritative list, since that somebody could be the
account that will apply it.

!!! info "Available since 0.5.1"

    In `0.5.0` the read-only commands stopped with a `403` as well.

## Understand incomplete evidence

A token can discover a repository but still lack permission to read one of its
settings. Octoform treats that value as unreadable and blocks any dependent
mutation. It does not interpret a failed read as a disabled feature.

Likewise, commercial availability is detected from GitHub evidence for the
owner, repository visibility, operation, and current credential. Product-plan
names are not a substitute for that evidence.

## Remove the interactive token

When the session is finished, clear the variable from that shell.

=== "macOS and Linux"

    ```bash
    unset GITHUB_TOKEN
    ```

=== "PowerShell"

    ```powershell
    Remove-Item Env:GITHUB_TOKEN
    ```

## Next step

[Write a deliberately small policy](first-policy.md).
