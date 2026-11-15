import { physicsV2JsonSchema } from "../physics-glyphs/scenario-v2-contracts";
import { z } from "zod";
import { atomicRequestSchema } from "../atomic-emission/contracts";
import { runAtomicOperator } from "../atomic-emission/operator";
import { canonicalScientificHash } from "../physics-glyphs/evidence-hash";
import { verifyAtomicScientificEvidence } from "../physics-glyphs/evidence-atomic";
import { calculateAtomicSamples,sampleCalculationRequestSchema } from "./atomic-samples";

export const atomicFoundationRequestSchema=z.union([
  z.object({operatorId:z.enum(["super-model.coulomb-e1/1.0.0","super-model.nist-he-i/1.0.0"]),operatorVersion:z.literal("1.0.0"),request:atomicRequestSchema}).strict(),
  sampleCalculationRequestSchema,
]);
export function calculateAtomicFoundation(input:unknown){
  const parsed=atomicFoundationRequestSchema.safeParse(input);
  if(!parsed.success)return {ok:false,error:"invalid_atomic_foundation_request",observation:{calculationExecuted:false,issues:parsed.error.issues,assistant_answer:false,terminal_eligible:false}};
  const p=parsed.data;
  if(p.operatorId==="physics.atomic.coulomb-state-slice"||p.operatorId==="physics.atomic.e1-profile"){
    const calculated=calculateAtomicSamples(p);
    return {ok:true,observation:{schema:"helix.physics_calculation_observation.v1",calculationExecuted:true,result:calculated,sampled:calculated.status==="calculated"?{reference:{id:"atomic-samples",request:p,sha256:canonicalScientificHash(calculated.result)},payload:calculated.result}:null,assistant_answer:false,terminal_eligible:false,empirical:false,certified:false}};
  }
  const result=runAtomicOperator(p.request);
  if(result.operator!==p.operatorId)return {ok:false,error:"atomic_provider_identity_mismatch",observation:{calculationExecuted:true,assistant_answer:false,terminal_eligible:false}};
  const envelope={schema:"helix.scientific_evidence_envelope.v1" as const,operatorId:p.operatorId,operatorVersion:p.operatorVersion,inputJSON:JSON.stringify(p.request),outputJSON:JSON.stringify(result),claimedReceiptHash:canonicalScientificHash(result)};
  const verified=verifyAtomicScientificEvidence(envelope);
  return {ok:true,observation:{schema:"helix.physics_calculation_observation.v1",calculationExecuted:true,result,evidence:verified.status==="verified"?{...envelope,expectedIdentity:verified.identity}:null,assistant_answer:false,terminal_eligible:false,empirical:false,certified:false}};
}

/** Dependencies for question-specific composition, never saved scene selectors. */
export function inspectAtomicFoundation(){return {
  schema:"super-model.atomic-foundation.v1",selection:"Codex selects components semantically for the exact question. Fresh minimal glyph opening; optional computed layers. Source-grounded local models and labeled proposals remain available.",
  inputSchema:physicsV2JsonSchema(atomicFoundationRequestSchema),
  providers:[
    {operatorId:"super-model.coulomb-e1/1.0.0",version:"1.0.0",coverage:"One electron Z<=10, 2p_m to 1s; isotope or declared nuclear mass",chain:["prepared-state","dipole-and-gap","photon-recoil","angular-mode","decay","ideal-detector"],gaps:["Many-electron states","Fine/hyperfine precision","Unspecified preparation"]},
    {operatorId:"physics.atomic.hydrogen-gas-response",version:"1",coverage:"H-1 1s unpolarized dilute gas below resonance",chain:["polarizability","susceptibility","boundary-response","phase-and-Rayleigh-scattering"],gaps:["Heating from elastic extinction","Bonded matter","Other elements"]},
    {operatorId:"super-model.nist-he-i/1.0.0",version:"1.0.0",coverage:"Pinned neutral helium partial A and wavelength",chain:["source-level-identity","partial-line"],gaps:["Complete lifetime","Population-decay playback","Density/current","Direction or polarization"]},
    {operatorId:"physics.atomic.coulomb-state-slice",version:"1",inputSchema:"Independent atomic-system, axis, plane, grid<=65, extent<=40 Bohr",coverage:"Isolated one-electron 1s and 2p_m; stationary scalar wavefunction",representations:["3D density sampled on 2D plane","Orbital probability-current vector derived from a scalar wavefunction"],gaps:["Trajectories","Spin magnetization current","Many-electron wavefunctions"]},
    {operatorId:"physics.atomic.e1-profile",version:"1",coverage:"Calculated complete E1 channel only",representations:["Angular probability density","Upper-state population playback"],gaps:["Helium partial-A lifetime","Dynamical wavefunction simulation"]},
  ],
  codeInterface:"HelixGlyph.inspectModels(), requestCalculation(request), onCalculation(callback), getSampledArtifact(hash), renderSamples(result). Explicit parent permission is required. Calculations do not compose a new scientific interpretation.",
  research:"Frozen RPN v1-v6 and spin-rotor studies retain recorded failures/partial verdicts; not admitted atomic replacement providers.",
  visualBehaviors:["explanatory-animation","calculated-data-playback","dynamical-simulation (unavailable in this milestone)"],empirical:false,certified:false,
};}
