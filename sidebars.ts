import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';
import { buildCliReferenceSidebar } from './src/utils/buildHierarchicalSidebar';
import { loadCrdSidebar } from './scripts/lib/crd-sets.mjs';

type SidebarItemConfig = SidebarsConfig[string] extends (infer T)[] ? T : never;

// CRD reference sidebar fragments, loaded by set key (the basename of each
// set's output dir in .github/upstream-projects.yaml). The fragments are
// generated; where each one nests in the nav below is editorial.
const crdSidebar = loadCrdSidebar('toolhive-crds') as SidebarItemConfig;
const enterpriseCrdSidebar = loadCrdSidebar(
  'enterprise-crds'
) as SidebarItemConfig;

const mcpSidebar: SidebarsConfig[string] = [
  'toolhive/index',
  {
    type: 'html',
    value: 'Get started',
    className: 'sidebar-title',
    defaultStyle: false,
  },
  'toolhive/guides-ui/quickstart',
  'toolhive/guides-cli/quickstart',
  {
    type: 'category',
    label: 'Install ToolHive',
    description: 'Install the ToolHive desktop app or CLI',
    items: [
      'toolhive/guides-ui/install',
      'toolhive/guides-cli/install',
      'toolhive/guides-ui/cli-access',
    ],
  },
  {
    type: 'category',
    label: 'Browse by component',
    description: 'Task overviews for each ToolHive component',
    items: [
      'toolhive/guides-ui/index',
      'toolhive/guides-cli/index',
      {
        type: 'ref',
        id: 'toolhive/guides-k8s/index',
        label: 'Kubernetes Operator',
      },
      {
        type: 'ref',
        id: 'toolhive/guides-vmcp/index',
        label: 'Virtual MCP Server',
      },
      {
        type: 'ref',
        id: 'toolhive/guides-registry/index',
        label: 'Registry Server',
      },
    ],
  },

  {
    type: 'html',
    value: 'Use MCP servers',
    className: 'sidebar-title',
    defaultStyle: false,
  },
  {
    type: 'category',
    label: 'Find MCP servers',
    description: 'Search the built-in registry or your own',
    items: ['toolhive/guides-ui/registry', 'toolhive/guides-cli/registry'],
  },
  {
    type: 'category',
    label: 'Run MCP servers',
    description: 'Run MCP servers on your machine',
    items: [
      'toolhive/guides-ui/run-mcp-servers',
      'toolhive/guides-cli/run-mcp-servers',
      'toolhive/guides-cli/manage-mcp-servers',
    ],
  },
  {
    type: 'category',
    label: 'Configure MCP servers',
    description: 'Set environment variables, volumes, transports, and tools',
    items: [
      'toolhive/guides-ui/configure-mcp-servers',
      'toolhive/guides-cli/configure-mcp-servers',
      'toolhive/guides-ui/customize-tools',
    ],
  },
  {
    type: 'category',
    label: 'Connect your AI client',
    description: 'Register AI clients with ToolHive',
    items: [
      'toolhive/guides-ui/client-configuration',
      'toolhive/guides-cli/client-configuration',
    ],
  },
  {
    type: 'category',
    label: "Connect to a team's server",
    description: 'Use an MCP server or vMCP endpoint that another team runs',
    link: { type: 'doc', id: 'toolhive/connect-to-a-remote-server' },
    items: ['toolhive/guides-cli/run-remote-mcp-servers'],
  },
  {
    type: 'category',
    label: 'Organize servers into groups',
    description: 'Group servers and control which clients see them',
    items: [
      'toolhive/guides-ui/group-management',
      'toolhive/guides-cli/group-management',
    ],
  },
  {
    type: 'category',
    label: 'Manage secrets',
    description: 'Store API keys and tokens for MCP servers',
    items: [
      'toolhive/guides-ui/secrets-management',
      'toolhive/guides-cli/secrets-management',
    ],
  },
  {
    type: 'category',
    label: 'Restrict file and network access',
    description: 'Limit what MCP server containers can reach',
    items: [
      'toolhive/guides-ui/network-isolation',
      'toolhive/guides-cli/network-isolation',
      'toolhive/guides-cli/custom-permissions',
      'toolhive/guides-cli/filesystem-access',
      'toolhive/guides-cli/thvignore',
    ],
  },
  'toolhive/guides-ui/playground',

  {
    type: 'html',
    value: 'Skills and plugins',
    className: 'sidebar-title',
    defaultStyle: false,
  },
  {
    type: 'category',
    label: 'Use agent skills',
    description: 'Install, build, and manage agent skills',
    items: [
      {
        type: 'category',
        label: 'In the UI',
        link: { type: 'doc', id: 'toolhive/guides-ui/skills' },
        items: [
          'toolhive/guides-ui/skills-browse-install',
          'toolhive/guides-ui/skills-build',
          'toolhive/guides-ui/skills-manage',
        ],
      },
      'toolhive/guides-cli/skills-management',
    ],
  },
  'toolhive/guides-cli/ai-plugins',

  {
    type: 'category',
    label: 'Advanced CLI workflows',
    description: 'Secure, observe, build, test, and automate local MCP servers',
    collapsed: true,
    items: [
      'toolhive/guides-cli/auth',
      'toolhive/guides-cli/token-exchange',
      'toolhive/guides-cli/webhooks',
      'toolhive/guides-cli/telemetry-and-metrics',
      'toolhive/guides-cli/test-mcp-servers',
      'toolhive/guides-cli/build-containers',
      'toolhive/guides-cli/advanced-cicd',
      {
        type: 'category',
        label: 'API server',
        description: 'How to set up and use the ToolHive API server',
        link: {
          type: 'doc',
          id: 'toolhive/guides-cli/api-server',
        },
        items: ['toolhive/reference/api'],
      },
    ],
  },

  {
    type: 'html',
    value: 'Run ToolHive for a team',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  {
    type: 'category',
    label: 'Kubernetes Operator',
    description: 'How to deploy and manage ToolHive on Kubernetes',
    link: {
      type: 'doc',
      id: 'toolhive/guides-k8s/index',
    },
    items: [
      'toolhive/guides-k8s/quickstart',
      'toolhive/guides-k8s/deploy-operator',
      {
        type: 'category',
        label: 'Run MCP servers',
        description: 'How to run, proxy, and declare MCP servers in Kubernetes',
        collapsed: false,
        items: [
          'toolhive/guides-k8s/run-mcp-k8s',
          'toolhive/guides-k8s/remote-mcp-proxy',
          'toolhive/guides-k8s/mcp-server-entry',
          'toolhive/integrations/vault',
          'toolhive/guides-k8s/customize-tools',
        ],
      },
      {
        type: 'category',
        label: 'Expose MCP servers',
        description:
          'How to make MCP servers reachable from inside and outside the cluster',
        link: {
          type: 'doc',
          id: 'toolhive/guides-k8s/expose-mcp-servers',
        },
        items: ['toolhive/integrations/ingress-ngrok'],
      },
      {
        type: 'category',
        label: 'Authentication and authorization',
        description:
          'How to secure MCP servers with authentication and authorization',
        collapsed: false,
        collapsible: false,
        link: {
          type: 'doc',
          id: 'toolhive/guides-k8s/auth-k8s',
        },
        items: [
          'toolhive/guides-k8s/authorization-k8s',
          'toolhive/integrations/okta',
          'toolhive/guides-k8s/embedded-auth-server-k8s',
          'toolhive/guides-k8s/embedded-auth-server-options',
          'toolhive/guides-k8s/token-exchange-k8s',
          'toolhive/integrations/aws-sts',
        ],
      },
      {
        type: 'category',
        label: 'Operate',
        description:
          'How to observe, scale, and upgrade ToolHive on Kubernetes',
        items: [
          'toolhive/guides-k8s/telemetry-and-metrics',
          'toolhive/guides-k8s/logging',
          'toolhive/guides-k8s/redis-session-storage',
          'toolhive/guides-k8s/rate-limiting',
          'toolhive/guides-k8s/migrate-to-v1beta1',
        ],
      },
      {
        type: 'category',
        label: 'Helm values reference',
        items: [
          'toolhive/reference/helm/operator',
          'toolhive/reference/helm/operator-crds',
        ],
      },
      crdSidebar,
    ],
  },

  {
    type: 'category',
    label: 'Virtual MCP Server',
    description:
      'How to aggregate multiple MCP servers into a unified endpoint',
    link: {
      type: 'doc',
      id: 'toolhive/guides-vmcp/index',
    },
    items: [
      'toolhive/guides-vmcp/local-cli',
      'toolhive/guides-vmcp/quickstart',
      'toolhive/guides-vmcp/configuration',
      'toolhive/guides-vmcp/backend-discovery',
      {
        type: 'category',
        label: 'Authentication and authorization',
        description:
          'How to secure vMCP with client authentication, authorization, and backend auth',
        collapsed: false,
        collapsible: false,
        link: {
          type: 'doc',
          id: 'toolhive/guides-vmcp/authentication',
        },
        items: [
          'toolhive/guides-vmcp/embedded-auth-server-vmcp',
          {
            type: 'category',
            label: 'Identity providers',
            description:
              'How to connect Microsoft Entra ID or Okta to vMCP through the embedded authorization server',
            link: {
              type: 'doc',
              id: 'toolhive/integrations/vmcp-idp-overview',
            },
            items: [
              'toolhive/integrations/vmcp-entra-id',
              'toolhive/integrations/vmcp-okta',
            ],
          },
          'toolhive/guides-vmcp/delegate-agent-identity',
          'toolhive/guides-vmcp/accept-workload-assertions',
        ],
      },
      {
        type: 'category',
        label: 'Optimize and compose tools',
        description:
          'How to filter, rename, compose, and reduce the tools vMCP exposes',
        items: [
          'toolhive/guides-vmcp/tool-aggregation',
          'toolhive/guides-vmcp/composite-tools',
          'toolhive/guides-vmcp/optimizer',
          'toolhive/tutorials/mcp-optimizer',
          'toolhive/guides-vmcp/code-mode',
        ],
      },
      {
        type: 'category',
        label: 'Operate',
        description:
          'How to observe, audit, and scale vMCP and handle backend failures',
        items: [
          'toolhive/guides-vmcp/failure-handling',
          'toolhive/guides-vmcp/telemetry-and-metrics',
          'toolhive/guides-vmcp/audit-logging',
          'toolhive/guides-vmcp/scaling-and-performance',
        ],
      },
    ],
  },

  {
    type: 'category',
    label: 'Registry Server',
    description:
      'How to deploy and use the ToolHive Registry Server to discover and access MCP servers and skills',
    link: {
      type: 'doc',
      id: 'toolhive/guides-registry/index',
    },
    items: [
      'toolhive/guides-registry/quickstart',
      'toolhive/tutorials/custom-registry',
      {
        type: 'category',
        label: 'Deploy the Registry Server',
        link: {
          type: 'doc',
          id: 'toolhive/guides-registry/deployment',
        },
        collapsible: false,
        items: [
          'toolhive/guides-registry/deploy-helm',
          'toolhive/guides-registry/deploy-manual',
          'toolhive/guides-registry/deploy-operator',
          'toolhive/guides-registry/migrate-to-helm',
        ],
      },
      'toolhive/guides-registry/database',
      'toolhive/guides-registry/configuration',
      {
        type: 'category',
        label: 'Publish entries',
        description:
          'How to publish MCP servers, skills, and plugins to the Registry Server',
        items: [
          'toolhive/guides-registry/publish-servers',
          'toolhive/guides-registry/skills',
          'toolhive/guides-registry/plugins',
        ],
      },
      {
        type: 'category',
        label: 'Authentication and authorization',
        description:
          'How to control who can read and change Registry Server entries',
        items: [
          'toolhive/guides-registry/authentication',
          'toolhive/guides-registry/authorization',
          'toolhive/guides-registry/authorization-cedar',
        ],
      },
      {
        type: 'category',
        label: 'Operate',
        description: 'How to audit and monitor the Registry Server',
        items: [
          'toolhive/guides-registry/audit-logging',
          'toolhive/guides-registry/telemetry-metrics',
        ],
      },
      {
        type: 'category',
        label: 'Reference',
        items: [
          'toolhive/reference/helm/registry-server',
          'toolhive/reference/registry-api',
          'toolhive/reference/registry-schema-upstream',
        ],
      },
    ],
  },

  {
    type: 'category',
    label: 'MCP server guides',
    description: 'How to configure and use MCP servers for different use cases',
    link: {
      type: 'generated-index',
      slug: 'toolhive/guides-mcp',
      title: 'MCP server usage guides',
      description:
        'These guides provide step-by-step instructions for using various MCP servers with ToolHive. They cover everything from installation to advanced configuration options.',
    },
    items: [{ type: 'autogenerated', dirName: 'toolhive/guides-mcp' }],
  },

  {
    type: 'html',
    value: 'Across ToolHive',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  {
    type: 'category',
    label: 'Understand ToolHive',
    description: 'How ToolHive, MCP, and its components work',
    link: {
      type: 'generated-index',
      slug: 'toolhive/concepts',
      title: 'Understand ToolHive',
      description:
        'Explanations of how ToolHive and the Model Context Protocol (MCP) work, and how the ToolHive components fit together.',
    },
    items: [
      'toolhive/concepts/architecture',
      'toolhive/concepts/mcp-primer',
      'toolhive/concepts/kubernetes-operator',
      'toolhive/concepts/vmcp',
      'toolhive/concepts/registries',
      'toolhive/concepts/groups',
      'toolhive/concepts/skills',
      'toolhive/concepts/tool-optimization',
    ],
  },

  {
    type: 'category',
    label: 'Security and identity',
    description:
      'How client authentication, authorization, and backend identity work across ToolHive',
    link: {
      type: 'doc',
      id: 'toolhive/concepts/auth-framework',
    },
    items: [
      'toolhive/concepts/cedar-policies',
      'toolhive/concepts/backend-auth',
      'toolhive/concepts/embedded-auth-server',
    ],
  },

  {
    type: 'category',
    label: 'Observability',
    description: 'How ToolHive telemetry, metrics, and audit logs work',
    link: {
      type: 'doc',
      id: 'toolhive/concepts/observability',
    },
    items: ['toolhive/integrations/opentelemetry'],
  },

  {
    type: 'html',
    value: 'Reference',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  {
    type: 'category',
    label: 'Technical reference',
    link: {
      type: 'doc',
      id: 'toolhive/reference/index',
    },
    collapsible: false,
    collapsed: false,
    items: [
      'toolhive/reference/client-compatibility',
      {
        type: 'doc',
        id: 'toolhive/reference/authz-policy-reference',
        label: 'Authorization policies',
      },
      'toolhive/reference/telemetry',
      'toolhive/reference/audit-events',
      {
        type: 'category',
        label: 'CLI commands',
        description: 'Detailed reference for ToolHive CLI commands',
        collapsed: true,
        items: buildCliReferenceSidebar(),
      },
    ],
  },

  {
    type: 'html',
    value: 'Help',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  'toolhive/faq',
  'toolhive/support',
  {
    type: 'category',
    label: 'Contribute',
    link: {
      type: 'doc',
      id: 'toolhive/contributing',
    },
    items: ['toolhive/concepts/registry-criteria'],
  },
  'toolhive/guides-cloud-ui/index',
];

const platformSidebar: SidebarsConfig[string] = [
  'platform/index',
  'platform/enterprise-console/index',

  {
    type: 'html',
    value: 'Set up the platform',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  {
    type: 'category',
    label: 'Platform setup',
    link: {
      type: 'doc',
      id: 'platform/enterprise-platform/index',
    },
    items: [
      {
        type: 'category',
        label: 'Deploy the platform',
        link: { type: 'doc', id: 'platform/enterprise-platform/deployment' },
        items: ['platform/enterprise-platform/deploy-suse-rancher'],
      },
      'platform/enterprise-platform/distributed-deployments',
      'platform/enterprise-platform/airgap-install',
      'platform/enterprise-platform/verify-artifacts',
      'platform/enterprise-platform/configure-registry-server',
      'platform/enterprise-platform/configure-identity',
      'platform/enterprise-platform/configure-ai-gateway',
      'platform/enterprise-platform/configure-connector-gateway',
      'platform/enterprise-platform/roll-out-gateway-clients',
      {
        type: 'category',
        label: 'Helm values',
        link: { type: 'doc', id: 'platform/reference/helm/index' },
        items: [
          'platform/reference/helm/platform',
          'platform/reference/helm/console',
          'platform/reference/helm/enterprise-manager',
          'platform/reference/helm/toolhive-operator',
          'platform/reference/helm/toolhive-operator-crds',
          'platform/reference/helm/registry-server',
          {
            type: 'doc',
            id: 'platform/reference/helm/ai-gateway-operator',
            label: 'Legacy AI Gateway operator',
          },
          {
            type: 'doc',
            id: 'platform/reference/helm/ai-gateway-operator-crds',
            label: 'Legacy AI Gateway operator CRDs',
          },
          'platform/reference/helm/connector-gateway',
          {
            type: 'doc',
            id: 'platform/reference/helm/ai-gateway',
            label: 'AI Gateway',
          },
        ],
      },
      'platform/enterprise-platform/api-reference',
      'platform/enterprise-platform/enterprise-manager-api',
    ],
  },

  {
    type: 'html',
    value: 'Govern the platform',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  {
    type: 'category',
    label: 'Identity and directory',
    link: {
      type: 'doc',
      id: 'platform/enterprise-directory/index',
    },
    items: [
      'platform/enterprise-directory/users-and-groups',
      'platform/enterprise-directory/scim-provisioning',
      'platform/enterprise-directory/okta-directory-sync',
      'platform/enterprise-directory/service-accounts',
      'platform/enterprise-directory/virtual-api-keys',
    ],
  },

  {
    type: 'category',
    label: 'Enterprise authorization',
    link: {
      type: 'doc',
      id: 'platform/enterprise-authz/index',
    },
    items: [
      'platform/enterprise-authz/intro',
      'platform/enterprise-authz/quickstart-entra',
      'platform/enterprise-authz/namespace-self-service',
    ],
  },

  {
    type: 'category',
    label: 'Enterprise Manager',
    link: {
      type: 'doc',
      id: 'platform/enterprise-manager/index',
    },
    items: [
      'platform/enterprise-manager/intro',
      'platform/enterprise-manager/configure',
      {
        type: 'category',
        label: 'Policies',
        link: {
          type: 'doc',
          id: 'platform/enterprise-manager/policies/index',
        },
        items: [
          'platform/enterprise-manager/policies/registry',
          'platform/enterprise-manager/policies/non-registry-servers',
          'platform/enterprise-manager/policies/telemetry',
          'platform/enterprise-manager/policies/ca-certificate',
          'platform/enterprise-manager/policies/build-env',
        ],
      },
      'platform/enterprise-manager/degraded-mode',
      'platform/enterprise-manager/skills',
    ],
  },

  enterpriseCrdSidebar,

  {
    type: 'html',
    value: 'Operate the platform',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  'platform/enterprise-cli/index',
  'platform/reference/metrics',

  {
    type: 'html',
    value: 'Concepts',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  'platform/concepts/two-group-models',
  'platform/concepts/registry-server-and-connector-catalog',
];

const connectorGatewaySidebar: SidebarsConfig[string] = [
  {
    type: 'doc',
    id: 'connector-gateway/index',
    className: 'enterprise-only enterprise-only--tooltip-below',
  },
  'connector-gateway/quickstart',

  {
    type: 'html',
    value: 'Configure and secure',
    className: 'sidebar-title',
    defaultStyle: false,
  },
  'connector-gateway/connectors',
  'connector-gateway/managed-secrets',
  'connector-gateway/identity-providers',
  'connector-gateway/connector-authentication',
  'connector-gateway/connector-policies',
  'connector-gateway/policy-webhooks',

  {
    type: 'html',
    value: 'Roll out and support',
    className: 'sidebar-title',
    defaultStyle: false,
  },
  'connector-gateway/support-connector-access',
  {
    type: 'doc',
    id: 'connector-gateway/kubernetes-workloads',
    label: 'Kubernetes workloads',
  },

  {
    type: 'html',
    value: 'Operate',
    className: 'sidebar-title',
    defaultStyle: false,
  },
  'connector-gateway/tool-usage',
  'connector-gateway/telemetry',
  'connector-gateway/forward-audit-logs',
  'connector-gateway/rotate-encryption-key',

  {
    type: 'category',
    label: 'Reference',
    collapsed: false,
    items: ['connector-gateway/api-reference'],
  },
];

const aiGatewaySidebar: SidebarsConfig[string] = [
  {
    type: 'doc',
    id: 'ai-gateway/index',
    label: 'Overview',
    className: 'enterprise-only enterprise-only--tooltip-below',
  },
  {
    type: 'doc',
    id: 'ai-gateway/providers-and-models',
    label: 'Model providers',
  },
  {
    type: 'doc',
    id: 'ai-gateway/vertex-workload-identity',
    label: 'Keyless Vertex AI',
  },
  {
    type: 'doc',
    id: 'ai-gateway/model-routing',
    label: 'Model routing',
  },
  {
    type: 'doc',
    id: 'ai-gateway/control-model-access',
    label: 'Model access',
  },
  { type: 'doc', id: 'ai-gateway/manage-budgets', label: 'Manage budgets' },
  'ai-gateway/budgets-and-pricing',
  {
    type: 'doc',
    id: 'ai-gateway/kubernetes-workloads',
    label: 'Kubernetes workloads',
  },
  {
    type: 'doc',
    id: 'ai-gateway/prompt-injection-screening',
    label: 'Prompt injection screening',
  },
  { type: 'doc', id: 'ai-gateway/pci-pii-controls', label: 'PCI/PII controls' },
  {
    type: 'doc',
    id: 'ai-gateway/policy-webhooks',
    label: 'Policy webhooks',
  },
  {
    type: 'doc',
    id: 'ai-gateway/forward-audit-logs',
    label: 'Audit log forwarding',
  },
  { type: 'doc', id: 'ai-gateway/telemetry', label: 'Telemetry' },

  {
    type: 'category',
    label: 'Reference',
    collapsed: false,
    items: [
      {
        type: 'doc',
        id: 'ai-gateway/endpoints-reference',
        label: 'Endpoints reference',
      },
    ],
  },
  {
    type: 'doc',
    id: 'ai-gateway/migrate-from-legacy',
    label: 'Migrate from the legacy gateway',
  },
  {
    type: 'category',
    label: 'Legacy gateway',
    collapsed: true,
    items: [
      {
        type: 'doc',
        id: 'ai-gateway/legacy/index',
        label: 'Overview and deployment identification',
      },
      {
        type: 'doc',
        id: 'ai-gateway/legacy/providers-and-models',
        label: 'Model providers',
      },
      {
        type: 'doc',
        id: 'ai-gateway/legacy/model-routing',
        label: 'Model routing',
      },
      {
        type: 'doc',
        id: 'ai-gateway/legacy/budget-enforcement',
        label: 'Budget enforcement',
      },
      {
        type: 'doc',
        id: 'ai-gateway/legacy/prompt-injection-screening',
        label: 'Prompt injection screening',
      },
      {
        type: 'doc',
        id: 'ai-gateway/legacy/pci-pii-controls',
        label: 'PCI/PII controls',
      },
      {
        type: 'doc',
        id: 'ai-gateway/legacy/forward-audit-logs',
        label: 'Audit log forwarding',
      },
      { type: 'doc', id: 'ai-gateway/legacy/telemetry', label: 'Telemetry' },
      {
        type: 'doc',
        id: 'ai-gateway/legacy/api-reference',
        label: 'Management API reference',
      },
    ],
  },
];

// Stable examples rendered by the real sidebar component for visual tests.
// Product navigation changes should not require screenshot baseline updates.
const themePreviewSidebar: SidebarsConfig[string] = [
  { type: 'doc', id: 'theme-preview', label: 'Theme preview' },
  {
    type: 'category',
    label: 'Expanded category',
    collapsed: false,
    items: [
      {
        type: 'link',
        label: 'Code blocks',
        href: '/theme-preview#code-blocks',
      },
      {
        type: 'link',
        label: 'Admonitions',
        href: '/theme-preview#admonitions',
      },
    ],
  },
  {
    type: 'category',
    label: 'Collapsed category',
    items: [{ type: 'link', label: 'Tables', href: '/theme-preview#tables' }],
  },
  {
    type: 'link',
    label: 'Enterprise example',
    href: '/theme-preview#enterprise-constructs',
    className: 'enterprise-only',
  },
];

const sidebars: SidebarsConfig = {
  themePreviewSidebar,
  platformSidebar,
  mcpSidebar,
  aiGatewaySidebar,
  connectorGatewaySidebar,
};

export default sidebars;
