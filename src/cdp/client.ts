import { EventEmitter } from 'node:events';
import WebSocket from 'ws';

/**
 * Chrome DevTools Protocol client for connecting to Chrome in debug mode
 */
export class ChromeDevToolsClient extends EventEmitter {
  private ws: WebSocket | null = null;
  private connected = false;
  private messageId = 1;
  private callbacks = new Map<number, { resolve: Function; reject: Function }>();

  constructor(private debugPort: number = 9222) {
    super();
  }

  /**
   * Connect to Chrome DevTools Protocol
   */
  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }

    try {
      // Get list of available tabs/targets
      const response = await fetch(`http://localhost:${this.debugPort}/json`);
      if (!response.ok) {
        throw new Error(`Failed to connect to Chrome debug port ${this.debugPort}`);
      }

      const targets = await response.json();
      const target = targets.find((t: any) => t.type === 'page') || targets[0];
      
      if (!target || !target.webSocketDebuggerUrl) {
        throw new Error('No debuggable target found');
      }

      // Connect to WebSocket
      this.ws = new WebSocket(target.webSocketDebuggerUrl);

      return new Promise((resolve, reject) => {
        if (!this.ws) {
          reject(new Error('WebSocket not initialized'));
          return;
        }

        this.ws.on('open', () => {
          this.connected = true;
          this.emit('connected');
          resolve();
        });

        this.ws.on('message', (data) => {
          try {
            const message = JSON.parse(data.toString());
            this.handleMessage(message);
          } catch (error) {
            console.error('Error parsing CDP message:', error);
          }
        });

        this.ws.on('close', () => {
          this.connected = false;
          this.emit('disconnected');
        });

        this.ws.on('error', (error) => {
          console.error('WebSocket error:', error);
          reject(error);
        });
      });
    } catch (error) {
      throw new Error(`Failed to connect to Chrome: ${error}`);
    }
  }

  /**
   * Disconnect from Chrome DevTools Protocol
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
    this.callbacks.clear();
  }

  /**
   * Send a command to Chrome DevTools Protocol
   */
  async sendCommand(method: string, params?: any): Promise<any> {
    if (!this.connected || !this.ws) {
      throw new Error('Not connected to Chrome');
    }

    const id = this.messageId++;
    const message = {
      id,
      method,
      params: params || {}
    };

    return new Promise((resolve, reject) => {
      this.callbacks.set(id, { resolve, reject });
      
      setTimeout(() => {
        if (this.callbacks.has(id)) {
          this.callbacks.delete(id);
          reject(new Error(`Command timeout: ${method}`));
        }
      }, 10000); // 10 second timeout

      this.ws!.send(JSON.stringify(message));
    });
  }

  /**
   * Handle incoming messages from Chrome DevTools Protocol
   */
  private handleMessage(message: any): void {
    if (message.id && this.callbacks.has(message.id)) {
      // Response to a command
      const callback = this.callbacks.get(message.id)!;
      this.callbacks.delete(message.id);

      if (message.error) {
        callback.reject(new Error(message.error.message));
      } else {
        callback.resolve(message.result);
      }
    } else if (message.method) {
      // Event from Chrome
      this.emit('event', message.method, message.params);
    }
  }

  /**
   * Enable console domain to receive console events
   */
  async enableConsole(): Promise<void> {
    await this.sendCommand('Console.enable');
  }

  /**
   * Enable runtime domain to receive JavaScript errors
   */
  async enableRuntime(): Promise<void> {
    await this.sendCommand('Runtime.enable');
  }

  /**
   * Enable network domain to receive network events
   */
  async enableNetwork(): Promise<void> {
    await this.sendCommand('Network.enable');
  }

  /**
   * Enable page domain to receive page events
   */
  async enablePage(): Promise<void> {
    await this.sendCommand('Page.enable');
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.connected;
  }
}