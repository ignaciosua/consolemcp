import { 
  BrowserEvent, 
  ConsoleMessage, 
  NetworkRequest, 
  JavaScriptError, 
  PageEvent,
  EventFilter,
  EventStats
} from '../types/events.js';

/**
 * In-memory event storage with filtering and search capabilities
 */
export class EventStorage {
  private events: BrowserEvent[] = [];
  private maxEvents: number;

  constructor(maxEvents: number = 10000) {
    this.maxEvents = maxEvents;
  }

  /**
   * Store a browser event
   */
  storeEvent(event: BrowserEvent): void {
    this.events.unshift(event); // Add to beginning for newest first

    // Maintain max size by removing oldest events
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(0, this.maxEvents);
    }
  }

  /**
   * Get events with optional filtering
   */
  getEvents(filter?: EventFilter): BrowserEvent[] {
    let filteredEvents = [...this.events];

    if (!filter) {
      return filteredEvents;
    }

    // Filter by event types
    if (filter.types && filter.types.length > 0) {
      filteredEvents = filteredEvents.filter(event => {
        return filter.types!.some(type => {
          switch (type) {
            case 'console': return !!event.console;
            case 'network': return !!event.network;
            case 'error': return !!event.error;
            case 'page': return !!event.page;
            default: return false;
          }
        });
      });
    }

    // Filter by console levels
    if (filter.levels && filter.levels.length > 0 && filteredEvents.some(e => e.console)) {
      filteredEvents = filteredEvents.filter(event => {
        if (!event.console) return false;
        return filter.levels!.includes(event.console.level);
      });
    }

    // Filter by URL pattern
    if (filter.url) {
      const urlPattern = filter.url.toLowerCase();
      filteredEvents = filteredEvents.filter(event => {
        if (event.console && event.console.text.toLowerCase().includes(urlPattern)) return true;
        if (event.network && event.network.url.toLowerCase().includes(urlPattern)) return true;
        if (event.page && event.page.url?.toLowerCase().includes(urlPattern)) return true;
        if (event.error && event.error.message.toLowerCase().includes(urlPattern)) return true;
        return false;
      });
    }

    // Filter by time range
    if (filter.timeRange) {
      filteredEvents = filteredEvents.filter(event => {
        const timestamp = this.getEventTimestamp(event);
        if (!timestamp) return false;
        
        if (filter.timeRange!.start && timestamp < filter.timeRange!.start) return false;
        if (filter.timeRange!.end && timestamp > filter.timeRange!.end) return false;
        return true;
      });
    }

    // Apply limit
    if (filter.limit && filter.limit > 0) {
      filteredEvents = filteredEvents.slice(0, filter.limit);
    }

    return filteredEvents;
  }

  /**
   * Get console events only
   */
  getConsoleEvents(filter?: Partial<EventFilter>): ConsoleMessage[] {
    const consoleFilter: EventFilter = {
      ...filter,
      types: ['console']
    };
    
    return this.getEvents(consoleFilter)
      .map(event => event.console!)
      .filter(Boolean);
  }

  /**
   * Get network events only
   */
  getNetworkEvents(filter?: Partial<EventFilter>): NetworkRequest[] {
    const networkFilter: EventFilter = {
      ...filter,
      types: ['network']
    };
    
    return this.getEvents(networkFilter)
      .map(event => event.network!)
      .filter(Boolean);
  }

  /**
   * Get error events only
   */
  getErrorEvents(filter?: Partial<EventFilter>): JavaScriptError[] {
    const errorFilter: EventFilter = {
      ...filter,
      types: ['error']
    };
    
    return this.getEvents(errorFilter)
      .map(event => event.error!)
      .filter(Boolean);
  }

  /**
   * Get page events only
   */
  getPageEvents(filter?: Partial<EventFilter>): PageEvent[] {
    const pageFilter: EventFilter = {
      ...filter,
      types: ['page']
    };
    
    return this.getEvents(pageFilter)
      .map(event => event.page!)
      .filter(Boolean);
  }

  /**
   * Search events by text content
   */
  searchEvents(query: string, filter?: EventFilter): BrowserEvent[] {
    const events = this.getEvents(filter);
    const searchTerm = query.toLowerCase();

    return events.filter(event => {
      // Search in console messages
      if (event.console) {
        if (event.console.text.toLowerCase().includes(searchTerm)) return true;
        if (event.console.args?.some(arg => 
          typeof arg === 'string' && arg.toLowerCase().includes(searchTerm)
        )) return true;
      }

      // Search in network requests
      if (event.network) {
        if (event.network.url.toLowerCase().includes(searchTerm)) return true;
        if (event.network.method.toLowerCase().includes(searchTerm)) return true;
      }

      // Search in errors
      if (event.error) {
        if (event.error.message.toLowerCase().includes(searchTerm)) return true;
        if (event.error.stackTrace?.toLowerCase().includes(searchTerm)) return true;
      }

      // Search in page events
      if (event.page) {
        if (event.page.url?.toLowerCase().includes(searchTerm)) return true;
        if (event.page.title?.toLowerCase().includes(searchTerm)) return true;
      }

      return false;
    });
  }

  /**
   * Get statistics about stored events
   */
  getStats(filter?: EventFilter): EventStats {
    const events = this.getEvents(filter);
    
    const stats: EventStats = {
      total: events.length,
      byType: {
        console: 0,
        network: 0,
        error: 0,
        page: 0
      },
      byLevel: {
        log: 0,
        info: 0,
        warn: 0,
        error: 0,
        debug: 0,
        verbose: 0
      },
      timeRange: {
        start: 0,
        end: 0
      }
    };

    const timestamps: number[] = [];

    events.forEach(event => {
      // Count by type
      if (event.console) {
        stats.byType.console++;
        if (stats.byLevel) {
          stats.byLevel[event.console.level]++;
        }
        timestamps.push(event.console.timestamp);
      }
      if (event.network) {
        stats.byType.network++;
        timestamps.push(event.network.timestamp);
      }
      if (event.error) {
        stats.byType.error++;
        timestamps.push(event.error.timestamp);
      }
      if (event.page) {
        stats.byType.page++;
        timestamps.push(event.page.timestamp);
      }
    });

    // Calculate time range
    if (timestamps.length > 0) {
      stats.timeRange.start = Math.min(...timestamps);
      stats.timeRange.end = Math.max(...timestamps);
    }

    return stats;
  }

  /**
   * Clear all stored events
   */
  clear(): void {
    this.events = [];
  }

  /**
   * Get total number of stored events
   */
  getCount(): number {
    return this.events.length;
  }

  /**
   * Get the maximum number of events that can be stored
   */
  getMaxEvents(): number {
    return this.maxEvents;
  }

  /**
   * Set the maximum number of events that can be stored
   */
  setMaxEvents(maxEvents: number): void {
    this.maxEvents = maxEvents;
    
    // Trim existing events if necessary
    if (this.events.length > maxEvents) {
      this.events = this.events.slice(0, maxEvents);
    }
  }

  /**
   * Clear all stored events
   */
  clearEvents(): void {
    this.events = [];
  }

  /**
   * Clear events by type
   */
  clearEventsByType(types: string[]): number {
    const initialCount = this.events.length;
    
    this.events = this.events.filter(event => {
      return !types.some(type => {
        switch (type) {
          case 'console': return !!event.console;
          case 'network': return !!event.network;
          case 'error': return !!event.error;
          case 'page': return !!event.page;
          default: return false;
        }
      });
    });
    
    return initialCount - this.events.length;
  }

  /**
   * Get timestamp from an event
   */
  private getEventTimestamp(event: BrowserEvent): number | null {
    if (event.console) return event.console.timestamp;
    if (event.network) return event.network.timestamp;
    if (event.error) return event.error.timestamp;
    if (event.page) return event.page.timestamp;
    return null;
  }
}