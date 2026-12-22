// Generate API references from release-synchronized specifications.
// Source specifications remain release artifacts; normalize copies for rendering.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { stripVTControlCharacters } from 'node:util';
import YAML from 'yaml';
import { openapiSets } from './lib/openapi-sets.mjs';

// The upstream generator wraps each request body as oneOf [{ type: object }, $ref].
// Unwrap it so the reference and code examples use the real schema.
function unwrapRequestBodies(spec) {
  for (const pathItem of Object.values(spec.paths)) {
    for (const operation of Object.values(pathItem)) {
      for (const media of Object.values(
        operation?.requestBody?.content ?? {}
      )) {
        const [placeholder, body, ...rest] = media.schema?.oneOf ?? [];
        if (
          body?.$ref &&
          rest.length === 0 &&
          Object.keys(placeholder).length === 1 &&
          placeholder.type === 'object'
        ) {
          media.schema = { $ref: body.$ref };
        }
      }
    }
  }
}

// Code examples omit parameters that have no value. Give required parameters an
// example so the requests are complete. Path parameters already appear in the URL.
function addParameterExamples(spec) {
  for (const pathItem of Object.values(spec.paths)) {
    for (const operation of Object.values(pathItem)) {
      for (const param of operation?.parameters ?? []) {
        if (!param.required || param.in === 'path') continue;
        param.example ??=
          param.schema?.default ??
          param.schema?.example ??
          param.schema?.enum?.[0] ??
          param.name.toUpperCase().replaceAll('-', '_');
      }
    }
  }
}

fs.mkdirSync('.openapi-inputs', { recursive: true });
for (const {
  id,
  name,
  source,
  serverUrl = `https://${id}.example.com`,
} of openapiSets) {
  const spec = YAML.parse(fs.readFileSync(source, 'utf8'));
  if (id === 'ai-gateway') spec.info.title = name;
  unwrapRequestBodies(spec);
  addParameterExamples(spec);
  // Base URL for the code examples.
  spec.servers = [{ url: serverUrl }];
  fs.writeFileSync(`.openapi-inputs/${id}.yaml`, YAML.stringify(spec));
}
const cli = 'node_modules/@docusaurus/core/bin/docusaurus.mjs';
for (const command of ['clean-api-docs', 'gen-api-docs']) {
  const result = spawnSync(process.execPath, [cli, command, 'all'], {
    encoding: 'utf8',
    stdio: ['inherit', 'pipe', 'inherit'],
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    process.stdout.write(result.stdout);
    throw new Error(`${command} failed (${result.signal ?? result.status}).`);
  }
  for (const line of result.stdout.split(/\r?\n/)) {
    if (
      line &&
      !/^(Successfully created|Cleanup succeeded for) "/.test(
        stripVTControlCharacters(line)
      )
    ) {
      console.log(line);
    }
  }
}

// The upstream templates emit whitespace-only lines and trailing blank lines.
for (const { outputDir: directory } of openapiSets) {
  for (const name of fs.readdirSync(directory)) {
    if (!name.endsWith('.mdx')) continue;
    const file = `${directory}/${name}`;
    const content = fs.readFileSync(file, 'utf8');
    fs.writeFileSync(file, `${content.replace(/[ \t]+$/gm, '').trimEnd()}\n`);
  }
}

console.log(`Generated OpenAPI references for ${openapiSets.length} APIs.`);
