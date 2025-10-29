# 🤖 Chrome Console MCP - Agent Configuration

## ✅ **¡Problema Resuelto!**

Ahora nuestra extensión VS Code **automáticamente configura las herramientas MCP** para que estén disponibles en **Claude Code** como agente MCP.

---

## 🎯 **Nuevas Funcionalidades MCP**

### Comandos Añadidos:
- ✅ `Chrome Console MCP: Configure MCP Client (Claude Desktop)`
- ✅ `Chrome Console MCP: Show MCP Configuration Status`
- ✅ **Auto-configuración automática** al instalar la extensión

### Auto-Configuración:
1. **Al instalar** la extensión, aparece una notificación
2. **"Configure Now"** → Auto-configura `claude_desktop_config.json`
3. **Reiniciar Claude Desktop** → ¡Herramientas MCP disponibles!

---

## 🔧 **Cómo Funciona**

### 1. **Instalación de la Extensión**
```bash
# Ya instalada con las nuevas funcionalidades
code --install-extension chrome-console-mcp-extension-1.0.0.vsix
```

### 2. **Auto-Configuración MCP**
La extensión automáticamente:
- ✅ Detecta la ruta de configuración de Claude Desktop
- ✅ Genera la configuración MCP correcta
- ✅ Actualiza `claude_desktop_config.json`
- ✅ Proporciona instrucciones claras

### 3. **Configuración Generada**
```json
{
  "mcpServers": {
    "chrome-console-mcp": {
      "command": "node",
      "args": ["/path/to/mcp-server/build/index.js"],
      "env": {
        "CHROME_DEBUG_PORT": "9222"
      }
    }
  }
}
```

---

## 🤖 **Herramientas MCP Disponibles en Claude Code**

Una vez configurado, estas herramientas estarán disponibles para el agente:

### 📝 **Console Events**
- `get_console_events`: Obtener mensajes de consola filtrados
- `search_events`: Buscar en todo el historial de eventos

### 🌐 **Network Events**  
- `get_network_events`: Obtener requests y responses HTTP
- `get_event_stats`: Estadísticas de eventos capturados

### ❌ **Error Events**
- `get_error_events`: Obtener errores JavaScript y excepciones

### 🎛️ **Control**
- `start_capture`: Iniciar captura de eventos
- `stop_capture`: Detener captura  
- `clear_events`: Limpiar historial de eventos

---

## 🚀 **Flujo Completo de Uso**

### 1. **Instalación** (Ya hecho)
- Extensión VS Code instalada con auto-configuración MCP

### 2. **Configurar Claude Desktop**  
```bash
# Opción A: Automático desde VS Code
Ctrl+Shift+P → "Chrome Console MCP: Configure MCP Client"

# Opción B: Ya aparece notificación automática al instalar
```

### 3. **Iniciar Captura**
```bash
# En VS Code
Ctrl+Shift+P → "Chrome Console MCP: Start Chrome Console Capture"
```

### 4. **Usar desde Claude Code**
```
# Preguntas que puedes hacer en Claude Code:
- "¿Qué eventos de consola se han capturado?"  
- "Muéstrame los errores JavaScript recientes"
- "Busca requests a la API en los eventos"
- "¿Hay algún error 404 en la red?"
```

---

## 📋 **Ubicaciones de Configuración**

### Claude Desktop Config:
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`  
- **Linux**: `~/.config/claude/claude_desktop_config.json`

### Verificar Estado:
```bash
# En VS Code Command Palette
"Chrome Console MCP: Show MCP Configuration Status"
```

---

## 🎉 **¡Listo para Usar!**

### ✅ **Estado Actual:**
- **Extensión VS Code**: Instalada con auto-configuración MCP
- **Herramientas MCP**: 8 herramientas listas para Claude Code
- **Auto-setup**: Configuración automática disponible
- **Documentación**: Completa e integrada

### 🎯 **Próximo Paso:**
1. **Reiniciar VS Code** para activar completamente la extensión
2. **Ejecutar**: `Chrome Console MCP: Configure MCP Client`
3. **Reiniciar Claude Desktop** 
4. **¡Usar las herramientas MCP desde Claude Code!**

---

## 💡 **Ejemplo de Uso**

1. **Iniciar captura** en VS Code
2. **Navegar** en Chrome y generar eventos
3. **Preguntar a Claude Code**: *"¿Qué eventos se han capturado en los últimos 5 minutos?"*
4. **Claude Code** usa automáticamente las herramientas MCP para responder

**¡El agente MCP está completamente integrado! 🚀**