import { McpServer } from "@modelcontextprotocol/server";
import type { AppConfig } from "./lib/env.js";
import { registerAllTools } from "./tools/index.js";

export function createServer(config: AppConfig): McpServer {
	const server = new McpServer({
		name: "shifaul-dev-mcp",
		version: "0.2.0",
	});

	registerAllTools(server, config);
	return server;
}
