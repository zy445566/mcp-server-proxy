import { proxyMcp } from './index';
import {  McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

async function main() {
    const server = new McpServer({
        name: "mcp-proxy-server",
        version: "1.0.0",
    })
    const sseClientTransport1 = new SSEClientTransport(new URL("http://your-mcp-sse-url1/sse"))
    await proxyMcp(server, sseClientTransport1)
    const sseClientTransport2 = new SSEClientTransport(new URL("http://your-mcp-sse-url2/sse"))
    await proxyMcp(server, sseClientTransport2)
    const stdioServerTransport = new StdioServerTransport()
    server.connect(stdioServerTransport)
    console.error("MCP Proxy Server running on stdio");
}

main().catch(console.error);