# Chrome Console MCP Server - Documentación Técnica

## Arquitectura del Sistema

### Componentes Principales

#### 1. Chrome DevTools Protocol Client (`src/cdp/client.ts`)
- **Propósito**: Maneja la conexión WebSocket con Chrome DevTools Protocol
- **Funcionalidades**:
  - Conexión automática al puerto 9222 de Chrome
  - Envío de comandos CDP (Console, Network, Page, Runtime)
  - Manejo de eventos en tiempo real
  - Gestión de reconexión automática

#### 2. Event Capture (`src/cdp/capture.ts`)
- **Propósito**: Captura y procesa eventos del navegador
- **Eventos Capturados**:
  - `Runtime.consoleAPICalled` → ConsoleMessage
  - `Network.requestWillBeSent` → NetworkRequest (inicio)
  - `Network.responseReceived` → NetworkRequest (completado)
  - `Runtime.exceptionThrown` → JavaScriptError
  - `Page.frameNavigated` → PageEvent
- **Patrón**: EventEmitter para desacoplar captura de almacenamiento

#### 3. Event Storage (`src/storage/storage.ts`)
- **Propósito**: Almacenamiento en memoria con capacidades de filtrado
- **Características**:
  - Buffer circular con límite configurable (default: 10,000 eventos)
  - Filtrado por tipo, nivel, tiempo, URL
  - Búsqueda de texto completo
  - Estadísticas agregadas
- **Estructura de Datos**: Array con eventos ordenados por timestamp

#### 4. MCP Server (`src/mcp/server.ts`)
- **Propósito**: Exposición de herramientas vía Model Context Protocol
- **Herramientas Implementadas**:
  - Gestión de captura (start/stop)
  - Consulta de eventos por tipo
  - Búsqueda y filtrado
  - Estadísticas
- **Protocolo**: MCP v2024-11-05 con transporte STDIO

## Tipos de Datos

### BrowserEvent
```typescript
interface BrowserEvent {
  id: string;
  timestamp: number;
  console?: ConsoleMessage;
  network?: NetworkRequest;
  error?: JavaScriptError;
  page?: PageEvent;
}
```

### ConsoleMessage
```typescript
interface ConsoleMessage {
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
```

### NetworkRequest
```typescript
interface NetworkRequest {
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
```

## Flujo de Datos

```
Chrome Browser → CDP WebSocket → EventCapture → EventStorage → MCP Server → VS Code Copilot
```

1. **Chrome Browser**: Genera eventos (console, network, errors, navigation)
2. **CDP WebSocket**: Envía eventos vía WebSocket en tiempo real
3. **EventCapture**: Procesa y normaliza eventos CDP a estructura interna
4. **EventStorage**: Almacena eventos con capacidades de consulta
5. **MCP Server**: Expone herramientas para consultar eventos
6. **VS Code Copilot**: Consume herramientas para análisis inteligente

## Configuración de Chrome

### Parámetros Requeridos
```bash
--remote-debugging-port=9222    # Habilita CDP en puerto 9222
--disable-extensions           # Evita interferencia de extensiones
--no-first-run                # Evita wizard de primera ejecución
--disable-default-apps         # Deshabilita apps por defecto
```

### Verificación de Configuración
- **URL de debug**: `http://localhost:9222/json`
- **WebSocket URL**: `ws://localhost:9222/devtools/page/{pageId}`

## Herramientas MCP Disponibles

### 1. start_capture
- **Descripción**: Inicia la captura de eventos de Chrome
- **Parámetros**: `port?: number` (default: 9222)
- **Respuesta**: Estado de la captura

### 2. stop_capture
- **Descripción**: Detiene la captura de eventos
- **Parámetros**: Ninguno
- **Respuesta**: Confirmación de detención

### 3. get_console_events
- **Descripción**: Obtiene eventos de consola filtrados
- **Parámetros**:
  - `level?: string` (log, warn, error, info, debug)
  - `limit?: number` (default: 100)
  - `search?: string` (búsqueda de texto)
- **Respuesta**: Array de ConsoleMessage

### 4. get_network_events
- **Descripción**: Obtiene eventos de red
- **Parámetros**:
  - `method?: string` (GET, POST, etc.)
  - `status?: number` (código HTTP)
  - `url?: string` (patrón de URL)
  - `limit?: number` (default: 100)
- **Respuesta**: Array de NetworkRequest

### 5. get_error_events
- **Descripción**: Obtiene errores JavaScript
- **Parámetros**: `limit?: number` (default: 100)
- **Respuesta**: Array de JavaScriptError

### 6. get_page_events
- **Descripción**: Obtiene eventos de navegación
- **Parámetros**:
  - `limit?: number` (default: 100)
  - `search?: string` (búsqueda en URLs)
- **Respuesta**: Array de PageEvent

### 7. search_events
- **Descripción**: Búsqueda de texto en todos los eventos
- **Parámetros**:
  - `query: string` (término de búsqueda, requerido)
  - `types?: string[]` (tipos de eventos a incluir)
  - `limit?: number` (default: 100)
- **Respuesta**: Array de BrowserEvent

### 8. get_event_stats
- **Descripción**: Estadísticas de eventos capturados
- **Parámetros**: `timeRange?: string` (1h, 24h, 7d, all)
- **Respuesta**: EventStats con conteos y métricas

### 9. get_all_events
- **Descripción**: Obtiene todos los eventos con filtros opcionales
- **Parámetros**:
  - `type?: string` (console, network, error, page)
  - `limit?: number` (default: 100)
- **Respuesta**: Array de BrowserEvent

## Casos de Uso con GitHub Copilot

### Análisis de Errores
```
Usuario: "Encuentra todos los errores que ocurrieron en los últimos 10 minutos"
Copilot: Usa get_error_events + análisis temporal
```

### Debugging de Performance
```
Usuario: "Muéstrame las requests más lentas"
Copilot: Usa get_network_events + análisis de duración
```

### Monitoreo de Actividad
```
Usuario: "¿Qué mensajes de consola contienen 'usuario'?"
Copilot: Usa search_events con query específica
```

### Análisis de Navegación
```
Usuario: "¿A qué páginas ha navegado el usuario?"
Copilot: Usa get_page_events + análisis de patrones
```

## Limitaciones y Consideraciones

### Limitaciones Técnicas
- **Memoria**: Almacenamiento limitado a 10,000 eventos por defecto
- **Persistencia**: Eventos se pierden al reiniciar el servidor
- **Concurrencia**: Un solo tab de Chrome puede estar siendo monitoreado activamente
- **Rendimiento**: Buffer circular para evitar memory leaks

### Consideraciones de Seguridad
- **Puerto Debug**: Chrome en modo debug es menos seguro
- **Datos Sensibles**: Los eventos pueden contener información confidencial
- **Acceso Local**: Solo funciona con Chrome local, no remoto

### Mejoras Futuras
- **Persistencia**: Base de datos SQLite para eventos históricos
- **Multi-tab**: Soporte para múltiples tabs simultáneamente
- **Streaming**: Eventos en tiempo real vía WebSocket
- **Filtros Avanzados**: Regex y filtros complejos
- **Exportación**: Formatos JSON, CSV para análisis externo

## Troubleshooting Técnico

### Error: "WebSocket connection failed"
**Causa**: Chrome no está en modo debug o puerto incorrecto
**Solución**: Verificar `http://localhost:9222/json` responde

### Error: "No events captured"
**Causa**: Domains CDP no habilitados correctamente
**Solución**: Verificar llamadas a `enable*()` en EventCapture

### Error: "Memory usage high"
**Causa**: Buffer de eventos muy grande
**Solución**: Ajustar `maxEvents` en EventStorage constructor

### Error: "MCP tools not found"
**Causa**: VS Code no encuentra el servidor MCP
**Solución**: Verificar rutas absolutas en `mcp.json`