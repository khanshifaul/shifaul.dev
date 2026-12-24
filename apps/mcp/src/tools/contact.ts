import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { ShifaulApiClient, UpstreamApiError } from "../lib/api-client.js";
import { asErrorResult, asTextResult } from "../lib/format.js";

interface ApiEnvelope<T> {
	success?: boolean;
	message?: string;
	data?: T;
}

function pickData<T>(payload: unknown): T | unknown {
	if (payload && typeof payload === "object" && "data" in (payload as Record<string, unknown>)) {
		return (payload as ApiEnvelope<T>).data;
	}
	return payload;
}

export function registerContactTools(server: McpServer, api: ShifaulApiClient): void {
	server.registerTool(
		"submit_contact_message",
		{
			title: "Submit Contact Message",
			description: `Send a real contact message to Shifaul Islam via shifaul.dev's public contact form API.

IMPORTANT:
- This performs a real external action: the message is delivered/stored as a contact request for Shifaul.
- Only call this tool when the user has explicitly asked to contact/send a message to Shifaul and has clearly confirmed the final message content and sender details.
- Do not fabricate or guess the sender's name, email, subject, or message.
- Set confirm_send=true only after explicit user confirmation. If confirm_send is not true, the tool will not send.

Inputs:
- name: sender's full name (2-100 chars)
- email: sender's email address
- subject: message subject (3-255 chars)
- message: message body (10-2000 chars)
- confirm_send: must be true to actually send`,
			inputSchema: z.object({
				name: z.string().trim().min(2).max(100).describe("Sender's full name"),
				email: z.string().trim().email().max(255).describe("Sender's email address"),
				subject: z.string().trim().min(3).max(255).describe("Subject of the message"),
				message: z.string().trim().min(10).max(2000).describe("Message body to send to Shifaul"),
				confirm_send: z
					.boolean()
					.describe("Must be true only after the user explicitly confirms sending this exact message"),
			}),
			annotations: {
				readOnlyHint: false,
				destructiveHint: false,
				idempotentHint: false,
				openWorldHint: true,
			},
		},
		async ({ name, email, subject, message, confirm_send }) => {
			if (confirm_send !== true) {
				return asErrorResult(
					"Message not sent: confirm_send must be true after explicit user confirmation.",
					{
						sent: false,
						required: "confirm_send=true",
						draft: { name, email, subject, message },
					},
				);
			}

			try {
				const payload = await api.post<unknown>("/contact-messages", {
					name,
					email,
					subject,
					message,
				});
				const data = pickData<unknown>(payload);
				const envelope =
					payload && typeof payload === "object" ? (payload as ApiEnvelope<unknown>) : null;

				return asTextResult({
					sent: true,
					message: envelope?.message || "Contact message sent successfully",
					submitted: {
						name,
						email,
						subject,
					},
					result: data ?? payload,
				});
			} catch (err) {
				if (err instanceof UpstreamApiError) {
					return asErrorResult(err.message, {
						sent: false,
						status: err.status,
						details: err.details,
					});
				}
				return asErrorResult(
					err instanceof Error ? err.message : "Failed to submit contact message",
					{ sent: false },
				);
			}
		},
	);
}
