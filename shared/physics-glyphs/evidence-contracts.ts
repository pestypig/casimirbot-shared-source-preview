import { z } from "zod";
import { canonicalScientificHash } from "./evidence-hash";

const label=z.string().trim().min(1).max(200),hash=z.string().regex(/^[a-f0-9]{64}$/);
export const scientificEvidenceIdentitySchema=z.object({
  operatorId:label,operatorVersion:label,benchmarkId:label,modelId:label,stateId:label,domainId:label,schemeId:label,coordinateFrame:label,inputHash:hash,
}).strict();
export type ScientificEvidenceIdentity=z.infer<typeof scientificEvidenceIdentitySchema>;
export const scientificEvidenceEnvelopeSchema=z.object({
  schema:z.literal("helix.scientific_evidence_envelope.v1"),operatorId:label,operatorVersion:label,
  inputJSON:z.string().min(2).max(32768),outputJSON:z.string().min(2).max(65536),
  claimedReceiptHash:hash,expectedIdentity:scientificEvidenceIdentitySchema.optional(),
}).strict();
export type ScientificEvidenceEnvelope=z.infer<typeof scientificEvidenceEnvelopeSchema>;
export const scientificEvidenceOutputBindingSchema=z.object({
  outputKey:label,canonicalQuantityId:label,aggregationScope:z.enum(["single-system","single-preparation","per-area","local-boundary","per-tile","array-total","none"]),
  stateId:label,domainId:label,unit:label,dimensionSignature:label,value:z.number().finite(),
}).strict();
export type ScientificEvidenceOutputBinding=z.infer<typeof scientificEvidenceOutputBindingSchema>;
export type VerifiedScientificOutput=ScientificEvidenceOutputBinding&{origin:"calculated"|"source-derived"};
export type ScientificEvidenceVerification = {
  status:"verified"; identity:ScientificEvidenceIdentity; receiptHash:string; nativeReceiptHash:string|null;
  resultKind:"calculated-model"|"database-derived"; outputs:VerifiedScientificOutput[];
  limitations:string[]; provenance:{reference:string;sha256:string|null}[];
  empirical:false;certified:false;
} | {status:"invalid"|"unsupported";reason:string;empirical:false;certified:false};
/** Integration supplies fixed imported callbacks from its admitted operator surface. No registry, plugins or code evaluation. */
export type ScientificEvidenceVerifier=(envelope:unknown)=>ScientificEvidenceVerification;
export const rejectScientificEvidence=(status:"invalid"|"unsupported",reason:string):ScientificEvidenceVerification=>({status,reason,empirical:false,certified:false});

/** Recomputed evidence must match an explicitly committed full identity; a receipt string alone grants no authority. */
export function scientificEvidenceIdentityMatches(a:unknown,b:unknown):boolean {
  const left=scientificEvidenceIdentitySchema.safeParse(a),right=scientificEvidenceIdentitySchema.safeParse(b);
  return left.success&&right.success&&canonicalScientificHash(left.data)===canonicalScientificHash(right.data);
}
export function matchScientificEvidenceOutput(verification:ScientificEvidenceVerification,expectedIdentity:unknown,binding:unknown):{ok:boolean;reason:string} {
  if(verification.status!=="verified")return {ok:false,reason:`evidence_${verification.status}`};
  if(!scientificEvidenceIdentityMatches(verification.identity,expectedIdentity))return {ok:false,reason:"model_state_domain_scheme_benchmark_frame_or_input_identity_mismatch"};
  const parsed=scientificEvidenceOutputBindingSchema.safeParse(binding);if(!parsed.success)return {ok:false,reason:"invalid_output_binding"};
  const output=verification.outputs.find(v=>v.outputKey===parsed.data.outputKey);if(!output)return {ok:false,reason:"output_not_supplied_by_admitted_operator"};
  // Intentionally exact. Unit/aggregation/model conversions require a separate admitted explicit operator.
  const {origin:_origin,...actual}=output;
  return canonicalScientificHash(actual)===canonicalScientificHash(parsed.data)?{ok:true,reason:"exact_named_output_and_semantic_identity_match"}:{ok:false,reason:"quantity_state_domain_aggregation_unit_dimension_or_value_mismatch"};
}
