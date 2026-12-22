// Rendering inputs and output locations for release-synchronized API references.
export const openapiSets = [
  {
    id: 'toolhive',
    name: 'ToolHive',
    source: 'static/api-specs/toolhive-api.yaml',
    outputDir: 'docs/toolhive/reference/api-endpoints',
  },
  {
    id: 'enterprise-manager',
    name: 'Enterprise Manager',
    source: 'static/api-specs/enterprise-manager-api.json',
    outputDir: 'docs/enterprise/reference/apis/enterprise-manager',
    localPort: 80,
  },
  {
    id: 'registry',
    urlVariable: 'registryUrl',
    name: 'Registry Server',
    source: 'static/api-specs/toolhive-registry-api.yaml',
    outputDir: 'docs/toolhive/reference/registry-api-endpoints',
    localPort: 8080,
  },
  {
    id: 'connector-gateway',
    urlVariable: 'connectorGatewayUrl',
    name: 'Connector Gateway',
    source: 'static/api-specs/connector-gateway-api.json',
    outputDir: 'docs/enterprise/reference/apis/connector-gateway',
    localPort: 8090,
  },
  {
    id: 'ai-gateway',
    urlVariable: 'aiGatewayUrl',
    name: 'AI Gateway management API',
    source: 'static/api-specs/ai-gateway-management-api.yaml',
    outputDir: 'docs/enterprise/ai-gateway/legacy/management-api',
    localPort: 8080,
  },
];

export const openapiConfig = Object.fromEntries(
  openapiSets.map(({ id, source, outputDir }) => [
    id,
    {
      specPath: `.openapi-inputs/${id}.yaml`,
      outputDir,
      // Build uses checked-in pages and does not have the normalized specs.
      markdownExport: false,
      downloadUrl: source.replace(/^static/, ''),
      sidebarOptions: { groupPathsBy: 'tag', sidebarCollapsed: true },
    },
  ])
);
