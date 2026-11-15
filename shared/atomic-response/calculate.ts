import { atomicFoundationRequestSchema,calculateAtomicFoundation } from "./foundation";
import { z } from "zod";
import { hydrogenGasRequestSchema,runHydrogenGasResponse,HYDROGEN_GAS_OPERATOR_ID,HYDROGEN_GAS_OPERATOR_VERSION } from "./hydrogen-gas";
import { canonicalScientificHash } from "../physics-glyphs/evidence-hash";
import { hydrogenGasEvidenceIdentity } from "../physics-glyphs/evidence-hydrogen-gas";
import { physicsV2JsonSchema } from "../physics-glyphs/scenario-v2-contracts";
const gasCalculationRequestSchema=z.object({operatorId:z.literal(HYDROGEN_GAS_OPERATOR_ID),operatorVersion:z.literal(HYDROGEN_GAS_OPERATOR_VERSION),request:hydrogenGasRequestSchema}).strict();
export const physicsCalculationRequestSchema=z.union([gasCalculationRequestSchema,atomicFoundationRequestSchema]);
// Provider tools require a closed object envelope. Keep the original union
// intact so each operator still owns its exact version and request contract.
export const PHYSICS_CALCULATION_INPUT_JSON_SCHEMA={
  type:"object",additionalProperties:false,
  properties:{operatorId:{type:"string"},operatorVersion:{type:"string"},request:{type:"object"}},
  required:["operatorId","operatorVersion","request"],
  ...physicsV2JsonSchema(physicsCalculationRequestSchema),
};
/** Fixed pure computation. No evaluator, executable code or resource-access target; descriptive source references are inert metadata. */
export function calculatePhysicsEvidence(input:unknown){
  const parsed=physicsCalculationRequestSchema.safeParse(input);
  if(!parsed.success)return {ok:false,error:"invalid_physics_calculation_request",observation:{schema:"helix.physics_calculation_observation.v1" as const,calculationExecuted:false,issues:parsed.error.issues.map(i=>({path:i.path.join("."),code:i.message})),assistant_answer:false,terminal_eligible:false,empirical:false,certified:false}};
  if(parsed.data.operatorId!==HYDROGEN_GAS_OPERATOR_ID)return calculateAtomicFoundation(parsed.data);
  const result=runHydrogenGasResponse(parsed.data.request);
  const evidence=result.status==="calculated"?{schema:"helix.scientific_evidence_envelope.v1" as const,operatorId:result.operatorId,operatorVersion:result.operatorVersion,inputJSON:JSON.stringify(result.request),outputJSON:JSON.stringify(result),claimedReceiptHash:canonicalScientificHash(result),expectedIdentity:hydrogenGasEvidenceIdentity(result.request)}:null;
  return {ok:true,observation:{schema:"helix.physics_calculation_observation.v1" as const,calculationExecuted:true,result,evidence,assistant_answer:false,terminal_eligible:false,empirical:false,certified:false}};
}
