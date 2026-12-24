import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { ShifaulApiClient, UpstreamApiError } from "../lib/api-client.js";
import { asErrorResult, asTextResult, excerpt } from "../lib/format.js";

interface ApiEnvelope<T> {
	success?: boolean;
	message?: string;
	data?: T;
	pagination?: unknown;
}

function pickData<T>(payload: unknown): { data: T | unknown; pagination?: unknown } {
	if (payload && typeof payload === "object" && "data" in (payload as Record<string, unknown>)) {
		const env = payload as ApiEnvelope<T>;
		return { data: env.data, pagination: env.pagination };
	}
	return { data: payload };
}

function postUrl(siteUrl: string, post: Record<string, unknown>): string | undefined {
	const slug = typeof post.slug === "string" ? post.slug : undefined;
	if (!slug) return undefined;
	return `${siteUrl}/blog/${slug}`;
}

function summarizePost(post: Record<string, unknown>, siteUrl: string) {
	return {
		id: post.id,
		slug: post.slug,
		title: post.title,
		thumbnail: post.thumbnail,
		tags: post.tags,
		authorName: post.authorName,
		published: post.published,
		reactions: post.reactions,
		views: post.views,
		url: postUrl(siteUrl, post),
		excerpt: excerpt(typeof post.content === "string" ? post.content : "", 280),
		createdAt: post.createdAt,
		updatedAt: post.updatedAt,
	};
}

export function registerBlogTools(
	server: McpServer,
	api: ShifaulApiClient,
	siteUrl: string,
): void {
	server.registerTool(
		"search_blog_posts",
		{
			title: "Search Blog Posts",
			description:
				"Search and list published public blog posts from shifaul.dev. Returns summaries with slugs/URLs. Read-only.",
			inputSchema: z.object({
				query: z.string().optional().describe("Free-text search query"),
				page: z.number().int().min(1).optional().describe("Page number (default: API default)"),
				limit: z.number().int().min(1).max(50).optional().describe("Items per page (max 50)"),
				sortBy: z.string().optional().describe("Sort field supported by API (e.g. createdAt, views, reactions)"),
				sortOrder: z.enum(["asc", "desc"]).optional().describe("Sort direction"),
			}),
			annotations: {
				readOnlyHint: true,
				destructiveHint: false,
				idempotentHint: true,
				openWorldHint: true,
			},
		},
		async ({ query, page, limit, sortBy, sortOrder }) => {
			try {
				const payload = await api.get<unknown>("/blog-posts/public/blog-posts", {
					search: query,
					page,
					limit,
					sortBy,
					sortOrder,
				});
				const { data, pagination } = pickData<unknown>(payload);
				const items = Array.isArray(data) ? data : [];
				const posts = items
					.filter((p): p is Record<string, unknown> => !!p && typeof p === "object")
					.map((p) => summarizePost(p, siteUrl));

				return asTextResult({
					query: query ?? null,
					count: posts.length,
					pagination: pagination ?? null,
					posts,
				});
			} catch (err) {
				if (err instanceof UpstreamApiError) {
					return asErrorResult(err.message, { status: err.status });
				}
				return asErrorResult(err instanceof Error ? err.message : "Failed to search blog posts");
			}
		},
	);

	server.registerTool(
		"get_blog_post",
		{
			title: "Get Blog Post",
			description:
				"Get a single published public blog post by slug (preferred) or id from shifaul.dev. Read-only; content may be truncated for large posts.",
			inputSchema: z.object({
				slug: z.string().min(1).optional().describe("Blog post slug (preferred)"),
				id: z.string().min(1).optional().describe("Blog post id (used if slug is not provided)"),
			}),
			annotations: {
				readOnlyHint: true,
				destructiveHint: false,
				idempotentHint: true,
				openWorldHint: true,
			},
		},
		async ({ slug, id }) => {
			if (!slug && !id) {
				return asErrorResult("Provide either 'slug' or 'id'.");
			}

			try {
				const path = slug
					? `/blog-posts/public/blog-posts/slug/${encodeURIComponent(slug)}`
					: `/blog-posts/public/blog-posts/${encodeURIComponent(id as string)}`;
				const payload = await api.get<unknown>(path);
				const { data } = pickData<unknown>(payload);
				if (!data || typeof data !== "object" || Array.isArray(data)) {
					return asErrorResult("Blog post not found or unexpected response shape.");
				}
				const post = data as Record<string, unknown>;
				const content = typeof post.content === "string" ? post.content : "";
				return asTextResult({
					post: {
						...post,
						url: postUrl(siteUrl, post),
						content_excerpt: excerpt(content, 4000),
						content_length: content.length,
					},
				});
			} catch (err) {
				if (err instanceof UpstreamApiError) {
					return asErrorResult(err.message, { status: err.status });
				}
				return asErrorResult(err instanceof Error ? err.message : "Failed to get blog post");
			}
		},
	);
}
