import { z } from "zod";
import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex } from "@noble/hashes/utils";
import { findHelixUnitDefinition, formatHelixDimensionSignature } from "../helix-physical-units";
import { PHYSICS_GLYPH_PARTICLES } from "./particle-catalog";
import { V2_DOMAINS, V2_MARK_MEANINGS, V2_MARK_ROLES, V2_MECHANISMS, V2_OBJECT_KINDS, V2_SOURCES, V2_STATES } from "./scenario-v2-catalog";

const id = z.string().regex(/^[a-z][a-z0-9_.-]{0,79}$/);
const label = z.string().trim().min(1).max(160);
const refs = () => z.array(id).max(32);
const sourceIds = z.array(z.enum(Object.keys(V2_SOURCES) as [keyof typeof V2_SOURCES, ...Array<keyof typeof V2_SOURCES>])).min(1).max(8);
const coordinate = z.number().finite().min(0).max(1);
const particleId = z.enum(PHYSICS_GLYPH_PARTICLES.map(p => p[0]) as [string, ...string[]]);
const quantity = z.object({ value: z.number().finite().nullable(), unit: z.string().min(1).max(32), uncertainty: z.number().finite().min(0).nullable().optional() }).strict();
const provenance = z.object({ kind: z.enum(["catalog", "question", "assumption", "unspecified", "external_receipt"]),
  reference: z.string().min(1).max(500).optional(), authenticated: z.literal(false) }).strict();
const point = z.tuple([coordinate, coordinate]);
const primitive = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("line"), points: z.array(point).min(2).max(24), dashed: z.boolean().optional() }).strict(),
  z.object({ kind: z.literal("circle"), center: point, radius: z.number().finite().min(.01).max(.5) }).strict(),
  z.object({ kind: z.literal("rect"), origin: point, width: coordinate, height: coordinate }).strict(),
  z.object({ kind: z.literal("text"), at: point, text: z.string().min(1).max(40) }).strict(),
]);
export const physicsScenarioV2DraftSchema = z.object({
  schema: z.literal("helix.physics_scenario.v2"), question: z.string().min(3).max(2000), title: z.string().trim().min(1).max(120), representation: z.literal("qualitative"),
  objects: z.array(z.object({ id, label, kind: z.enum(V2_OBJECT_KINDS), particleId: particleId.optional() }).strict()).max(24),
  fields: z.array(z.object({ id, label, kind: z.literal("electric_field"), sourceIds: refs(), geometryId: id.optional() }).strict()).max(8),
  states: z.array(z.object({ id, subjectId: id, conceptId: z.enum(Object.keys(V2_STATES) as [keyof typeof V2_STATES, ...Array<keyof typeof V2_STATES>]),
    valueId: id, status: z.enum(["known", "assumed", "unknown", "declared", "calculated", "observed"]), provenance, quantity: quantity.optional() }).strict()).max(128),
  mechanisms: z.array(z.object({ id, conceptId: z.enum(Object.keys(V2_MECHANISMS) as [keyof typeof V2_MECHANISMS, ...Array<keyof typeof V2_MECHANISMS>]), roles: z.record(id) }).strict()).max(16),
  processes: z.array(z.object({ id, label, kind: z.enum(["interaction", "energy_transfer", "time_evolution"]), mechanismIds: refs(), fromIds: refs(), toIds: refs() }).strict()).max(24),
  geometry: z.array(z.object({ id, subjectId: id, kind: z.enum(["body", "spring", "slab", "segment", "region"]), frame: label, stateIds: refs() }).strict()).max(24),
  boundaryConditions: z.array(z.object({ id, label, subjectIds: refs(), stateIds: refs() }).strict()).max(24),
  observables: z.array(z.object({ id, label, subjectId: id, stateId: id, meaning: z.literal("supplied_input_not_computed") }).strict()).max(24),
  scaleLinks: z.array(z.object({ id, label, fromIds: refs(), toIds: refs(), fromScale: z.enum(["quantum", "atomic", "collective", "macroscopic"]),
    toScale: z.enum(["quantum", "atomic", "collective", "macroscopic"]), meaning: z.enum(["context", "model_approximation"]), modelRef: label, sourceIds, assumptionStateIds: refs() }).strict()).max(16),
  intent: z.object({ requirements: z.array(z.object({ id, claim: z.string().min(1).max(500), domain: z.enum(V2_DOMAINS), subjectIds: refs(), mechanismIds: refs(),
    requiredConceptIds: refs(), gap: z.string().min(1).max(500).optional() }).strict()).min(1).max(24) }).strict(),
  story: z.object({ schema: z.literal("helix.quantum_glyph_story.v2"), steps: z.array(z.object({ id, title: label, mechanismIds: z.array(id).min(1).max(16),
    explains: refs(), caption: z.string().min(1).max(700).optional() }).strict()).max(12), hingeStepId: id.optional(),
    placements: z.array(z.object({ objectId: id, x: coordinate, y: coordinate }).strict()).max(24),
    notationDefinitions: z.array(z.object({ id: z.string().regex(/^notation\.[a-z][a-z0-9_.-]{0,60}$/), label, role: z.enum(V2_MARK_ROLES), meaningRef: id,
      primitives: z.array(primitive).min(1).max(16) }).strict()).max(16),
    marks: z.array(z.object({ definitionId: id, subjectIds: z.array(id).min(1).max(8), x: coordinate, y: coordinate, revealAt: z.number().int().min(1).max(12) }).strict()).max(32),
  }).strict(),
  perspectives: z.array(z.enum(["everyday", "atomic", "quantum", "interaction"])).min(1).max(4),
  binding: z.object({ questionHash: z.string().regex(/^[a-f0-9]{64}$/), contentHash: z.string().regex(/^[a-f0-9]{64}$/), catalogHash: z.string().regex(/^[a-f0-9]{64}$/) }).strict().optional(),
}).strict();
export type PhysicsScenarioV2 = z.infer<typeof physicsScenarioV2DraftSchema>;
export type ScenarioV2Issue = { path: string; code: string };

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") return `{${Object.keys(value).filter(k => (value as Record<string, unknown>)[k] !== undefined).sort().map(k => `${JSON.stringify(k)}:${canonical((value as Record<string, unknown>)[k])}`).join(",")}}`;
  return JSON.stringify(value);
}
/** A content identity, not a signed scientific assessment or permission receipt. */
export function bindPhysicsScenarioV2(s: PhysicsScenarioV2) {
  const { question, binding: _binding, ...content } = s;
  const hash = (value: unknown) => bytesToHex(sha256(new TextEncoder().encode(canonical(value))));
  return { questionHash: hash(question), contentHash: hash(content), catalogHash: hash({ particles: PHYSICS_GLYPH_PARTICLES, objects: V2_OBJECT_KINDS, marks: V2_MARK_MEANINGS, states: V2_STATES, mechanisms: V2_MECHANISMS, sources: V2_SOURCES }) };
}
export function scenarioV2SemanticIssues(s: PhysicsScenarioV2): ScenarioV2Issue[] {
  const issues: ScenarioV2Issue[] = [], add = (path: string, code: string) => issues.push({ path, code });
  if (s.question.trim().length < 3) add("question", "meaningful_question_required");
  if (JSON.stringify(s).length > 131072) add("scenario", "scenario_size_limit");
  if (s.objects.filter(o => !["atomic_core", "interface"].includes(o.kind)).length > 12) add("objects", "visual_capacity_limit");
  for (const [i, o] of s.objects.entries()) {
    if (o.kind === "particle" && !o.particleId) add(`objects.${i}`, "particle_identity_required");
    if (o.particleId && o.kind !== "particle" && o.particleId !== (o.kind === "radiation_mode" ? "photon" : "e")) add(`objects.${i}`, "representative_identity_kind_mismatch");
  }
  const collections = [s.objects, s.fields, s.states, s.mechanisms, s.processes, s.geometry, s.boundaryConditions, s.observables, s.scaleLinks, s.intent.requirements, s.story.steps, s.story.notationDefinitions];
  const allIds = collections.flatMap(c => c.map(x => x.id));
  if (new Set(allIds).size !== allIds.length) add("ids", "duplicate_identity");
  const entities = new Map([...s.objects, ...s.fields].map(o => [o.id, o]));
  const stateIds = new Set(s.states.map(x => x.id)), mechanismIds = new Set(s.mechanisms.map(x => x.id));
  const physicalIds = new Set([...entities.keys(), ...stateIds, ...mechanismIds, ...s.processes.map(p => p.id)]);
  const checkRefs = (path: string, values: string[], allowed: Set<string>) => { if (new Set(values).size !== values.length) add(path, "duplicate_reference"); for (const value of values) if (!allowed.has(value)) add(path, `unknown_reference:${value}`); };
  const stateKeys = new Set<string>();
  for (const [i, st] of s.states.entries()) {
    const path = `states.${i}`, definition = V2_STATES[st.conceptId], entity = entities.get(st.subjectId);
    if (!entity || !(definition.subjects as readonly string[]).includes(entity.kind)) add(path, "incompatible_state_subject");
    if (!(definition.values as readonly string[]).includes(st.valueId)) add(path, "unsupported_state_value");
    const key = `${st.subjectId}:${st.conceptId}`;
    if (stateKeys.has(key)) add(path, "duplicate_state"); stateKeys.add(key);
    if ("intrinsic" in definition && definition.intrinsic) {
      if (st.status !== "known" || st.provenance.kind !== "catalog") add(path, "intrinsic_requires_known_catalog");
    } else if (st.status === "known") add(path, "scenario_fact_must_remain_declared_or_evidenced");
    if (st.valueId === "unspecified" && (st.status !== "unknown" || st.provenance.kind !== "unspecified")) add(path, "unspecified_requires_unknown");
    if (st.status === "unknown" && st.valueId !== "unspecified") add(path, "unknown_cannot_supply_state_value");
    if (st.status === "assumed" && st.provenance.kind !== "assumption") add(path, "assumption_provenance_required");
    if (st.status === "declared" && !["question", "external_receipt"].includes(st.provenance.kind)) add(path, "declaration_provenance_required");
    if (["calculated", "observed"].includes(st.status) && (st.provenance.kind !== "external_receipt" || !st.provenance.reference)) add(path, "external_input_reference_required");
    if (st.quantity) {
      const expected = "unit" in definition ? findHelixUnitDefinition(definition.unit) : null;
      const actual = findHelixUnitDefinition(st.quantity.unit);
      if (!expected || !actual || formatHelixDimensionSignature(expected.dimension) !== formatHelixDimensionSignature(actual.dimension)) add(path, "quantity_unit_dimension_mismatch");
      if (st.valueId === "unspecified" && st.quantity.value !== null) add(path, "unknown_quantity_must_be_null");
      if (st.valueId === "specified" && st.quantity.value === null) add(path, "specified_quantity_needs_value");
      if (st.quantity.value !== null && "positive" in definition && definition.positive && st.quantity.value <= 0) add(path, "positive_input_required");
      if (st.conceptId === "field.strength" && st.quantity.value !== null && st.quantity.value < 0) add(path, "field_magnitude_nonnegative");
    } else if (st.valueId === "specified" && "unit" in definition) add(path, "supplied_quantity_required");
  }
  for (const [i, m] of s.mechanisms.entries()) {
    const definition = V2_MECHANISMS[m.conceptId];
    const roles = definition.roles as Record<string, { kinds: readonly string[]; states: readonly string[] }>;
    if (Object.keys(m.roles).some(key => !Object.hasOwn(roles, key))) add(`mechanisms.${i}`, "unknown_mechanism_role");
    for (const [role, rule] of Object.entries(roles)) {
      const entity = entities.get(m.roles[role]);
      if (!entity || !rule.kinds.includes(entity.kind)) add(`mechanisms.${i}`, `role_kind_required:${role}`);
      for (const concept of rule.states) if (!s.states.some(st => st.subjectId === m.roles[role] && st.conceptId === concept)) add(`mechanisms.${i}`, `missing_state:${role}:${concept}`);
    }
    if (m.conceptId === "electrostatic.polarization_attraction") {
      if (m.roles.source === m.roles.target) add(`mechanisms.${i}`, "distinct_source_target_required");
      if (!s.fields.some(f => f.id === m.roles.field && f.sourceIds.includes(m.roles.source))) add(`mechanisms.${i}`, "field_source_binding_required");
    }
  }
  for (const [i, field] of s.fields.entries()) {
    checkRefs(`fields.${i}.sourceIds`, field.sourceIds, new Set(s.objects.map(o => o.id)));
    if (!field.sourceIds.length) add(`fields.${i}`, "field_source_required");
    if (field.geometryId && !s.geometry.some(g => g.id === field.geometryId && g.subjectId === field.id)) add(`fields.${i}`, "field_geometry_binding_required");
  }
  for (const [i, p] of s.processes.entries()) { checkRefs(`processes.${i}`, p.mechanismIds, mechanismIds); checkRefs(`processes.${i}.from`, p.fromIds, new Set(entities.keys())); checkRefs(`processes.${i}.to`, p.toIds, new Set(entities.keys())); if (!p.mechanismIds.length) add(`processes.${i}`, "process_mechanism_required"); }
  for (const [i, g] of s.geometry.entries()) { checkRefs(`geometry.${i}`, [g.subjectId], new Set(entities.keys())); checkRefs(`geometry.${i}.states`, g.stateIds, stateIds); }
  for (const [i, b] of s.boundaryConditions.entries()) { checkRefs(`boundaryConditions.${i}`, b.subjectIds, new Set(entities.keys())); checkRefs(`boundaryConditions.${i}.states`, b.stateIds, stateIds); }
  for (const [i, o] of s.observables.entries()) { if (!s.states.some(st => st.id === o.stateId && st.subjectId === o.subjectId)) add(`observables.${i}`, "observable_input_binding_required"); }
  const modelRefs = new Set<string>(Object.values(V2_MECHANISMS).flatMap(m => [...m.badgeIds]));
  for (const [i, link] of s.scaleLinks.entries()) {
    checkRefs(`scaleLinks.${i}.from`, link.fromIds, physicalIds); checkRefs(`scaleLinks.${i}.to`, link.toIds, physicalIds); checkRefs(`scaleLinks.${i}.assumptions`, link.assumptionStateIds, stateIds);
    if (!modelRefs.has(link.modelRef)) add(`scaleLinks.${i}`, "registered_scale_model_required");
    if (link.fromScale === link.toScale) add(`scaleLinks.${i}`, "distinct_scales_required");
  }
  for (const [i, r] of s.intent.requirements.entries()) { checkRefs(`intent.requirements.${i}.subjects`, r.subjectIds, new Set(entities.keys())); checkRefs(`intent.requirements.${i}.mechanisms`, r.mechanismIds, mechanismIds); }
  const requirements = new Set(s.intent.requirements.map(r => r.id));
  for (const [i, step] of s.story.steps.entries()) { checkRefs(`story.steps.${i}.mechanisms`, step.mechanismIds, mechanismIds); checkRefs(`story.steps.${i}.explains`, step.explains, requirements); if (step.caption && !step.explains.length) add(`story.steps.${i}`, "caption_requires_explanatory_requirement"); }
  if (s.story.hingeStepId && !s.story.steps.some(st => st.id === s.story.hingeStepId)) add("story", "hinge_step_required");
  if (new Set(s.story.placements.map(p => p.objectId)).size !== s.story.placements.length) add("story", "duplicate_placement");
  checkRefs("story.placements", s.story.placements.map(p => p.objectId), new Set(entities.keys()));
  for (const [i, definition] of s.story.notationDefinitions.entries()) {
    if (!Object.hasOwn(V2_MECHANISMS, definition.meaningRef) && !Object.hasOwn(V2_STATES, definition.meaningRef)) add(`story.notationDefinitions.${i}`, "registered_meaning_required");
    if (definition.role === "unresolved") add(`story.notationDefinitions.${i}`, "unresolved_mark_is_system_owned");
    if (Object.hasOwn(V2_STATES, definition.meaningRef) && definition.role !== "state" && !(definition.meaningRef === "electron.statistics" && definition.role === "constraint")) add(`story.notationDefinitions.${i}`, "state_notation_role_mismatch");
    if (definition.meaningRef === "quantum.fermionic_statistics" && definition.role !== "constraint") add(`story.notationDefinitions.${i}`, "statistics_is_not_an_interaction");
  }
  for (const [i, mark] of s.story.marks.entries()) {
    const definition = s.story.notationDefinitions.find(d => d.id === mark.definitionId);
    if (!definition) add(`story.marks.${i}`, "notation_definition_required");
    if (mark.revealAt > s.story.steps.length) add(`story.marks.${i}`, "notation_reveal_outside_story");
    checkRefs(`story.marks.${i}.subjects`, mark.subjectIds, new Set(entities.keys()));
    if (definition && !mark.subjectIds.every(subject => s.states.some(st => st.subjectId === subject && st.conceptId === definition.meaningRef) || s.mechanisms.some(m => m.conceptId === definition.meaningRef && Object.values(m.roles).includes(subject)))) add(`story.marks.${i}`, "notation_subject_meaning_mismatch");
  }
  if (new Set(s.perspectives).size !== s.perspectives.length) add("perspectives", "duplicate_perspective");
  return issues;
}

/** Applicability is independent of whether a physical-looking drawing can be made. */
export function mechanismV2Gaps(s: PhysicsScenarioV2, m: PhysicsScenarioV2["mechanisms"][number]): string[] {
  const val = (role: string, concept: string) => s.states.find(st => st.subjectId === m.roles[role] && st.conceptId === concept)?.valueId;
  const gaps: string[] = [];
  const requireValue = (role: string, concept: string, allowed: string[]) => { if (!allowed.includes(val(role, concept) ?? "unspecified")) gaps.push(`${concept}:applicability_missing`); };
  switch (m.conceptId) {
    case "matter.bonded_response": requireValue("body", "matter.structure", ["bonded"]); break;
    case "spring.elastic_restoration": {
      requireValue("spring", "spring.regime", ["elastic"]); requireValue("spring", "spring.deformation", ["rest", "extended", "compressed"]);
      const atRest = val("spring", "spring.deformation") === "rest";
      requireValue("spring", "spring.restoring_direction", [atRest ? "zero_at_rest" : "toward_rest"]);
      requireValue("spring", "spring.energy_change", [atRest ? "unchanged" : "increased"]); break;
    }
    case "electrostatic.polarization_attraction":
      requireValue("source", "matter.charge", ["positive", "negative", "nonzero_sign_unspecified"]);
      requireValue("target", "matter.charge", ["neutral"]); requireValue("target", "matter.polarization", ["induced"]);
      requireValue("field", "field.distribution", ["nonuniform"]); break;
    case "optical.material_response": {
      requireValue("radiation", "radiation.band", ["visible", "infrared", "ultraviolet", "other"]);
      requireValue("material", "optical.response", ["transmitting", "reflecting", "absorbing", "mixed"]);
      if (val("material", "optical.response_band") !== val("radiation", "radiation.band") || val("material", "optical.response_band") === "unspecified") gaps.push("optical:matching_band_required"); break;
    }
  }
  return gaps;
}
export function assessPhysicsScenarioV2(s: PhysicsScenarioV2) {
  const stale = Boolean(s.binding && scenarioV2PublicationIssues(s).length);
  const eligible = s.mechanisms.filter(m => mechanismV2Gaps(s, m).length === 0);
  const requirements = s.intent.requirements.map(r => {
    const selected = r.mechanismIds.map(id => s.mechanisms.find(m => m.id === id)).filter((m): m is PhysicsScenarioV2["mechanisms"][number] => Boolean(m));
    const missing = [...(stale ? ["coverage_binding_changed"] : []), ...(r.gap ? [r.gap] : []), ...selected.flatMap(m => mechanismV2Gaps(s, m))];
    if (!selected.length) missing.push("no_supporting_mechanism");
    for (const m of selected) if (!s.story.steps.some(step => step.explains.includes(r.id) && step.mechanismIds.includes(m.id))) missing.push(`support_not_in_guided_path:${m.id}`);
    if (!selected.some(m => V2_MECHANISMS[m.conceptId].domain === r.domain)) missing.push("requirement_domain_not_covered");
    for (const concept of r.requiredConceptIds) if (!selected.some(m => m.conceptId === concept)) missing.push(`required_concept_not_covered:${concept}`);
    for (const subject of r.subjectIds) if (!selected.some(m => Object.values(m.roles).includes(subject))) missing.push(`subject_not_covered:${subject}`);
    return { id: r.id, claim: r.claim, domain: r.domain, status: missing.length ? "unresolved" as const : "supported" as const, mechanismIds: r.mechanismIds, missing: [...new Set(missing)] };
  });
  const covered = requirements.filter(r => r.status === "supported").length;
  return { schema: "helix.physics_question_coverage.v1" as const, status: stale ? "unassessed" as const : covered === requirements.length ? "supported" as const : covered ? "partial" as const : "unsupported" as const,
    requirements, eligibleMechanismIds: stale ? [] : eligible.map(m => m.id), meaning: "Registered explanatory coverage of host-authored intent; not scientific truth or verified prompt interpretation.", sourceIdentityAuthenticated: false as const };
}
export function scenarioV2PublicationIssues(s: PhysicsScenarioV2): ScenarioV2Issue[] {
  if (!s.binding) return [{ path: "binding", code: "coverage_binding_required" }];
  const binding = bindPhysicsScenarioV2(s);
  return binding.questionHash === s.binding.questionHash && binding.contentHash === s.binding.contentHash && binding.catalogHash === s.binding.catalogHash ? [] : [{ path: "binding", code: "coverage_binding_changed" }];
}
export const physicsScenarioV2Schema = physicsScenarioV2DraftSchema.superRefine((s, ctx) => {
  for (const issue of [...scenarioV2SemanticIssues(s), ...scenarioV2PublicationIssues(s)]) ctx.addIssue({ code: z.ZodIssueCode.custom, path: issue.path.split("."), message: issue.code });
});
export function validatePhysicsScenarioV2(input: unknown) {
  const parsed = physicsScenarioV2DraftSchema.safeParse(input);
  const issues = parsed.success ? scenarioV2SemanticIssues(parsed.data) : parsed.error.issues.map(i => ({ path: i.path.join("."), code: i.message }));
  const valid = parsed.success && issues.length === 0;
  const publicationIssues = valid ? scenarioV2PublicationIssues(parsed.data!) : [];
  return { schema: "helix.physics_scenario_validation.v1" as const, valid, issues, publicationReady: valid && !publicationIssues.length, publicationIssues,
    expectedBinding: valid ? bindPhysicsScenarioV2(parsed.data!) : null, coverage: valid ? assessPhysicsScenarioV2(parsed.data!) : null,
    validationScope: "schema_registered_semantics_and_bound_host_intent_not_empirical_truth" as const, calculationExecuted: false as const, sourceIdentityAuthenticated: false as const,
    assistant_answer: false as const, terminal_eligible: false as const, raw_content_included: false as const };
}

/** Reference-free JSON schema from the same bounded Zod draft used at execution. */
export function physicsV2JsonSchema(schema: z.ZodTypeAny): Record<string, unknown> {
  if(schema instanceof z.ZodNull)return {type:"null"};
  const d = schema._def;
  if(d.typeName === "ZodDefault")return {...physicsV2JsonSchema(d.innerType),default:d.defaultValue()};
  if (d.typeName === "ZodEffects") return physicsV2JsonSchema(d.schema);
  if (d.typeName === "ZodOptional") return physicsV2JsonSchema(d.innerType);
  if (d.typeName === "ZodNullable") return { anyOf: [physicsV2JsonSchema(d.innerType), { type: "null" }] };
  if (d.typeName === "ZodLiteral") return { const: d.value, type: typeof d.value };
  if (d.typeName === "ZodEnum") return { type: "string", enum: d.values };
  if (d.typeName === "ZodBoolean") return { type: "boolean" };
  if (d.typeName === "ZodString") return Object.assign({ type: "string" }, ...d.checks.map((c: any) => c.kind === "min" ? { minLength: c.value } : c.kind === "max" ? { maxLength: c.value } : c.kind === "regex" ? { pattern: c.regex.source } : {}));
  if (d.typeName === "ZodNumber") return Object.assign({ type: d.checks.some((c: any) => c.kind === "int") ? "integer" : "number" }, ...d.checks.map((c: any) => c.kind === "min" ? { minimum: c.value } : c.kind === "max" ? { maximum: c.value } : {}));
  if (d.typeName === "ZodArray") return { type: "array", items: physicsV2JsonSchema(d.type), ...(d.minLength ? { minItems: d.minLength.value } : {}), ...(d.maxLength ? { maxItems: d.maxLength.value } : {}) };
  if (d.typeName === "ZodTuple") return { type: "array", items: d.items.map(physicsV2JsonSchema), minItems: d.items.length, maxItems: d.items.length };
  if (d.typeName === "ZodRecord") return { type: "object", additionalProperties: physicsV2JsonSchema(d.valueType) };
  if (d.typeName === "ZodDiscriminatedUnion" || d.typeName === "ZodUnion") return { oneOf: [...d.options].map(physicsV2JsonSchema) };
  if (d.typeName === "ZodObject") { const shape = d.shape() as Record<string, z.ZodTypeAny>; return { type: "object", additionalProperties: false, properties: Object.fromEntries(Object.entries(shape).map(([k, v]) => [k, physicsV2JsonSchema(v)])), required: Object.keys(shape).filter(k => !shape[k].isOptional()) }; }
  throw new Error(`unsupported_physics_json_schema:${d.typeName}`);
}
export const PHYSICS_SCENARIO_V2_DRAFT_JSON_SCHEMA = physicsV2JsonSchema(physicsScenarioV2DraftSchema);
export const PHYSICS_SCENARIO_V2_JSON_SCHEMA = { ...PHYSICS_SCENARIO_V2_DRAFT_JSON_SCHEMA,
  required: [...(PHYSICS_SCENARIO_V2_DRAFT_JSON_SCHEMA.required as string[]), "binding"] };
