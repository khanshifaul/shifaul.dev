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

function projectUrl(siteUrl: string, project: Record<string, unknown>): string | undefined {
	const slug = typeof project.slug === "string" ? project.slug : undefined;
	if (!slug) return undefined;
	return `${siteUrl}/portfolio/${slug}`;
}

function summarizeProject(project: Record<string, unknown>, siteUrl: string) {
	return {
		id: project.id,
		slug: project.slug,
		title: project.title,
		subtitle: project.subtitle,
		client: project.client,
		services: project.services,
		technologies: project.technologies,
		website: project.website,
		thumbnail: project.thumbnail,
		tags: project.tags,
		published: project.published,
		url: projectUrl(siteUrl, project),
		summary: excerpt(
			typeof project.about === "string"
				? project.about
				: typeof project.goal === "string"
					? project.goal
					: "",
			280,
		),
		createdAt: project.createdAt,
		updatedAt: project.updatedAt,
	};
}

export function registerProjectTools(
	server: McpServer,
	api: ShifaulApiClient,
	siteUrl: string,
): void {
	server.registerTool(
		"search_projects",
		{
			title: "Search Projects",
			description:
				"Search and list published public portfolio projects from shifaul.dev. Returns summaries with slugs/URLs. Read-only.",
			inputSchema: z.object({
				query: z.string().optional().describe("Free-text search query"),
				page: z.number().int().min(1).optional().describe("Page number (default: API default)"),
				limit: z.number().int().min(1).max(50).optional().describe("Items per page (max 50)"),
				client: z.string().optional().describe("Filter by client name"),
				sortBy: z.string().optional().describe("Sort field supported by API (e.g. createdAt, title)"),
				sortOrder: z.enum(["asc", "desc"]).optional().describe("Sort direction"),
			}),
			annotations: {
				readOnlyHint: true,
				destructiveHint: false,
				idempotentHint: true,
				openWorldHint: true,
			},
		},
		async ({ query, page, limit, client, sortBy, sortOrder }) => {
			try {
				const payload = await api.get<unknown>("/projects/public/projects", {
					search: query,
					page,
					limit,
					client,
					sortBy,
					sortOrder,
				});
				const { data, pagination } = pickData<unknown>(payload);
				const items = Array.isArray(data) ? data : [];
				const projects = items
					.filter((p): p is Record<string, unknown> => !!p && typeof p === "object")
					.map((p) => summarizeProject(p, siteUrl));

				return asTextResult({
					query: query ?? null,
					count: projects.length,
					pagination: pagination ?? null,
					projects,
				});
			} catch (err) {
				if (err instanceof UpstreamApiError) {
					return asErrorResult(err.message, { status: err.status });
				}
				return asErrorResult(err instanceof Error ? err.message : "Failed to search projects");
			}
		},
	);

	server.registerTool(
		"get_project",
		{
			title: "Get Project",
			description:
				"Get a single published public project by slug (preferred) or id from shifaul.dev. Read-only.",
			inputSchema: z.object({
				slug: z.string().min(1).optional().describe("Project slug (preferred)"),
				id: z.string().min(1).optional().describe("Project id (used if slug is not provided)"),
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
					? `/projects/public/projects/slug/${encodeURIComponent(slug)}`
					: `/projects/public/projects/${encodeURIComponent(id as string)}`;
				const payload = await api.get<unknown>(path);
				const { data } = pickData<unknown>(payload);
				if (!data || typeof data !== "object" || Array.isArray(data)) {
					return asErrorResult("Project not found or unexpected response shape.");
				}
				const project = data as Record<string, unknown>;
				return asTextResult({
					project: {
						...project,
						url: projectUrl(siteUrl, project),
						about_excerpt: excerpt(typeof project.about === "string" ? project.about : "", 600),
						goal_excerpt: excerpt(typeof project.goal === "string" ? project.goal : "", 600),
						execution_excerpt: excerpt(typeof project.execution === "string" ? project.execution : "", 600),
						results_excerpt: excerpt(typeof project.results === "string" ? project.results : "", 600),
					},
				});
			} catch (err) {
				if (err instanceof UpstreamApiError) {
					return asErrorResult(err.message, { status: err.status });
				}
				return asErrorResult(err instanceof Error ? err.message : "Failed to get project");
			}
		},
	);
}
