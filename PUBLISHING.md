# Publishing 0inspect

## GitHub vs npm

You do not need GitHub before publishing to npm. npm only needs a valid `package.json`, package contents, and an authenticated npm account with permission to publish that package name.

GitHub is still worth setting up first because the package metadata in this repo points users to source, issues, and package documentation.

## Current Name Constraint

As of 2026-04-24, the npm package name `0inspect` is already published by another maintainer:

- Package: `0inspect`
- Latest version found: `0.0.2`
- Repository listed on npm: `https://github.com/simple-works/0inspect`

That means this project cannot publish the unscoped `0inspect` package unless the existing npm maintainer transfers ownership or adds the publishing npm account as a maintainer.

The practical options are:

1. Request ownership or maintainer access for `0inspect` on npm.
2. Rename the public package to a scope you control, for example `@westartupuk/0inspect`.
3. Use local tarballs for private testing until the npm naming decision is resolved.

## Package Layout

This workspace has three publishable packages:

- `packages/babel-plugin`: `@0inspect/babel-plugin`
- `packages/runtime`: `@0inspect/runtime`
- `packages/server`: `0inspect`

Publish them in that order because the public `0inspect` package depends on the two lower-level packages.

## Dry Run

```bash
bun run publish:dry-run
```

This builds all workspace packages and runs `bun pm pack --dry-run` in each publishable package directory. It validates the package payload without requiring npm authentication.

## Publish

Publishing requires npm authentication and package ownership:

```bash
CONFIRM_PUBLISH=1 bun run publish:packages
```

If npm rejects `0inspect` because of name ownership, either complete the package transfer or rename the package before publishing.
