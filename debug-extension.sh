#!/bin/bash

echo "🔍 VS Code Extension Debug Script"
echo "================================="
echo ""

echo "📦 Extension Installation Status:"
echo "--------------------------------"
EXTENSION_ID="consolemcp.chrome-console-mcp-extension"
if code --list-extensions | grep -q "$EXTENSION_ID"; then
    echo "✅ Extension is installed: $EXTENSION_ID"
    echo "   Version: $(code --list-extensions --show-versions | grep "$EXTENSION_ID")"
else
    echo "❌ Extension is NOT installed"
    exit 1
fi

echo ""
echo "📁 Extension Files:"
echo "------------------"
if [ -f "vscode-extension/out/extension.js" ]; then
    echo "✅ Main extension file exists"
    echo "   Size: $(ls -lh vscode-extension/out/extension.js | awk '{print $5}')"
else
    echo "❌ Main extension file missing"
fi

if [ -f "vscode-extension/out/mcpManager.js" ]; then
    echo "✅ MCP Manager file exists"
else
    echo "❌ MCP Manager file missing"
fi

if [ -f "vscode-extension/out/chromeManager.js" ]; then
    echo "✅ Chrome Manager file exists"
else
    echo "❌ Chrome Manager file missing"
fi

echo ""
echo "⚙️ Extension Commands:"
echo "---------------------"
echo "The following commands should be available in VS Code:"
echo "• chrome-console-mcp.start"
echo "• chrome-console-mcp.stop"
echo "• chrome-console-mcp.configure"
echo "• chrome-console-mcp.showStats"
echo "• chrome-console-mcp.openChrome"

echo ""
echo "🔧 Troubleshooting Steps:"
echo "------------------------"
echo "1. Open VS Code"
echo "2. Press F1 or Ctrl+Shift+P"
echo "3. Type: 'Developer: Reload Window'"
echo "4. Try the command again"
echo ""
echo "If that doesn't work:"
echo "1. Press F1 or Ctrl+Shift+P"
echo "2. Type: 'Developer: Show Running Extensions'"
echo "3. Look for 'Chrome Console MCP' extension"
echo "4. Check if there are any errors"

echo ""
echo "📋 VS Code Commands to try:"
echo "---------------------------"
echo "• F1 → 'Chrome Console MCP: Start Chrome Console Capture'"
echo "• F1 → 'Chrome Console MCP: Configure Settings'"
echo "• F1 → 'Chrome Console MCP: Show Event Statistics'"

echo ""
echo "🐛 Debug Info:"
echo "-------------"
echo "Extension path: vscode-extension/"
echo "Package file: vscode-extension/chrome-console-mcp-extension-1.0.0.vsix"
echo "Compiled files: vscode-extension/out/"

# Check if VS Code is running
if pgrep -f "code" > /dev/null; then
    echo "✅ VS Code is running"
else
    echo "⚠️  VS Code doesn't appear to be running"
    echo "   Start VS Code and try again"
fi

echo ""
echo "💡 If extension still doesn't work:"
echo "1. Uninstall: code --uninstall-extension $EXTENSION_ID"
echo "2. Reinstall: code --install-extension vscode-extension/chrome-console-mcp-extension-1.0.0.vsix"
echo "3. Restart VS Code completely"