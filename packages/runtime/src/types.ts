export type Hotkey = "Alt" | "Control" | "Meta" | "Shift";

export type OutputFormatName = "claude" | "raw";

export interface CapturedElement {
  file: string;
  line: number;
  column: number;
  name: string;
  pagePath: string;
  domPath: string;
  source: string | null;
  componentName: string | null;
  routePath: string | null;
}

export interface DevInspectorProps {
  hotkey?: Hotkey;
  enabled?: boolean;
  apiPath?: string;
  outputFormat?: OutputFormatName | ((data: CapturedElement) => string);
}

export interface Settings {
  hotkey: Hotkey;
  outputFormat: OutputFormatName;
}

export interface SourceResponse {
  source: string;
  startLine: number;
  endLine: number;
  componentName: string | null;
  routePath: string | null;
}
