import type { PhysicsScenarioV3 } from "../physics-glyphs/scenario-v3-contracts";
import type { HydrogenGasRequest } from "./hydrogen-gas";
import { HYDROGEN_GROUND_MASS_MODEL } from "./system";
import { hydrogenGasEvidenceIdentity,hydrogenGasContextBindings } from "../physics-glyphs/evidence-hydrogen-gas";
/** Matches this provider's physical input context, not prose or a single-transition E1 schema. */
export function hydrogenGasGenerationContextIssues(s:PhysicsScenarioV3,r:HydrogenGasRequest):string[]{
  const record=s.scientificRecord;if(!record)return ["hydrogen_gas_record_missing"];
  const a=record.atomic,identity=hydrogenGasEvidenceIdentity(r),issues:string[]=[];
  const state=(v:NonNullable<typeof a>["initial"])=>Boolean(v&&v.n===1&&v.l===0&&v.m===0&&v.spin===null&&v.J===.5&&v.mJ===null&&(v.configuration===undefined||v.configuration==="1s"));
  if(a?.massModel!==HYDROGEN_GROUND_MASS_MODEL)issues.push("hydrogen_gas_mass_model_mismatch");
  const gasEvidenceIds=new Set(record.calculations.filter(c=>c.operator==="physics.atomic.hydrogen-gas-response").map(c=>c.id));
  if(record.materials.some(m=>m.evidenceId!==null&&gasEvidenceIds.has(m.evidenceId)&&m.uncertainty!==null))issues.push("hydrogen_gas_uncertainty_not_supplied_or_propagated");
  if(!record.regimes.includes("atomic")||!record.regimes.includes("electromagnetic-response")||record.regimes.includes("E1")||!a||a.atomicNumber!==r.system.atomicNumber||a.ionCharge!==r.system.ionCharge||a.electronCount!==r.system.electronCount||a.isotope!=="H-1"||!state(a.initial)||!state(a.final)||a.preparationBasis!=="unpolarized-spin-1s"||JSON.stringify(a.axis)!=="[0,0,1]")issues.push("hydrogen_gas_atomic_state_or_process_mismatch");
  for(const input of hydrogenGasContextBindings(r)){
    const props=s.properties.filter(p=>p.quantityIdentity?.canonicalQuantityId===input.quantityId);
    if(props.length!==1){issues.push(`hydrogen_gas_input_binding_missing_or_ambiguous:${input.key}`);continue;}
    const p=props[0],materials=record.materials.filter(m=>m.propertyId===p.id),m=materials[0],origin=input.origin,expectedOrigin=origin==="user"?"supplied":origin==="source-derived"?"source-derived":"explicitly-assumed";
    if(m?.uncertainty!==null)issues.push(`hydrogen_gas_input_uncertainty_not_supplied:${input.key}`);
    if(materials.length!==1||!m||m.value!==input.value||m.unit!==input.unit||m.origin!==expectedOrigin||p.quantityIdentity?.stateId!==identity.stateId||p.quantityIdentity?.domainId!==identity.domainId||p.quantityIdentity?.aggregationScope!=="none"||m.evidenceId!==null)issues.push(`hydrogen_gas_input_value_unit_origin_or_state_mismatch:${input.key}`);
  }
  return issues;
}
