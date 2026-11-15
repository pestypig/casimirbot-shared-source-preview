import type {
  HelixProfileIngressTokenSummary,
  HelixProfileIngressUsageSummary,
} from "./helix-profile-ingress";
import { HELIX_REGISTERED_WORKSTATION_PANEL_IDS } from "./helix-workstation-panel-ids.generated";

export const HELIX_ACCOUNT_SESSION_SCHEMA = "helix.account_session.v1" as const;
export const HELIX_ACCOUNT_SESSION_STATUS_SCHEMA =
  "helix.account_session_status.v1" as const;
export const HELIX_ACCOUNT_SESSION_RECEIPT_SCHEMA =
  "helix.account_session_receipt.v1" as const;
export const HELIX_ACCOUNT_CAPABILITY_POLICY_SCHEMA =
  "helix.account_capability_policy.v1" as const;

export type HelixAccountType = "developer" | "user";

export type HelixWorkstationPermissionProfile =
  | "observe"
  | "read"
  | "act"
  | "write"
  | "danger";

export type HelixAccountCapabilityPolicy = {
  schema: typeof HELIX_ACCOUNT_CAPABILITY_POLICY_SCHEMA;
  account_type: HelixAccountType;
  max_workstation_permission: HelixWorkstationPermissionProfile;
  allowed_panels: string[];
  locked_panels: string[];
  locked_features: string[];
  allowed_runtime_agents: string[];
  allowed_workstation_capabilities: string[];
  locked_workstation_capabilities: string[];
  feature_flags: string[];
  quotas: {
    profile_storage_bytes: number;
    model_tokens_per_turn: number;
    model_tokens_per_day: number;
    runtime_minutes_per_day: number;
  };
};

export type HelixAccountPolicyAccessState = "available" | "locked" | "hidden";

// Curated panel set with reviewed public UI control instrumentation. This is
// neither the user's panel permission list nor the complete discovery list.
export const HELIX_USER_WORKSTATION_PANEL_IDS = [
  "account-session",
  "desktop-updates",
  "local-harness",
  "agent-access",
  "workstation-clipboard-history",
  "docs-viewer",
  "image-lens",
  "narrator",
  "agi-task-history",
  "scientific-calculator",
  "theory-badge-graph",
  "workstation-notes",
  "workstation-storage-map",
  "workstation-task-manager",
  "moral-graph",
  "postulate-board",
  "star-watcher",
  "workflow-demo-lab",
] as const;

// A new workstation panel is available to both account types unless it has a
// named release exception here. These reasons are for release review; the
// server-side operation policy remains the authority boundary.
export const HELIX_USER_HIDDEN_WORKSTATION_PANELS = {
  "agi-contribution-workbench": "Developer evaluation workflow; no ordinary-user operation has been qualified.",
  "agi-essence-console": "Legacy development and proposal console.",
  "code-admin": "Repository administration surface.",
  "document-image-lens": "Legacy document lens; the maintained Image Lens panel is available.",
  "fruition-calculator": "Unfinished calculator workflow.",
  "live-answer-environment": "Experimental live-answer workflow; source authority is not qualified for ordinary accounts.",
  "motorcycle-hud-lab": "Experimental device and HUD workflow.",
  "mission-ethos": "Unfinished mission-ethos workflow.",
  "mission-ethos-source": "Unfinished mission-ethos source workflow.",
  "rag-admin": "RAG administration surface.",
  "situation-room-pipelines": "Retired dynamic-tool lane; pipeline action authority is not qualified.",
  "stage-play-badge-graph": "Unfinished Stage Play graph workflow.",
  "surface-workspace": "Developer Surface Registry diagnostics.",
  "visual-evidence": "Developer visual-sequence evidence diagnostics.",
  "workstation-workflow-timeline": "Internal workflow trace viewer; ordinary-user journey is unqualified.",
} as const;

export const HELIX_USER_HIDDEN_WORKSTATION_PANEL_IDS = Object.keys(
  HELIX_USER_HIDDEN_WORKSTATION_PANELS,
) as Array<keyof typeof HELIX_USER_HIDDEN_WORKSTATION_PANELS>;

// Contextual handoffs may open these panels even though they are not in the
// ordinary launcher. Their own operations still retain their normal checks.
export const HELIX_USER_LAUNCH_ONLY_HIDDEN_WORKSTATION_PANEL_IDS = [
  "fruition-calculator",
] as const;

// Discover every registered panel by default; the named exceptions above are
// the only user-specific subtraction from this agent-facing surface catalog.
export const HELIX_USER_DISCOVERABLE_WORKSTATION_PANEL_IDS =
  HELIX_REGISTERED_WORKSTATION_PANEL_IDS.filter((panelId) =>
    !Object.prototype.hasOwnProperty.call(HELIX_USER_HIDDEN_WORKSTATION_PANELS, panelId));

export const HELIX_LOCKED_WORKSTATION_PANEL_IDS =
  HELIX_USER_HIDDEN_WORKSTATION_PANEL_IDS.filter((panelId) =>
    !HELIX_USER_LAUNCH_ONLY_HIDDEN_WORKSTATION_PANEL_IDS.includes(
      panelId as (typeof HELIX_USER_LAUNCH_ONLY_HIDDEN_WORKSTATION_PANEL_IDS)[number],
    ));

// This finite list describes the signed-out/public UI catalog. It is not the
// capability ceiling for an authenticated ordinary account.
export const HELIX_PUBLIC_UI_WORKSTATION_CAPABILITY_IDS = [
  "physics-glyphs.inspect",
  "physics-glyphs.command",
  "physics-glyphs.catalog",
  "physics-glyphs.validate_scenario",
  "physics-glyphs.calculate",
  "workspace_os.status",
  "helix_ask.inspect_capability_catalog",
  "workstation.active_context",
  "theory-badge-graph.current_context",
  "workstation-notes.list_notes",
  "scientific-calculator.solve_expression",
  "scientific-calculator.solve_scalar_expression",
  "scientific-calculator.classify_expression",
  "scientific-calculator.bind_variables",
  "scientific-calculator.active_context",
  "scientific-calculator.read_visible_result",
  "scientific-calculator.open_panel",
  "scientific-calculator.focus_panel",
  "scientific-calculator.show_gateway_solve",
  "scientific-calculator.prefill_expression",
  "scientific-calculator.run_theory_runtime",
  "scientific-calculator.read_theory_runtime_result",
  "scientific-calculator.read_visible_theory_run_result",
  "account_session.set_interface_language",
  "workstation.readable_surface.observe",
  "workstation.open_panel",
  "workstation.focus_panel",
  "docs-viewer.read_visible_surface",
  "docs-viewer.read_active_translation",
  "docs-viewer.open_doc",
  "repo.search",
  "docs.search",
  "scholarly-research.lookup_papers",
  "scholarly-research.fetch_full_text",
  "research-library.read_document",
  "scholarly-research.extract_numeric_parameters",
  "theory-badge-graph.reflect_discussion_context",
  "helix_ask.reflect_theory_context",
  "theory-badge-graph.propose_frontier_conjectures",
  "moral-graph.reflect_context",
  "moral-graph.reflect_living_substrate_context",
  "postulate.submit_proposal",
  "situation-room.describe_visual_capture",
  "text_to_speech.speak_text",
  "live_env.narrator_say",
  "situation-room.live-source.set_rate",
  "room.floor.release",
  "room.floor.acquire",
  "environment.action_authority.revoke",
] as const;

// Default-locked service exceptions remain distinct from panel visibility.
export const HELIX_USER_DEVELOPER_ONLY_FEATURE_REASONS = {
  brokerage_environment: "Paper/live brokerage operations require separate financial authority.",
  civilization_routes_key: "The server-held Google Routes key is process-wide and not isolated to an account owner.",
  exact_model_override: "Arbitrary model selection can bypass the reviewed model allowlist and requires separate payer-bound access.",
  live_answer_visual_capture_controls: "Visual capture requires separate source consent and installed acceptance.",
  local_hosted_budget: "Seller-funded hosted term setup is a private developer fixture, not an ordinary-account allowance.",
  local_developer_usb_access: "USB issuer and self-grant controls belong to the owner's private developer PC, not public account setup.",
  local_solar_source_inspection: "Checkout-local solar research fixtures and source files are developer workstation data, not an ordinary account's retained research products.",
  private_clock_connection: "Installed clock-tool tunnel qualification is private and has no accepted ordinary-account enrollment path.",
  realtime_texture_pack: "Game/window capture, overlay control, and attended provider use remain an unqualified developer experiment.",
  room_source_ingress: "Shared source admission requires a separate owner and room contract.",
  shared_realtime_rooms: "Hosted-room eligibility and participant consent are separate from workstation access.",
  solar_cache_management: "Process-wide download cache is not profile-isolated.",
} as const;

export const HELIX_USER_DEVELOPER_ONLY_FEATURES = Object.keys(
  HELIX_USER_DEVELOPER_ONLY_FEATURE_REASONS,
) as Array<keyof typeof HELIX_USER_DEVELOPER_ONLY_FEATURE_REASONS>;

const THEORY_GATEWAY_PROOF_REASON =
  "Formal theory and evidence-closure tools remain a developer proof lane, not an ordinary-user workstation capability.";

export const HELIX_USER_DEVELOPER_ONLY_GATEWAY_CAPABILITY_REASONS = [
  { match: "exact", value: "theory-formal-verifier.prepare_request", reason: THEORY_GATEWAY_PROOF_REASON },
  { match: "exact", value: "theory-formal-verifier.plan", reason: THEORY_GATEWAY_PROOF_REASON },
  { match: "exact", value: "theory-formal-verifier.start", reason: THEORY_GATEWAY_PROOF_REASON },
  { match: "exact", value: "theory-formal-verifier.read_result", reason: THEORY_GATEWAY_PROOF_REASON },
  { match: "prefix", value: "theory-runtime-canary.", reason: THEORY_GATEWAY_PROOF_REASON },
  { match: "prefix", value: "theory-artifact-producer.", reason: THEORY_GATEWAY_PROOF_REASON },
  { match: "prefix", value: "theory-semantic-admitter.", reason: THEORY_GATEWAY_PROOF_REASON },
  { match: "prefix", value: "theory-independent-numerical-verifier.", reason: THEORY_GATEWAY_PROOF_REASON },
  { match: "prefix", value: "theory-experiment-procedure.", reason: THEORY_GATEWAY_PROOF_REASON },
  { match: "prefix", value: "scientific-evidence-closure.", reason: THEORY_GATEWAY_PROOF_REASON },
  { match: "prefix", value: "realtime_texture_pack.", reason: HELIX_USER_DEVELOPER_ONLY_FEATURE_REASONS.realtime_texture_pack },
  { match: "exact", value: "environment.brokerage.robinhood.read", reason: HELIX_USER_DEVELOPER_ONLY_FEATURE_REASONS.brokerage_environment },
  { match: "exact", value: "environment.minecraft.fabric_loopback.launch_and_join", reason: "Local Minecraft lifecycle control requires a trusted developer device and is not part of ordinary player action." },
] as const;

export const helixUserDeveloperOnlyGatewayCapabilityReason = (capabilityId: string): string | null =>
  HELIX_USER_DEVELOPER_ONLY_GATEWAY_CAPABILITY_REASONS.find((entry) =>
    entry.match === "exact" ? entry.value === capabilityId : capabilityId.startsWith(entry.value)
  )?.reason ?? null;

// These existing model/runtime ceilings are funding policy, not workstation
// permissions. Keep each variance explicit until payer-bound limits replace it.
export const HELIX_USER_RESOURCE_QUOTA_EXCEPTIONS = {
  model_tokens_per_turn: {
    limit: 16_000,
    reason: "Hosted model spend is not granted by an ordinary workstation account.",
  },
  model_tokens_per_day: {
    limit: 100_000,
    reason: "Daily hosted model spend needs a separate payer or allowance grant.",
  },
  runtime_minutes_per_day: {
    limit: 30,
    reason: "Hosted runtime duration needs a separate payer or allowance grant.",
  },
} as const satisfies Partial<Record<keyof HelixAccountCapabilityPolicy["quotas"], {
  limit: number;
  reason: string;
}>>;

export const HELIX_USER_HIDDEN_WORKSTATION_CONTROLS = [
  {
    match: "exact",
    value: "workstation.panel.image-lens.image-lens-panel.realtime-texture-pack",
    reason: HELIX_USER_DEVELOPER_ONLY_FEATURE_REASONS.realtime_texture_pack,
  },
  {
    match: "prefix",
    value: "workstation.panel.image-lens.realtime-texture-pack-controls.",
    reason: HELIX_USER_DEVELOPER_ONLY_FEATURE_REASONS.realtime_texture_pack,
  },
  {
    match: "prefix",
    value: "workstation.panel.image-lens:client/src/components/workstation/RealtimeTexturePackControls.tsx:",
    reason: HELIX_USER_DEVELOPER_ONLY_FEATURE_REASONS.realtime_texture_pack,
  },
  ...([
    "prepare-in-ask",
    "theory-experiment-target",
    "theory-experiment-badges",
    "input",
    "reset-projection",
    "continue-execution-closure-in-ask",
  ] as const).map((control) => ({
    match: "exact" as const,
    value: `workstation.panel.workflow-demo-lab.workflow-demo-lab-panel.${control}`,
    reason: "Theory experiment preparation and execution closure remain developer-only proof work; the public projection stays visible.",
  })),
  {
    match: "exact",
    value: "workstation.panel.postulate-board.postulate-board-panel.void-copy-graph-review-packet-proposal-postulate",
    reason: "Graph patch review packets remain a developer workflow; accepted postulate cards stay public.",
  },
] as const;

export const isHelixUserWorkstationControlVisible = (controlId: string): boolean =>
  !HELIX_USER_HIDDEN_WORKSTATION_CONTROLS.some((entry) =>
    entry.match === "exact" ? controlId === entry.value : controlId.startsWith(entry.value));

export const HELIX_DEVELOPER_ACCOUNT_POLICY: HelixAccountCapabilityPolicy = {
  schema: HELIX_ACCOUNT_CAPABILITY_POLICY_SCHEMA,
  account_type: "developer",
  max_workstation_permission: "danger",
  allowed_panels: ["*"],
  locked_panels: [],
  locked_features: [],
  allowed_runtime_agents: ["*"],
  allowed_workstation_capabilities: ["*"],
  locked_workstation_capabilities: [],
  feature_flags: [
    "advanced_helix_ask_controls",
    "brokerage_environment",
    "exact_model_override",
    "installed_service_management",
    "local_hosted_budget",
    "local_developer_usb_access",
    "local_solar_source_inspection",
    "private_clock_connection",
    "profile_connections",
    "realtime_texture_pack",
    "docs_viewer_print_pdf_export",
    "friends_parties",
    "runtime_agent_controls",
    "room_source_ingress",
    "shared_realtime_rooms",
    "solar_cache_management",
    "workstation_gateway_act",
  ],
  quotas: {
    profile_storage_bytes: 5 * 1024 * 1024,
    model_tokens_per_turn: 64_000,
    model_tokens_per_day: 1_000_000,
    runtime_minutes_per_day: 240,
  },
};

export const HELIX_USER_ACCOUNT_POLICY: HelixAccountCapabilityPolicy = {
  schema: HELIX_ACCOUNT_CAPABILITY_POLICY_SCHEMA,
  account_type: "user",
  max_workstation_permission: "danger",
  allowed_panels: ["*"],
  locked_panels: [...HELIX_LOCKED_WORKSTATION_PANEL_IDS],
  locked_features: [...HELIX_USER_DEVELOPER_ONLY_FEATURES],
  allowed_runtime_agents: ["*"],
  allowed_workstation_capabilities: ["*"],
  locked_workstation_capabilities: [],
  feature_flags: [
    ...HELIX_DEVELOPER_ACCOUNT_POLICY.feature_flags.filter(
      (flag) => !HELIX_USER_DEVELOPER_ONLY_FEATURES.includes(
        flag as (typeof HELIX_USER_DEVELOPER_ONLY_FEATURES)[number],
      ),
    ),
  ],
  quotas: {
    ...HELIX_DEVELOPER_ACCOUNT_POLICY.quotas,
    model_tokens_per_turn: HELIX_USER_RESOURCE_QUOTA_EXCEPTIONS.model_tokens_per_turn.limit,
    model_tokens_per_day: HELIX_USER_RESOURCE_QUOTA_EXCEPTIONS.model_tokens_per_day.limit,
    runtime_minutes_per_day: HELIX_USER_RESOURCE_QUOTA_EXCEPTIONS.runtime_minutes_per_day.limit,
  },
};

export const HELIX_SIGNED_OUT_ACCOUNT_POLICY: HelixAccountCapabilityPolicy = {
  ...HELIX_USER_ACCOUNT_POLICY,
  max_workstation_permission: "act",
  allowed_runtime_agents: ["codex"],
  allowed_workstation_capabilities: [...HELIX_PUBLIC_UI_WORKSTATION_CAPABILITY_IDS],
  locked_workstation_capabilities: ["permission:write", "permission:danger"],
  locked_features: [
    ...HELIX_USER_DEVELOPER_ONLY_FEATURES,
    "advanced_helix_ask_controls",
    "friends_parties",
    "installed_service_management",
    "profile_connections",
    "runtime_agent_controls",
    "workstation_gateway_act",
  ],
  feature_flags: HELIX_USER_ACCOUNT_POLICY.feature_flags.filter(
    (flag) => flag !== "advanced_helix_ask_controls" &&
      flag !== "friends_parties" &&
      flag !== "installed_service_management" &&
      flag !== "profile_connections" &&
      flag !== "runtime_agent_controls" &&
      flag !== "workstation_gateway_act",
  ),
};

const PERMISSION_RANK: Record<HelixWorkstationPermissionProfile, number> = {
  observe: 0,
  read: 1,
  act: 2,
  write: 3,
  danger: 4,
};

const MODE_TO_PERMISSION: Record<string, HelixWorkstationPermissionProfile> = {
  observe: "observe",
  read: "read",
  act: "act",
  verify: "read",
  write: "write",
  danger: "danger",
};

const copyPolicy = (
  policy: HelixAccountCapabilityPolicy,
): HelixAccountCapabilityPolicy => ({
  ...policy,
  allowed_panels: [...policy.allowed_panels],
  locked_panels: [...policy.locked_panels],
  locked_features: [...policy.locked_features],
  allowed_runtime_agents: [...policy.allowed_runtime_agents],
  allowed_workstation_capabilities: [...policy.allowed_workstation_capabilities],
  locked_workstation_capabilities: [...policy.locked_workstation_capabilities],
  feature_flags: [...policy.feature_flags],
  quotas: { ...policy.quotas },
});

export const buildHelixAccountCapabilityPolicy = (
  accountType: HelixAccountType,
): HelixAccountCapabilityPolicy =>
  copyPolicy(accountType === "developer"
    ? HELIX_DEVELOPER_ACCOUNT_POLICY
    : HELIX_USER_ACCOUNT_POLICY);

export const buildHelixSignedOutAccountCapabilityPolicy = (): HelixAccountCapabilityPolicy =>
  copyPolicy(HELIX_SIGNED_OUT_ACCOUNT_POLICY);

export const buildHelixSharedRealtimeRoomsExperimentPolicy = (
  accountType: HelixAccountType,
): HelixAccountCapabilityPolicy => {
  const policy = buildHelixAccountCapabilityPolicy(accountType);
  if (!policy.feature_flags.includes("shared_realtime_rooms")) {
    policy.feature_flags.push("shared_realtime_rooms");
  }
  policy.locked_features = policy.locked_features.filter(
    (feature) => feature !== "shared_realtime_rooms",
  );
  return policy;
};

export const helixPermissionRank = (
  permission: HelixWorkstationPermissionProfile | string | null | undefined,
): number => {
  const normalized = typeof permission === "string" ? permission.trim() : "";
  return PERMISSION_RANK[normalized as HelixWorkstationPermissionProfile] ?? -1;
};

export const helixPolicyAllowsPermission = (
  policy: HelixAccountCapabilityPolicy,
  permission: HelixWorkstationPermissionProfile | string | null | undefined,
): boolean => {
  const policyRank = helixPermissionRank(policy.max_workstation_permission);
  const requestedRank = helixPermissionRank(permission);
  return policyRank >= 0 && requestedRank >= 0 && policyRank >= requestedRank;
};

export const capHelixWorkstationModeForPolicy = (
  policy: HelixAccountCapabilityPolicy,
  mode: string | null | undefined,
): "observe" | "read" | "act" | "verify" => {
  const normalized = typeof mode === "string" && mode.trim()
    ? mode.trim()
    : "read";
  const requestedPermission = MODE_TO_PERMISSION[normalized] ?? "read";
  if (helixPolicyAllowsPermission(policy, requestedPermission)) {
    return normalized === "act" || normalized === "observe" || normalized === "verify"
      ? normalized
      : "read";
  }
  if (helixPolicyAllowsPermission(policy, "act")) return "act";
  if (helixPolicyAllowsPermission(policy, "read")) return "read";
  return "observe";
};

export const resolveHelixAccountPanelAccess = (
  policy: HelixAccountCapabilityPolicy | null | undefined,
  panelId: string,
): { state: HelixAccountPolicyAccessState; reason: string | null } => {
  const normalizedPanelId = panelId.trim();
  if (!normalizedPanelId) return { state: "hidden", reason: "missing_panel_id" };
  const activePolicy = policy ?? HELIX_SIGNED_OUT_ACCOUNT_POLICY;
  if (activePolicy.locked_panels.includes(normalizedPanelId)) {
    return { state: "locked", reason: "panel_locked_by_account_policy" };
  }
  if (
    activePolicy.allowed_panels.includes("*") ||
    activePolicy.allowed_panels.includes(normalizedPanelId)
  ) {
    return { state: "available", reason: null };
  }
  return { state: "locked", reason: "panel_outside_account_policy" };
};

export const resolveHelixRuntimeAgentAccess = (
  policy: HelixAccountCapabilityPolicy | null | undefined,
  agentRuntimeId: string,
): { state: HelixAccountPolicyAccessState; reason: string | null } => {
  const normalizedAgentId = agentRuntimeId.trim();
  if (!normalizedAgentId) return { state: "hidden", reason: "missing_agent_runtime" };
  const activePolicy = policy ?? HELIX_SIGNED_OUT_ACCOUNT_POLICY;
  if (
    activePolicy.allowed_runtime_agents.includes("*") ||
    activePolicy.allowed_runtime_agents.includes(normalizedAgentId)
  ) {
    return { state: "available", reason: null };
  }
  return { state: "locked", reason: "runtime_agent_outside_account_policy" };
};

export const resolveHelixWorkstationCapabilityAccess = (
  policy: HelixAccountCapabilityPolicy | null | undefined,
  input: {
    capability_id: string;
    permission_profile_required?: HelixWorkstationPermissionProfile | string | null;
    safety_tags?: readonly string[];
  },
): { state: HelixAccountPolicyAccessState; reason: string | null } => {
  const activePolicy = policy ?? HELIX_SIGNED_OUT_ACCOUNT_POLICY;
  if (activePolicy.locked_workstation_capabilities.includes(input.capability_id)) {
    return { state: "locked", reason: "capability_locked_by_account_policy" };
  }
  if (
    input.permission_profile_required !== undefined &&
    !helixPolicyAllowsPermission(activePolicy, input.permission_profile_required)
  ) {
    return { state: "locked", reason: "capability_permission_exceeds_account_policy" };
  }
  if (
    activePolicy.account_type !== "developer" &&
    input.safety_tags?.includes("developer_only")
  ) {
    return { state: "locked", reason: "capability_developer_only" };
  }
  if (
    activePolicy.allowed_workstation_capabilities.includes("*") ||
    activePolicy.allowed_workstation_capabilities.includes(input.capability_id) ||
    (
      input.permission_profile_required &&
      activePolicy.allowed_workstation_capabilities.includes(
        `permission:${input.permission_profile_required}`,
      )
    )
  ) {
    return { state: "available", reason: null };
  }
  return { state: "locked", reason: "capability_outside_account_policy" };
};

export type HelixAccountSessionProfile = {
  profile_id: string;
  display_name: string;
  email?: string | null;
  email_verified_at?: string | null;
  auth_mode:
    | "web_auth"
    | "local_dev_profile"
    | "local_password_profile"
    | "password_account"
    | "guest";
  account_type?: HelixAccountType;
  provider?: "google" | "external_oauth" | "local" | "guest" | null;
  provider_alias?: string | null;
  provider_subject?: string | null;
  picture_url?: string | null;
  created_at: string;
  updated_at: string;
};

export type HelixAccountLinkedAccount = {
  provider:
    | "discord"
    | "minehut"
    | "browser"
    | "local"
    | "google"
    | "auth0"
    | "guest";
  external_id: string;
  display_name?: string | null;
  status: "linked" | "pending" | "revoked";
  authority?: "owner" | "commander" | "participant" | "viewer" | null;
  linked_at?: string | null;
};

export type HelixAccountUsageSummary = {
  thread_count: number;
  item_count: number;
  answer_count: number;
  tool_observation_count: number;
  validation_count: number;
  estimated_token_count: number;
  window_started_at: string;
  window_ended_at: string;
};

export type HelixAccountSession = {
  schema: typeof HELIX_ACCOUNT_SESSION_SCHEMA;
  session_id: string;
  profile: HelixAccountSessionProfile;
  account_policy: HelixAccountCapabilityPolicy;
  status: "active" | "signed_out";
  memory_scope: "profile" | "session_only";
  created_at: string;
  updated_at: string;
  expires_at?: string | null;
};

export type HelixSharedRealtimeRoomsExperimentStatus = {
  available: boolean;
  enabled: boolean;
  opted_in?: boolean;
  guest_session: boolean;
  guest_hosting_allowed: boolean;
  session_expires_at: string | null;
};

export type HelixAccountSessionStatus = {
  schema: typeof HELIX_ACCOUNT_SESSION_STATUS_SCHEMA;
  ok: boolean;
  session: HelixAccountSession | null;
  account_policy: HelixAccountCapabilityPolicy;
  linked_accounts: HelixAccountLinkedAccount[];
  profile_ingress_tokens: HelixProfileIngressTokenSummary[];
  profile_ingress_usage: HelixProfileIngressUsageSummary;
  usage: HelixAccountUsageSummary;
  experimental_features?: {
    shared_realtime_rooms: HelixSharedRealtimeRoomsExperimentStatus;
  };
  auth_boundary: {
    credential_collection_allowed_in_agents: false;
    raw_password_stored: false;
    discord_bot_password_collection_allowed: false;
    recommended_flow: "web_auth_or_oauth_link" | "dev_local_password_profile";
    local_password_profile_available?: boolean;
    local_password_profile_dev_default?: boolean;
  };
};

export type HelixAccountSessionReceipt = {
  schema: typeof HELIX_ACCOUNT_SESSION_RECEIPT_SCHEMA;
  ok: boolean;
  session: HelixAccountSession | null;
  message: string;
  error?: string | null;
  raw_password_stored: false;
  credential_collection_allowed_in_agents: false;
  auth_method?:
    | "web_auth"
    | "local_dev_profile"
    | "local_password_profile"
    | "password_account"
    | "guest"
    | null;
  show_password_reset_hint?: boolean;
};
