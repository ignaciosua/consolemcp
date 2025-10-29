"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.McpConfigManager = void 0;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class McpConfigManager {
    /**
     * Auto-configure Claude Code (MCP Agent) to use our MCP server
     */
    async configureClaudeCode() {
        try {
            // Configure Claude Code MCP directly in VS Code settings
            const config = vscode.workspace.getConfiguration();
            // Get MCP server path
            const serverPath = this.getMcpServerExecutablePath();
            // Configure MCP server for Claude Code (GitHub Copilot MCP)
            const mcpConfig = {
                'chrome-console-mcp': {
                    command: 'node',
                    args: [serverPath],
                    env: {
                        CHROME_DEBUG_PORT: '9222'
                    }
                }
            };
            // Set the MCP configuration in VS Code settings
            // This is for Claude Code MCP agent integration
            await config.update('claude-code.mcpServers', mcpConfig, vscode.ConfigurationTarget.Global);
            // Also try GitHub Copilot MCP configuration if available
            await config.update('github.copilot.mcp.servers', mcpConfig, vscode.ConfigurationTarget.Global);
            // Alternative configuration for MCP clients
            await config.update('mcp.servers', mcpConfig, vscode.ConfigurationTarget.Global);
            vscode.window.showInformationMessage('Chrome Console MCP configured for Claude Code! The MCP tools are now available for GitHub Copilot.', 'Open Settings', 'Test MCP').then(async (selection) => {
                if (selection === 'Open Settings') {
                    vscode.commands.executeCommand('workbench.action.openSettings', 'claude-code.mcpServers');
                }
                else if (selection === 'Test MCP') {
                    await this.showConfigurationStatus();
                }
            });
            return true;
        }
        catch (error) {
            console.error('Failed to configure Claude Desktop:', error);
            vscode.window.showErrorMessage(`Failed to configure Claude Desktop: ${error}`);
            return false;
        }
    }
    /**
     * Remove our MCP server from Claude Code config
     */
    async removeFromClaudeCode() {
        try {
            const config = vscode.workspace.getConfiguration();
            // Remove MCP configuration from VS Code settings
            await config.update('claude-code.mcpServers', undefined, vscode.ConfigurationTarget.Global);
            await config.update('github.copilot.mcp.servers', undefined, vscode.ConfigurationTarget.Global);
            await config.update('mcp.servers', undefined, vscode.ConfigurationTarget.Global);
            vscode.window.showInformationMessage('Chrome Console MCP removed from Claude Code configuration.');
            return true;
        }
        catch (error) {
            console.error('Failed to remove from Claude Desktop:', error);
            return false;
        }
    }
    /**
     * Check if Claude Code is configured with our MCP server
     */
    isConfiguredWithClaude() {
        try {
            const config = vscode.workspace.getConfiguration();
            // Check various possible MCP configuration locations
            const claudeCodeConfig = config.get('claude-code.mcpServers');
            const copilotConfig = config.get('github.copilot.mcp.servers');
            const mcpConfig = config.get('mcp.servers');
            return !!((claudeCodeConfig && claudeCodeConfig['chrome-console-mcp']) ||
                (copilotConfig && copilotConfig['chrome-console-mcp']) ||
                (mcpConfig && mcpConfig['chrome-console-mcp']));
        }
        catch (error) {
            return false;
        }
    }
    /**
     * Generate manual configuration instructions
     */
    getManualConfigInstructions() {
        const serverPath = this.getMcpServerExecutablePath();
        return `
# Manual MCP Configuration

## For Claude Code (MCP Agent in VS Code):

The extension auto-configures VS Code settings, but you can also add manually:

\`\`\`json
{
  "claude-code.mcpServers": {
    "chrome-console-mcp": {
      "command": "node",
      "args": ["${serverPath}"],
      "env": {
        "CHROME_DEBUG_PORT": "9222"
      }
    }
  }
}
\`\`\`

## For GitHub Copilot with MCP:

Add to your VS Code settings.json:

\`\`\`json
{
  "github.copilot.mcp.servers": {
    "chrome-console-mcp": {
      "command": "node",
      "args": ["${serverPath}"],
      "env": {
        "CHROME_DEBUG_PORT": "9222"
      }
    }
  }
}
\`\`\`

## Available MCP Tools:

Once configured, these tools will be available to your AI assistant:

- **get_console_events**: Get console messages (log, warn, error)
- **get_error_events**: Get JavaScript errors and exceptions  
- **get_network_events**: Get network requests and responses
- **search_events**: Search through all captured events
- **get_event_stats**: Get statistics of captured events
- **clear_events**: Clear the event history
- **start_capture**: Start capturing Chrome events
- **stop_capture**: Stop capturing Chrome events

## Usage Example:

Ask your AI assistant:
- "What console errors have been captured recently?"
- "Show me the network requests from the last few minutes"
- "Search for API calls in the captured events"
`;
    }
    /**
     * Get the path to our MCP server executable
     */
    getMcpServerExecutablePath() {
        // In production, this would be bundled with the extension
        // For development, it's in the sibling mcp-server directory
        const extensionPath = vscode.extensions.getExtension('consolemcp.chrome-console-mcp-extension')?.extensionPath;
        if (extensionPath) {
            // Try bundled version first
            const bundledPath = path.join(extensionPath, 'mcp-server', 'build', 'index.js');
            if (fs.existsSync(bundledPath)) {
                return bundledPath;
            }
            // Try relative path (development)
            const devPath = path.join(path.dirname(extensionPath), 'mcp-server', 'build', 'index.js');
            if (fs.existsSync(devPath)) {
                return devPath;
            }
        }
        // Fallback to current workspace
        const workspacePath = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
        if (workspacePath) {
            return path.join(workspacePath, 'mcp-server', 'build', 'index.js');
        }
        throw new Error('MCP server executable not found');
    }
    /**
     * Show configuration status and options
     */
    async showConfigurationStatus() {
        const isConfigured = this.isConfiguredWithClaude();
        const serverPath = this.getMcpServerExecutablePath();
        const status = `
Chrome Console MCP Configuration Status:

🔧 **Server Path**: ${serverPath}
${fs.existsSync(serverPath) ? '✅' : '❌'} Server executable exists

🤖 **Claude Code (MCP Agent)**: ${isConfigured ? '✅ Configured' : '❌ Not configured'}

📋 **Available Tools**: 8 MCP tools ready
   • get_console_events
   • get_error_events  
   • get_network_events
   • search_events
   • get_event_stats
   • clear_events
   • start_capture
   • stop_capture

${!isConfigured ? '⚠️  Configure Claude Code to access these tools from the MCP agent' : '🎉 Ready to use with Claude Code MCP agent!'}
`;
        const options = isConfigured
            ? ['Remove from Claude Code', 'Show Manual Instructions', 'Open Settings']
            : ['Configure Claude Code', 'Show Manual Instructions'];
        const selection = await vscode.window.showInformationMessage(status, ...options);
        switch (selection) {
            case 'Configure Claude Code':
                await this.configureClaudeCode();
                break;
            case 'Remove from Claude Code':
                await this.removeFromClaudeCode();
                break;
            case 'Show Manual Instructions':
                const doc = await vscode.workspace.openTextDocument({
                    content: this.getManualConfigInstructions(),
                    language: 'markdown'
                });
                await vscode.window.showTextDocument(doc);
                break;
            case 'Open Settings':
                await vscode.commands.executeCommand('workbench.action.openSettings', 'claude-code.mcpServers');
                break;
        }
    }
}
exports.McpConfigManager = McpConfigManager;
//# sourceMappingURL=mcpConfigManager.js.map