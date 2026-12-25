---
title: Update Octoform
description: Update Octoform with matched documentation, configuration validation, narrow planning, and recovery evidence.
---

# Update Octoform

Treat an Octoform update as a governance-tool change: review behavior first,
validate configuration against the exact package, and observe a narrow scope
before permitting mutation.

## Updating to `1.0.0`

From `0.9`, the configuration, the commands and the output need no change. From an earlier version, read
the sections below first, in order.

| If you… | Then |
| --- | --- |
| Only use the command line | Nothing. Check the next two rows |
| Use saved plans | Make them again |
| Run `edit` on a configuration file that is read-only | Make it writable. It is refused now, with `config.not-written` |
| Decide what to do by the exit status when a token expires | A token refused after something was sent ends the run with `5`. Refused before that, it still ends with `3` |
| Import Octoform from a program | Check the table below |
| Stay on `0.9` | It gets [security fixes for one year](compatibility.md#older-versions) |

These exports were deprecated in `0.6.0` and are gone, with the types that only they used:

| Removed | Use instead |
| --- | --- |
| `APPLICABILITY` | `notApplicable`, which answers for one account |
| `PRECEDENCE`, `collectionSemantics`, `configModel` | [`config-model.json`](https://github.com/hector-ae21/octoform/releases/download/v1.0.0/config-model.json), attached to each release |
| `findCredentialShapedValue` | `loadConfig`, which refuses a configuration that holds a credential |
| `parseRepoSelector`, `narrowToQualifiedRepo` | `selectOwners` and `PlanSelector` |
| `detectLimits` | `inspectCapabilities` |
| `readOrganizationRulesets`, `readPropertyDefinitions`, `readOrganizationRoles`, `resolveOwnerNames`, `readTeamMembers` | `plan`, which reads what its policy declares |
| `setPropertyValues` | `applyPropertyValues` with the changes of a plan |
| `putPropertySchema`, `deletePropertySchema` | `applyOrganizationChanges` with the changes of a plan |

## Updating to `0.9.1`

Nothing has to change. Make saved plans again.

## Updating to `0.9.0`

Run the new version once with `octoform config validate`. If it says that the configuration is valid,
nothing else is needed for the file.

| If you… | Then |
| --- | --- |
| Write a boolean as `yes`, `no`, `on`, `off` or between quotes | Write `true` or `false` |
| Write a number between quotes | Remove the quotes |
| Name a label, a milestone or another entry with a number, such as `name: 2024` | Put it between quotes |
| Write a color made of digits, such as `000000` | Put it between quotes |
| Give a property the value `true` or a number | Put it between quotes, because GitHub keeps text |
| Declare a number that GitHub does not accept, such as 12 required approvals | Correct it. The message gives the range |
| Call `getRepoDetail` with a policy | It leaves out the security settings with an endpoint of their own that the policy does not declare |
| Use saved plans | Make them again |
| Want to change one setting with a command | See [`octoform edit`](../commands/edit.md) |

These values were sent to GitHub before, which refused them or changed their meaning.

## Updating to `0.8.0`

Configuration files need no change, and nothing new is managed until you declare it.

| If you… | Then |
| --- | --- |
| Declare several accounts and use a `members` command that writes | Name one with `--owner` |
| Run `members remove` or `members convert` with `--yes` | Add `--allow-destructive` |
| Call `removeMember` or `convertMember` from a program | Pass `allowDestructive` beside `yes` |
| Use saved plans | Make them again |
| Want to run a workflow, remove a runner or limit interactions | See the [operations](../commands/ops.md) |

## Updating to `0.7.0`

From `0.6`, nothing in the configuration has to change. What is new is managed only when you
declare it.

| If you | Then |
| --- | --- |
| Saved a plan with an earlier version | Plan again |
| Declare a secret scanning setting that your GitHub plan does not include | The change is reported as blocked and the run exits `4`. It was reported as applied and came back on the next run |
| Change `deploy_from` of an environment from `protected_branches` to `any` with `apply --yes` | Add `--allow-destructive`. The change is destructive now |
| Make a repository public and give it a Pages site in one run | Nothing. The site is made after the repository is public |
| Want to manage secrets | Give the job the `OCTOFORM_SECRET_*` variables, and the token the [permission for secrets](../configuration/secrets.md#permissions) |
| Want to manage webhooks of an organization | A classic token also needs [`admin:org_hook`](../configuration/webhooks.md#permissions) |

## Updating to `0.6.0`

Configuration files keep working. Automation can need changes: check this list before you
update a workflow or a scheduled job.

| If you | Then |
| --- | --- |
| Run Node.js 20 | Move to Node.js 22 or newer first. Octoform stops with exit `2` on an older version |
| Use `apply --yes` and it can remove something | Add [`--allow-destructive`](../commands/apply.md#destructive-changes). Without it nothing is applied for that account, and the run exits `4` |
| Make a private repository public with `apply --yes` | Add `--allow-destructive`. The change is destructive now |
| Import a file that does not end in `.yml`, `.yaml` or `.json` | Rename it. It is not read otherwise |
| Seed a file through a link that leaves the folder of the configuration, or from `.git` | Copy the file beside the configuration |
| Name the repository of a required workflow without its owner | Write `owner/name`. The configuration does not load without it |
| Name a repository by a name it had before | Write its present name. The plan says which one it is |
| Run `classify --apply` or `properties sync` unattended | Add `--yes`. They ask first now, and exit `1` when nobody answers |
| Read `--format json` | Change the script as shown below |
| Write a repository name after `plan`, `apply` or `audit` | Use `--repo <name>`. The word was ignored, and the command ran on every repository |
| Pass an option that a command does not use | Remove it. It was ignored, and is now a usage error |
| Declare an environment without `reviewers` to remove them | Write `reviewers: []`. Without the key the stored reviewers stay |
| Name the same label, team member or other entry twice in one list | Remove the duplicate. The configuration does not load with it |
| Declare a single `owner` | Nothing now. A note recommends [`config migrate`](../commands/config.md#config-migrate) |
| Saved a plan with an earlier version | Plan again |

You can also replace the personal token of your automation with a
[GitHub App](../automation/github-app.md), which can now save and apply plans.

### Scripts that read the JSON output

| Version 1 | Version 2 |
| --- | --- |
| `data`, for one account | `owners[0].result` |
| `data[]`, for several accounts | `owners[].result` |
| `data.owner` or `data[].owner` | `owners[].owner` |
| `data[].error`, a text | `owners[].error.message`, beside `owners[].error.code` |
| No document when the run could not start | A document with `error` at the top |

Check `schemaVersion` before reading the rest. The
[execution contract](../commands/execution-contract.md#json-output) describes every field.

### Programs that call the library

- `OutputEnvelope` is now `CliOutput`.
- `apply`, `classify` and `propertiesSync` take `yes`, and `apply` also
  `allowDestructive`.
- Sixteen exports that served the internals of a plan are deprecated. They still work, and
  the editor shows the replacement of each one.
- Code that builds a repository's `structure` by hand has to give `seedFiles` for each file
  to seed and, when a team loses `admin`, `teamReach`. Without them those changes are
  blocked.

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
| The same kind of role, planned with [a token without a user](../getting-started/authentication.md#tokens-of-a-github-app) | Revocations from teams are blocked, as those from users already were | Apply with the token of a user |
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
npm install --save-exact @hector21/octoform@1.0.0
```

This command shows the latest patch verified by the current `1.0`
documentation publication. Replace it only with another `1.0.x` patch after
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
