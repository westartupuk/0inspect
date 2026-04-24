export interface PluginOptions {
  /** Absolute path used as the base for computing `data-inspector-file` values. */
  projectRoot: string;
  /** Patterns matched against the current file path; matching files are skipped. */
  exclude?: (string | RegExp)[];
  /** When `false`, the plugin registers no visitors and performs no work. Defaults to `true`. */
  enabled?: boolean;
}
