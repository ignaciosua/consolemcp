/**
 * Chrome DevTools Protocol event definitions
 */

export interface ConsoleMessage {
  id: string;
  timestamp: number;
  level: 'log' | 'info' | 'warn' | 'error' | 'debug' | 'verbose';
  text: string;
  url?: string;
  line?: number;
  column?: number;
  source?: string;
  args?: any[];
}

export interface NetworkRequest {
  id: string;
  timestamp: number;
  url: string;
  method: string;
  status?: number;
  statusText?: string;
  requestHeaders?: Record<string, string>;
  responseHeaders?: Record<string, string>;
  duration?: number;
  size?: number;
  type?: string;
}

export interface JavaScriptError {
  id: string;
  timestamp: number;
  message: string;
  source: string;
  line: number;
  column: number;
  stackTrace?: string;
  url: string;
}

export interface PageEvent {
  id: string;
  timestamp: number;
  type: 'navigationStarted' | 'navigationCompleted' | 'loadEventFired' | 'domContentEventFired';
  url?: string;
  title?: string;
}

export interface BrowserEvent {
  console?: ConsoleMessage;
  network?: NetworkRequest;
  error?: JavaScriptError;
  page?: PageEvent;
}

export interface EventFilter {
  types?: ('console' | 'network' | 'error' | 'page')[];
  levels?: ('log' | 'info' | 'warn' | 'error' | 'debug' | 'verbose')[];
  timeRange?: {
    start?: number;
    end?: number;
  };
  url?: string;
  limit?: number;
}

export interface EventStats {
  total: number;
  byType: Record<string, number>;
  byLevel?: Record<string, number>;
  timeRange: {
    start: number;
    end: number;
  };
}