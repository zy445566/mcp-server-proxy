import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { Transport } from "@modelcontextprotocol/sdk/shared/transport";
import { RequestOptions } from "@modelcontextprotocol/sdk/shared/protocol";
import { ZodRawShape } from "zod";

/**
 * Registers all tools, resources, and prompts from a source MCP client to the target MCP server
 * 
 * @param mcpServer - The target MCP server to register components to
 * @param mcpProxyClient - The client connected to the source MCP server
 * @returns Promise that resolves when registration is complete
 */
async function registerServer(mcpServer: McpServer, mcpProxyClient: Client): Promise<void> {
    // Register tools
    try {
        const proxyTools = await mcpProxyClient.listTools();
        for (const tool of proxyTools.tools) {
            mcpServer.registerTool(tool.name, tool as ZodRawShape, async (params) => {
                return await mcpProxyClient.callTool({
                    name: tool.name,
                    arguments: params,
                });
            });
        }
        console.error(`Registered ${proxyTools.tools.length} tools from proxy client`);
    } catch (error) {
        console.error(`Failed to register tools: ${error instanceof Error ? error.message : String(error)}`);
    }

    // Register resources
    try {
        const proxyResources = await mcpProxyClient.listResources();
        for (const resource of proxyResources.resources) {
            mcpServer.registerResource(resource.name, resource.uri, resource._meta, async (params) => {
                return await mcpProxyClient.readResource({
                    uri: resource.uri,
                    _meta: resource._meta,
                    arguments: params,
                });
            });
        }
        console.error(`Registered ${proxyResources.resources.length} resources from proxy client`);
    } catch (error) {
        console.error(`Failed to register resources: ${error instanceof Error ? error.message : String(error)}`);
    }

    // Register prompts
    try {
        const proxyPrompts = await mcpProxyClient.listPrompts();
        for (const prompt of proxyPrompts.prompts) {
            mcpServer.registerPrompt(prompt.name, prompt, async (params) => {
                return await mcpProxyClient.getPrompt({
                    name: prompt.name,
                    arguments: params,
                });
            });
        }
        console.error(`Registered ${proxyPrompts.prompts.length} prompts from proxy client`);
    } catch (error) {
        console.error(`Failed to register prompts: ${error instanceof Error ? error.message : String(error)}`);
    }
}


/**
 * Connects to a source MCP server and registers all its components to the target MCP server
 * 
 * @param mcpServer - The target MCP server to register components to
 * @param proxyTransport - Transport to connect to the source MCP server
 * @param proxyOptions - Optional request options for the connection
 * @returns Promise resolving to the updated MCP server
 */
export async function proxyMcp(
    mcpServer: McpServer, 
    proxyTransport: Transport, 
    proxyOptions?: RequestOptions
): Promise<McpServer> {
    if (!mcpServer) {
        throw new Error('mcpServer is required');
    }
    
    if (!proxyTransport) {
        throw new Error('proxyTransport is required');
    }
    
    const mcpProxyClient = new Client({ 
        name: "mcp-proxy-cli", 
        version: "1.0.0" 
    });
    
    try {
        await mcpProxyClient.connect(proxyTransport, proxyOptions);
        await registerServer(mcpServer, mcpProxyClient);
        return mcpServer;
    } catch (error) {
        console.error(`Failed to proxy MCP server: ${error instanceof Error ? error.message : String(error)}`);
        throw error;
    }
}