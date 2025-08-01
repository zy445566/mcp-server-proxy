# mcp-server-proxy

A Node.js library for proxying and merging Model Context Protocol (MCP) servers.

## Installation

```bash
npm install mcp-server-proxy
```

## Features

- Proxy MCP server requests to another MCP server
- Merge multiple MCP servers into a single endpoint
- Automatically register tools, resources, and prompts from source servers

## Usage

### Basic Example

```typescript
import { proxyMcp } from 'mcp-server-proxy';
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

async function main() {
    // Create a new MCP server
    const server = new McpServer({
        name: "mcp-proxy-server",
        version: "1.0.0",
    })
    
    // Connect to first MCP server
    const sseClientTransport1 = new SSEClientTransport(new URL("http://your-mcp-sse-url1/sse"))
    await proxyMcp(server, sseClientTransport1)
    
    // Connect to second MCP server
    const sseClientTransport2 = new SSEClientTransport(new URL("http://your-mcp-sse-url2/sse"))
    await proxyMcp(server, sseClientTransport2)
    
    // Start the proxy server using stdio transport
    const stdioServerTransport = new StdioServerTransport()
    server.connect(stdioServerTransport)
    console.error("MCP Proxy Server running on stdio");
}

main().catch(console.error);
```

## API Reference

### proxyMcp(mcpServer, proxyTransport, proxyOptions?)

Registers all tools, resources, and prompts from a source MCP server to your target MCP server.

- **mcpServer**: The target MCP server instance
- **proxyTransport**: ClientTransport to connect to the source MCP server
- **proxyOptions**: Optional request options for the connection

Returns: Promise resolving to the updated MCP server

## License

MIT

