// SPDX-FileCopyrightText: Copyright 2026 Stacklok, Inc.
// SPDX-License-Identifier: Apache-2.0

// Modules docusaurus-theme-openapi-docs provides without type declarations.
// Only the parts used in src/theme are declared.

declare module '@theme/ApiExplorer' {
  import type { ReactNode } from 'react';

  export default function ApiExplorer(props: {
    item: { jsonRequestBodyExample?: unknown };
    infoPath: string;
  }): ReactNode;
}

declare module '@theme/ApiExplorer/Body/slice' {
  export function setStringRawBody(body: string): {
    type: string;
    payload: string;
  };
}

declare module '@theme/ApiExplorer/Server/slice' {
  export function setServer(server: string): { type: string; payload: string };
}

declare module '@theme/ApiItem/hooks' {
  interface ApiState {
    server: { value?: { url: string }; options: Array<{ url: string }> };
  }

  export function useTypedSelector<T>(selector: (state: ApiState) => T): T;
  export function useTypedDispatch(): (action: { type: string }) => void;
}
