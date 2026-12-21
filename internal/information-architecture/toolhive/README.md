# ToolHive information architecture

Status: adopted. The vMCP pilot (November 2026) was extended to the whole
ToolHive section in December 2026. This page records the model, why it was
chosen over the alternatives, what changed, and what's still open. The authoring
rules that follow from it are in
[AGENTS.md](../../../AGENTS.md#information-architecture) and the
[style guide](../../../STYLE-GUIDE.md#section-index-pages).

## The model

Procedures are organized by product surface; explanations and reference facts
each have one home.

- **Procedures live with their surface.** ToolHive UI, CLI, Kubernetes Operator,
  vMCP, and Registry Server remain the sidebar sections for how-to guides and
  quickstarts, because the steps genuinely differ per surface (UI forms, CLI
  flags, CRD fields).
- **One home per explanation.** Each concept is explained once in `concepts/`,
  including one canonical explanation per component (`vmcp.mdx`,
  `kubernetes-operator.mdx`, `registries.mdx`, `architecture.mdx`). Procedures
  keep a sentence of orientation and link to it.
- **One home per reference fact.** Metric and attribute names, audit event
  fields, and policy attributes live in `reference/`. Guides link to them
  instead of copying tables.
- **Section indexes are task routers.** No section has a separate Introduction
  page. The landing page and each section index map reader tasks to the
  procedure that completes them.
- **No Resources silo.** All former Resources content is in the ToolHive
  sidebar. Third-party integration pages sit under the surface they apply to and
  are listed on the landing page. Shared explanations sit under Concepts
  (Understand ToolHive, Security and identity, Observability). FAQ, support, and
  contribution material sit under Help.
- **Folders match sidebar sections.** Pages that moved into another section
  moved folders too (for example `integrations/vault.mdx` became
  `guides-k8s/vault.mdx`), with redirects from the old URLs.

## Why this model

The pilot proposal recommended reorganizing the whole section by reader task.
Two design spikes compared that with the surface-first model by placing every
page and walking the same 12 reader tasks through each tree. Surface-first won
on structure: task-first left most UI, CLI, and Kubernetes pages parallel
anyway, needed surface suffixes on about 25 labels, and produced a 47-entry
"Deploy and operate" group. The full rationale, the options considered, and the
walkthrough evidence are in [the decision record](./decision.md). A working
task-first alternative was built and compared live; see the
[spike write-up](./spike-task-first.md).

## What changed

### Navigation and URLs

| Change                                                                      | Redirect                                                   |
| --------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Resources navbar item and sidebar removed                                   | None; pages kept their URLs                                |
| `guides-vmcp/intro` retired (pilot)                                         | `/toolhive/concepts/vmcp`                                  |
| `guides-k8s/intro` became the operator concept                              | `/toolhive/concepts/kubernetes-operator`                   |
| `guides-registry/intro` became `registries`                                 | `/toolhive/concepts/registries`                            |
| `guides-k8s/connect-clients` renamed                                        | `/toolhive/guides-k8s/expose-mcp-servers`                  |
| `/toolhive/integrations` generated index                                    | `/toolhive#integrations` (landing page list)               |
| `/toolhive/tutorials` generated index                                       | `/toolhive`                                                |
| `guides-registry/deploy-operator` removed                                   | `/toolhive/guides-registry/migrate-to-helm`                |
| Pages in `integrations/` and `tutorials/`, and `concepts/registry-criteria` | The folder of their sidebar section, one redirect per page |
| `/toolhive/concepts` generated index                                        | None; kept as the Understand ToolHive category             |

The retired Cloud UI notice is no longer in the sidebar, and its URL still
works. The Registry Server Operator deployment guide was removed because the
`MCPRegistry` CRD is deprecated; the migration guide to Helm remains.

Inside each section, how-to guides are grouped by journey phase: the Kubernetes
Operator into Run MCP servers, Expose MCP servers, Authentication and
authorization, and Operate; vMCP into Authentication and authorization, Optimize
and compose tools, and Operate; the Registry Server into Deploy, Publish
entries, Authentication and authorization, and Operate. The CLI keeps
authentication, telemetry, and build workflows in a collapsed Advanced workflows
category, because the CLI is a single-user tool and multi-user setups belong on
Kubernetes.

### Content ownership

| Topic             | Owner                                                                                                     | Former duplicates                                                                                       |
| ----------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| ToolHive overview | `concepts/architecture.mdx`; the landing page routes                                                      | Landing page described each component three times                                                       |
| Operator          | `concepts/kubernetes-operator.mdx`                                                                        | K8s index and intro                                                                                     |
| Registries        | `concepts/registries.mdx` (built-in catalog, custom files, Registry Server, contributing)                 | "Built-in vs Registry Server" explained in eight places                                                 |
| Endpoints         | `guides-k8s/expose-mcp-servers.mdx`; every publish procedure ends with a "Connect clients" handoff        | Consumption steps repeated in connect-clients, ngrok, and the UI/CLI remote pages                       |
| Telemetry         | `concepts/observability.mdx` (model), `reference/telemetry.mdx` (names), OpenTelemetry tutorial (stack)   | Metric dictionaries in the concept, vMCP guide, and remote proxy guide; collector setup in three guides |
| Audit             | `reference/audit-events.mdx`                                                                              | Field and event tables in the K8s logging and vMCP audit guides                                         |
| Tool optimization | `concepts/tool-optimization.mdx`, including "Choose a technique"                                          | Technique comparison lived only in the code mode guide                                                  |
| Client auth       | `concepts/auth-framework.mdx` (model), `concepts/cedar-policies.mdx` (writing policies), policy reference | Entities, config fields, and claim resolution repeated across the Cedar concept and the reference       |
| Embedded auth     | `guides-k8s/embedded-auth-server-options.mdx` for shared options                                          | About 1,100 lines repeated between the MCPServer and VirtualMCPServer guides                            |

### Corrections found along the way

Merging duplicates surfaced contradictions, which were resolved against ToolHive
source. Examples: the K8s tool filter example filtered names it also renamed;
vMCP filters match original tool names while MCPServer filters match overridden
names; `endpointPrefix` only rewrites SSE endpoints; the operator ignores
`spec.config.telemetry` on a VirtualMCPServer; the OpenTelemetry tutorial used
the removed `spec.telemetry` field; and the landing page described vMCP as
Kubernetes-only.

## Open items

- **Engineering questions, upstream issues, and untested content:** see
  [open questions](./open-questions.md).
- **Possible follow-ups:** a shared secrets concept if local and Kubernetes
  secrets keep diverging; moving FAQ usage-metrics detail into reference; an
  in-page option index or a split for the embedded authorization server options
  page, if readers get lost in it.
