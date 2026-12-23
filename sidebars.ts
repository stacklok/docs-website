import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';
import toolhiveApiSidebar from './docs/toolhive/reference/api-endpoints/sidebar';
import registryApiSidebar from './docs/toolhive/reference/registry-api-endpoints/sidebar';
import enterpriseManagerApiSidebar from './docs/enterprise/reference/apis/enterprise-manager/sidebar';
import connectorApiSidebar from './docs/enterprise/reference/apis/connector-gateway/sidebar';
import aiGatewayApiSidebar from './docs/enterprise/ai-gateway/legacy/management-api/sidebar';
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
    value: 'Run ToolHive',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  {
    type: 'category',
    label: 'ToolHive UI',
    description: 'How to use the ToolHive desktop application',
    link: {
      type: 'doc',
      id: 'toolhive/guides-ui/index',
    },
    items: [
      'toolhive/guides-ui/quickstart',
      'toolhive/guides-ui/install',
      'toolhive/guides-ui/registry',
      {
        type: 'category',
        label: 'Run MCP servers',
        description: 'How to install and run MCP servers in the ToolHive UI',
        collapsed: false,
        collapsible: false,
        link: {
          type: 'doc',
          id: 'toolhive/guides-ui/run-mcp-servers',
        },
        items: [
          'toolhive/guides-ui/configure-mcp-servers',
          'toolhive/guides-ui/group-management',
          'toolhive/guides-ui/secrets-management',
          'toolhive/guides-ui/network-isolation',
          'toolhive/guides-ui/customize-tools',
        ],
      },
      'toolhive/guides-ui/client-configuration',
      {
        type: 'category',
        label: 'Skills',
        description:
          'How to install, build, and manage agent skills from the ToolHive UI',
        collapsed: false,
        collapsible: false,
        link: {
          type: 'doc',
          id: 'toolhive/guides-ui/skills',
        },
        items: [
          'toolhive/guides-ui/skills-browse-install',
          'toolhive/guides-ui/skills-build',
          'toolhive/guides-ui/skills-manage',
        ],
      },
      'toolhive/guides-ui/playground',
      'toolhive/guides-ui/cli-access',
    ],
  },

  {
    type: 'category',
    label: 'ToolHive CLI',
    description:
      'How to use the ToolHive CLI for managing MCP servers, skills, and plugins',
    link: {
      type: 'doc',
      id: 'toolhive/guides-cli/index',
    },
    items: [
      'toolhive/guides-cli/quickstart',
      'toolhive/guides-cli/install',
      'toolhive/guides-cli/registry',
      {
        type: 'category',
        label: 'Run MCP servers',
        description: 'How to run MCP servers with the ToolHive CLI',
        collapsed: false,
        collapsible: false,
        link: {
          type: 'doc',
          id: 'toolhive/guides-cli/run-mcp-servers',
        },
        items: [
          'toolhive/guides-cli/run-remote-mcp-servers',
          'toolhive/guides-cli/configure-mcp-servers',
          'toolhive/guides-cli/manage-mcp-servers',
          'toolhive/guides-cli/group-management',
          'toolhive/guides-cli/secrets-management',
        ],
      },
      'toolhive/guides-cli/client-configuration',
      'toolhive/guides-cli/skills-management',
      'toolhive/guides-cli/ai-plugins',
      {
        type: 'category',
        label: 'Permissions and security',
        description:
          'How to configure filesystem and network access for MCP servers',
        collapsed: false,
        collapsible: false,
        link: {
          type: 'doc',
          id: 'toolhive/guides-cli/custom-permissions',
        },
        items: [
          'toolhive/guides-cli/filesystem-access',
          'toolhive/guides-cli/thvignore',
          'toolhive/guides-cli/network-isolation',
        ],
      },
      {
        type: 'category',
        label: 'Advanced workflows',
        description:
          'Secure, observe, build, test, and automate local MCP servers',
        collapsed: true,
        items: [
          'toolhive/guides-cli/auth',
          'toolhive/guides-cli/token-exchange',
          'toolhive/guides-cli/webhooks',
          'toolhive/guides-cli/telemetry-and-metrics',
          'toolhive/guides-cli/test-mcp-servers',
          'toolhive/guides-cli/build-containers',
          'toolhive/guides-cli/advanced-cicd',
          'toolhive/guides-cli/api-server',
        ],
      },
      {
        type: 'category',
        label: 'Command reference',
        description: 'Detailed reference for ToolHive CLI commands',
        collapsed: true,
        items: buildCliReferenceSidebar(),
      },
    ],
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
          'toolhive/guides-k8s/vault',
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
        items: ['toolhive/guides-k8s/ingress-ngrok'],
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
          {
            type: 'link',
            label: 'Write Cedar policies',
            href: '/toolhive/concepts/cedar-policies',
            className: 'sidebar-crossref',
          },
          'toolhive/guides-k8s/okta',
          'toolhive/guides-k8s/embedded-auth-server-k8s',
          'toolhive/guides-k8s/embedded-auth-server-options',
          'toolhive/guides-k8s/token-exchange-k8s',
          'toolhive/guides-k8s/aws-sts',
        ],
      },
      {
        type: 'category',
        label: 'Operate',
        description:
          'How to observe, scale, and upgrade ToolHive on Kubernetes',
        items: [
          'toolhive/guides-k8s/telemetry-and-metrics',
          {
            type: 'link',
            label: 'Collect telemetry (tutorial)',
            href: '/toolhive/concepts/opentelemetry',
            className: 'sidebar-crossref',
          },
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

  'toolhive/connect-to-a-remote-server',
  'toolhive/custom-registry',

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
    value: 'Gateway and registry',
    className: 'sidebar-title',
    defaultStyle: false,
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
              id: 'toolhive/guides-vmcp/identity-providers',
            },
            items: [
              'toolhive/guides-vmcp/entra-id',
              'toolhive/guides-vmcp/okta',
            ],
          },
          'toolhive/guides-vmcp/delegate-agent-identity',
          'toolhive/guides-vmcp/accept-workload-assertions',
          {
            type: 'link',
            label: 'Write Cedar policies',
            href: '/toolhive/concepts/cedar-policies',
            className: 'sidebar-crossref',
          },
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
          'toolhive/guides-vmcp/optimizer-tutorial',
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
          {
            type: 'link',
            label: 'Collect telemetry (tutorial)',
            href: '/toolhive/concepts/opentelemetry',
            className: 'sidebar-crossref',
          },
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
          {
            type: 'category',
            label: 'API reference',
            collapsed: true,
            link: { type: 'doc', id: 'toolhive/reference/registry-api' },
            items: registryApiSidebar,
          },
          'toolhive/reference/registry-schema-upstream',
        ],
      },
    ],
  },

  {
    type: 'html',
    value: 'Concepts',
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
    items: ['toolhive/concepts/opentelemetry'],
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
    collapsible: false,
    collapsed: false,
    items: [
      {
        type: 'doc',
        id: 'toolhive/reference/index',
        label: 'All references',
      },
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
        label: 'ToolHive API',
        collapsed: true,
        link: { type: 'doc', id: 'toolhive/reference/api' },
        items: toolhiveApiSidebar,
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
    items: ['toolhive/registry-criteria'],
  },
];

const enterpriseSidebar: SidebarsConfig[string] = [
  'enterprise/index',
  'enterprise/architecture',
  'enterprise/compare-editions',

  {
    type: 'html',
    value: 'Get started',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  'enterprise/get-started/try-locally',
  'enterprise/get-started/first-model-request',
  'enterprise/get-started/first-connector',

  {
    type: 'html',
    value: 'Install',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  'enterprise/install/index',
  'enterprise/install/plan-deployment',
  'enterprise/install/identity-provider',
  'enterprise/install/install-with-helm',
  {
    type: 'category',
    label: 'Add components',
    items: [
      {
        type: 'category',
        label: 'Registry Server',
        link: {
          type: 'doc',
          id: 'enterprise/install/registry-server',
        },
        items: ['enterprise/install/registry-server-and-connector-catalog'],
      },
      'enterprise/install/ai-gateway',
      'enterprise/install/connector-gateway',
    ],
  },
  {
    type: 'category',
    label: 'Other install options',
    items: [
      'enterprise/install/airgap-install',
      'enterprise/install/suse-rancher',
      'enterprise/install/distributed-deployments',
      'enterprise/install/verify-artifacts',
      'enterprise/install/legacy/configure-ai-gateway',
    ],
  },
  'enterprise/install/advanced-configuration',

  {
    type: 'html',
    value: 'Manage users and access',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  'enterprise/users-and-access/console',
  'enterprise/users-and-access/users-and-groups',
  {
    type: 'category',
    label: 'Provision users',
    items: [
      'enterprise/users-and-access/scim-provisioning',
      'enterprise/users-and-access/okta-directory-sync',
    ],
  },
  'enterprise/users-and-access/service-accounts',
  'enterprise/users-and-access/virtual-api-keys',
  'enterprise/users-and-access/roll-out',

  {
    type: 'html',
    value: 'Platform capabilities',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  {
    type: 'category',
    label: 'AI Gateway',
    link: { type: 'doc', id: 'enterprise/ai-gateway/index' },
    items: [
      {
        type: 'category',
        label: 'Model providers',
        link: { type: 'doc', id: 'enterprise/ai-gateway/providers-and-models' },
        items: ['enterprise/ai-gateway/vertex-workload-identity'],
      },
      'enterprise/ai-gateway/manage-models',
      'enterprise/ai-gateway/model-routing',
      'enterprise/ai-gateway/control-model-access',
      'enterprise/ai-gateway/budgets-and-pricing',
      {
        type: 'category',
        label: 'Guardrails',
        items: [
          'enterprise/ai-gateway/prompt-injection-screening',
          'enterprise/ai-gateway/pci-pii-controls',
          'enterprise/ai-gateway/policy-webhooks',
        ],
      },
      'enterprise/ai-gateway/kubernetes-workloads',
      'enterprise/ai-gateway/migrate-to-model-catalog',
      'enterprise/ai-gateway/migrate-from-legacy',
      {
        type: 'category',
        label: 'Legacy gateway',
        link: { type: 'doc', id: 'enterprise/ai-gateway/legacy/index' },
        items: [
          'enterprise/ai-gateway/legacy/providers-and-models',
          'enterprise/ai-gateway/legacy/model-routing',
          'enterprise/ai-gateway/legacy/budget-enforcement',
          'enterprise/ai-gateway/legacy/prompt-injection-screening',
          'enterprise/ai-gateway/legacy/pci-pii-controls',
          'enterprise/ai-gateway/legacy/forward-audit-logs',
          'enterprise/ai-gateway/legacy/telemetry',
          {
            type: 'category',
            label: 'Management API reference',
            collapsed: true,
            link: {
              type: 'doc',
              id: 'enterprise/ai-gateway/legacy/api-reference',
            },
            items: aiGatewayApiSidebar,
          },
        ],
      },
    ],
  },

  {
    type: 'category',
    label: 'Connector Gateway',
    link: { type: 'doc', id: 'enterprise/connector-gateway/index' },
    items: [
      {
        type: 'category',
        label: 'Connectors',
        link: { type: 'doc', id: 'enterprise/connector-gateway/connectors' },
        items: [
          'enterprise/connector-gateway/connector-authentication',
          'enterprise/connector-gateway/managed-secrets',
          'enterprise/connector-gateway/identity-providers',
        ],
      },
      'enterprise/connector-gateway/connector-policies',
      'enterprise/connector-gateway/policy-webhooks',
      'enterprise/connector-gateway/microsoft-365-copilot',
      'enterprise/connector-gateway/support-connector-access',
      'enterprise/connector-gateway/kubernetes-workloads',
      'enterprise/connector-gateway/tool-usage',
    ],
  },

  'enterprise/skills',

  {
    type: 'html',
    value: 'ToolHive in Stacklok Enterprise',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  'enterprise/toolhive/index',
  'enterprise/toolhive/stacklok-cli',
  {
    type: 'category',
    label: 'Client policies',
    link: { type: 'doc', id: 'enterprise/toolhive/client-policies/index' },
    items: [
      'enterprise/toolhive/client-policies/registry',
      'enterprise/toolhive/client-policies/non-registry-servers',
      'enterprise/toolhive/client-policies/telemetry',
      'enterprise/toolhive/client-policies/ca-certificate',
      'enterprise/toolhive/client-policies/build-env',
      'enterprise/toolhive/client-policies/degraded-mode',
    ],
  },
  {
    type: 'category',
    label: 'Enterprise authorization',
    link: { type: 'doc', id: 'enterprise/toolhive/authorization/index' },
    items: [
      'enterprise/toolhive/authorization/quickstart-entra',
      'enterprise/toolhive/authorization/namespace-self-service',
    ],
  },

  {
    type: 'html',
    value: 'Operate',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  'enterprise/operate/telemetry',
  'enterprise/operate/audit-logs',
  'enterprise/operate/usage-retention',
  'enterprise/operate/rotate-encryption-key',
  'enterprise/operate/rotate-directory-key',

  {
    type: 'html',
    value: 'Reference',
    className: 'sidebar-title',
    defaultStyle: false,
  },

  {
    type: 'category',
    label: 'Helm values',
    link: { type: 'doc', id: 'enterprise/reference/helm/index' },
    items: [
      'enterprise/reference/helm/platform',
      'enterprise/reference/helm/console',
      'enterprise/reference/helm/enterprise-manager',
      'enterprise/reference/helm/toolhive-operator',
      'enterprise/reference/helm/toolhive-operator-crds',
      'enterprise/reference/helm/registry-server',
      'enterprise/reference/helm/connector-gateway',
      {
        type: 'doc',
        id: 'enterprise/reference/helm/ai-gateway',
        label: 'AI Gateway',
      },
      {
        type: 'doc',
        id: 'enterprise/reference/helm/ai-gateway-operator',
        label: 'Legacy AI Gateway operator',
      },
      {
        type: 'doc',
        id: 'enterprise/reference/helm/ai-gateway-operator-crds',
        label: 'Legacy AI Gateway operator CRDs',
      },
    ],
  },
  {
    type: 'category',
    label: 'APIs',
    link: { type: 'doc', id: 'enterprise/reference/apis/index' },
    items: [
      {
        type: 'category',
        label: 'Enterprise Manager API reference',
        collapsed: true,
        link: {
          type: 'doc',
          id: 'enterprise/reference/apis/enterprise-manager',
        },
        items: enterpriseManagerApiSidebar,
      },
      {
        type: 'category',
        label: 'Connector Gateway API reference',
        collapsed: true,
        link: {
          type: 'doc',
          id: 'enterprise/reference/apis/connector-gateway',
        },
        items: (
          connectorApiSidebar as Extract<SidebarsConfig[string], unknown[]>
        ).flatMap((item) =>
          typeof item === 'object' &&
          item.type === 'category' &&
          item.label === 'UNTAGGED' &&
          Array.isArray(item.items)
            ? item.items
            : [item]
        ),
      },
      'enterprise/reference/apis/ai-gateway',
    ],
  },
  'enterprise/reference/metrics',
  enterpriseCrdSidebar,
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
  enterpriseSidebar,
  mcpSidebar,
};

export default sidebars;
