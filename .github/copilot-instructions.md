<!-- Chrome Console MCP Project Instructions -->

Este proyecto es un servidor MCP (Model Context Protocol) que se conecta al Chrome DevTools Protocol para capturar eventos de consola del navegador en tiempo real.

## Contexto del Proyecto
- **Tipo**: Servidor MCP en TypeScript
- **Propósito**: Capturar eventos de consola de Chrome y proporcionarlos a GitHub Copilot
- **Tecnologías**: TypeScript, Chrome DevTools Protocol, MCP SDK
- **Funcionalidad**: Conexión en tiempo real con Chrome, almacenamiento de eventos, consultas por parte del agente

## Arquitectura
- `src/cdp/`: Módulos para Chrome DevTools Protocol
- `src/storage/`: Sistema de persistencia de eventos
- `src/mcp/`: Servidor MCP y herramientas
- `src/types/`: Definiciones de tipos TypeScript

## Eventos Capturados
- Mensajes de consola (log, warn, error)
- Errores JavaScript
- Requests de red
- Cambios de página
- Excepciones no manejadas

## Herramientas MCP Disponibles
- `get_console_events`: Obtener eventos de consola filtrados
- `get_error_events`: Obtener errores JavaScript
- `get_network_events`: Obtener requests de red
- `search_events`: Buscar en el historial de eventos
- `get_event_stats`: Estadísticas de eventos

## Configuración Chrome
Chrome debe iniciarse con: `--remote-debugging-port=9222`