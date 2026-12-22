// SPDX-FileCopyrightText: Copyright 2026 Stacklok, Inc.
// SPDX-License-Identifier: Apache-2.0

/*
 * Remark plugin for @signalwire/docusaurus-plugin-llms-txt that corrects
 * links to index pages in the generated Markdown files. The llms.txt plugin
 * appends ".md" to routes that end in a slash, producing "/x/.md", but writes
 * the file to "/x.md". Remove this plugin after upgrading to v2, which
 * handles these routes.
 */

import { visit } from 'unist-util-visit';

export default function markdownIndexLinks() {
  return (tree) => {
    visit(tree, 'link', (node) => {
      // Internal links only: a single leading slash, not "//host".
      node.url = node.url.replace(/^(\/(?!\/)[^?#]*)\/\.md(?=$|[?#])/, '$1.md');
    });
  };
}
