---
title: Update Octoform
description: Update Octoform with matched documentation, configuration validation, narrow planning, and recovery evidence.
---

# Update Octoform

Treat an Octoform update as a governance-tool change: review behavior first,
validate configuration against the exact package, and observe a narrow scope
before permitting mutation.

## Updating to `0.5.2`

**Who needs it.** Upgrade if a configuration declares an
[organization role](../configuration/roles.md#authoritative-and-its-two-guards)
with `authoritative: true` and lists only `teams`. `0.5.1` can revoke that role
from the account the run is authenticated as. For any other configuration it is
an ordinary corrective update. No configuration key changed.

**Whether an unchanged configuration can plan something different.** It can, in
these cases:

| In the configuration | What changes | What to do |
| --- | --- | --- |
| An authoritative team membership or role that names nobody | It is reported as blocked and the run exits `4`. `0.5.1` ignored it | Name who should stay, or remove `authoritative` |
| An authoritative role that lists only `teams`, and that the account of the run holds directly today | The whole role is blocked and the run exits `4`. `0.5.1` planned to revoke it from that account | Add the account to `users` |
| The same kind of role, planned with [a token without a user](../getting-started/authentication.md#tokens-without-a-user) | Revocations from teams are blocked, as those from users already were | Apply with the token of a user |
| A [ruleset](../configuration/ruleset-rules.md#rules), a [protected branch](../configuration/branch-protection.md#what-an-update-keeps) or a [property definition](../configuration/custom-properties.md) with a value written at its default | A change that came back on every run is gone | Nothing |

A scheduled job that treats exit `4` as a failure can start failing because of
the first three. The plan names the team or the role.

A plan saved by `0.5.1` is
[refused](../commands/apply.md#applying-a-saved-plan). Plan again with the new
version.

Coming from `0.5.0`, read
[what `0.5.1` changed](index.md#moving-from-050-to-051) first.

## Before updating

1. Record the installed version with your package manager.
2. Read the [documentation changelog](changelog.md) and application Release
   notes between the installed and target patches.
3. Open documentation whose `MAJOR.MINOR` matches the target package.
4. Review configuration, CLI, permissions, limitations, and automation changes.
5. Preserve the current lockfile and configuration revision as the recovery
   point.

## Validate the target

Install an exact version in a reviewed branch or isolated workspace:

```console
npm install --save-exact @hector21/octoform@0.5.2
```

This command shows the latest patch verified by the current `0.5`
documentation publication. Replace it only with another `0.5.x` patch after
reviewing its changelog entry.

Run project tests and load every root configuration used in production. If a
shared preset serves several owners, validate every consuming root rather than
only the preset file.

## Observe before mutation

1. Run `audit` to confirm owner and repository discovery.
2. Run `plan --repo <name>` for a representative repository.
3. Inspect executable, warning, and blocked entries.
4. Expand to `--type <type>` before reviewing the complete owner.
5. Run `plan` without `--repo` or `--type` and review the complete owner. A
   narrowed run leaves [organization changes](../configuration/organization.md)
   out, so this is the only step that shows them.
6. Discard any plan file saved by the previous version. `apply --plan` refuses
   a plan that another Octoform version saved.
7. Update protected automation only after interactive or isolated validation.

Do not compare only console formatting. Confirm selected repositories, resolved
policy, capability decisions, endpoint effects, and recovery behavior.

## Apply and recover

Use normal confirmation for the first apply. After partial failure, run a fresh
plan because successful endpoint groups are not automatically rolled back.

If the target version is unsuitable, restore the previous package and lockfile,
then plan again. Downgrading the executable does not revert GitHub values already
applied; restore those by declaring their previous values and reviewing another
plan.
