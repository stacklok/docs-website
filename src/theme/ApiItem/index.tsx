// SPDX-FileCopyrightText: Copyright 2026 Stacklok, Inc.
// SPDX-License-Identifier: Apache-2.0

import React, { type ReactNode } from 'react';
import ApiItem from '@theme-original/ApiItem';
import DocItem from '@theme/DocItem';
import type { Props } from '@theme/DocItem';

// Every docs page renders through this component. The OpenAPI theme's version
// bypasses DocItem/Layout, so use it only for generated endpoint pages.
export default function ApiItemWrapper(props: Props): ReactNode {
  const { frontMatter } = props.content;
  const isApiPage = 'api' in frontMatter || 'schema' in frontMatter;
  return isApiPage ? <ApiItem {...props} /> : <DocItem {...props} />;
}
