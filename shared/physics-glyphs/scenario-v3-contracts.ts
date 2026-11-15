import { inspectAtomicFoundation } from "../atomic-response/foundation";
import { z } from "zod";
import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex } from "@noble/hashes/utils";
import { findHelixUnitDefinition, formatHelixDimensionSignature } from "../helix-physical-units";
import { PHYSICS_GLYPH_PARTICLES } from "./particle-catalog";
import { physicsV2JsonSchema } from "./scenario-v2-contracts";
import { assessPhysicsGenerationRecord, bindPhysicsGenerationRecord, physicsGenerationRecordIssues, physicsGenerationRecordSchema, physicsGenerationFreshRecordSchema } from "./generation-record";
import { scientificEvidenceOutputBindingSchema } from "./evidence-contracts";
import { CANONICAL_THEORY_LOCATOR_GRAPH_HASH } from "./theory-locator-ids";
import { inspectHydrogenGasResponseCapability } from "../atomic-response/catalog";

const id = z.string().regex(/^[a-z][a-z0-9_.-]{0,79}$/);
const label = z.string().trim().min(1).max(160);
const prose = z.string().trim().min(1).max(700);
const refs = () => z.array(id).max(32);
const coordinate = z.number().finite().min(0).max(1);
const point = z.tuple([coordinate, coordinate]);
const hash = z.string().regex(/^[a-f0-9]{64}$/);
export const V3_SCALES = ["quantum", "atomic", "collective", "macroscopic", "field"] as const;
export const V3_CHARACTERISTICS = ["mass", "energy", "linear_momentum", "angular_momentum", "charge", "frequency", "power", "inertia", "torque", "length", "polarization", "composition", "material_response", "geometry", "custom"] as const;
// Dimensions constrain supplied quantities; a shared dimension does not equate torque and energy.
const dimensions: Partial<Record<(typeof V3_CHARACTERISTICS)[number], string>> = {
  mass: "M", energy: "M L^2 T^-2", linear_momentum: "M L T^-1", angular_momentum: "M L^2 T^-1",
  charge: "T I", frequency: "T^-1", power: "M L^2 T^-3", inertia: "M L^2", torque: "M L^2 T^-2", length: "L",
};
const quantity = z.object({ value: z.number().finite().nullable(), unit: z.string().min(1).max(32), uncertainty: z.number().finite().min(0).nullable().optional(), dimensionSignature: z.string().min(1).max(80) }).strict();
const primitive = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("line"), points: z.array(point).min(2).max(24), arrow: z.boolean(), dashed: z.boolean() }).strict(),
  z.object({ kind: z.literal("circle"), center: point, radius: z.number().finite().min(.01).max(.5), dashed: z.boolean() }).strict(),
  z.object({ kind: z.literal("rect"), origin: point, width: coordinate, height: coordinate, dashed: z.boolean() }).strict(),
  z.object({ kind: z.literal("arc"), center: point, radius: z.number().finite().min(.01).max(.5), startDeg: z.number().finite().min(-360).max(360), sweepDeg: z.number().finite().min(-359).max(359), arrow: z.boolean(), dashed: z.boolean() }).strict(),
  z.object({ kind: z.literal("text"), at: point, text: z.string().min(1).max(100) }).strict(),
]);

/** An explanatory document, not a new solver, executable display program or graph authoring API. */
export const physicsScenarioV3DraftSchema = z.object({
  schema: z.literal("helix.physics_scenario.v3"), question: z.string().trim().min(3).max(2000), title: label, representation: z.literal("qualitative"),
  objects: z.array(z.object({ id, label, kind: z.enum(["matter", "radiation", "field", "boundary", "system"]),
    glyphId: z.enum(PHYSICS_GLYPH_PARTICLES.map(p => p[0]) as [string, ...string[]]).optional(), identityMeaning: prose, scale: z.enum(V3_SCALES) }).strict()).max(24),
  sources: z.array(z.object({ id, kind: z.enum(["graph", "primary", "operator_receipt", "owner_input"]), reference: z.string().trim().min(1).max(500), graphHash: hash.optional() }).strict()).max(32),
  properties: z.array(z.object({ id, subjectId: id, label, characteristic: z.enum(V3_CHARACTERISTICS), definition: prose,
    value: z.string().min(1).max(160).nullable(), status: z.enum(["declared", "assumed", "unknown", "calculated", "observed"]),
    sourceIds: refs(), quantity: quantity.optional(), frame: label.optional(), axis: label.optional(),
    quantityIdentity: scientificEvidenceOutputBindingSchema.pick({ canonicalQuantityId: true, aggregationScope: true, stateId: true, domainId: true }).optional(),
    angularComponent: z.enum(["total", "intrinsic_spin", "orbital", "bulk_rotation"]).optional(), dependsOnPropertyIds: refs() }).strict()).max(96),
  models: z.array(z.object({ id, label, description: prose, basis: z.enum(["graph_context", "source_model", "proposal"]), sourceIds: refs(), assumptionIds: refs(),
    conditions: z.array(z.object({ propertyId: id, values: z.array(z.string().min(1).max(160)).min(1).max(16) }).strict()).max(32), limits: z.array(prose).min(1).max(12) }).strict()).max(24),
  relations: z.array(z.object({ id, label, description: prose, kind: z.enum(["interaction", "transfer", "constraint", "time_order", "scale_connection", "context"]),
    fromIds: refs(), toIds: refs(), modelId: id, propertyIds: refs(),
    transferCharacteristic: z.enum(V3_CHARACTERISTICS).optional(),
    scale: z.object({ from: z.enum(V3_SCALES), to: z.enum(V3_SCALES), meaning: z.enum(["context", "model_approximation"]) }).strict().optional() }).strict()).max(32),
  intent: z.object({ requirements: z.array(z.object({ id, claim: prose, subjectIds: refs(), relationIds: refs(), unresolved: prose.optional() }).strict()).min(1).max(24) }).strict(),
  controls: z.array(z.object({ id, label, propertyId: id, options: z.array(z.object({ id, label, value: z.string().min(1).max(160).nullable() }).strict()).min(2).max(8) }).strict()).max(8),
  presentation: z.object({
    placements: z.array(z.object({ objectId: id, x: coordinate, y: coordinate }).strict()).max(24),
    steps: z.array(z.object({ id, title: label, caption: prose, quantityRefs:refs().optional(), interpretationDependencies:refs().optional(), relationIds: refs(), requirementIds: refs() }).strict()).max(12),
    marks: z.array(z.object({ id, meaningRef: id, role: z.enum(["state", "constraint", "interaction", "energy_transfer", "angular_momentum_transfer", "time_order", "scale_connection", "geometry"]),
      revealAt: z.number().int().min(1).max(12), when: z.array(z.object({ propertyId: id, values: z.array(z.string().min(1).max(160)).min(1).max(16) }).strict()).max(8).optional(), primitives: z.array(primitive).min(1).max(12) }).strict()).max(48),
  }).strict(),
  perspectives: z.array(z.enum(["everyday", "atomic", "quantum", "interaction"])).min(1).max(4),
  scientificRecord: physicsGenerationRecordSchema.optional(),
  binding: z.object({ questionHash: hash, contentHash: hash, catalogHash: hash }).strict().optional(),
}).strict();
export type PhysicsScenarioV3 = z.infer<typeof physicsScenarioV3DraftSchema>;
type Issue = { path: string; code: string };
const canonical = (v: unknown): string => JSON.stringify(v, (_key, value) => value && typeof value === "object" && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b))) : value);
const digest = (v: unknown) => bytesToHex(sha256(new TextEncoder().encode(canonical(v))));
export function bindPhysicsScenarioV3(s: PhysicsScenarioV3) {
  const { question, binding: _binding, ...content } = s;
  return { questionHash: digest(question), contentHash: digest(content), catalogHash: digest({ version: "unified_glyph_v3.1", particles: PHYSICS_GLYPH_PARTICLES, dimensions }) };
}
export function scenarioV3BindingIssues(s: PhysicsScenarioV3): Issue[] {
  if (!s.binding) return [{ path: "binding", code: "coverage_binding_required" }];
  return canonical(s.binding) === canonical(bindPhysicsScenarioV3(s)) ? [] : [{ path: "binding", code: "coverage_binding_changed" }];
}
/** Fresh v3 publication follows the scientific discipline; legacy reading uses the binding-only schema. */
export function scenarioV3PublicationIssues(s: PhysicsScenarioV3): Issue[] {
  return [...scenarioV3BindingIssues(s), ...(!s.scientificRecord ? [{path:"scientificRecord",code:"scientific_generation_record_required"}] : []),
    ...(s.scientificRecord?.calculations.some(c=>c.execution==="replay-verified-atomic")?[{path:"scientificRecord.calculations",code:"legacy_evidence_is_view_only_migrate_to_neutral"}]:[])];
}
export function scenarioV3SemanticIssues(s: PhysicsScenarioV3): Issue[] {
  const issues: Issue[] = [], add = (path: string, code: string) => issues.push({ path, code });
  issues.push(...physicsGenerationRecordIssues(s));
  if (JSON.stringify(s).length > 65536) add("scenario", "scenario_size_limit");
  const groups = [s.objects, s.sources, s.properties, s.models, s.relations, s.intent.requirements, s.controls, s.presentation.steps, s.presentation.marks];
  const ids = groups.flat().map(x => x.id);
  if (new Set(ids).size !== ids.length) add("ids", "duplicate_identity");
  const objects = new Set(s.objects.map(x => x.id)), sources = new Map(s.sources.map(x => [x.id, x])), properties = new Map(s.properties.map(x => [x.id, x]));
  const models = new Map(s.models.map(x => [x.id, x])), relations = new Map(s.relations.map(x => [x.id, x]));
  const check = (path: string, values: string[], allowed: { has: (key: string) => boolean }) => {
    if (new Set(values).size !== values.length) add(path, "duplicate_reference");
    for (const v of values) if (!allowed.has(v)) add(path, `unknown_reference:${v}`);
  };
  for (const [i, p] of s.properties.entries()) {
    const path = `properties.${i}`;
    check(path, [p.subjectId], objects); check(path, p.sourceIds, sources); check(path, p.dependsOnPropertyIds, properties);
    if ((p.value === null) !== (p.status === "unknown")) add(path, "unknown_requires_null_value");
    if (["observed", "calculated"].includes(p.status) && !p.sourceIds.some(id => sources.get(id)?.kind === "operator_receipt")) add(path, "external_receipt_required");
    if (p.dependsOnPropertyIds.includes(p.id)) add(path, "self_dependency");
    if (p.characteristic === "angular_momentum" && (!p.frame || !p.axis || !p.angularComponent)) add(path, "angular_momentum_frame_axis_component_required");
    if (p.quantity) {
      const unit = findHelixUnitDefinition(p.quantity.unit);
      const normalized = (value: string | null) => (value ?? "").split(/\s+/).sort().join(" ");
      if (!unit || normalized(formatHelixDimensionSignature(unit.dimension)) !== normalized(p.quantity.dimensionSignature) || (dimensions[p.characteristic] && normalized(dimensions[p.characteristic]!) !== normalized(p.quantity.dimensionSignature))) add(path, "quantity_unit_dimension_mismatch");
      if ((p.status === "unknown") !== (p.quantity.value === null)) add(path, "quantity_value_status_mismatch");
    }
  }
  for (const [i, m] of s.models.entries()) {
    const path = `models.${i}`;
    check(path, m.sourceIds, sources); check(path, m.assumptionIds, properties);
    if (m.basis === "graph_context" && !m.sourceIds.some(id => sources.get(id)?.kind === "graph")) add(path, "graph_reference_required");
    if (m.basis === "source_model" && !m.sourceIds.some(id => sources.get(id)?.kind === "primary")) add(path, "primary_source_required");
    for (const c of m.conditions) check(path, [c.propertyId], properties);
  }
  const visiting = new Set<string>(), visited = new Set<string>();
  const visit = (key: string): boolean => {
    if (visiting.has(key)) return true;
    if (visited.has(key)) return false;
    visiting.add(key);
    const cyclic = (properties.get(key)?.dependsOnPropertyIds ?? []).some(visit);
    visiting.delete(key); visited.add(key); return cyclic;
  };
  if (s.properties.some(p => visit(p.id))) add("properties", "cyclic_input_dependency");
  for (const [i, r] of s.relations.entries()) {
    const path = `relations.${i}`;
    check(path, r.fromIds, objects); check(path, r.toIds, objects); check(path, [r.modelId], models); check(path, r.propertyIds, properties);
    if (!r.fromIds.length || !r.toIds.length) add(path, "relation_endpoints_required");
    for (const key of r.propertyIds) if (properties.has(key) && ![...r.fromIds, ...r.toIds].includes(properties.get(key)!.subjectId)) add(path, "relation_property_subject_mismatch");
    if ((r.kind === "transfer") !== Boolean(r.transferCharacteristic)) add(path, "transfer_characteristic_required");
    if ((r.kind === "scale_connection") !== Boolean(r.scale)) add(path, "scale_role_required");
    if (r.scale && r.scale.from === r.scale.to) add(path, "distinct_scales_required");
  }
  for (const [i, r] of s.intent.requirements.entries()) { check(`intent.${i}`, r.subjectIds, objects); check(`intent.${i}`, r.relationIds, relations); }
  const requirements = new Set(s.intent.requirements.map(x => x.id));
  for (const [i, step] of s.presentation.steps.entries()) {
    check(`presentation.steps.${i}`, step.quantityRefs??[], properties); check(`presentation.steps.${i}`, step.interpretationDependencies??[], properties); check(`presentation.steps.${i}`, step.relationIds, relations); check(`presentation.steps.${i}`, step.requirementIds, requirements);
    if (!step.requirementIds.length) add(`presentation.steps.${i}`, "explanatory_requirement_required");
  }
  const placed = s.presentation.placements.map(x => x.objectId);
  check("presentation.placements", placed, objects);
  for (const [i, mark] of s.presentation.marks.entries()) {
    const path = `presentation.marks.${i}`;
    if (!properties.has(mark.meaningRef) && !relations.has(mark.meaningRef)) add(path, "physical_meaning_required");
    if (mark.revealAt > s.presentation.steps.length) add(path, "mark_outside_guided_path");
    const relation = relations.get(mark.meaningRef);
    if (relation && !s.presentation.steps.slice(0, mark.revealAt).some(st => st.relationIds.includes(relation.id))) add(path, "meaning_not_yet_revealed");
    if (properties.has(mark.meaningRef) && mark.role !== "state" && mark.role !== "geometry") add(path, "property_mark_role_mismatch");
    if (relation && mark.role === "scale_connection" && relation.kind !== "scale_connection") add(path, "scale_mark_role_mismatch");
    if (mark.role === "energy_transfer" && relation?.transferCharacteristic !== "energy") add(path, "energy_transfer_meaning_required");
    if (mark.role === "angular_momentum_transfer" && relation?.transferCharacteristic !== "angular_momentum") add(path, "angular_transfer_meaning_required");
    for (const c of mark.when ?? []) check(path, [c.propertyId], properties);
  }
  const controlled = new Set<string>();
  for (const [i, c] of s.controls.entries()) {
    const p = properties.get(c.propertyId), path = `controls.${i}`;
    if (!p || p.quantity || !["assumed", "unknown"].includes(p.status)) add(path, "control_requires_qualitative_assumption");
    if (controlled.has(c.propertyId)) add(path, "duplicate_control_target"); controlled.add(c.propertyId);
    if (new Set(c.options.map(x => x.id)).size !== c.options.length) add(path, "duplicate_option");
    if (p && !c.options.some(o => o.value === p.value)) add(path, "current_assumption_option_required");
  }
  if (new Set(s.perspectives).size !== s.perspectives.length) add("perspectives", "duplicate_perspective");
  return issues;
}

/** Checks declared model compatibility and references, never scientific truth or prompt interpretation. */
export function assessPhysicsScenarioV3(s: PhysicsScenarioV3) {
  const scientificRecord = assessPhysicsGenerationRecord(s);
  const stale = Boolean(s.binding && scenarioV3BindingIssues(s).length);
  const models = s.models.map(m => {
    const missing = [...m.assumptionIds.filter(id => s.properties.find(p => p.id === id)?.status === "unknown").map(id => `unknown_assumption:${id}`),
      ...m.conditions.filter(c => { const p = s.properties.find(p => p.id === c.propertyId); return !p || p.value === null || !c.values.includes(p.value); }).map(c => `inapplicable_condition:${c.propertyId}`)];
    return { id: m.id, basis: m.basis, support: missing.length ? "unresolved" as const : m.basis === "proposal" ? "proposed" as const : "referenced_model" as const, missing, sourceIdentityAuthenticated: false as const };
  });
  const applicableRelationIds = s.relations.filter(r => models.find(m => m.id === r.modelId)?.support === "referenced_model").map(r => r.id);
  const declaredRequirements = s.intent.requirements.map(r => {
    const missing = [...(stale ? ["coverage_binding_changed"] : []), ...(r.unresolved ? [r.unresolved] : [])];
    if (!r.relationIds.length) missing.push("no_explanatory_relation");
    for (const id of r.relationIds) {
      if (!applicableRelationIds.includes(id)) missing.push(`model_not_supported:${id}`);
      if (!s.presentation.steps.some(st => st.relationIds.includes(id) && st.requirementIds.includes(r.id))) missing.push(`support_not_in_guided_path:${id}`);
    }
    for (const subject of r.subjectIds) if (!r.relationIds.some(id => { const rel = s.relations.find(x => x.id === id); return rel && [...rel.fromIds, ...rel.toIds].includes(subject); })) missing.push(`subject_not_covered:${subject}`);
    return { id: r.id, claim: r.claim, status: missing.length ? "unresolved" as const : "supported" as const, missing };
  });
  const requirements = declaredRequirements.map(r => {
    const missing = [...r.missing];
    for (const gap of scientificRecord.gaps) if (!gap.requirementIds.length || gap.requirementIds.includes(r.id)) missing.push(`scientific_criterion_${gap.status}:${gap.id}`);
    if (scientificRecord.status === "stale-or-invalid") missing.push("scientific_record_invalid");
    return { ...r, status: missing.length ? "unresolved" as const : "supported" as const, missing };
  });
  const count = requirements.filter(r => r.status === "supported").length;
  const declaredCount = declaredRequirements.filter(r => r.status === "supported").length;
  const presentationMissing = s.objects.filter(o => !o.glyphId && !s.presentation.marks.some(m => {
    const p = s.properties.find(p => p.id === m.meaningRef); const r = s.relations.find(r => r.id === m.meaningRef);
    return p?.subjectId === o.id || (r && [...r.fromIds, ...r.toIds].includes(o.id));
  })).map(o => `generic_system_marker:${o.id}`);
  const declaredModelStatus = stale ? "unassessed" as const : declaredCount === declaredRequirements.length ? "supported" as const : declaredCount ? "partial" as const : "unsupported" as const;
  const questionCoverage = count === requirements.length ? "supported" as const : count ? "partial" as const : "unsupported" as const;
  const status = scientificRecord.status === "absent" || scientificRecord.status === "stale-or-invalid" ? "unassessed" as const
    : questionCoverage === "supported" && scientificRecord.status !== "partial" ? declaredModelStatus
    : declaredCount ? "partial" as const : "unsupported" as const;
  return { schema: "helix.physics_question_coverage.v3" as const, status, declaredModelStatus, questionCoverage, declaredRequirements,
    requirements, applicableRelationIds: stale ? [] : applicableRelationIds, models,
    physicalSupport: { meaning: "Referenced host-selected models with declared applicability do not establish scientific truth, source authentication, proof or execution. Separately identified evidence may be replay-checked in the scientific record.", sourceIdentityAuthenticated: false as const },
    presentationCoverage: { status: presentationMissing.length ? "generic_fallback" as const : "represented" as const, missing: presentationMissing },
    unknownPropertyIds: s.properties.filter(p => p.status === "unknown").map(p => p.id),
    scientificRecord,
    scientificRequirementGaps: s.intent.requirements.map(r => ({ id: r.id,
      criteria: scientificRecord.gaps.filter(g => !g.requirementIds.length || g.requirementIds.includes(r.id)).map(g => ({ id: g.id, status: g.status, reason: g.reason })) })),
    meaning: "Coverage of bound host-authored intent under declared models, independent of renderer specialization. Not verified prompt interpretation." };
}
export const physicsScenarioV3Schema = physicsScenarioV3DraftSchema.superRefine((s, ctx) => {
  for (const issue of [...scenarioV3SemanticIssues(s), ...scenarioV3BindingIssues(s)]) ctx.addIssue({ code: z.ZodIssueCode.custom, path: issue.path.split("."), message: issue.code });
});
export function validatePhysicsScenarioV3(input: unknown) {
  const parsed = physicsScenarioV3DraftSchema.safeParse(input);
  const issues = parsed.success ? scenarioV3SemanticIssues(parsed.data) : parsed.error.issues.map(i => ({ path: i.path.join("."), code: i.message }));
  const valid = parsed.success && !issues.length, publicationIssues = valid ? scenarioV3PublicationIssues(parsed.data!) : [];
  return { schema: "helix.physics_scenario_validation.v1" as const, valid, issues, publicationIssues, publicationReady: valid && !publicationIssues.length,
    expectedScientificRecordBinding: parsed.success && parsed.data.scientificRecord ? (() => { const r=bindPhysicsGenerationRecord(parsed.data,parsed.data.scientificRecord); return {originalQuestion:r.originalQuestion,questionHash:r.questionHash,sceneHash:r.sceneHash}; })() : null,
    expectedBinding: valid ? bindPhysicsScenarioV3(parsed.data!) : null, coverage: valid ? assessPhysicsScenarioV3(parsed.data!) : null,
    validationScope: "structure_declared_model_applicability_bound_intent_and_presentation_not_scientific_truth", calculationExecuted: false as const,
    executionMeaning: "No new scenario prediction is claimed by validation. Admitted supplied evidence may be deterministically replayed to check exact model/input/output consistency; this does not authenticate its original tool invocation or empirical truth.",
    sourceIdentityAuthenticated: false as const, assistant_answer: false as const, terminal_eligible: false as const, raw_content_included: false as const };
}
export function selectPhysicsScenarioV3Assumption(s: PhysicsScenarioV3, controlId: string, optionId: string): PhysicsScenarioV3 | null {
  const control = s.controls.find(c => c.id === controlId), option = control?.options.find(o => o.id === optionId);
  if (!control || !option || !physicsScenarioV3Schema.safeParse(s).success) return null;
  const changed = structuredClone(s), property = changed.properties.find(p => p.id === control.propertyId)!;
  if (property.value === option.value) return changed;
  property.value = option.value; property.status = option.value === null ? "unknown" : "assumed";
  // Retire the old generation's choices and numerical evidence; never invent a revised rationale.
  if(changed.scientificRecord){
    for(const step of changed.presentation.steps)step.caption="Inputs changed: previous captions and evidence are retired. Codex must review the scientific interpretation.";
    for(const relation of changed.relations)relation.description="Prior generation interpretation retired after an input edit; no updated mechanism claim is asserted.";
    for(const p of changed.properties)if(p.status==="calculated"){p.status="unknown";p.value=null;p.sourceIds=[];if(p.quantity){p.quantity.value=null;p.quantity.uncertainty=null;}}
  }
  delete changed.scientificRecord;
  const retired = new Set([property.id]);
  for (let n = 0; n < changed.properties.length; n++) for (const p of changed.properties) if (p.dependsOnPropertyIds.some(id => retired.has(id)) && !retired.has(p.id)) {
    retired.add(p.id); p.status = "unknown"; p.value = null; p.sourceIds = [];
    if (p.quantity) { p.quantity.value = null; p.quantity.uncertainty = null; }
  }
  changed.binding = bindPhysicsScenarioV3(changed);
  return physicsScenarioV3Schema.safeParse(changed).success ? changed : null;
}
export const PHYSICS_SCENARIO_V3_DRAFT_JSON_SCHEMA = physicsV2JsonSchema(physicsScenarioV3DraftSchema);
export const PHYSICS_SCENARIO_V3_JSON_SCHEMA = { ...PHYSICS_SCENARIO_V3_DRAFT_JSON_SCHEMA,
  properties:{...PHYSICS_SCENARIO_V3_DRAFT_JSON_SCHEMA.properties as Record<string,unknown>,scientificRecord:physicsV2JsonSchema(physicsGenerationFreshRecordSchema)},
  required: [...PHYSICS_SCENARIO_V3_DRAFT_JSON_SCHEMA.required as string[], "binding", "scientificRecord"] };
export function inspectPhysicsScenarioV3Catalog() {
  return { schema: "helix.physics_scenario_catalog.v3", characteristics: V3_CHARACTERISTICS, scales: V3_SCALES, dimensions,
    compositionContract: "scientific-record.v1",
    atomicResponse:inspectHydrogenGasResponseCapability(),
    atomicFoundation:inspectAtomicFoundation(),
    theoryLocatorSnapshot: { graphHash: CANONICAL_THEORY_LOCATOR_GRAPH_HASH, meaning: "Registered ID snapshot only, not authenticated definitions, a calculation or empirical support." },
    evidenceContract: "internally-replay-verified requires hashVersion=canonical-scientific.v1, the full original result hash, exact expectedIdentity and each material outputBinding matched to the scene property's quantityIdentity. Fixed admitted adapters: physics-glyphs.casimir version 1 (only energy/area and pressure), super-model.coulomb-e1/1.0.0, super-model.nist-he-i/1.0.0 and physics.atomic.hydrogen-gas-response/1 (exact H-1 ground-gas input context required). No arbitrary executor or new model is admitted by a record. External receipts remain external-reported. Legacy replay-verified-atomic is view/import compatibility only and is rejected for fresh publication; migrate actual evidence to the neutral contract. Tile energy, array totals and duty require separate explicitly admitted evidence; equal units or field names do not establish the same observable.",
    semanticContract: PHYSICS_SCENARIO_V3_DRAFT_JSON_SCHEMA,
    procedure: "Reason first, consult candidate graph results critically, recover exact concept references, select applicable models, declare gaps and compose a fresh bound scene. No question templates or private sampling runtime.",
    localModels: "Graph context, primary-source model or explicitly unverified proposal. References and host claims do not authenticate scientific truth. Register retained new physical branches through the existing authoring workflow.",
    presentation: "Canonical identities plus bounded declarative primitives tied to scene properties and relations. Native and sandbox compile the same plan; no display JavaScript needed.",
    controls: "Only declared qualitative assumption options; re-evaluate support and retire dependent external inputs on selection. No numerical solver.",
    generationRecord: "Fresh v3 publication REQUIRES scientificRecord in both the public command schema and trusted parser. Absent records cannot be published as new generations; legacy saved documents remain importable with unassessed scientific discipline and separately labeled declared-model context. Host authors the observable, states, applicable criteria, all material choices/origins, law preconditions, public model-selection summary and glyph mappings. Unknown specifics stay unknown; no fixed atomic recipe. validate_scenario returns expectedScientificRecordBinding to repair question/scene hashes before normal scenario binding. Check statuses are host assessments unless an actual identified operator is independently replayed. Law identities use the canonical locator snapshot across namespaces, not a physics-only prefix; a newly registered locator requires refreshing that index. The answer details inspect this exact attached record; scene controls retire it. No hidden reasoning or runtime authority is requested.",
    assessments: ["structural_validity", "declared_model_support", "host_intent_coverage", "scientific_record_assessment", "presentation_coverage"] };
}
