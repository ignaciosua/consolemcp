# Chrome Console MCP

🔍 **Capture and analyze Chrome browser events directly in VS Code with GitHub Copilot integration**

Transform your debugging workflow by capturing Chrome console events, network requests, and JavaScript errors in real-time, making them available to GitHub Copilot and Claude Code for intelligent analysis.

## ✨ Features

### 🚀 One-Click Setup
- **Auto-detects Chrome** installation across platforms
- **Launches Chrome** with debug port automatically
- **Zero configuration** required to get started

### 🤖 AI Integration
- **8 MCP tools** available for GitHub Copilot and Claude Code
- **Ask AI** about captured events: "What console errors occurred?"
- **Intelligent analysis** of network requests, errors, and logs

### 📊 Real-Time Monitoring
- **Live capture** of console messages (log, warn, error, debug)
- **Network requests** and responses with timing
- **JavaScript errors** with stack traces
- **Page navigation** events

### 🎯 Developer Experience
- **Status bar integration** with capture indicators
- **Visual configuration** through webview interface
- **Command palette** integration for quick access
- **Automatic MCP client configuration**

## 🚀 Quick Start

1. **Install** the extension from VS Code Marketplace
2. **Open Command Palette** (`Ctrl+Shift+P`)
3. **Run**: `Chrome Console MCP: Start Chrome Console Capture`
4. **Done!** Start debugging and ask GitHub Copilot about events

## 🤖 AI-Powered Debugging

Once capturing, ask your AI assistant:

- *"What console errors have been captured recently?"*
- *"Show me failed network requests"*
- *"Search for API calls in the events"*
- *"Are there any JavaScript exceptions?"*

The extension provides **8 MCP tools** that your AI can use automatically:
- `get_console_events` - Retrieve console messages
- `get_error_events` - Get JavaScript errors
- `get_network_events` - Analyze network traffic
- `search_events` - Search through all events
- `get_event_stats` - Get capture statistics
- `start_capture` / `stop_capture` - Control capture
- `clear_events` - Clear event history

## 📋 Commands

| Command | Description |
|---------|-------------|
| `Chrome Console MCP: Start Chrome Console Capture` | Begin capturing browser events |
| `Chrome Console MCP: Stop Chrome Console Capture` | Stop the capture process |
| `Chrome Console MCP: Configure MCP Agent` | Setup AI integration |
| `Chrome Console MCP: Show Event Statistics` | View capture statistics |
| `Chrome Console MCP: Launch Chrome with Debug Port` | Start Chrome in debug mode |
| `Chrome Console MCP: Configure Settings` | Open visual configuration |

## ⚙️ Configuration

The extension auto-configures itself, but you can customize:

- **Chrome Debug Port** (default: 9222)
- **Auto-start** capture on VS Code startup
- **Event filters** (console, network, errors, page events)
- **Chrome executable path** (auto-detected)
- **Notification preferences**

## 🛠️ Requirements

- **Google Chrome** or Chromium browser
- **Node.js** 18+ (for MCP server)
- **GitHub Copilot** or **Claude Code** (for AI integration)

## 📸 Screenshots

### Status Bar Integration
![Status Bar](https://via.placeholder.com/400x100/1e1e1e/00ff88?text=MCP+Capturing)

### Visual Configuration
![Configuration](https://via.placeholder.com/600x400/1e1e1e/007bff?text=Visual+Configuration+Interface)

### AI Integration
![AI Integration](https://via.placeholder.com/600x300/1e1e1e/ff4757?text=Ask+AI+about+captured+events)

## 🔧 Troubleshooting

### Extension Not Working?
1. Reload VS Code window: `Ctrl+Shift+P` → `Developer: Reload Window`
2. Check status bar for error indicators
3. View logs: Output panel → Chrome Console MCP

### Chrome Not Detected?
1. Use: `Chrome Console MCP: Launch Chrome with Debug Port`
2. Configure path: `Chrome Console MCP: Configure Settings`

## 📚 Documentation

- [GitHub Repository](https://github.com/ignaciosua/consolemcp)
- [MCP Server Documentation](https://github.com/ignaciosua/consolemcp/blob/master/mcp-server/README.md)
- [Development Guide](https://github.com/ignaciosua/consolemcp/blob/master/DEVELOPMENT.md)

## 🤝 Contributing

Contributions welcome! See our [GitHub repository](https://github.com/ignaciosua/consolemcp) for:
- 🐛 Bug reports
- 💡 Feature requests  
- 📖 Documentation improvements
- 🔧 Code contributions

## 📄 License

MIT License - see [LICENSE](https://github.com/ignaciosua/consolemcp/blob/master/LICENSE)

---

**Transform your debugging workflow with AI-powered Chrome event analysis!** 🚀