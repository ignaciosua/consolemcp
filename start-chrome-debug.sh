#!/bin/bash

# Script para iniciar Chrome en modo debug
# Este script detecta el SO y usa el comando correcto

echo "🚀 Iniciando Chrome en modo debug..."

# Detectar sistema operativo
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    if command -v google-chrome &> /dev/null; then
        CHROME_CMD="google-chrome"
    elif command -v chromium-browser &> /dev/null; then
        CHROME_CMD="chromium-browser"
    elif command -v chromium &> /dev/null; then
        CHROME_CMD="chromium"
    else
        echo "❌ Chrome/Chromium no encontrado en Linux"
        exit 1
    fi
elif [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    CHROME_CMD="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    if [ ! -f "$CHROME_CMD" ]; then
        echo "❌ Chrome no encontrado en macOS"
        exit 1
    fi
elif [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
    # Windows
    CHROME_CMD="chrome.exe"
else
    echo "❌ Sistema operativo no soportado: $OSTYPE"
    exit 1
fi

# Verificar si Chrome ya está ejecutándose en modo debug
if curl -s http://localhost:9222/json > /dev/null 2>&1; then
    echo "✅ Chrome ya está ejecutándose en modo debug"
    echo "🌐 Puedes abrir: http://localhost:9222/json"
    exit 0
fi

# Parámetros de Chrome para modo debug
CHROME_ARGS=(
    --remote-debugging-port=9222
    --disable-extensions
    --no-first-run
    --disable-default-apps
    --disable-background-timer-throttling
    --disable-backgrounding-occluded-windows
    --disable-renderer-backgrounding
    --disable-features=TranslateUI
    --disable-ipc-flooding-protection
)

# Iniciar Chrome
echo "📱 Iniciando Chrome con los siguientes parámetros:"
echo "   Puerto debug: 9222"
echo "   Extensiones: deshabilitadas"
echo "   Apps por defecto: deshabilitadas"

"$CHROME_CMD" "${CHROME_ARGS[@]}" &

# Esperar a que Chrome esté listo
echo "⏳ Esperando que Chrome inicie..."
for i in {1..30}; do
    if curl -s http://localhost:9222/json > /dev/null 2>&1; then
        echo "✅ Chrome iniciado exitosamente en modo debug"
        echo "🌐 Debug info disponible en: http://localhost:9222/json"
        echo "📄 Abre test-page.html para generar eventos de prueba"
        exit 0
    fi
    sleep 1
done

echo "❌ Chrome no pudo iniciar en modo debug después de 30 segundos"
echo "   Verifica que no haya otra instancia de Chrome ejecutándose"
exit 1