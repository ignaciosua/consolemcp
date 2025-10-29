#!/bin/bash

echo "🧪 Chrome Console MCP - Test Suite"
echo "=================================="
echo ""

# Test 1: Check project structure
echo "📁 Test 1: Project structure"
if [ -d "mcp-server" ] && [ -d "vscode-extension" ]; then
    echo "✅ Hybrid structure is correct"
else
    echo "❌ Project structure is incomplete"
    exit 1
fi

# Test 2: Check MCP server build
echo ""
echo "🏗️  Test 2: MCP server build"
if [ -f "mcp-server/build/index.js" ]; then
    echo "✅ MCP server is built"
else
    echo "❌ MCP server build missing"
    exit 1
fi

# Test 3: Check VS Code extension compilation
echo ""
echo "🔧 Test 3: VS Code extension compilation"
if [ -f "vscode-extension/out/extension.js" ]; then
    echo "✅ VS Code extension is compiled"
else
    echo "❌ VS Code extension compilation missing"
    exit 1
fi

# Test 4: Check extension packaging
echo ""
echo "📦 Test 4: Extension packaging"
if [ -f "vscode-extension/chrome-console-mcp-extension-1.0.0.vsix" ]; then
    echo "✅ Extension is packaged ($(ls -lh vscode-extension/*.vsix | awk '{print $5}'))"
else
    echo "❌ Extension package missing"
    exit 1
fi

# Test 5: Quick server functionality test
echo ""
echo "⚡ Test 5: Server functionality"
echo "Starting MCP server for 3 seconds..."
cd mcp-server
timeout 3s npm start > /dev/null 2>&1
if [ $? -eq 124 ]; then  # timeout exit code
    echo "✅ MCP server starts and runs correctly"
else
    echo "❌ MCP server failed to start"
    exit 1
fi
cd ..

echo ""
echo "🎉 All tests passed!"
echo ""
echo "🚀 Ready for use:"
echo "   • MCP Server: cd mcp-server && npm start"
echo "   • VS Code Extension: Install chrome-console-mcp-extension-1.0.0.vsix"
echo "   • Development: npm run dev:server or npm run dev:extension"
echo ""
echo "📖 For more information:"
echo "   • README.md - General overview"
echo "   • DEVELOPMENT.md - Development guide"
echo "   • mcp-server/README.md - Standalone server usage"
echo "   • vscode-extension/README.md - Extension details"