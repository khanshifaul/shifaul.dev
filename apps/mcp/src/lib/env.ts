export interface WorkerEnv {
	SHIFAUL_API_BASE_URL?: string;
	SHIFAUL_SITE_URL?: string;
	SHIFAUL_API_TIMEOUT_MS?: string;
	MCP_HTTP_AUTH_TOKEN?: string;
}

export interface AppConfig {
	apiBaseUrl: string;
	siteUrl: string;
	apiTimeoutMs: number;
	authToken?: string;
}

function normalizeBaseUrl(url: string): string {
	return url.replace(/\/+$/, "");
}

function parseTimeout(value: string | undefined, fallback: number): number {
	if (!value) return fallback;
	const n = Number(value);
	if (!Number.isFinite(n) || n <= 0) return fallback;
	return Math.floor(n);
}

export function getConfig(env: WorkerEnv): AppConfig {
	const authToken = env.MCP_HTTP_AUTH_TOKEN?.trim();
	return {
		apiBaseUrl: normalizeBaseUrl(
			env.SHIFAUL_API_BASE_URL?.trim() || "http://localhost:4000/api",
		),
		siteUrl: normalizeBaseUrl(env.SHIFAUL_SITE_URL?.trim() || "https://shifaul.dev"),
		apiTimeoutMs: parseTimeout(env.SHIFAUL_API_TIMEOUT_MS?.trim(), 10_000),
		authToken: authToken ? authToken : undefined,
	};
}
