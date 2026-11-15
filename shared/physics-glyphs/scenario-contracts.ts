import { z } from "zod";
import { quantumGlyphStorySchema } from "./glyph-story-contracts";
import { physicsScenarioV2Schema, validatePhysicsScenarioV2, PHYSICS_SCENARIO_V2_JSON_SCHEMA, PHYSICS_SCENARIO_V2_DRAFT_JSON_SCHEMA } from "./scenario-v2-contracts";
import type { PhysicsScenarioV2 } from "./scenario-v2-contracts";
import { physicsScenarioV3Schema, validatePhysicsScenarioV3, PHYSICS_SCENARIO_V3_JSON_SCHEMA, PHYSICS_SCENARIO_V3_DRAFT_JSON_SCHEMA, type PhysicsScenarioV3 } from "./scenario-v3-contracts";
import { SCENARIO_KINDS, SCENARIO_PERSPECTIVES, SCENARIO_STATE_CATALOG, SCENARIO_MECHANISM_CATALOG, type ScenarioStateConcept } from "./scenario-catalog";

const id = z.string().regex(/^[a-z][a-z0-9_.-]{0,79}$/);
export const scenarioClassificationSchema = z.enum(["known", "assumed", "unknown", "not_required"]);
const provenance = z.enum(["catalog", "question", "user_supplied", "assumption", "unspecified"]);
export const physicsScenarioDraftSchema = z.object({
  schema: z.literal("helix.physics_scenario.v1"), question: z.string().trim().min(3).max(2000), title: z.string().trim().min(1).max(120),
  representation: z.literal("qualitative"),
  story: quantumGlyphStorySchema.optional(),
  objects: z.array(z.object({ id, label: z.string().trim().min(1).max(100), kind: z.enum(SCENARIO_KINDS), depiction: z.enum(["hand", "slab", "block"]).optional(),
    contactPair: z.object({ from: id, to: id }).strict().optional() }).strict()).min(1).max(24),
  states: z.array(z.object({ id, subjectId: id, conceptId: z.enum(Object.keys(SCENARIO_STATE_CATALOG) as [keyof typeof SCENARIO_STATE_CATALOG, ...Array<keyof typeof SCENARIO_STATE_CATALOG>]),
    valueId: id, classification: scenarioClassificationSchema, provenance }).strict()).min(1).max(120),
  mechanisms: z.array(z.object({ id, conceptId: z.enum(Object.keys(SCENARIO_MECHANISM_CATALOG) as [keyof typeof SCENARIO_MECHANISM_CATALOG, ...Array<keyof typeof SCENARIO_MECHANISM_CATALOG>]),
    participantIds: z.array(id).min(1).max(24), classification: z.enum(["relevant", "not_required", "undetermined"]) }).strict()).min(1).max(12),
  relationships: z.array(z.object({ from: id, to: id, relation: z.enum(["has_part", "contacts"]) }).strict()).max(48),
  perspectives: z.array(z.enum(SCENARIO_PERSPECTIVES)).min(1).max(4),
}).strict();
export type PhysicsScenario = z.infer<typeof physicsScenarioDraftSchema>;

export function scenarioSemanticIssues(s: PhysicsScenario): Array<{ path: string; code: string }> {
  const issues: Array<{ path: string; code: string }> = [], add = (path: string, code: string) => issues.push({ path, code });
  if (JSON.stringify(s).length > 32768) add("scenario", "scenario_size_limit");
  const ids = [...s.objects, ...s.states, ...s.mechanisms].map(x => x.id);
  if (new Set(ids).size !== ids.length) add("ids", "duplicate_identity");
  if (new Set(s.perspectives).size !== s.perspectives.length) add("perspectives", "duplicate_perspective");
  const objects = new Map(s.objects.map(o => [o.id, o]));
  if (s.story) {
    const selected = s.story.mechanismIds;
    if (new Set(selected).size !== selected.length) add("story", "duplicate_story_mechanism");
    if (!selected.includes(s.story.hingeMechanismId)) add("story", "hinge_must_belong_to_story");
    for (const [index, mechanismId] of selected.entries()) {
      const mechanism = s.mechanisms.find(m => m.id === mechanismId);
      if (!mechanism || mechanism.classification !== "relevant") { add("story", "story_requires_relevant_mechanism"); continue; }
      for (const dependency of SCENARIO_MECHANISM_CATALOG[mechanism.conceptId].dependsOn) {
        if (!selected.slice(0, index).some(id => s.mechanisms.some(m => m.id === id && m.conceptId === dependency))) add("story", "story_dependency_order_required");
      }
    }
    const placements = s.story.placements ?? [];
    if (new Set(placements.map(p => p.objectId)).size !== placements.length) add("story", "duplicate_story_placement");
    if (placements.some(p => objects.get(p.objectId)?.kind !== "material")) add("story", "story_placement_requires_material");
  }
  const interfaces = s.objects.filter(o => o.kind === "interface");
  const pairs = s.relationships.filter(r => r.relation === "contacts");
  const pairKey = (from: string, to: string) => [from, to].sort().join(":");
  const explicitBindings = interfaces.some(o => o.contactPair !== undefined) || interfaces.length > 1 || pairs.length > 1;
  if (interfaces.length > 4) add("objects", "contact_interface_limit");
  if (new Set(pairs.map(p => pairKey(p.from, p.to))).size !== pairs.length) add("relationships", "duplicate_contact_pair");
  if (explicitBindings) {
    const boundPairs = new Set<string>();
    for (const contact of interfaces) {
      const pair = contact.contactPair;
      if (!pair) { add("objects", "explicit_contact_pair_required"); continue; }
      const key = pairKey(pair.from, pair.to);
      if (objects.get(pair.from)?.kind !== "material" || objects.get(pair.to)?.kind !== "material" || pair.from === pair.to) add("objects", "invalid_interface_contact_pair");
      if (!pairs.some(p => p.from === pair.from && p.to === pair.to)) add("relationships", "interface_contact_relationship_required");
      if (boundPairs.has(key)) add("objects", "duplicate_interface_binding");
      boundPairs.add(key);
    }
    if (pairs.some(p => !boundPairs.has(pairKey(p.from, p.to)))) add("objects", "contact_pair_interface_required");
  }
  for (const object of s.objects) {
    if (object.depiction && object.kind !== "material") add("objects", "depiction_requires_material");
    if (object.contactPair && object.kind !== "interface") add("objects", "contact_pair_requires_interface");
    if (object.kind === "electron_ensemble") for (const required of ["electron.spin", "electron.statistics", "electron.polarization", "electron.many_body_state"]) {
      if (!s.states.some(state => state.subjectId === object.id && state.conceptId === required)) add("states", `missing_state:${object.id}:${required}`);
    }
  }
  const stateKeys = new Set<string>();
  s.states.forEach((state, i) => {
    const path = `states.${i}`, concept = SCENARIO_STATE_CATALOG[state.conceptId], object = objects.get(state.subjectId);
    const key = `${state.subjectId}:${state.conceptId}`;
    if (stateKeys.has(key)) add(path, "duplicate_state"); stateKeys.add(key);
    if (!object || !(concept.subjects as readonly string[]).includes(object.kind)) add(path, "incompatible_state_subject");
    if (!Object.hasOwn(concept.values, state.valueId)) add(path, "unsupported_state_value");
    const intrinsic = "intrinsic" in concept && concept.intrinsic;
    if (intrinsic && (state.classification !== "known" || state.provenance !== "catalog")) add(path, "intrinsic_fact_requires_catalog_provenance");
    if (state.valueId === "unspecified" && (state.classification !== "unknown" || state.provenance !== "unspecified")) add(path, "unspecified_state_is_unknown");
    if (state.classification === "unknown" && state.valueId !== "unspecified") add(path, "unknown_state_cannot_supply_value");
    if (state.classification === "assumed" && state.provenance !== "assumption") add(path, "assumption_requires_assumption_provenance");
    if (!intrinsic && state.classification === "known" && state.provenance !== "user_supplied") add(path, "scenario_fact_requires_user_provenance");
    if (state.classification === "not_required") add(path, "state_must_describe_state_use_mechanism_for_not_required");
  });
  const mechanismKeys = new Set<string>();
  s.mechanisms.forEach((m, i) => {
    const path = `mechanisms.${i}`, definition = SCENARIO_MECHANISM_CATALOG[m.conceptId];
    if (mechanismKeys.has(m.conceptId)) add(path, "duplicate_mechanism"); mechanismKeys.add(m.conceptId);
    if (new Set(m.participantIds).size !== m.participantIds.length) add(path, "duplicate_participant");
    for (const participant of m.participantIds) {
      const object = objects.get(participant);
      if (!object || !(definition.participants as readonly string[]).includes(object.kind)) add(path, "incompatible_mechanism_participant");
      if (m.conceptId === "electromagnetic.interaction" && m.classification === "relevant" && object?.kind === "material") {
        for (const kind of ["electron_ensemble", "atomic_core"]) if (!s.relationships.some(r => r.relation === "has_part" && r.from === object.id && objects.get(r.to)?.kind === kind)) add(path, `material_constituent_required:${object.id}:${kind}`);
      }
      for (const required of definition.requiredStates) {
        const state = s.states.find(x => x.subjectId === participant && x.conceptId === required);
        if (!state) add(path, `missing_state:${participant}:${required}`);
        else if (m.classification === "relevant" && required === "material.structure" && state.valueId !== "bonded") add(path, "bonded_structure_required");
      }
    }
    if (m.classification === "relevant") for (const dependency of definition.dependsOn) {
      if (!s.mechanisms.some(other => other.conceptId === dependency && other.classification === "relevant")) add(path, `missing_mechanism:${dependency}`);
    }
    if (m.conceptId === "magnetic.collective_alignment" && m.classification === "relevant") add(path, "magnetic_contact_model_not_supported");
  });
  for (const [i, r] of s.relationships.entries()) {
    const from = objects.get(r.from), to = objects.get(r.to);
    if (!from || !to || r.from === r.to) add(`relationships.${i}`, "invalid_relationship");
    else if (r.relation === "has_part" && (from.kind !== "material" || !(to.kind === "electron_ensemble" || to.kind === "atomic_core"))) add(`relationships.${i}`, "invalid_material_part");
    else if (r.relation === "contacts" && (from.kind !== "material" || to.kind !== "material")) add(`relationships.${i}`, "invalid_contact_pair");
  }
  for (const object of s.objects.filter(x => x.kind === "electron_ensemble" || x.kind === "atomic_core")) {
    if (s.relationships.filter(r => r.relation === "has_part" && r.to === object.id).length !== 1) add("relationships", `unique_material_owner_required:${object.id}`);
  }
  if (s.mechanisms.some(m => m.conceptId === "contact.normal_response" && m.classification === "relevant")) {
    if (!explicitBindings && (pairs.length !== 1 || interfaces.length !== 1)) add("relationships", "single_contact_pair_required");
    for (const contact of interfaces) if (!s.mechanisms.some(m => m.conceptId === "contact.normal_response" && m.classification === "relevant" && m.participantIds.includes(contact.id))) add("mechanisms", `contact_interface_response_required:${contact.id}`);
    for (const pair of pairs) for (const materialId of [pair.from, pair.to]) {
      if (!s.mechanisms.some(m => m.conceptId === "electromagnetic.interaction" && m.classification === "relevant" && m.participantIds.includes(materialId))) add("mechanisms", `contact_material_em_required:${materialId}`);
      if (!s.mechanisms.some(m => m.conceptId === "material.bonding" && m.classification === "relevant" && m.participantIds.includes(materialId))) add("mechanisms", `contact_material_bonding_required:${materialId}`);
      const parts = s.relationships.filter(r => r.from === materialId && r.relation === "has_part");
      if (!parts.some(r => objects.get(r.to)?.kind === "atomic_core")) add("relationships", `atomic_core_required:${materialId}`);
      if (!parts.some(r => objects.get(r.to)?.kind === "electron_ensemble" && s.mechanisms.some(m => m.conceptId === "quantum.fermionic_statistics" && m.classification === "relevant" && m.participantIds.includes(r.to)))) add("mechanisms", `contact_electron_statistics_required:${materialId}`);
    }
  }
  for (const mechanism of s.mechanisms.filter(m => m.conceptId === "material.bulk_deformation" && m.classification === "relevant")) {
    for (const materialId of mechanism.participantIds) {
      const contacts = interfaces.filter(contact => contact.contactPair ? [contact.contactPair.from, contact.contactPair.to].includes(materialId) : pairs.length === 1 && [pairs[0].from, pairs[0].to].includes(materialId));
      if (contacts.length === 0) add("mechanisms", `deformation_contact_required:${materialId}`);
      for (const contact of contacts) if (!s.states.some(state => state.subjectId === contact.id && state.conceptId === "contact.loading")) add("states", `deformation_loading_required:${contact.id}`);
      if (!s.mechanisms.some(m => m.conceptId === "material.bonding" && m.classification === "relevant" && m.participantIds.includes(materialId))) add("mechanisms", `deformation_bonding_required:${materialId}`);
    }
  }
  return issues;
}

export const physicsScenarioV1Schema = physicsScenarioDraftSchema.superRefine((scenario, context) => {
  for (const issue of scenarioSemanticIssues(scenario)) context.addIssue({ code: z.ZodIssueCode.custom, path: issue.path.split("."), message: issue.code });
});
export const physicsScenarioSchema = z.union([physicsScenarioV1Schema, physicsScenarioV2Schema, physicsScenarioV3Schema]);
export type PhysicsScenarioDocument = PhysicsScenario | PhysicsScenarioV2 | PhysicsScenarioV3;
export function validatePhysicsScenario(value: unknown) {
  if (value && typeof value === "object" && "schema" in value && value.schema === "helix.physics_scenario.v3") return validatePhysicsScenarioV3(value);
  if (value && typeof value === "object" && "schema" in value && value.schema === "helix.physics_scenario.v2") return validatePhysicsScenarioV2(value);
  const parsed = physicsScenarioDraftSchema.safeParse(value);
  const issues = parsed.success ? scenarioSemanticIssues(parsed.data) : parsed.error.issues.map(i => ({ path: i.path.join("."), code: i.message }));
  const valid = parsed.success && issues.length === 0;
  return { schema: "helix.physics_scenario_validation.v1" as const, valid, publicationReady: valid, publicationIssues: [] as Array<{ path: string; code: string }>, expectedBinding: null,
    coverage: { schema: "helix.physics_question_coverage.v1" as const, status: "unassessed" as const, requirements: [], eligibleMechanismIds: [], meaning: "Legacy scenario; question coverage was not assessed.", sourceIdentityAuthenticated: false as const },
    issues, validationScope: "schema_and_registered_semantic_constraints_not_empirical_truth" as const,
    calculationExecuted: false as const, sourceIdentityAuthenticated: false as const,
    assistant_answer: false as const, terminal_eligible: false as const, raw_content_included: false as const };
}

const object = (properties: Record<string, unknown>, required = Object.keys(properties)) => ({ type: "object", additionalProperties: false, properties, required });
const text = (maxLength: number) => ({ type: "string", minLength: 1, maxLength });
const identifier = { type: "string", pattern: "^[a-z][a-z0-9_.-]{0,79}$" };
const list = (items: unknown, minItems: number, maxItems: number) => ({ type: "array", items, minItems, maxItems });
export const PHYSICS_SCENARIO_V1_JSON_SCHEMA = object({
  schema: { const: "helix.physics_scenario.v1" }, question: { ...text(2000), minLength: 3 }, title: text(120), representation: { const: "qualitative" },
  objects: list(object({ id: identifier, label: text(100), kind: { enum: SCENARIO_KINDS }, depiction: { enum: ["hand", "slab", "block"] }, contactPair: object({ from: identifier, to: identifier }) }, ["id", "label", "kind"]), 1, 24),
  states: list(object({ id: identifier, subjectId: identifier, conceptId: { enum: Object.keys(SCENARIO_STATE_CATALOG) }, valueId: identifier,
    classification: { enum: scenarioClassificationSchema.options }, provenance: { enum: provenance.options } }), 1, 120),
  mechanisms: list(object({ id: identifier, conceptId: { enum: Object.keys(SCENARIO_MECHANISM_CATALOG) }, participantIds: list(identifier, 1, 24), classification: { enum: ["relevant", "not_required", "undetermined"] } }), 1, 12),
  relationships: list(object({ from: identifier, to: identifier, relation: { enum: ["has_part", "contacts"] } }), 0, 48),
  perspectives: list({ enum: SCENARIO_PERSPECTIVES }, 1, 4),
  story: object({ schema: { const: "helix.quantum_glyph_story.v1" }, mechanismIds: list(identifier, 1, 12), hingeMechanismId: identifier,
    placements: list(object({ objectId: identifier, x: { type: "number", minimum: 0, maximum: 1 }, y: { type: "number", minimum: 0, maximum: 1 } }), 0, 12) }, ["schema", "mechanismIds", "hingeMechanismId"]),
}, ["schema", "question", "title", "representation", "objects", "states", "mechanisms", "relationships", "perspectives"]);
export const PHYSICS_SCENARIO_JSON_SCHEMA = { oneOf: [PHYSICS_SCENARIO_V1_JSON_SCHEMA, PHYSICS_SCENARIO_V2_JSON_SCHEMA, PHYSICS_SCENARIO_V3_JSON_SCHEMA] };
export const PHYSICS_SCENARIO_DRAFT_JSON_SCHEMA = { oneOf: [PHYSICS_SCENARIO_V1_JSON_SCHEMA, PHYSICS_SCENARIO_V2_DRAFT_JSON_SCHEMA, PHYSICS_SCENARIO_V3_DRAFT_JSON_SCHEMA] };
