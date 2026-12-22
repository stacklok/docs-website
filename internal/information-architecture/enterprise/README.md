# Stacklok Enterprise information architecture

Status: adopted, December 2026. This page records the model, why it was chosen,
what changed, and what's still open. The plan it started from is in
[plan.md](./plan.md). The authoring rules that follow from it are in
[AGENTS.md](../../../AGENTS.md#stacklok-enterprise-docs).

## The model

- **Written for the people who run the platform.** The audience is evaluators,
  platform teams, and AI and IT administrators. End users inside a customer
  organization are out of scope: their admins give them internal guidance, and
  the console's UI and in-product help cover the rest. Pages describe what users
  see only so administrators can prepare access and point users to it.
- **One sidebar, organized by job.** Everything about Stacklok Enterprise is in
  one sidebar: Overview, Architecture, and Compare editions at the top, then Get
  started, Install, Manage users and access, Platform capabilities (AI Gateway,
  Connector Gateway, Skills catalog), ToolHive in Stacklok Enterprise, Operate,
  and Reference.
- **Installing and administering are separate jobs.** Helm enablement for each
  component lives in Install. The gateway sections cover day-to-day
  administration through the console and API, and open with a pointer to their
  install page.
- **One home per explanation.** Architecture is the canonical explanation of the
  components and the Enterprise Manager's roles. Each gateway's overview
  explains that gateway. Platform-wide concerns (telemetry, audit logs) get one
  page each, starting from the global settings. The legacy AI Gateway is
  configured separately, so it keeps its own telemetry and audit pages under
  `ai-gateway/legacy/` for as long as it's documented.
- **The docs own the journey; the reference architectures own the mechanics.**
  The `kind-keycloak` reference architecture is revalidated against every
  release. The docs explain what you're building and walk the path to a working
  platform, and link to its README for scripts, sample users, requirements, and
  troubleshooting instead of copying them.
- **Folders match sidebar sections**, under `docs/enterprise/`, with redirects
  from every published URL.

## Why this model

### Job, not audience

The previous navbar split enterprise content by audience: a Stacklok Platform
tab for platform teams, and AI Gateway and Connector Gateway tabs for AI and IT
admins. In practice the split ran along Helm work versus console work, both
audiences needed both, and readers bounced between tabs. Gateway setup sat under
the platform tab, so each gateway overview sent readers to another tab before
they could start. One sidebar organized by job removes the bouncing and presents
the gateways as parts of the platform.

A navbar dropdown (Stacklok Enterprise with Platform, AI Gateway, and Connector
Gateway entries deep-linking into the one sidebar) was considered and deferred.
It adds navbar visibility for the gateways without reintroducing separate
sidebars, if that turns out to matter.

The middle heading is **Platform capabilities** rather than "Gateways" or a list
of what it holds. It already includes the Skills catalog, which isn't a gateway,
and new capabilities can slot in without a rename.

### An install path a reader can finish

The old "Deploy the platform" page was about 1,000 lines mixing planning,
install steps, and optional tuning, and its Enterprise Manager example no longer
rendered at v0.34.0. The plan was to split it and move dependency tuning (the
directory database, credential encryption, SCIM, Redis and PostgreSQL defaults)
out of the happy path.

Checking the chart reversed part of that. Both gateways resolve every caller
through the directory, so the directory, its database, and gRPC TLS are required
for a working platform, not tuning. The chart's global switches
(`global.stacklok.enterpriseManager.directory`, `grpcTls`, and
`global.webhooks.issuerRef`) now derive most of the wiring the gateway pages
used to document by hand. So Install with Helm installs the core platform with
the directory on, modeled on the reference architecture's values and checked
with `helm template`, and only genuinely optional settings moved to Advanced
configuration.

### Reference architectures as the source of mechanics

The reference architectures exist partly to reduce what the docs maintain
separately. A first draft of the local tutorial restated about half of the
`kind-keycloak` README (requirements, secret names, hostnames, sample users,
troubleshooting), all of which changes between releases. The tutorial was cut to
the journey, and the quickstarts depend only on the architecture's fixed
conventions (its hostnames, `.state/` files, scripts, and sample users).

### The `/enterprise` root

"Platform" was ambiguous next to ToolHive's own platform features, and a single
root is what versioning the enterprise docs would require, since that needs its
own docs plugin instance. The folder move landed in the same stack as the
restructure, so pages new in the stack were never published at old URLs and need
no redirects, and the release reference publisher changed once.

## What changed

### Navigation and URLs

Every page moved from `docs/platform/`, `docs/ai-gateway/`, and
`docs/connector-gateway/` into `docs/enterprise/`:

| Folder               | Contents                                                                             |
| -------------------- | ------------------------------------------------------------------------------------ |
| Root                 | Overview, Architecture, Compare editions, Skills catalog                             |
| `get-started/`       | Local tutorial on `kind-keycloak`, model request and connector quickstarts           |
| `install/`           | Plan, identity provider, Install with Helm, component enablement, variants, advanced |
| `users-and-access/`  | Console, users and groups, provisioning, service accounts, API keys, rollout         |
| `ai-gateway/`        | AI Gateway administration, including the legacy gateway pages                        |
| `connector-gateway/` | Connector Gateway administration                                                     |
| `toolhive/`          | Overview, Stacklok CLI, client policies, enterprise authorization                    |
| `operate/`           | Telemetry, audit logs, encryption key rotation                                       |
| `reference/`         | Helm values and CRDs (generated), APIs, metrics                                      |

Redirects: per-page rules for pages that changed section or slug, wildcard rules
for the `/platform`, `/ai-gateway`, and `/connector-gateway` prefixes, and
existing redirects retargeted so every old URL resolves in one hop. The release
reference publisher reads the reference root from
`.github/upstream-projects.yaml`, so it follows the layout instead of hardcoding
it.

### Content ownership

| Topic                                 | Owner                                                    | Former duplicates or gaps                                                  |
| ------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------- |
| Components and the Enterprise Manager | `architecture.mdx`                                       | The install index, the Enterprise Manager index and intro wrappers         |
| Editions                              | `compare-editions.mdx`                                   | Tables and FAQ embedded in the marketing landing page                      |
| Install                               | `install/index.mdx` (checklist), `install-with-helm.mdx` | One 1,000-line page; Enterprise Manager configuration on its own page      |
| Gateway concepts                      | Each gateway's overview and the endpoints reference      | Concept sections inside the Helm enablement pages                          |
| Telemetry, audit logs                 | `operate/telemetry.mdx`, `operate/audit-logs.mdx`        | One page per gateway, each restating the global settings                   |
| Budgets                               | `ai-gateway/budgets-and-pricing.mdx`                     | Console and API pages that overlapped on defaults, charge order, and spend |
| Directory and group models            | `users-and-access/users-and-groups.mdx`                  | Directory index and a separate group models concept page                   |
| Enterprise authorization              | `toolhive/authorization/index.mdx`                       | Index and intro wrapper pair                                               |
| Local evaluation                      | `get-started/`, linking to the reference architecture    | A tip pointing at the repository                                           |

### Corrections found along the way

Rebuilding the install path against the v0.34.0 chart surfaced gaps that would
have stopped a first-time installer: the directory needs three database roles
(including a `BYPASSRLS` admin role) and a SCIM token for the derived
`primary-idp` issuer; the AI Gateway's cleartext directory connection no longer
renders with the directory on; nothing explained how to grant the platform admin
role (`admin.enterprise.stacklok.com`); users must be provisioned before anyone,
administrators included, can sign in to the console; and the Connector Gateway's
`/oauth/callback` was never registered in the identity setup.

## Open items

- **Section landing pages.** The plan called for navigation-only landing pages
  with explanation in an Overview child. The gateway sections still use an index
  page that explains and routes. Revisit if those pages grow.
- **Legacy AI Gateway.** Its pages remain in `ai-gateway/legacy/` and the
  install section while deployments still run it. Removing them means deleting
  the pages, the legacy Helm reference entries in `upstream-projects.yaml`, and
  the legacy notes in current pages, with redirects to the AI Gateway overview.
- **Model Catalog.** The providers and budgets pages still describe Helm model
  lists in places; the Model Catalog documentation replaces them.
- **Upgrade guide.** There is no enterprise upgrade page. It would sit in
  Operate.
- **Versioning.** The `/enterprise` root is what a separate, versioned docs
  plugin instance would need, but versioning is deferred until the release
  cadence settles.
- **More reference architectures.** As architectures for other environments
  (such as EKS or AKS) land, each install variant page links to its runnable
  architecture for the matching release instead of carrying its own scripts.
