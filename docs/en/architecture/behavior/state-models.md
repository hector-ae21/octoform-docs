---
title: State models
description: Follow configuration processing and planned changes through complete Octoform 1.x lifecycles.
---

# State models

Three state machines describe how a configuration is processed, how one
desired-state difference ends, and how one person moves in and out of an
organization.

## Configuration lifecycle

<div class="site-diagram" role="region" aria-label="Scrollable UML configuration lifecycle state diagram" tabindex="0" markdown>

![UML state diagram of a configuration, from unloaded through loading, normalizing, resolving and observing to planned, skipped or unexamined](../../../assets/diagrams/configuration-lifecycle.svg){ width="864" height="1056" }

</div>

[Open the PlantUML source](../../../assets/diagrams/sources/configuration-lifecycle.puml)

A configuration becomes normalized only after composition and validation.
Resolution repeats for each repository. A repository with `manage: false` is read
and stays visible, and nothing is planned for it. An archived repository is skipped
and named, unless its policy unarchives it. Observation can preserve an explicit
unreadable value inside a valid plan: that blocks the change it belongs to. A
repository that cannot be read at all is reported as not examined, and the rest
of the run continues.

## Change lifecycle

<div class="site-diagram" role="region" aria-label="Scrollable UML change lifecycle state diagram" tabindex="0" markdown>

![UML state diagram showing candidate, no-drift, blocked, planned, declined, stale, accepted, and the applied, failed, and blocked outcomes of a change](../../../assets/diagrams/change-lifecycle.svg){ width="1292" height="705" }

</div>

[Open the PlantUML source](../../../assets/diagrams/sources/change-lifecycle.puml)

A candidate becomes executable only when current state is readable, drift
exists, and capability evidence supports the operation. Blocked changes end as
reported-only evidence. A planned change can end after read-only planning, after
a declined confirmation, or because its saved plan is stale: a check on the file
failed, or GitHub moved. Once accepted, it ends with exactly one outcome.

"Blocked" therefore appears twice, with the same meaning at two moments: while
planning, because the change cannot be proven safe, and while applying, because
something it waits for failed. In neither case is a request sent.

No transition exists from blocked directly to accepted. The cause must
change, and a new invocation must observe and plan again.

## Membership lifecycle

<div class="site-diagram" role="region" aria-label="Scrollable UML organization membership lifecycle state diagram" tabindex="0" markdown>

![UML state diagram of how a person moves between unknown, invited, member, owner and outside collaborator, and the member command behind each move](../../../assets/diagrams/membership-lifecycle.svg){ width="1244" height="619" }

</div>

[Open the PlantUML source](../../../assets/diagrams/sources/membership-lifecycle.puml)

The three member commands cause some of these moves; the person or GitHub causes
the others. Each command asks first, unless `--yes` replaces the question. After a
failed invitation, `members invite` can send a new one. Octoform holds no copy of this state and reads it again each time.
`inspect members` reports it, with the age of each waiting invitation. A person
who is already invited is not invited again.

`members remove` reports an outside collaborator as somebody who is not a member
and changes nothing.
