#!/usr/bin/env node
// SPDX-FileCopyrightText: Copyright 2026 Stacklok, Inc.
// SPDX-License-Identifier: Apache-2.0

// Checks docs pages for the things the PR template used to ask about:
//
// - Every page has `title` and `description` front matter (error).
// - Every docs URL removed since the base ref is covered by a
//   vercel.json redirect (error; warning with --allow-removals or for
//   generated reference pages).
// - Every page added since the base ref appears in a sidebar (warning).
//
// Usage: node scripts/check-doc-pages.mjs [--base <ref>] [--allow-removals]
// Without --base, only the front matter check runs.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';

const DOCS_DIR = 'docs';
const PAGE_RE = /\.mdx?$/;

// Generated from upstream on release sync. Removals there follow upstream
// changes, so a missing redirect is a warning rather than a failure.
const GENERATED_DIRS = [
  'docs/toolhive/reference/cli/',
  'docs/toolhive/reference/crds/',
  'docs/toolhive/reference/helm/',
  'docs/enterprise/reference/crds/',
  'docs/enterprise/reference/helm/',
];

/** True for pages generated from upstream sources. */
export function isGeneratedPage(file) {
  return GENERATED_DIRS.some((dir) => file.startsWith(dir));
}

/** True for files Docusaurus publishes as docs pages. */
export function isPagePath(file) {
  if (!file.startsWith(`${DOCS_DIR}/`) || !PAGE_RE.test(file)) return false;
  // Docusaurus ignores files and folders prefixed with an underscore.
  return !file.split('/').some((segment) => segment.startsWith('_'));
}

/** Parses the YAML front matter block of a page, or returns null. */
export function parseFrontMatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return null;
  return parseYaml(match[1]) ?? {};
}

/** Docusaurus doc ID: the path under docs/ without its extension. */
export function docIdForPath(file) {
  return file.slice(DOCS_DIR.length + 1).replace(PAGE_RE, '');
}

/** The URL path Docusaurus serves a page at (routeBasePath is `/`). */
export function urlForPage(file, frontMatter = {}) {
  const id = docIdForPath(file);
  const segments = id.split('/');
  const name = segments.pop();
  const dir = segments.join('/');

  if (typeof frontMatter.slug === 'string') {
    const slug = frontMatter.slug;
    const joined = slug.startsWith('/') ? slug : `/${dir}/${slug}`;
    return normalizeUrl(joined);
  }

  const parent = segments.at(-1);
  const isIndex =
    /^(index|readme)$/i.test(name) || (parent !== undefined && name === parent);
  return normalizeUrl(isIndex ? `/${dir}` : `/${id}`);
}

function normalizeUrl(url) {
  // Resolves `.` and `..` segments in relative slugs such as `../moved`.
  const normalized = path.posix.normalize(url);
  return normalized.length > 1 ? normalized.replace(/\/$/, '') : normalized;
}

/** Returns the index just past the group opening at `start`, or -1. */
function readGroup(source, start) {
  let depth = 0;
  for (let i = start; i < source.length; i += 1) {
    if (source[i] === '\\') i += 1;
    else if (source[i] === '(') depth += 1;
    else if (source[i] === ')' && --depth === 0) return i + 1;
  }
  return -1;
}

/** Converts a vercel.json redirect `source` pattern to a RegExp. */
export function redirectSourceToRegExp(source) {
  // A terminal `{/}?` is covered by the optional trailing slash added below.
  source = source.replace(/\{\/\}\?$/, '');
  let pattern = '';
  for (let i = 0; i < source.length;) {
    const name = source.slice(i).match(/^:[A-Za-z0-9_]+/);
    if (name) {
      let end = i + name[0].length;
      let body = '[^/]+';
      if (source[end] === '(') {
        const groupEnd = readGroup(source, end);
        if (groupEnd === -1) throw new Error(`Unbalanced group in ${source}`);
        body = `(?:${source.slice(end + 1, groupEnd - 1)})`;
        end = groupEnd;
      }
      const modifier = /[*+?]/.test(source[end] ?? '') ? source[end] : '';
      if (modifier) end += 1;
      if (modifier === '*' && pattern.endsWith('/')) {
        // `/prefix/:path*` also matches the bare `/prefix`.
        pattern = `${pattern.slice(0, -1)}(?:/${body}(?:/${body})*)?`;
      } else if (modifier === '?' && pattern.endsWith('/')) {
        // `/prefix/:slug?` also matches the bare `/prefix`.
        pattern = `${pattern.slice(0, -1)}(?:/${body})?`;
      } else if (modifier === '*') pattern += `(?:${body}(?:/${body})*)?`;
      else if (modifier === '+') pattern += `${body}(?:/${body})*`;
      else if (modifier === '?') pattern += `(?:${body})?`;
      else pattern += body;
      i = end;
      continue;
    }
    if (source[i] === '(') {
      const groupEnd = readGroup(source, i);
      if (groupEnd === -1) throw new Error(`Unbalanced group in ${source}`);
      pattern += source.slice(i, groupEnd);
      i = groupEnd;
      continue;
    }
    pattern += source[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    i += 1;
  }
  return new RegExp(`^${pattern}/?$`);
}

/** Collects doc IDs and autogenerated directories referenced by sidebars. */
export function collectSidebarRefs(sidebars) {
  const ids = new Set();
  const dirs = [];
  const visit = (item) => {
    if (typeof item === 'string') {
      ids.add(item);
    } else if (Array.isArray(item)) {
      item.forEach(visit);
    } else if (item && typeof item === 'object') {
      if ((item.type === 'doc' || item.type === 'ref') && item.id) {
        ids.add(item.id);
      } else if (item.type === 'autogenerated') {
        dirs.push(item.dirName.replace(/\/$/, ''));
      } else if (item.type === 'category' || item.items) {
        if (item.link?.type === 'doc') ids.add(item.link.id);
        visit(item.items ?? []);
      } else if (!item.type) {
        // Shorthand category: { 'Label': [items] }
        Object.values(item).forEach(visit);
      }
    }
  };
  Object.values(sidebars).forEach(visit);
  return { ids, dirs };
}

/** True when a doc ID is listed in a sidebar or an autogenerated dir. */
export function isInSidebar(docId, { ids, dirs }) {
  return (
    ids.has(docId) ||
    dirs.some((dir) => dir === '.' || docId.startsWith(`${dir}/`))
  );
}

// --- Repository access -------------------------------------------------

function git(...args) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
}

function listPages(ref) {
  const out = ref
    ? git('ls-tree', '-r', '--name-only', ref, '--', DOCS_DIR)
    : git(
        'ls-files',
        '--cached',
        '--others',
        '--exclude-standard',
        '--',
        DOCS_DIR
      );
  const pages = out.split('\n').filter(isPagePath);
  // Locally, include untracked pages and skip unstaged deletions.
  return ref ? pages : [...new Set(pages)].filter((f) => fs.existsSync(f));
}

function readPage(ref, file) {
  return ref ? git('show', `${ref}:${file}`) : fs.readFileSync(file, 'utf8');
}

/** Reads a page's front matter, returning a parse error instead of throwing. */
function readFrontMatter(ref, file) {
  try {
    return { frontMatter: parseFrontMatter(readPage(ref, file)) };
  } catch (err) {
    // Workflow commands end at a newline, so keep only the first line.
    return { frontMatter: null, error: err.message.split('\n')[0] };
  }
}

function pageUrls(ref) {
  const urls = new Map();
  for (const file of listPages(ref)) {
    // checkFrontMatter reports parse errors; fall back to the default URL.
    const frontMatter = readFrontMatter(ref, file).frontMatter ?? {};
    if (frontMatter.draft === true) continue;
    urls.set(urlForPage(file, frontMatter), file);
  }
  return urls;
}

async function loadSidebars() {
  // Same loader Docusaurus uses for sidebars.ts.
  const { loadFreshModule } = await import('@docusaurus/utils');
  const mod = await loadFreshModule(path.resolve('sidebars.ts'));
  return mod.default ?? mod;
}

// --- Reporting ---------------------------------------------------------

const inActions = process.env.GITHUB_ACTIONS === 'true';

function report(level, message, file) {
  if (inActions) {
    const location = file ? ` file=${file}` : '';
    console.log(`::${level}${location}::${message}`);
  } else {
    console.log(
      `${level.toUpperCase()}: ${message}${file ? ` (${file})` : ''}`
    );
  }
}

// --- Checks ------------------------------------------------------------

function checkFrontMatter() {
  let errors = 0;
  for (const file of listPages()) {
    const { frontMatter, error } = readFrontMatter(null, file);
    if (error) {
      report('error', `Invalid front matter YAML: ${error}`, file);
      errors += 1;
      continue;
    }
    for (const key of ['title', 'description']) {
      const value = frontMatter?.[key];
      if (typeof value !== 'string' || value.trim() === '') {
        report('error', `Missing front matter field: ${key}`, file);
        errors += 1;
      }
    }
  }
  return errors;
}

function checkRedirects(base, allowRemovals) {
  const before = pageUrls(base);
  const after = pageUrls();
  const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  const sources = [];
  for (const { source } of vercel.redirects ?? []) {
    try {
      sources.push(redirectSourceToRegExp(source));
    } catch (err) {
      report('warning', `Skipping vercel.json redirect: ${err.message}`);
    }
  }

  let errors = 0;
  for (const [url, file] of before) {
    if (after.has(url)) continue;
    if (sources.some((re) => re.test(url))) continue;
    const missing = `${url} no longer exists and has no redirect in vercel.json.`;
    if (isGeneratedPage(file)) {
      report(
        'warning',
        `${missing} Consider redirecting it to a related page.`,
        file
      );
    } else if (allowRemovals) {
      report(
        'warning',
        `${missing} Allowed by the no-redirect-needed label.`,
        file
      );
    } else {
      report(
        'error',
        `${missing} Add a redirect, or apply the no-redirect-needed label if the removal is intentional.`,
        file
      );
      errors += 1;
    }
  }
  return errors;
}

async function checkSidebars(base) {
  const existing = new Set(listPages(base).map(docIdForPath));
  const refs = collectSidebarRefs(await loadSidebars());
  for (const file of listPages()) {
    const id = docIdForPath(file);
    if (existing.has(id) || isInSidebar(id, refs)) continue;
    const frontMatter = readFrontMatter(null, file).frontMatter ?? {};
    if (frontMatter.unlisted === true || frontMatter.draft === true) continue;
    report(
      'warning',
      `New page ${id} isn't in sidebars.ts. Add it unless it's meant to be reachable only by link.`,
      file
    );
  }
}

async function main() {
  const args = process.argv.slice(2);
  const baseIndex = args.indexOf('--base');
  const base = baseIndex === -1 ? null : args[baseIndex + 1];
  const allowRemovals = args.includes('--allow-removals');

  let errors = checkFrontMatter();
  if (base) {
    errors += checkRedirects(base, allowRemovals);
    await checkSidebars(base);
  }

  if (errors > 0) {
    console.log(`\n${errors} problem(s) found.`);
    process.exit(1);
  }
  console.log('Docs page checks passed.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
