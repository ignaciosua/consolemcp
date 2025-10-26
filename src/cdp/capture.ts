import { ChromeDevToolsClient } from './client.js';
import { 
  ConsoleMessage, 
  NetworkRequest, 
  JavaScriptError, 
  PageEvent, 
  BrowserEvent 
} from '../types/events.js';
import { EventEmitter } from 'node:events';
import { randomUUID } from 'node:crypto';

/**
 * Event capture service that listens to Chrome DevTools Protocol events
 * and converts them to structured browser events
 */
export class EventCapture extends EventEmitter {
  private cdpClient: ChromeDevToolsClient;
  private isCapturing = false;
  private networkRequests = new Map<string, Partial<NetworkRequest>>();

  constructor(debugPort: number = 9222) {
    super();
    this.cdpClient = new ChromeDevToolsClient(debugPort);
    this.setupEventHandlers();
  }

  /**
   * Start capturing events from Chrome
   */
  async startCapture(): Promise<void> {
    if (this.isCapturing) {
      return;
    }

    try {
      await this.cdpClient.connect();
      
      // Enable all domains we want to capture
      await Promise.all([
        this.cdpClient.enableConsole(),
        this.cdpClient.enableRuntime(),
        this.cdpClient.enableNetwork(),
        this.cdpClient.enablePage()
      ]);

      this.isCapturing = true;
      this.emit('captureStarted');
    } catch (error) {
      throw new Error(`Failed to start capture: ${error}`);
    }
  }

  /**
   * Stop capturing events
   */
  stopCapture(): void {
    if (!this.isCapturing) {
      return;
    }

    this.cdpClient.disconnect();
    this.isCapturing = false;
    this.networkRequests.clear();
    this.emit('captureStopped');
  }

  /**
   * Check if currently capturing
   */
  isCaptureActive(): boolean {
    return this.isCapturing && this.cdpClient.isConnected();
  }

  /**
   * Setup event handlers for Chrome DevTools Protocol events
   */
  private setupEventHandlers(): void {
    this.cdpClient.on('event', (method: string, params: any) => {
      const timestamp = Date.now();

      switch (method) {
        case 'Runtime.consoleAPICalled':
          this.handleConsoleAPICalled(params, timestamp);
          break;
        
        case 'Runtime.exceptionThrown':
          this.handleRuntimeException(params, timestamp);
          break;
        
        case 'Network.requestWillBeSent':
          this.handleNetworkRequestStart(params, timestamp);
          break;
        
        case 'Network.responseReceived':
          this.handleNetworkResponse(params, timestamp);
          break;
        
        case 'Network.loadingFinished':
          this.handleNetworkLoadingFinished(params, timestamp);
          break;
        
        case 'Network.loadingFailed':
          this.handleNetworkLoadingFailed(params, timestamp);
          break;
        
        case 'Page.frameNavigated':
          this.handlePageNavigation(params, timestamp);
          break;
        
        case 'Page.loadEventFired':
          this.handlePageLoadEvent(params, timestamp);
          break;
        
        case 'Page.domContentEventFired':
          this.handlePageDOMContentEvent(params, timestamp);
          break;
      }
    });

    this.cdpClient.on('disconnected', () => {
      this.isCapturing = false;
      this.emit('captureStopped');
    });
  }

  /**
   * Handle Runtime.consoleAPICalled events (console.log, etc.)
   */
  private handleConsoleAPICalled(params: any, timestamp: number): void {
    const args = params.args?.map((arg: any) => {
      if (arg.type === 'string') return arg.value;
      if (arg.type === 'number') return arg.value;
      if (arg.type === 'boolean') return arg.value;
      if (arg.description) return arg.description;
      return '[Object]';
    });

    const text = args?.join(' ') || '';

    const consoleMessage: ConsoleMessage = {
      id: randomUUID(),
      timestamp,
      level: params.type === 'warning' ? 'warn' : params.type,
      text,
      args,
      source: 'console-api',
      // Include stack trace information if available
      url: params.stackTrace?.callFrames?.[0]?.url,
      line: params.stackTrace?.callFrames?.[0]?.lineNumber,
      column: params.stackTrace?.callFrames?.[0]?.columnNumber
    };

    const event: BrowserEvent = { console: consoleMessage };
    this.emit('browserEvent', event);
  }

  /**
   * Handle Runtime.exceptionThrown events
   */
  private handleRuntimeException(params: any, timestamp: number): void {
    const exception = params.exceptionDetails;
    
    const error: JavaScriptError = {
      id: randomUUID(),
      timestamp,
      message: exception.text || exception.exception?.description || 'Unknown error',
      source: 'runtime-exception',
      line: exception.lineNumber || 0,
      column: exception.columnNumber || 0,
      url: exception.url || 'unknown',
      stackTrace: exception.stackTrace ? this.formatStackTrace(exception.stackTrace) : undefined
    };

    const event: BrowserEvent = { error };
    this.emit('browserEvent', event);
  }

  /**
   * Handle Network.requestWillBeSent events
   */
  private handleNetworkRequestStart(params: any, timestamp: number): void {
    const request = params.request;
    
    const networkRequest: Partial<NetworkRequest> = {
      id: params.requestId,
      timestamp,
      url: request.url,
      method: request.method,
      requestHeaders: request.headers,
      type: params.type
    };

    this.networkRequests.set(params.requestId, networkRequest);
  }

  /**
   * Handle Network.responseReceived events
   */
  private handleNetworkResponse(params: any, timestamp: number): void {
    const existingRequest = this.networkRequests.get(params.requestId);
    if (!existingRequest) return;

    const response = params.response;
    
    existingRequest.status = response.status;
    existingRequest.statusText = response.statusText;
    existingRequest.responseHeaders = response.headers;
  }

  /**
   * Handle Network.loadingFinished events
   */
  private handleNetworkLoadingFinished(params: any, timestamp: number): void {
    const existingRequest = this.networkRequests.get(params.requestId);
    if (!existingRequest) return;

    // Calculate duration
    if (existingRequest.timestamp) {
      existingRequest.duration = timestamp - existingRequest.timestamp;
    }

    // Create complete network request event
    const networkRequest: NetworkRequest = {
      id: existingRequest.id!,
      timestamp: existingRequest.timestamp!,
      url: existingRequest.url!,
      method: existingRequest.method!,
      status: existingRequest.status,
      statusText: existingRequest.statusText,
      requestHeaders: existingRequest.requestHeaders,
      responseHeaders: existingRequest.responseHeaders,
      duration: existingRequest.duration,
      size: params.encodedDataLength,
      type: existingRequest.type
    };

    const event: BrowserEvent = { network: networkRequest };
    this.emit('browserEvent', event);

    // Clean up
    this.networkRequests.delete(params.requestId);
  }

  /**
   * Handle Network.loadingFailed events
   */
  private handleNetworkLoadingFailed(params: any, timestamp: number): void {
    const existingRequest = this.networkRequests.get(params.requestId);
    if (!existingRequest) return;

    // Calculate duration
    if (existingRequest.timestamp) {
      existingRequest.duration = timestamp - existingRequest.timestamp;
    }

    // Create failed network request event
    const networkRequest: NetworkRequest = {
      id: existingRequest.id!,
      timestamp: existingRequest.timestamp!,
      url: existingRequest.url!,
      method: existingRequest.method!,
      status: 0, // Failed requests don't have status
      statusText: params.errorText || 'Failed',
      requestHeaders: existingRequest.requestHeaders,
      duration: existingRequest.duration,
      type: existingRequest.type
    };

    const event: BrowserEvent = { network: networkRequest };
    this.emit('browserEvent', event);

    // Clean up
    this.networkRequests.delete(params.requestId);
  }

  /**
   * Handle Page.frameNavigated events
   */
  private handlePageNavigation(params: any, timestamp: number): void {
    const frame = params.frame;
    
    const pageEvent: PageEvent = {
      id: randomUUID(),
      timestamp,
      type: 'navigationCompleted',
      url: frame.url,
      title: frame.name
    };

    const event: BrowserEvent = { page: pageEvent };
    this.emit('browserEvent', event);
  }

  /**
   * Handle Page.loadEventFired events
   */
  private handlePageLoadEvent(params: any, timestamp: number): void {
    const pageEvent: PageEvent = {
      id: randomUUID(),
      timestamp,
      type: 'loadEventFired'
    };

    const event: BrowserEvent = { page: pageEvent };
    this.emit('browserEvent', event);
  }

  /**
   * Handle Page.domContentEventFired events
   */
  private handlePageDOMContentEvent(params: any, timestamp: number): void {
    const pageEvent: PageEvent = {
      id: randomUUID(),
      timestamp,
      type: 'domContentEventFired'
    };

    const event: BrowserEvent = { page: pageEvent };
    this.emit('browserEvent', event);
  }

  /**
   * Format stack trace for better readability
   */
  private formatStackTrace(stackTrace: any): string {
    if (!stackTrace.callFrames) return '';
    
    return stackTrace.callFrames
      .map((frame: any) => `    at ${frame.functionName || 'anonymous'} (${frame.url}:${frame.lineNumber}:${frame.columnNumber})`)
      .join('\n');
  }
}