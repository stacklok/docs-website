# Decision: surface-first navigation with single-owner content

Status: adopted, December 2026. Applies to the ToolHive section of the docs
site. For the resulting model and the list of changes, see the
[overview](./README.md). For questions this work raised for engineering, see
[open questions](./open-questions.md).

## Context

ToolHive spans five product surfaces: the desktop app (ToolHive UI), the CLI,
the Kubernetes Operator, Virtual MCP Server (vMCP), and the Registry Server.
The docs were organized by surface, with a separate Resources navbar section
for concepts, integrations, tutorials, FAQ, and support.

An assessment of that structure found four problems:

- **Resources was a silo.** All 23 of its pages were ToolHive content, but they
  sat behind a separate navbar item, so a reader in the middle of a ToolHive
  task had to switch sections to find the explanation or integration they
  needed.
- **Explanations were scattered.** The same component was explained on its
  section index, a separate intro page, the landing page, and a concept page.
  The landing page alone described each component three times. Readers
  couldn't tell which explanation was a prerequisite and which was an
  alternative.
- **Reference facts were copied into guides.** Metric names, audit event
  fields, and Cedar policy attributes appeared in several guides and concept
  pages, and the copies had drifted. Merging them later surfaced more than a
  dozen factual conflicts.
- **"Integrations" hid applicability.** Grouping pages by "third-party" told
  readers nothing about whether a page applied to their surface. Every
  integration page turned out to be Kubernetes-only or vMCP-only, except
  OpenTelemetry.

A pilot on the vMCP section (November 2026) tested a fix: a short task-router
index, one canonical explanation, and local and Kubernetes paths side by side.
The pilot proposal recommended going further and reorganizing the whole section
by reader task.

## Options considered

| Option                                      | Summary                                                                                                                                                                         | Outcome                                                                                                     |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Keep surfaces, fix cross-links              | Minimal change; fold Resources into ToolHive                                                                                                                                    | Too small: leaves scattered explanations and copied reference in place                                      |
| Task-first navigation                       | Top-level groups by reader goal (Start here, Use servers and skills, Deploy and operate, Publish and share, Understand, Reference, Help), with surface choices inside each task | Prototyped as a spike; rejected (see below)                                                                 |
| Audience paths                              | Separate paths for individual developers and platform operators                                                                                                                 | Rejected early: one person often plays both roles, and parallel manuals reproduce shared content            |
| Diataxis as the top level                   | Tutorials, how-to, explanation, reference as navigation                                                                                                                         | Rejected early: one journey would cross four branches. Diataxis still governs page type within each section |
| **Surface-first with single-owner content** | Surfaces stay the homes for procedures; every explanation and reference fact gets one home; routers replace intro pages                                                         | **Adopted**                                                                                                 |

## How the decision was made

The two credible options, task-first and surface-first, were each prototyped as
a complete design spike. Each spike placed every one of the 129 authored
ToolHive pages in a sidebar tree, listed the content changes it required, and
walked the same 12 reader tasks through its tree. In parallel, five content
audits mapped duplication and ownership across authentication, backend
identity, telemetry, client connectivity, and shared topics (groups, tool
optimization, registries, secrets). The audits informed both options equally,
because content ownership doesn't depend on navigation.

### Reader task walkthroughs

Selections from the ToolHive landing page to the page that completes the task.
These are editorial estimates from the spikes, made before implementation, not
observed reader behavior.

| Reader task                                                                 | Task-first                               | Surface-first              |
| --------------------------------------------------------------------------- | ---------------------------------------- | -------------------------- |
| Run a first local server and connect a client                               | 1                                        | 1                          |
| Deploy on Kubernetes, expose a server remotely, add OIDC                    | about 9                                  | 5                          |
| Try vMCP without a cluster                                                  | 3 (1 via router)                         | 2                          |
| Set up telemetry from the CLI                                               | 3                                        | 3                          |
| Set up telemetry on Kubernetes                                              | 3                                        | 2                          |
| Configure Okta for vMCP                                                     | 4                                        | 4                          |
| Use HashiCorp Vault for secrets                                             | 3                                        | 2                          |
| Curate a custom catalog for a team                                          | 2                                        | 2                          |
| Look up a Cedar policy attribute                                            | 2                                        | 2                          |
| Tell client auth, backend auth, and the embedded authorization server apart | 2 to 4, no comparison                    | 1, with a comparison table |
| Find FAQ or support                                                         | 2                                        | 1                          |
| "I use the CLI; where are the CLI docs?"                                    | 2, with CLI pages spread across 5 groups | 1                          |

Compared with the old navigation, task-first improved the tasks that start from
a goal rather than a component: the first local server, Okta for vMCP, Vault, a
custom catalog, and comparing the auth layers. Most of that improvement came
from removing the Resources silo and adding routers, which the surface-first
design also does, so in the table the two designs tie on those tasks or
surface-first needs fewer selections. Task-first did worse for readers who
already know their component: someone who installed the desktop app, has
`thv`, or was told to deploy the operator. Selection counts measure effort, not
whether a reader recognizes the right first step, so they are one input among
several.

### Why task-first was rejected

The deciding factors were structural, not the walkthrough counts:

- **Few pages actually merge.** Only four UI/CLI page pairs (registry browsing,
  groups, secrets, token exchange) had matching enough structure to become one
  tabbed page. The rest differ in substance: UI pages are screenshot-driven,
  CLI pages are flag-driven, and Kubernetes pages are CRD-driven. Those stay
  parallel, so about 25 sidebar labels would need a surface suffix such as
  "(CLI)" or "(Kubernetes)". That rebuilds the component split at the leaf
  level, with longer labels.
- **Oversized, misleading groups.** "Deploy and operate" would hold 47 entries,
  with "Secure access" four levels deep, which is cramped on mobile. Local
  vMCP, a primary path for evaluating aggregation, would sit under "Deploy and
  operate", where a reader who isn't deploying anything wouldn't look.
- **Harder authoring.** Every new page would need two placement decisions, a
  task and a surface, and the upstream release automation would need new
  placement rules.
- **The Registry Server stays an island either way.** It's a separately
  deployed service with its own auth, audit, and telemetry configuration, so
  task-first would have kept it as a component section anyway.

### Live A/B test

After the decision, the task-first alternative was built as a working preview
for the part of the site where it could make a difference: the desktop app and
CLI pages. Kubernetes, vMCP, and the Registry Server were left alone because
their task groups would match today's sections. See the
[spike write-up](./spike-task-first.md).

Comparing the two previews confirmed the decision, for reasons the estimates
above didn't capture. Readers choose a surface once, so making them choose it
again inside every task is repetitive. Once they've chosen, the next task on
their surface is scattered across many task groups, where the surface-first
sidebar keeps it in one list. For search engines and agents the two versions
are equivalent, because the pages and URLs are identical.

### Tabbed pages for parallel procedures

A third way to make navigation task-first is to merge each UI/CLI page pair
into one page with tabs, synced so a reader's choice of surface carries across
pages. It was rejected:

- **Benefits.** Fewer pages, one URL per task, and synced tabs work well for
  human readers.
- **Drawbacks for agents.** In the generated `.md` page versions behind
  `llms.txt`, the tab names become a bare list and every panel follows with no
  label or separator. A web-fetch tool sees the same thing in the HTML: the tab
  names once, then the panels run together, leaving an agent to infer where the
  UI steps end and the CLI steps begin. Panels with similar content, which
  parallel procedures always have, are hard to tell apart.
- **Search.** All panels are in the HTML, so the content is indexed, but one URL
  then serves two audiences with different steps.

A follow-up change ([#1429](https://github.com/stacklok/docs-website/issues/1429))
starts each tab panel with its label in the agent-readable output, which removes
the agent drawback for every tab set. Parallel UI and CLI procedures still stay
as separate pages, because one URL would serve two audiences and most page pairs
differ in substance (see
[Why task-first was rejected](#why-task-first-was-rejected)). Within a page,
tabs work for any parallel variants, such as choosing a secrets backend in
Kubernetes or the MCP server guides' UI, CLI, and Kubernetes snippets. Panel
length and readability for human readers decide when content moves to its own
page.

A related finding: the same web-fetch check flattened code blocks onto one line,
on every page, not just tabbed ones. The generated `.md` versions keep code
line breaks, so they're the better source for agents.

## Decision

Keep the five surfaces as the homes for procedures, and change everything
around them:

1. Fold Resources into the ToolHive sidebar. Integration pages go under the
   surface they apply to; shared explanations go in a small Concepts area
   (Understand ToolHive, Security and identity, Observability); FAQ and
   support go under Help.
2. Give every explanation one home in `concepts/`, including one canonical
   explanation per component. Retire the separate section intro pages.
3. Give every reference fact one home in `reference/`. Guides link to it
   instead of copying tables.
4. Make the landing page and each section index a task router.
5. Extract material shared by several procedures into one shared page or
   partial (for example, embedded authorization server options shared by
   MCPServer and VirtualMCPServer).

### What was borrowed from task-first

- Task routers on the landing page and every section index, so a reader who
  starts from a goal still reaches the right procedure in one or two
  selections.
- A capability-level Security and identity entry whose landing page compares
  client authentication, authorization, backend authentication, and the
  embedded authorization server, then routes to each surface's setup page.
- Explicit cross-surface links where a reader is likely to look in the wrong
  place, such as local vMCP from the CLI, Vault from local secrets, and the
  client handoff at the end of every page that publishes an endpoint.

## Consequences

Accepted trade-offs:

- **Readers still pick a surface first.** The landing page and section
  routers carry the job of helping readers who don't know which component they
  need. A search arrival deep inside a section gets less task framing.
- **Parallel procedures remain by design.** Client configuration, secrets,
  groups, auth setup, and telemetry keep a page per surface, because the steps
  differ. Shared explanation inside those pages moved to the owning concept or
  reference page, which limits drift.
- **Some URLs changed.** Folders follow sidebar sections so contributors and
  agents find files where the navigation shows them. The pages that moved
  sections (the former `integrations/` and `tutorials/` folders, and
  `registry-criteria.mdx`) moved folders too, with redirects from the old URLs.
- **"Readers choose a surface once" fits repeat local use, not every
  journey.** Someone handed a team's endpoint, or operating a gateway across
  the Kubernetes Operator and vMCP pages, crosses surfaces by design. Those
  journeys get intent-first entry points instead of a different tree: the
  guide for connecting to a team's server, the Kubernetes links on the vMCP
  index, and next steps that branch by resource type.

Benefits observed during implementation:

- Concentrating each topic in one place surfaced factual conflicts the
  duplicates had hidden, which were resolved against ToolHive source. See the
  [overview](./README.md#corrections-found-along-the-way).
- Large pages shrank where content was shared: the Kubernetes embedded
  authorization server guide went from 1,635 to 343 lines, the observability
  concept from 520 to 196, and the landing page from 264 to 100.
- The migration cost was moderate: 18 new redirects and 8 updated destinations
  in `vercel.json`, covering 12 moved or renamed pages and the retired section
  intros. Pages that stayed in their section kept their URLs.
- Everything built here carries over if task-first is revisited: the routers,
  single-owner explanations, reference pages, and the removal of Resources.

## When to revisit

Revisit this decision if reader data shows any of these:

- Search and analytics show readers repeatedly landing in the wrong surface's
  procedure for their task.
- Landing-page task routing is heavily used while section indexes aren't,
  suggesting readers think in tasks rather than surfaces.
- The number of surfaces grows, or two surfaces converge enough that their
  procedures could merge.
