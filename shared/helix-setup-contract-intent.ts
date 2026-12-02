import { z } from "zod";
import { helixSharedLiveRoomIdSchema } from "./contracts/helix-shared-live-room-agent.v1";
import { discordPersonalSessionIdSchema, discordStreamSourceRefSchema } from
  "./discord-stream-selection";
import { helixEnvironmentCommandCategorySchema } from "./helix-environment-command";
import { friendStreamSelectedAudienceSchema } from "./helix-friend-stream";

const exactRef = z.string().trim().min(3).max(240)
  .regex(/^[A-Za-z0-9][A-Za-z0-9:._/-]*$/u);
const capabilityId = z.string().trim().min(3).max(180)
  .regex(/^[A-Za-z0-9][A-Za-z0-9._:-]*$/u);

export const HELIX_SETUP_CONTRACT_PAIRING_MIN_LEASE_SECONDS = 3_600;

export const companionResidentGameCapabilities = [
  "follow", "navigate", "inventory", "receive_items", "return_items",
  "craft", "equip", "mine", "native_place", "command_build", "defend",
] as const;
export const companionResidentCapabilitySchema = z.enum([
  ...companionResidentGameCapabilities, "organic_excursion", "chest_transfer",
]);
export const companionResidentSelectedCapabilitiesSchema = z.array(
  companionResidentCapabilitySchema,
).min(1).max(companionResidentGameCapabilities.length + 1);

const chestPosition = z.object({
  x: z.number().int().min(-30_000_000).max(30_000_000),
  y: z.number().int().min(-2_048).max(2_047),
  z: z.number().int().min(-30_000_000).max(30_000_000),
}).strict();
const chestPositionKey = ({ x, y, z }: z.infer<typeof chestPosition>) => `${x},${y},${z}`;
export const companionResidentChestTargetSchema = z.object({
  anchor: chestPosition,
  partner: chestPosition.optional(),
  approach: chestPosition,
  block: z.enum(["minecraft:chest", "minecraft:trapped_chest"]),
}).strict().refine(({ anchor, partner, approach }) =>
  (!partner || (anchor.y === partner.y &&
    Math.abs(anchor.x - partner.x) + Math.abs(anchor.z - partner.z) === 1)) &&
  (anchor.x - approach.x) ** 2 + (anchor.y - approach.y) ** 2 +
    (anchor.z - approach.z) ** 2 <= 16);
const gameResourceId = z.string().max(128).regex(/^[a-z0-9_.-]+:[a-z0-9_./-]+$/u);
export const companionResidentChestPlanSchema = z.object({
  decision_driver: z.literal("responses").optional(),
  dimension_id: gameResourceId,
  source: companionResidentChestTargetSchema,
  destination: companionResidentChestTargetSchema,
  item: gameResourceId,
  count: z.number().int().min(1).max(64),
  source_before: z.number().int().min(1).max(54 * 64),
  destination_before: z.number().int().min(0).max(54 * 64),
  reviewed_slots: z.object({
    source: z.number().int().min(0).max(53), destination: z.number().int().min(0).max(53),
    source_hash: z.string().regex(/^[a-f0-9]{64}$/u), destination_hash: z.string().regex(/^[a-f0-9]{64}$/u),
    withdrawn_hash: z.string().regex(/^[a-f0-9]{64}$/u), deposited_hash: z.string().regex(/^[a-f0-9]{64}$/u),
  }).strict().optional(),
}).strict().refine(plan => {
  const cells = [plan.source.anchor, plan.source.partner,
    plan.destination.anchor, plan.destination.partner].filter(cell => cell !== undefined);
  const chests = new Set(cells.map(chestPositionKey));
  return plan.source_before >= plan.count && chests.size === cells.length &&
    !chests.has(chestPositionKey(plan.source.approach)) &&
    !chests.has(chestPositionKey(plan.destination.approach));
}, { message: "resident_chest_plan_invalid" });
export type CompanionResidentChestPlan = z.infer<typeof companionResidentChestPlanSchema>;

export const helixSetupContractBranchSchema = z.enum([
  "full_harness", "window_preview_input", "task_pairing", "shared_room", "room_ai_release",
  "discord_stream", "friend_stream", "discord_voice", "minecraft_player", "responses_session",
  "shelter_build", "companion_mission", "companion_resident_session",
  "minecraft_game",
]);

export const helixSetupDiscordVoiceScopeSchema = z.object({
  branch: z.literal("discord_voice"), mode: z.enum(["join_only", "gpt_live"]),
  session_ref: discordPersonalSessionIdSchema,
  application_id: z.string().regex(/^\d{15,22}$/u),
  guild_id: z.string().regex(/^\d{15,22}$/u),
  text_channel_id: z.string().regex(/^\d{15,22}$/u),
  voice_channel_id: z.string().regex(/^\d{15,22}$/u),
  commander_discord_user_id: z.string().regex(/^\d{15,22}$/u),
  room_ref: helixSharedLiveRoomIdSchema,
  duration_seconds: z.number().int().min(60).max(7_200),
  isolated_transcription: z.object({
    model: z.literal("gpt-transcribe"),
    payer: z.enum(["own_key", "managed_allowance"]),
    max_calls: z.number().int().min(1).max(10_000),
    max_provider_cost_micros: z.number().int().positive().max(10_000_000),
    duration_seconds: z.number().int().min(60).max(7_200),
  }).strict().optional(),
  companion_disclosure: z.object({
    runtime_agent_provider: z.literal("codex"),
    duration_seconds: z.number().int().min(60).max(7_200),
  }).strict().optional(),
}).strict();

export const helixSetupContractScopeSchema = z.discriminatedUnion("branch", [
  z.object({ branch: z.literal("full_harness") }).strict(),
  z.object({ branch: z.literal("window_preview_input") }).strict(),
  z.object({ branch: z.literal("task_pairing"), helix_chat_ref: exactRef,
    future_tasks: z.object({ mode: z.literal("same_installation_client_declared"),
      max_additional_tasks: z.number().int().min(1).max(4),
      helix_chat_refs: z.array(exactRef).min(1).max(4).optional() }).strict().optional() }).strict(),
  z.object({ branch: z.literal("shared_room"), room_ref: helixSharedLiveRoomIdSchema,
    room_authority: z.enum(["local", "hosted"]).optional(),
    source_ingress: z.object({
      adapter: z.literal("minecraft.fabric"),
      mode: z.literal("read_only"),
      local_room_ref: helixSharedLiveRoomIdSchema.optional(),
      world_folder: z.string().trim().min(1).max(255)
        .refine(value => value !== "." && value !== ".." &&
          !/[\\/:<>"|?*\u0000-\u001f]/u.test(value) && !/[. ]$/u.test(value),
          "invalid_integrated_world_folder"),
    }).strict().optional() }).strict(),
  z.object({ branch: z.literal("room_ai_release"), room_ref: helixSharedLiveRoomIdSchema,
    room_authority: z.enum(["local", "hosted"]).optional() }).strict(),
  z.object({
    branch: z.literal("discord_stream"),
    destination_ref: z.union([discordPersonalSessionIdSchema, helixSharedLiveRoomIdSchema]),
    source_refs: z.array(discordStreamSourceRefSchema).min(1).max(32),
    selection_mode: z.enum(["selected", "all_approved"]),
    duration_hours: z.union([z.literal(1), z.literal(8), z.literal(24)]),
  }).strict(),
  z.object({
    branch: z.literal("friend_stream"),
    source_ref: discordStreamSourceRefSchema,
    audience: z.union([friendStreamSelectedAudienceSchema,
      z.object({ kind: z.literal("owner_selects") }).strict()]),
    duration_hours: z.union([z.literal(1), z.literal(8), z.literal(24)]),
    agent_control: z.literal("start_stop").optional(),
  }).strict(),
  helixSetupDiscordVoiceScopeSchema,
  z.object({
    branch: z.literal("minecraft_player"), room_ref: helixSharedLiveRoomIdSchema,
    room_authority: z.enum(["local", "hosted"]).optional(),
    environment_binding_ref: exactRef, player_ref: exactRef,
    capability_ids: z.array(capabilityId).min(1).max(24),
    capability_tier: z.enum(["selected", "full_current_catalog"]).optional(),
    adapter_profile_id: exactRef.optional(),
    adapter_profile_version: z.number().int().positive().optional(),
    adapter_contract_hash: z.string().regex(/^sha256:[a-f0-9]{64}$/u).optional(),
    autonomy_mode: z.enum(["approve_each", "approved_capabilities", "autonomous"]),
    manual_override_policy: z.enum(["pause", "cancel"]),
    duration_seconds: z.number().int().min(60).max(7_200),
  }).strict(),
  z.object({
    branch: z.literal("minecraft_game"),
    capability_tier: z.literal("full_current_game"),
    room_ref: helixSharedLiveRoomIdSchema,
    room_authority: z.literal("local"),
    environment_binding_ref: exactRef,
    world_ref: exactRef,
    player_ref: exactRef,
    player_action_catalog: z.object({
      adapter_profile_id: exactRef,
      adapter_profile_version: z.number().int().positive(),
      adapter_contract_hash: z.string().regex(/^sha256:[a-f0-9]{64}$/u),
      capability_ids: z.array(capabilityId).min(1).max(128),
    }).strict(),
    command_catalog: z.object({
      command_tree_hash: z.union([
        z.string().regex(/^sha256:[a-f0-9]{64}$/u),
        z.literal("first_live_catalog"),
      ]),
      category_ids: z.array(helixEnvironmentCommandCategorySchema).min(1).max(9),
    }).strict(),
    autonomy_mode: z.literal("autonomous"),
    manual_override_policy: z.literal("cancel"),
    duration_seconds: z.number().int().min(60).max(3_600),
  }).strict(),
  z.object({
    branch: z.literal("responses_session"),
    provider: z.enum(["openai"]), payer: z.enum(["own_key", "managed_allowance"]),
    max_provider_cost_micros: z.number().int().positive().max(10_000_000),
    duration_seconds: z.number().int().min(60).max(86_400),
  }).strict(),
  z.object({
    branch: z.literal("shelter_build"),
    hosted_room_ref: helixSharedLiveRoomIdSchema,
    local_room_ref: helixSharedLiveRoomIdSchema,
    environment_binding_ref: exactRef,
    world_ref: exactRef,
    preview_ref: z.string().regex(/^shelter_preview:[a-f0-9]{64}$/u),
    footprint: z.object({
      from: z.object({ x: z.number().int(), y: z.number().int(),
        z: z.number().int() }).strict(),
      to: z.object({ x: z.number().int(), y: z.number().int(),
        z: z.number().int() }).strict(),
    }).strict(),
    // Same-tick block and entity predicates are part of each exact reviewed
    // command, and the command broker applies the same 16,000-character cap.
    commands: z.array(z.string().min(1).max(16_000)).length(5),
    duration_seconds: z.number().int().min(60).max(3_600),
  }).strict(),
  z.object({
    branch: z.literal("companion_mission"),
    hosted_room_ref: helixSharedLiveRoomIdSchema,
    local_room_ref: helixSharedLiveRoomIdSchema,
    environment_binding_ref: exactRef,
    world_ref: exactRef,
    source_binding_ref: exactRef,
    objective_ref: exactRef,
    companion_ref: exactRef,
    incarnation_ref: exactRef,
    owner_player_ref: exactRef,
    center: z.object({ x: z.number().int(), y: z.number().int(),
      z: z.number().int() }).strict(),
    protected_box: z.object({
      min: z.object({ x: z.number().int(), y: z.number().int(),
        z: z.number().int() }).strict(),
      max: z.object({ x: z.number().int(), y: z.number().int(),
        z: z.number().int() }).strict(),
    }).strict(),
    maximum_radius_blocks: z.number().int().min(1).max(16),
    maximum_placements: z.number().int().min(1).max(128),
    owner_kit_stacks: z.literal(3),
    allowed_item: z.literal("minecraft:cobblestone"),
    responses_cost_ceiling_micros: z.number().int().min(1).max(10_000_000),
    duration_seconds: z.number().int().min(60).max(3_600),
    command_lane_enabled: z.literal(false),
    player_control_enabled: z.literal(false),
    mining_enabled: z.literal(false),
    crafting_enabled: z.literal(false),
    force_load_enabled: z.literal(false),
  }).strict(),
  z.object({
    branch: z.literal("companion_resident_session"),
    hosted_room_ref: helixSharedLiveRoomIdSchema,
    local_room_ref: helixSharedLiveRoomIdSchema,
    environment_binding_ref: exactRef,
    world_ref: exactRef,
    companion_ref: exactRef,
    incarnation_ref: exactRef,
    owner_player_ref: exactRef,
    capabilities: companionResidentSelectedCapabilitiesSchema,
    stopped_actor: z.object({
      actor_uuid: z.string().uuid(),
      prior_review_ref: exactRef,
    }).strict().optional(),
    chest_transfer: companionResidentChestPlanSchema.optional(),
    organic_recording_id: z.string().uuid().optional(),
    organic_source_mode: z.enum(["live", "simulated"]).optional(),
    protected_box: z.object({
      min: z.object({ x: z.number().int(), y: z.number().int(),
        z: z.number().int() }).strict(),
      max: z.object({ x: z.number().int(), y: z.number().int(),
        z: z.number().int() }).strict(),
    }).strict(),
    duration_seconds: z.literal(3_600),
    player_control_enabled: z.literal(false),
    force_load_enabled: z.literal(false),
  }).strict(),
]);

const setupContractIntentBaseSchema = z.object({
  schema: z.literal("helix.setup_contract_intent.v1"),
  request_id: z.string().uuid(),
  declared_task_summary: z.string().trim().min(3).max(240),
  scopes: z.array(helixSetupContractScopeSchema).min(1)
    .max(helixSetupContractBranchSchema.options.length),
  planned_branches: z.array(helixSetupContractBranchSchema).min(1)
    .max(helixSetupContractBranchSchema.options.length).optional(),
  requested_lease_seconds: z.number().int().min(300).max(86_400),
  verified_update_continuation: z.literal(true).optional(),
  signed_update_continuation: z.literal(true).optional(),
}).strict();

export function setupContractMembershipScope(
  scopes: readonly z.infer<typeof helixSetupContractScopeSchema>[],
) {
  return scopes.find(scope => scope.branch === "shared_room") ??
    scopes.find(scope => "room_ref" in scope);
}

const refineSetupContractIntent = (
  value: z.infer<typeof setupContractIntentBaseSchema>,
  context: z.RefinementCtx,
  enforcePairingMinimum: boolean,
  enforceHostedSourceTarget: boolean,
) => {
  if (value.verified_update_continuation && value.signed_update_continuation)
    context.addIssue({ code: "custom", path: ["signed_update_continuation"],
      message: "setup_contract_update_modes_conflict" });
  const branches = new Set<z.infer<typeof helixSetupContractBranchSchema>>();
  const roomRefs = new Set<string>();
  const room = value.scopes.find(scope => scope.branch === "shared_room");
  const resident = value.scopes.find(scope => scope.branch === "companion_resident_session");
  for (const [index, scope] of value.scopes.entries()) {
    if (branches.has(scope.branch)) context.addIssue({
      code: "custom", path: ["scopes", index], message: "duplicate_setup_contract_branch",
    });
    branches.add(scope.branch);
    if (scope.branch === "shared_room" || scope.branch === "room_ai_release" ||
        scope.branch === "minecraft_player")
      roomRefs.add(`${scope.room_authority ?? "hosted"}:${scope.room_ref}`);
    if (scope.branch === "minecraft_game") {
      // The local command and player checks stay on the exact game scope.
      // Only the hosted room supplies the single membership checklist row.
      const sameResidentTarget = resident && room && room.room_authority !== "local" &&
        room.room_ref === resident.hosted_room_ref &&
        room.source_ingress?.local_room_ref === resident.local_room_ref &&
        scope.room_ref === resident.local_room_ref &&
        scope.world_ref === resident.world_ref;
      if (!sameResidentTarget) roomRefs.add(`local:${scope.room_ref}`);
      if (scope.duration_seconds > value.requested_lease_seconds ||
          new Set(scope.player_action_catalog.capability_ids).size !==
            scope.player_action_catalog.capability_ids.length ||
          new Set(scope.command_catalog.category_ids).size !==
            scope.command_catalog.category_ids.length)
        context.addIssue({ code: "custom", path: ["scopes", index],
          message: "minecraft_game_scope_invalid" });
    }
    if (enforceHostedSourceTarget && scope.branch === "shared_room" && scope.source_ingress &&
        scope.room_authority !== "local" && !scope.source_ingress.local_room_ref)
      context.addIssue({ code: "custom",
        path: ["scopes", index, "source_ingress", "local_room_ref"],
        message: "hosted_source_ingress_requires_exact_local_room" });
    if (scope.branch === "shared_room" && scope.source_ingress?.local_room_ref &&
        (scope.room_authority === "local"
          ? scope.source_ingress.local_room_ref !== scope.room_ref
          : scope.source_ingress.local_room_ref === scope.room_ref))
      context.addIssue({ code: "custom",
        path: ["scopes", index, "source_ingress", "local_room_ref"],
        message: "source_ingress_local_room_target_invalid" });
    if (scope.branch === "discord_voice")
      roomRefs.add(`hosted:${scope.room_ref}`);
    if (scope.branch === "shelter_build") {
      roomRefs.add(`hosted:${scope.hosted_room_ref}`);
      if (scope.hosted_room_ref === scope.local_room_ref ||
          scope.duration_seconds > value.requested_lease_seconds ||
          scope.footprint.to.x - scope.footprint.from.x !== 4 ||
          scope.footprint.to.z - scope.footprint.from.z !== 4 ||
          scope.footprint.to.y - scope.footprint.from.y !== 3)
        context.addIssue({ code: "custom", path: ["scopes", index],
          message: "shelter_build_scope_invalid" });
    }
    if (scope.branch === "companion_mission") {
      roomRefs.add(`hosted:${scope.hosted_room_ref}`);
      const min = scope.protected_box.min;
      const max = scope.protected_box.max;
      if (scope.hosted_room_ref === scope.local_room_ref ||
          scope.duration_seconds > value.requested_lease_seconds ||
          min.x > max.x || min.y > max.y || min.z > max.z ||
          (["x", "y", "z"] as const).some(axis =>
            scope.center[axis] < min[axis] || scope.center[axis] > max[axis]))
        context.addIssue({ code: "custom", path: ["scopes", index],
          message: "companion_mission_scope_invalid" });
    }
    if (scope.branch === "companion_resident_session") {
      roomRefs.add(`hosted:${scope.hosted_room_ref}`);
      const { min, max } = scope.protected_box;
      if (scope.hosted_room_ref === scope.local_room_ref ||
          scope.duration_seconds > value.requested_lease_seconds ||
          min.x > max.x || min.y > max.y || min.z > max.z ||
          new Set(scope.capabilities).size !== scope.capabilities.length ||
          Boolean(scope.chest_transfer) !== scope.capabilities.includes("chest_transfer") ||
          (scope.chest_transfer !== undefined && !scope.capabilities.includes("navigate")) ||
          Boolean(scope.organic_recording_id) !== scope.capabilities.includes("organic_excursion") ||
          (scope.organic_source_mode !== undefined && !scope.organic_recording_id) ||
          (scope.organic_recording_id &&
            (scope.capabilities.length !== 2 || !scope.capabilities.includes("follow"))))
        context.addIssue({ code: "custom", path: ["scopes", index],
          message: "companion_resident_session_scope_invalid" });
    }
    if (scope.branch === "discord_voice" && scope.isolated_transcription &&
        (scope.mode !== "gpt_live" ||
          scope.isolated_transcription.duration_seconds > scope.duration_seconds ||
          scope.isolated_transcription.duration_seconds > value.requested_lease_seconds)) {
      context.addIssue({ code: "custom", path: ["scopes", index, "isolated_transcription"],
        message: "discord_transcription_requires_bounded_gpt_live_scope" });
    }
    if (scope.branch === "discord_voice" && scope.companion_disclosure &&
        (scope.mode !== "gpt_live" || !scope.isolated_transcription ||
          scope.companion_disclosure.duration_seconds > scope.duration_seconds ||
          scope.companion_disclosure.duration_seconds > value.requested_lease_seconds)) {
      context.addIssue({ code: "custom", path: ["scopes", index, "companion_disclosure"],
        message: "companion_disclosure_requires_bounded_isolated_speech" });
    }
    if (scope.branch === "discord_stream" &&
        new Set(scope.source_refs).size !== scope.source_refs.length) {
      context.addIssue({ code: "custom", path: ["scopes", index, "source_refs"],
        message: "duplicate_discord_source" });
    }
    if (scope.branch === "friend_stream" && (
      (scope.audience.kind === "selected" &&
        new Set(scope.audience.profiles).size !== scope.audience.profiles.length) ||
      scope.duration_hours * 3_600 > value.requested_lease_seconds
    )) {
      context.addIssue({ code: "custom", path: ["scopes", index],
        message: "friend_stream_scope_invalid" });
    }
    if (scope.branch === "minecraft_player" &&
        new Set(scope.capability_ids).size !== scope.capability_ids.length) {
      context.addIssue({ code: "custom", path: ["scopes", index, "capability_ids"],
        message: "duplicate_minecraft_capability" });
    }
    if (scope.branch === "minecraft_player") {
      const full = scope.capability_tier === "full_current_catalog";
      const hasProfile = scope.adapter_profile_id !== undefined ||
        scope.adapter_profile_version !== undefined ||
        scope.adapter_contract_hash !== undefined;
      if ((full && (!scope.adapter_profile_id || !scope.adapter_profile_version ||
          !scope.adapter_contract_hash || scope.manual_override_policy !== "cancel" ||
          scope.autonomy_mode === "approve_each")) || (!full && hasProfile)) {
        context.addIssue({ code: "custom", path: ["scopes", index],
          message: "minecraft_capability_tier_invalid" });
      }
    }
    if (scope.branch === "task_pairing" && scope.future_tasks?.helix_chat_refs) {
      const chats = scope.future_tasks.helix_chat_refs;
      if (new Set(chats).size !== chats.length || !chats.includes(scope.helix_chat_ref))
        context.addIssue({ code: "custom", path: ["scopes", index, "future_tasks", "helix_chat_refs"],
          message: "future_task_chat_set_invalid" });
    }
  }
  if (value.planned_branches) {
    const planned = new Set(value.planned_branches);
    if (planned.size !== value.planned_branches.length) context.addIssue({
      code: "custom", path: ["planned_branches"],
      message: "duplicate_setup_contract_planned_branch",
    });
    if ([...branches].some(branch => !planned.has(branch))) context.addIssue({
      code: "custom", path: ["planned_branches"],
      message: "setup_contract_exact_scope_not_planned",
    });
  }
  if (branches.has("minecraft_game") && branches.has("minecraft_player"))
    context.addIssue({ code: "custom", path: ["scopes"],
      message: "minecraft_game_player_scope_overlap" });
  if (enforcePairingMinimum && branches.has("task_pairing") && value.requested_lease_seconds <
      HELIX_SETUP_CONTRACT_PAIRING_MIN_LEASE_SECONDS)
    context.addIssue({ code: "custom", path: ["requested_lease_seconds"],
      message: "task_pairing_requires_one_hour_lease" });
  // The projection has one membership row. Additional room authority must
  // be linked to the exact already reviewed local source and resident world.
  if (roomRefs.size > 1) context.addIssue({ code: "custom", path: ["scopes"],
    message: "setup_contract_room_scope_ambiguous" });
};

export const helixSetupContractIntentSchema = setupContractIntentBaseSchema.superRefine(
  (value, context) => refineSetupContractIntent(value, context, true, true),
);

// Older finite contracts remain readable. A historical hosted source scope
// without an exact local room remains ineligible for source admission, which
// checks that target at use; only new proposals must supply the target.
export const helixSetupContractStoredIntentSchema = setupContractIntentBaseSchema.superRefine(
  (value, context) => refineSetupContractIntent(value, context, false, false),
);

export type HelixSetupContractIntent = z.infer<typeof helixSetupContractIntentSchema>;
