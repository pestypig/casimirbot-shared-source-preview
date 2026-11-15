import { z } from "zod";
import { evaluateIdealCavity, IDEAL_CAVITY_OPERATOR_ID, IDEAL_CAVITY_OPERATOR_VERSION } from "./ideal-cavity";
import { canonicalScientificHash } from "./evidence-hash";
import { rejectScientificEvidence, scientificEvidenceEnvelopeSchema, scientificEvidenceIdentityMatches, type ScientificEvidenceIdentity, type ScientificEvidenceVerifier, type VerifiedScientificOutput } from "./evidence-contracts";

const config=z.object({preset:z.literal("casimir"),separationNm:z.number().finite().min(100).max(1000)}).strict();
const sceneId=z.string().min(1).max(160),revision=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER-1);
const inputSchema=z.object({sceneId,sceneRevision:revision,configuration:config}).strict();
const metric=z.object({id:z.string().min(1).max(100),label:z.string().min(1).max(160),value:z.number().finite(),unit:z.string().min(1).max(40)}).strict();
const resultSchema=z.object({schema:z.literal("helix.physics_glyph_result.v1"),sceneId,sceneRevision:revision,configurationKey:z.string().max(512),inputs:config,
  operatorId:z.literal(IDEAL_CAVITY_OPERATOR_ID),operatorVersion:z.literal(IDEAL_CAVITY_OPERATOR_VERSION),representation:z.literal("ideal_model"),metrics:z.array(metric).length(2),assumptions:z.array(z.string().max(1000)).length(1),equation:z.string().max(1000),empirical:z.literal(false),certified:z.literal(false)}).strict();

/** Replays the existing admitted pure cavity helper. No tile, array, duty or geometry/area operator is invented here. */
export const verifyIdealCavityScientificEvidence:ScientificEvidenceVerifier=(input)=>{
  const parsed=scientificEvidenceEnvelopeSchema.safeParse(input);if(!parsed.success)return rejectScientificEvidence("invalid","malformed_bounded_evidence_envelope");
  const e=parsed.data;if(e.operatorId!==IDEAL_CAVITY_OPERATOR_ID||e.operatorVersion!==IDEAL_CAVITY_OPERATOR_VERSION)return rejectScientificEvidence("unsupported","ideal_cavity_operator_or_version_not_admitted");
  try {
    const request=inputSchema.parse(JSON.parse(e.inputJSON)),result=resultSchema.parse(JSON.parse(e.outputJSON)),original=JSON.parse(e.outputJSON);
    const calculated=evaluateIdealCavity(request.configuration.separationNm);
    if(result.sceneId!==request.sceneId||result.sceneRevision!==request.sceneRevision||canonicalScientificHash(result.inputs)!==canonicalScientificHash(request.configuration)||result.configurationKey!==JSON.stringify(request.configuration))return rejectScientificEvidence("invalid","cavity_scene_revision_or_configuration_mismatch");
    const expectedMetrics=[{id:"energy",label:"Interaction energy / area",value:calculated.energyPerAreaJm2,unit:"J/m²"},{id:"pressure",label:"Pressure",value:calculated.pressurePa,unit:"Pa"}];
    const scope="Infinite ideal conducting parallel plates at zero temperature. Energy is referenced to infinite separation. No emitted photons; changing the slider compares stationary configurations.";
    if(canonicalScientificHash(result.metrics)!==canonicalScientificHash(expectedMetrics)||result.equation!=="E/A = −π²ℏc/(720a³); P = −π²ℏc/(240a⁴)"||result.assumptions[0]!==scope)return rejectScientificEvidence("invalid","cavity_numeric_result_units_or_declared_scope_mismatch");
    const receiptHash=canonicalScientificHash(original);if(receiptHash!==e.claimedReceiptHash)return rejectScientificEvidence("invalid","complete_result_receipt_hash_mismatch");
    const identity:ScientificEvidenceIdentity={operatorId:IDEAL_CAVITY_OPERATOR_ID,operatorVersion:IDEAL_CAVITY_OPERATOR_VERSION,benchmarkId:"physics-glyphs.retained-static-ideal-plates",modelId:"infinite-ideal-conducting-parallel-plates.zero-temperature",
      stateId:`sha256:${canonicalScientificHash(request)}`,domainId:"static-infinite-parallel-plates.100_to_1000nm.no-finite-area-or-array",schemeId:"SI.hbar=1.054571817e-34.c=299792458.retained-v1",coordinateFrame:"Stationary parallel-plate rest frame; normal pressure negative for attraction",inputHash:canonicalScientificHash(request)};
    if(e.expectedIdentity&&!scientificEvidenceIdentityMatches(e.expectedIdentity,identity))return rejectScientificEvidence("invalid","expected_cavity_model_state_domain_scheme_or_frame_mismatch");
    const outputs:VerifiedScientificOutput[]=[
      {outputKey:"energy",canonicalQuantityId:"casimir.static_energy_per_area",aggregationScope:"per-area",stateId:identity.stateId,domainId:identity.domainId,unit:"J/m²",dimensionSignature:"M T^-2",value:calculated.energyPerAreaJm2,origin:"calculated"},
      {outputKey:"pressure",canonicalQuantityId:"casimir.static_normal_pressure",aggregationScope:"local-boundary",stateId:identity.stateId,domainId:identity.domainId,unit:"Pa",dimensionSignature:"M L^-1 T^-2",value:calculated.pressurePa,origin:"calculated"},
    ];
    return {status:"verified",identity,receiptHash,nativeReceiptHash:null,resultKind:"calculated-model",outputs,limitations:[scope,"No finite-area, per-tile energy, array energy, tile count, duty, drive, material correction, temperature correction or photon emission supplied. Unit agreement does not supply those missing operators."],provenance:[{reference:"shared/physics-glyphs/ideal-cavity.ts",sha256:null}],empirical:false,certified:false};
  }catch{return rejectScientificEvidence("invalid","malformed_or_out_of_domain_cavity_request_or_result");}
};
