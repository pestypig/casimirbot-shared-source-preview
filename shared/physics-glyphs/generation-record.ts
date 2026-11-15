import { canonicalScientificHash } from "./evidence-hash";
import { sampledReferenceSchema,calculateAtomicSamples } from "../atomic-response/atomic-samples";
import { z } from "zod";
import { physicsGenerationHash } from "./generation-hash";
import { verifyAdmittedScientificEvidence } from "./admitted-evidence-verifier";
import { matchScientificEvidenceOutput, scientificEvidenceIdentitySchema, scientificEvidenceOutputBindingSchema, type ScientificEvidenceVerification } from "./evidence-contracts";
import { atomicGenerationContextMatches, legacyAtomicGenerationEvidenceIssues } from "./legacy-generation-evidence";
import type { PhysicsScenarioV3 } from "./scenario-v3-contracts";
import { CANONICAL_THEORY_LOCATOR_IDS } from "./theory-locator-ids";
import { hydrogenGasGenerationContextIssues } from "../atomic-response/generation-context";

const id=z.string().regex(/^[a-z][a-z0-9_.-]{0,79}$/), text=z.string().trim().min(1).max(1200), refs=z.array(id).max(32), hash=z.string().regex(/^[a-f0-9]{64}$/);
export const SCIENTIFIC_CRITERIA = ["model-domain","input-provenance","energy-accounting","linear-momentum","angular-momentum","charge-accounting","atomic-state","e1-selection","detector-counting","dimensions","normalization"] as const;
const state=z.object({label:text,configuration:text.optional(),n:z.number().int().min(1).max(100).nullable(),l:z.number().int().min(0).max(99).nullable(),m:z.number().int().min(-99).max(99).nullable(),spin:z.number().finite().nullable(),J:z.number().finite().min(0).nullable(),mJ:z.number().finite().nullable()}).strict();
const atomicGenerationContextSchema=z.object({atomicNumber:z.number().int().min(1).max(118).nullable(),ionCharge:z.number().int().min(-8).max(118).nullable(),electronCount:z.number().int().min(0).max(126).nullable(),isotope:text.nullable(),massModel:text.nullable(),initial:state.nullable(),final:state.nullable(),preparation:text.nullable(),preparationBasis:text.optional(),axis:z.tuple([z.number().finite(),z.number().finite(),z.number().finite()]).nullable()}).strict().nullable();
export const physicsGenerationRecordSchema=z.object({
  schema:z.enum(["helix.physics_generation_record.v1","helix.physics_generation_record.v2"]),generationId:id,revision:z.number().int().min(1).max(1000000),
  hashVersion:z.enum(["legacy-record.v1","canonical-scientific.v1"]).optional(),
  originalQuestion:z.string().min(3).max(2000),questionHash:hash,sceneHash:hash,
  interpretedObservable:text,requestedScope:text,regimes:z.array(z.enum(["atomic","E1","radiation-detection","mechanics","quantum-state","electromagnetic-response","other"])).min(1).max(7),
  publicSummary:text,modelSelectionReason:text,limitations:z.array(text).min(1).max(16),remainingSpecifics:z.array(text).max(24),
  scope:z.object({states:text,frame:text,geometry:text,boundaries:text,environment:text,detector:text,reservoirs:z.array(text).max(12),unknowns:z.array(text).max(24)}).strict(),
  atomic:atomicGenerationContextSchema,
  laws:z.array(z.object({id,badgeId:z.string().regex(/^[a-z][a-z0-9_.-]{0,159}$/),sourceIds:refs,preconditions:text,validityDomain:text}).strict()).max(24),
  criteria:z.array(z.object({id:z.enum(SCIENTIFIC_CRITERIA),status:z.enum(["checked","unmet","unknown","not-applicable"]),reason:text,lawIds:refs,sourceIds:refs.optional(),requirementIds:refs,evidenceIds:refs}).strict()).min(1).max(11),
  materials:z.array(z.object({id,propertyId:id,origin:z.enum(["supplied","source-derived","calculated","explicitly-assumed","unknown"]),value:z.union([z.string().min(1).max(160),z.number().finite()]).nullable(),unit:z.string().min(1).max(40).nullable(),uncertainty:z.number().finite().min(0).nullable(),meaning:text,modelId:id,stateDomain:text,sourceIds:refs,evidenceId:id.nullable(),outputKey:z.string().min(1).max(100).nullable(),outputBinding:scientificEvidenceOutputBindingSchema.optional()}).strict()).max(96),
  sampledEvidence:z.array(sampledReferenceSchema).max(4).optional(),
  calculations:z.array(z.object({id,atomicContext:atomicGenerationContextSchema.optional(),operator:text,version:z.string().min(1).max(80),execution:z.enum(["not-executed","external-reported","internally-replay-verified","replay-verified-atomic"]),expectedIdentity:scientificEvidenceIdentitySchema.optional(),inputJSON:z.string().max(16384).nullable(),outputJSON:z.string().max(32768).nullable(),receiptHash:hash.nullable(),sourceIds:refs,code:z.string().max(16384).nullable(),checks:z.array(z.object({name:text,value:z.number().finite(),unit:z.string().min(1).max(40),meaning:text}).strict()).max(24),limits:z.array(text).min(1).max(12)}).strict()).max(4),
  mappings:z.array(z.object({targetId:id,requirementIds:refs,propertyIds:refs,modelIds:refs,sourceIds:refs,criterionIds:z.array(z.enum(SCIENTIFIC_CRITERIA)).max(11),meaning:text}).strict()).max(104),
  conclusion:z.object({status:z.enum(["qualitative","calculated","partial","unsupported"]),summary:text}).strict(),
}).strict();
export type PhysicsGenerationRecord=z.infer<typeof physicsGenerationRecordSchema>;
export const physicsGenerationFreshRecordSchema=physicsGenerationRecordSchema.extend({
  calculations:z.array(physicsGenerationRecordSchema.shape.calculations.element.extend({execution:z.enum(["not-executed","external-reported","internally-replay-verified"])})).max(4),
});
/** Excludes the record to avoid recursive hashes; all scientific scene/presentation edits invalidate it. */
export function physicsGenerationSceneHash(s:PhysicsScenarioV3):string {
  const {binding:_binding,scientificRecord:_record,...scene}=s;return physicsGenerationHash(scene,s.scientificRecord?.hashVersion);
}
export function bindPhysicsGenerationRecord(s:PhysicsScenarioV3, record:PhysicsGenerationRecord):PhysicsGenerationRecord {
  return {...record,originalQuestion:s.question,questionHash:physicsGenerationHash(s.question,record.hashVersion),sceneHash:physicsGenerationSceneHash({...s,scientificRecord:record})};
}

export function physicsGenerationRecordIssues(s:PhysicsScenarioV3): {path:string;code:string}[] {
  const r=s.scientificRecord;if(!r)return [];
  const issues:{path:string;code:string}[]=[],add=(code:string)=>issues.push({path:"scientificRecord",code});
  if(r.originalQuestion!==s.question||r.questionHash!==physicsGenerationHash(s.question,r.hashVersion)||r.sceneHash!==physicsGenerationSceneHash(s))add("generation_question_or_scene_changed");
  const requirements=new Set(s.intent.requirements.map(v=>v.id)),properties=new Map(s.properties.map(v=>[v.id,v])),models=new Set(s.models.map(v=>v.id)),sources=new Map(s.sources.map(v=>[v.id,v])),laws=new Map(r.laws.map(v=>[v.id,v])),calculations=new Map(r.calculations.map(v=>[v.id,v]));
  const check=(values:string[],allowed:{has:(s:string)=>boolean})=>{for(const value of values)if(!allowed.has(value))add(`generation_unknown_reference:${value}`);};
  const ids=[...r.laws,...r.materials,...r.calculations].map(v=>v.id);if(new Set(ids).size!==ids.length)add("generation_duplicate_identity");
  if(new Set(r.criteria.map(v=>v.id)).size!==r.criteria.length)add("generation_duplicate_criterion");
  const required:string[]=["model-domain","input-provenance","energy-accounting","linear-momentum","angular-momentum","charge-accounting"];
  if(r.regimes.includes("atomic"))required.push("atomic-state");
  if(r.regimes.includes("E1")){required.push("e1-selection");if(!r.regimes.includes("atomic"))add("e1_requires_atomic_regime");}
  if(r.regimes.includes("radiation-detection"))required.push("detector-counting");
  if(r.calculations.some(c=>c.execution!=="not-executed"))required.push("dimensions","normalization");
  for(const criterion of required)if(!r.criteria.some(c=>c.id===criterion))add(`generation_required_criterion:${criterion}`);
  if(!r.regimes.includes("atomic")&&r.atomic!==null)add("non_atomic_generation_has_atomic_inputs");
  if(!r.regimes.includes("E1")&&r.criteria.some(c=>c.id==="e1-selection"&&c.status!=="not-applicable"))add("non_e1_generation_has_e1_criterion");
  const locatorIds=new Set<string>(CANONICAL_THEORY_LOCATOR_IDS);
  for(const law of r.laws){check(law.sourceIds,sources);if(!locatorIds.has(law.badgeId))add(`law_not_in_canonical_locator_snapshot:${law.badgeId}`);if(!law.sourceIds.some(id=>sources.get(id)?.kind==="graph"&&sources.get(id)?.reference===law.badgeId))add("law_requires_exact_graph_locator");}
  for(const c of r.criteria){check(c.requirementIds,requirements);check(c.lawIds,laws);check(c.evidenceIds,calculations);check(c.sourceIds??[],sources);if((c.sourceIds??[]).some(id=>sources.get(id)?.kind!=="primary"))add("criterion_source_basis_requires_primary_reference");
    const executedBasis=c.evidenceIds.some(id=>{const evidence=calculations.get(id);return evidence&&evidence.execution!=="not-executed";});
    if(c.status==="checked"&&!c.lawIds.length&&!executedBasis&&!c.sourceIds?.length)add(`checked_criterion_needs_basis:${c.id}`);
  }
  if(r.sampledEvidence?.length&&r.schema!=="helix.physics_generation_record.v2")add("sampled_evidence_requires_record_v2");
  if(new Set((r.sampledEvidence??[]).map(v=>v.id)).size!==(r.sampledEvidence??[]).length)add("duplicate_sampled_reference_id");
  for(const ref of r.sampledEvidence??[]){const result=calculateAtomicSamples(ref.request);if(result.status!=="calculated"||canonicalScientificHash(result.result)!==ref.sha256)add("sampled_reference_replay_mismatch");}
  const verified = new Map<string, ScientificEvidenceVerification>();
  if(r.calculations.some(c=>c.atomicContext!==undefined)&&r.schema!=="helix.physics_generation_record.v2")add("per_calculation_context_requires_record_v2");
  for (const c of r.calculations) if (c.execution === "internally-replay-verified") {
    if (r.hashVersion !== "canonical-scientific.v1") add("internal_evidence_requires_canonical_record_hash");
    if (!c.expectedIdentity) add("internal_evidence_expected_identity_required");
    const result = verifyAdmittedScientificEvidence({ schema:"helix.scientific_evidence_envelope.v1",operatorId:c.operator,operatorVersion:c.version,inputJSON:c.inputJSON,outputJSON:c.outputJSON,claimedReceiptHash:c.receiptHash,expectedIdentity:c.expectedIdentity });
    verified.set(c.id,result);
    if(result.status!=="verified")add(`internal_evidence_${result.status}:${c.id}`);
    else {
      try {
        const output=JSON.parse(c.outputJSON!);
        for(const check of c.checks)if(!result.outputs.some(o=>o.outputKey===check.name&&o.value===check.value&&o.unit===check.unit)&&!(check.unit==="1"&&output.checks?.[check.name]===check.value))add("reported_check_not_in_verified_output");
        if(r.regimes.includes("atomic")&&c.operator.startsWith("super-model.")&&!atomicGenerationContextMatches(c.atomicContext??r.atomic,JSON.parse(c.inputJSON!)))add("atomic_evidence_state_mismatch");
        if(c.operator==="physics.atomic.hydrogen-gas-response")for(const issue of hydrogenGasGenerationContextIssues(s,JSON.parse(c.inputJSON!)))add(issue);
      }catch{add("internal_evidence_malformed");}
    }
  }
  const atomic=r.atomic,criterion=(id:string)=>r.criteria.find(c=>c.id===id);
  if(r.regimes.includes("atomic")) {
    const complete=atomic&&atomic.atomicNumber!==null&&atomic.ionCharge!==null&&atomic.electronCount!==null&&atomic.initial&&atomic.final&&atomic.preparation&&atomic.axis&&(atomic.isotope||atomic.massModel);
    if(criterion("atomic-state")?.status==="checked"&&!complete)add("atomic_preparation_missing");
    if(criterion("atomic-state")?.status==="not-applicable")add("atomic_state_criterion_is_applicable");
    if(atomic&&atomic.atomicNumber!==null&&atomic.ionCharge!==null&&atomic.electronCount!==null&&atomic.atomicNumber-atomic.ionCharge!==atomic.electronCount&&criterion("charge-accounting")?.status==="checked")add("atomic_charge_check_failed");
    if(atomic?.axis&&Math.abs(Math.hypot(...atomic.axis)-1)>1e-10)add("atomic_axis_not_normalized");
    for(const st of [atomic?.initial,atomic?.final])if(st&&((st.n!==null&&st.l!==null&&st.l>=st.n)||(st.m!==null&&st.l!==null&&Math.abs(st.m)>st.l)||(st.J!==null&&st.mJ!==null&&Math.abs(st.mJ)>st.J)))add("atomic_quantum_numbers_invalid");
    if(atomic?.electronCount===1)for(const st of [atomic.initial,atomic.final])if(st&&st.l!==null&&st.spin!==null&&Math.abs(st.spin)===.5) {
      if(st.J!==null&&st.J!==Math.abs(st.l-.5)&&st.J!==st.l+.5)add("single_electron_total_J_invalid");
      if(st.m!==null&&st.mJ!==null&&st.mJ!==st.m+st.spin)add("single_electron_total_projection_invalid");
      if(st.J!==null&&st.m!==null&&!(st.J===st.l+.5&&(st.l===0||(st.m===st.l&&st.spin===.5)||(st.m===-st.l&&st.spin===-.5))))add("uncoupled_product_is_not_definite_total_J");
    }
  }
  if(r.regimes.includes("E1")&&criterion("e1-selection")?.status==="checked") {
    const a=atomic?.initial,b=atomic?.final;
    if(!a||!b||a.l===null||b.l===null||a.m===null||b.m===null||a.spin===null||b.spin===null||Math.abs(a.l-b.l)!==1||Math.abs(a.m-b.m)>1||a.spin!==b.spin)add("e1_orbital_spin_selection_unmet_or_unknown");
  }
  for(const material of r.materials){
    check([material.propertyId],properties);check([material.modelId],models);check(material.sourceIds,sources);if(material.evidenceId)check([material.evidenceId],calculations);
    const p=properties.get(material.propertyId);
    if(p?.status==="calculated"&&(material.origin!=="calculated"||!material.evidenceId))add("calculated_scene_property_requires_calculated_evidence");
    if(material.origin==="calculated"&&p?.status!=="calculated")add("calculated_origin_requires_calculated_scene_property");
    if(p?.status==="assumed"&&material.origin!=="explicitly-assumed")add("assumed_scene_property_requires_assumption_origin");
    if(p?.status==="observed"&&material.evidenceId&&["internally-replay-verified","replay-verified-atomic"].includes(calculations.get(material.evidenceId)?.execution??""))add("model_replay_cannot_establish_observation");
    if(p&&(material.value===null)!==(p.value===null))add("generation_material_property_unknown_mismatch");
    if((material.origin==="unknown")!==(material.value===null))add("generation_unknown_value_required");
    if(material.value!==null&&p&&String(material.value)!==p.value&&(!p.quantity||p.quantity.value!==material.value))add("generation_material_value_changed");
    if(p?.quantity&&p.quantity.unit!==material.unit)add("generation_material_unit_changed");
    if(p?.quantity&&typeof material.value==="number"&&p.quantity.value!==material.value)add("generation_material_quantity_changed");
    if(p?.quantity&&(p.quantity.uncertainty??null)!==material.uncertainty)add("generation_material_uncertainty_changed");
    if(material.origin==="calculated"&&(!material.evidenceId||calculations.get(material.evidenceId)?.execution==="not-executed"))add("calculated_material_requires_execution_evidence");
    if(material.evidenceId&&calculations.get(material.evidenceId)?.execution==="replay-verified-atomic")try {
      if(p?.quantityIdentity||material.outputBinding||calculations.get(material.evidenceId)?.expectedIdentity)add("legacy_evidence_cannot_claim_neutral_quantity_identity");
      const output=JSON.parse(calculations.get(material.evidenceId)!.outputJSON??"null"),value=material.outputKey?output.values?.[material.outputKey]:null;
      if(!value||typeof material.value!=="number"||value.value!==material.value||value.unit!==material.unit)add("material_does_not_match_operator_output");
    } catch {add("material_calculation_malformed");}
    if(material.evidenceId&&calculations.get(material.evidenceId)?.execution==="internally-replay-verified") {
      const evidence=calculations.get(material.evidenceId)!,verification=verified.get(material.evidenceId)!;
      if(!material.outputBinding||!matchScientificEvidenceOutput(verification,evidence.expectedIdentity,material.outputBinding).ok)add("material_semantic_evidence_binding_mismatch");
      if(material.outputBinding&&(material.outputKey!==material.outputBinding.outputKey||material.value!==material.outputBinding.value||material.unit!==material.outputBinding.unit))add("material_evidence_value_or_unit_changed");
      if(!p?.quantityIdentity||!material.outputBinding||Object.entries(p.quantityIdentity).some(([key,value])=>value!==(material.outputBinding as any)[key]))add("scene_quantity_identity_mismatch");
      if(verification.status==="verified"&&verification.outputs.find(o=>o.outputKey===material.outputKey)?.origin!==material.origin)add("material_evidence_origin_mismatch");
      if(material.uncertainty!==null)add("operator_output_uncertainty_not_supplied");
    }
    if(material.origin==="source-derived"&&!material.sourceIds.length)add("source_derived_material_requires_source");
    if(material.origin==="explicitly-assumed"&&p?.status!=="assumed")add("assumed_material_must_be_visible_as_assumed");
  }
  for(const p of s.properties)if(!r.materials.some(m=>m.propertyId===p.id))add(`material_input_not_recorded:${p.id}`);
  for(const c of r.calculations){
    check(c.sourceIds,sources);
    if(c.execution==="not-executed"&&(c.outputJSON!==null||c.receiptHash!==null||c.checks.length))add("unexecuted_code_has_result_claim");
    if(c.execution==="external-reported"&&!c.sourceIds.some(id=>sources.get(id)?.kind==="operator_receipt"))add("external_calculation_requires_receipt_reference");
    if(c.execution==="replay-verified-atomic")for(const issue of legacyAtomicGenerationEvidenceIssues(c,atomic))add(issue);
  }
  const targets=[...s.objects,...s.relations,...s.presentation.marks].map(v=>v.id);
  for(const target of targets)if(!r.mappings.some(m=>m.targetId===target))add(`glyph_claim_not_mapped:${target}`);
  const targetSet=new Set(targets);
  for(const m of r.mappings){check([m.targetId],targetSet);check(m.requirementIds,requirements);check(m.propertyIds,properties);check(m.modelIds,models);check(m.sourceIds,sources);check(m.criterionIds,new Set<string>(r.criteria.map(c=>c.id)));if(!m.requirementIds.length||!m.modelIds.length||!m.criterionIds.length)add("glyph_mapping_requires_question_model_and_criterion");}
  if(r.conclusion.status==="calculated"&&!r.calculations.some(c=>c.execution==="replay-verified-atomic"||verified.get(c.id)?.status==="verified"))add("calculated_conclusion_requires_replay_verified_evidence");
  return issues;
}
export function assessPhysicsGenerationRecord(s:PhysicsScenarioV3){
  const r=s.scientificRecord;
  if(!r)return {status:"absent" as const,meaning:"No generation-specific scientific record was attached; no scientific checks inferred.",gaps:[],issues:[],recordHash:null};
  const issues=physicsGenerationRecordIssues(s),gaps=r.criteria.filter(c=>c.status==="unmet"||c.status==="unknown");
  return {status:issues.length?"stale-or-invalid" as const:gaps.length||r.remainingSpecifics.length||r.calculations.some(c=>c.execution==="external-reported")?"partial" as const:"recorded" as const,
    meaning:"Committed host-authored scientific explanation, not private reasoning. Checks are host assessments unless an identified operator receipt was independently replayed. Graph references locate laws, not proof.",gaps,issues,recordHash:physicsGenerationHash(r,r.hashVersion)};
}
