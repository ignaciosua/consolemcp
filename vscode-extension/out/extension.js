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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const mcpManager_1 = require("./mcpManager");
const chromeManager_1 = require("./chromeManager");
const configurationWebview_1 = require("./webviews/configurationWebview");
const mcpConfigManager_1 = require("./mcpConfigManager");
let mcpManager;
let chromeManager;
let mcpConfigManager;
let statusBarItem;
let extensionContext;
function activate(context) {
    console.log('Chrome Console MCP extension is being activated...');
    vscode.window.showInformationMessage('Chrome Console MCP: Extension activating...');
    mcpManager = new mcpManager_1.McpManager(context);
    chromeManager = new chromeManager_1.ChromeManager();
    mcpConfigManager = new mcpConfigManager_1.McpConfigManager();
    extensionContext = context;
    console.log('Chrome Console MCP extension activated!');
    vscode.window.showInformationMessage('Chrome Console MCP: Extension activated successfully!');
    // Create status bar item
    statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBarItem.command = 'chrome-console-mcp.showStats';
    updateStatusBar('stopped');
    statusBarItem.show();
    context.subscriptions.push(statusBarItem);
    // Register commands
    const commands = [
        vscode.commands.registerCommand('chrome-console-mcp.start', startCapture),
        vscode.commands.registerCommand('chrome-console-mcp.stop', stopCapture),
        vscode.commands.registerCommand('chrome-console-mcp.restart', restartCapture),
        vscode.commands.registerCommand('chrome-console-mcp.configure', openConfiguration),
        vscode.commands.registerCommand('chrome-console-mcp.showStats', showEventStats),
        vscode.commands.registerCommand('chrome-console-mcp.openChrome', openChromeWithDebug),
        vscode.commands.registerCommand('chrome-console-mcp.configureMcp', configureMcpClient),
        vscode.commands.registerCommand('chrome-console-mcp.mcpStatus', showMcpStatus)
    ];
    commands.forEach(command => context.subscriptions.push(command));
    // Set context for when capturing
    vscode.commands.executeCommand('setContext', 'chrome-console-mcp.capturing', false);
    // Auto-start if configured
    const config = vscode.workspace.getConfiguration('chrome-console-mcp');
    if (config.get('autoStart')) {
        startCapture();
    }
    // Check if MCP client needs configuration
    setTimeout(async () => {
        if (!mcpConfigManager.isConfiguredWithClaude()) {
            const selection = await vscode.window.showInformationMessage('Chrome Console MCP is installed! Would you like to configure it for Claude Code (MCP Agent) to access the MCP tools?', 'Configure Now', 'Show Status', 'Later');
            if (selection === 'Configure Now') {
                await configureMcpClient();
            }
            else if (selection === 'Show Status') {
                await showMcpStatus();
            }
        }
    }, 2000);
}
function deactivate() {
    console.log('Chrome Console MCP extension is being deactivated');
    if (mcpManager) {
        mcpManager.stop();
    }
}
async function startCapture() {
    console.log('🎯 Starting Chrome Console Capture...');
    vscode.window.showInformationMessage('Starting Chrome Console Capture...');
    try {
        const config = vscode.workspace.getConfiguration('chrome-console-mcp');
        const port = config.get('chromeDebugPort', 9222);
        // Check if Chrome is running with debug port
        const chromeRunning = await chromeManager.isChromeRunning(port);
        if (!chromeRunning) {
            const action = await vscode.window.showWarningMessage(`Chrome is not running with debug port ${port}. Would you like me to start Chrome with debugging enabled?`, 'Yes', 'No', 'Configure Port');
            if (action === 'Yes') {
                await openChromeWithDebug();
            }
            else if (action === 'Configure Port') {
                await openConfiguration();
                return;
            }
            else {
                return;
            }
        }
        updateStatusBar('starting');
        const success = await mcpManager.start(port);
        if (success) {
            updateStatusBar('capturing');
            vscode.commands.executeCommand('setContext', 'chrome-console-mcp.capturing', true);
            if (config.get('showNotifications')) {
                vscode.window.showInformationMessage('Chrome Console MCP capture started successfully!');
            }
        }
        else {
            updateStatusBar('error');
            vscode.window.showErrorMessage('Failed to start Chrome Console MCP capture');
        }
    }
    catch (error) {
        console.error('Error starting capture:', error);
        updateStatusBar('error');
        vscode.window.showErrorMessage(`Failed to start capture: ${error}`);
    }
}
async function stopCapture() {
    try {
        updateStatusBar('stopping');
        const success = await mcpManager.stop();
        if (success) {
            updateStatusBar('stopped');
            vscode.commands.executeCommand('setContext', 'chrome-console-mcp.capturing', false);
            const config = vscode.workspace.getConfiguration('chrome-console-mcp');
            if (config.get('showNotifications')) {
                vscode.window.showInformationMessage('Chrome Console MCP capture stopped');
            }
        }
        else {
            updateStatusBar('error');
            vscode.window.showErrorMessage('Failed to stop Chrome Console MCP capture');
        }
    }
    catch (error) {
        console.error('Error stopping capture:', error);
        updateStatusBar('error');
        vscode.window.showErrorMessage(`Failed to stop capture: ${error}`);
    }
}
async function restartCapture() {
    await stopCapture();
    // Wait a moment before restarting
    setTimeout(() => startCapture(), 1000);
}
async function openConfiguration() {
    // Open custom configuration webview instead of standard settings
    configurationWebview_1.ConfigurationWebview.createOrShow(vscode.Uri.file(extensionContext.extensionPath));
}
async function showEventStats() {
    try {
        const stats = await mcpManager.getEventStats();
        if (stats) {
            const message = `Chrome Console MCP Stats:\n\nConsole: ${stats.console || 0}\nNetwork: ${stats.network || 0}\nErrors: ${stats.errors || 0}\nPage Events: ${stats.page || 0}\n\nTotal: ${(stats.console || 0) + (stats.network || 0) + (stats.errors || 0) + (stats.page || 0)}`;
            vscode.window.showInformationMessage(message);
        }
        else {
            vscode.window.showInformationMessage('No capture statistics available. Start capture first.');
        }
    }
    catch (error) {
        vscode.window.showErrorMessage(`Failed to get stats: ${error}`);
    }
}
async function openChromeWithDebug() {
    try {
        const config = vscode.workspace.getConfiguration('chrome-console-mcp');
        const port = config.get('chromeDebugPort', 9222);
        const success = await chromeManager.launchChrome(port);
        if (success) {
            vscode.window.showInformationMessage(`Chrome launched with debug port ${port}`);
        }
        else {
            vscode.window.showErrorMessage('Failed to launch Chrome with debug port');
        }
    }
    catch (error) {
        vscode.window.showErrorMessage(`Failed to launch Chrome: ${error}`);
    }
}
async function configureMcpClient() {
    await mcpConfigManager.configureClaudeCode();
}
async function showMcpStatus() {
    await mcpConfigManager.showConfigurationStatus();
}
function updateStatusBar(status) {
    switch (status) {
        case 'stopped':
            statusBarItem.text = '$(debug-disconnect) MCP Stopped';
            statusBarItem.tooltip = 'Chrome Console MCP is stopped. Click to show stats.';
            statusBarItem.backgroundColor = undefined;
            break;
        case 'starting':
            statusBarItem.text = '$(loading~spin) MCP Starting...';
            statusBarItem.tooltip = 'Chrome Console MCP is starting up...';
            statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
            break;
        case 'capturing':
            statusBarItem.text = '$(debug-start) MCP Capturing';
            statusBarItem.tooltip = 'Chrome Console MCP is actively capturing events. Click to show stats.';
            statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.prominentBackground');
            break;
        case 'stopping':
            statusBarItem.text = '$(loading~spin) MCP Stopping...';
            statusBarItem.tooltip = 'Chrome Console MCP is stopping...';
            statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
            break;
        case 'error':
            statusBarItem.text = '$(error) MCP Error';
            statusBarItem.tooltip = 'Chrome Console MCP encountered an error. Click to show stats.';
            statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.errorBackground');
            break;
    }
}
//# sourceMappingURL=extension.js.map