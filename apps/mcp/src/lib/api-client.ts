export interface ApiClientOptions {
	baseUrl: string;
	timeoutMs: number;
}

export interface ApiErrorShape {
	status: number;
	message: string;
	details?: unknown;
}

export class UpstreamApiError extends Error {
	status: number;
	details?: unknown;

	constructor(shape: ApiErrorShape) {
		super(shape.message);
		this.name = "UpstreamApiError";
		this.status = shape.status;
		this.details = shape.details;
	}
}

async function readJsonSafe(res: Response): Promise<unknown> {
	const text = await res.text();
	if (!text) return null;
	try {
		return JSON.parse(text);
	} catch {
		return text;
	}
}

function extractMessage(payload: unknown, fallback: string): string {
	if (payload && typeof payload === "object") {
		const obj = payload as Record<string, unknown>;
		if (typeof obj.message === "string" && obj.message.trim()) return obj.message;
		if (Array.isArray(obj.message) && obj.message.length > 0) {
			return obj.message.map(String).join("; ");
		}
		if (typeof obj.error === "string" && obj.error.trim()) return obj.error;
	}
	if (typeof payload === "string" && payload.trim()) return payload.slice(0, 300);
	return fallback;
}

export class ShifaulApiClient {
	private readonly baseUrl: string;
	private readonly timeoutMs: number;

	constructor(options: ApiClientOptions) {
		this.baseUrl = options.baseUrl.replace(/\/+$/, "");
		this.timeoutMs = options.timeoutMs;
	}

	async get<T>(
		path: string,
		query?: Record<string, string | number | boolean | undefined | null>,
	): Promise<T> {
		const normalizedPath = path.startsWith("/") ? path : `/${path}`;
		const url = new URL(`${this.baseUrl}${normalizedPath}`);
		if (query) {
			for (const [key, value] of Object.entries(query)) {
				if (value === undefined || value === null || value === "") continue;
				url.searchParams.set(key, String(value));
			}
		}

		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), this.timeoutMs);
		try {
			const res = await fetch(url, {
				method: "GET",
				headers: { Accept: "application/json" },
				signal: controller.signal,
			});

			const payload = await readJsonSafe(res);
			if (!res.ok) {
				throw new UpstreamApiError({
					status: res.status,
					message: extractMessage(payload, `Upstream API error (${res.status})`),
					details: payload,
				});
			}
			return payload as T;
		} catch (err) {
			if (err instanceof UpstreamApiError) throw err;
			if (err instanceof Error && err.name === "AbortError") {
				throw new UpstreamApiError({
					status: 504,
					message: `Upstream API request timed out after ${this.timeoutMs}ms`,
				});
			}
			throw new UpstreamApiError({
				status: 502,
				message: err instanceof Error ? err.message : "Failed to reach upstream API",
			});
		} finally {
			clearTimeout(timer);
		}
	}

	async post<T>(path: string, body: unknown): Promise<T> {
		const normalizedPath = path.startsWith("/") ? path : `/${path}`;
		const url = `${this.baseUrl}${normalizedPath}`;

		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), this.timeoutMs);
		try {
			const res = await fetch(url, {
				method: "POST",
				headers: {
					Accept: "application/json",
					"Content-Type": "application/json",
				},
				body: JSON.stringify(body),
				signal: controller.signal,
			});

			const payload = await readJsonSafe(res);
			if (!res.ok) {
				throw new UpstreamApiError({
					status: res.status,
					message: extractMessage(payload, `Upstream API error (${res.status})`),
					details: payload,
				});
			}
			return payload as T;
		} catch (err) {
			if (err instanceof UpstreamApiError) throw err;
			if (err instanceof Error && err.name === "AbortError") {
				throw new UpstreamApiError({
					status: 504,
					message: `Upstream API request timed out after ${this.timeoutMs}ms`,
				});
			}
			throw new UpstreamApiError({
				status: 502,
				message: err instanceof Error ? err.message : "Failed to reach upstream API",
			});
		} finally {
			clearTimeout(timer);
		}
	}
}
