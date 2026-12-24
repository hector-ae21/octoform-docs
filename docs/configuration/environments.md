---
title: Environments
description: Create GitHub environments and manage required user reviewers with Octoform 0.5.
---

# Environments

Environment policy creates named deployment environments and can converge the
set of required user reviewers.

## `environments`

**Shape:** optional list inside any policy layer.

```yaml
environments:
  - name: npm
    reviewers:
      - release-maintainer
```

| Field | Required | Meaning |
| --- | --- | --- |
| `name` | Yes | Exact GitHub environment name. |
| `reviewers` | No | GitHub user logins required to approve deployment. Omitted means none. |

!!! warning "Declaring an environment also declares its reviewers"

    `reviewers` is not left unmanaged when it is omitted. An existing
    environment that has user reviewers, declared here with only its `name`, is
    planned as `no required reviewers`. List the reviewers it should keep, or
    leave the environment out of the policy.

## Observation and comparison

Octoform reads existing environments and their required-reviewer rules only
when policy declares environments. Reviewers are compared as a set, so order
does not create drift.

A missing environment produces a creation change. An existing environment
with different user reviewers produces a correction change. Each declared
login is resolved to a GitHub user ID before mutation; an unresolved login
fails the complete environment change instead of applying fewer reviewers.
Logins match in any case, and environment names exactly.

## What an update keeps

Octoform manages the existence of an environment and its user reviewers, and
nothing else. When it changes the reviewers it sends back the rest of the
stored protection: the wait timer, whether self-review is prevented, and the
deployment branch policy. If that protection could not be read, the change is
blocked, because there would be nothing to send back.

!!! warning "Fixed in 0.5.1"

    `0.5.0` sent only the reviewers, so those settings were not part of its
    request. It also read only the first page of environments, and planned the
    others as new.

## Team-reviewer boundary

Octoform `0.5` models declared reviewers as users only. If an existing
required reviewer is a team, the current reviewer state is marked unreadable
and the change is blocked. Treating a team as an empty user list could silently
replace stronger protection, so Octoform refuses that interpretation.

## Apply and recovery

Executable changes use GitHub's create-or-update environment operation. To
restore user reviewers, declare their previous logins and apply a new plan.
Removing the environment from configuration stops managing it but does not
delete it. Environment deletion and team-reviewer management are outside the
released contract.
