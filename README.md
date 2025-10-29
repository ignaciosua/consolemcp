# Chrome Console MCP

Un servidor MCP (Model Context Protocol) que captura eventos de consola, red, errores y navegación desde Chrome DevTools Protocol en tiempo real, permitiendo que GitHub Copilot y otros clientes MCP accedan al historial de eventos del navegador.

## 🚀 Opciones de Uso

### Opción 1: Extensión VS Code (Recomendada) ⭐

La forma más fácil de usar Chrome Console MCP es instalando la extensión de VS Code:

1. Instala la extensión "Chrome Console MCP" desde el VS Code Marketplace
2. Abre el Command Palette (Ctrl+Shift+P)
3. Ejecuta "Chrome Console MCP: Start Chrome Console Capture"
4. ¡Listo! La extensión se encarga de todo automáticamente

**Características de la extensión:**
- ✅ Configuración automática del servidor MCP
- ✅ Detección automática de Chrome
- ✅ Interfaz visual para configuración
- ✅ Indicadores de estado en tiempo real
- ✅ Gestión automática de procesos

### Opción 2: Servidor Independiente

Para uso avanzado o en otros editores compatibles con MCP, puedes usar el servidor directamente. Ver [mcp-server/README.md](./mcp-server/README.md) para instrucciones detalladas.

## Características

- 🔍 **Captura en tiempo real** de eventos de Chrome DevTools Protocol
- 📝 **Eventos de consola**: log, info, warn, error, debug, verbose
- 🌐 **Requests de red**: HTTP requests, responses, timing, headers
- ❌ **Errores JavaScript**: excepciones, stack traces, ubicación
- 📄 **Eventos de página**: navegación, carga, DOM ready
- 🔎 **Búsqueda avanzada** en todo el historial de eventos
- 📊 **Estadísticas** detalladas por tipo y tiempo
- 💾 **Almacenamiento en memoria** configurable con límites

## Instalación

### Prerequisitos

- Node.js 18 o superior
- Chrome/Chromium ejecutándose en modo debug

### Instalar dependencias

```bash
npm install
```

### Compilar el proyecto

```bash
npm run build
```

## Configuración de Chrome

Para que el servidor MCP pueda conectarse a Chrome, necesitas iniciar Chrome con debug habilitado:

### macOS/Linux
```bash
# Cerrar Chrome completamente primero
chrome --remote-debugging-port=9222 --disable-web-security --user-data-dir=/tmp/chrome-debug
```

### Windows
```cmd
# Cerrar Chrome completamente primero
chrome.exe --remote-debugging-port=9222 --disable-web-security --user-data-dir=c:\temp\chrome-debug
```

### Verificar conexión
Abre `http://localhost:9222/json` en tu navegador para verificar que el modo debug está activo.

## Uso con GitHub Copilot

### Configuración en VS Code

1. Crea un archivo `mcp.json` en la carpeta `.vscode` de tu workspace:

```json
{
  "servers": {
    "chrome-console": {
      "type": "stdio",
      "command": "node",
      "args": ["/ruta/absoluta/al/proyecto/build/index.js"]
    }
  }
}
```

2. Reinicia VS Code para cargar la configuración MCP.

### Herramientas disponibles

El servidor proporciona estas herramientas MCP:

- `start_capture` - Iniciar captura de eventos de Chrome
- `stop_capture` - Detener captura de eventos
- `get_console_events` - Obtener mensajes de consola
- `get_network_events` - Obtener requests de red
- `get_error_events` - Obtener errores JavaScript
- `get_page_events` - Obtener eventos de navegación
- `search_events` - Buscar en todo el historial
- `get_event_stats` - Obtener estadísticas de eventos
- `clear_events` - Limpiar historial almacenado
- `get_capture_status` - Ver estado actual de captura

## Ejemplos de uso

### Capturar eventos de consola

```javascript
// En tu página web, ejecuta:
console.log("Hello world");
console.warn("This is a warning");
console.error("This is an error");
```

Luego en Copilot:
- "Inicia la captura de eventos de Chrome"
- "Muéstrame los últimos mensajes de consola"
- "¿Hay algún error en la consola?"

### Monitorear requests de red

```javascript
// En tu página web:
fetch('/api/data').then(r => r.json());
```

En Copilot:
- "Muéstrame los requests de red recientes"
- "¿Hubo algún request que falló?"
- "¿Cuánto tiempo tardaron los requests a /api/?"

### Buscar en el historial

En Copilot:
- "Busca 'error' en todos los eventos"
- "Muéstrame eventos relacionados con 'authentication'"
- "¿Qué pasó en los últimos 5 minutos?"

## Estructura del proyecto

```
src/
├── types/           # Definiciones de tipos TypeScript
│   └── events.ts    # Tipos de eventos del navegador
├── cdp/             # Chrome DevTools Protocol
│   ├── client.ts    # Cliente CDP WebSocket
│   └── capture.ts   # Captura de eventos en tiempo real
├── storage/         # Sistema de persistencia
│   └── storage.ts   # Almacenamiento en memoria con filtros
├── mcp/             # Servidor MCP
│   └── server.ts    # Implementación del servidor MCP
└── index.ts         # Punto de entrada principal
```

## API de eventos

### Eventos de consola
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

### Requests de red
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

### Errores JavaScript
```typescript
interface JavaScriptError {
  id: string;
  timestamp: number;
  message: string;
  source: string;
  line: number;
  column: number;
  stackTrace?: string;
  url: string;
}
```

## Desarrollo

### Ejecutar en modo desarrollo
```bash
npm run dev
```

### Ejecutar tests
```bash
npm test
```

### Linting
```bash
npm run lint
```

## Configuración avanzada

### Cambiar puerto de debug de Chrome
```javascript
// Modificar en el código o pasar como parámetro
const eventCapture = new EventCapture(9223); // Puerto personalizado
```

### Ajustar límite de eventos en memoria
```javascript
const eventStorage = new EventStorage(50000); // Almacenar hasta 50,000 eventos
```

## Limitaciones conocidas

- Solo funciona con Chrome/Chromium en modo debug
- Los eventos se almacenan solo en memoria (se pierden al reiniciar)
- Requiere que Chrome tenga `--disable-web-security` para algunos sitios
- El puerto de debug debe estar disponible y accesible

## Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## Licencia

MIT License - ver el archivo [LICENSE](LICENSE) para detalles.

## Troubleshooting

### Error: "Failed to connect to Chrome debug port"
- Verifica que Chrome esté ejecutándose con `--remote-debugging-port=9222`
- Verifica que el puerto 9222 no esté siendo usado por otra aplicación
- Intenta acceder a `http://localhost:9222/json` para confirmar

### Error: "WebSocket connection failed"
- Chrome puede haber cambiado el WebSocket URL
- Reinicia Chrome con los parámetros de debug
- Verifica que no haya múltiples instancias de Chrome ejecutándose

### VS Code no detecta el servidor MCP
- Verifica que el archivo `mcp.json` esté en `.vscode/`
- Confirma que la ruta en `command` y `args` sea absoluta y correcta
- Reinicia VS Code completamente
- Revisa la consola de VS Code para errores MCP

### Eventos no aparecen
- Confirma que `start_capture` se ejecutó exitosamente
- Verifica que Chrome esté generando eventos (abre developer tools)
- Revisa que no haya errores en la consola del servidor MCP