# Stacklok Enterprise restructure plan

Status: implemented, December 2026. This is the plan the restructure started
from, kept for context. Where the work departed from it, a **Superseded** note
says what happened instead; the [decision record](./README.md) describes the
result.

## Problems with the previous structure

The navigation split Stacklok Enterprise by audience. Platform teams got the
**Stacklok Platform** tab, and AI and IT admins got the **AI Gateway** and
**Connector Gateway** tabs. In practice the split ran along Helm versus console
work, both audiences needed both, and readers bounced between tabs.

1. **Gateway setup lived outside the gateway sections.** The AI Gateway and
   Connector Gateway Helm pages (about 500 and 800 lines) sat under Platform
   setup, so each gateway overview sent readers to another tab before they could
   start. It also made the gateways feel separate from the platform.
2. **Platform setup mixed install, configuration, and reference.** One category
   held the install guides, Day-2 configuration, the Helm values pages, and API
   reference pages. The main deployment page was about 1,000 lines, much of it
   dependency configuration. The result read as more complex than the happy
   path is.
3. **"Govern the platform" was organized around a component, not a task.** The
   Enterprise Manager is a platform-services component, and its pages covered
   the directory, client policy, skills, and degraded mode, which readers
   approach as separate jobs.

## Goals

- One place to find everything about Stacklok Enterprise, organized by the job
  the reader is doing.
- A fast path to a working evaluation install, separate from the production
  install path.
- A short, clearly sequenced install path, with optional and advanced
  configuration out of the way.
- Gateways presented as parts of the platform, each with its own section for
  day-to-day administration.
- Diataxis where it helps: quickstarts stay tutorials, reference sits in its own
  section at the bottom, and explanation lives in each section's overview page
  instead of a separate Concepts group.

## Navbar

Previous: Stacklok Platform | ToolHive MCP & skills | AI Gateway | Connector
Gateway | Resources

Planned: **Stacklok Enterprise** | **ToolHive** | **Mecatl**

- Merge the three enterprise sidebars into one.
- Rename the ToolHive tab to **ToolHive**. The other navbar items are product
  names, and a capability list ("MCP & skills") goes stale as ToolHive grows.
- Fold Resources into the ToolHive sidebar (part of the ToolHive restructure).
- Add **Mecatl** as an external link to its own docs site.
- No navbar dropdowns for now. If the gateways later need navbar visibility,
  Stacklok Enterprise could become a dropdown that deep-links into the same
  sidebar.

## Planned sidebar

```text
Overview, Architecture, Compare editions

GET STARTED
  Try Stacklok Enterprise locally   (wraps the kind-keycloak reference architecture)
  Send your first model request
  Connect your first connector

INSTALL
  Install the platform              (short ordered checklist)
    Plan your deployment
    Install with Helm
    Air-gapped install, SUSE Rancher Prime, Verify the distribution
  Connect your identity provider
  Add components                    (Registry Server, AI Gateway, Connector Gateway: Helm only)

MANAGE USERS AND ACCESS
  The console, Users and groups, Provision users, Service accounts,
  Virtual API keys, Roll out to users

AI GATEWAY
  Overview, Model providers, Model routing, Model access, Budgets,
  Guardrails, Kubernetes workloads, Migrate from the legacy gateway

CONNECTOR GATEWAY
  Overview, Connectors, Access policies, Policy webhooks,
  Support users' access, Kubernetes workloads, Tool usage

TOOLHIVE IN STACKLOK ENTERPRISE
  Overview, Stacklok CLI, Client policies, Skills catalog,
  Enterprise authorization

OPERATE
  Telemetry, Audit logs, Rotate the encryption key, Upgrade

REFERENCE
  Helm values, APIs, CRDs
```

**Superseded:**

- The two gateway sections sit under a **Platform capabilities** heading, which
  also holds the Skills catalog. The catalog lives in the Enterprise Manager and
  doesn't build on ToolHive, so it moved out of ToolHive in Stacklok Enterprise.
- Connect your identity provider sits inside Install, between Plan and Install
  with Helm, because the install needs its values.
- Install variants and Verify the distribution are grouped under Other install
  options.
- The Upgrade page wasn't written; it's an open item.

## Section notes

**Section landing pages.** Each category's landing page would be navigation
only, with explanation in an Overview page as its first child. **Superseded:**
the gateway indexes still explain and route. The wrapper index and intro pairs
(Enterprise Manager, enterprise authorization) were removed as planned.

**Get started.** The platform needs a configured identity provider before it
starts, so no single starter values file works everywhere. The `kind-keycloak`
reference architecture solves this for evaluation: a local kind cluster with a
bundled Keycloak realm, sample users and groups, and a sample MCP server,
verified against each release. The docs page explains; the repository holds the
runnable scripts and values, tagged per release, and the docs don't duplicate
them. The quickstarts build on that install in order.

**Install.** The landing page is a short ordered checklist. Install pages follow
one template: "Before you begin," numbered steps with optional actions inline,
a verification step, and Next steps. Platform variants are sibling pages, and
as reference architectures for those platforms land, each links to its runnable
architecture.

The plan split the deployment page into Plan your deployment and Install with
Helm, and moved the dependency subsections (the Enterprise Manager database,
credential encryption, SCIM identity providers, Redis and PostgreSQL defaults)
out of the main flow. **Superseded:** the directory, its database, and gRPC TLS
are required for either gateway, so Install with Helm installs them, relying on
the chart's global switches. Only genuinely optional settings (shared database
defaults, GitOps-managed keys, Redis access control, renamed components,
in-cluster preflight) moved to Advanced configuration. Preflight stayed in
Install with Helm, because it needs the finished values file.

**Add components** pages keep Helm enablement, endpoint publishing, and
verification. Conceptual material moved to the gateway overviews.

**Manage users and access** replaces "Govern the platform." The Architecture page
explains the Enterprise Manager once, so section pages don't need to.

**AI Gateway and Connector Gateway** sections are for day-to-day administration
through the console and API. Telemetry and audit log pages moved to Operate.

**ToolHive in Stacklok Enterprise** holds the enterprise layers over ToolHive
and bridges to the ToolHive docs: an overview of the bundled runtime and when to
run a vMCP rather than register a connector, then the Stacklok CLI, client
policies, and enterprise authorization. Shared runtime content stays documented
once, in the ToolHive sidebar.

**Operate.** Telemetry and audit logging are configured globally
(`global.stacklok.telemetry` and `global.stacklok.audit`), so each gets one page
that starts from the global settings and then covers each component. Operate
stays one section until there's enough observability content to split it.

**Reference.** All Helm values, API, and CRD reference sits in one section at
the bottom of the sidebar.

## Legacy AI Gateway

The plan included removing the legacy AI Gateway documentation. **Superseded:**
removal is deferred while deployments still run the legacy gateway. The steps
are in the decision record's open items.

## Phasing

1. Sidebar and navbar, built from existing pages without moving files.
2. Splits and merges, with redirects for every removed URL.
3. Legacy removal. **Superseded:** deferred, as above.
4. Optional URL consolidation under one prefix, only if mixed prefixes still
   caused confusion. **Superseded:** done in the same stack as the restructure,
   under `/enterprise`, so pages new in the stack were never published at old
   URLs and the release reference publisher changed once.

The work shipped as a stack of pull requests: navigation, the landing page split,
the install path, section consolidation, Get started, and the folder move.
