import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { asTextResult } from "../lib/format.js";

export function registerProfileTools(server: McpServer, siteUrl: string): void {
	server.registerTool(
		"get_profile",
		{
			title: "Get Profile",
			description:
				"Get a curated public profile summary for Shifaul Islam and what is available on shifaul.dev (portfolio, blog, services/contact surfaces, and Butlar assistant context).",
			inputSchema: z.object({}),
			annotations: {
				readOnlyHint: true,
				destructiveHint: false,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		async () => {
			const profile = {
				name: "Shifaul Islam",
				site: siteUrl,
				summary:
					"Personal site and portfolio of Shifaul Islam, including projects/case studies, blog posts, and public contact/service information. The site also powers Butlar, an AI assistant that answers visitor questions on Shifaul's behalf using a curated knowledge base.",
				available_public_sections: [
					{ name: "Home", path: "/" },
					{ name: "About", path: "/about" },
					{ name: "Portfolio / Projects", path: "/portfolio" },
					{ name: "Blog", path: "/blog" },
					{ name: "Services", path: "/service" },
					{ name: "Contact", path: "/contact" },
					{ name: "Chat (Butlar)", path: "/chat" },
				],
				canonical_urls: {
					site: siteUrl,
					portfolio: `${siteUrl}/portfolio`,
					blog: `${siteUrl}/blog`,
					about: `${siteUrl}/about`,
					contact: `${siteUrl}/contact`,
					chat: `${siteUrl}/chat`,
				},
				mcp_capabilities: {
					tools: [
						"get_profile",
						"search_projects",
						"get_project",
						"search_blog_posts",
						"get_blog_post",
						"submit_contact_message",
					],
					notes:
						"Read tools return published public content from the shifaul.dev API. submit_contact_message sends a real contact message to Shifaul and requires confirm_send=true with explicit user confirmation; it does not expose private/admin data, knowledge-base ingestion, or Butlar chat side effects.",
				},
			};

			return asTextResult(profile);
		},
	);
}
