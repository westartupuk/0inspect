import path from 'node:path';
import {
  INSPECTOR_BABEL_PLUGIN,
  detectBabelConfig,
  createDefaultBabelrc,
  updateLegacyBabelrcPluginSpecifier,
} from './babelrc-manager.js';

// We intentionally don't import from `next` to keep this dep optional.
export type NextConfig = Record<string, unknown> & {
  webpack?: (config: unknown, options: unknown) => unknown;
  experimental?: Record<string, unknown>;
};

export interface DevInspectorOptions {
  /** Defaults to `process.env.NODE_ENV !== 'production'`. */
  enabled?: boolean;
  /** Reserved for future use: patterns of files to exclude from instrumentation. */
  exclude?: (string | RegExp)[];
  /** API route the runtime should talk to. Default: `/api/0inspector/source`. */
  apiPath?: string;
}

let babelSetupRan = false;

export function withDevInspector(
  nextConfig: NextConfig = {},
  options: DevInspectorOptions = {},
): NextConfig {
  const enabled = options.enabled ?? process.env.NODE_ENV !== 'production';

  if (!enabled) {
    return nextConfig;
  }

  if (!babelSetupRan) {
    babelSetupRan = true;
    try {
      runBabelSetup();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.warn(`[0inspector] Could not configure Babel automatically: ${message}`);
    }
  }

  const originalWebpack = nextConfig.webpack;

  const wrapped: NextConfig = {
    ...nextConfig,
    webpack(config: unknown, webpackOptions: unknown) {
      if (typeof originalWebpack === 'function') {
        return originalWebpack(config, webpackOptions);
      }
      return config;
    },
  };

  return wrapped;
}

function runBabelSetup(): void {
  const cwd = process.cwd();
  const detection = detectBabelConfig(cwd);

  if (detection.path) {
    if (detection.usesLegacyPluginName) {
      if (updateLegacyBabelrcPluginSpecifier(detection.path)) {
        console.log(
          `[0inspector] Updated ${detection.filename} to use ${INSPECTOR_BABEL_PLUGIN}. Restart the dev server for Babel to pick it up.`,
        );
      } else {
        console.warn(
          [
            `[0inspector] Found ${detection.filename} with the legacy Babel plugin specifier.`,
            `Next.js may resolve "0inspector-babel-plugin" as "babel-plugin-0inspector-babel-plugin".`,
            `Change it to: ["${INSPECTOR_BABEL_PLUGIN}", { "projectRoot": "." }]`,
          ].join('\n'),
        );
      }
    } else if (!detection.includesPlugin) {
      console.warn(
        [
          `[0inspector] Found ${detection.filename} but it does not reference 0inspector-babel-plugin.`,
          `Add the plugin to the "plugins" array, e.g.:`,
          `  ["${INSPECTOR_BABEL_PLUGIN}", { "projectRoot": "." }]`,
        ].join('\n'),
      );
    }
    maybeWarnSwc();
    return;
  }

  const created = createDefaultBabelrc(cwd);
  const rel = path.relative(cwd, created) || created;
  console.log(
    `[0inspector] Created ${rel} with ${INSPECTOR_BABEL_PLUGIN}. Restart the dev server for Babel to pick it up.`,
  );
  maybeWarnSwc();
}

function maybeWarnSwc(): void {
  console.warn(
    [
      '[0inspector] Adding a .babelrc disables SWC in Next.js.',
      'If you rely on next/font or other SWC-only features you may need to revert.',
      'An SWC plugin is planned for v1.1.',
    ].join(' '),
  );
}
