// Rendering inputs and output locations for release-synchronized API references.
export const openapiSets = [
  {
    id: 'toolhive',
    name: 'ToolHive',
    source: 'static/api-specs/toolhive-api.yaml',
    serverUrl: 'http://localhost:8080',
    outputDir: 'docs/toolhive/reference/api-endpoints',
  },
  {
    id: 'enterprise-manager',
    name: 'Enterprise Manager',
    source: 'static/api-specs/enterprise-manager-api.json',
    outputDir: 'docs/enterprise/reference/apis/enterprise-manager',
  },
  {
    id: 'registry',
    name: 'Registry Server',
    source: 'static/api-specs/toolhive-registry-api.yaml',
    outputDir: 'docs/toolhive/reference/registry-api-endpoints',
  },
  {
    id: 'connector-gateway',
    name: 'Connector Gateway',
    source: 'static/api-specs/connector-gateway-api.json',
    outputDir: 'docs/enterprise/reference/apis/connector-gateway',
  },
  {
    id: 'ai-gateway',
    name: 'AI Gateway management API',
    source: 'static/api-specs/ai-gateway-management-api.yaml',
    outputDir: 'docs/enterprise/ai-gateway/legacy/management-api',
  },
];

export const openapiConfig = Object.fromEntries(
  openapiSets.map(({ id, source, outputDir }) => [
    id,
    {
      specPath: `.openapi-inputs/${id}.yaml`,
      outputDir,
      // Keep the layout independent of the optional Markdown export.
      markdownExport: false,
      // The APIs don't support browser requests from the docs site's origin.
      hideSendButton: true,
      downloadUrl: source.replace(/^static/, ''),
      sidebarOptions: { groupPathsBy: 'tag', sidebarCollapsed: true },
    },
  ])
);
