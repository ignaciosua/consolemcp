#!/bin/bash

# Development setup script for Chrome Console MCP

echo "🚀 Setting up Chrome Console MCP development environment..."

# Install root dependencies
echo "📦 Installing workspace dependencies..."
npm install

# Install MCP server dependencies
echo "📦 Installing MCP server dependencies..."
cd mcp-server
npm install
cd ..

# Install VS Code extension dependencies
echo "📦 Installing VS Code extension dependencies..."
cd vscode-extension
npm install
cd ..

# Build MCP server
echo "🔨 Building MCP server..."
cd mcp-server
npm run build
cd ..

# Compile VS Code extension
echo "🔨 Compiling VS Code extension..."
cd vscode-extension
npm run compile
cd ..

echo "✅ Development environment setup complete!"
echo ""
echo "Next steps:"
echo "  1. For MCP server development: npm run dev:server"
echo "  2. For VS Code extension development: npm run dev:extension"
echo "  3. To package the extension: npm run package:extension"
echo ""
echo "To test the extension:"
echo "  1. Open VS Code"
echo "  2. Go to Run and Debug (Ctrl+Shift+D)"
echo "  3. Select 'Run Extension' from the dropdown"
echo "  4. Press F5 to launch a new Extension Development Host window"