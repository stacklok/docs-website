// SPDX-FileCopyrightText: Copyright 2026 Stacklok, Inc.
// SPDX-License-Identifier: Apache-2.0

import { expect, test, type Page } from '@playwright/test';
import {
  captureBothThemes,
  captureColorScheme,
  captureElementBothThemes,
} from './fixtures';

/**
 * The documented representative-page matrix for issue #1163. Keep this
 * list small, stable, and reviewable — it IS the "documented matrix" the
 * issue asks for, not a stand-in for one. Add a page here only when it
 * exercises shared layout/theme/nav that nothing else in the list already
 * covers.
 */
const NAV_PAGES: Array<{ section: string; path: string }> = [
  { section: 'Stacklok Enterprise', path: '/enterprise' },
  { section: 'ToolHive', path: '/toolhive' },
];

async function gotoSuccessful(page: Page, path: string) {
  const response = await page.goto(path);
  expect(response?.ok()).toBe(true);
  // Wait for hydration before interacting with React-controlled details.
  await page.waitForLoadState('networkidle');
}

test('home page', async ({ page }, testInfo) => {
  await gotoSuccessful(page, '/');
  await expect(page.locator('body')).toBeVisible();
  await captureBothThemes(page, testInfo, 'Home page');
});

for (const scheme of ['light', 'dark'] as const) {
  test(`theme preview page - ${scheme}`, async ({ page }, testInfo) => {
    // Mermaid rerenders asynchronously when the theme changes. Start each
    // page in its final theme so full-page capture cannot measure the page
    // while a theme switch temporarily removes a diagram.
    await page.emulateMedia({ colorScheme: scheme });
    await gotoSuccessful(page, '/theme-preview');
    await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
    await expect(page.locator('.docusaurus-mermaid-container svg')).toHaveCount(
      2
    );
    await captureColorScheme(page, testInfo, 'Theme preview page', scheme);
  });
}

for (const { section, path } of NAV_PAGES) {
  test(`navigation loads - ${section}`, async ({ page }) => {
    await gotoSuccessful(page, path);
    const sidebarViewport = page.locator('.theme-doc-sidebar-container > div');
    await expect(sidebarViewport).toBeVisible();
    await expect(sidebarViewport.getByRole('link').first()).toBeVisible();
  });
}

test('API endpoint', async ({ page }, testInfo) => {
  // A minimal endpoint whose spec rarely changes, so routine API updates
  // don't require a new baseline.
  await gotoSuccessful(
    page,
    '/toolhive/reference/api-endpoints/get-server-version'
  );

  // The examples get their server from the request form, which custom CSS hides.
  await expect(
    page.locator('.openapi-explorer--modern pre').first()
  ).toContainText('http://localhost:8080/api/v1beta/version');
  await expect(page.getByRole('button', { name: 'Try it' })).toBeHidden();

  // Exclude the sidebar and pagination, which follow neighboring endpoints.
  await captureElementBothThemes(
    page,
    page.locator('.theme-api-markdown'),
    testInfo,
    'API endpoint'
  );
});

test('MCP guide - context7 metadata expanded', async ({ page }, testInfo) => {
  await gotoSuccessful(page, '/toolhive/guides-mcp/context7');

  const summary = page.getByText("Expand to view the MCP server's metadata");
  await summary.click();

  const codeBlock = page.locator('details[open] pre');
  await expect(codeBlock).toBeVisible();
  // The plugin falls back to this comment when `thv registry info` fails
  // (missing/broken `thv`, registry lookup failure) — assert real
  // metadata rendered instead of that fallback, so a `thv`/registry
  // failure surfaces as a clear assertion, not a mystery pixel diff.
  await expect(codeBlock).not.toContainText('Error fetching data for');
  await expect(codeBlock).toContainText('Name: io.github.stacklok/context7');

  await captureElementBothThemes(
    page,
    page.locator('main'),
    testInfo,
    'MCP guide - context7 metadata expanded',
    { mask: [codeBlock] }
  );
});
