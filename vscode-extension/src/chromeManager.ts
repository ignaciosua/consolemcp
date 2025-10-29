import * as vscode from 'vscode';
import { spawn, ChildProcess } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

export class ChromeManager {
    private chromeProcess: ChildProcess | null = null;

    /**
     * Check if Chrome is running with the specified debug port
     */
    async isChromeRunning(port: number = 9222): Promise<boolean> {
        try {
            const response = await fetch(`http://localhost:${port}/json/version`);
            return response.ok;
        } catch (error) {
            return false;
        }
    }

    /**
     * Launch Chrome with remote debugging enabled
     */
    async launchChrome(port: number = 9222): Promise<boolean> {
        try {
            const chromePath = await this.findChromePath();
            if (!chromePath) {
                vscode.window.showErrorMessage('Chrome executable not found. Please install Chrome or configure the path in settings.');
                return false;
            }

            // Check if Chrome is already running on this port
            if (await this.isChromeRunning(port)) {
                console.log(`Chrome is already running with debug port ${port}`);
                return true;
            }

            // Create user data directory for debugging session
            const userDataDir = path.join(os.tmpdir(), `chrome-console-mcp-${port}`);
            if (!fs.existsSync(userDataDir)) {
                fs.mkdirSync(userDataDir, { recursive: true });
            }

            // Chrome launch arguments
            const args = [
                `--remote-debugging-port=${port}`,
                `--user-data-dir=${userDataDir}`,
                '--no-first-run',
                '--no-default-browser-check',
                '--disable-background-timer-throttling',
                '--disable-renderer-backgrounding',
                '--disable-backgrounding-occluded-windows',
                '--disable-features=TranslateUI',
                '--disable-web-security', // For development purposes
                '--disable-features=VizDisplayCompositor'
            ];

            console.log(`Launching Chrome with: ${chromePath} ${args.join(' ')}`);

            this.chromeProcess = spawn(chromePath, args, {
                detached: true,
                stdio: 'ignore'
            });

            // Don't wait for Chrome to exit when our extension exits
            this.chromeProcess.unref();

            // Wait a moment for Chrome to start
            await new Promise(resolve => setTimeout(resolve, 3000));

            // Verify Chrome started successfully
            const isRunning = await this.isChromeRunning(port);
            if (isRunning) {
                console.log(`Chrome started successfully on port ${port}`);
                return true;
            } else {
                console.error('Chrome failed to start with debug port');
                return false;
            }

        } catch (error) {
            console.error('Failed to launch Chrome:', error);
            vscode.window.showErrorMessage(`Failed to launch Chrome: ${error}`);
            return false;
        }
    }

    /**
     * Find Chrome executable path
     */
    private async findChromePath(): Promise<string | null> {
        // Check user configuration first
        const config = vscode.workspace.getConfiguration('chrome-console-mcp');
        const configuredPath = config.get<string>('chromePath');
        
        if (configuredPath && fs.existsSync(configuredPath)) {
            return configuredPath;
        }

        // Auto-detect Chrome based on platform
        const platform = os.platform();
        const possiblePaths: string[] = [];

        switch (platform) {
            case 'win32':
                possiblePaths.push(
                    path.join(process.env.PROGRAMFILES || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
                    path.join(process.env['PROGRAMFILES(X86)'] || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
                    path.join(os.homedir(), 'AppData', 'Local', 'Google', 'Chrome', 'Application', 'chrome.exe')
                );
                break;

            case 'darwin':
                possiblePaths.push(
                    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
                    '/Applications/Chromium.app/Contents/MacOS/Chromium'
                );
                break;

            case 'linux':
                possiblePaths.push(
                    '/usr/bin/google-chrome',
                    '/usr/bin/google-chrome-stable',
                    '/usr/bin/chromium',
                    '/usr/bin/chromium-browser',
                    '/snap/bin/chromium',
                    '/usr/local/bin/chrome',
                    '/opt/google/chrome/chrome'
                );
                break;
        }

        // Check each possible path
        for (const chromePath of possiblePaths) {
            if (fs.existsSync(chromePath)) {
                console.log(`Found Chrome at: ${chromePath}`);
                return chromePath;
            }
        }

        // Try which/where command as fallback
        try {
            const command = platform === 'win32' ? 'where' : 'which';
            const chromeNames = platform === 'win32' 
                ? ['chrome.exe', 'google-chrome.exe'] 
                : ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];

            for (const chromeName of chromeNames) {
                try {
                    const result = await this.runCommand(command, [chromeName]);
                    if (result.trim()) {
                        const foundPath = result.trim().split('\n')[0];
                        if (fs.existsSync(foundPath)) {
                            console.log(`Found Chrome via ${command}: ${foundPath}`);
                            return foundPath;
                        }
                    }
                } catch (error) {
                    // Continue to next chrome name
                }
            }
        } catch (error) {
            console.log('Could not use which/where command to find Chrome');
        }

        console.error('Chrome executable not found in any standard location');
        return null;
    }

    private runCommand(command: string, args: string[]): Promise<string> {
        return new Promise((resolve, reject) => {
            const process = spawn(command, args, { stdio: 'pipe' });
            
            let output = '';
            let errorOutput = '';

            if (process.stdout) {
                process.stdout.on('data', (data) => {
                    output += data.toString();
                });
            }

            if (process.stderr) {
                process.stderr.on('data', (data) => {
                    errorOutput += data.toString();
                });
            }

            process.on('close', (code) => {
                if (code === 0) {
                    resolve(output);
                } else {
                    reject(new Error(`Command failed with code ${code}: ${errorOutput}`));
                }
            });

            process.on('error', reject);
        });
    }

    /**
     * Get Chrome tabs info
     */
    async getChromeTabs(port: number = 9222): Promise<any[]> {
        try {
            const response = await fetch(`http://localhost:${port}/json`);
            if (response.ok) {
                return await response.json();
            }
            return [];
        } catch (error) {
            console.error('Failed to get Chrome tabs:', error);
            return [];
        }
    }
}

// Simple fetch implementation for Node.js compatibility
async function fetch(url: string): Promise<any> {
    const http = require('http');
    const https = require('https');
    const { URL } = require('url');
    
    return new Promise((resolve, reject) => {
        const parsedUrl = new URL(url);
        const protocol = parsedUrl.protocol === 'https:' ? https : http;
        
        const request = protocol.get(url, (response: any) => {
            let data = '';
            
            response.on('data', (chunk: any) => {
                data += chunk;
            });
            
            response.on('end', () => {
                resolve({
                    ok: response.statusCode >= 200 && response.statusCode < 300,
                    status: response.statusCode,
                    json: () => Promise.resolve(JSON.parse(data)),
                    text: () => Promise.resolve(data)
                });
            });
        });
        
        request.on('error', reject);
        request.setTimeout(5000, () => {
            request.destroy();
            reject(new Error('Request timeout'));
        });
    });
}