# Publishing 0inspector

## GitHub vs npm

You do not need GitHub before publishing to npm. npm only needs a valid `package.json`, package contents, and an authenticated npm account with permission to publish that package name.

GitHub is still worth setting up first because the package metadata in this repo points users to source, issues, and package documentation.

## Package Names

As of 2026-04-24, these npm package names were checked and were not published:

- `0inspector`
- `0inspector-runtime`
- `0inspector-babel-plugin`

## Package Layout

This workspace has three publishable packages:

- `packages/babel-plugin`: `0inspector-babel-plugin`
- `packages/runtime`: `0inspector-runtime`
- `packages/server`: `0inspector`

Publish them in that order because the public `0inspector` package depends on the two lower-level packages.

## Dry Run

```bash
bun run publish:dry-run
```

This builds all workspace packages and runs `bun pm pack --dry-run` in each publishable package directory. It validates the package payload without requiring npm authentication.

## Publish

Publishing requires npm authentication:

```bash
CONFIRM_PUBLISH=1 bun run publish:packages
```

If npm rejects a package because the name was claimed after the availability check, pick a new name or scope before publishing.
