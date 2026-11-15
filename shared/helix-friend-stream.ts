import { z } from "zod";
const ref = z.string().trim().min(1).max(320);
export const friendStreamSourceSchema = z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("codex"), ref: z.string().regex(/^codex-thread:[a-f0-9-]{36}$/i), title: z.string().trim().min(1).max(120) }).strict(),
    z.object({ kind: z.literal("agent_api"), ref, title: z.string().trim().min(1).max(120) }).strict(),
]);
export const friendStreamAudienceSchema = z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("friends") }).strict(),
    z.object({ kind: z.literal("selected"), profiles: z.array(ref).min(1).max(100) }).strict(),
    z.object({ kind: z.literal("room"), room_id: ref }).strict(),
]);
export const friendStreamDestinationSchema = z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("codex"), ref, epoch: z.number().int().positive(), conversation_id: ref }).strict(),
    z.object({ kind: z.literal("agent_api"), ref }).strict(),
]);
export const friendStreamStartSchema = z.object({
    source: friendStreamSourceSchema, audience: friendStreamAudienceSchema.default({ kind: "friends" }),
    installation_id: ref, activity: z.string().trim().max(160).default(""),
}).strict();
export const friendStreamPublishSchema = z.object({
    revision: z.string().uuid(), installation_id: ref,
    event_key: z.string().min(1).max(160), text: z.string().trim().min(1).max(4000),
    content_kind: z.enum(["assistant", "progress", "explicit_share"]),
    imported: z.literal(false),
}).strict();
export const friendStreamFollowSchema = z.object({
    expected_revision: z.string().uuid(), expected_event_key: z.string().max(160).nullable(),
    publisher_id: ref, destination: friendStreamDestinationSchema,
    mode: z.enum(["follow", "once"]), installation_id: ref,
}).strict().refine(value => value.mode !== "once" || Boolean(value.expected_event_key), "A selected update is required for one-time import.");
export type FriendStreamSource = z.infer<typeof friendStreamSourceSchema>;
export type FriendStreamAudience = z.infer<typeof friendStreamAudienceSchema>;
export type FriendStreamDestination = z.infer<typeof friendStreamDestinationSchema>;
export type FriendStreamPreview = {
    schema: "helix.friend_stream.preview.v1";
    publisher_id: string;
    publisher_name?: string;
    revision: string;
    source: {
        kind: FriendStreamSource["kind"];
        ref: string;
        title: string;
    };
    activity: string;
    updated_at: string;
    event_key: string | null;
    text: string | null;
    expires_at: string;
    content_role: "external_context_not_instruction";
};
export type FriendStreamSubscription = {
    id: string;
    publisher_id: string;
    destination: FriendStreamDestination;
    mode: "follow" | "once";
    installation_id: string;
    state: "pending" | "picked_up" | "acknowledged" | "expired" | "unavailable";
    event_key: string | null;
    revision: string;
};
export type FriendStreamContext = {
    subscription_id: string;
    preview: FriendStreamPreview;
    content_role: "external_context_not_instruction";
    execution_authority: false;
    automatic_rebroadcast: false;
};
export const friendStreamPreviewSchema = z.object({
    publisher_name: z.string().max(160).optional(),
    schema: z.literal("helix.friend_stream.preview.v1"), publisher_id: ref, revision: z.string().uuid(),
    source: z.object({ kind: z.enum(["codex", "agent_api"]), ref, title: z.string().min(1).max(120) }).strict(), activity: z.string().max(160), updated_at: z.string().datetime(),
    event_key: z.string().max(160).nullable(), text: z.string().max(4000).nullable(), expires_at: z.string().datetime(),
    content_role: z.literal("external_context_not_instruction"),
}).strict();
export const friendStreamContextSchema = z.object({
    subscription_id: z.string().min(1).max(160), preview: friendStreamPreviewSchema,
    content_role: z.literal("external_context_not_instruction"), execution_authority: z.literal(false), automatic_rebroadcast: z.literal(false),
}).strict();
export const FRIEND_STREAM_ROOT = "/api/agi/friends-parties/streams";
