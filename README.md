# 0inspect

0inspect is a Next.js development tool that maps rendered elements back to their JSX source location, then copies an AI-ready prompt with the relevant source context.

This repository is a Bun workspace with three publishable packages:

- `0inspect` in `packages/server`: the public package most apps should install.
- `@0inspect/runtime` in `packages/runtime`: the React overlay.
- `@0inspect/babel-plugin` in `packages/babel-plugin`: the JSX source-location transform.

## Install

When the npm package name is available to this project:

```bash
bun add -D 0inspect
```

Equivalent npm usage:

```bash
npm install --save-dev 0inspect
```

Important: the npm package name `0inspect` is currently already published by another maintainer. This repo can still be used from GitHub, but registry installs under the exact name `0inspect` require either a package transfer from the current npm maintainer or a rename to a scoped package such as `@westartupuk/0inspect`.

## Usage

```ts
// next.config.ts
import type { NextConfig } from "next";
import { withDevInspector } from "0inspect/config";

const nextConfig: NextConfig = {};

export default withDevInspector(nextConfig);
```

```ts
// app/api/0inspect/source/route.ts
export { POST } from "0inspect/api";
```

```tsx
// app/layout.tsx
import { DevInspector } from "0inspect";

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

Actual publishing requires npm authentication and package-name ownership:

```bash
CONFIRM_PUBLISH=1 bun run publish:packages
```

## Publishing Notes

GitHub is not required before publishing to npm, but it is strongly recommended because package metadata, source links, issue links, and provenance workflows all rely on a stable repository URL.

Publish order matters because `0inspect` depends on the two lower-level packages:

1. `@0inspect/babel-plugin`
2. `@0inspect/runtime`
3. `0inspect`

`bun pm pack` rewrites the workspace dependencies in the published `0inspect` tarball to the package version, so consumers receive normal registry dependencies instead of `workspace:*`.
