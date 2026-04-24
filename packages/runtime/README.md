# 0inspector-runtime

Low-level React runtime UI for [0inspector](https://github.com/westartupuk/0inspector). Hold a hotkey, hover any JSX element in your dev app, click to copy an AI-ready prompt (file path, source, component name, DOM path) to the clipboard.

Most users should install the `0inspector` wrapper package instead — it re-exports `DevInspector` along with the Babel plugin and Next.js config helper.

## Install

```bash
bun add 0inspector-runtime
```

Peer deps: `react >=18`, `react-dom >=18`.

## Usage (Next.js App Router)

Mount `<DevInspector />` once, typically in your root layout. It self-disables in production.

```tsx
// app/layout.tsx
import { DevInspector } from "0inspector-runtime";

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

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `hotkey` | `"Alt" \| "Control" \| "Meta" \| "Shift"` | `"Alt"` | Modifier to hold for inspect mode. |
| `enabled` | `boolean` | `process.env.NODE_ENV !== "production"` | Disable entirely when `false`. |
| `apiPath` | `string` | `"/api/0inspector/source"` | Dev API route served by the 0inspector server wrapper. |
| `outputFormat` | `"claude" \| "raw" \| (data) => string` | `"claude"` | Clipboard format. |

## How it works

JSX elements are stamped at compile time by `0inspector-babel-plugin` with `data-inspector-file`, `data-inspector-line`, `data-inspector-column`, `data-inspector-name`. When you hold the hotkey and click, the runtime POSTs to `apiPath` for the original source snippet and copies a formatted prompt to your clipboard.

## License

MIT
