# 0inspector-babel-plugin

Low-level Babel plugin for [0inspector](https://github.com/westartupuk/0inspector). Stamps every JSX opening element with `data-inspector-*` attributes so the 0inspector runtime can map DOM nodes back to their source locations.

Most users should not reach for this package directly — the [`0inspector`](../server) wrapper auto-configures it inside Next.js. Use it manually when you need custom Babel integration.

## What it does

For each JSX element in your source, the plugin appends:

- `data-inspector-file` — path relative to `projectRoot`, always forward-slashed
- `data-inspector-line` — 1-indexed line of the opening tag
- `data-inspector-column` — 1-indexed column of the opening tag
- `data-inspector-name` — element name (`"div"`, `"SubscriptionCard"`, `"Foo.Bar"`)

Fragments (`<>…</>`, `<Fragment>`, `<React.Fragment>`), already-stamped elements, and files inside `node_modules` are skipped.

## Manual usage

```json
// .babelrc
{
  "presets": ["next/babel"],
  "plugins": [
    ["module:0inspector-babel-plugin", { "projectRoot": "." }]
  ]
}
```

The `module:` prefix is required in Next.js Babel configs so Babel resolves this exact package instead of expanding the name to `babel-plugin-0inspector-babel-plugin`.

## Options

| Option        | Type                    | Default | Description                                                                 |
| ------------- | ----------------------- | ------- | --------------------------------------------------------------------------- |
| `projectRoot` | `string`                | —       | Required. Absolute path used as the base for `data-inspector-file`.          |
| `exclude`     | `(string \| RegExp)[]` | `[]`    | Skip any file whose path includes a listed string or matches a listed regex. |
| `enabled`     | `boolean`               | `true`  | When `false`, the plugin is a complete no-op.                                |

## Development only

This plugin is intended for development builds. Do not ship its output to production — the extra attributes increase bundle size and leak file paths.
