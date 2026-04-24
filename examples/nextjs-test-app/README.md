# 0inspector · Next.js test app

A minimal Next.js 15 App Router app used to exercise `0inspector` end-to-end.

## Run

```bash
# from the workspace root
bun install

cd examples/nextjs-test-app
bun dev
```

Open http://localhost:3000 and hover/click elements to capture them.

## What's wired up

- `next.config.ts` — wraps the config with `withDevInspector`, which creates or flags a `.babelrc` on first dev start.
- `app/layout.tsx` — mounts `<DevInspector />` inside `<body>`.
- `app/api/0inspector/source/route.ts` — re-exports the dev API `POST` handler.
- `app/page.tsx` and `app/dashboard/page.tsx` — a handful of nested cards, buttons, and links to test against.

When Next.js complains that a `.babelrc` was added, that's expected — see the caveat in the main README.
