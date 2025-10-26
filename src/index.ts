#!/usr/bin/env node

import { ChromeConsoleMCPServer } from './mcp/server.js';

/**
 * Main entry point for the Chrome Console MCP Server
 */
async function main() {
  const server = new ChromeConsoleMCPServer();

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    console.error('Received SIGINT, shutting down gracefully...');
    await server.close();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.error('Received SIGTERM, shutting down gracefully...');
    await server.close();
    process.exit(0);
  });

  try {
    await server.run();
    console.error('Chrome Console MCP Server started successfully');
  } catch (error) {
    console.error('Failed to start Chrome Console MCP Server:', error);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Unhandled error:', error);
  process.exit(1);
});