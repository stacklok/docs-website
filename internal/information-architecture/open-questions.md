# Open questions from the IA restructuring

Consolidating duplicated ToolHive docs in December 2026 meant comparing
statements that had drifted apart and settling them against ToolHive source.
Most conflicts were docs errors and were fixed in the docs. The items below
needed follow-up beyond the docs: questions about behavior, possible upstream
issues, and docs content nobody has tested against a running system.

Source citations are to `stacklok/toolhive` at `e46a8f0ee` (v0.80.0) unless
noted. For the decision this work implemented, see
[the decision record](./decision.md).

## Resolved

The engineering questions and suspected upstream issues were chased down
against source at `fc9938617` (ToolHive main, 23 commits past v0.80.0) on
December 17, 2026.

| Item                                                                    | Finding                                                                                                                                                                                                                                                                                                           | Tracking                                                                                                                                     |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Does `disableUpstreamTokenInjection` do anything on a VirtualMCPServer? | No. Only the MCPServer and MCPRemoteProxy proxy runner reads it; vMCP sends backends without an outgoing auth strategy an unauthenticated request regardless. The vMCP docs section was removed on this branch                                                                                                    | [toolhive#7703](https://github.com/stacklok/toolhive/issues/7703), [docs-website#1448](https://github.com/stacklok/docs-website/issues/1448) |
| Does an MCPServer need a restart after its auth config changes?         | No. The controller watches `MCPExternalAuthConfig`, regenerates the RunConfig, and rolls the pod through the RunConfig checksum annotation. The restart step predated this branch and was removed here                                                                                                            | [docs-website#1449](https://github.com/stacklok/docs-website/issues/1449)                                                                    |
| Is `authserver-config.yaml` a supported local interface?                | No. It's how the operator hands the serialized `authserver.RunConfig` to the vMCP pod. The docs keep documenting the embedded authorization server for Kubernetes only                                                                                                                                            | None                                                                                                                                         |
| `ToolConfigRef` doc comment contradicts the converter                   | Confirmed; the comment flows into the generated CRD reference                                                                                                                                                                                                                                                     | [toolhive#7704](https://github.com/stacklok/toolhive/issues/7704)                                                                            |
| `spec.config.telemetry` accepted but ignored on a VirtualMCPServer      | Already handled upstream: the field is marked deprecated and the operator emits an `InlineTelemetryIgnored` Warning event (toolhive#6408)                                                                                                                                                                         | None                                                                                                                                         |
| MCPRemoteProxy `status.externalUrl` is never populated                  | Confirmed                                                                                                                                                                                                                                                                                                         | [toolhive#7705](https://github.com/stacklok/toolhive/issues/7705)                                                                            |
| Does one MCPToolConfig filter differently on MCPServer and vMCP?        | No. Both match names after overrides; vMCP also matches before conflict-resolution prefixes. A temporary aggregator test confirmed it. The `originalToolName` parameter in `shouldAdvertiseTool` is misleadingly named, which caused the original report. The branch had documented the wrong rule, now corrected | None                                                                                                                                         |

## Intentional behavior

### A `groups` claim hides `roles`

Without `role_claim_name`, Cedar group resolution reads the first of `groups`,
`roles`, and `cognito:groups` that's present
(`pkg/authz/authorizers/cedar/core.go`), so a Microsoft Entra ID tenant that
emits both claims loses its app roles. This is by design: toolhive#4847 added
`RoleClaimName` for the Entra ID dual-claim layout, and toolhive#4911 kept the
first-match fallback deliberately. The Entra ID guide sets
`roleClaimName: roles`. No upstream issue was filed.

## Not verified at runtime

These docs changes are source-checked but haven't been run against a live
system. They're good candidates for the `test-docs` skill on the Vercel
preview.

| Content                                                                                                                           | Page                                                            | What to check                                                               |
| --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Complete vMCP embedded authorization server example, with explicit `resourceUrl`, `redirectUri`, and per-provider callback routes | `guides-vmcp/embedded-auth-server-vmcp.mdx`                     | Both GitHub and Google sign-in complete                                     |
| "Test your policies" permit and deny requests                                                                                     | `concepts/cedar-policies.mdx`                                   | Requests return the documented results                                      |
| Unauthenticated request check (401 with a `resource_metadata` challenge)                                                          | `guides-k8s/auth-k8s.mdx`                                       | Response matches                                                            |
| JetBrains config `type` value (`http` vs `streamable-http`)                                                                       | `reference/client-compatibility.mdx`                            | Current JetBrains plugin accepts the documented value                       |
| UI label "Local Registry (JSON File Path)"                                                                                        | `guides-registry/custom-registry.mdx`, `guides-ui/registry.mdx` | Matches the current UI (checked against a local UI clone from October 2026) |
| UI deletes a group's servers, while the CLI moves them to `default`                                                               | `concepts/groups.mdx`                                           | Current UI behavior (same October 2026 clone)                               |
