# 0inspector AI Install Guide

This file is for AI agents that need to install `0inspector` into another Next.js project.

Use these rules in order.

## 1. Prefer the published package when available

If `0inspector`, `0inspector-runtime`, and `0inspector-babel-plugin` are published and installable from the registry, use the normal one-package flow.

```bash
bun add -d 0inspector
```

Then wire it in like this:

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

## 2. If you only have this local repo checkout, do not install `packages/server` directly

Avoid this:

```bash
bun add -d /absolute/path/to/0inspector/packages/server
```

Why:

- `packages/server` depends on `0inspector-runtime` and `0inspector-babel-plugin`.
- When consumed as a raw local package path, Bun does not resolve those sibling workspace packages for the target app.
- In testing against Next `16.2.4`, the reliable local path was to install the low-level tarballs and wire the API route manually.

## 3. Local checkout workflow that worked

From the `0inspector` repo root:

```bash
bun install
bun run pack:local
```

That produces stable tarball paths:

- `.packed/0inspector-runtime.tgz`
- `.packed/0inspector-babel-plugin.tgz`
- `.packed/0inspector.tgz`

These tarballs are local-only artifacts.

- They are gitignored in this repo via `.packed`.
- Treat them as machine-local install inputs, not publishable assets.

For unpublished local installs today, use the low-level packages:

```bash
bun add /absolute/path/to/0inspector/.packed/0inspector-runtime.tgz
bun add -d /absolute/path/to/0inspector/.packed/0inspector-babel-plugin.tgz @babel/core
```

Then add a Babel config in the target app:

```js
// babel.config.js
module.exports = {
  presets: ["next/babel"],
  plugins: [["module:0inspector-babel-plugin", { projectRoot: "." }]],
};
```

Important: keep the `module:` prefix. Without it, Next/Babel may resolve the plugin as `babel-plugin-0inspector-babel-plugin` and fail with `Cannot find module 'babel-plugin-0inspector-babel-plugin'`.

Then mount the runtime:

```tsx
import { DevInspector } from "0inspector-runtime";
```

Then add a dev-only source route in the target app.

Today that route logic lives in:

- `packages/server/src/api/app.ts`
- `packages/server/src/api/handler.ts`
- `packages/server/src/api/validate.ts`
- `packages/server/src/api/extract.ts`
- `packages/server/src/api/component-detect.ts`
- `packages/server/src/api/route-detect.ts`

If the top-level `0inspector` package is not available from the registry, copy or adapt that handler logic into the target app rather than trying to install `packages/server` directly.

## 4. Git and local-only rules

If you install from absolute local tarball paths, that target app becomes locally wired to your filesystem.

- Do not commit local-path `0inspector` dependencies in a shared app.
- Do not commit local-only `package.json` or lockfile changes that point at `/absolute/path/.../0inspector/...`.
- Use this mode for local debugging only.
- Before pushing a target app, remove or revert the local-path dependency wiring unless the package has been published and replaced with registry dependencies.

Why this matters:

- `.gitignore` can ignore generated tarballs like `.packed/`.
- `.gitignore` cannot safely hide intentional edits to tracked files like `package.json` or `bun.lock`.
- So the rule for target apps is procedural: local install changes stay uncommitted.

## 5. Next.js caveats that matter

- Next `16.2.4` with Turbopack did pick up Babel automatically when a Babel config was present.
- In the same test setup, `babel.config.js` worked.
- In the same test setup, `babel.config.cjs` failed in the Babel loader.
- `0inspector` currently relies on Babel for JSX stamping, so install steps must account for that.
- Babel configs must reference `module:0inspector-babel-plugin`, not bare `0inspector-babel-plugin`, to avoid Babel's package-name expansion in Next.js.
- `0inspector` should be treated as a development-only tool.

## 6. Target app layout rules

- For App Router apps using `src/app`, create the API route under `src/app/api/0inspector/source/route.ts`.
- For App Router apps using `app`, create it under `app/api/0inspector/source/route.ts`.
- For Pages Router apps, use `pages/api/0inspector/source.ts`.
- Mount the overlay once, near the root layout.

## 7. Verification checklist

After installing into the target app:

1. Run `bun run dev`.
2. Load the homepage successfully.
3. Confirm the HTML includes `data-inspector-file`, `data-inspector-line`, `data-inspector-column`, and `data-inspector-name`.
4. POST to `/api/0inspector/source` with a real source file, line, and column.
5. Confirm the API returns `200` and includes `source`, `componentName`, and `routePath`.

If the dev server reports `Cannot find module 'babel-plugin-0inspector-babel-plugin'`, change the Babel plugin entry to `module:0inspector-babel-plugin` and restart `next dev`.

## 8. Recommended upstream product updates

These changes would make future installs much easier:

1. Ship a truly self-contained top-level `0inspector` package.
   Today the local wrapper install is awkward because the root package still depends on sibling packages. For local unpublished installs, that breaks the one-package story.

2. Add a `bunx 0inspector init` or `bunx 0inspector doctor` command.
   It should detect App Router vs Pages Router, `src/` usage, existing Babel config, and patch the right files automatically.

3. Move from Babel stamping to a native SWC or Turbopack transform.
   This would remove the biggest install caveat in modern Next.js projects.

4. Harden Babel config detection.
   Warn clearly about unsupported config filenames and prefer a known-good file such as `.babelrc` or `babel.config.js`.

5. Keep `src/app` and `src/pages` covered in tests.
   Many modern Next apps use the `src/` convention and should not lose route inference.

6. Export a small manual server helper.
   A documented low-level `createSourceHandler()` entry point would make unpublished local installs much easier than copying internal files.
