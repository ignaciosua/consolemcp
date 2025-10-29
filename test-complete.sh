#!/bin/bash

# Chrome Console MCP - Complete Test Script

echo "🚀 Starting Chrome Console MCP Complete Test"
echo "============================================"
echo ""

# Function to check if port is in use
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        return 0  # Port is in use
    else
        return 1  # Port is free
    fi
}

# Check if Chrome is already running with debug port
if check_port 9222; then
    echo "✅ Chrome is already running with debug port 9222"
else
    echo "🌐 Starting Chrome with debug port 9222..."
    
    # Find Chrome executable
    if command -v google-chrome >/dev/null 2>&1; then
        CHROME_CMD="google-chrome"
    elif command -v google-chrome-stable >/dev/null 2>&1; then
        CHROME_CMD="google-chrome-stable"
    elif command -v chromium >/dev/null 2>&1; then
        CHROME_CMD="chromium"
    elif command -v chromium-browser >/dev/null 2>&1; then
        CHROME_CMD="chromium-browser"
    else
        echo "❌ Chrome/Chromium not found. Please install Chrome or Chromium."
        exit 1
    fi
    
    # Create temp user data dir
    TEMP_DIR="/tmp/chrome-mcp-test-$(date +%s)"
    mkdir -p "$TEMP_DIR"
    
    # Start Chrome with debug port
    $CHROME_CMD \
        --remote-debugging-port=9222 \
        --user-data-dir="$TEMP_DIR" \
        --no-first-run \
        --no-default-browser-check \
        --disable-background-timer-throttling \
        --disable-renderer-backgrounding \
        --disable-backgrounding-occluded-windows \
        "file://$(pwd)/test-page-enhanced.html" \
        >/dev/null 2>&1 &
    
    CHROME_PID=$!
    echo "🌐 Chrome started with PID: $CHROME_PID"
    
    # Wait for Chrome to start
    echo "⏳ Waiting for Chrome to start..."
    sleep 3
    
    # Verify Chrome is responding
    for i in {1..10}; do
        if curl -s http://localhost:9222/json/version >/dev/null 2>&1; then
            echo "✅ Chrome is responding on debug port 9222"
            break
        fi
        if [ $i -eq 10 ]; then
            echo "❌ Chrome failed to start with debug port"
            exit 1
        fi
        sleep 1
    done
fi

echo ""
echo "📋 Test Instructions:"
echo "1. VS Code should be open with the Chrome Console MCP extension installed"
echo "2. Open Command Palette (Ctrl+Shift+P)"
echo "3. Run: 'Chrome Console MCP: Start Chrome Console Capture'"
echo "4. Use the test page buttons to generate events"
echo "5. Check capture status in VS Code status bar"
echo ""
echo "🔍 Chrome Debug Info:"
curl -s http://localhost:9222/json/version | jq -r '"Browser: " + .Browser + "\nUser-Agent: " + ."User-Agent"' 2>/dev/null || echo "Chrome DevTools Protocol active on port 9222"
echo ""
echo "📊 Available Chrome tabs:"
curl -s http://localhost:9222/json | jq -r '.[] | "Title: " + .title + "\nURL: " + .url + "\nType: " + .type + "\n---"' 2>/dev/null || echo "Chrome tabs endpoint available"
echo ""
echo "🎯 Test page loaded at: file://$(pwd)/test-page-enhanced.html"
echo ""
echo "💡 Tips:"
echo "• The test page will auto-run some tests after loading"
echo "• Use browser DevTools (F12) to see events in real-time"
echo "• Check VS Code status bar for MCP capture status"
echo "• Ask GitHub Copilot about captured events to test MCP integration"
echo ""
echo "⏹️  To stop: Press Ctrl+C or close Chrome"

# Keep script running
trap 'echo ""; echo "🛑 Stopping Chrome..."; kill $CHROME_PID 2>/dev/null; exit' INT

if [ ! -z "$CHROME_PID" ]; then
    wait $CHROME_PID
fi