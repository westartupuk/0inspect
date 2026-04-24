# 0inspector

0inspector is a Next.js development tool that maps rendered elements back to their JSX source location, then copies an AI-ready prompt with the relevant source context.

This repository is a Bun workspace with three publishable packages:

- `0inspector` in `packages/server`: the public package most apps should install.
- `0inspector-runtime` in `packages/runtime`: the React overlay.
- `0inspector-babel-plugin` in `packages/babel-plugin`: the JSX source-location transform.

## Install

```bash
bun add -D 0inspector
```

Equivalent npm usage:

```bash
npm install --save-dev 0inspector
```

## Usage

```ts
// next.config.ts
import type { NextConfig } from "next";
import { withDevInspector } from "0inspector/config";

const nextConfig: NextConfig = {};

export default withDevInspector(nextConfig);
```

```ts
// app/api/0inspector/source/route.ts
export { POST } from "0inspector/api";
```

```tsx
// app/layout.tsx
import { DevInspector } from "0inspector";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <DevInspector />
      </body>
    </html>
  );
}
```

## Development

```bash
bun install
bun run test
bun run build
```

Local tarballs for testing in another app:

```bash
bun run pack:local
```

Package dry run:

```bash
bun run publish:dry-run
```

Actual publishing requires npm authentication:

```bash
CONFIRM_PUBLISH=1 bun run publish:packages
```

## Publishing Notes

GitHub is not required before publishing to npm, but it is strongly recommended because package metadata, source links, issue links, and provenance workflows all rely on a stable repository URL.

Publish order matters because `0inspector` depends on the two lower-level packages:

1. `0inspector-babel-plugin`
2. `0inspector-runtime`
3. `0inspector`

`bun pm pack` rewrites the workspace dependencies in the published `0inspector` tarball to the package version, so consumers receive normal registry dependencies instead of `workspace:*`.

## Manual Babel Setup

The `withDevInspector` wrapper creates or repairs `.babelrc` automatically. If you need to configure Babel yourself, use the `module:` prefix:

```json
{
  "presets": ["next/babel"],
  "plugins": [["module:0inspector-babel-plugin", { "projectRoot": "." }]]
}
```

Without `module:`, Next/Babel may try to load `babel-plugin-0inspector-babel-plugin`.
