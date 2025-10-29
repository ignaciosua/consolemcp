# Chrome Console MCP Server

Este es el servidor MCP que captura eventos de consola de Chrome DevTools Protocol.

## Uso Independiente

Si quieres usar el servidor MCP sin la extensión de VS Code:

```bash
# Instalar dependencias
npm install

# Build del proyecto
npm run build

# Ejecutar servidor
npm start
```

## Configuración

1. Inicia Chrome con debug port:
```bash
google-chrome --remote-debugging-port=9222
```

2. Configura tu cliente MCP para usar este servidor.

## Uso con Extensión VS Code

Para una experiencia más fácil, instala la extensión "Chrome Console MCP" desde el VS Code Marketplace.