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
exports.ConfigurationWebview = void 0;
const vscode = __importStar(require("vscode"));
class ConfigurationWebview {
    static currentPanel;
    _panel;
    _disposables = [];
    static createOrShow(extensionUri) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;
        if (ConfigurationWebview.currentPanel) {
            ConfigurationWebview.currentPanel._panel.reveal(column);
            return;
        }
        const panel = vscode.window.createWebviewPanel('chromeConsoleMcpConfig', 'Chrome Console MCP Configuration', column || vscode.ViewColumn.One, {
            enableScripts: true,
            localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'media')]
        });
        ConfigurationWebview.currentPanel = new ConfigurationWebview(panel, extensionUri);
    }
    constructor(panel, extensionUri) {
        this._panel = panel;
        this._update();
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
        this._panel.webview.onDidReceiveMessage(message => {
            switch (message.command) {
                case 'saveConfig':
                    this._saveConfiguration(message.config);
                    return;
                case 'testConnection':
                    this._testConnection(message.port);
                    return;
            }
        }, null, this._disposables);
    }
    async _saveConfiguration(config) {
        const vsConfig = vscode.workspace.getConfiguration('chrome-console-mcp');
        try {
            await vsConfig.update('chromeDebugPort', config.chromeDebugPort, vscode.ConfigurationTarget.Global);
            await vsConfig.update('autoStart', config.autoStart, vscode.ConfigurationTarget.Global);
            await vsConfig.update('chromePath', config.chromePath, vscode.ConfigurationTarget.Global);
            await vsConfig.update('showNotifications', config.showNotifications, vscode.ConfigurationTarget.Global);
            await vsConfig.update('eventFilters', config.eventFilters, vscode.ConfigurationTarget.Global);
            this._panel.webview.postMessage({ command: 'configSaved', success: true });
            vscode.window.showInformationMessage('Configuration saved successfully!');
        }
        catch (error) {
            this._panel.webview.postMessage({ command: 'configSaved', success: false, error: error });
            vscode.window.showErrorMessage(`Failed to save configuration: ${error}`);
        }
    }
    async _testConnection(port) {
        try {
            // Simple test to see if Chrome is running on the specified port
            const response = await fetch(`http://localhost:${port}/json/version`);
            const success = response.ok;
            this._panel.webview.postMessage({
                command: 'connectionTested',
                success,
                message: success ? 'Connection successful!' : 'Chrome not found on this port'
            });
        }
        catch (error) {
            this._panel.webview.postMessage({
                command: 'connectionTested',
                success: false,
                message: `Connection failed: ${error}`
            });
        }
    }
    _update() {
        this._panel.webview.html = this._getHtmlForWebview();
    }
    _getHtmlForWebview() {
        const config = vscode.workspace.getConfiguration('chrome-console-mcp');
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Chrome Console MCP Configuration</title>
    <style>
        body {
            font-family: var(--vscode-font-family);
            font-size: var(--vscode-font-size);
            color: var(--vscode-foreground);
            background-color: var(--vscode-editor-background);
            padding: 20px;
            line-height: 1.6;
        }
        .form-group {
            margin-bottom: 20px;
        }
        label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
        }
        input, select {
            width: 100%;
            padding: 8px;
            border: 1px solid var(--vscode-input-border);
            background-color: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            font-family: inherit;
            font-size: inherit;
        }
        input[type="checkbox"] {
            width: auto;
            margin-right: 8px;
        }
        button {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 10px 20px;
            cursor: pointer;
            margin-right: 10px;
            font-family: inherit;
        }
        button:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        .button-secondary {
            background-color: var(--vscode-button-secondaryBackground);
            color: var(--vscode-button-secondaryForeground);
        }
        .button-secondary:hover {
            background-color: var(--vscode-button-secondaryHoverBackground);
        }
        .description {
            font-size: 0.9em;
            color: var(--vscode-descriptionForeground);
            margin-top: 4px;
        }
        .section {
            border: 1px solid var(--vscode-panel-border);
            padding: 15px;
            margin-bottom: 20px;
            border-radius: 4px;
        }
        .section h3 {
            margin-top: 0;
            color: var(--vscode-foreground);
        }
        .status {
            padding: 10px;
            margin: 10px 0;
            border-radius: 4px;
        }
        .status.success {
            background-color: var(--vscode-editorInfo-background);
            color: var(--vscode-editorInfo-foreground);
        }
        .status.error {
            background-color: var(--vscode-editorError-background);
            color: var(--vscode-editorError-foreground);
        }
    </style>
</head>
<body>
    <h1>Chrome Console MCP Configuration</h1>
    
    <div class="section">
        <h3>Chrome Settings</h3>
        
        <div class="form-group">
            <label for="chromeDebugPort">Chrome Debug Port</label>
            <input type="number" id="chromeDebugPort" value="${config.get('chromeDebugPort', 9222)}" min="1000" max="65535">
            <div class="description">Port number for Chrome remote debugging (default: 9222)</div>
        </div>
        
        <div class="form-group">
            <label for="chromePath">Chrome Executable Path (Optional)</label>
            <input type="text" id="chromePath" value="${config.get('chromePath', '')}" placeholder="Leave empty for auto-detection">
            <div class="description">Full path to Chrome executable. Leave empty to auto-detect.</div>
        </div>
        
        <button class="button-secondary" onclick="testConnection()">Test Chrome Connection</button>
        <div id="connectionStatus"></div>
    </div>
    
    <div class="section">
        <h3>Capture Settings</h3>
        
        <div class="form-group">
            <label>
                <input type="checkbox" id="autoStart" ${config.get('autoStart', false) ? 'checked' : ''}>
                Auto-start capture when VS Code opens
            </label>
        </div>
        
        <div class="form-group">
            <label>
                <input type="checkbox" id="showNotifications" ${config.get('showNotifications', true) ? 'checked' : ''}>
                Show notifications for capture events
            </label>
        </div>
    </div>
    
    <div class="section">
        <h3>Event Filters</h3>
        <div class="description">Choose which types of events to capture:</div>
        
        <div class="form-group">
            <label>
                <input type="checkbox" id="filterConsole" ${config.get('eventFilters.console', true) ? 'checked' : ''}>
                Console messages (log, warn, error, info)
            </label>
        </div>
        
        <div class="form-group">
            <label>
                <input type="checkbox" id="filterNetwork" ${config.get('eventFilters.network', true) ? 'checked' : ''}>
                Network requests and responses
            </label>
        </div>
        
        <div class="form-group">
            <label>
                <input type="checkbox" id="filterError" ${config.get('eventFilters.error', true) ? 'checked' : ''}>
                JavaScript errors and exceptions
            </label>
        </div>
        
        <div class="form-group">
            <label>
                <input type="checkbox" id="filterPage" ${config.get('eventFilters.page', true) ? 'checked' : ''}>
                Page navigation and lifecycle events
            </label>
        </div>
    </div>
    
    <div>
        <button onclick="saveConfiguration()">Save Configuration</button>
        <button class="button-secondary" onclick="resetToDefaults()">Reset to Defaults</button>
    </div>
    
    <div id="saveStatus"></div>

    <script>
        const vscode = acquireVsCodeApi();
        
        function saveConfiguration() {
            const config = {
                chromeDebugPort: parseInt(document.getElementById('chromeDebugPort').value),
                chromePath: document.getElementById('chromePath').value,
                autoStart: document.getElementById('autoStart').checked,
                showNotifications: document.getElementById('showNotifications').checked,
                eventFilters: {
                    console: document.getElementById('filterConsole').checked,
                    network: document.getElementById('filterNetwork').checked,
                    error: document.getElementById('filterError').checked,
                    page: document.getElementById('filterPage').checked
                }
            };
            
            vscode.postMessage({
                command: 'saveConfig',
                config: config
            });
        }
        
        function testConnection() {
            const port = parseInt(document.getElementById('chromeDebugPort').value);
            vscode.postMessage({
                command: 'testConnection',
                port: port
            });
        }
        
        function resetToDefaults() {
            document.getElementById('chromeDebugPort').value = '9222';
            document.getElementById('chromePath').value = '';
            document.getElementById('autoStart').checked = false;
            document.getElementById('showNotifications').checked = true;
            document.getElementById('filterConsole').checked = true;
            document.getElementById('filterNetwork').checked = true;
            document.getElementById('filterError').checked = true;
            document.getElementById('filterPage').checked = true;
        }
        
        // Handle messages from the extension
        window.addEventListener('message', event => {
            const message = event.data;
            
            switch (message.command) {
                case 'configSaved':
                    const saveStatus = document.getElementById('saveStatus');
                    if (message.success) {
                        saveStatus.innerHTML = '<div class="status success">Configuration saved successfully!</div>';
                    } else {
                        saveStatus.innerHTML = '<div class="status error">Failed to save configuration: ' + message.error + '</div>';
                    }
                    setTimeout(() => saveStatus.innerHTML = '', 5000);
                    break;
                    
                case 'connectionTested':
                    const connectionStatus = document.getElementById('connectionStatus');
                    if (message.success) {
                        connectionStatus.innerHTML = '<div class="status success">' + message.message + '</div>';
                    } else {
                        connectionStatus.innerHTML = '<div class="status error">' + message.message + '</div>';
                    }
                    setTimeout(() => connectionStatus.innerHTML = '', 10000);
                    break;
            }
        });
    </script>
</body>
</html>`;
    }
    dispose() {
        ConfigurationWebview.currentPanel = undefined;
        this._panel.dispose();
        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }
}
exports.ConfigurationWebview = ConfigurationWebview;
// Simple fetch implementation for the webview context
async function fetch(url) {
    const http = require('http');
    const https = require('https');
    const { URL } = require('url');
    return new Promise((resolve, reject) => {
        const parsedUrl = new URL(url);
        const protocol = parsedUrl.protocol === 'https:' ? https : http;
        const request = protocol.get(url, (response) => {
            resolve({
                ok: response.statusCode >= 200 && response.statusCode < 300
            });
        });
        request.on('error', reject);
        request.setTimeout(5000, () => {
            request.destroy();
            reject(new Error('Request timeout'));
        });
    });
}
//# sourceMappingURL=configurationWebview.js.map