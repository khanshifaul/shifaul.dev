const DEFAULT_MAX_CHARS = 12_000;

export function truncateText(text: string, maxChars = DEFAULT_MAX_CHARS): { text: string; truncated: boolean } {
	if (text.length <= maxChars) return { text, truncated: false };
	return {
		text: `${text.slice(0, maxChars)}\n\n[truncated: output exceeded ${maxChars} characters]`,
		truncated: true,
	};
}

export function toJsonText(value: unknown, maxChars = DEFAULT_MAX_CHARS): { text: string; truncated: boolean } {
	return truncateText(JSON.stringify(value, null, 2), maxChars);
}

export function asTextResult(value: unknown) {
	const { text } = toJsonText(value);
	return {
		content: [{ type: "text" as const, text }],
	};
}

export function asErrorResult(message: string, details?: unknown) {
	const payload: Record<string, unknown> = { error: message };
	if (details !== undefined) payload.details = details;
	return {
		isError: true,
		content: [{ type: "text" as const, text: JSON.stringify(payload, null, 2) }],
	};
}

export function stripHtml(input: string | null | undefined): string {
	if (!input) return "";
	return input.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function excerpt(input: string | null | undefined, maxLen = 240): string {
	const clean = stripHtml(input);
	if (clean.length <= maxLen) return clean;
	return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}
