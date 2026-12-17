# Spike: task-first navigation for local use

Status: not adopted (December 2026). The branch `docs/toolhive-ia-task-first`
is kept as a working example of the alternative. See [Result](#result).

## What this spike tests

The [decision record](./decision.md) chose surface-first navigation. This spike
tests the strongest version of the task-first alternative in the one place it
could change the reader's experience.

For the Kubernetes Operator, vMCP, and the Registry Server, the component is the
task: a task-first "Deploy on Kubernetes" or "Combine servers with vMCP" group
would hold the same pages, in the same order, as today's sections. So those
sections are unchanged here. The difference is concentrated in the local half,
where the desktop app and the CLI each have a page for most tasks.

## What differs from the pilot branch

Only navigation, labels, and one new page. No content merges, no tabs, no URL
changes, and no redirects.

- The ToolHive UI and ToolHive CLI sidebar sections are replaced by task groups
  under Get started, Use MCP servers, and Skills and plugins: Find MCP servers,
  Run MCP servers, Configure MCP servers, Connect your AI client, Connect to a
  team's server, Organize servers into groups, Manage secrets, Restrict file
  and network access, and Use agent skills.
- Inside each task, the existing pages appear with short labels such as "In the
  UI" and "With the CLI". A `pagination_label` names the surface so Next and
  Previous links read correctly out of context.
- One new page, [Connect to an MCP server your team runs](../../../docs/toolhive/connect-to-a-remote-server.mdx),
  explains a choice readers actually face: connect through the UI, the CLI, or
  directly in a client.
- Browse by component lists the UI and CLI index pages and links to the
  Kubernetes, vMCP, and Registry Server sections, for readers who think in
  products.
- CLI authentication, telemetry, testing, build, and CI stay together in a
  collapsed Advanced CLI workflows group. The CLI command reference moves to
  Technical reference.
- Kubernetes Operator, vMCP, and Registry Server sit under Run ToolHive for a
  team, unchanged.

## Why most task groups have no router page

Router pages were the planned way to introduce each task. Building the spike
showed they'd be thin for most tasks: the choice between the desktop app and
the CLI is made once, not per task, so a router for "Manage secrets" would only
say "use the UI page if you use the UI". A link-only router would hurt readers
and search alike, so the task groups are plain sidebar categories with no page
of their own. The only task with a genuine per-task choice got a page.

## Findings while building

- **Page granularity decides how clean a task is.** Six tasks map one UI page to
  one CLI page and read cleanly: find, run, configure, connect clients, groups,
  and secrets. Others don't line up. Tool customization is its own UI page but
  a section of the CLI configuration page; file and network restrictions are one
  UI page and four CLI pages; UI skills span four pages and CLI skills one.
- **Surface qualifiers are still needed.** 27 of the UI and CLI pages carry a
  label that names the surface. 14 of those are the short "In the UI" or "With
  the CLI" form, which reads well inside a task group. The rest, such as
  "Permission profiles (CLI)", appear where the two surfaces' pages don't pair
  up.
- **Identical titles surface.** Eight UI and CLI page pairs share a title (for
  example "Run MCP servers" and "Client configuration"). The component tree hid
  this; a task tree exposes it in breadcrumbs, browser tabs, and search results.
  If task-first is adopted, those titles should name their surface, which would
  also help search results regardless of navigation.

## How to compare

Walk the same tasks on both previews and note where you hesitate:

1. Run a first local server and connect an AI client.
2. Connect to an MCP server another team runs.
3. Configure a secret and restrict network access for a local server.
4. Install an agent skill.
5. Find the CLI docs when you already know you use the CLI.
6. Find the desktop app docs when you already know you use the app.
7. Get from the landing page to Kubernetes deployment.

Also compare:

- Sidebar length and depth on desktop and mobile.
- Whether each task group's contents are obvious from its label.
- How search results and agent-readable pages (`/llms.txt` and the `.md`
  versions) read. Pages stay single-surface on both branches, so they should
  match.

## Result

The docs owner compared the two previews and rejected the task-first version
for human readers, for two reasons the walkthrough estimates had missed:

- **Repetitive navigation.** Every task needs a second click to pick the
  surface, even though readers choose their surface once and keep it.
- **Lost continuity once a surface is chosen.** A reader who has settled on the
  CLI or the desktop app has to hunt across a dozen task groups for the next
  task on that surface. The surface-first sidebar keeps it in one list.

For search engines and agents, the two versions are equivalent: both serve the
same single-surface pages at the same URLs, and the generated `llms.txt` and
`.md` files don't depend on the sidebar.

Two pieces of the spike were kept on the adopted branch: the
[Connect to an MCP server your team runs](../../../docs/toolhive/connect-to-a-remote-server.mdx)
page, and surface-qualified titles for the eight UI and CLI page pairs that had
shared a title.
