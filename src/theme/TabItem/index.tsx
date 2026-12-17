// SPDX-FileCopyrightText: Copyright 2026 Stacklok, Inc.
// SPDX-License-Identifier: Apache-2.0

import React, { type ReactNode } from 'react';
import TabItemOriginal from '@theme-original/TabItem';
import type TabItemType from '@theme/TabItem';
import type { WrapperProps } from '@docusaurus/types';
import styles from './styles.module.css';

type Props = WrapperProps<typeof TabItemType>;

// Prefix each panel with its tab label so the generated .md output and
// fetched HTML keep the label-to-panel pairing. Hidden from sighted
// readers and screen readers, which already get it from the tab itself.
export default function TabItem(props: Props): ReactNode {
  const { children, label, value } = props;
  return (
    <TabItemOriginal {...props}>
      <p className={styles.panelLabel} aria-hidden='true'>
        <strong>{`Tab: ${label ?? value}`}</strong>
      </p>
      {children}
    </TabItemOriginal>
  );
}
