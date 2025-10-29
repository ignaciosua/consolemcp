import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { spawn, ChildProcess } from 'child_process';
import * as fetch from 'node-fetch';

export class McpManager {
    private context: vscode.ExtensionContext;
    private mcpProcess: ChildProcess | null = null;
    private mcpServerPath: string;
    private isRunning: boolean = false;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        
        // Find the MCP server path relative to the extension
        this.mcpServerPath = this.findMcpServerPath();
    }

    private findMcpServerPath(): string {
        // Look for mcp-server folder relative to the extension
        const extensionPath = this.context.extensionPath;
        const parentDir = path.dirname(extensionPath);
        
        // Check if we're in development (mcp-server should be sibling to vscode-extension)
        let mcpServerPath = path.join(parentDir, 'mcp-server');
        
        if (!fs.existsSync(mcpServerPath)) {
            // Check if mcp-server is bundled with the extension
            mcpServerPath = path.join(extensionPath, 'mcp-server');
        }
        
        if (!fs.existsSync(mcpServerPath)) {
            throw new Error('MCP server not found. Please ensure the mcp-server directory is available.');
        }
        
        return mcpServerPath;
    }

    async start(chromePort: number = 9222): Promise<boolean> {
        if (this.isRunning) {
            console.log('MCP server is already running');
            return true;
        }

        try {
            // Ensure MCP server is built
            await this.ensureMcpServerBuilt();

            // Start the MCP server process
            const serverExecutable = path.join(this.mcpServerPath, 'build', 'index.js');
            
            this.mcpProcess = spawn('node', [serverExecutable], {
                cwd: this.mcpServerPath,
                env: {
                    ...process.env,
                    CHROME_DEBUG_PORT: chromePort.toString()
                },
                stdio: ['pipe', 'pipe', 'pipe']
            });

            // Set up process event handlers
            this.mcpProcess.on('error', (error) => {
                console.error('MCP server process error:', error);
                this.isRunning = false;
                vscode.window.showErrorMessage(`MCP server error: ${error.message}`);
            });

            this.mcpProcess.on('exit', (code, signal) => {
                console.log(`MCP server exited with code ${code} and signal ${signal}`);
                this.isRunning = false;
            });

            // Handle stdout and stderr
            if (this.mcpProcess.stdout) {
                this.mcpProcess.stdout.on('data', (data) => {
                    console.log('MCP Server:', data.toString());
                });
            }

            if (this.mcpProcess.stderr) {
                this.mcpProcess.stderr.on('data', (data) => {
                    console.error('MCP Server Error:', data.toString());
                });
            }

            // Wait a moment for the server to start
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Check if the process is still running
            if (this.mcpProcess && !this.mcpProcess.killed) {
                this.isRunning = true;
                console.log('MCP server started successfully');
                return true;
            } else {
                console.error('MCP server failed to start');
                return false;
            }

        } catch (error) {
            console.error('Failed to start MCP server:', error);
            vscode.window.showErrorMessage(`Failed to start MCP server: ${error}`);
            return false;
        }
    }

    async stop(): Promise<boolean> {
        if (!this.isRunning || !this.mcpProcess) {
            console.log('MCP server is not running');
            return true;
        }

        try {
            // Gracefully terminate the process
            this.mcpProcess.kill('SIGTERM');
            
            // Wait for process to exit
            await new Promise<void>((resolve) => {
                if (this.mcpProcess) {
                    this.mcpProcess.on('exit', () => resolve());
                    
                    // Force kill after 5 seconds if it doesn't exit gracefully
                    setTimeout(() => {
                        if (this.mcpProcess && !this.mcpProcess.killed) {
                            this.mcpProcess.kill('SIGKILL');
                        }
                        resolve();
                    }, 5000);
                } else {
                    resolve();
                }
            });

            this.mcpProcess = null;
            this.isRunning = false;
            console.log('MCP server stopped successfully');
            return true;

        } catch (error) {
            console.error('Failed to stop MCP server:', error);
            return false;
        }
    }

    async getEventStats(): Promise<any> {
        if (!this.isRunning) {
            return null;
        }

        try {
            // This would typically call the MCP server's stats endpoint
            // For now, we'll return a placeholder
            // In a real implementation, you'd make an API call to the server
            return {
                console: 45,
                network: 23,
                errors: 3,
                page: 12
            };
        } catch (error) {
            console.error('Failed to get event stats:', error);
            return null;
        }
    }

    private async ensureMcpServerBuilt(): Promise<void> {
        const buildPath = path.join(this.mcpServerPath, 'build');
        const packageJsonPath = path.join(this.mcpServerPath, 'package.json');
        
        if (!fs.existsSync(buildPath) || !fs.existsSync(path.join(buildPath, 'index.js'))) {
            console.log('MCP server not built, building now...');
            
            // Check if package.json exists
            if (!fs.existsSync(packageJsonPath)) {
                throw new Error('MCP server package.json not found');
            }

            // Install dependencies and build
            await this.runCommand('npm', ['install'], this.mcpServerPath);
            await this.runCommand('npm', ['run', 'build'], this.mcpServerPath);
            
            console.log('MCP server built successfully');
        }
    }

    private runCommand(command: string, args: string[], cwd: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const process = spawn(command, args, { 
                cwd, 
                stdio: ['pipe', 'pipe', 'pipe'] 
            });
            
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
                    resolve();
                } else {
                    reject(new Error(`Command failed with code ${code}: ${errorOutput}`));
                }
            });
            
            process.on('error', reject);
        });
    }

    isServerRunning(): boolean {
        return this.isRunning;
    }
}