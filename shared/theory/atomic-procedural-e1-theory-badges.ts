// math-stage: diagnostic
import type { TheoryBadgeV1, TheoryBadgeEdgeV1 } from "../contracts/theory-badge-graph.v1";

export const ATOMIC_PROCEDURAL_E1_BADGES: TheoryBadgeV1[] = [{
  id:"physics.atomic.procedural_e1_operator",title:"Procedural atomic E1 calculation and evidence contract",
  plainMeaning:"A versioned deterministic operator calculates one-electron 2p_m to 1s emission and a bounded detector gate, or exposes pinned neutral-He partial transition data.",
  whyItMatters:"Connects a declared mass, charge, state, axis and detector to replayable numerical evidence before drawing a qualitative explanation.",
  level:"model",status:"diagnostic",subjects:["atomic_physics","electric_dipole_emission","single_photon"],simulationOwners:["general_physics"],equationFamilies:["procedural_coulomb_e1_v1"],tags:["diagnostic_only","bounded_runtime_operator","standard_physics"],
  equations:[{id:"procedural_atomic_e1_v1",role:"transform",operatorKind:"noncomputable_reference",displayLatex:String.raw`d_{ge}=-e\langle g|\mathbf r|e\rangle,\quad \Gamma=\omega^3|d_{ge}|^2/(3\pi\epsilon_0\hbar c^3)`,computableExpression:null,
    inputSymbols:["atomic_request_v1"],outputSymbols:["atomic_result_v1"]}],
  units:[{symbol:"atomic_request_v1",unit:null,quantity:"typed_state_mass_charge_axis_detector_request"},{symbol:"atomic_result_v1",unit:null,quantity:"versioned_SI_values_residuals_provenance_and_capability_gaps"}],
  assumptions:["Runtime operator super-model.coulomb-e1/1.0.0 in shared/atomic-emission/operator.ts: Z<=10, one electron, nonrelativistic 2p_m ->1s, E1, explicit spectator spin; not an arbitrary many-electron solution.",
    "Runtime operator super-model.nist-he-i/1.0.0 is a source-backed partial coefficient and energy conversion, not wavefunctions, total lifetime or a coherent detector prediction.",
    "Free Gaussian central recoil and Markov radiation zone; localization/distance admission and Doppler/coherence qualification remain explicit. No acquired count measurement or new microscopic action.",
    "No scalar calculator or static generative state identity: each result binds the exact isotope/mass, charge, state, scheme, approximation and request hash. Cross-request joins require explicit compatibility checks."],
  sourceRefs:[{kind:"repo_module",path:"shared/atomic-emission/operator.ts"},{kind:"repo_module",path:"shared/atomic-emission/contracts.ts"},{kind:"repo_module",path:"shared/atomic-emission/nist-source-snapshots.ts"},{kind:"doc",path:"docs/research/super-model-atomic-tool-v1-2026-11-04.md"},{kind:"test",path:"shared/atomic-emission/__tests__/operator.spec.ts"}],
  calculatorPayloads:[],claimBoundary:{diagnosticOnly:true,doesValidateNHM2:false,validationClaimAllowed:false,physicalMechanismClaimAllowed:false,promotionAllowed:false},
  hintKeys:{subjects:["atomic_physics","electric_dipole_emission"],symbols:["atomic_request_v1","atomic_result_v1"],unitSignatures:["C m","s^-1"],repoPaths:["shared/atomic-emission/operator.ts","shared/atomic-emission/contracts.ts"],equationFamilies:["procedural_coulomb_e1_v1"],simulationOwners:["general_physics"]},
}];
export const ATOMIC_PROCEDURAL_E1_EDGES: TheoryBadgeEdgeV1[]=[
  {id:"atomic_probability_specializes_procedural_e1",from:"physics.atomic.spectra.transition_probability_context",to:"physics.atomic.procedural_e1_operator",relation:"specializes",label:"Specializes the transition-probability context with a typed, bounded E1 runtime operator.",claimBoundaryNote:"Only exact request-compatible operator outputs compose; scalar A alone does not determine phase, orientation or total lifetime."},
  {id:"atomic_quantum_field_requires_procedural_e1",from:"physics.radiation.quantum_field_state_context",to:"physics.atomic.procedural_e1_operator",relation:"requires",label:"Radiation/detection uses an explicit single-excitation model and field correlation.",claimBoundaryNote:"A diagram or graph locator does not execute the operator, certify its approximation or establish entanglement."},
];
