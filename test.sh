#!/bin/bash

# Script de prueba para Chrome Console MCP Server
# Este script ayuda a probar la funcionalidad completa del servidor

set -e

echo "🚀 Chrome Console MCP Server - Script de Prueba"
echo "================================================="

# Verificar que Node.js esté instalado
if ! command -v node &> /dev/null; then
    echo "❌ Error: Node.js no está instalado"
    exit 1
fi

# Verificar que npm esté instalado
if ! command -v npm &> /dev/null; then
    echo "❌ Error: npm no está instalado"
    exit 1
fi

echo "✅ Node.js versión: $(node --version)"
echo "✅ npm versión: $(npm --version)"

# Instalar dependencias si no existen
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
else
    echo "✅ Dependencias ya instaladas"
fi

# Compilar el proyecto
echo "🔨 Compilando proyecto..."
npm run build

# Verificar que el archivo compilado existe
if [ ! -f "build/index.js" ]; then
    echo "❌ Error: No se pudo compilar el proyecto"
    exit 1
fi

echo "✅ Proyecto compilado exitosamente"

# Verificar Chrome Debug Port
echo "🔍 Verificando Chrome Debug Port..."
if curl -s http://localhost:9222/json > /dev/null 2>&1; then
    echo "✅ Chrome está ejecutándose en modo debug (puerto 9222)"
else
    echo "⚠️  Chrome no está en modo debug o no está ejecutándose"
    echo "   Ejecuta Chrome con: google-chrome --remote-debugging-port=9222"
fi

# Probar el servidor MCP
echo "🧪 Probando servidor MCP..."
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}' | timeout 5 node build/index.js > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "✅ Servidor MCP funciona correctamente"
else
    echo "❌ Error al probar servidor MCP"
    exit 1
fi

# Mostrar información de configuración VS Code
echo ""
echo "📝 Configuración VS Code MCP:"
echo "Archivo: .vscode/mcp.json"
echo "Contenido:"
cat .vscode/mcp.json

echo ""
echo "🎉 ¡Todo listo!"
echo ""
echo "Pasos siguientes:"
echo "1. Abre Chrome con modo debug si no lo has hecho:"
echo "   google-chrome --remote-debugging-port=9222"
echo ""
echo "2. Abre test-page.html en Chrome para generar eventos de prueba"
echo ""
echo "3. En VS Code, usa GitHub Copilot para:"
echo "   - 'Inicia la captura de eventos de Chrome'"
echo "   - 'Muéstrame los últimos eventos de consola'"
echo "   - 'Busca errores en los eventos capturados'"
echo ""
echo "¡Disfruta usando el Chrome Console MCP Server! 🚀"