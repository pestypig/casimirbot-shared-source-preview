import { canonicalScientificHash } from "./evidence-hash";
import { rejectScientificEvidence,scientificEvidenceEnvelopeSchema,scientificEvidenceIdentityMatches,type ScientificEvidenceIdentity,type ScientificEvidenceVerifier } from "./evidence-contracts";
import { hydrogenGasRequestSchema,HYDROGEN_GAS_OPERATOR_ID,HYDROGEN_GAS_OPERATOR_VERSION,HYDROGEN_GAS_SOURCE,validateHydrogenGasResult,type HydrogenGasRequest,type HydrogenGasResult } from "../atomic-response/hydrogen-gas";
export const HYDROGEN_GAS_INPUTS=[
  {key:"numberDensityPerM3",quantityId:"gas.input.number_density",unit:"m^-3",originKey:"numberDensity"},
  {key:"wavelengthVacuumM",quantityId:"probe.input.vacuum_wavelength",unit:"m",originKey:"wavelength"},
  {key:"pathLengthM",quantityId:"gas.input.path_length",unit:"m",originKey:"pathLength"},
  {key:"intensityWPerM2",quantityId:"probe.input.intensity",unit:"W/m^2",originKey:"intensity"},
] as const;
export function hydrogenGasContextBindings(request:HydrogenGasRequest){return [
  {key:"system-context",quantityId:"atomic.input.system_context_hash",value:canonicalScientificHash(request.system),unit:null,origin:request.origins.system},
  {key:"environment-context",quantityId:"gas.input.environment_context_hash",value:canonicalScientificHash({motion:request.motion,geometry:request.geometry,probe:request.probe,reservoir:request.reservoir}),unit:null,origin:request.origins.environment},
  ...HYDROGEN_GAS_INPUTS.map(input=>({key:input.key,quantityId:input.quantityId,value:request[input.key] as string|number,unit:input.unit as string|null,origin:request.origins[input.originKey]})),
];}
export function hydrogenGasEvidenceIdentity(request:HydrogenGasRequest):ScientificEvidenceIdentity{return {operatorId:HYDROGEN_GAS_OPERATOR_ID,operatorVersion:HYDROGEN_GAS_OPERATOR_VERSION,benchmarkId:"H1.ground-state.below-resonance.dilute-gas.v1",modelId:"reduced-mass-Coulomb.static-polarizability.passive-dipole.independent-medium",stateId:`sha256:${canonicalScientificHash(request.system)}`,domainId:"H1.1s.unpolarized.stationary.weak-coherent.x<=0.05.normal-vacuum-interface",schemeId:"SI.CODATA2022.static-frequency-bound.radiative-dressing.v1",coordinateFrame:"Lab: propagation +z, electric polarization x, vacuum z<0, gas z>0; phase relative to vacuum",inputHash:canonicalScientificHash(request)};}
export const verifyHydrogenGasScientificEvidence:ScientificEvidenceVerifier=input=>{
  const p=scientificEvidenceEnvelopeSchema.safeParse(input);if(!p.success)return rejectScientificEvidence("invalid","malformed_bounded_evidence_envelope");const e=p.data;
  if(e.operatorId!==HYDROGEN_GAS_OPERATOR_ID||e.operatorVersion!==HYDROGEN_GAS_OPERATOR_VERSION)return rejectScientificEvidence("unsupported","hydrogen_gas_operator_or_version_not_admitted");
  try{
    const request=hydrogenGasRequestSchema.parse(JSON.parse(e.inputJSON)),result=JSON.parse(e.outputJSON) as HydrogenGasResult;
    if(!validateHydrogenGasResult(result,request))return rejectScientificEvidence("invalid","hydrogen_gas_result_replay_mismatch");
    if(result.status!=="calculated")return rejectScientificEvidence("unsupported","hydrogen_gas_domain_or_state_not_supported");
    const identity=hydrogenGasEvidenceIdentity(request),receiptHash=canonicalScientificHash(result);
    if(receiptHash!==e.claimedReceiptHash||e.expectedIdentity&&!scientificEvidenceIdentityMatches(identity,e.expectedIdentity))return rejectScientificEvidence("invalid","hydrogen_gas_identity_or_full_result_hash_mismatch");
    return {status:"verified",identity,receiptHash,nativeReceiptHash:result.resultHash,resultKind:"calculated-model",outputs:Object.entries(result.values).map(([outputKey,v])=>({outputKey,canonicalQuantityId:v.quantityId,aggregationScope:v.scope,stateId:identity.stateId,domainId:identity.domainId,unit:v.unit,dimensionSignature:v.dimension,value:v.value,origin:"calculated"})),limitations:[...result.assumptions,...result.missing],provenance:[{reference:HYDROGEN_GAS_SOURCE.url,sha256:HYDROGEN_GAS_SOURCE.sha256}],empirical:false,certified:false};
  }catch{return rejectScientificEvidence("invalid","malformed_hydrogen_gas_request_or_result");}
};
