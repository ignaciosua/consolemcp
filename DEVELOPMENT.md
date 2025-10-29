# Chrome Console MCP - Development Guide

## Estructura del Proyecto

```
consolemcp/
├── mcp-server/          # Servidor MCP independiente
│   ├── src/            # Código fuente TypeScript
│   ├── build/          # Código compilado
│   └── package.json    # Dependencias del servidor
├── vscode-extension/    # Extensión VS Code
│   ├── src/            # Código fuente de la extensión
│   ├── out/            # Código compilado
│   └── package.json    # Manifest de la extensión
└── package.json        # Workspace raíz
```

## Setup Inicial

```bash
# Ejecutar setup automático
./setup.sh

# O manualmente:
npm run install:all
npm run build:all
```

## Desarrollo

### Servidor MCP
```bash
# Desarrollo en watch mode
npm run dev:server

# Build
cd mcp-server && npm run build
```

### Extensión VS Code
```bash
# Compilación en watch mode
npm run dev:extension

# Compilar una vez
cd vscode-extension && npm run compile
```

## Testing

### Probar la Extensión
1. Abrir VS Code
2. `Ctrl+Shift+D` (Run and Debug)
3. Seleccionar "Run Extension"
4. `F5` para lanzar Extension Development Host

### Probar el Servidor MCP
```bash
cd mcp-server
npm start
```

## Packaging

### Empaquetar Extensión
```bash
npm run package:extension
```

Esto creará un archivo `.vsix` en `vscode-extension/` que puede instalarse en VS Code.

## Arquitectura

### Extensión VS Code
- **extension.ts**: Entry point, comandos y activación
- **mcpManager.ts**: Gestión del servidor MCP
- **chromeManager.ts**: Detección y configuración de Chrome
- **webviews/**: Interfaces de configuración visual

### Servidor MCP
- **index.ts**: Entry point del servidor
- **cdp/**: Chrome DevTools Protocol integration
- **storage/**: Almacenamiento de eventos
- **mcp/**: Herramientas MCP

## Comandos de la Extensión

- `Chrome Console MCP: Start Chrome Console Capture`
- `Chrome Console MCP: Stop Chrome Console Capture`
- `Chrome Console MCP: Configure Settings`
- `Chrome Console MCP: Show Event Statistics`
- `Chrome Console MCP: Launch Chrome with Debug Port`

## Configuración

La extensión expone estas configuraciones:
- `chrome-console-mcp.chromeDebugPort`: Puerto de debug de Chrome
- `chrome-console-mcp.autoStart`: Auto-iniciar captura
- `chrome-console-mcp.chromePath`: Ruta de Chrome (opcional)
- `chrome-console-mcp.showNotifications`: Mostrar notificaciones
- `chrome-console-mcp.eventFilters`: Filtros de eventos

## Troubleshooting

### Chrome no detectado
1. Verificar que Chrome esté instalado
2. Configurar ruta manualmente en settings
3. Usar "Launch Chrome with Debug Port"

### Servidor MCP no inicia
1. Verificar que el build sea exitoso
2. Revisar logs en VS Code Output panel
3. Verificar permisos de Node.js

### Extensión no funciona
1. Recargar ventana de VS Code
2. Verificar que no hay errores en Developer Tools
3. Reinstalar dependencias con `npm run install:all`