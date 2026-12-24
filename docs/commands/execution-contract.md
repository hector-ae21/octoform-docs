---
title: Authentication and exit codes
description: Understand Octoform 0.5 credentials, failure categories, frozen exit codes, JSON output, and programmatic use.
---

# Authentication and exit codes

Command output should be treated as potentially sensitive repository
information even though no token is ever printed.

## Where a token comes from

Octoform searches exactly three places, in this order, and nothing else:

1. a token passed by a programmatic caller, either directly or through a token
   provider function;
2. `GITHUB_TOKEN`;
3. `GH_TOKEN`.

Configuration has no credential field, and a secret is never accepted as a
command-line flag: process arguments are readable by other processes on the
same machine.

A configuration value shaped like an issued GitHub token — `ghp_`, `gho_`,
`ghu_`, `ghs_`, `ghr_`, or `github_pat_` — is rejected when the file loads.
The error names the YAML path and never repeats the value, so it is safe to
paste into a bug report. Mapping keys are checked too: a token pasted where a
login or a repository name belongs is reported against its parent.

## Token behavior

Classic tokens report scopes through response headers. Octoform checks the
scopes the command it was given actually needs, and a missing reported scope
fails early with a remediation message rather than partway through a run:

| Command | Classic scopes |
| --- | --- |
| `audit`, `plan`, `apply`, `classify` | `repo` |
| `classify --apply`, `properties sync` | `repo`, `admin:org` |
| `inspect members` | `read:org` |
| `members invite`, `members remove`, `members convert` | `admin:org` |

`inspect capabilities` needs `repo` to see private repositories, but it checks
nothing first: it reports what GitHub answers.

A configuration with an [`organization` block](../configuration/organization.md)
also needs `admin:org` to apply it. That is not checked before the run: `plan`
and `apply` ask for `repo`, and GitHub refuses the individual writes a token is
not allowed to make.

Fine-grained tokens do not report classic scope headers. Their absence is
treated as unknown rather than missing; GitHub endpoint responses remain the
authority for permitted repositories and operations.

Some tokens have no user behind them, such as the one GitHub Actions provides.
They can run the read-only commands but none that writes; see
[tokens without a user](../getting-started/authentication.md#tokens-without-a-user).

Repository rulesets and administrative settings require suitable repository
administration permission. Capability checks do not grant permission and do
not infer authorization from a commercial plan name. Use
[`inspect capabilities`](inspect.md) to see what a token and account actually
support, with the evidence behind each answer.

## Exit codes

These classes are frozen for the whole `v0` line. A script may branch on them.

| Code | Contract |
| --- | --- |
| `0` | Success. Nothing needed changing, or everything requested was applied. |
| `1` | Drift found and not applied. `audit` reported findings, `plan` found executable changes, or `apply` was declined at the confirmation prompt. |
| `2` | Usage or configuration error: unknown command or option, missing option value, invalid subcommand, an undeclared `--owner`, a `--repo` or `--type` that names nothing known, `--format json` on a command without it, or a configuration that does not load, invalid YAML included. Also a saved plan that failed verification, and an organization-only command run against a personal account. |
| `3` | Authentication or permission failure: a missing token, a missing scope, or a `401` or `403` from GitHub. |
| `4` | One or more operations were blocked, or something the run needed could not be read. Nothing that was blocked was attempted. |
| `5` | One or more operations failed, or the run itself failed. An exhausted rate limit and any unexpected error belong here. |

`--help` exits `0`; invoking the CLI without a command prints usage and exits
`2`.

### When accounts end differently

A run that reaches several accounts exits with the most severe status any of
them produced. From most to least severe:

`5` (failed), `3` (authentication), `2` (usage), `4` (blocked or unread),
`1` (changes pending), `0` (success).

The order is not numeric: an account the token is refused for outranks one that
only has blocked changes.

!!! info "Changed in 0.5.1"

    The meaning of each class is the same, and more situations now follow it. In
    `0.5.0` an unexpected error exited `1`, a repository that could not be read
    exited `5` from `plan` and could exit `0` from `apply`, and unreadable
    property values did not change the exit code of `audit` or `classify`.

Stable per-reason diagnostic codes for individual blocked changes and warnings
are not part of this release. A blocked change carries a human-readable
reason, not a code, so match on the exit class rather than on that text.

## JSON output

`plan`, `inspect config`, `inspect capabilities`, and `inspect members` accept
`--format json`. Output is wrapped in an envelope with its own schema version,
independent of the package version:

```json
{ "schemaVersion": 1, "command": "plan", "data": {} }
```

Adding a field is a compatible change. Removing or repurposing one increments
`schemaVersion`. The envelope never contains a token, an authorization header,
or private file content.

### What standard output contains

Standard output is exactly one JSON document, so it can be piped straight into
a parser. Notes, the scope summary, headings, totals and the location of a saved
plan go to standard error.

The shape of `data` depends on how many accounts are selected:

| Selection | `data` |
| --- | --- |
| One account | The result itself, as an object |
| Several accounts | A list with one entry per account, in the order the run takes them. Every entry names its `owner` |
| `inspect config` | Always a list, also for one account |

An account that failed is in the document too, with its `owner` and an `error`
instead of a result, and so is one that `--fail-fast` did not run:

```json
{
  "schemaVersion": 1,
  "command": "plan",
  "data": [
    { "owner": "example-org", "changes": [], "blocked": [], "errors": [], "scanned": 12 },
    { "owner": "example-personal", "error": "Not Found" }
  ]
}
```

A `plan` result carries `changes`, `blocked`, `errors` and `scanned`, plus
`skipped` when archived repositories were left out. A run that stops before it
reaches any account, such as one whose configuration does not load, prints no
document: check the exit code before parsing.

`audit`, `apply`, `classify`, `properties sync`, and the three `members`
commands are text-only in this release and refuse `--format json` with exit code
`2`.

!!! warning "Fixed in 0.5.1"

    `0.5.0` mixed headings and totals into standard output, printed one document
    per account when several were selected, and ignored `--format json` on a
    command that has none.

## Reading terminal output safely

Repository names, descriptions, topics, and custom-property values are
writable by anyone with access to the account being audited, which is not
always the person running Octoform. Control characters in any of those are
escaped before they are printed, so a crafted value cannot emit escape
sequences that rewrite lines already on screen, hide a blocked change, or
imitate the confirmation prompt.

## Automation considerations

- Use `audit` or `plan` for pull requests and scheduled observation.
- Protect any `apply --yes` job with reviewed input, environment approval, and
  minimum token permissions. Prefer `plan --out` in the reviewing job and
  `apply --plan` in the protected one, so the job that mutates applies exactly
  what was reviewed.
- Capture output as operational evidence but redact repository details before
  sharing logs outside their intended audience.
- Do not treat human-formatted text output as a stable machine contract. Use
  `--format json` where it is available.

## Programmatic API

The package root exports configuration, observation, planning, classification,
apply, and reporting building blocks used by the CLI. Prefer the CLI unless an
integration owns authentication, complete observation, confirmation, result
formatting, and error handling. See the
[reference overview](../reference/index.md#programmatic-api) for the exported
surface.
