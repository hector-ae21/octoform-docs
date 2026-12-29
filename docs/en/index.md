---
title: Govern GitHub organizations and repositories as declared state
description: Review and apply consistent GitHub governance, from one organization's member policies down to one repository's labels, from a single explicit policy.
hide:
  - toc
---

<div class="site-hero" markdown>

<div class="site-hero__copy" markdown>

<p class="site-eyebrow">Declarative GitHub governance · Octoform 1.x</p>

# Make GitHub policy visible <span>before it becomes real</span>

<p class="site-lead">Octoform compares an explicit YAML policy with the
current state of your GitHub organization and its repositories, builds a
deterministic plan, and applies only the changes you approve.</p>

<div class="site-actions" markdown>

[Build your first plan](getting-started/index.md){ .md-button .md-button--primary }
[Explore the architecture](architecture/index.md){ .md-button }

</div>

</div>

<div class="site-preview" markdown>

<div class="site-logo-row" markdown>

![Octoform octopus coordinating GitHub repositories as declared policy](../assets/brand/octoform-logo.png){ loading=eager width="1080" height="1078" }

<p>octoform plan</p>

</div>

```text
3 change(s) across 1 repositories:

  (example-org: the organization itself)
    organization.members.base_permission: write -> read
    organization.teams.platform-on-call: (unset) -> platform-on-call (Platform on-call); closed; under platform

  example-service
    access.teams.platform: (unset) -> maintain
```

</div>

</div>

<div class="site-facts" markdown>

<div markdown>**MIT**<span markdown>Open source licence</span></div>
<div markdown>**Node.js 22+**<span markdown>Required by the npm package</span></div>
<div markdown>**npm**<span markdown>Published as [`@hector21/octoform`](https://www.npmjs.com/package/@hector21/octoform)</span></div>
<div markdown>**1.x**<span markdown>Documented line, with its [stable contract](releases/compatibility.md)</span></div>

</div>

## Governance is a reviewable workflow

<p class="site-section-intro">Every run separates what you intend, what
GitHub currently exposes, and what Octoform is actually allowed to change.</p>

<div class="site-grid" markdown>

<div class="site-card site-step" markdown>

<span class="site-step-number">01 · Declare</span>

### Describe only what you manage

Omitted settings remain untouched, and nothing is removed because a line was
left out. Defaults, repository types, and repository overrides resolve field by
field into one effective policy.

</div>

<div class="site-card site-step" markdown>

<span class="site-step-number">02 · Review</span>

### See drift and blocked work

The plan identifies current and desired values, warnings, unsupported
capabilities, and operations the supplied token cannot prove safe.

</div>

<div class="site-card site-step" markdown>

<span class="site-step-number">03 · Apply</span>

### Confirm deliberate changes

Octoform presents the planned operations before mutation and reports each
outcome without treating unreadable state as permission to overwrite it.

</div>

</div>

## Start with the smallest useful policy

<div class="site-split" markdown>

<div markdown>

```yaml title="octoform.yml"
owner: your-account

defaults:
  features:
    wiki: false
  security:
    vulnerability_alerts: true
```

</div>

<div markdown>

The example manages two explicit settings and makes no claim about anything
else. Produce a read-only plan before considering an apply:

```console
octoform plan --config octoform.yml
```

[Follow the complete quick start →](getting-started/index.md)

</div>

</div>

## Safety is part of the model

<div class="site-grid" markdown>

<div class="site-card" markdown>

### Omission means unmanaged

A short configuration cannot silently become an instruction to disable or
delete settings you never declared.

</div>

<div class="site-card" markdown>

### Capability comes from evidence

Owner kind, repository visibility, token permissions, and GitHub responses
decide whether an operation is available—not a hard-coded commercial plan name.

</div>

<div class="site-card" markdown>

### Uncertainty blocks mutation

If Octoform cannot read enough state to produce a trustworthy diff, the plan
surfaces the block instead of inventing a safe-looking answer.

</div>

</div>

## The account, not only its repositories

<p class="site-section-intro">Octoform 1.x governs the organization above
the repositories: its profile, what members may do, its GitHub Actions settings, its
custom properties, the rulesets it aims at repositories it selects, its teams and its
roles. All of it appears in the same plan, and all of it is confirmed the same way.</p>

<div class="site-grid" markdown>

<div class="site-card site-card--linked" markdown>

### Reach is stated, not discovered

A base permission, an organization ruleset and an organization role each reach
every repository the account owns — including ones no policy names. Each is
reported as `sensitive` before it is applied.

[Read the organization block](configuration/organization.md)

</div>

<div class="site-card site-card--linked" markdown>

### Membership asks first

Inviting, removing or converting one person is a command that names them, says
what will happen, and waits. An invitation is addressed to a person, not
reconciled by a schedule.

[Read the members commands](commands/members.md)

</div>

<div class="site-card site-card--linked" markdown>

### Nothing is removed by omission

Every removable resource has a word that has to be written: `none` for a grant,
`mode: absent` for a team, a label or a property definition. Deleting a line
stops managing something; it never destroys it.

[Follow the organization guide](guides/organization-governance.md)

</div>

</div>

<div class="site-callout" markdown>

**Current documentation:** this site covers every Octoform `1.x`. What arrived after `1.0.0` says since
which version it works. See [what each version brings](releases/index.md#what-each-version-brings).

</div>

## Find your way

<div class="site-grid site-grid--two" markdown>

<div class="site-card" markdown>

### Guides

Plan and apply, govern an organization and work across accounts.

[Open the guides](guides/index.md)

</div>

<div class="site-card" markdown>

### Reference

Commands, configuration keys, exit codes and the policy schema.

[Open the reference](reference/index.md)

</div>

<div class="site-card" markdown>

### Architecture

Requirements, structure, behavior, trust and delivery, with diagrams.

[Open the architecture](architecture/index.md)

</div>

<div class="site-card" markdown>

### Releases

What each version brings and what stays the same in 1.x.

[Open the releases](releases/index.md)

</div>

</div>

## GitHub or GitLab?

Which one do you need? Octoform is for GitHub. The same approach for GitLab
is Kitsuform. They are two separate tools, and their policy files are not
interchangeable.

<div class="site-grid site-grid--two" markdown>

<div class="site-card" markdown>

### GitHub

Octoform, documented here.

[Get started with Octoform](getting-started/index.md)

</div>

<div class="site-card" markdown>

### GitLab

Kitsuform has a site of its own.

[Open the Kitsuform documentation](https://hector-ae21.github.io/kitsuform-docs/)

</div>

</div>
