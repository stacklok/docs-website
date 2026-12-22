// SPDX-FileCopyrightText: Copyright 2026 Stacklok, Inc.
// SPDX-License-Identifier: Apache-2.0

import React, { useLayoutEffect, type ReactNode } from 'react';
import ApiExplorer from '@theme-original/ApiExplorer';
import type ApiExplorerType from '@theme/ApiExplorer';
import { setStringRawBody } from '@theme/ApiExplorer/Body/slice';
import { setServer } from '@theme/ApiExplorer/Server/slice';
import { useTypedDispatch, useTypedSelector } from '@theme/ApiItem/hooks';
import type { WrapperProps } from '@docusaurus/types';

type Props = WrapperProps<typeof ApiExplorerType>;

// The theme sets the server and request body only when the request form mounts.
// The form is hidden (hideSendButton), so set them here. Otherwise, code
// examples use the docs site's own origin and omit the body.
export default function ApiExplorerWrapper(props: Props): ReactNode {
  const { value, options } = useTypedSelector((state) => state.server);
  const dispatch = useTypedDispatch();
  const server = options[0];
  const bodyExample = props.item.jsonRequestBodyExample;

  useLayoutEffect(() => {
    if (server && value?.url !== server.url) {
      dispatch(setServer(JSON.stringify(server)));
    }
  }, [dispatch, server, value]);

  useLayoutEffect(() => {
    if (bodyExample !== undefined) {
      dispatch(setStringRawBody(JSON.stringify(bodyExample, null, 2)));
    }
  }, [dispatch, bodyExample]);

  return <ApiExplorer {...props} />;
}
