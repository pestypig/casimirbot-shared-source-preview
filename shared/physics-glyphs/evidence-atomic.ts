import { atomicRequestSchema } from "../atomic-emission/contracts";
import { ATOMIC_SOURCES, validateAtomicResult, type AtomicResult } from "../atomic-emission/operator";
import { canonicalScientificHash } from "./evidence-hash";
import { rejectScientificEvidence, scientificEvidenceEnvelopeSchema, scientificEvidenceIdentityMatches, type ScientificEvidenceIdentity, type ScientificEvidenceVerifier, type VerifiedScientificOutput } from "./evidence-contracts";

/** Adapter only; the existing atomic operator performs all physical computation and domain checks. */
export const verifyAtomicScientificEvidence:ScientificEvidenceVerifier=(input)=>{
  const parsed=scientificEvidenceEnvelopeSchema.safeParse(input);if(!parsed.success)return rejectScientificEvidence("invalid","malformed_bounded_evidence_envelope");
  const e=parsed.data;
  if(!["super-model.coulomb-e1/1.0.0","super-model.nist-he-i/1.0.0"].includes(e.operatorId)||e.operatorVersion!=="1.0.0")return rejectScientificEvidence("unsupported","atomic_operator_or_version_not_admitted");
  try {
    const request=atomicRequestSchema.parse(JSON.parse(e.inputJSON)),result=JSON.parse(e.outputJSON) as AtomicResult;
    if(!validateAtomicResult(result,request)||result.operator!==e.operatorId)return rejectScientificEvidence("invalid","atomic_result_replay_or_operator_mismatch");
    if(!["calculated","database-derived"].includes(result.status))return rejectScientificEvidence("unsupported",`atomic_result_has_no_admitted_transition_outputs:${result.status}`);
    const receiptHash=canonicalScientificHash(result);if(receiptHash!==e.claimedReceiptHash)return rejectScientificEvidence("invalid","complete_result_receipt_hash_mismatch");
    const data=result.status==="database-derived";
    const identity:ScientificEvidenceIdentity={operatorId:e.operatorId,operatorVersion:e.operatorVersion,
      benchmarkId:data?"nist.He-I.1s2p-singlet-P1_to_1s2-singlet-S0":"nonrelativistic.one-electron.2p_m_to_1s.E1",
      modelId:data?"nist-handbook.selected-partial-line":"reduced-mass-Coulomb.E1.single-excitation.Markov",
      stateId:`sha256:${canonicalScientificHash({atomicNumber:request.atomicNumber,ionCharge:request.ionCharge,electronCount:request.electronCount,mass:request.mass,initial:request.initial,final:request.final,preparation:request.preparation,com:request.com})}`,
      domainId:data?"pinned-neutral-He-I.partial-A.no-coherent-amplitudes":"Z<=10.one-electron.2p1s.E1.free-Gaussian.radiation-zone.central-frequency",
      schemeId:data?"NIST-handbook-v1.selected-line.SI":"SI.CODATA2022.Coulomb.central-mass-shell-recoil.v1",
      coordinateFrame:`lab;quantization-axis=${request.preparation.axis.join(",")};detector-angles-relative-to-axis`,inputHash:canonicalScientificHash(request)};
    if(e.expectedIdentity&&!scientificEvidenceIdentityMatches(e.expectedIdentity,identity))return rejectScientificEvidence("invalid","expected_atomic_model_state_domain_scheme_or_frame_mismatch");
    const definitions:Record<string,[string,string,"single-system"|"single-preparation"|"none"]>={
      reducedBohrRadiusM:["atomic.Coulomb.reduced_Bohr_radius","L","single-system"],matrixElementMagnitudeM:["atomic.E1.transition_position_matrix_norm","L","single-system"],dipoleMagnitudeCm:["atomic.E1.transition_electric_dipole_norm","I T L","single-system"],
      gapJ:["atomic.internal_transition_gap","M L^2 T^-2","single-system"],photonEnergyJ:["radiation.central_single_photon_energy","M L^2 T^-2","single-preparation"],tabulatedPhotonEnergyJ:["radiation.tabulated_line_photon_energy","M L^2 T^-2","single-system"],recoilEnergyJ:["atomic.central_recoil_kinetic_energy","M L^2 T^-2","single-preparation"],
      photonMomentumKgMPerS:["radiation.central_single_photon_momentum_norm","M L T^-1","single-preparation"],omegaRadPerS:["atomic.transition_optical_angular_frequency","T^-1","single-system"],opticalFrequencyHz:["atomic.transition_optical_frequency","T^-1","single-system"],wavelengthVacuumM:["atomic.transition_vacuum_wavelength","L","single-system"],
      partialRatePerS:["atomic.E1.selected_partial_rate","T^-1","single-system"],totalE1RatePerS:["atomic.E1.total_admitted_upper_state_rate","T^-1","single-system"],noRecoilRatePerS:["atomic.E1.partial_rate_without_recoil","T^-1","single-system"],lifetimeS:["atomic.admitted_upper_state_lifetime","T","single-system"],
      clickProbability:["detector.single_preparation.click_probability","1","single-preparation"],noClickProbability:["detector.single_preparation.no_click_probability","1","single-preparation"],twoClickProbability:["detector.single_preparation.two_click_probability","1","single-preparation"],countVariance:["detector.single_preparation.Bernoulli_variance","1","single-preparation"],
      angularAcceptance:["detector.dipole_aperture_acceptance","1","single-preparation"],gateProbability:["detector.delayed_gate_emission_probability","1","single-preparation"],arrivalDelayS:["radiation.point_source_arrival_delay","T","single-system"],
    };
    const outputs:VerifiedScientificOutput[]=Object.entries(result.values).flatMap(([outputKey,v])=>{const d=definitions[outputKey];return d?[{outputKey,canonicalQuantityId:d[0],aggregationScope:d[2],stateId:identity.stateId,domainId:identity.domainId,unit:v.unit,dimensionSignature:d[1],value:v.value,origin:data&&["wavelengthVacuumM","partialRatePerS"].includes(outputKey)?"source-derived":"calculated"}]:[];});
    return {status:"verified",identity,receiptHash,nativeReceiptHash:result.resultHash,resultKind:data?"database-derived":"calculated-model",outputs,limitations:[...result.assumptions,...result.missing],provenance:ATOMIC_SOURCES.map(s=>({reference:s.url,sha256:s.sha256})),empirical:false,certified:false};
  } catch {return rejectScientificEvidence("invalid","malformed_atomic_request_or_result");}
};
