import { createMcpHandler } from "agents/mcp/server";
import { getConfig, type WorkerEnv } from "./lib/env.js";
import { createServer } from "./server.js";

function unauthorized(): Response {
	return new Response(JSON.stringify({ error: "Unauthorized" }), {
		status: 401,
		headers: { "content-type": "application/json; charset=utf-8" },
	});
}

export default {
	async fetch(request: Request, env: WorkerEnv, ctx: ExecutionContext): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname === "/health" && request.method === "GET") {
			return Response.json({
				ok: true,
				service: "shifaul-dev-mcp",
				runtime: "cloudflare-workers",
				transport: "streamable-http",
				path: "/mcp",
			});
		}

		const config = getConfig(env);

		// Simple shared-secret protection for public deployments. For OAuth-based
		// MCP auth, wrap the handler with @cloudflare/workers-oauth-provider's
		// OAuthResourceServer (see Cloudflare Agents MCP authorization docs).
		if (config.authToken && request.method !== "OPTIONS") {
			const auth = request.headers.get("authorization");
			const token = auth?.startsWith("Bearer ") ? auth.slice("Bearer ".length).trim() : "";
			if (token !== config.authToken) {
				return unauthorized();
			}
		}

		const handler = createMcpHandler(() => createServer(config));
		return handler(request, env, ctx);
	},
} satisfies ExportedHandler<WorkerEnv>;
