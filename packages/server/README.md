# 0inspector

> Hover any element in your Next.js dev app, copy an AI-ready prompt with the exact source location. Close the loop between "this looks wrong" and "here, fix it."

0inspector stamps every JSX element in development with its source file, line, and column. An overlay lets you hover/click elements in the browser, inspect the real source, and copy a structured prompt you can paste straight into Claude, Cursor, or any LLM chat. Nothing ships to production.

## Features

- One-package install: config wrapper, dev-only API, and UI overlay in a single dependency.
- Hover, click, copy — no round trips to your editor.
- Produces AI-ready prompts with real JSX source, component name, and route path.
- Zero production footprint: the API 404s and the UI tree-shakes out when `NODE_ENV=production`.
- App Router and Pages Router supported.

## Install

```bash
bun add -D 0inspector
```

## Local-only note

If you are installing from a local checkout of this repo instead of a published package, treat that setup as machine-local only.

- Keep the generated `.packed/` tarballs out of git.
- Do not commit target-app `package.json` or lockfile entries that point at absolute local `0inspector` paths.
- Replace local-path installs with published package versions before committing shared app changes.

## Usage

### 1. Wrap your Next config

```ts
// next.config.ts
import type { NextConfig } from 'next';
import { withDevInspector } from '0inspector/config';

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default withDevInspector(nextConfig);
```

On first dev run, 0inspector will either create a `.babelrc` for you, repair the legacy plugin name created by older releases, or warn you how to add the plugin to your existing Babel config.

If you maintain the Babel config manually, use the `module:` prefix so Next.js resolves this exact package name:

```json
{
  "presets": ["next/babel"],
  "plugins": [["module:0inspector-babel-plugin", { "projectRoot": "." }]]
}
```

### 2. Add the dev-only API route

App Router:

```ts
// app/api/0inspector/source/route.ts
export { POST } from '0inspector/api';
```

Pages Router:

```ts
// pages/api/0inspector/source.ts
import handler from '0inspector/api/pages';
export default handler;
```

### 3. Mount the overlay

```tsx
// app/layout.tsx
import { DevInspector } from '0inspector';

export default function RootLayout({ children }: { children: React.ReactNode }) {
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

Run `bun dev`, hover any element, click to capture, and copy the prompt.

## Options

```ts
withDevInspector(nextConfig, {
  enabled: process.env.NODE_ENV !== 'production', // default
  exclude: [],
  apiPath: '/api/0inspector/source',
});
```

| Option    | Type                     | Default                                  | Description                                                          |
| --------- | ------------------------ | ---------------------------------------- | -------------------------------------------------------------------- |
| `enabled` | `boolean`                | `NODE_ENV !== 'production'`              | Master switch. When `false`, passes `nextConfig` through untouched.  |
| `exclude` | `(string \| RegExp)[]`   | `[]`                                     | Reserved for future per-file exclusions.                             |
| `apiPath` | `string`                 | `/api/0inspector/source`                | Where the overlay calls back for source.                             |

## Known caveat: Babel vs SWC

0inspector uses a Babel plugin to stamp JSX today. Adding a `.babelrc` to a Next.js project disables SWC. If you rely on `next/font` or other SWC-only features you will see a warning, and you may need to revert. A native SWC plugin is planned for v1.1.

## Troubleshooting

### `Cannot find module 'babel-plugin-0inspector-babel-plugin'`

Use `module:0inspector-babel-plugin` in your Babel config. Without the `module:` prefix, Babel may apply its normal plugin-name expansion and look for `babel-plugin-0inspector-babel-plugin`.

```json
{
  "presets": ["next/babel"],
  "plugins": [["module:0inspector-babel-plugin", { "projectRoot": "." }]]
}
```

Restart `next dev` after changing `.babelrc`.

## Development

This repo is a bun workspace with three packages:

- `0inspector-babel-plugin` — stamps JSX with `data-inspector-*` attributes.
- `0inspector-runtime` — the React overlay UI.
- `0inspector` — this package: the config wrapper, dev API, and public entry point.

```bash
bun install         # at the workspace root
bun run build       # builds all packages
bun run test        # runs vitest across packages
```

The example app lives at `examples/nextjs-test-app/`:

```bash
cd examples/nextjs-test-app
bun install
bun dev
```

## License

MIT
