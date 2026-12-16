# Open questions from the IA restructuring

Consolidating duplicated ToolHive docs in December 2026 meant comparing
statements that had drifted apart and settling them against ToolHive source.
Most conflicts were docs errors and were fixed in the docs. The items below need
someone outside docs: questions engineering should answer, behavior that may be
worth an upstream issue, and docs content nobody has tested against a running
system.

Source citations are to `stacklok/toolhive` at `e46a8f0ee` (v0.80.0). For the
decision this work implemented, see [the decision record](./decision.md).

## Questions for engineering

### Does `disableUpstreamTokenInjection` do anything on a VirtualMCPServer?

The docs describe this flag for vMCP in
`docs/toolhive/guides-vmcp/embedded-auth-server-vmcp.mdx` (section "Skip token
injection for public backends"). In source, the flag is consumed only in the
proxy runner path for MCPServer and MCPRemoteProxy:

- `pkg/runner/middleware.go:637` checks it, and `:793-810` rejects combining it
  with token exchange, AWS STS, OBO, or an explicit upstream swap.
- `pkg/transport/middleware/strip_auth.go:24` handles the stripped-credential
  case for the same proxy path.
- The vMCP converter copies it into the run config
  (`cmd/thv-operator/pkg/controllerutil/authserver.go:1273`), but nothing in
  `pkg/vmcp` or `cmd/vmcp` reads it.

The vMCP section also says vMCP swaps the JWT for an upstream token "by
default", which contradicts other vMCP pages: backends without an outgoing auth
strategy receive unauthenticated requests. **Ask:** confirm whether the flag is
a no-op on vMCP. If so, the docs section should go, and the CRD field may need
validation or a warning. The docs section was left untouched pending an answer.

### Does an MCPServer need a restart after its auth config changes?

The Kubernetes embedded authorization server troubleshooting tells readers to
restart the pod after changing an `MCPExternalAuthConfig`. The vMCP guide says
the controller rolls out the change automatically. MCPRemoteProxy tracks an
`ExternalAuthConfigHash` (`cmd/thv-operator/controllers/mcpremoteproxy_controller.go:290,1111`),
so it likely redeploys on its own. MCPServer wasn't verified. **Ask:** confirm
MCPServer behavior so the troubleshooting step can be removed or kept.

### Is `authserver-config.yaml` a supported local interface?

`thv vmcp serve` loads an embedded authorization server config from a sibling
`authserver-config.yaml` next to the main config file
(`pkg/vmcp/cli/serve.go`, `loadAuthServerConfig`). The code comment describes
it as the operator's serialized ConfigMap key, and no docs mention it. **Ask:**
is this an internal operator detail, or should local vMCP users be able to run
the embedded authorization server this way? The docs currently document the
embedded authorization server for Kubernetes only.

## Potential upstream issues

### One MCPToolConfig, two different results

An MCPToolConfig's `filter` matches different tool names depending on where
it's referenced:

- On an MCPServer or MCPRemoteProxy, the filter matches names **after**
  overrides (`pkg/mcp/tool_filter.go:1726-1738`).
- Through a VirtualMCPServer `toolConfigRef`, the filter matches the
  **original** backend names (`pkg/vmcp/aggregator/default_aggregator.go:482,977-984`).

The same resource that renames `create_pull_request` to `new_pr` and filters on
`new_pr` works on an MCPServer and hides the tool on vMCP. The docs now state
both rules, but this is an easy trap. **Suggested issue:** make the matching
consistent, or validate and warn.

### `ToolConfigRef` doc comment contradicts the converter

`pkg/vmcp/config/config.go:736-737` says that when `ToolConfigRef` is set,
inline `Filter` and `Overrides` are ignored. The operator's converter does the
opposite and gives inline values precedence
(`cmd/thv-operator/pkg/vmcpconfig/converter.go:986-1009`). The comment flows
into the generated CRD reference, so the published reference is wrong until
the comment is fixed. **Suggested issue:** correct the comment.

### A `groups` claim silently hides `roles`

Without `role_claim_name`, Cedar group resolution reads the `groups` claim
first and falls back to `roles` only when `groups` is absent
(`pkg/authz/authorizers/cedar/core.go:345-349,1824-1841,1908`). A Microsoft
Entra ID tenant that emits both claims loses its app roles, and every
role-based policy denies. The docs now set `roleClaimName: roles` in the Entra
ID guide. **Suggested issue:** arguably a design trap rather than a bug. A
startup warning when both claims are present and no role claim is configured
would help.

### `spec.config.telemetry` is accepted but ignored on a VirtualMCPServer

The operator reads telemetry only from `telemetryConfigRef`; the converter
comment says `spec.config.telemetry` "is no longer read by the operator"
(`cmd/thv-operator/pkg/vmcpconfig/converter.go`, `normalizeTelemetry`). The
field still validates, so a manifest that sets it deploys without telemetry and
without an error. Older docs on main still described the field. **Suggested
issue:** reject or warn on the field for VirtualMCPServer resources.

### MCPRemoteProxy `status.externalUrl` is never populated

The status field exists (`cmd/thv-operator/api/v1beta1/mcpremoteproxy_types.go:254-256`),
but nothing in the operator assigns it. The docs no longer mention it.
**Suggested issue:** populate it from the exposed route, or remove it.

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
| Playground tools icon lists a remote server's tools before a model provider is configured                                         | `connect-to-a-remote-server.mdx`                                | The UI verification step works on a fresh install                           |
| UI deletes a group's servers, while the CLI moves them to `default`                                                               | `concepts/groups.mdx`                                           | Current UI behavior (same October 2026 clone)                               |
