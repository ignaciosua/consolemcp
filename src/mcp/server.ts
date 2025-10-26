import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { EventCapture } from '../cdp/capture.js';
import { EventStorage } from '../storage/storage.js';

/**
 * Chrome Console MCP Server
 * Provides tools to capture and query Chrome console events
 */
export class ChromeConsoleMCPServer {
  private server: Server;
  private eventCapture: EventCapture;
  private eventStorage: EventStorage;

  constructor() {
    this.eventStorage = new EventStorage();
    this.eventCapture = new EventCapture();
    
    // Connect event capture to storage
    this.eventCapture.on('browserEvent', (event) => {
      this.eventStorage.storeEvent(event);
    });
    
    this.server = new Server(
      {
        name: 'chrome-console-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupTools();
  }

  private setupTools() {
    // Define available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'start_capture',
            description: 'Iniciar la captura de eventos de Chrome DevTools',
            inputSchema: {
              type: 'object',
              properties: {
                port: {
                  type: 'number',
                  description: 'Puerto de debug de Chrome (por defecto 9222)',
                  default: 9222
                }
              }
            }
          },
          {
            name: 'stop_capture',
            description: 'Detener la captura de eventos',
            inputSchema: {
              type: 'object',
              properties: {}
            }
          },
          {
            name: 'get_console_events',
            description: 'Obtener eventos de consola filtrados',
            inputSchema: {
              type: 'object',
              properties: {
                level: {
                  type: 'string',
                  enum: ['log', 'warn', 'error', 'info', 'debug'],
                  description: 'Nivel de consola a filtrar'
                },
                limit: {
                  type: 'number',
                  description: 'Número máximo de eventos a retornar',
                  default: 100
                },
                search: {
                  type: 'string',
                  description: 'Texto a buscar en los mensajes'
                }
              }
            }
          },
          {
            name: 'get_error_events',
            description: 'Obtener errores JavaScript',
            inputSchema: {
              type: 'object',
              properties: {
                limit: {
                  type: 'number',
                  description: 'Número máximo de errores a retornar',
                  default: 100
                }
              }
            }
          },
          {
            name: 'get_network_events',
            description: 'Obtener eventos de red',
            inputSchema: {
              type: 'object',
              properties: {
                method: {
                  type: 'string',
                  description: 'Método HTTP a filtrar'
                },
                status: {
                  type: 'number',
                  description: 'Código de estado HTTP a filtrar'
                },
                url: {
                  type: 'string',
                  description: 'URL a filtrar'
                },
                limit: {
                  type: 'number',
                  description: 'Número máximo de eventos a retornar',
                  default: 100
                }
              }
            }
          },
          {
            name: 'get_page_events',
            description: 'Obtener eventos de página',
            inputSchema: {
              type: 'object',
              properties: {
                limit: {
                  type: 'number',
                  description: 'Número máximo de eventos a retornar',
                  default: 100
                },
                search: {
                  type: 'string',
                  description: 'Texto a buscar en las URLs'
                }
              }
            }
          },
          {
            name: 'get_all_events',
            description: 'Obtener todos los eventos',
            inputSchema: {
              type: 'object',
              properties: {
                type: {
                  type: 'string',
                  enum: ['console', 'network', 'error', 'page'],
                  description: 'Tipo de evento a filtrar'
                },
                limit: {
                  type: 'number',
                  description: 'Número máximo de eventos a retornar',
                  default: 100
                }
              }
            }
          },
          {
            name: 'search_events',
            description: 'Buscar eventos por texto',
            inputSchema: {
              type: 'object',
              properties: {
                query: {
                  type: 'string',
                  description: 'Texto a buscar'
                },
                types: {
                  type: 'array',
                  items: {
                    type: 'string',
                    enum: ['console', 'network', 'error', 'page']
                  },
                  description: 'Tipos de eventos a incluir en la búsqueda'
                },
                limit: {
                  type: 'number',
                  description: 'Número máximo de eventos a retornar',
                  default: 100
                }
              },
              required: ['query']
            }
          },
          {
            name: 'get_event_stats',
            description: 'Obtener estadísticas de eventos',
            inputSchema: {
              type: 'object',
              properties: {
                timeRange: {
                  type: 'string',
                  enum: ['1h', '24h', '7d', 'all'],
                  description: 'Rango de tiempo para las estadísticas',
                  default: '24h'
                }
              }
            }
          },
          {
            name: 'clear_events',
            description: 'Limpiar eventos almacenados para empezar una captura limpia',
            inputSchema: {
              type: 'object',
              properties: {
                types: {
                  type: 'array',
                  items: {
                    type: 'string',
                    enum: ['console', 'network', 'error', 'page']
                  },
                  description: 'Tipos de eventos a limpiar. Si no se especifica, se limpian todos los eventos'
                }
              }
            }
          }
        ]
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      switch (name) {
        case 'start_capture':
          return this.handleStartCapture(args as { port?: number });
        
        case 'stop_capture':
          return this.handleStopCapture();
        
        case 'get_console_events':
          return this.handleGetConsoleEvents(args as { level?: string; limit?: number; search?: string });
        
        case 'get_error_events':
          return this.handleGetErrorEvents(args as { limit?: number });
        
        case 'get_network_events':
          return this.handleGetNetworkEvents(args as { method?: string; status?: number; url?: string; limit?: number });
        
        case 'get_page_events':
          return this.handleGetPageEvents(args as { limit?: number; search?: string });
        
        case 'get_all_events':
          return this.handleGetAllEvents(args as { type?: string; limit?: number });
        
        case 'search_events':
          return this.handleSearchEvents(args as { query: string; types?: string[]; limit?: number });
        
        case 'get_event_stats':
          return this.handleGetEventStats(args as { timeRange?: string });
        
        case 'clear_events':
          return this.handleClearEvents(args as { types?: string[] });
        
        default:
          throw new Error(`Herramienta desconocida: ${name}`);
      }
    });
  }

  private async handleStartCapture(args: { port?: number }) {
    try {
      const port = args?.port || 9222;
      // Para simplicidad, usamos el puerto por defecto por ahora
      // TODO: Permitir configurar puerto dinámicamente
      await this.eventCapture.startCapture();
      return {
        content: [
          {
            type: 'text',
            text: `Captura iniciada en el puerto ${port}. Chrome debe estar ejecutándose con --remote-debugging-port=${port}`
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error al iniciar captura: ${error instanceof Error ? error.message : String(error)}`
          }
        ]
      };
    }
  }

  private async handleStopCapture() {
    try {
      await this.eventCapture.stopCapture();
      return {
        content: [
          {
            type: 'text',
            text: 'Captura detenida exitosamente'
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error al detener captura: ${error instanceof Error ? error.message : String(error)}`
          }
        ]
      };
    }
  }

  private async handleGetConsoleEvents(args: { level?: string; limit?: number; search?: string }) {
    const events = this.eventStorage.getConsoleEvents({
      levels: args?.level ? [args.level as any] : undefined,
      limit: args?.limit || 100,
      url: args?.search // usando url como campo de búsqueda general
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(events, null, 2)
        }
      ]
    };
  }

  private async handleGetErrorEvents(args: { limit?: number }) {
    const events = this.eventStorage.getErrorEvents({
      limit: args?.limit || 100
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(events, null, 2)
        }
      ]
    };
  }

  private async handleGetNetworkEvents(args: { method?: string; status?: number; url?: string; limit?: number }) {
    const events = this.eventStorage.getNetworkEvents({
      url: args?.url,
      limit: args?.limit || 100
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(events, null, 2)
        }
      ]
    };
  }

  private async handleGetPageEvents(args: { limit?: number; search?: string }) {
    const events = this.eventStorage.getPageEvents({
      limit: args?.limit || 100,
      url: args?.search // usando url como campo de búsqueda general
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(events, null, 2)
        }
      ]
    };
  }

  private async handleGetAllEvents(args: { type?: string; limit?: number }) {
    const events = this.eventStorage.getEvents({
      types: args?.type ? [args.type as 'console' | 'network' | 'error' | 'page'] : undefined,
      limit: args?.limit || 100
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(events, null, 2)
        }
      ]
    };
  }

  private async handleSearchEvents(args: { query: string; types?: string[]; limit?: number }) {
    const events = this.eventStorage.searchEvents(args.query, {
      types: args?.types as Array<'console' | 'network' | 'error' | 'page'>,
      limit: args?.limit || 100
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(events, null, 2)
        }
      ]
    };
  }

  private async handleGetEventStats(args: { timeRange?: string }) {
    const stats = this.eventStorage.getStats({
      // Por simplicidad, no filtramos por tiempo por ahora
      // TODO: Implementar filtro de tiempo basado en args?.timeRange
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(stats, null, 2)
        }
      ]
    };
  }

  private async handleClearEvents(args: { types?: string[] }) {
    try {
      if (!args?.types || args.types.length === 0) {
        // Limpiar todos los eventos
        this.eventStorage.clearEvents();
        return {
          content: [
            {
              type: 'text',
              text: 'Todos los eventos han sido limpiados exitosamente. Captura limpia iniciada.'
            }
          ]
        };
      } else {
        // Limpiar solo los tipos especificados
        const clearedCount = this.eventStorage.clearEventsByType(args.types);
        return {
          content: [
            {
              type: 'text',
              text: `Se limpiaron ${clearedCount} eventos de tipo(s): ${args.types.join(', ')}`
            }
          ]
        };
      }
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error al limpiar eventos: ${error instanceof Error ? error.message : 'Error desconocido'}`
          }
        ],
        isError: true
      };
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Chrome Console MCP Server ejecutándose en STDIO');
  }

  async close() {
    await this.eventCapture.stopCapture();
    await this.server.close();
  }
}