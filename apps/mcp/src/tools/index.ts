import type { McpServer } from "@modelcontextprotocol/server";
import { ShifaulApiClient } from "../lib/api-client.js";
import type { AppConfig } from "../lib/env.js";
import { registerBlogTools } from "./blog.js";
import { registerContactTools } from "./contact.js";
import { registerProfileTools } from "./profile.js";
import { registerProjectTools } from "./projects.js";

export function registerAllTools(server: McpServer, config: AppConfig): void {
	const api = new ShifaulApiClient({
		baseUrl: config.apiBaseUrl,
		timeoutMs: config.apiTimeoutMs,
	});

	registerProfileTools(server, config.siteUrl);
	registerProjectTools(server, api, config.siteUrl);
	registerBlogTools(server, api, config.siteUrl);
	registerContactTools(server, api);
}
