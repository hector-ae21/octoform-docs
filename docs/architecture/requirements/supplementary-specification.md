---
title: Supplementary specification
description: The business rules and quality requirements of Octoform 0.6, each with a stable identifier, a verifiable statement, and the evidence behind it.
---

<!-- cspell:words goldens unmodelled -->

# Supplementary specification

The [use-case specifications](use-cases/index.md) say what happens in each
conversation. This page collects what has to hold in all of them: the business
rules and the quality requirements.

## How to read it

- The identifier of a requirement is stable. It is never reused or renumbered.
- Each statement can be checked: a test, a file or a workflow can show it to be
  false.
- The evidence quotes the title of a test in version `0.6.0` and links to its
  file. Several titles are templates that a test file repeats with different
  data.
- "Gap" marks what no test shows. A gap means that the evidence is reading the
  code, not that the behavior is wrong.

The [traceability matrix](../verification/traceability-matrix.md) relates the
same identifiers to source files and use cases.

## Business rules

They hold in every use case, whichever interface starts it.

| ID | Requirement | Evidence |
| --- | --- | --- |
| BR-01 | A setting that the policy does not declare never produces a change. | [`plan.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/plan.test.ts): "an unmanaged setting is never a change, however different". [`collection-boundaries.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/collection-boundaries.test.ts): "an entry the policy does not name is left alone". |
| BR-02 | `null` cancels an inherited value, and `false` is a value of its own. | [`resolve.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/resolve.test.ts): "null cancels an inherited policy without cancelling its neighbours"; "false is a policy, not an absence". |
| BR-03 | Layers apply from root defaults to owner defaults, type and repository, and the more specific one prevails key by key. | [`resolve.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/resolve.test.ts): "types layer over defaults, key by key"; "a repository entry overrides its type". [`multi-owner.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/multi-owner.test.ts): "the shared root layers underneath each owner, and the owner wins". |
| BR-04 | Nothing is removed unless the policy asks for it, and an authoritative team or role that names nobody is reported as blocked. Deleting a team is the exception that GitHub makes: its child teams go with it. | [`collection-boundaries.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/collection-boundaries.test.ts): "removal happens only where the policy asks for it". [`team-members.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/team-members.test.ts): "an authoritative block naming nobody is refused rather than emptying the team". [`roles.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/roles.test.ts): "an authoritative role naming nobody is refused rather than revoked from all". [`end-to-end.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/end-to-end.test.ts): "authoritative lists that name nobody are reported as blocked". |
| BR-05 | The policy of one account never affects another account. | [`adversarial.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/adversarial.test.ts): "two owners with a repository of the same name never share a policy". [`properties.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/properties.test.ts): "removing one owner never changes what another owner plans". |
| BR-06 | A type written in the file prevails over the type recorded in a custom property. | [`resolve.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/resolve.test.ts): "a type declared in the config wins over the recorded property". |
| BR-07 | The first classification rule that matches decides the type. | [`classify.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/classify.test.ts): "the first matching rule wins, so order in the file decides". |
| BR-08 | A run narrowed by `--repo` or `--type` leaves organization changes out, and says so. | [`end-to-end.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/end-to-end.test.ts): "a narrowed run leaves organization changes out and says so once". |
| BR-09 | Logins, repository names and team slugs compare without regard to case. | [`name-identity.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/name-identity.test.ts): "configured names, exclusions and selectors ignore case"; "members, roles, teams and parents match what GitHub holds in any case". |
| BR-10 | An archived repository is skipped and named, unless its policy unarchives it. | [`exit-contract.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/exit-contract.test.ts): "plan, apply and audit say they were skipped"; "a policy that unarchives one is planned as before". |
| BR-11 | A declaration that does not apply to the kind of account is reported, and fails the run with `--strict`. | [`applicability.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/applicability.test.ts): "--strict refuses a declaration that does not apply to the account with exit 2 and config.not-applicable, and writes nothing", "without --strict a declaration that does not apply to the account is only a warning". |
| BR-12 | A file that already exists in the repository is never overwritten. | [`plan.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/plan.test.ts): "a file that is already there is never re-seeded". |
| BR-13 | Organization membership changes one named person per command, after a confirmation that `--yes` can replace. | [`members.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/members.test.ts) answers the question of each of the three commands with `y` and with `n`, and checks the single request that is sent. [`name-identity.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/name-identity.test.ts): "members remove asks for the login as GitHub spells it". |
| BR-14 | A list of the configuration names each thing once; a duplicate is refused when the file loads. | [`config-duplicates.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/config-duplicates.test.ts): "listed twice is refused"; "names GitHub tells apart by case stay apart". |

## Safety

They bound the damage a run can do.

| ID | Requirement | Evidence |
| --- | --- | --- |
| SAF-01 | `config validate`, `inspect`, `audit`, `plan`, and `classify` without `--apply` send no write to GitHub. | [`read-only-commands.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/read-only-commands.test.ts) runs each command that contacts GitHub and checks that it sent no write. [`read-only-commands.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/read-only-commands.test.ts): "the same configuration makes apply send write requests". [`config-command.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/config-command.test.ts): "inspect config prints each selected owner under its name with the resolved configuration, and asks GitHub nothing". `config validate` only reads files. |
| SAF-02 | `apply` writes nothing before it is confirmed at the prompt or by `--yes`; an input that ends counts as a no. | [`confirmation.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/confirmation.test.ts): "asks y/N when nothing is destructive". [`exit-contract.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/exit-contract.test.ts): "a declined confirmation is changes pending, also when stdin just ends". |
| SAF-03 | A value that could not be read blocks its change and is never treated as absent. | [`adversarial.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/adversarial.test.ts): "an unreadable setting blocks rather than being read as absent". [`plan.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/plan.test.ts): "an unreadable current value is blocked, not silently applied". [`reads.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/reads.test.ts): "a listing without its expected key is unreadable, not empty". |
| SAF-04 | A change whose recorded prerequisite failed is not attempted. [Where the graph stops](../behavior/owner-reconciliation.md#where-the-graph-stops) lists the prerequisites. | [`dependencies.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/dependencies.test.ts): "a failed rename stops the ruleset that was going to name the new branch". [`apply.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/apply.test.ts): "a failed unarchive stops everything that would have been written after it". |
| SAF-05 | A saved plan is applied whole and unchanged, or refused for every account with the reason. The content of its seed files is part of it. | [`end-to-end.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/end-to-end.test.ts): "a saved plan is refused whole when"; "nothing is written for the first owner when the second is stale". [`plan-artifact.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/plan-artifact.test.ts): "a source file edited since the plan was made is refused, naming the file". [`planning-safety.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/planning-safety.test.ts): "that changed since the plan was saved refuses the file". |
| SAF-06 | These removals are refused: the only organization owner and the running account in `members remove` and `members convert`; the `admin` access of that account to a repository, also when it comes from a team; and an authoritative team or role that would take the account out, or deleting the only team that gives it a role. When the account is unknown, they are refused for every owner, `admin`, team member and role holder. [Other ways to lose access](../behavior/owner-reconciliation.md#the-account-the-run-uses) are not guarded. | [`members.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/members.test.ts): "the only owner cannot be removed, since nobody could administer what is left"; "the account the run is authenticated as cannot remove itself". [`name-identity.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/name-identity.test.ts): "an unknown actor blocks authoritative removals only"; "members remove refuses an owner when the actor is unknown". [`plan.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/plan.test.ts): "the account octoform runs as cannot revoke its own admin access". [`team-members.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/team-members.test.ts): "an authoritative block that would remove the running account is refused". [`roles.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/roles.test.ts): "an authoritative role that would revoke the running account is refused"; "a role listing only teams is refused when the running account holds it directly". [`planning-safety.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/planning-safety.test.ts): "is not revoked from the only one of them that gives it"; "a team that alone gives it a role is not deleted". |
| SAF-07 | Where GitHub replaces a whole resource, the settings that the policy does not mention are read and sent back. | [`preserve-unmodelled.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/preserve-unmodelled.test.ts): "keeps them through a write, on a repository and an organisation". [`branch-protection.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/branch-protection.test.ts): "an update keeps what the policy does not mention". [`truthful-reads.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/truthful-reads.test.ts): "updating reviewers keeps the rest of the environment". |
| SAF-08 | Every change carries a risk level. Deleting a team, a property definition, a label or a milestone, taking somebody off a team, and revoking access to a repository are `destructive`. Revoking an organization role and clearing a property value are `sensitive`. | [`collection-boundaries.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/collection-boundaries.test.ts): "a change that removes something is always destructive, whatever the family", for the collections of a repository. [`teams.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/teams.test.ts): "deleting a team is destructive, because its children go with it". [`properties.definitions.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/properties.definitions.test.ts): "removing a definition is destructive and has to be asked for by name". [`team-members.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/team-members.test.ts): "an authoritative block removes the people it does not name". [`roles.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/roles.test.ts): "an authoritative block revokes the holders it does not name". [`organization.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/organization.test.ts): "a setting that reaches every repository is sensitive; a profile field is not". |
| SAF-09 | A destructive change is applied only after the login of the account is typed, or with `--allow-destructive`. `--yes` alone does not authorize it. | [`confirmation.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/confirmation.test.ts): "counts, marks and recaps the destructive changes before asking"; "declines anything else, including y"; "--yes sends no write when a change is destructive"; "apply --plan --yes refuses the whole file, naming every destructive change". |

## Security

They protect credentials, private data and the terminal.

| ID | Requirement | Evidence |
| --- | --- | --- |
| SEC-01 | A configuration that holds a value or key shaped like an issued credential does not load, and the message does not repeat it. | [`credential-safety.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/credential-safety.test.ts): "is rejected without echoing it"; "a credential inside an imported file names that file, not the entry point". |
| SEC-02 | A saved plan never contains the token. | [`credential-safety.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/credential-safety.test.ts): "a token in the environment never reaches a saved plan". |
| SEC-03 | Text that comes from GitHub, the configuration, the arguments or a file name is escaped wherever it is printed for a person. The JSON document keeps it as it is. | [`printed-text.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/printed-text.test.ts): "layout survives, and values from outside do not"; "a GitHub error message"; "a label name stays as it is in the document". [`adversarial.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/adversarial.test.ts): "a description carrying a newline cannot forge a second report line". |
| SEC-04 | A saved plan is written whole or not at all, and only its owner can read it where the platform supports file modes. A path that holds anything but a regular file is refused. | [`plan-artifact.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/plan-artifact.test.ts): "a saved plan replaces the old file as a whole and leaves nothing beside it"; "a saved plan is readable by its owner only, whatever the old file allowed"; "a symbolic link is refused, and neither it nor its target changes". |
| SEC-05 | A seed file outside the directory of the file that declares it is refused. | [`imports.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/imports.test.ts): "a seed file outside the declaring file directory is refused". |
| SEC-06 | The token comes from an explicit argument, `GITHUB_TOKEN` or `GH_TOKEN`, in that order, and from nowhere else. | [`token-checks.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/token-checks.test.ts): "a token passed to createClient is sent instead of GITHUB_TOKEN and GH_TOKEN", "GITHUB_TOKEN is sent when both GITHUB_TOKEN and GH_TOKEN are set", "GH_TOKEN is sent when GITHUB_TOKEN is not set". |
| SEC-07 | The npm package is published through OIDC trusted publishing, with provenance and without a stored npm token. | [`.github/workflows/release.yml`](https://github.com/hector-ae21/octoform/blob/v0.6.0/.github/workflows/release.yml). Shown by the release workflow; it runs only when a version is published. |
| SEC-08 | The token of a GitHub App acts as the bot account of that App, and a plan it saves is refused to another App. | [`app-identity.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/app-identity.test.ts): "plans and applies as the bot account, asked for once"; "a saved plan is refused to the token of another app"; "does not remove or convert an owner". |

## Reliability

They make a result repeatable and complete.

| ID | Requirement | Evidence |
| --- | --- | --- |
| REL-01 | Every accepted change ends with exactly one outcome. | [`execute.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/execute.test.ts): "every planned change ends with exactly one outcome". |
| REL-02 | The same configuration and observed state always produce the same plan in the same order. | [`properties.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/properties.test.ts): "resolution and planning are deterministic for the same inputs"; "planning is ordered, not merely repeatable as a set". |
| REL-03 | Planning again after a complete apply finds no change. | [`end-to-end.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/end-to-end.test.ts): "plan, apply and plan again converge for". [`default-values.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/default-values.test.ts): "is planned once for", for values declared at their default. |
| REL-04 | One failure does not stop unrelated changes, repositories or accounts. | [`apply.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/apply.test.ts): "a failure in one endpoint does not stop the others from being attempted". [`execute.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/execute.test.ts): "a repository that throws fails its own changes and no others". [`properties.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/properties.test.ts): "an owner that fails to observe leaves every other owner untouched". |
| REL-05 | Listings are read across every page before they are compared. | [`truthful-reads.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/truthful-reads.test.ts): "a ruleset and an environment on the second page plan no change". [`reads.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/reads.test.ts): "rulesets are read across pages". |
| REL-06 | A partial GraphQL answer is never read as complete. | [`graphql.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/graphql.test.ts): "a partial response surfaces both halves instead of passing as success". |
| REL-07 | At most `--concurrency` repositories, four by default, are worked on at once. | [`concurrency.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/concurrency.test.ts): "mapWithConcurrency reaches its limit, never exceeds it and keeps the order of the results", "plan reads four repositories at a time when --concurrency is not given", "plan reads no more repositories at a time than --concurrency says". |
| REL-08 | A read that fails for a passing reason is sent again. A write that may have taken effect is not. | [`resilience.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/resilience.test.ts): "a read that got no answer is sent again"; "a POST answered 502 is sent once"; "a POST that got no answer is sent once"; "a GraphQL mutation answered 502 is sent once". |
| REL-09 | A rate limit of a minute or less is waited out, at most twice. A longer one fails at once and says when it resets. | [`resilience.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/resilience.test.ts): "a rate limit is waited out twice and then fails"; "a wait over the limit fails at once naming the reset time". |
| REL-10 | Every resource family plans from its input alone, blocks when its state cannot be read, and plans nothing a second time. | [`resource-conformance.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/resource-conformance.test.ts): "every registered family is covered"; "blocks, and removes nothing, when the state cannot be read"; "plans nothing a second time". |

## Usability

They make the result usable by a person and by a script.

| ID | Requirement | Evidence |
| --- | --- | --- |
| USA-01 | A run ends on the most severe exit class it met, in the order `5`, `3`, `2`, `4`, `1`, `0`. | [`exit-contract.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/exit-contract.test.ts): "failed outranks authentication, which outranks blocked"; "a repository that cannot be read is class 4 for plan and apply". |
| USA-02 | With `--format json`, every command writes one JSON document to standard output, also when it fails, and the document matches the published schema. | [`json-output.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/json-output.test.ts), which validates the document of every command against the schema. [`exit-contract.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/exit-contract.test.ts): "prints one document for several owners". |
| USA-03 | A configuration error names the file and the path, and suggests the closest known key. | [`multi-owner.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/multi-owner.test.ts): "an unknown key is rejected with the file, the path and a suggestion"; "a value of the wrong kind is rejected with its path". |
| USA-04 | Every blocked change and every warning carries its reason and a stable code. When a read failed, the reason says why. | [`diagnostic-codes.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/diagnostic-codes.test.ts): "carries the code beside its text"; "every blocked change and warning of the goldens has a listed code"; "a failed read says why". |
| USA-05 | The help text and the published command reference come from one contract. | [`reference-artifacts.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/reference-artifacts.test.ts): "the CLI manifest is the exact runtime help contract". |
| USA-06 | A run warns when less than a tenth of the rate limit is left at its start. | [`discovery.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/discovery.test.ts): "rateLimitWarning warns once the remaining budget drops below ten percent". [`token-checks.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/token-checks.test.ts): "apply --plan warns when few API requests remain, and asks who the token is only once", "inspect capabilities warns when few API requests remain". |

## Compatibility

They say what a user can rely on across versions and platforms.

| ID | Requirement | Evidence |
| --- | --- | --- |
| COM-01 | Octoform runs on Node.js 22 or later, and says so on an older version; versions 22, 24 and 26 pass the full verification. | [`exit-contract.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/exit-contract.test.ts): "the entry point refuses a Node older than the package declares". [`.github/workflows/ci.yml`](https://github.com/hector-ae21/octoform/blob/v0.6.0/.github/workflows/ci.yml) shows the versions, in the pull-request workflow. |
| COM-02 | REST requests name the GitHub API version `2026-03-10`, the one the API register was audited against. | [`api-version.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/api-version.test.ts): "every REST request carries the version and a GraphQL one does not"; "the version sent is the version of the audited API register". |
| COM-03 | A single-owner configuration keeps its meaning beside the multi-owner shape. | [`multi-owner.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/multi-owner.test.ts): "a legacy single-owner file resolves to exactly one scope"; "a version 1 single-owner file is accepted unchanged". |
| COM-04 | The published JSON Schema and the loader accept the same shape. | [`config-shape.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/config-shape.test.ts): "the shape the loader enforces matches the published JSON Schema". |
| COM-05 | A saved plan from another schema or Octoform version is refused. | [`plan-artifact.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/plan-artifact.test.ts): "a plan written against another schema version is refused"; "a plan from another octoform version is refused when the version is given". |

## Supportability

They keep the product maintainable.

| ID | Requirement | Evidence |
| --- | --- | --- |
| SUP-01 | A change in the GitHub REST or GraphQL contract that Octoform relies on is detected. | [`github-api-drift.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/github-api-drift.test.ts): "new operations and structural contract changes require review". |
| SUP-02 | Every GitHub route in use is registered with the capability and permission it needs. | [`reference-artifacts.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/reference-artifacts.test.ts): "every implemented route has capabilities and permission evidence". [`api-surface.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/api-surface.test.ts): "every relevant REST operation is explicitly reviewed". |
| SUP-03 | The planning and configuration modules do not import the GitHub client. | [`no-plan-names-in-planning.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/no-plan-names-in-planning.test.ts): "pure planning modules never import the GitHub transport". |
| SUP-04 | The code contains no rule for one ecosystem, platform or naming convention. | [`CONTRIBUTING.md`](https://github.com/hector-ae21/octoform/blob/v0.6.0/CONTRIBUTING.md). **Gap:** A contribution rule. No test enforces it. |
| SUP-05 | Every public export is documented in the API reference. | [`api-docs.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/api-docs.test.ts): "the API reference covers every supported package export". |
| SUP-06 | A release has matching package, lockfile, changelog and tag versions. | [`release-metadata.test.ts`](https://github.com/hector-ae21/octoform/blob/v0.6.0/test/release-metadata.test.ts): "matching metadata has no problems"; "a published version is refused". |

## Not specified

No target for response time, throughput or the size of an organization is
published, so none is stated here. The number of requests of a run grows with
the number of repositories it examines and the resources their policies name.
