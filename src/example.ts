import { proxyMcp } from './index';
import {  McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport  } from "@modelcontextprotocol/sdk/client/streamableHttp.js";


async function main() {
    // Create a new MCP server
    const server = new McpServer({
        name: "mcp-proxy-server",
        version: "1.0.0",
    })

    // Add mcp sse url to proxy
    const sseClientTransport = new SSEClientTransport(new URL("http://your-mcp-sse-url/sse"))
    await proxyMcp(server, sseClientTransport)

    // Add stdio mcp server to proxy
    const stdioClientTransport = new StdioClientTransport({
        command:"node",
        args: ["dist/example.js"],
    })
    await proxyMcp(server, stdioClientTransport)

    // Add streamable http mcp server to proxy
    const streamableHTTPClientTransport = new StreamableHTTPClientTransport(new URL("http://your-mcp-http-url"))
    await proxyMcp(server, streamableHTTPClientTransport)

    //  Start the proxy server using stdio transport
    const stdioServerTransport = new StdioServerTransport()
    server.connect(stdioServerTransport)
    console.error("MCP Proxy Server running on stdio");
}

main().catch(console.error);