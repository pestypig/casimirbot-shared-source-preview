import { describe, expect, it } from "vitest";
import { discordVoiceBridgeTicketReceiptSchema, ownerApprovedDiscordVoiceBridge,
  plausibleDiscordVoiceBridgeTicketExpiry } from "../discord-voice-bridge";

describe("Discord voice bridge ticket expiry", () => {
  const now = Date.parse("2026-10-12T20:00:00.000Z");

  it("accepts a fresh site ticket when the workstation clock is 20 seconds slow", () => {
    expect(plausibleDiscordVoiceBridgeTicketExpiry(new Date(now + 50_000).toISOString(), now)).toBe(true);
  });

  it("allows bounded clock skew while the worker enforces the signed expiry", () => {
    expect(plausibleDiscordVoiceBridgeTicketExpiry(new Date(now - 20_000).toISOString(), now)).toBe(true);
    expect(plausibleDiscordVoiceBridgeTicketExpiry(new Date(now - 60_000).toISOString(), now)).toBe(false);
    expect(plausibleDiscordVoiceBridgeTicketExpiry(new Date(now + 90_001).toISOString(), now)).toBe(false);
  });

  it("rejects malformed expiry", () => {
    expect(plausibleDiscordVoiceBridgeTicketExpiry("invalid", now)).toBe(false);
  });

  it("requires a signed contract approval field and keeps manual calls separately approved", () => {
    const ticket = { schema: "helix.discord_voice_bridge_ticket.v1", api_version: "v1",
      ok: true, operation: "room.discord_voice.bridge_ticket",
      room: { room_id: "shared_realtime_room:11111111-1111-4111-8111-111111111111" },
      reentry_required: true, answer_authority: false, assistant_answer: false,
      terminal_eligible: false, audio_connected: false, model_input: false,
      raw_content_included: false,
      invitation_id: "discord_voice:11111111-1111-4111-8111-111111111111",
      websocket_url: "wss://voice.test/voice-bridge", ticket: `${"a".repeat(120)}.${"b".repeat(43)}`,
      expires_at: new Date(now + 20_000).toISOString() };
    expect(discordVoiceBridgeTicketReceiptSchema.safeParse(ticket).success).toBe(false);
    const reviewed = discordVoiceBridgeTicketReceiptSchema.parse({ ...ticket,
      personal_contract_audio_approved: true });
    const manual = discordVoiceBridgeTicketReceiptSchema.parse({ ...ticket,
      personal_contract_audio_approved: false });
    expect(ownerApprovedDiscordVoiceBridge(reviewed, false)).toBe(true);
    expect(ownerApprovedDiscordVoiceBridge(manual, false)).toBe(false);
    expect(ownerApprovedDiscordVoiceBridge(manual, true)).toBe(true);
  });
});
